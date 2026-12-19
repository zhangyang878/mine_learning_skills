// Coordinates: +x left, +y front, +z up. Return screen coordinates before layout.
const EDT=(()=>{
 const eps=1e-8
 const cross=([a,b,c],[x,y,z])=>[b*z-c*y,c*x-a*z,a*y-b*x]
 const norm=v=>Math.hypot(...v)
 function normal(poly){
  const n=cross(sub(poly[1],poly[0]),sub(poly[2],poly[0]))
  if(norm(n)<eps)throw Error('取三个不共线的点')
  if(poly.some(p=>Math.abs(dot(n,sub(p,poly[0])))>eps*norm(n)))throw Error('顶点不共面')
  return unit(n)
 }
 function meet(a,b){
  // Intersect two ordered convex polygons by clipping the common line to their half-spaces.
  const r=normal(a),s=normal(b),d=cross(r,s)
  if(norm(d)<eps)return {kind:Math.abs(dot(r,sub(a[0],b[0])))<eps?'coplanar':'parallel'}
  const x=mul(add(mul(cross(s,d),dot(r,a[0])),mul(cross(d,r),dot(s,b[0]))),1/dot(d,d))
  let lo=-Infinity,hi=Infinity
  for(const [face,n] of [[a,r],[b,s]]){
   for(let j=0;j<face.length;j++){
    const p=face[j],v=cross(n,sub(face[(j+1)%face.length],p))
    if(face.some(q=>dot(v,sub(q,p)) < -eps))throw Error('请先分解凹多边形')
    const c=dot(v,sub(x,p)),m=dot(v,d)
    if(Math.abs(m)<eps){if(c < -eps)return {kind:'empty'}}
    else if(m>0)lo=Math.max(lo,-c/m)
    else hi=Math.min(hi,-c/m)
   }
  }
  if(lo>hi+eps)return {kind:'empty'}
  return {kind:hi-lo<eps?'point':'segment',ends:[lo,hi].map(t=>add(x,mul(d,t)))}
 }
 function views([x,y,z]){return {front:[-x,-z],top:[-x,y],left:[y,-z]}}
 function iso([x,y,z]){return [(y-x)*Math.sqrt(3)/2,(x+y)/2-z]}
 function oblique([x,y,z]){return [-x+y*Math.SQRT2/4,y*Math.SQRT2/4-z]}
 function arc(center,u,v,r,start=0,end=2*Math.PI,count=120){
  if(Math.abs(dot(u,v))>eps||Math.abs(norm(u)-1)>eps||Math.abs(norm(v)-1)>eps||r<=0||!Number.isInteger(count)||count<1)throw Error('请检查正交单位基、半径与分段数')
  return Array.from({length:count+1},(_,i)=>{
   const t=start+(end-start)*i/count
   return add(center,add(mul(u,r*Math.cos(t)),mul(v,r*Math.sin(t))))
  })
 }
 return {meet,views,iso,oblique,arc}
})()
