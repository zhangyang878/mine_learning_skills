const titleText='补左视图 · 前低后高',introText='主视在上，俯视在下。台阶横贯全长，后高前低。左视左侧为后。'
const notes={body:'台阶实体',step:'高低交界',axis:'45° 转向线'}
const lessons=[
 ['转向','作 45° 线','俯视最前缘对应左视哪边？',['右','左'],0,'前在右','从后缘与左视后界交点向右下画','横移量等于竖移量','宽相等'],
 ['定宽','转出最前缘','总宽？',['160','70'],0,'读俯视','把最前缘转到基线','同深度同横位','160'],
 ['底','画底边','高度取哪幅？',['主视','俯视'],0,'高平齐','连接底部两端','主视底面等高','高为零基准'],
 ['前','画前壁','前壁高度？',['60','160'],0,'前低','从右端上引至台阶高','主视分界线','60'],
 ['平台','画台面','向哪边画？',['右','左'],1,'回到阶梯','转出台阶深度，向左画至此','俯视距后缘 70','160−70'],
 ['竖边','升到顶面','升高多少？',['160','100'],1,'作差','沿折角竖起','总高减平台高','100'],
 ['顶','画顶边','长度？',['70','90'],0,'后高','连至后界','取后侧宽','70'],
 ['后','闭合后壁','还需加虚线吗？',['是','否'],1,'无孔槽','竖连到底','侧面无内部结构','反投核对两级高度']]
const profile=[[0,0],[160,0],[160,60],[70,60],[70,160],[0,160]],side=([y,z])=>[360+y,260-z],face=x=>profile.map(([y,z])=>[x,y+100,z+50])
function matches(k,s){return k===s&&!!s}
function paint(i,g,s){
 if(i){
 if(s<7){
 const sideFace=face(50)
 for(let j=0;j<=s-2;j++)spatialEdge(g,sideFace[j],sideFace[j+1],[],j===2?'step':'body',j===s-2?gold:ink)
 label(g,[45,550],'只显示已作侧边，闭合后核对实体。',0,0);return}
 const a=face(50),b=face(250),faces=[]
 for(let j=0;j<6;j++){let k=(j+1)%6;faces.push([a[j],a[k],b[k],b[j]])}
 for(const f of [a,b]) for(const ids of [[0,1,2],[0,2,3],[0,3,4],[0,4,5]])faces.push(ids.map(k=>f[k]))
 for(let j=0;j<6;j++){
 let k=(j+1)%6
 for(const f of [a,b])spatialEdge(g,f[j],f[k],faces,j===2?'step':'body',j===s-2?gold:ink)
 spatialEdge(g,a[j],b[j],faces,j===3?'step':'body')
 }return}
 for(const y of [100,430]){
 const v=[[40,y],[240,y],[240,y+160],[40,y+160]]
 v.forEach((a,j)=>line(g,a,v[(j+1)%4],ink,4,'body'))
 const z=y+(y===100?100:70);line(g,[40,z],[240,z],teal,4,'step')
 }
 if($('aux').checked){
 line(g,[240,430],[360,430],blue,1,'axis')
 if(s>=0)line(g,[360,430],[535,605],blue,2,'axis')
 for(const [n,d,z] of [[1,160,0],[4,70,60]])if(s>=n){
 line(g,[240,430+d],[360+d,430+d],blue,1);line(g,[360+d,430+d],[360+d,260-z],blue,1)}
 for(const [n,z] of [[2,0],[3,60],[5,160]])if(s>=n)line(g,[240,260-z],[520,260-z],blue,1)
 }
 for(let j=0;j<=s-2;j++)line(g,side(profile[j]),side(profile[(j+1)%6]),s===j+2?gold:ink,4,j===2?'step':'body')
}
