// A finite segment crosses a finite plate. Both diagrams use the same 3D points.
const titleText='穿板变式 · 一个样点能管多长？'
const introText='从 +y 看主视。竖板 P 在俯视积聚，AB 两端与板外投影已知。在板内逐段补线。图上点名按课程约定标注。'
const notes={P:'有限竖板',AB:'待判线段',K:'AB 与板的公共点',ST:'S 在线上，T 在板上',UV:'U 在线上，V 在板上'}
const controls=['labels','rays','aux','hiddenEdges'],gates=[4,7]
const lessons=[
 ['范围','框出正视覆盖范围','两条板边就是空间交点吗？',['是','未必'],1,'一个视图只定两个坐标','在板轮廓上找左右界','板外不可能被这块板遮挡','灰色点线只标待判范围'],
 ['穿面','在俯视求 k','哪条线代表板的全部俯投影？',['过板两端的有限段','任意竖线'],0,'板上各点的 y 相同','取 ab 与板积聚线的交点','先取可能等深的位置','落在有限段内，还要查高度'],
 ['回投','从 k 找 k′','沿联系线在哪停？',['a′b′ 的高度','板顶'],0,'K 必须在线上','从 k 竖直上引至 AB 的高度','K 同时属于线段和有限板','板底低于 K，板顶高于 K。不能用 K 比远近'],
 ['取左段','只看 k′ 左侧','s′ 和 t′ 同位说明什么？',['前后相同','左右、高度相同'],1,'缺少深度','在左界至 k′ 内部取样，向俯视作联系线','s 在 ab 上，t 在板的积聚线上','选内部普通点，避开 k'],
 ['判断一','比较 s 和 t','从前向后先遇到谁？',['S','T'],1,'在俯视沿联系线从下向上读','从俯视下方向上找到 t','T 在前，且板覆盖这一段','从左界到 K 之间，线只在 K 处碰板'],
 ['描左段','只完成左半段','该画什么？',['细虚线','粗实线'],0,'先遇到板','左界至 k′ 改细虚线','段内没有其他穿面点','停在 k′，不跨过它'],
 ['取右段','在 k′ 右侧另取样','能直接沿用左段判断吗？',['能','不能'],1,'重新比较','在线取 U，在板取同视线的 V','主视重影，再投到俯视','u 在 ab 上，v 在板上'],
 ['判断二','比较 u 和 v','现在谁更靠前？',['U','V'],0,'看俯视中谁更靠下','圈出先遇到的 u','穿过 K 后，线段到达板前','沿段的深度差在 K 两侧异号'],
 ['描右段','把显露的部分接回 B','线型在哪变？',['板中央总会变','本题的实际穿面点'],1,'换个倾角，K 就会移动','k′ 到右界接粗实线','与右侧已知段同为可见','变式练习时把 B 移到板后，再检查是否存在 K']
]
const A=[120,40,120],B=[-120,280,120],P=[[80,160,40],[-80,160,40],[-80,160,200],[80,160,200]]
const hit=EDT.pierce(A,B,P),K=hit.ends[0],world=EDT.scene([0,160,120],1.38)
const F=p=>add([280,336],mul(EDT.views(p).front,1.16)),H=p=>add([280,373],mul(EDT.views(p).top,1.16))
const at=t=>add(A,mul(sub(B,A),t))
const [M,N]=[P[0],P[1]].map(p=>at((p[0]-A[0])/(B[0]-A[0])))
const segments=[[M,K],[K,N]]
const parts=segments.map(([a,b])=>EDT.split(a,b,[P],'front'))
if(parts.some(v=>v.length!==1)||!parts[0][0].hidden||parts[1][0].hidden)throw Error('本课需要先隐藏后显露')
function matches(k,s){return !!s&&k===s}
function paint(i,g,s){
 const f=i?p=>project(world(p)):F
 if(i&&s<0)return
 P.forEach((p,j)=>line(g,f(p),f(P[(j+1)%4]),teal,3.5,'P'))
 const solved=(a,b,hidden,active)=>{
  if(i)spatialEdge(g,world(a),world(b),[P.map(world)],'AB',active?gold:ink)
  else line(g,F(a),F(b),active?gold:ink,hidden?2.6:4.5,'AB',hidden?'9 6':'')
 }
 solved(A,M,false,false);solved(N,B,false,false)
 if(!i){
  label(g,[32,38],'主视',0,0);label(g,[32,375],'俯视',0,0)
  line(g,H(A),H(B),ink,4,'AB');line(g,H(P[0]),H(P[1]),teal,4,'P')
  for(const [p,k] of [[A,'a'],[B,'b']]){
   point(g,F(p),'AB',k+'′',-8,-12);point(g,H(p),'AB',k,-8,-11)
  }
 }
 if(s<0)return
 segments.forEach(([a,b],j)=>{
  const n=j?8:5
  if(s<n)line(g,f(a),f(b),s===n-2?gold:'#9aaab4',2,'AB','2 5')
  else solved(a,b,parts[j][0].hidden,s===n)
 })
 if(s>=1&&!i)point(g,H(K),'K','k',-15,29,gold)
 if(s>=2){
  if(!i&&$('aux').checked)line(g,F(K),H(K),blue,1)
  point(g,f(K),'K',i?'K':'k′',-6,28,red)
 }
 for(const [j,key] of ['ST','UV'].entries()){
  const n=j?6:3
  if(s<n)continue
  const u=mul(add(...segments[j]),.5),v=[u[0],P[0][1],u[2]]
  if(i){
   if($('rays').checked)line(g,f(u),f(v),blue,1.6)
   point(g,f(u),key,key[0],j?10:-22,-13,gold);point(g,f(v),key,key[1],j?-18:10,24,gold)
  }else{
   const [l,r]=key.toLowerCase(),behind=u[1]<v[1]
   if($('aux').checked)line(g,F(u),H(behind?v:u),blue,1.1)
   point(g,F(u),key,s===n?l+'′='+r+'′':behind?r+'′('+l+'′)':l+'′('+r+'′)',-22,-13,gold)
   point(g,H(u),key,l,9,-8,s>n&&!behind?red:gold)
   point(g,H(v),key,r,j?11:-18,22,s>n&&behind?red:gold)
  }
 }
}
