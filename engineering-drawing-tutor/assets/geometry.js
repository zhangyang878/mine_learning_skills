// Course coordinates. Works independently in Node and inline in the offline page.
const EDT=(()=>{
 const eps=1e-9
 const add=(a,b)=>a.map((x,i)=>x+b[i]), sub=(a,b)=>a.map((x,i)=>x-b[i])
 const mul=(v,k)=>v.map(x=>x*k),dot=(a,b)=>a.reduce((s,x,i)=>s+x*b[i],0)
 const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
 const norm=v=>Math.hypot(...v),unit=v=>mul(v,1/norm(v))
 function requireThat(ok,message){if(!ok)throw RangeError(message)}
 function vec(v,n=3){
  requireThat(Array.isArray(v)&&v.length===n&&Array.from(v).every(Number.isFinite),'坐标必须是有限数')
  return v
 }
 function tol(pts){
  const extent=Math.max(...pts.map(p=>norm(sub(p,pts[0]))))
  return Math.max(extent*eps,32*Number.EPSILON*Math.max(...pts.map(norm)),Number.MIN_VALUE)
 }
 function plane(poly){
  requireThat(Array.isArray(poly)&&poly.length>=3,'有限面至少需要三个点')
  poly.forEach(p=>vec(p))
  const e=tol(poly),o=poly[0],r=poly.map(p=>sub(p,o))
  const longest=vs=>vs.reduce((a,b)=>norm(a)>norm(b)?a:b)
  const u=longest(r),raw=longest(r.map(v=>cross(u,v)))
  requireThat(norm(u)>e&&norm(raw)>e*norm(u),'面退化或尺度不足')
  let n=unit(raw)
  requireThat(r.every(v=>Math.abs(dot(n,v))<=e),'顶点不共面')
  if(dot(n,r.reduce((a,p,i)=>add(a,cross(p,r[(i+1)%r.length])),[0,0,0]))<0)n=mul(n,-1)
  const walls=poly.map((p,i)=>{
   const edge=sub(poly[(i+1)%poly.length],p)
   requireThat(poly.slice(i+1).every(q=>norm(sub(p,q))>e)&&norm(edge)>e,'请去除重复顶点')
   const w=unit(cross(n,edge))
   requireThat(poly.every(q=>dot(w,sub(q,p))>=-e),'顶点须沿凸面边界依次排列，凹面先分片')
   return {p,w}
  })
  return {o,n,e,walls}
 }
 function clip(x,d,planes,lo,hi){
  const e=Math.max(...planes.map(f=>f.e))
  for(const {p,w} of planes.flatMap(f=>f.walls)){
   const c=dot(w,sub(x,p)),m=dot(w,d)
   if(Math.abs(m)<eps){if(c < -e)return {kind:'empty'}}
   else if(m>0)lo=Math.max(lo,-c/m)
   else hi=Math.min(hi,-c/m)
  }
  if(lo>hi+e)return {kind:'empty'}
  requireThat(Number.isFinite(lo)&&Number.isFinite(hi),'无法稳定确定边界')
  if(hi-lo<=e)lo=hi=(lo+hi)/2
  return {kind:lo===hi?'point':'segment',ends:[lo,hi].map(t=>add(x,mul(d,t)))}
 }
 function meet(a,b){
  const A=plane(a),B=plane(b),d=cross(A.n,B.n)
  const h=dot(B.n,sub(B.o,A.o))
  if(norm(d)<eps)return {kind:Math.abs(h)<=Math.max(A.e,B.e)?'coplanar':'parallel'}
  const x=add(A.o,mul(cross(d,A.n),h/dot(d,d)))
  return clip(x,unit(d),[A,B],-Infinity,Infinity)
 }
 function pierce(a,b,poly){
  const p=plane(poly),v=sub(vec(b),vec(a)),len=norm(v)
  requireThat(len>tol([a,b]),'线段需要两个不同端点')
  const d=unit(v),h=dot(p.n,sub(p.o,a)),den=dot(d,p.n)
  if(Math.abs(den)<eps)return Math.abs(h)>p.e?{kind:'parallel'}:{...clip(a,d,[p],0,len),coplanar:true}
  const t=h/den,x=add(a,mul(d,t))
  return t< -p.e||t>len+p.e||p.walls.some(({p:q,w})=>dot(w,sub(x,q))< -p.e)?
   {kind:'empty'}:{kind:'point',ends:[x,x],t:t/len}
 }
 const has=(o,k)=>Object.prototype.hasOwnProperty.call(o,k)
 const axis={front:[-1,-3,2],top:[-1,2,3],left:[2,-3,1]}
 function camera(p,key){
  vec(p);requireThat(has(axis,key),'未知视图')
  return axis[key].map(k=>p[Math.abs(k)-1]*Math.sign(k))
 }
 function views(p){return Object.fromEntries(Object.keys(axis).map(k=>[k,camera(p,k).slice(0,2)]))}
 function lift(given,tolerance=1e-8){
  requireThat(Number.isFinite(tolerance)&&tolerance>=0,'检查坐标容差')
  const p=[null,null,null]
  for(const [key,pair] of Object.entries(given)){
   requireThat(has(axis,key),'未知视图')
   vec(pair,2).forEach((x,i)=>{
    const a=axis[key][i],j=Math.abs(a)-1,v=x*Math.sign(a)
    requireThat(p[j]===null||Math.abs(v-p[j])<=tolerance,'同名点的 '+ 'xyz'[j] +' 坐标不一致')
    if(p[j]===null)p[j]=v
   })
  }
  requireThat(!p.includes(null),'缺少独立视图')
  return p
 }
 // Map course axes to the legacy rotating camera without changing old models.
 function scene(center,scale=1){
  vec(center);requireThat(Number.isFinite(scale)&&scale>0,'比例应为正')
  return p=>add([150,184,130],mul(camera(sub(vec(p),center),'top'),scale/.9))
 }
 function iso(p){const [x,y,z]=vec(p);return [(y-x)*Math.sqrt(3)/2,(x+y)/2-z]}
 function oblique(p){const [x,y,z]=vec(p);return [-x+y*Math.SQRT2/4,y*Math.SQRT2/4-z]}
 function arc(center,u,v,r,start=0,end=2*Math.PI,count=120){
  vec(center);vec(u);vec(v)
  requireThat([r,start,end].every(Number.isFinite)&&Math.abs(dot(u,v))<eps&&Math.abs(norm(u)-1)<eps&&Math.abs(norm(v)-1)<eps&&r>0&&Number.isInteger(count)&&count>=1&&count<=100000,'检查正交单位基、半径、角度与分段数')
  return Array.from({length:count+1},(_,i)=>{
   const t=start+(end-start)*i/count
   return add(center,add(mul(u,r*Math.cos(t)),mul(v,r*Math.sin(t))))
  })
 }
 // Camera returns [screen x, screen y, depth toward observer]. Split at projected
 // boundaries AND equal depth. No finite sample can certify an entire edge.
 function split(A,B,faces,view='front'){
  const cam=typeof view==='function'?view:p=>camera(p,view)
  const proj=p=>vec(cam(vec(p))),a=proj(A),b=proj(B),hits=[]
  requireThat(norm(sub(A,B))>tol([A,B]),'零长棱边')
  const det=(p,q)=>p[0]*q[1]-p[1]*q[0]
  for(const face of faces){
   plane(face)
   const poly=face.map(proj),o=poly[0],e=tol([a,b,...poly])
   for(let j=1;j+1<poly.length;j++){
    const u=sub(poly[j],o),v=sub(poly[j+1],o),area=det(u,v)
    if(Math.abs(area)<=eps*norm(u)*norm(v))continue
    function values(q){
     const w=sub(q,o),s=det(w,v)/area,t=det(u,w)/area
     return [s,t,1-s-t,s*u[2]+t*v[2]-w[2]]
    }
    const l=values(a),r=values(b)
    if(Math.max(l[3],r[3])<=e)continue
    let lo=0,hi=1
    for(let k=0;k<4;k++){
     const zero=z=>Math.abs(z)<=(k===3?e:eps)?0:z
     const x=zero(l[k]),y=zero(r[k])
     if(x<0&&y<0){hi=-1;break}
     if(x<0)lo=Math.max(lo,x/(x-y))
     if(y<0)hi=Math.min(hi,x/(x-y))
    }
    if(hi-lo>eps)hits.push([lo,hi])
   }
  }
  let last=0
  const result=[]
  function emit(lo,hi,hidden){
   if(hi-lo<=eps)return
   const prev=result[result.length-1]
   if(prev&&prev.hidden===hidden)prev.hi=hi
   else result.push({lo,hi,hidden})
  }
  for(const [lo,hi] of hits.sort((u,v)=>u[0]-v[0])){
   emit(last,lo,false);emit(Math.max(last,lo),hi,true);last=Math.max(last,hi)
  }
  emit(last,1,false)
  const at=t=>add(A,mul(sub(B,A),t))
  return result.map(s=>({...s,a:at(s.lo),b:at(s.hi)}))
 }
 // Infinite orthogonal cylinders x²+y²=R² and y²+z²=r². Return all branches at y.
 function cylinders(R,r,y){
  requireThat([R,r,y].every(Number.isFinite)&&R>0&&r>0,'检查半径与截面')
  if(Math.abs(y)>Math.min(R,r))return []
  function roots(a){const d=Math.sqrt((a-Math.abs(y))*(a+Math.abs(y)));return d?[-d,d]:[0]}
  return roots(R).flatMap(x=>roots(r).map(z=>[x,y,z]))
 }
 return {meet,pierce,split,camera,scene,views,lift,iso,oblique,arc,cylinders}
})()
if(typeof module!=='undefined'&&module.exports)module.exports=EDT
