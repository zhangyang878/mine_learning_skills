// Node 18+, no dependency on DOM or template source layout.
const G=require('../assets/geometry.js'),assert=require('node:assert/strict')
const close=(a,b,e=1e-7)=>assert.ok(Math.abs(a-b)<e,a+' != '+b)
function same(p,q){assert.equal(p.length,q.length);p.forEach((x,i)=>close(x,q[i]))}
const sq=[[0,0,0],[4,0,0],[4,4,0],[0,4,0]],v=[[1,2,-1],[7,2,-1],[7,2,1],[1,2,1]]
const shifted=(A,k)=>A.map(([x,y,z])=>[x+k,y,z])
for(const [kind,f] of [['parallel',sq.map(([x,y])=>[x,y,2])],['coplanar',sq],['point',shifted(v,3)],['empty',shifted(v,4)]]){
 assert.equal(G.meet(sq,f).kind,kind)
}
for(const scale of [1e-5,1,1e6])for(const flip of [true,false]){
 const transform=f=>f.map(p=>p.map(x=>x*scale))
 const P=transform([sq[0],[2,0,0],...sq.slice(1)]),Q=transform(v)
 const r=G.meet(flip?P.reverse():P,Q)
 assert.equal(r.kind,'segment')
 r.ends.sort((a,b)=>a[0]-b[0]).forEach((p,i)=>same(p.map(x=>x/scale),[i?4:1,2,0]))
}
for(const shape of [[],[...sq,sq[0]],[[NaN,1,2],...sq.slice(1)],[...sq.slice(0,2),[1,1,0],...sq.slice(2)],[...sq.slice(0,3),[0,4,1]]]){
 assert.throws(()=>G.meet(shape,sq))
}
// A sloping face z=x clipped by a vertical face y=2
const slope=sq.map(([x,y])=>[x,y,x])
const cut=G.meet(slope,[[1,2,-1],[8,2,-1],[8,2,6],[1,2,6]])
assert.equal(cut.kind,'segment')
cut.ends.sort((a,b)=>a[0]-b[0]).forEach((p,i)=>same(p,i?[4,2,4]:[1,2,1]))
const through=(a,b)=>G.pierce(a,b,sq)
same(through([1,2,3],[1,2,-1]).ends[0],[1,2,0])
assert.equal(through([5,2,3],[5,2,-1]).kind,'empty')
assert.equal(through([1,1,2],[3,3,2]).kind,'parallel')
assert.equal(through([0,0,0],[2,0,0]).kind,'segment')
assert.equal(through([-1,-1,0],[0,0,0]).kind,'point')
assert.equal(through([0,0,2],[0,0,1]).kind,'empty')
assert.throws(()=>through([0,0,0],[0,0,0]))
const P=[1,2,3],s=G.views(P)
assert.deepEqual(s,{front:[-1,-3],top:[-1,2],left:[2,-3]})
for(const k of Object.keys(s)){const copy={...s};delete copy[k];same(G.lift(copy),P)}
assert.throws(()=>G.lift({front:s.front}))
assert.throws(()=>G.lift({...s,top:[3,2]}))
const axes=[[1,0,0],[0,1,0],[0,0,1]]
for(const [i,a] of axes.map(G.iso).entries()){
 const b=G.iso(axes[(i+1)%3]);close(Math.hypot(...a),1);close(a[0]*b[0]+a[1]*b[1],-.5)
}
same(G.oblique([0,-24,0]),[-6*Math.SQRT2,-6*Math.SQRT2])
for(const [x,y,z] of G.arc([3,5,7],axes[0],axes[2],6)){
 close(Math.hypot(x-3,z-7),6);close(y,5)
 const [a,b]=G.iso([x-3,0,z-7])
 close(4*a*a/3+(a/Math.sqrt(3)+b)**2,36)
}
for(const r of [NaN,Infinity,-1,0])assert.throws(()=>G.arc(P,axes[0],axes[1],r))
assert.throws(()=>G.arc(P,axes[0],axes[0],5))
for(const [y,count] of [[-4,0],[-3,2],[0,4],[2.9,4],[3,2],[4,0]]){
 const pts=G.cylinders(5,3,y);assert.equal(pts.length,count)
 for(const [x,b,z] of pts){close(b,y);close(x*x+y*y,25);close(y*y+z*z,9)}
}
assert.equal(G.cylinders(3,3,3).length,1)
const span=(a,b,faces=[sq])=>G.split(a,b,faces,'top')
const hidden=r=>r.filter(p=>p.hidden).map(({lo,hi})=>[lo,hi]).flat()
same(hidden(span([-1,2,-1],[5,2,-1])),[1/6,5/6])
same(hidden(span([-1,2,-1],[5,2,1])),[1/6,.5])
same(hidden(span([-1,2,-1],[5,2,-1],[sq,shifted(sq,1)])),[1/6,1])
same(hidden(span([0,2,0],[4,2,0])),[])
same(hidden(span([-1,1,-1],[1,-1,-1])),[])
// Independent ray oracle for a tilted depth field z=x. Deterministic novel lines.
let seed=1926,n=0
function rand(){seed=seed*16807%2147483647;return seed/2147483647*8-2}
for(let j=0;j<120;j++){
 const a=[rand(),rand(),rand()],b=[rand(),rand(),rand()]
 const parts=span(a,b,[slope])
 close(parts[0].lo,0);close(parts.at(-1).hi,1)
 for(let i=1;i<parts.length;i++)close(parts[i-1].hi,parts[i].lo)
 for(let i=0;i<31;i++){
  const t=(i+.37)/31,[x,y,z]=a.map((v,k)=>v+(b[k]-v)*t)
  assert.equal(parts.find(p=>t>=p.lo&&t<=p.hi).hidden,x>=0&&x<=4&&y>=0&&y<=4&&z<x)
  n++
 }
}
console.log('Projection, finite intersections, ellipse, cylinders and clipping passed. Independent depth probes:',n)
