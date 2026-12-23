const assert=require('node:assert/strict')
const path=require('node:path'),start=require('./browser.cjs')
;(async()=>{
const b=await start()
try{
 const p=await b.newPage({viewport:{width:1280,height:760}})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.goto(require('node:url').pathToFileURL(path.resolve('offline/火车过桥.html')).href+'?test')
 const st=()=>p.evaluate(()=>window.inspectState())
 const act=a=>p.click('[data-act="'+a+'"]')
 const img=async()=>p.screenshot({type:'png',clip:{x:0,y:205,width:1280,height:345}})
 await p.waitForTimeout(500)
 let a=await img();await p.waitForTimeout(950);let z=await img()
 const diff=async(a,z)=>p.evaluate(async ([a,z])=>{
  let ctx=document.createElement('canvas');ctx.width=1280;ctx.height=345
  const g=ctx.getContext('2d')
  async function load(img){let i=new Image();i.src='data:image/png;base64,'+img;await i.decode();g.drawImage(i,0,0);return g.getImageData(0,0,1280,345).data}
  let u=await load(a),v=await load(z);let changed=0,high=0
  for(let i=0;i<u.length;i+=4){let d=Math.abs(u[i]-v[i])+Math.abs(u[i+1]-v[i+1])+Math.abs(u[i+2]-v[i+2]);if(d>12)changed++;if(d>120)high++}return {changed,high}
 },[a.toString('base64'),z.toString('base64')])
 assert.equal((await diff(a,z)).changed,0,'Scene should remain still before departure')
 await p.click('[data-index="2"]')
 let coords=[]
 for(let n of [0,80,160,180,200,220,240,260,280,300]){
  await p.evaluate(n=>{const el=document.querySelector('#scrub');el.value=n;el.dispatchEvent(new Event('input',{bubbles:true}))},n)
  await p.waitForTimeout(100)
  let q=await st();coords.push([q.d,...q.geom.end.map(x=>+x.toFixed(2)),+q.geom.nose[0].toFixed(2)])
 }
 assert.equal(new Set(coords.map(c=>c.slice(1,3).join(','))).size,1,'Bridge exit moved in wide view')
 assert(coords.at(-1)[3]>coords[0][3],'Train must advance')
 await act('reset');await act('play');await p.waitForTimeout(1000);await act('play')
 await p.waitForTimeout(250)
 a=await img();await p.waitForTimeout(850);z=await img()
 assert.equal((await diff(a,z)).changed,0,'Scene should remain still while paused')
 console.log('PASS idle, fixed bridge exit and pause')
 if(errors.length)throw Error(errors.join())
}finally{await b.close()}
})()
