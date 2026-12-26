// Original orthographic exercise. +y points toward the front observer.
const problemId='例 1 · 重影点';
const titleText='一块竖板能挡住整根线段吗？';
const introText='正视从前向后看。已知竖板和水平线段 AB 的两面投影，正视图中板内一段留白待补。俯视图下方靠前。';
const notes={AB:'水平线段，深度恒为 100。',P:'竖板，深度恒为 240。',ST:'同一视线上，S 在线段上，T 在板上。'};
const gates=[3];
const lessons=[
 ['定范围','圈定待判区间','正视图中哪段可能被挡？',['整条 AB','两侧板边之间'],1,'沿视线看板的投影范围。','在左右板边标出 m′、n′。','只有 m′n′ 的投影落在板内。','m′、n′ 是投影边界，不是 AB 与板的空间交点。'],
 ['找重影','取区间内的 S 与 T','正视重合能说明空间相交吗？',['能','不能'],1,'还缺前后位置。','在中间标出重合的 s′、t′，向下引联系线。','S 在 AB 上，T 在板上。两点同高且左右位置相同。','正视只保留横坐标与高度。'],
 ['找对应','在俯视图标出两点','两点各属于谁？',['s 在线上，t 在板上','相反'],0,'从所属对象查找','沿同一竖线截取两点','同横坐标，深度独立','先看俯视下方，再作判断'],
 ['比深度','从俯视图比较前后','从正面看先遇到谁？',['S','T'],1,'俯视图下方更靠前。','沿俯视联系线从下往上读，圈出先遇到的 t。','从前往后看，先遇到更靠下的 t 对应的板上点 T。','板与 AB 深度分别恒为 240 与 100，整个区间前后关系不变。'],
 ['描线','只改被遮挡的一段','m′n′ 应该补什么线？',['虚线','粗实线'],0,'板外两侧不受影响。','在两条板边之间补细虚线，板外保留实线。','每条穿过该区间的正视线都先到板，再到 AB。','先切段，再找重影点、比深度、定虚实。若中途穿面，须重新分段。']
];
const controls=['labels','aux','rays','hiddenEdges']
const A=[140,100,130],B=[-140,100,130],panel=[[70,240,45],[-70,240,45],[-70,240,215],[70,240,215]]
const spans=EDT.split(A,B,[panel],'front')
if(spans.length!==3||!spans[1].hidden)throw Error('本题要求中部被挡，请重核条件和讲解')
const {a:M,b:N}=spans[1],S=mul(add(M,N),.5),T=[S[0],panel[0][1],S[2]]
const world=EDT.scene([0,170,130],1.32)
const frontOf=p=>add([270,335],mul(EDT.views(p).front,1.32)),planOf=p=>add([270,374],mul(EDT.views(p).top,1.32))
function matches(k,s){return !!s&&k===s}
function paint(i,g,s){
 if(i){
  if(s<0)return
  const panel3=panel.map(world)
  face(g,panel3.map(project),"P")
  panel3.forEach((p,j)=>spatialEdge(g,p,panel3[(j+1)%4],[],'P',teal))
  for(const part of spans){
   if(part.hidden&&s<4)line(g,project(world(part.a)),project(world(part.b)),s===0?gold:'#8c9da9',2,'AB','2 5')
   else spatialEdge(g,world(part.a),world(part.b),[panel3],'AB',part.hidden?red:ink)
  }
  if(s>=1&&$('rays').checked)line(g,project(world(S)),project(world(T)),gold,2)
  if(s>=1){point(g,project(world(S)),'ST','S',-25,-9);point(g,project(world(T)),'ST','T',10,22,s===3?red:gold)}
  return
 }
 paintLayers(i,g,s,(_,b)=>{
  label(b,[28,33],'正视',0,0);label(b,[28,432],'俯视',0,0);
  face(b,panel.map(frontOf),'P');
  panel.forEach((p,j)=>line(b,frontOf(p),frontOf(panel[(j+1)%4]),teal,4,'P'));
  line(b,planOf(panel[0]),planOf(panel[1]),teal,5,'P');
  line(b,frontOf(A),frontOf(M),ink,5,'AB');line(b,frontOf(N),frontOf(B),ink,5,'AB');
  line(b,planOf(A),planOf(B),ink,5,'AB');
  for(const [p,k] of [[A,'a'],[B,'b']]){
   point(b,frontOf(p),'AB',k+'′',-7,-14);point(b,planOf(p),'AB',k,-7,-14)
  }
 },[
  (_,b)=>{if(s<4)trace(b,t=>line(t,frontOf(M),frontOf(N),s===0?gold:'#8c9da9',2,'AB','3 6'));point(b,frontOf(M),'AB','m′',-41,-12,gold);point(b,frontOf(N),'AB','n′',9,-12,gold)},
  (_,b)=>{if($('aux').checked)line(b,frontOf(S),planOf(T),blue,1.5);point(b,frontOf(S),'ST',s<3?'s′=t′':'t′(s′)',9,-12,gold)},
  (_,b)=>{point(b,planOf(S),'ST','s',12,-10,gold);point(b,planOf(T),'ST','t',12,-10,gold)},
  (_,b)=>{if(s===3)point(b,planOf(T),'ST','',0,0,red)},
  (_,b)=>line(b,frontOf(M),frontOf(N),red,spans[1].hidden?3:5,'AB',spans[1].hidden?'9 6':'')
 ])
}
$('planes').parentElement.hidden=true;

const examChecks=['确认两端是投影边界，勿误标为空间交点。','两点须在同一视线上，且分别属于待判线和遮挡面。','核对两个点所属的几何元素。','沿同一联系线比较深度，并确认段内没有穿面点。','只将板内被挡段改成细虚线，外侧保持粗实线。'];
