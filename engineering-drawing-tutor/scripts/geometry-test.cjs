// Optional Node check of the exact helpers used in the projection page.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(path.join(__dirname,'..','assets',f),'utf8')
const html=read('template.html'),vector=html.slice(html.indexOf('const add='),html.indexOf('let step='))
const G=Function(vector+'\n'+read('geometry.js')+'\nreturn EDT')()
const P=[[0,0,0],[4,0,0],[4,4,0],[0,4,0]]
const Q=[[1,2,-1],[7,2,-1],[7,2,1],[1,2,1]]
assert.deepEqual(G.meet(P,Q).ends.map(v=>v.map(Math.abs)),[[1,2,0],[4,2,0]])
assert.equal(G.meet(P,P).kind,'coplanar')
assert.equal(G.meet(P,P.map(([x,y])=>[x,y,2])).kind,'parallel')
assert.equal(G.meet(P,Q.map(([x,y,z])=>[x+3,y,z])).kind,'point')
assert.equal(G.meet(P,Q.map(([x,y,z])=>[x+4,y,z])).kind,'empty')
const axes=[[1,0,0],[0,1,0],[0,0,1]]
for(const [i,a] of axes.map(G.iso).entries()){
 const b=G.iso(axes[(i+1)%3])
 assert(Math.abs(Math.hypot(...a)-1)<1e-9)
 assert(Math.abs(a[0]*b[0]+a[1]*b[1]+.5)<1e-9)
}
assert(Math.abs(Math.hypot(...G.oblique([0,24,0]))-12)<1e-9)
for(const [x,y,z] of G.arc([3,5,7],axes[0],axes[2],6)){
 assert(Math.abs(Math.hypot(x-3,z-7)-6)<1e-9&&y===5)
}
assert.deepEqual(G.views([1,2,3]),{front:[-1,-3],top:[-1,2],left:[2,-3]})
console.log('Geometry checks passed')
