const cp=require('child_process'),path=require('path'),assert=require('assert');
// Run only on the trusted bundled examples. Node 22+ and local Chromium/Edge.
const fs=require('node:fs'),os=require('node:os')
const exe=process.argv[3]||process.env.EDT_BROWSER
if(!exe||!process.argv[2])throw Error('node browser-test.cjs HTML_FOLDER BROWSER_EXECUTABLE')
const profile=fs.mkdtempSync(path.join(os.tmpdir(),'edt-browser-'))
const chrome=cp.spawn(exe,['--headless=new','--disable-gpu','--disable-extensions','--disable-crash-reporter','--remote-debugging-port=0','--no-first-run','--user-data-dir='+profile,'--window-size=1200,620','about:blank'],{stdio:['ignore','ignore','pipe','pipe','pipe'],windowsHide:true});
const watchdog=setTimeout(()=>{console.error('Browser timeout');chrome.kill();process.exit(1)},90000)
chrome.on('exit',()=>{clearTimeout(watchdog)
 if(path.dirname(profile)===path.resolve(os.tmpdir())&&/^edt-browser-[A-Za-z0-9]{6}$/.test(path.basename(profile))){
  fs.rm(profile,{recursive:true,force:true,maxRetries:3},err=>{if(err)console.warn('Temporary browser profile still in use')})
 }
})
let id=0,sid,pending={},ws;
function send(method,params={}){return new Promise(ok=>{pending[++id]=ok;ws.send(JSON.stringify({id,method,params,sessionId:sid}))})}
const wait=()=>new Promise(r=>setTimeout(r,240));
async function js(expression){let r=await send('Runtime.evaluate',{expression,userGesture:true,returnByValue:true,awaitPromise:true});if(r.exceptionDetails)throw Error(r.exceptionDetails.exception.description);return r.result.value}
(async()=>{
chrome.stderr.resume();let port;
for(let i=0;i<35;i++){try{port=require('fs').readFileSync(path.join(profile,'DevToolsActivePort'),'utf8').trim().split(/\r?\n/);break}catch{await wait()}}
if(!port?.[1])throw Error('Browser did not supply a debugging endpoint')
ws=new WebSocket('ws://127.0.0.1:'+port[0]+port[1]);
await new Promise((ok,fail)=>{ws.onopen=ok;ws.onerror=fail});
ws.onmessage=e=>{const r=JSON.parse(e.data);if(pending[r.id]){pending[r.id](r.result||r.error);delete pending[r.id]}};
const t=(await send('Target.getTargets')).targetInfos.find(t=>t.type==='page');
sid=(await send('Target.attachToTarget',{targetId:t.targetId,flatten:true})).sessionId;
await send('Runtime.enable')
const folder=path.resolve(process.argv[2])
const failed=[]
async function check(tag,expr){
 try{if(await js(expr))return console.log('OK',tag)}
 catch(err){console.log('ERROR',String(err).slice(0,135))}
 failed.push(tag);console.log('FAIL',tag)
}
for(const name of ['visibility','planes','views','ellipse','cad','piercing']){
 const url=require('url').pathToFileURL(path.join(folder,name+'.html')).href
 await send("Page.navigate",{url});await wait()
 const cad=name==='cad'
 if(!cad){
 await check(name+' original',"$('reset').click();originalOnly&&!opened&&!$('answer').checked")
 if(name==='visibility'){
  await check('linked panel and traces', "$( 'next').click();selected='P';draw();const p2=svgs.every(s=>s.querySelector('polygon[data-k=P]').getAttribute('fill')==='#8744c1');const present=!!$('two').querySelector('[data-trace]');$('traces').click();p2&&present&&!$('two').querySelector('[data-trace]')")
  await check('offline question context',"(async()=>{Object.defineProperty(navigator,'clipboard',{configurable:true,value:{writeText:async s=>{window.copied=s}}});$('ask').click();await $('copy').onclick();return copied.includes('例 1')&&copied.includes('yaw')&&copied.includes('traces')&&copied.includes('第1步')})()")
  await check('replay',"$('replay').click();step===0&&originalOnly&&!selected")
 }
 await check(name+' stages',`(()=>{
 $('reset').click()
 for(let j=0;j<lessons.length;j++){
 go(j);if(!canShow())$('choices').firstChild.click()
 if(step!==j||!opened)return false
 const now=svgs.map(s=>s.innerHTML).join('')
 if(/NaN|Infinity/.test(now))return false
 if(j+1<lessons.length){go(j+1);if(opened)$('show').click()
 if(now!==svgs.map(s=>s.innerHTML).join(''))return false
 $('prev').click();if(now!==svgs.map(s=>s.innerHTML).join(''))return false}
 }
 return true})()`)
 await check(name+' local',`(()=>{
 selected=$('two').querySelector('[data-k]').dataset.k;draw()
 $('ask').click();$('input').value='?';$('input').dispatchEvent(new Event('input'))
 const state=()=>JSON.stringify([step,answers,opened,selected,yaw,pitch,views,$('input').value])
 const saved=state();$('focusStep').click();part(2);yaw=2;zoom(0,2,[0,0]);$('back').click();return state()===saved})()`)
 await check(name+' linked',`svgs.every(svg=>svg.querySelector('[stroke="#8744c1"],[fill="#8744c1"]'))`)
 if(name==='visibility'){
 await check('front and reverse',`selected='';$('front').click();let frontHidden=$('three').querySelectorAll('[stroke-dasharray="7 5"]').length;yaw=Math.PI;draw();frontHidden>0&&!$('three').querySelector('[stroke-dasharray="7 5"]')`)
 await check('gate',`$('reset').click();go(4);step===3&&!opened&&$('next').disabled&&!$('two').querySelector('[stroke-dasharray="9 6"]')`)
 await check('no local hint leak',`$('ask').click();$('focusStep').click();!$('explain').textContent.includes(lessons[step][5])`)
 await js("$('back').click();$('choices').firstChild.click();go(4);$('front').click()")
 }
 if(name==='piercing'){
  await check('crossing', "hit.kind==='point'&&hit.t===.5&&parts[0][0].hidden&&!parts[1][0].hidden")
  await check('two decisions', "$('reset').click();go(8);const locked=step===4&&!opened;$('choices').firstChild.click();go(8);locked&&step===7&&!opened")
  await check('left camera', "$('leftview').click();Math.abs(yaw-Math.PI/2)<1e-8&&pitch===0")
  await check('scale and sign', "(()=>{for(const v of ['front','top','left']){ $(v==='front'?v:v+'view').click(); for(const p of [A,B,K,...P]){const val=sub(project(world(p)),project(world(K))),ref=mul(sub(EDT.views(p)[v],EDT.views(K)[v]),1.38);if(Math.hypot(...sub(val,ref))>1e-7)return false}}return true})()")
 }
 if(name==='planes'){
 await check('one scale',`Math.abs(Math.hypot(...sub(F(P[0]),F(P[1])))/180-Math.hypot(...sub(H(P[1]),H(P[2])))/200)<1e-9`)
 await check('length',`Math.abs(Math.hypot(...sub(M,N))-150)<1e-8`)
 }
 if(name==='views'){
 await check('given only',`$('baseView').click();!$('two').querySelector('[data-k=axis]')`)
 await check('one 3D edge per step',`(()=>{let old=0;for(let n=0;n<lessons.length;n++){go(n);const count=$('three').querySelectorAll('line[data-k]').length;if(count-old>1)return false;old=count}return old>=18})()`)
 await check('left view',`!!$('leftview')`)
 }
 if(name==='ellipse')await check('origin correct',`$('two').querySelector('circle').dataset.k!=='X'`)
 }else{
 await check('CAD endpoints', "go(17);pause();t=1;draw();const moved=[...svg.querySelectorAll('line')].find(n=>n.getAttribute('stroke')==='#ffb356');moved.x1.baseVal.value===200&&moved.x2.baseVal.value===440")
 await check('CAD states',`course.steps.every((s,j)=>{go(j);t=1;draw();return !/NaN|Infinity/.test(svg.innerHTML)})`)
 await check('CAD back stable',`el('prev').click();t===1&&!run`)
 await js("go(17);el('replay').click()");await wait();await check('CAD animation',`t>0&&t<1`)
 await check('CAD preview',`pause();view(1);view(-1);view(0);i===17&&mode===0`)
 await check('CAD help',`el('check').click();!run&&!el('help').hidden`)
 await send('Page.reload');await wait();await check('CAD resume',"i===17")
 await js("localStorage.setItem(key,'1.5')");await send('Page.reload');await wait()
 await check('bad progress',`i===0&&el('step').textContent===course.steps[0].title`)
 await js("localStorage.removeItem(key)");await send('Page.reload');await wait()
 }
 if(name==='visibility'||cad){
await send("Page.bringToFront");await send("Emulation.setFocusEmulationEnabled",{enabled:true});let xy=await js("(()=>{let e=document.getElementById('full');e.scrollIntoView();let r=e.getBoundingClientRect();return {x:r.x+10,y:r.y+10}})()");for(let type of ["mousePressed","mouseReleased"])await send("Input.dispatchMouseEvent",{type,...xy,button:"left",clickCount:1});await wait();assert(await js("!!document.fullscreenElement"))
for(const fullscreen of [true,false]){
if(!fullscreen){await js("document.dispatchEvent(new KeyboardEvent('keydown',{key:'Escape'}))");await wait();assert(await js("!document.fullscreenElement"))}
for(const id of cad?['screen']:['two','three']){
const [x,y]=await js("(()=>{let e=document.getElementById('"+id+"');e.scrollIntoView({block:'center'});let b=e.getBoundingClientRect();return [b.x+b.width/2,b.y+b.height/2]})()")
const value=cad?'[ox,z]':id==='two'?'[views[0].x,views[0].z]':'[yaw,views[1].z]'
const start=await js(value)
const scroll='(document.fullscreenElement||document.scrollingElement).scrollTop'
const prevScroll=await js(scroll)
const deltaY=prevScroll>10?-32:32
const mouse=(type,opts)=>send("Input.dispatchMouseEvent",{type,x,y,...opts})
await mouse('mouseWheel',{deltaY,deltaX:0});await wait();assert.deepEqual(start,await js(value))
assert.notEqual(prevScroll,await js(scroll),'native scroll '+id)
const zoomStart=await js(scroll)
await mouse('mousePressed',{button:'left',buttons:1,clickCount:1});await mouse('mouseMoved',{button:'left',buttons:1,x:x+32});await mouse('mouseWheel',{buttons:1,deltaY:-100,deltaX:0});await wait()
await mouse('mouseReleased',{button:'left',clickCount:1})
assert.equal(zoomStart,await js(scroll))
const done=await js(value);console.log(id,start,done);assert(start[0]!==done[0]&&done[1]>start[1])
}}}
}
console.log('Failures:',failed);if(failed.length)process.exitCode=2
})().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{if(ws?.readyState===1)ws.send(JSON.stringify({id:++id,method:'Browser.close'}));else chrome.kill()})

