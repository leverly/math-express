const start=require('./browser.cjs'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),{pathToFileURL}=require('url')
;(async()=>{
const browser=await start()
try{
 const p=await browser.newPage({viewport:{width:1280,height:800}})
 let errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('request',r=>{if(/^https?:/.test(r.url()))errors.push(r.url())})
 for(const file of process.argv.slice(2)){
  await p.goto(pathToFileURL(path.resolve(file)).href)
  await p.waitForSelector('[data-act="model"]')
  await p.click('[data-act="listen"]')
  await p.waitForSelector('.listen.playing',{timeout:5500})
  await p.click('[data-act="next"]')
  await p.focus('[data-act=swap]')
  await p.keyboard.press('Space')
  await p.click('[data-act="next"]')
  for(let i of [1,3,4,6,7])await p.click('[data-act="swap"][data-val="'+i+'"]')
  assert.equal(await p.textContent('.gap'),'正好！')
  await p.click('[data-act=next]');await p.click('[data-act=choice][data-val="2"]')
  await p.click('[data-act=hide]')
  assert.equal(await p.locator('.mask').count(),8)
  assert.equal(await p.locator('.print .green').count(),5)
  assert.equal(await p.locator('nav button').count(),6)
  assert.deepEqual(errors,[])
  console.log('Verified',file)
 }
}finally{await browser.close()}
})()
