// Node.js, no packages. Run template code with simulated DOM + canvas.
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path')
function load(name) {
 const html=fs.readFileSync(path.join(process.argv[2]||'.','templates',name+'.html'),'utf8'),map={}
 function el(){return {children:[],style:{},classList:{contains:()=>false,add(){},remove(){}},set innerHTML(v){this.html=v;this.children=[]},get innerHTML(){return this.html},append(...a){this.children.push(...a)},getContext(){return new Proxy({},{get:()=>()=>{}})},addEventListener(k,f){this[k]=f},click(){if(!this.disabled)this.onclick()},setAttribute(){},getBoundingClientRect(){return {left:0,top:0,width:640,height:470}},setPointerCapture(){}}}
 const document={createElement:el,getElementById:id=>map[id]??=el()}
 document.getElementById('data').value=map.data.defaultValue=html.match(/<textarea[^>]*>([^<]+)/)?.[1]
 let run=code=>vm.runInContext(code,context,{timeout:1500}),context=vm.createContext({document,console})
 run(html.split('<script>')[1].split('</script>')[0])
 return [map,run]
}
let count=0,bad=0
function check(id,v){count++;if(!v){bad++;console.log('FAIL',id)}}
let [m,run]=load('elimination-tutor')
function solve(data){m.data.value=data;m.run.click();for(let t=0;t<200&&!m.next.disabled;t++)m.next.click();return m.out.textContent}
let v=solve(m.data.defaultValue)
check('nonconsecutive',v.includes('x2, x4')&&v.includes('-2,1,0,0')&&v.includes('-2,0,-1,1'))
m.prev.click(); check('back',!m.next.disabled);m.reset.click();check('reset',m.prev.disabled)
check('contradiction',solve('0 0 1').includes('无解'))
check('zero',solve('0 0 0').includes('x1, x2'))
check('swap',solve('0 1 3\n1 0 2').includes('2,3'))
check('fraction',solve('3 1').includes('1/3'))
check('tiny solution',solve('1000000000 1').includes('1/1000000000'))
check('det -1',solve('100000000 99999999 1\n99999999 99999998 1').includes('1,-1'))
check('invalid',!solve('1 0 2\n1 0')&&m.next.disabled)
check('reject hex',!solve('0x10 1'))
;[m,run]=load('matrix-transform')
m.case.click();check('eigen',m.out.textContent.includes('λ = 2'))
run('x=[0,0];draw()');check('zero excluded',m.out.textContent.includes('零向量'))
run('x=[0.000001,0];draw()');check('tiny eigen',m.out.textContent.includes('λ = 2'))
m.tabs.children[1].click();m.case.click();check('parallel',m.out.textContent.includes('无解'))
run('M=[[1,2],[2,4]];b=[3,6];draw()');check('dependent',m.out.textContent.includes('无穷多'))
run('M=[[0.000001,0],[0,0.000001]];b=[0.000001,0.000001];draw()');check('tiny det',m.out.textContent.includes('唯一解 (1, 1)'))
run('M=[[1,0],[0,0]];b=[0,1];draw()');check('zero row',m.out.textContent.includes('无解'))
;[m,run]=load('vector-visualizer')
m.tabs.children[1].click();check('volume',m.out.textContent.includes('体积 21'))
run('sets[1]=[[1,0,0],[0,1,0],[1,1,0]];draw()');check('plane',m.out.textContent.includes('秩 2'))
run('sets[1]=[[1,0,0],[0,0.000001,0],[0,0,0.000001]];draw()');check('volume small',m.out.textContent.includes('秩 3'))
m.tabs.children[2].click();check('projection',m.out.textContent.includes('u·q = 0'))
run('sets[0]=[[1,0],[1,0.000001]];draw()');check('tiny residual',m.out.textContent.includes('规范基'))
run('sets[0]=[[0,0],[1,0]];draw()');check('projection zero',m.out.textContent.includes('u 为零'))
m.reset.click();m.tabs.children[0].click()
let evt={buttons:0,deltaY:10,preventDefault(){this.done=true}}
m.plot.wheel(evt);check('scroll',!evt.done);evt.buttons=1;m.plot.wheel(evt);check('zoom',evt.done&&run('zoom<1'))
m.reset.click();m.plot.onpointerdown({clientX:458,clientY:189,button:0});m.plot.onpointermove({clientX:412,clientY:235});m.plot.onpointerup()
check('drag',run('sets[0][0][0]===2&&sets[0][0][1]===0'))
if(!process.argv[2]){
 ;[m,run]=load('elimination-tutor')
 check('fraction input',solve('1/2 1/3').includes('2/3'))
 check('zero denominator',!solve('1/0 0')&&m.next.disabled)
 check('dirty input',solve('2 2')&& (m.data.oninput(), !m.out.textContent&&m.next.disabled))
 check('fraction sign',solve('-3/4 1/4').includes('-1/3'))
 check('zero pivot skip',solve('0 0 1 2').includes('x1, x2'))
 check('inconsistent rank',solve('0 0 0;0 0 1'.replace(';','\n')).includes('增广秩 1'))
}
console.log(count-bad,'/',count);if(bad)process.exitCode=1
