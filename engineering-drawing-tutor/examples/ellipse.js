const titleText='正等轴测 · 立板上的圆孔',introText='从立板前面左下角 O 出发，向右 90、向上 75 定孔心，半径 34，板厚 24。只研究孔口定位，后口用辅助线。'
const notes={X:'正 x 向左下',Y:'正 y 向右下',Z:'正 z 向上',O:'前面左下角',C:'前面孔心',R:'前孔口',B:'后孔口定位'}
const lessons=[
 ['轴','核对正半轴','夹角？',['90°','120°'],1,'三等分','检查三轴','各轴等缩','点积 −0.5'],
 ['横距','从 O 向右','沿哪一轴？',['−x','+y'],0,'右上','沿 −x 量 90','前面平行 xz','y 固定'],
 ['高度','向上取孔心 C','从哪量？',['刚定的点','原点'],0,'沿 z','升高 75','底边为高度基准','z=75'],
 ['定位','取左右两端','距离 C？',['34','68'],0,'半径','沿 x 各量 34','直径为 68','端面内'],
 ['上弧','作上半椭圆','最高处能照搬正视半圆吗？',['能','不能'],1,'两轴斜交','把上半圆逐点投影','每点同时取 x 和 z','用菱形四心法可近似'],
 ['下弧','合上前口','哪项不变？',['圆心','纸上曲率'],0,'同一端面','补下半弧','沿用端点和圆心','检查接头相切'],
 ['后心','沿厚度后移','沿哪一轴？',['−y','+z'],0,'后退','从 C 沿 −y 取 24','厚度来自侧视','孔轴平行 y'],
 ['后口','定位后弧','两中心纸上重合吗？',['是','否'],1,'轴向位移','平移前口上半弧','两端同半径','两圆心相差一个厚度向量'],
 ['闭合','补后口下半弧','能直接描粗整圈吗？',['不能','能'],0,'先判断遮挡','对应点同向移动 24','只完成辅助定位','未给足板体，不能判定整圈虚实']]
document.querySelector('#two').parentElement.querySelector('strong').textContent='正等轴测作图'
const controls=['aux','labels']
const O=[0,0,0],C=[-90,0,75],B=add(C,[0,-24,0]),world=EDT.scene([-30,-8,80],1.5)
const rings=[C,B].map(p=>EDT.arc(p,[1,0,0],[0,0,1],34))
function matches(k,s){return k===s&&!!s}
function paint(i,g,s){
 const f=i?p=>project(world(p)):p=>add([200,525],mul(EDT.iso(p),2.24))
 const seg=(a,b,k,c=ink,w=3,d='')=>line(g,f(a),f(b),c,w,k,d)
 for(const [k,p] of [['X',[80,0,0]],['Y',[0,90,0]],['Z',[0,0,185]]]){seg(O,p,k,teal,2);label(g,f(p),k,4,-5)}
 point(g,f(O),'O','O',8,22)
 if(s>=1)seg(O,[-90,0,0],'X',s===1?gold:ink)
 if(s>=2){seg([-90,0,0],C,'C',s===2?gold:blue,2);point(g,f(C),'C','C',6,-7)}
 if(s>=3&&$('aux').checked)seg(rings[0][0],rings[0][60],'R',s===3?gold:blue,1.5)
 if(s>=6){seg(C,B,'B',s===6?gold:blue,2);point(g,f(B),'B','D',-18,-6)}
 for(const [n,ring,start,end] of [[4,0,0,60],[5,0,60,120],[7,1,0,60],[8,1,60,120]]){
  if(s<n||(ring&&!$('aux').checked))continue
  for(let j=start;j<end;j++)seg(rings[ring][j],rings[ring][j+1],ring?'B':'R',s===n?gold:ring?blue:ink,ring?1.5:3)
 }
}
