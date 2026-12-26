const titleText='补左视图 · 前低后高',introText='主视在上，俯视在下。台阶横贯全长，后高前低。第 8 步完成左视，后续为可选的空间核对。左视左侧为后。'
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
const controls=['labels','aux','hiddenEdges']
const L=200,W=160,H=160,d=70,h=60
const profile=[[0,0],[W,0],[W,h],[d,h],[d,H],[0,H]]
const near=profile.map(([y,z])=>[0,y,z]),far=near.map(([x,y,z])=>[x-L,y,z])
const world=EDT.scene([-L/2,W/2,H/2],1.05),a=near.map(world),b=far.map(world)
const faces=a.map((p,j)=>[p,a[(j+1)%6],b[(j+1)%6],b[j]])
// Two convex rectangles cover each L-shaped cap without filling its notch.
for(const x of [0,-L]){
 for(const rect of [[[0,0],[W,0],[W,h],[0,h]],[[0,h],[d,h],[d,H],[0,H]]])
  faces.push(rect.map(([y,z])=>world([x,y,z])))
}
const F=p=>add([40,260],EDT.views(p).front),T=p=>add([40,430],EDT.views(p).top),side=p=>add([360,260],EDT.views(p).left)
const edges=[]
for(let j=0;j<6;j++)edges.push([a[j],a[(j+1)%6],j===2?'step':'body'])
const corners=['后下角','前下角','前平台外角','台阶凹角','后平台前角','后上角']
const prompts=[
 ['沿哪一轴离开左端面？',['−x','+y'],0,'向右为 −x'],
 ['从前下角起，深度是多少？',['0','160'],1,'前缘在左视右侧'],
 ['前平台高多少？',['60','100'],0,'从底面量高度'],
 ['这个凹角在俯视距后缘多少？',['90','70'],1,'找高低面的交界'],
 ['同一竖边的两端哪个量不同？',['高度','深度'],0,'竖线平行 z'],
 ['左视中这条长棱投成什么？',['点','等长线'],0,'方向与左视视线平行']
]
for(let j=0;j<6;j++){
 const [y,z]=profile[j]
 lessons.push(['沿长',corners[j]+'引棱',...prompts[j],'从'+corners[j]+'沿 −x 引 '+L,'台阶横贯全长','保持 y='+y+'、z='+z])
 edges.push([a[j],b[j],j===3?'step':'body'])
}
for(let j=0;j<6;j++){
 const next=(j+1)%6,delta=sub(profile[next],profile[j]),size=Math.hypot(...delta)
 const dir=delta[0]?(delta[0]>0?'+y':'−y'):(delta[1]>0?'+z':'−z')
 const options=[String(size),String(size+10)]
 if(j%2)options.reverse()
 lessons.push(['对边','远端由'+corners[j]+'到'+corners[next],'沿 '+dir+' 的真实边长？',options,j%2,'取侧面相邻两点的坐标差','沿 '+dir+' 接到'+corners[next],'远近两截面形状相同','与对应近边等长 '+size+'，旋转观察遮挡'])
 edges.push([b[j],b[next],j===2?'step':'body'])
}
function matches(k,s){return k===s&&!!s}
function paint(i,g,s){
 if(i){
  if(s<2){if(s>=0)label(g,[60,300],'先在左图转出深度，再从底边起笔。',0,0);return}
  for(let j=0;j<=s-2;j++){
   const [p,q,k]=edges[j]
   spatialEdge(g,p,q,faces,k,j===s-2?gold:ink)
  }
  if(s>=8){
   const [p,q]=edges[s-2]
   point(g,project(p),'body','起',-26,-8,gold)
   point(g,project(q),'body','止',8,23,gold)
  }
  return
 }
 for(const [f,ids] of [[F,[0,2,5]],[T,[0,3,1]]]){
  const [j,m,n]=ids
  for(const [p,q] of [[near[j],far[j]],[far[j],far[n]],[far[n],near[n]],[near[n],near[j]]])line(g,f(p),f(q),ink,4,'body')
  line(g,f(near[m]),f(far[m]),teal,4,'step')
 }
 if(s>=0&&$('aux').checked){
  line(g,T(far[0]),[360,430],blue,1,'axis')
  line(g,[360,430],[535,605],s===0?gold:blue,2,'axis')
  for(const [n,j] of [[1,1],[4,3]])if(s>=n){
   const [x,y]=side(near[j]),q=T(far[j])
   line(g,q,[x,q[1]],blue,1);line(g,[x,q[1]],[x,y],s===n?gold:blue,1.5)
  }
  for(const [n,j] of [[2,0],[3,2],[5,4]])if(s>=n)line(g,F(far[j]),side(near[j]),blue,1)
 }
 for(let j=0;j<=Math.min(5,s-2);j++)line(g,side(near[j]),side(near[(j+1)%6]),s===j+2?gold:ink,4,j===2?'step':'body')
}
