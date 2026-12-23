const start=require('./browser.cjs'),assert=require('assert/strict'),path=require('path')
const base=process.env.LESSON_URL || require('node:url').pathToFileURL(path.resolve('offline/火车过桥.html')).href
const url=base+(base.includes('?')?'&':'?')+'test'
require('node:fs').mkdirSync('checks',{recursive:true})
;(async()=>{const browser=await start()
try{
const small=process.argv.includes('small'),full=process.argv.includes('full')
const p=await browser.newPage({viewport:small?{width:390,height:844}:{width:1440,height:900},isMobile:small,hasTouch:small})
const err=[],tag=small?'m':'d'
p.on('pageerror',e=>{console.log('ERROR',e);err.push(e)})
p.on('request',r=>{if(/^https?:/.test(r.url()) && new URL(r.url()).origin!==new URL(url).origin)err.push(r.url())})
p.on('response',r=>{if(r.status()>=400)err.push([r.status(),r.url()])})
p.setDefaultNavigationTimeout(45000)
p.setDefaultTimeout(8000)
await p.goto(url)
const r=()=>p.evaluate(()=>window.inspectState())
const click=sel=>small?p.tap(sel):p.click(sel),act=a=>click('[data-act="'+a+'"]'),pick=n=>click('[data-val="'+n+'"]')
const phase=async n=>{let q=await r();assert.equal(q.phase,n);assert.equal(q.flat,false)}
const shot=async n=>{await p.waitForTimeout(200);await p.screenshot({path:'checks/'+tag+n+'.jpg',quality:89})
const bad=await p.evaluate(()=>[...document.querySelectorAll('button,header,nav,#hint,.timing,.question,.formula,#deck,#cameras')].filter(el=>{let r=el.getBoundingClientRect();return r.width&&(r.left<0||r.right>innerWidth+1||r.top<0||r.bottom>innerHeight+1)}).map(el=>el.tagName+el.textContent))
if(bad.length)console.log(n,bad)}
const waitFor=ph=>p.waitForFunction(ph=>window.inspectState().phase===ph,ph,{timeout:23000})
await phase('scene');await shot('01');await act('intro');await shot('intro');await act('next');await phase('guess')
await act('saveGuess');await pick(15);await shot('02')
if(small){await p.fill('#seconds','17')}
await act('saveGuess');await phase('idea');await shot('idea');await pick(1);await phase('ready');assert.equal((await r()).record.prediction,small?17:15)
await act('play');await p.waitForTimeout(600);await act('play');await phase('paused');let d=(await r()).d;assert(d>0);await p.waitForTimeout(190);assert.equal((await r()).d,d)
await act('lab');await phase('lab');await act('leave');assert.equal((await r()).d,d)
if(full){await act('play');await waitFor('look')}else{await p.focus('#scrub');await p.keyboard.press('End')}
await phase('look');await shot('03');await act('early');await phase('oops');await act('stay');await phase('drag')
await act('check');await phase('drag')
let {nose,tail}= (await r()).geom
if(small){
 const c=await p.context().newCDPSession(p)
 for(let i=0;i<12;i++)await c.send('Input.dispatchTouchEvent',{type:i===0?'touchStart':i===11?'touchEnd':'touchMove',touchPoints:i===11?[]:[{x:tail[0]+4+(nose[0]-tail[0])*i/10,y:tail[1]-7}]})
}else{
 await p.mouse.move(tail[0]+20,tail[1]-13);await p.mouse.down();await p.mouse.move(nose[0]+20,nose[1]-13,{steps:12});await p.mouse.up()
}
assert.equal((await r()).d,400)
await act('more');await act('check');await phase('drag');await act('less');await act('check');await phase('match');await shot('match')
await act('next');await phase('observe');await shot('04')
await act('attach');await phase('compare');assert.equal((await r()).L,140);await shot('compare');await pick('桥长');await act('attach');assert.equal((await r()).L,100);assert.equal(await p.textContent('[data-act=attach]'),'加挂车厢');await act('attach');await pick('车长');await phase('rule');await shot('rule')
await act('next');await phase('sum');await pick('－');await pick('＋');await phase('op');await shot('05')
await pick('×');await pick('÷');await phase('time');await pick(15);await pick(20);await phase('answer');await shot('answer')
await act('replay');await phase('replay');await act('stop');await act('next');await phase('inside');await shot('06')
await pick(20);await pick(10);await phase('verify');if(full)await waitFor('insideEnd');else await act('stop')
await phase('insideEnd');await act('tunnel');await phase('tunnel');await shot('tunnel')
await p.fill('#seconds','12');await act('submit');await phase('tunnel');await shot('hint')
await p.fill('#seconds','18');await act('submit');await phase('tunnelRun')
if(full)await waitFor('tunnelEnd');else await act('stop')
await phase('tunnelEnd');await shot('end');await act('ticket');await phase('ticket')
assert.deepEqual((await r()).record.complete,[0,1,2,3,4,5]);await shot('ticket')
await act('film');await p.waitForFunction(()=>document.querySelector('video').currentTime>0.1,null,{timeout:30000})
let vp=await p.evaluate(()=>{const v=document.querySelector('video');return [v.duration,v.currentTime,v.videoWidth]})
console.log(tag,'film',vp);assert(vp[1]>0&&Math.abs(vp[0]-59)<.05)
await act('close');await act('lab');await shot('lab');await act('leave');await phase('ticket')
await act('review');await phase('ready')
await p.goto(url+'&flat');assert((await r()).flat)
for(const [width,height] of [[320,568],[375,667],[768,1024],[844,390],[920,710],[1024,768],[1280,720],[1300,800]]){
 await p.setViewportSize({width,height})
 for(const n of [0,1,2,3,4,5]){
  await p.evaluate(i=>document.querySelector('[data-index="'+i+'"]').click(),n)
  const overlap=await p.evaluate(()=>{
   const rect=q=>document.querySelector(q).getBoundingClientRect(),nav=rect('nav'),title=rect('h1')
   let out=[]
   for(let i of ['.brand','.tools']){
    const b=rect(i)
    if(nav.left<b.right&&nav.right>b.left&&nav.top<b.bottom&&nav.bottom>b.top)out.push(i)
   }
   if(title.top<nav.bottom-1)out.push('title')
   for(let b of document.querySelectorAll('#deck button,#deck input')){
    let {left,right,bottom}=b.getBoundingClientRect()
    if(left<0||right>innerWidth||bottom>innerHeight)out.push('control')
   }
   return out
  })
  if(overlap.length)console.log('Overlap',width,n,overlap)
 }
}
console.log('PASS',tag,'all stages',err);assert.equal(err.length,0)
}finally{await browser.close()}})().catch(e=>{console.error(e);process.exitCode=1})
