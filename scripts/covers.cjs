const start=require('../lessons/train-bridge/browser.cjs')
const {pathToFileURL}=require('node:url')
const path=require('node:path')
;(async()=>{
 const b=await start()
 try{
  for(const id of ['train-bridge','chicken-rabbit']){
   const p=await b.newPage({viewport:{width:1160,height:652}})
   await p.goto(pathToFileURL(path.resolve('lessons',id,'dist/index.html')).href+'?test')
   const train=id==='train-bridge'
   if(train){
    await p.click('[data-index="2"]')
    await p.locator('#scrub').fill('173')
    await p.addStyleTag({content:'header,#console,#mark,#topic,#touch{visibility:hidden!important}'})
   }else{
    await p.addStyleTag({content:'header,#topic,#dock,.figure .pill{display:none!important}body main{padding:0}#field .cast{height:67%;width:77%;margin-top:6%}#field .figure.middle{height:82%;margin-top:6vh}'})
   }
   await p.waitForTimeout(500)
   const flat=await p.evaluate(()=>window.testFarm?window.testFarm.read().flat:window.inspectState().flat)
   if(flat)throw Error('3D unavailable')
   await p.screenshot({path:'site/'+id+'.jpg',quality:92})
   await p.close()
  }
 } finally{await b.close()}
})()
