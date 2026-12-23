const start=require('./browser.cjs'),fs=require('fs'),{spawn}=require('child_process'),path=require('path')
const js=require('esbuild').buildSync({entryPoints:['movie.js'],write:false,bundle:true,minify:true}).outputFiles[0].text
fs.mkdirSync('checks',{recursive:true})
fs.writeFileSync('checks/render.html','<meta charset="utf-8"><style>*{margin:0}canvas{width:1280px;height:720px;display:block}</style>'+fs.readFileSync('land.svg','utf8')+'<canvas id="world"></canvas><canvas id="out" width="1280" height="720"></canvas><script>'+js+'</script>')
;(async()=>{
const b=await start()
try{
const p=await b.newPage({viewport:{width:1280,height:720}})
p.on('pageerror',e=>console.log('ERROR',e))
await p.goto(require('url').pathToFileURL(path.resolve('checks/render.html')).href)
await p.evaluate(()=>window.ready)
const film=process.argv.includes('--film')
let enc,prev
if(film)enc=spawn('ffmpeg',['-nostdin','-loglevel','error','-y','-f','image2pipe','-framerate','24','-i','-','-an','-c:v','libx264','-preset','fast','-crf','18','-pix_fmt','yuv420p','checks/raw.mp4'],{stdio:['pipe','inherit','inherit']})
for(let t of (film?Array.from({length:62*24},(_,i)=>i/24):[1,13,24,35,46,59])){
 let data=await p.evaluate(t=>window.frame(t),t)
 if(data)prev=Buffer.from(data,'base64')
 if(!film)fs.writeFileSync('checks/f'+t+'.jpg',prev)
 else if(!enc.stdin.write(prev))await new Promise(cb=>enc.stdin.once('drain',cb))
}
if(film){enc.stdin.end();await new Promise((ok,no)=>enc.on('exit',n=>n?no(n):ok()))}
}finally{await b.close()}
})()
