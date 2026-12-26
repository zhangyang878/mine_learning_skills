const titleText='水平薄片与竖直薄片相交',introText='俯视图向下为前。横距从纸面左基准向右量，模型 x 取负值。水平板 P 的高度为 130，竖板 Q 的深度为 180。求有限交线。'
const notes={P:'水平矩形',Q:'竖直矩形',M:'左端点',N:'右端点',MN:'公共线段'}
const lessons=[
 ['识别','先看俯视','哪块板积聚成线？',['P','Q'],1,'查深度','标出 Q 的俯投影','深度不变','y=180'],
 ['左端','取 m','左界取谁？',['P','Q'],0,'取较大下界','截到 P 左边','Q 伸出 P','纸面横距取 max(60,40)'],
 ['等长','上引到 m′','高度取自谁？',['P','Q'],0,'P 水平','过 m 竖引至 P','M 也在 P 上','z=130'],
 ['右端','取 n','右界取谁？',['P','Q'],1,'取较小上界','取 Q 右边','Q 先结束','纸面横距取 min(240,210)'],
 ['回投','求 n′','能任意取高度吗？',['能','不能'],1,'仍在 P','过 n 竖引','交点共高','z=130'],
 ['连线','连接 m′n′','公共长度？',['150','180'],0,'右减左','在 P 的积聚线上高亮公共段','两个端点都在两板内','210−60'],
 ['复核','核对 mn','能延到 P 右边吗？',['能','不能'],1,'截短','在 Q 的积聚线上高亮，不加第二道墨线','两端分别来自不同板','交线不能越界']]
const P=[[60,80,130],[240,80,130],[240,280,130],[60,280,130]],Q=[[40,180,50],[210,180,50],[210,180,210],[40,180,210]]
const controls=['labels','aux','hiddenEdges']
const toCourse=([x,y,z])=>[-x,y,z]
const cut=EDT.meet(P.map(toCourse),Q.map(toCourse))
if(cut.kind!=='segment')throw Error('该题需要两个有效交点')
const [M,N]=cut.ends.map(toCourse).sort((a,b)=>a[0]-b[0])
const F=p=>add([80,345],mul(EDT.views(toCourse(p)).front,1.35)),H=p=>add([80,338],mul(EDT.views(toCourse(p)).top,1.35))
function matches(k,s){return k===s&&!!s}
function paint(i,g,s){
 const f=i?project:F,h=i?project:H
 for(const poly of [P,Q])poly.forEach((a,j)=>{
 const b=poly[(j+1)%4],k=poly===P?'P':'Q',c=k==='P'?ink:teal
 if(i)spatialEdge(g,a,b,[poly===P?Q:P],k,c)
 else for(const view of [F,H]){
 if((view===F&&poly===P||view===H&&poly===Q)&&j!==0)continue
 line(g,view(a),view(b),c,4,k)
 }})
 if(!i){label(g,[30,36],'主视',0,0);label(g,[30,421],'俯视',0,0)}
 if(s===0)line(g,h(Q[0]),h(Q[1]),gold,3,'Q')
 for(const [j,p,k] of [[1,M,'M'],[3,N,'N']]){
 if(s>=j)point(g,h(p),k,i?k:k.toLowerCase(),8,23)
 if(!i&&s>j){if($('aux').checked)line(g,h(p),f(p),blue,1);point(g,f(p),k,k.toLowerCase()+'′',8,-9)}
 }
 if(s>=5){if(i)spatialEdge(g,M,N,[P,Q],'MN',red,4);else line(g,f(M),f(N),red,4,'MN')}
 if(!i&&s>=6)line(g,h(M),h(N),red,4,'MN')
}
