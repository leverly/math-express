import {setup} from './scene'
import {icon} from './icons'
import {arm,speak,stop,fx,prefs,toggle} from './audio'
const $=x=>document.querySelector(x),$$=x=>Array.from(document.querySelectorAll(x))
const topic=$('#topic'),deck=$('#deck'),field=$('#field'),hint=$('#hint'),opt=$('#soundbox')
const head='<svg class="ico" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M8 6C4 7 2 11 2 15Q2 24 13 24T24 15Q24 8 17 6M9 7C5 1 11 0 13 5C17 -1 21 2 17 7Q13 6 9 7Z"/><circle cx="8" cy="14" r="1"/><circle cx="18" cy="14" r="1"/><path d="m11 17 2 1 2-1-2-1Z"/></svg>'
const wheel='<svg class="ico" viewBox="0 0 26 26" fill="none" stroke="currentColor" stroke-width="2"><circle cx="13" cy="13" r="10"/><circle cx="13" cy="13" r="3"/><path d="M13 3v7m0 6v7M3 13h7m6 0h7M6 6l5 5m4 4 5 5M6 20l5-5m4-4 5-5"/></svg>'
const stages=['真实情境','大胆猜想','亲手操作','发现规律','抽象公式','迁移挑战']
const names={hen:'鸡',rabbit:'兔',bike:'自行车',trike:'三轮车',barn:'农场小屋'}
const labels={voice:'语音讲解',music:'背景音乐',fx:'提示音'}
const reduce=matchMedia('(prefers-reduced-motion:reduce)')
const animal=(n,r)=>Array.from({length:n},(_,i)=>+(i<r))
const memory=()=>({done:[],guess:null,trouble:[]})
let rec=memory(),s,saved=null,current='',drawId=0,view,slots=[]
const count=()=>s.items.reduce((a,b)=>a+b,0)
const feet=()=>s.items.length*2+count()*2
const order=items=>{
 const a=[...items]
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return a
}
const steps=[
 {line:'假设全是鸡',eq:'8 × 2',u:'只脚',ans:16,opts:[10,16,32],key:'base',tip:'假设 8 只全是鸡，每只 2 只脚。',why:'每只鸡有 2 只脚，8 只就是 8 个 2。'},
 {line:'找出多的脚',eq:'26 − 16',u:'只脚',ans:10,opts:[8,10,16],key:'gap',tip:'实际有 26 只脚，比全是鸡多几只？',why:'用实际的 26 只脚，减去全是鸡的 16 只脚。'},
 {line:'算出兔的只数',eq:'10 ÷ (4 − 2)',u:'只兔',ans:5,opts:[2,5,10],key:'div',tip:'每换 1 只多 2 只脚，10 只脚能分成几对？',why:'多的是 10 只脚。每 2 只脚对应 1 只兔。'},
 {line:'算出鸡的只数',eq:'8 − 5',u:'只鸡',ans:3,opts:[3,5,8],key:'sub',tip:'8 只动物里有 5 只兔，剩下的就是鸡。',why:'用总只数减掉兔的只数。'}
]
const toolbar=(act,label,cls='',n='',attrs='')=>`<button data-act="${act}" data-val="${n}" class="${cls}" ${attrs}>${label}</button>`
const next=(t='下一步',a='next')=>toolbar(a,t+' '+icon('next'),'primary')
const group=(...a)=>'<div class="group">'+a.join('')+'</div>'
const note=(a,b='')=>'<div class="note"><b>'+a+'</b>'+(b?'<span>'+b+'</span>':'')+'</div>'
const listen=(k,force=false)=>{current=k;speak(k,force)}
const box=(t,cl='')=>`<span class="pill ${cl}">${t}</span>`
const small=(a,b)=>`<span class="value">${a} <b>${b}</b></span>`
const filmBtn=()=>toolbar('film',icon('play')+' 动画回顾','pale')
function pair(c=''){
 return `<span class="pair ${c}" aria-hidden="true">${'<svg viewBox="0 0 24 26"><ellipse cx="12" cy="17.5" rx="9" ry="7"/><ellipse cx="4" cy="7" rx="3" ry="4.2" transform="rotate(-18 4 7)"/><ellipse cx="12" cy="4.8" rx="3.2" ry="4.7"/><ellipse cx="20" cy="7" rx="3" ry="4.2" transform="rotate(18 20 7)"/></svg>'.repeat(2)}</span>`
}
function facts(n=8,f=26,car=false){
 return box((car?icon('ride'):head)+small('共',n)+(car?' 辆车':' 个头')+'<i></i>'+(car?wheel:pair())+small('共',f)+(car?' 个轮子':' 只脚'),'facts')
}
function nav(){
 $('nav').innerHTML=stages.map((v,i)=>toolbar('jump',`<span>${rec.done.includes(i)&&s.step!==i?icon('check'):i+1}</span>${v}`,(s.step===i?'now ': '')+(rec.done.includes(i)?'done':''),i,s.step===i?'aria-current="step"':'')).join('')
 $('#lab').innerHTML=icon(saved?'back':'flask')+'<span>'+(saved?'返回课堂':'自由实验')+'</span>'
 $('#lab').setAttribute('aria-label',saved?'返回课堂':'自由实验')
}
function say(line,k,style=''){
 hint.className=style
 hint.innerHTML=line
 if(k)listen(k)
}
function show(title,badges,items,tip,k,buttons,cls=''){
 document.body.dataset.step=s.step;document.body.dataset.phase=s.p
 nav()
 $('h1').innerHTML=title
 $('#facts').innerHTML=badges
 field.className=cls
 field.innerHTML=items
 deck.innerHTML=buttons
 say(tip,k)
 layout()
}
function remember(i=s.step){
 if(i>=0&&!rec.done.includes(i))rec.done.push(i)
}
function wrong(line,k){
 if(!saved&&!rec.trouble.includes(s.step))rec.trouble.push(s.step)
 fx('oops');say(line,k,'try')
}
function plain(){
 document.body.classList.add('flat');view=null
}
try{
 if(location.search.includes('flat'))throw Error('flat')
 view=setup($('#world'))
}catch{plain()}
// The flat renderer shares the illustrated animals from the printable activity.
function drawing(type){
 const svg=(size,g)=>'<svg viewBox="'+size+'" preserveAspectRatio="xMidYMax meet">'+g+'</svg>'
 if(type==='hen'||type==='rabbit')return svg(type==='hen'?'1 3 121 124':'126 0 121 127','<use href="#inkAnimals" width="250" height="128"/>')
 if(type==='barn')return svg('0 0 155 150','<g stroke-linejoin="round"><path fill="#c64730" stroke="#853820" stroke-width="5" d="M13 144V52L77 9L142 52V144Z"/><path d="M5 57L77 7L150 57" fill="none" stroke="#fff4d6" stroke-width="10"/><path d="M38 144V60H117V144ZM38 144L117 60M38 60L117 144" fill="#a13a24" stroke="#ffdba4" stroke-width="6"/><circle cx="77" cy="102" r="27" fill="#006c59" stroke="#ffc928" stroke-width="5"/><text x="77" y="116" font-size="39" fill="#ffffee" text-anchor="middle">?</text></g>')
 const tr=type==='trike',c=tr?'#df6321':'#028977'
 const wheel=(x,y,r)=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="#fff4dc" stroke="#303349" stroke-width="9"/><circle cx="'+x+'" cy="'+y+'" r="6" fill="#ae7724"/>'
 return svg('0 0 245 145','<g stroke-linejoin="round" stroke-linecap="round">'+(tr?wheel(85,83,30):'')+wheel(46,96,tr?33:40)+wheel(194,96,40)+'<path d="M46 96L88 50H172L110 96H46M194 96L165 24M110 96L84 39" fill="none" stroke="'+c+'" stroke-width="10"/><path d="M69 35H94M155 22H179" stroke="#66382a" stroke-width="10"/>'+(tr?'<rect x="6" y="22" width="62" height="45" rx="6" fill="#ffc22d" stroke="#af5e25" stroke-width="5"/>':'')+'</g>')
}
function toy(t,cls=''){
 return `<span class="toy ${cls}" data-toy="${t}" aria-hidden="true"><span>${drawing(t)}</span></span>`
}
function layout(jump=-1){
 if(!view)return
 cancelAnimationFrame(drawId)
 const canvas=$('#world').getBoundingClientRect()
 slots=$$('[data-toy]').map(el=>{
  const a=el.getBoundingClientRect()
  return {type:el.dataset.toy,width:a.width,height:a.height,x:a.left+a.width/2-canvas.left,y:a.bottom-canvas.top,angle:el.classList.contains('mini')?(el.dataset.toy==='hen'?.175:-.165):undefined}
 })
 const begin=performance.now()
 function paint(t){
  let u=Math.min(1,(t-begin)/365)
  if(slots[jump]&&!reduce.matches){
   slots[jump].hop=Math.sin(u*Math.PI)*(1.08-.26*u)
   if(u<1)drawId=requestAnimationFrame(paint)
  }
  view.draw(canvas.width,canvas.height,slots)
 }
 paint(begin)
}
function intro(){
 const tag=(t,n)=>toolbar('model',toy(t)+box(s.seen.includes(t)?pair()+(n===4?pair('green'):'')+' '+n+' 只脚':'<b>'+names[t]+'</b> · 点我数脚',t),'figure',t,'aria-label="数一数'+names[t]+'的脚"')
 return '<div class="cast">'+tag('hen',2)+toolbar('model',toy('barn'),'figure middle','barn','aria-label="听农场里的谜题"')+tag('rabbit',4)+'</div>'
}
function heroes(car=false,ans=null,arrow=false){
 const tags=car?['bike','trike']:['hen','rabbit']
 return '<div class="twins">'+tags.map((t,i)=> (i===1&&arrow?box('换成 '+icon('next'),'change'):'')+toolbar('model',toy(t)+box(names[t]+' · '+(ans?ans[i]+(car?' 辆':' 只'):(i?(car?3:4):2)+(car?' 个轮子':' 只脚')),i?'rabbit':'hen'),'figure',t)).join('')+'</div>'
}
function row(mode='swap'){
 const n=s.items.length
 return `<div class="grid ${mode} ${n>8?'large':''}" style="--cols:${n};--mob:${n<=4?n:Math.ceil(n/Math.ceil(n/4))};--rows:${Math.ceil(n/4)}">${s.items.map((r,i)=>{
  let t=r?'rabbit':'hen',hidden=['pairs','paired'].includes(mode)
  let marks='<span class="print">'+(hidden?'<span class="mask">遮 2 枚</span>':pair())+(r?pair('green'):'')+'</span>'
  let checked=hidden&&s.picked.includes(i)
  const content=toy(t,'mini')+(mode==='guess'?'':marks)+(checked?'<span class="tick">'+icon('check')+'</span>':'')
  let cl='slot '+(r?'b':'a')+(checked?' picked':'')
  if(!['pairs','swap','guess','lab'].includes(mode))return '<div class="'+cl+'">'+content+'</div>'
  return toolbar(mode==='pairs'?'pair':'swap',content,cl,i,'aria-label="第 '+(i+1)+' 只，'+names[t]+(mode==='pairs'?(checked?'，已点亮':r?'，还剩一对':'，没有剩余'):'，点按换成'+names[r?'hen':'rabbit'])+'"')
 }).join('')}</div>`
}
function tally(){
 return `<span class="tally"><b>鸡 <strong>${s.items.length-count()}</strong> 只</b><i></i><b>兔 <strong>${count()}</strong> 只</b></span>`
}
function gap(){
 let delta=s.goal-feet()
 return `<span class="gap ${!delta?'hit':''}">${delta===0?'正好！':(delta>0?'还差 ':'多了 ')+Math.abs(delta)+' 只脚'}</span>`
}
function swapUI(){
 let f=feet(),d=26-f,g=rec.guess
 let good=d===0
 const line=good?(g===null?'数一数，鸡和兔各有几只？':g===5?'猜对了！看看哪 5 只多出了一对脚印。':`你猜有 ${g} 只兔，实际摆出了 5 只兔。`):s.moves.length?(d<0?'脚多了，点一只兔换回鸡试试。':'总数还是 8 只。再换一只会怎样？'):'先假设全是鸡。点小鸡，把它换成兔。'
 show(good?'两条线索都对上了！':'怎样凑齐 <em>26 只脚</em>？',box('8 个头不变<i></i>现在 <b>'+f+'</b> 只脚<i></i>'+gap(),'facts'),row(),line,good?'goal':!s.moves.length?'swap':'',group(tally(),group(toolbar('undo',icon('back')+' 撤回','pale','',s.moves.length?'':'disabled'),toolbar('reset',icon('redo')+' 全是鸡','pale'),good?next('找规律'):toolbar('check','核对脚数','primary'))),'board')
}
function start(i){
 saved=null
 s={step:i,p:['scene','guess','swap','rule','calc','challenge'][i],seen:[],items:animal(8,i===1?rec.guess??4:i>=3?5:0),goal:26,moves:[],picked:[],options:order([2,4,6]),q:0,level:0,inputs:['','']}
 if(rec.guess!==null&&i===3&&rec.solution)s.items=[...rec.solution]
 if(i===4)s.options=order(steps[0].opts)
 render()
}
function choice(n,unit){return toolbar('choice',n+' '+unit,'option',n)}
function quiz(){
 let q=steps[s.q]
 const formula=steps.map((a,i)=>i>s.q?'':`<div class="eq ${i===s.q?'current':''}"><span>${a.line}</span><b>${a.eq} = <strong>${i===s.q?'?':a.ans}</strong> ${a.u}</b>${i===s.q?'':icon('check')}</div>`).join('')
 show('把换的过程写成<em>算式</em>',facts(),'<div class="paper">'+formula+'</div>',q.tip,q.key,group(note('第 '+(s.q+1)+' 步 · '+q.line),group(...s.options.map(n=>choice(n,q.u)))),'calc')
}
function proof(){
 const reverse=s.reverse
 const eq=reverse?['假设 8 只全是兔','8 × 4 − 26 = 6 只脚','鸡有 6 ÷ (4 − 2) = 3 只','兔有 8 − 3 = 5 只']:['假设 8 只全是鸡','26 − 8 × 2 = 10 只脚','兔有 10 ÷ (4 − 2) = 5 只','鸡有 8 − 5 = 3 只']
 const rule=reverse?'鸡的只数 = (总只数 × 4 − 总脚数) ÷ (4 − 2)':'兔的只数 = (总脚数 − 总只数 × 2) ÷ (4 − 2)'
 show('鸡 <em>3</em> 只，兔 <em>5</em> 只',box('3 + 5 = 8 个头<i></i>3 × 2 + 5 × 4 = 26 只脚','facts'),`<div class="paper solved"><h2>${eq[0]}</h2>${eq.slice(1).map(t=>'<div>'+t+'</div>').join('')}<strong>${rule}</strong></div>`,reverse?'全是兔时，脚多了。每换回 1 只鸡，就少 2 只脚。':'多出的脚数除以每次多出的脚数，就是兔的只数。',reverse?'reverse':'proof',group(toolbar('reverse',icon('redo')+(reverse?' 从全是鸡算':' 从全是兔算'),'pale'),next('迁移挑战')),'calc')
}
function exercise(){
 const car=s.level===1,ready=s.p==='passed'
 const [n,f]=car?[9,22]:[10,32],a=car?'自行车':'鸡',b=car?'三轮车':'兔',u=car?'辆':'只'
 const input=(i,label)=>`<label>${label}<input inputmode="numeric" autocomplete="off" maxlength="2" aria-label="${label}的数量" id="num${i}" value="${s.inputs[i]}">${u}</label>`
 const inputs=group(input(0,a),input(1,b))
 const line=ready?(car?'每换成一辆三轮车，只多 1 个轮子。':'全是鸡就有 20 只脚。多出的 12 只脚，正好是 6 对。'):(car?'换一辆自行车为三轮车，多几个轮子？':'试试先假设全是鸡，再算出兔的只数。')
 show(ready?'两个条件都满足！':car?'自行车和三轮车各几辆？':'新来的一群，鸡兔各几只？',facts(n,f,car),heroes(car,ready?s.inputs:null),line,ready?(car?'pass':''):(car?'wheels':'farm'),ready?group(note(car?'5 + 4 = 9 辆车':'4 + 6 = 10 个头',car?'5 × 2 + 4 × 3 = 22 个轮子':'4 × 2 + 6 × 4 = 32 只脚'),next(car?'领取徽章':'去停车棚')):group(inputs,group(toolbar('hint','提示','pale'),toolbar('submit','验证 '+icon('check'),'primary'))),'exam')
}
function lab(){
 const t=s.items.length
 let sol=(s.goal-2*t)/2
 const range=(label,id,v,min,max,step)=>`<label>${label}<b>${v}</b><input type="range" min="${min}" max="${max}" step="${step}" value="${v}" id="${id}" aria-label="${label}"></label>`
 let explain=s.solve?`全是鸡有 ${2*t} 只脚，兔有 ( ${s.goal} − ${2*t} ) ÷ 2 = ${sol} 只。`:'调节两条线索，点动物替换。也可以从全是兔开始。'
 show('自由实验',box('现在 <b>'+feet()+'</b> 只脚<i></i>目标 <b>'+s.goal+'</b> 只脚<i></i>'+gap(),'facts'),row('lab'),explain,'',group(group(range('动物总数','animals',t,2,12,1),range('目标脚数','target',s.goal,2*t,4*t,2)),group(toolbar('reset','全是鸡','pale'),toolbar('all','全是兔','pale'),toolbar('solve',s.solve?'收起':'看算式','pale'),toolbar('lab','返回课堂','primary'))),'board')
 $('#facts').insertAdjacentHTML('beforeend',tally())
}
function render(){
 switch(s.p){
 case 'scene':
  show('鸡和兔<em>各有几只</em>？',facts(),intro(),'点点鸡和兔，看看它们各有几只脚。','scene',group(note('青草农场 · 清点任务','小屋里有鸡和兔，一共 8 个头、26 只脚。'),group(toolbar('listen',icon('voice')+' 听题','pale'),next('我来猜猜'))),'scene');break
 case 'guess':
  show('先猜猜，<em>兔有几只</em>？',facts(),row('guess'),'点动物就能互换，摆出你猜的数量。','guess',group(tally(),group(toolbar('less','−  少一只兔','pale','',!count()?'disabled':''),toolbar('more','＋  多一只兔','pale','',count()===8?'disabled':''),next('记下猜想'))),'board');break
 case 'swap':swapUI();break
 case 'rule':
  show('换 1 只，脚会<em>多几只</em>？',box('1 只鸡换成 1 只兔<i></i>总只数不变','facts'),heroes(false,null,true),'先去掉鸡的 2 只脚，再添上兔的 4 只脚。','rule',group(note('每换 1 只，多出……'),group(...s.options.map(v=>choice(v,'只脚')))),'exam');break
 case 'hide':case 'pairs':case 'paired':{
  let p=s.p,h=p==='hide',e=p==='paired'
  let title=h?'每只都先遮住<em>两枚脚印</em>':e?'5 对脚印，对应 <em>5 只兔</em>':'剩下的脚印能分成几对？'
  let line=h?'鸡和兔都有的那两枚脚印，先不看。':e?'每只兔比鸡多 2 只脚。每一对，都来自 1 只兔。':'点亮剩下的每对脚印。它们都在谁的脚下？'
  show(title,box(h?'每换 1 只，多 4 − 2 = 2 只脚':'26 − 8 × 2 = 10 枚脚印','facts'),row(p),line,p,group(h?note('一共遮住 8 × 2 = 16 枚'):note('已点亮 '+s.picked.length+' 对',e?'10 ÷ 2 = 5 只兔':'每对有 2 枚脚印'),group(!h?toolbar('restore','再遮一次','pale'):'',h?toolbar('hide','遮住脚印 '+icon('next'),'primary'):e?next('写成算式'):toolbar('one','点亮下一对','primary'))),'board');break
 }
 case 'calc':quiz();break
 case 'proof':proof();break
 case 'challenge':case 'passed':exercise();break
 case 'lab':lab();break
 case 'end':{
  const n=rec.done.length,miss=stages.findIndex((_,i)=>!rec.done.includes(i))
  let title=n===6?'六站通关，农场小侦探！':'完成了 '+n+' / 6 站'
  show(title,box('先假设   ·   找差额   ·   算每次的差','facts'),'<div class="award">'+toy('hen')+'<div class="medal">'+icon('star')+'<b>农场小侦探</b></div>'+toy('rabbit')+'</div>',rec.guess===null?'你能再想出一道用同样方法解的题吗？':`最初猜了 ${rec.guess} 只兔。现在你能解释为什么是 5 只了！`,'finish',group(note('鸡兔同笼 · 探险记录','8 个头，26 只脚　|　鸡 3 只，兔 5 只'),group(filmBtn(),rec.trouble.length?toolbar('review','易错重练','pale'):'',next(miss<0?'再上一遍':'继续闯关','again'))),'end');break
 }
 }
}
function advance(){
 if(s.p==='passed'&&!s.level){
  s.p='challenge';s.level=1;s.inputs=['',''];render();return
 }
 if(s.p==='guess')rec.guess=count()
 if(s.p==='swap'){if(feet()!==26)return;rec.solution=s.items.slice()}
 remember()
 if(s.review){rec.trouble=rec.trouble.filter(i=>i!==s.step);s.step=5;s.p='end';render();return}
 if(s.step===5){s.p='end';fx('finish');render();return}
 start(s.step+1)
}
function swap(i){
 let add=s.items[i]===0
 s.items[i]=1-s.items[i]
 if(s.p==='swap')s.moves.push(i);s.solve=false
 fx(add?'add':'back')
 let ask=s.p==='guess'
 if(ask){
  field.innerHTML=row('guess')
  deck.querySelector('.tally').outerHTML=tally()
  $('[data-act="more"]').disabled=count()===8
  $('[data-act="less"]').disabled=count()===0
 }else{
  render()
  if(s.p==='swap'&&feet()!==26&&feet()<26&&s.moves.length===1)listen('plus')
  if(s.p==='swap'&&feet()>26&&feet()===28&&add)listen('over')
  if(s.p==='swap'&&feet()!==26&&!add&&s.moves.length===2)listen('minus')
  let el=$$('.slot')[i]
  const delta=document.createElement('span')
  delta.className='delta';delta.textContent=add?'+ 2':'− 2';el.append(delta)
  setTimeout(()=>delta.remove(),950)
  if(feet()===s.goal)fx('check')
 }
 layout(i)
}
function light(i){
 if(!s.items[i]){wrong('鸡只留下了遮住的两枚，找找还有脚印的动物。');return}
 if(s.picked.includes(i)){say('这一对已经点亮了，再找找别处。');return}
 s.picked.push(i)
 if(s.picked.length===count()){s.p='paired';fx('check');render()}
 else{
  fx('pick')
  $$('.slot')[i].classList.add('picked')
  $$('.slot')[i].insertAdjacentHTML('beforeend','<span class="tick">'+icon('check')+'</span>')
  $$('.slot')[i].setAttribute('aria-label','第 '+(i+1)+' 只兔，已点亮')
  $('.note b').textContent='已点亮 '+s.picked.length+' 对'
  say('点亮了 '+s.picked.length+' 对。继续数一数。')
 }
 layout(i)
}
function answer(n){
 if(s.p==='rule'){
  if(n!==2)return wrong(n===4?'4 只是兔的全部脚，别忘了换走的鸡也有 2 只脚。':'换走一只鸡，原来的 2 只脚也要去掉。','diff')
  s.p='hide'
 }else{
  const q=steps[s.q]
  if(n!==q.ans)return wrong(q.why,q.key)
  if(++s.q===steps.length)s.p='proof'
  else s.options=order(steps[s.q].opts)
 }
 fx('check');render()
}
function check(){
 const [a,b]=s.inputs.map(Number),car=s.level===1
 if(!s.inputs.every(v=>/^\d{1,2}$/.test(v))){wrong('两个空格都要填上整数。');return}
 const n=car?9:10,f=car?22:32,k=car?3:4,z=a*2+b*k
 if(a+b!==n)return wrong(`${a} + ${b} = ${a+b}，题目里一共有 ${n} ${car?'辆车':'只动物'}。`,'wrong')
 if(z!==f)return wrong(`总数对了！${a} × 2 + ${b} × ${k} = ${z}，${z>f?'多了':'还差'} ${Math.abs(z-f)} ${car?'个轮子':'只脚'}。`,'wrong')
 s.inputs=[a,b];s.p='passed';fx('check');render()
}
function model(t,el){
 const i=$$('[data-toy]').indexOf(el.querySelector('[data-toy]'))
 layout(i)
 if(t==='barn'){say('小屋里有鸡和兔，一共 8 个头、26 只脚。','scene');return}
 if(t==='bike'||t==='trike'){say(t==='bike'?'自行车有 2 个轮子。':'三轮车有 3 个轮子。','bike');return}
 fx(t==='hen'?'chirp':'pick')
 if(s.p==='scene'){
  if(!s.seen.includes(t))s.seen.push(t)
  field.innerHTML=intro()
  layout(i)
 }
 if(s.seen.length===2&&s.p==='scene')say('鸡有 2 只脚，兔有 4 只脚。现在来猜一猜！','both')
 else if(t==='hen')say('一只鸡，留下 2 枚脚印。','chick')
 else say('兔有 2 只前脚、2 只后脚，共 4 只脚。','bunny')
}
function audioUI(){
 opt.innerHTML=Object.keys(labels).map(id=>toolbar('toggle',labels[id]+' <span>'+(prefs[id]?'开':'关')+'</span>',prefs[id]?'on':'',id,'role="switch" aria-checked="'+prefs[id]+'"')).join('')
 $('[data-act="sound"]').innerHTML=icon(Object.values(prefs).some(Boolean)?'voice':'mute')
 $('[data-act="sound"]').setAttribute('aria-expanded',String(!opt.hidden))
}
function close(){opt.hidden=true;$('[data-act="sound"]').setAttribute('aria-expanded','false')}
function click(e){
 let btn=e.target.closest('[data-act]')
 if(!btn||btn.disabled)return
 const {act:a,val:v}=btn.dataset,n=Number(v)
 const byKey=e.detail===0
 if(!['toggle','sound','close','film'].includes(a))arm()
 if(!['toggle','sound','swap','pair','model','choice','film','less','more'].includes(a))fx('tap')
 switch(a){
 case 'jump':start(n);break
 case 'lab':
  if(saved){s=saved;saved=null;render();if(s.restoreVoice)listen(s.restoreVoice)}
  else{saved={...s,restoreVoice:current};s={step:6,p:'lab',goal:26,items:animal(8,0),moves:[],solve:false};render();listen('lab')}
  break
 case 'solve':s.solve=!s.solve;render();break
 case 'voice':listen(current,true);break
 case 'listen':listen('scene',true);break
 case 'sound':opt.hidden=!opt.hidden;audioUI();break
 case 'toggle':toggle(v);audioUI();if(v==='voice'&&prefs.voice){arm();listen(current)}if(v==='fx'&&prefs.fx)fx('check');break
 case 'full':if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen().catch(()=>say('这个浏览器暂时无法全屏。'));break
 case 'model':model(v,btn);break
 case 'next':advance();break
 case 'swap':swap(n);break
 case 'less':swap(s.items.lastIndexOf(1));break
 case 'more':swap(s.items.indexOf(0));break
 case 'undo':{const i=s.moves.pop();if(i!==undefined){s.items[i]=1-s.items[i];render();layout(i)}break}
 case 'all':case 'reset':s.items.fill(+(a==='all'));s.moves=[];s.solve=false;render();break
 case 'check':wrong(feet()<26?'还差 '+(26-feet())+' 只脚。点鸡换成兔试试。':'多了 '+(feet()-26)+' 只脚。把兔换回鸡试试。');break
 case 'choice':answer(n);break
 case 'hide':s.p='pairs';render()
  if(!reduce.matches)$$('.mask').forEach((el,i)=>el.animate([{transform:'scaleX(.1)',opacity:.1},{transform:'scaleX(1)',opacity:1}],{duration:260,delay:i*65,fill:'backwards'}))
  break
 case 'restore':s.p='hide';s.picked=[];render();break
 case 'pair':light(n);break
 case 'one':light(s.items.findIndex((v,i)=>v&&!s.picked.includes(i)));break
 case 'reverse':s.reverse=!s.reverse;render();break
 case 'hint':if(s.level===1)say('全是自行车有 18 个轮子。每换 1 辆多 1 个。','carhint');else say('全是鸡有 20 只脚。32 比 20 多多少？再两只一分。');break
 case 'submit':check();break
 case 'film':{
  stop()
  const vid=$('video');if(!vid.getAttribute('src'))vid.src=film
  $('#film').showModal()
  vid.currentTime=0;vid.play().catch(()=>{});break
 }
 case 'close':$('#film').close();break
 case 'review':{const i=rec.trouble[0];if(i!==undefined){start(i);s.review=true}break}
 case 'again':{
  let i=stages.findIndex((_,i)=>!rec.done.includes(i))
  if(i<0){rec=memory();i=0}start(i);break
 }
 }
 if(byKey&&!btn.isConnected){
  const replacement=$$('[data-act]').find(el=>el.dataset.act===a&&el.dataset.val===v&&!el.disabled)
  ;(replacement||$('#deck button:not(:disabled)'))?.focus({preventScroll:true})
 }
}
document.addEventListener('click',e=>{if(!e.target.closest('.tools'))close();click(e)})
document.addEventListener('input',e=>{
 const el=e.target
 if(/^num[01]$/.test(el.id)){
  el.value=el.value.replace(/[^0-9]/g,'').slice(0,2);s.inputs[+el.id[3]]=el.value;return
 }
 if(s.p!=='lab')return
 if(el.id==='animals'){
  const r=Math.min(count(),Number(el.value))
  const q=Math.min(s.goal/2-s.items.length,Number(el.value))
  s.items=animal(Number(el.value),r);s.goal=(s.items.length+q)*2
  const t=$('#target');t.min=s.items.length*2;t.max=s.items.length*4;t.value=s.goal
 }else if(el.id==='target')s.goal=Number(el.value)
 s.solve=false;s.moves=[]
 $('#animals').previousElementSibling.textContent=s.items.length
 $('#target').previousElementSibling.textContent=s.goal
 $('[data-act=solve]').textContent='看算式'
 $('#facts').innerHTML=box('现在 <b>'+feet()+'</b> 只脚<i></i>目标 <b>'+s.goal+'</b> 只脚<i></i>'+gap(),'facts')+tally()
 field.innerHTML=row('lab');say('换一换，让实际脚数和目标一样多。')
 layout()
})
document.addEventListener('keydown',e=>{
 if(e.key==='Escape')close()
 if(e.key==='Enter'&&e.target.matches('input[inputmode]')){
  e.preventDefault()
  if(e.target.id==='num0'&&!s.inputs[1])$('#num1').focus()
  else check()
 }
})
document.addEventListener('fullscreenchange',()=>{$('[data-act="full"]').innerHTML=icon(document.fullscreenElement?'shrink':'full');layout()})
$('#film').addEventListener('close',()=>{$('video').pause();arm()})
document.addEventListener('visibilitychange',()=>{if(document.hidden){stop();$('video').pause()}else layout()})
$$('i[data-i]').forEach(el=>el.outerHTML=icon(el.dataset.i))
if(!document.fullscreenEnabled)$('[data-act="full"]').hidden=true
$('#world').addEventListener('webglcontextlost',e=>{e.preventDefault();document.body.classList.add('flat')})
$('#world').addEventListener('webglcontextrestored',()=>{document.body.classList.remove('flat');layout()})
new ResizeObserver(()=>layout()).observe(field)
window.addEventListener('resize',()=>layout())
audioUI();start(0)
if(location.search.includes('test'))window.testFarm={read:()=>({s,rec,flat:!view,slots}),renderer:view?.renderer}
