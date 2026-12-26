"""Build printable practice forms from reviewed UTF-8 JSON. Requires pymupdf and matplotlib."""
import argparse, collections, io, json, math, re, sys
from pathlib import Path
import pymupdf as pdf
from matplotlib import mathtext, font_manager, rc_context

def require(test,msg):
    if not test:
        raise ValueError(msg)

def divide(items,n):
    """Rotate topic groups, balancing size first, then workload and level."""
    require(0<n<=len(items),'试卷数须在题目数以内')
    groups=collections.defaultdict(list)
    for q in items:
        groups[q.get('kind','long'),q.get('topic','')].append(q)
    buckets=[[] for i in range(n)]
    work=[0]*n
    level=[0]*n
    for group in sorted(groups.values(),key=len,reverse=True):
        counts=[0]*n
        for q in sorted(group,key=lambda x:(-x.get('load',1),-x.get('difficulty',3))):
            i=min(range(n),key=lambda j:(len(buckets[j]),counts[j],work[j],level[j],j))
            buckets[i].append(q)
            work[i]+=q.get('load',1)
            level[i]+=q.get('difficulty',3)
            counts[i]+=1
    for form in buckets:
        form.sort(key=lambda x:('choice','fill','short','long','drawing','proof').index(x.get('kind','long')))
    return buckets if n>1 else [items]

MM=72/25.4
M=17*MM
F=pdf.Font('cjk')
CODE=pdf.Font(fontfile=font_manager.findfont('DejaVu Sans Mono'))
class PageSet:
    def __init__(self,source,landscape):
        self.doc=pdf.open()
        self.source=source
        self.w,self.h=(297*MM,210*MM) if landscape else (210*MM,297*MM)
        self.page=None
        self.spec=[]
    def start(self):
        self.page=self.doc.new_page(width=self.w,height=self.h)
        self.page.insert_font(fontname='han',fontbuffer=F.buffer)
        self.page.insert_font(fontname='mono',fontbuffer=CODE.buffer)
        self.y=M
    def lines(self,text,sz,mono=False):
        limit=self.w-2*M-38
        for line in text.expandtabs(4).split('\n'):
            row=[]; width=0; height=sz*1.6
            if not mono:
                require(line.count('$')%2==0,'数学公式须在同一行成对写 $')
            for token in ([line] if mono else re.split(r'(\$[^$]+\$)',line)):
                if not token:continue
                if not mono and token.startswith('$'):
                    file=io.BytesIO()
                    with rc_context({'mathtext.fontset':'stix','pdf.fonttype':42}):
                        mathtext.math_to_image(token,file,prop=font_manager.FontProperties(size=sz+2),format='pdf')
                    obj=pdf.open('pdf',file.getvalue())
                    w,h=obj[0].rect.width+3,obj[0].rect.height+5
                    units=[('math',obj,w,h)]
                else:
                    units=[]
                    for ch in token:
                        if ch=='_' and not mono:
                            units.append(('blank','',sz*.7,sz*1.6))
                            continue
                        fixed=mono and ord(ch)<128
                        font=CODE if fixed else F
                        require(font.has_glyph(ord(ch)),f'缺字 {ch!r}')
                        units.append(('mono' if fixed else 'han',ch,font.text_length(ch,fontsize=sz),sz*1.6))
                for typ,val,w,h in units:
                    require(w<limit,'公式过宽，请手工分行')
                    if width+w>limit:
                        require(not mono,'代码行过长，请按语法人工断行')
                        yield row,height
                        row=[];width=0;height=sz*1.6
                    if typ!='math' and row and row[-1][0]==typ:
                        row[-1][1]+=val
                        row[-1][2]+=w
                    else:
                        row.append([typ,val,w,sz])
                    height=max(height,h);width+=w
            yield row,height
    def diagram(self,q):
        path=(self.source.parent/q['figure']).resolve()
        require(path.is_relative_to(self.source.parent.resolve()),'图形须在题库同级目录内')
        raw=pdf.open(path)
        if not raw.is_pdf:
            raw=pdf.open('pdf',raw.convert_to_pdf())
        require(len(raw)==1,'仅使用单页题图')
        r=raw[0].rect
        w=q['width_mm']*MM if 'width_mm' in q else r.width
        require(0<w<=self.w-2*M-38,'图形宽度越界，请换横版或核对纸面毫米')
        h=w*r.height/r.width
        return [['figure',raw,w,0]],h+8
    def block(self,q,label,ans=False):
        kind=q.get('kind','long')
        if ans:
            rows=list(self.lines(str(q['answer']),11))
        else:
            text=q['text']
            if kind=='choice' and not re.search(r'[（(]\s*[）)]',text):
                text+='  （　　　）'
            if kind=='fill' and '___' not in text:
                text+='  ______________'
            rows=list(self.lines(text,12))
            if 'code' in q:
                rows+=list(self.lines(q['code'],10,True))
            if 'figure' in q:
                rows.append(self.diagram(q))
            for i,opt in enumerate(q.get('options',[])):
                rows+=list(self.lines(chr(65+i)+'. '+opt,11.5))
        space=0 if ans or kind in ('choice','fill') else q.get('space_mm',{'proof':75,'long':55,'short':30,'drawing':75}[kind])*MM
        height=sum(r[1] for r in rows)+space
        require(0<=space and height<=self.h-2*M,f'{label} 整题超过一页，请拆为独立子题或调整留白')
        if self.page is None or self.y+height>self.h-M:
            self.start()
        self.spec.append((label,self.page.number,ans))
        self.page.insert_text((M,self.y+rows[0][1]/2+4),label+'.',fontname='han',fontsize=11)
        for row,h in rows:
            x=M+38; y=self.y+h/2
            for typ,val,w,sz in row:
                if typ in ('math','figure'):
                    r=val[0].rect
                    ww=w-3 if typ=='math' else w
                    a=ww*r.height/r.width/2
                    self.page.show_pdf_page(pdf.Rect(x,y-a,x+ww,y+a),val,0,keep_proportion=True)
                elif typ=='blank':
                    self.page.draw_line((x,y+6),(x+w,y+6),width=.55)
                else:
                    self.page.insert_text((x,y+sz*.35),val,fontname=typ,fontsize=sz)
                x+=w
            self.y+=h
        self.y+=space+(5 if ans else 13)
    def output(self,form,target,mode,keep):
        labels=[str(q.get('number',i)) if keep else str(i) for i,q in enumerate(form,1)]
        require(len(set(labels))==len(labels),'卷内题号重复，请给原题号加卷别短码')
        require(all(F.text_length(t+'.',fontsize=11)<37 for t in labels),'原题号过长')
        for tag,q in zip(labels,form):
            self.block(q,tag)
        qpages=len(self.doc)
        if mode!='clean' and any(q.get('kind')!='proof' for q in form):
            self.start()
            self.page.insert_text((M,self.y+12),'参考答案',fontname='han',fontsize=13)
            self.y+=27
            for tag,q in zip(labels,form):
                if q.get('kind')!='proof':
                    require(str(q.get('answer') or '').strip() or q.get('answer')==0,'缺答案 '+tag)
                    self.block(q,tag,True)
        self.doc.subset_fonts()
        data=self.doc.tobytes(garbage=4,deflate=True)
        doc=pdf.open('pdf',data)
        for p in doc:
            pix=p.get_pixmap(matrix=pdf.Matrix(1.25,1.25),colorspace=pdf.csGRAY)
            require(min(pix.samples)<140,'空白页')
            for b in p.get_text('blocks'):
                require(b[0]>10 and b[1]>10 and b[2]<self.w-10 and b[3]<self.h-10,'文字超出安全区')
        for tag,i,ans in self.spec:
            require(tag+'.' in doc[i].get_text() and (i>=qpages)==ans,'题号或分区错误')
        with target.open('xb') as out:out.write(data)
        print(target.name,'题目页',qpages,'答案页',len(doc)-qpages,'题量',len(form),
              '难度和',sum(q.get('difficulty',3) for q in form),'工作量',sum(q.get('load',1) for q in form),
              '考点数',len({q.get('topic') for q in form}))

