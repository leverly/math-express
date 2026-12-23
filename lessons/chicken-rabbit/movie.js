import {setup} from './scene'
const can=document.querySelector('#world'), world=setup(can)
const page=document.querySelector('#out'),ctx=page.getContext('2d')
const bg=new Image()
bg.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(document.querySelector('svg').outerHTML.replace('width="100%" height="100%"','width="1280" height="720"'))
window.ready=bg.decode()
const times=[0,8,15,22.5,30.5,38,47.5,53,62]
const captions=[
 ['农场小屋里有鸡和兔。','8 个头，26 只脚。','鸡和兔，各有几只呢？'],
 ['先把 8 个位置都放上鸡。','每只鸡有 2 只脚。','8 只就是 16 只脚。'],
 ['实际有 26 只脚。','比 16 只多了 10 只。','这 10 只脚，是从哪儿来的呢？'],
 ['把 1 只鸡换成 1 只兔。','头的总数没变。','脚从 2 只变成 4 只，只多了 2 只。'],
 ['继续换。','每换一次，多 2 只脚。','看，26 只脚，刚刚好！'],
 ['每只动物都先遮住两枚脚印。','还剩 10 枚，两枚一对。','数一数，一共 5 对，正好是 5 只兔。'],
 ['10 除以 2，得到 5 只兔。','8 减 5，还剩 3 只鸡。'],
 ['验算一下。','3 只鸡和 5 只兔，正好 8 个头，26 只脚。','两个条件都满足！']
]
const ink='#183750',mint='#00785f',tan='#af4e0d',gold='#ffcc41'
function text(str,x,y,size,color=ink){
 ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='900 '+size+'px "PingFang SC", sans-serif';ctx.fillStyle=color
 ctx.fillText(str,x,y)
}
function pill(str,x,y,size,bg='#fffdf2',fg=ink,pad=26){
 ctx.font='900 '+size+'px "PingFang SC", sans-serif'
 let w=ctx.measureText(str).width+pad*2,h=size*1.75
 ctx.beginPath();ctx.roundRect(x-w/2,y-h/2,w,h,h/2);ctx.fillStyle=bg;ctx.fill();text(str,x,y+1,size,fg)
}
function foot(x,y,color){
 ctx.fillStyle=color
 for(let [dx,dy,w,h] of [[0,4,9,7],[-8,-4,3,5],[0,-8,3.5,5],[8,-4,3,5]]){
  ctx.beginPath();ctx.ellipse(x+dx,y+dy,w,h,0,0,Math.PI*2);ctx.fill()
 }
}
let prevKey=''
window.frame=t=>{
 const k=times.findIndex(u=>u>t)-1, time=t-times[k],p=time/(times[k+1]-times[k])
 const speak=captions[k],line=speak[k===7?(p<.19?0:p<.78?1:2):k===0?(p<.35?0:p<.68?1:2):k===4?(p<.24?0:p<.69?1:2):Math.min(speak.length-1,Math.floor(p*speak.length))]
 const things=[],footprints=[]
 let a=['鸡和兔各有几只？','假设 8 只全是鸡','还差多少只脚？','换 1 只，头的总数不变','凑满 26 只脚','遮住每只动物的 2 枚脚印','先求兔，再求鸡','3 只鸡，5 只兔'][k]
 let b=['8 个头   ·   26 只脚','8 × 2 = 16（只脚）','26 − 16 = 10（只脚）','4 − 2 = 2（只脚）','','10 枚脚印，2 枚一对',p<.53?'10 ÷ 2 = 5（只兔）':'8 − 5 = 3（只鸡）','3 + 5 = 8      3 × 2 + 5 × 4 = 26'][k]
 function add(type,x,y,width,height,hop=0){things.push({type,x,y,width,height,hop})}
 if(!k){
  add('barn',640,455,282,272);add('hen',333,479,279,275);add('rabbit',941,479,261,303)
 }else if(k===3){
  add('hen',382,478,249,271);add('rabbit',899,478,242,283,Math.sin(Math.PI*Math.min(1,Math.max(0,time-2))))
 }else{
  let n=k<4?0:k===4?Math.max(1,Math.min(5,1+Math.floor(time/1.26))):5
  if(k===4)b='鸡 '+(8-n)+' 只    兔 '+n+' 只    共 '+(16+n*2)+' 只脚'
  for(let i=0;i<8;i++){
   const x=164+i*136,dt=k===4?time-i*1.26:k===1?time-.18-i*.32:-1
   if(k===1&&dt<0)continue
   add(i<n?'rabbit':'hen',x,415,134,178,(k===1||i>0)&&dt>=0&&dt<.54?Math.sin(dt/.54*Math.PI):0)
   footprints.push({x,extra:i<n,hidden:k>=5&&(k!==5||time>1.05+i*.185),lit:k===5&&i<n&&time>4+i*.74,i})
  }
 }
 let key=JSON.stringify([things,line,b,footprints])
 if(prevKey===key)return ''
 prevKey=key
 world.draw(1280,720,things)
 ctx.drawImage(bg,0,0,1280,720);ctx.drawImage(can,0,0,1280,720)
 pill('数学探险号   /   鸡兔同笼',158,45,19,ink,'white',19)
 text(a,640,78,51)
 pill(b,640,151,32,gold)
 for(const o of footprints){
  let {x,extra,hidden,lit,i}=o
  ctx.beginPath();ctx.roundRect(x-58,445,116,90,24);ctx.fillStyle=lit?'#00785f':'#fffcf1';ctx.fill()
  for(const dx of [-16,16]){
   if(!hidden)foot(x+dx,472,tan)
   if(extra)foot(x+dx,511,lit?'white':mint)
  }
  if(hidden)text('已遮 2 枚',x,471,17,lit?'#ffefc9':'#79776f')
  if(lit)pill('第 '+(i+1)+' 对',x,563,18,mint,'white',13)
 }
 if(!k){pill('鸡 · 2 只脚',333,534,27,'#fff4c3',tan);pill('兔 · 4 只脚',942,534,27,'#edfff8',mint)}
 if(k===3){pill('2 只脚',382,534,29);pill('4 只脚',899,534,29);pill('换成  →',640,355,35,mint,'white')}
 pill(line,640,646,33,ink,'white')
 ctx.fillStyle=gold;ctx.fillRect(0,712,1280*t/62,8)
 return page.toDataURL('image/jpeg',.946).split(',')[1]
}
