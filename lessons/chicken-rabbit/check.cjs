const start=require('./browser.cjs'),assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs')
const base=process.env.LESSON_URL||require('node:url').pathToFileURL(path.resolve('offline/鸡兔同笼.html')).href
fs.mkdirSync('checks',{recursive:true})
async function run(browser,mobile,flat){
 const id=(mobile?'m':'d')+(flat?'flat':'')
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1440,height:900},isMobile:mobile,hasTouch:mobile,reducedMotion:flat?'reduce':'no-preference'})
 let errors=[]
 p.on('pageerror',e=>{console.error(e.message);errors.push(e.message)})
 p.on('request',r=>{if(/^https?:/.test(r.url())&&new URL(r.url()).origin!==new URL(base).origin)errors.push(r.url())})
 p.on('response',r=>{if(r.status()>=400)errors.push(r.status())})
 p.setDefaultTimeout(6000)
 await p.goto(base+'?test'+(flat?'&flat':''))
 const read=()=>p.evaluate(()=>window.testFarm.read())
 const st=async phase=>assert.equal((await read()).s.p,phase)
 assert.equal((await read()).flat,flat)
 const act=async(a,v)=>{
  const loc=p.locator('[data-act="'+a+'"]'+(v===undefined?'':'[data-val="'+v+'"]')).first()
  if(mobile)await loc.tap()
  else await loc.click()
 }
 const next=()=>act('next')
 const shot=async n=>{
  if(flat&&!['0','wheels','mid'].includes(n))return
  await p.waitForTimeout(395)
  await p.screenshot({path:'checks/'+id+n+'.jpg',quality:90})
 }
 const range=(id,v)=>p.evaluate(([id,v])=>{const el=document.getElementById(id);el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}))},[id,v])
 await st('scene')
 if(flat)await shot('0')
 if(!flat){
  await shot('0')
  let a=await p.screenshot();await p.waitForTimeout(480);let b=await p.screenshot()
  assert(a.equals(b),'idle picture changed')
 }
 await act('listen')
 await p.waitForFunction(()=>document.querySelector('.listen').classList.contains('playing'))
 await act('model','hen');await act('model','rabbit');assert.equal((await read()).s.seen.length,2);await shot('seen')
 await act('sound');await act('toggle','music');await act('toggle','voice');await act('sound')
 await next();await st('guess');await act('swap',2);await act('less');await act('more');await shot('guess')
 await next();await st('swap')
 assert.equal((await read()).rec.guess,3)
 await act('swap',0);await act('undo')
 await act('swap',0);await act('swap',3);await act('reset');await act('check')
 await act('swap',1);await act('swap',2);await act('swap',6)
 await shot('mid')
 await act('lab');await st('lab')
 assert.equal(await p.locator('#animals').count(),1)
 assert.equal(await p.locator('#target').count(),1)
 await range('animals',12)
 assert.equal(await p.locator('.slot').count(),12)
 assert.equal(await p.getAttribute('#target','max'),'48')
 await range('target',48);await act('all');await act('solve')
 assert.equal((await read()).s.goal,48);await shot('lab')
 await range('animals',2);await act('reset');await range('target',4)
 assert.equal((await read()).s.items.length,2)
 await act('lab');assert.equal((await read()).s.items.reduce((a,b)=>a+b),3)
 await act('swap',0);await act('swap',4);await act('swap',7);await act('undo')
 await shot('match');await next();await st('rule');await shot('rule')
 await act('choice',4);await st('rule');await act('choice',2)
 await st('hide');await shot('hide')
 await act('hide');await st('pairs');await act('pair',5);await act('pair',1);await act('pair',1)
 assert.equal((await read()).s.picked.length,1);await shot('pairs')
 await act('restore');await act('hide')
 for(let i of [1,4,0,2,6])await act('pair',i)
 await st('paired');await shot('pairdone');await next();await st('calc')
 await act('choice',10);await act('choice',16);await act('choice',10);await shot('div')
 await act('choice',5);await shot('last');await act('choice',3);await st('proof')
 await shot('proof');await act('reverse');await shot('rev');await act('reverse')
 await next();await st('challenge');await shot('farm')
 async function fill(a,b){await p.fill('#num0',String(a));await p.fill('#num1',String(b));await act('submit')}
 await act('submit');await st('challenge');await fill(3,6);await st('challenge');await fill(6,4);await st('challenge')
 await act('hint');await fill(4,6);await st('passed');await next();await st('challenge')
 await fill(6,3);await st('challenge');await act('hint');await act('lab');await act('lab')
 assert.deepEqual((await read()).s.inputs,['6','3']);await shot('wheels')
 await fill(5,4);await st('passed');await shot('pass');await next();await st('end')
 assert.deepEqual((await read()).rec.done,[0,1,2,3,4,5]);await shot('end')
 await act('film');await p.waitForFunction(()=>document.querySelector('video').currentTime>.18)
 const video=await p.evaluate(()=>{const v=document.querySelector('video');return [v.duration,v.videoWidth]})
 assert(Math.abs(video[0]-62)<.1&&video[1]===1280)
 await act('close');await act('review');await st('swap')
 for(let i=0;i<5;i++)await act('swap',i)
 await next();await st('end');await act('again');await st('scene')
 if(!flat&&!mobile){
  await p.evaluate(()=>window.testFarm.renderer.forceContextLoss());await p.waitForTimeout(450)
  await p.evaluate(()=>window.testFarm.renderer.forceContextRestore());await p.waitForTimeout(750)
  assert(await p.evaluate(()=>!document.body.classList.contains('flat')&&window.testFarm.renderer.info.render.calls>=7))
  await shot('restored')
 }
 assert.deepEqual(errors,[])
 console.log('PASS',id,'all phases, trial, errors, sound, review, video',video)
 await p.close()
}
async function sizes(b){
 const p=await b.newPage();await p.goto(base+'?test&flat')
 let bad=[]
 for(const [width,height] of [[320,568],[375,667],[390,844],[430,926],[568,320],[667,375],[844,390],[768,1024],[820,1180],[950,730],[980,660],[1024,768],[1130,700],[1280,720],[1440,900],[1920,1080]]){
  await p.setViewportSize({width,height})
  const errors=await p.evaluate(()=>{
   let errors=[]
   const act=(k,v)=>document.querySelector('[data-act="'+k+'"]'+(v===undefined?'':'[data-val="'+v+'"]')).click()
   function inspect(){
    const out=[]
    const height=document.querySelector('main').clientHeight
    for(let el of document.querySelectorAll('header button,nav,.brand,#facts,#field button,#field .pill,#deck,#deck button,#deck input,.print,.paper,.eq,.note,.toy')){
     let r=el.getBoundingClientRect()
     if(!r.width)continue
     if(r.left<-.5||r.top<0||r.right>innerWidth+.5||r.bottom>height+1)out.push(el.className+' outside')
     if(r.width<2||r.height<2)out.push(el.className+' collapsed')
     if(el.matches('.toy,.paper,.print')&&(r.top<document.querySelector('#topic').getBoundingClientRect().bottom-2||r.bottom>document.querySelector('#dock').getBoundingClientRect().top+5))out.push('overlap '+el.className)
    }
    for(const el of document.querySelectorAll('.toy'))if(!el.clientHeight)out.push('zero toy')
    if(out.length)errors.push([document.body.dataset.phase,...new Set(out)])
   }
   for(let i=0;i<6;i++){
    act('jump',i);inspect()
    if(i===3){act('choice',2);act('hide');inspect()}
    if(i===4){act('choice',16);act('choice',10);act('choice',5);inspect();act('choice',3);inspect()}
   }
   act('lab');inspect()
   return errors
  })
  if(errors.length)bad.push([width,errors])
 }
 console.log('Layout exceptions',JSON.stringify(bad));await p.close()
 assert.deepEqual(bad,[])
}
;(async()=>{
 const b=await start()
 try{
 if(process.argv.includes('sizes'))return await sizes(b)
 await run(b,false,false)
 await run(b,true,false)
 await run(b,false,true)
 await sizes(b)
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
