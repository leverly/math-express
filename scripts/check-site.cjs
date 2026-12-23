const http=require('node:http'),path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict')
const start=require('../lessons/train-bridge/browser.cjs')
const docs=path.resolve('publish')
const types={'.html':'text/html; charset=utf-8','.svg':'image/svg+xml','.jpg':'image/jpeg','.js':'application/javascript','.mp3':'audio/mpeg','.mp4':'video/mp4','.pdf':'application/pdf'}
const server=http.createServer((req,res)=>{
 let file=new URL(req.url,'http://localhost').pathname.replace(/^\/math-express\//,'')
 if(!file||file.endsWith('/'))file+='index.html'
 const full=path.resolve(docs,file)
 if(!full.startsWith(docs+path.sep)||!fs.existsSync(full)||!fs.statSync(full).isFile())return res.writeHead(404).end()
 res.writeHead(200,{'Content-Type':types[path.extname(full)]||'application/octet-stream'})
 fs.createReadStream(full).pipe(res)
})
;(async()=>{
 let base=process.env.SITE_URL
 if(!base){await new Promise(ok=>server.listen(0,'127.0.0.1',ok));base='http://127.0.0.1:'+server.address().port+'/math-express/'}
 const b=await start()
 try{
  fs.mkdirSync('checks',{recursive:true})
  for(let [width,height] of [[1280,800],[390,844]]){
   const p=await b.newPage({viewport:{width,height},hasTouch:width<500,isMobile:width<500})
   const errs=[]
   p.on('pageerror',e=>errs.push(e.message));p.on('response',r=>{if(r.status()>=400)errs.push(r.url())})
   await p.goto(base,{timeout:45000})
   assert.equal(await p.locator('article').count(),2)
   assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth&&Array.from(document.images).every(i=>i.naturalWidth>0)))
   await p.screenshot({path:'checks/index'+width+'.jpg',quality:90,fullPage:true})
   for(const id of ['train-bridge','chicken-rabbit']){
    await p.locator('a.cover[href="./'+id+'/"]').click()
    await p.waitForSelector('a.brand')
    // The logo is static, but lesson.js creates the navigation after it loads.
    await p.locator('nav button').nth(5).waitFor({state:'attached',timeout:30000})
    assert.equal(await p.locator('nav button').count(),6)
    await p.locator('.listen').first().click()
    await p.locator('nav button').nth(2).click()
    await p.waitForSelector(id==='train-bridge'?'#scrub':'.slot')
    await p.locator('a.brand').click()
    await p.waitForSelector('a.cover')
   }
   assert.deepEqual(errs,[])
   console.log('PASS',base,width,'covers, both lessons, navigation and return links')
   await p.close()
  }
 }finally{await b.close()}
})().catch(err=>{console.error(err);process.exitCode=1}).finally(()=>server.close())