def main():
    p=argparse.ArgumentParser(description=__doc__)
    p.add_argument('bank',type=Path)
    p.add_argument('output',type=Path)
    p.add_argument('--mode',choices=['clean','mistakes','mock','gaps','topic','mix','answers','select'],default='answers')
    p.add_argument('--forms',type=int,default=1)
    p.add_argument('--ids',nargs='+')
    p.add_argument('--topic')
    p.add_argument('--landscape',action='store_true')
    p.add_argument('--keep',action='store_true')
    a=p.parse_args()
    items=json.loads(a.bank.read_text('utf-8-sig'))
    index={q['id']:q for q in items}
    require(len(index)==len(items),'题库 ID 重复')
    if a.mode=='select':require(a.ids,'请提供 --ids')
    if a.ids:
        require(len(set(a.ids))==len(a.ids),'指定题重复')
        items=[index[x] for x in a.ids]
    if a.mode=='topic':require(a.topic,'请指定 --topic')
    if a.topic:items=[q for q in items if q.get('topic')==a.topic]
    if a.mode in ('mistakes','gaps'):items=[q for q in items if q.get(a.mode) is True]
    if a.mode=='mix':require({'original','variant'}<={q.get('origin') for q in items},'缺原题或变式')
    for q in items:
        if q.get('kind')=='choice':
            require(1<len(q['options'])<=26,'缺选项')
            if a.mode!='clean':
                require(q['answer'] in [chr(65+i) for i in range(len(q['options']))],'单选答案越界')
    forms=divide(items,a.forms)
    a.output.mkdir(exist_ok=True,parents=True)
    for i,form in enumerate(forms,1):
        PageSet(a.bank,a.landscape).output(form,a.output/f'paper-{i:02d}.pdf',a.mode,a.keep)
if __name__=='__main__':
    main()
