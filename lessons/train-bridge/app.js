import {setup} from './scene'
import {overlay} from './overlay'
import {icon} from './icons'
import {arm,speak,sound,set,options,silent,hush} from './audio'

const $=q=>document.querySelector(q),$$=q=>[...document.querySelectorAll(q)]
let quiet=false
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),rnd=Math.round
const stages=['真实情境','大胆猜想','亲手操作','发现规律','抽象公式','迁移挑战']
const views={wide:'全景',ride:'跟车',side:'侧视'}
const origin={L:100,B:300,V:20}
const trial={L:120,B:240,V:20}
const initial=()=>({prediction:null,reason:null,measured:null,complete:[],inside:false,errors:{}})
let record=initial()
let s={...origin,step:0,phase:'scene',d:0,playing:false,view:'wide',time:0,attached:false,tunnel:false,cut:true}
let deck=$('#deck'),currentVoice='',lastSvg='',scene,flat=false,geom,dragging=null,prev=0,cool=0,dirty=true,first=true,saved=null
const marks=$('#mark'),foo=$('#world')
try{
 if(location.search.includes('flat'))throw Error('flat')
 scene=setup(foo)
}catch(e){flat=true;$('#noscreen').hidden=false;$('#cameras').hidden=true}
const centerFlat=()=>{
 const scale=innerWidth/(s.B+2*s.L+Math.max(105,s.L)),p=x=>[innerWidth/2+x*scale*s.B/30,innerHeight*.5]
 const x=30*s.d/s.B-15,len=30*s.L/s.B
 return {x,len,p,start:p(-15),end:p(15),tail:p(x-len),nose:p(x)}
}
const row=(...args)=>'<div class="row">'+args.join('')+'</div>'
const group=(cls,...a)=>'<div class="'+cls+'">'+a.join('')+'</div>'
const act=(...a)=>group('actions',...a)
const btn=(id,txt,ico='',cls='',extra='')=>'<button type="button" class="btn '+cls+'" data-act="'+id+'" '+extra+'>'+icon(ico)+txt+'</button>'
const go=(txt,id='next')=>btn(id,txt,'next','primary stepBtn')
const back=(id='reset')=>btn(id,'','redo','icon','aria-label="重试这一步" title="重试这一步"')
const label=(small,main)=>group('labelled','<small>'+small+'</small><b>'+main+'</b>')
const line=(a,b)=>group('resultText','<strong>'+a+'</strong><small>'+b+'</small>')
const calc=t=>group('calc',t)
const slot='<span class="slot">？</span>'
const metric=(i,t,id,unit)=>'<div class="metric"><span>'+icon(i)+t+'</span><b><output id="'+id+'">0</output> '+unit+'</b></div>'
const metrics=()=>group('timing',metric('clock',s.phase==='verify'?'全车在桥上':'已用时间','timer','秒'),metric('ruler',s.phase==='verify'?'这段路程':'已行驶','meter','米'))
const slider=(a,b,msg)=>'<div class="strip"><input type="range" aria-label="'+msg+'" id="scrub" min="'+a+'" max="'+b+'" step="1" value="'+s.d+'"><small>'+msg+'</small></div>'
const entry=(ph='自己填',v='')=>'<label class="timeEntry"><input type="text" autocomplete="off" pattern="[0-9]*" inputmode="numeric" maxlength="3" aria-label="输入秒数" placeholder="'+ph+'" id="seconds" value="'+v+'">秒</label>'
const pick=(v,t=v,cls='')=>btn('pick',t,'','choice '+cls,'data-val="'+v+'"')
const choices=(vs,unit='')=>{
 const a=vs.slice()
 for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}
 return group('choices',...a.map(v=>pick(v,v+unit)))
}
const filmBtn=()=>btn('film','看短片','play','filmButton')
function info(){
 const fact=(name,t,x,u)=>'<span class="fact">'+icon(name)+t+'<b>'+x+'</b>'+u+'</span>'
 $('#facts').innerHTML=[fact('train','车长',s.L,'米'),fact('bridge',s.tunnel?'隧道长':'桥长',s.B,'米'),fact('speed','速度',s.V,'米/秒')].join('<span class="sep"></span>')
}
function hint(t,bad=false){$('#hint').textContent=t;$('#hint').classList.toggle('wrong',bad)}
function say(k){
 if(!k)return
 currentVoice=k
 if(!first&&!quiet)speak(k)
}
function navbar(){
 $('#steps').innerHTML=stages.map((name,i)=>'<button data-act="step" data-index="'+i+'" '+(i===s.step?'aria-current="step"':'')+' class="'+(record.complete.includes(i)?'done':'')+'"><b>'+(record.complete.includes(i)?icon('check'):i+1)+'</b>'+name+'</button>').join('')
 $('#lab').classList.toggle('on',s.step===6)
 const modes=s.tunnel?['side','wide']:Object.keys(views)
 $('#cameras').innerHTML=modes.map(v=>'<button data-act="cam" data-view="'+v+'" aria-pressed="'+(v===s.view)+'">'+icon(v)+views[v]+'</button>').join('')+(s.tunnel?'<button data-act="cut" aria-pressed="'+s.cut+'">'+(s.cut?'合上山体':'剖开山体')+'</button>':'')
 $('#touch').style.pointerEvents=canDrag()?'auto':'none'
}
function ui(title,desc,controls,voice,bad=false){
 $('#title').innerHTML=title
 hint(desc,bad)
 let after=deck.cloneNode(false)
 after.innerHTML=controls
 after.classList.toggle('ticket',s.phase==='ticket')
 deck.replaceWith(after);deck=after
 if(voice)say(voice)
 motion();bars();navbar();info();dirty=true
 if(!first)paint()
}
function audioUI(){
 $('#sound').innerHTML=icon(Object.values(options).some(Boolean)?'sound':'mute')
 $('#settings').innerHTML=Object.entries({voice:'语音讲解',fx:'火车和提示音',music:'背景音乐'}).map(([k,v])=>'<button role="switch" aria-checked="'+options[k]+'" data-act="toggle" data-name="'+k+'">'+v+'<b></b></button>').join('')
}
function bars(){
 $$('input[type=range]').forEach(el=>el.style.setProperty('--portion',((el.value-el.min)/(el.max-el.min)*100)+'%'))
}
function motion(){
 const a=$('#timer'),b=$('#meter'),input=$('#scrub'),offset=s.phase==='drag'?s.B:s.phase==='verify'?s.L:0
 if(a)a.textContent=((s.d-offset)/s.V).toFixed(1)
 if(b)b.textContent=rnd(s.d-offset)
 if(input){input.value=rnd(s.d);input.setAttribute('aria-valuetext',rnd(s.d-offset)+' 米');bars()}
 if(s.phase==='lab'&&s.d>0)hint('已用 '+(s.d/s.V).toFixed(1)+' 秒　·　已行驶 '+rnd(s.d)+' 米')
}
function mark(i){if(!record.complete.includes(i))record.complete.push(i)}
function success(i){
 if(i!=null)mark(i)
 sound('yes')
 if(!reduced&&i===5)$('#burst').innerHTML=Array.from({length:10},(_,j)=>'<span style="background:'+['#f9bc16','#66bfff','#ff613d','#10c899','#fff7be'][j%5]+';--x:'+(Math.random()-.5)*40+'vw;--y:'+(-Math.random()*14-5)+'vh;animation-delay:'+Math.random()*.11+'s"></span>').join('')
}
function miss(t,k){
 const n=s.step;record.errors[n]=(record.errors[n]||0)+1
 sound('no');hint(t,true);if(k)say(k)
}
function enter(n){
 $('#burst').replaceChildren();hush();dragging=null
 let time=s.time
 s={...origin,step:n,view:[0,1,2,6].includes(n)?'wide':'side',playing:false,attached:false,tunnel:false,cut:true,time,d:[0,0,0,300,400,100,0][n]}
 show(['scene','guess','ready','observe','sum','inside','lab'][n])
}
const reasons=['比桥短','和桥一样长','比桥长']
function comparison(){
 const m=record.measured
 if(!m)return '看车头走过的两段路。'
 let msg='实测 '+m.seconds+' 秒'
 if(record.prediction!=null){
  let delta=record.prediction-m.seconds
  msg=delta===0?'你猜的 '+record.prediction+' 秒和实测一样！':'你猜 '+record.prediction+' 秒，'+msg+'，相差 '+Math.abs(delta)+' 秒。'
 }
 return msg
}
function show(phase){
 s.phase=phase
 const playBtn=btn('play',s.playing?'暂停':s.d?'继续':'发车',s.playing?'pause':'play','primary','id="go"')
 const P=record.prediction
 switch(phase){
 case 'scene':
  ui('<em>整列火车</em>过桥，需要多少秒？','云谷站需要一名计时员。你来试试吧！',
    row('<div class="mission"><i>'+icon('clock')+'</i><div><strong>云谷大桥 · 计时任务</strong><small>从车头刚上桥，到车尾刚离桥</small></div></div>',
    act(btn('intro','看现场','ride','filmButton'),go('我来猜猜'))),'scene')
  break
 case 'intro':
  ui('从<em>车头上桥</em>开始计时','火车长 100 米，桥长 300 米，每秒行驶 20 米。',row(line('请盯住最后一节车厢','直到车尾离开大桥，才可以停表。'),act(btn('exitIntro','返回全景','wide'),go('我来猜猜'))),'fly')
  break
 case 'guess':{
  let old=P!=null&&![10,15,20].includes(P)?P:''
  s.draft=P
  ui('你猜过桥要用<em>几秒</em>？','凭直觉选一个时间，也可以自己填。稍后开车验证。',group('row trial',label('我的预测',P?P+' 秒':'还没选择'),group('response',...[10,15,20].map(n=>pick(n,n+' 秒',n===P?'picked':'')),entry('自己填',old)),go('记下猜想','saveGuess')),'guess')
  break}
 case 'idea':
  ui('你觉得<em>车头走的路</em>有多长？','现在先不判断对错。选一个理由，带着它出发。',row(label('我的猜想',s.draft+' 秒'),act(...reasons.map((t,i)=>pick(i,t)))),'idea')
  break
 case 'ready':case 'running':case 'paused':
  ui('车头到对岸，<em>车尾</em>在哪里？',phase==='ready'?(P?'你猜 '+P+' 秒。点发车，看看你的预测！':'点击发车，观察最后一节车厢。'):s.playing?'留意车尾，车头到对岸时会自动暂停。':'拖动火车或滑块，可以回看刚才的位置。',
    row(act(playBtn,back()),slider(0,300,'拖动滑块，观察火车'),metrics()),phase==='ready'?(P?'operate':'test'):s.d===0&&s.playing?'run':null)
  break
 case 'look':case 'oops':{
  const wrong=phase==='oops'
  ui('车头到了，<em>可以停表了吗</em>？',wrong?'看看红色标记。车尾还在桥上，再想一想。':P===15?'这正是你猜的 15 秒。看看最后一节车厢。':'车头到对岸了。最后一节车厢也到了吗？',row(metrics(),act(back(),btn('early','可以停表'),btn('stay','还要往前开'))),wrong?'oops':'look',wrong)
  break}
 case 'drag':
  ui('把<em>车尾</em>拖到桥的出口','拖动火车或滑块，也可以按箭头微调。',group('row weigh measure',act(back('againDrag'),btn('less','后退','back','mini','aria-label="后退 10 米"'),btn('more','前进','next','mini','aria-label="前进 10 米"')),slider(300,450,'将车尾与出口对齐'),group('timing',metric('ruler','又走了','meter','米')),btn('check','停表','check','primary')),'drag')
  break
 case 'match':
  ui('车尾离桥，<em>可以停表了！</em>',comparison(),row(line('实测 <span>'+record.measured.seconds+' 秒</span> · 走了 '+record.measured.whole+' 米','先走 300 米，又走了 '+record.measured.extra+' 米。'),act(back(),go('找规律'))),'match')
  break
 case 'observe':
  ui('如果给火车<em>加挂一节车厢</em>呢？','让车头停在出口。加挂一节 40 米的车厢，看看车尾。',row(line('原来还差 <span>'+(record.measured?.extra||100)+' 米</span>','桥和车头的位置都保持不动。'),act(btn('attach','加挂车厢','train','primary'))),'observe')
  break
 case 'compare':
  ui('还要走的这段路，<em>总等于什么</em>？','原来差 100 米，加挂后差 140 米。可以来回比较。',row(act(btn('attach',s.attached?'卸下车厢':'加挂车厢','train')),choices(['车长','桥长','两倍车长'])),'compare')
  break
 case 'rule':
  ui('车头到对岸后，再走<em>一个车长</em>','火车长 '+s.L+' 米，就要再走 '+s.L+' 米。',row(line('多走的路 ＝ <span>火车的长度</span>',record.reason!==null?'你原来选了“'+reasons[record.reason]+'”。车头的总路程比桥长。':'车头的总路程比桥多一个车身。'),act(back(),go('写成公式'))),'rule')
  break
 case 'sum':
  ui('把<em>两段路</em>拼成总路程','换回最初的火车。桥长和车长之间该填哪个符号？',
    row(group('barForm',calc('总路程 ＝ 桥长 '+slot+' 车长'),'<small>300 米　？　100 米</small>'),choices(['＋','－','×'])),'formula')
  break
 case 'op':
  ui('已知路程和速度，怎样求<em>时间</em>？','400 米里有几个 20 米？选出求时间的运算符。',row(group('barForm',calc('过桥时间 ＝（桥长 ＋ 车长）'+slot+' 速度'),'<small>400 米　？　20 米/秒</small>'),choices(['÷','×','－'])),'op')
  break
 case 'time':
  ui('用公式算一算，<em>需要几秒</em>？','把数据代进去，检验刚才的实测结果。',row(group('barForm',calc('（300 ＋ 100）÷ 20 ＝ '+slot+' 秒'),'<small>过桥时间 ＝（桥长 ＋ 车长）÷ 速度</small>'),choices([5,15,20],' 秒')),'total')
  break
 case 'answer':
  ui('整列车过桥，用了<em>20 秒</em>','先走桥长用 15 秒，再走一个车身用 5 秒。',row(group('barForm',calc('过桥时间 ＝（桥长 ＋ 车长）÷ 速度'),'<small>（300 ＋ 100）÷ 20 ＝ 20 秒</small>'),act(btn('replay','看回放','redo'),go('接受挑战'))),'answer')
  break
 case 'replay':
  ui('沿着车头，<em>再走一遍</em>','4 倍速回放，秒表显示火车的行驶时间。',row(metrics(),act(btn('stop','结束回放'),go('去挑战'))))
  break
 case 'inside':case 'insideHint':
  ui('整列车<em>都在桥上</em>有多久？',phase==='inside'?'第一关。从车尾刚上桥，到车头刚要离桥。':'此时车头已走 100 米。离出口还剩多少米？',row(calc(phase==='inside'?'车尾上桥 → 车头离桥':'（300 － 100）÷ 20'),choices([10,15,20],' 秒')),phase==='inside'?'transfer':'transferHint',phase==='insideHint')
  break
 case 'verify':
  ui('从<em>车尾上桥</em>开始计时','车头到达出口，计时就结束。',row(metrics(),act(playBtn,btn('stop','看结果'))))
  break
 case 'insideEnd':
  ui('全车在桥上，刚好<em>10 秒</em>','开始计时时，车头已经走完了一个车身。',row(line('（300 － 100）÷ 20 ＝ <span>10 秒</span>','换了起点和终点，路程也变了。'),act(btn('verify','再验证','redo'),go('穿越隧道','tunnel'))),'proof')
  break
 case 'tunnel':
  ui('整列火车<em>穿过隧道</em>要几秒？','第二关。从车头进洞到车尾出洞，自己填出秒数。',row(line('新任务 · 松林隧道','车长 120 米，隧道长 240 米，速度 20 米/秒。'),act(entry('填秒数'),btn('submit','验证','check','primary'))),'tunnel')
  break
 case 'tunnelRun':
  ui('看车尾<em>什么时候出洞</em>','3 倍速回放。秒表显示行驶时间，试试切换山体剖面。',row(metrics(),act(playBtn,btn('stop','看结果'))))
  break
 case 'tunnelEnd':
  ui('穿过隧道，用了<em>18 秒</em>','整列车通过隧道，也要多走一个车身。',row(line('（240 ＋ 120）÷ 20 ＝ <span>18 秒</span>','从车头进洞，到车尾出洞，共走 360 米。'),act(btn('runTunnel','再看一次','redo'),go('领车票','ticket'))),'through')
  break
 case 'ticket':{
  const n=record.complete.length
  ui(n===6?'六站通关，<em>小小计时员！</em>':'完成了<em>'+n+' / 6 站</em>',record.measured?comparison():'先定起点和终点，再跟着同一个点量路程。',row(group('pass',group('stub',icon('train'),'<b>云谷站</b>'),group('passInfo','<b>过桥 20 秒　穿隧道 18 秒</b><small>全车都在桥上 10 秒'+(P?'　·　最初猜测 '+P+' 秒':'')+'</small>'),group('stamp',n===6?'全程通关':'挑战成功')),act(filmBtn(),btn('review',n<6?'继续闯关':Object.keys(record.errors).length?'易错重练':'再上一次','redo'),btn('lab','自由实验','flask','primary'))),'finish')
  break}
 case 'lab':case 'labEnd':{
  const end=phase==='labEnd',t=(s.B+s.L)/s.V,round=+t.toFixed(2)
  const knob=(id,t,min,max,step,u)=>'<label><span>'+t+'<b id="val'+id+'">'+s[id]+u+'</b></span><input type="range" data-prop="'+id+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+s[id]+'" aria-label="'+t+'"></label>'
  const controls=row(group('inputBox',knob('L','车长',80,140,20,' 米'),knob('B','桥长',240,400,20,' 米'),knob('V','速度',10,30,5,' 米/秒')),act(end?btn('play','重播','redo','primary'):playBtn,back(),btn('leave','回课堂')))
  ui(end?'整列车过桥'+(t===round?'用了':'约用')+' <em>'+round+' 秒</em>':'换个条件，<em>再发车</em>试试',end?'（'+s.B+' ＋ '+s.L+'）÷ '+s.V+' '+(round===t?'＝':'≈')+' '+round+' 秒':'只改一个条件，先猜时间，再发车验证。',controls,s.d||s.playing?null:'lab')
  break}
 }
}
function numeric(){
 const input=$('#seconds')
 const val=input.value.trim()
 if(!/^[0-9]{1,3}$/.test(val)||Number(val)<1){
  hint('请填一个大于 0 的整秒数。',true);input.focus();return null
 }
 return Number(val)
}
function saveGuess(){
 if($('#seconds').value.trim()||s.draft==null)s.draft=numeric()
 if(s.draft!=null)show('idea')
}
function pickValue(v){
 switch(s.phase){
 case 'guess':
  s.draft=Number(v)
  $('#seconds').value=''
  $$('.trial .choice').forEach(b=>{b.classList.toggle('picked',b.dataset.val===v);b.setAttribute('aria-pressed',b.dataset.val===v)})
  $('.trial .labelled b').textContent=v+' 秒'
  hint('你猜 '+v+' 秒。可以改一改，也可以记下猜想。')
  break
 case 'idea':
  record.prediction=s.draft;record.reason=+v;mark(1);enter(2)
  break
 case 'compare':
  if(v==='车长'){success(3);s.d=s.B+s.L;s.view='side';show('rule')}
  else miss('桥没变，车尾却后退了 40 米。再比一比黄色标尺。','ruleHint')
  break
 case 'sum':
  if(v==='＋'){sound('yes');show('op')}
  else miss('车头先走蓝色这一段，再走黄色这一段。怎样合起来？','sum')
  break
 case 'op':
  if(v==='÷'){sound('yes');show('time')}
  else miss('求 400 米里面有几个 20 米，可以用哪种运算？','op')
  break
 case 'time':
  if(v==='20'){success(4);s.d=400;show('answer')}
  else{
   s.d=v==='15'?300:400;paint()
   if(v==='15')miss('15 秒时，车尾还在桥上。再走 100 米要几秒？','short')
   else miss('5 秒只能走 100 米。别忘了还有 300 米桥长。','op')
  }
  break
 case 'inside':case 'insideHint':
  if(v==='10'){sound('yes');startVerify()}
  else{miss('');show('insideHint')}
  break
 }
}
function checkDrag(){
 if(s.d===s.B+s.L){
  record.measured={whole:s.d,extra:s.d-s.B,seconds:s.d/s.V}
  success(2);s.view='side';show('match')
 }else{
  const far=s.d>s.B+s.L
  miss(far?'车尾开过出口了，往回挪一点。':'车尾还在桥上。再往前挪一点。',far?'far':'near')
 }
}
function challenge(){
 const x=numeric()
 if(x===null)return
 if(x===(s.B+s.L)/s.V){sound('yes');runTunnel()}
 else{
  s.cut=true;s.d=s.B
  miss(x===12?'12 秒时，车头才刚出洞。车尾还要走多远？':record.errors[5]?'先算 240 ＋ 120，再想每秒行驶几米。':'想想车头到了出口，车尾在哪里？','tunnelHint')
  navbar();paint();$('#seconds').select()
 }
}
function stop(){
 s.playing=false
 if(s.step===2){s.d=300;sound('stop');show('look')}
 else if(s.step===4){s.d=400;show('answer')}
 else if(s.tunnel){s.d=360;s.cut=true;success(5);show('tunnelEnd')}
 else if(s.step===5){s.d=300;record.inside=true;success();show('insideEnd')}
 else if(s.step===6){s.d=s.B+s.L;sound('yes');show('labEnd')}
}
function startVerify(){hush();s.playing=true;s.d=100;s.view='side';show('verify')}
function toTunnel(){
 $('#burst').replaceChildren()
 Object.assign(s,trial,{view:'side',tunnel:true,cut:false,d:0,playing:false})
 show('tunnel')
}
function runTunnel(){
 hush();s.playing=true;s.d=0;s.cut=true;s.view='side';sound('horn');show('tunnelRun')
}
function play(){
 if(s.phase==='labEnd')s.d=0
 s.playing=!s.playing
 if(!s.d&&s.playing)sound('horn')
 if(s.step===2)show(s.playing?'running':'paused')
 else if(s.step===5)show(s.tunnel?'tunnelRun':'verify')
 else if(s.step===6)show('lab')
}
function rewind(val,final,snap=false){
 s.playing=false
 if(s.phase==='drag'){
  s.d=clamp(rnd(val),300,450)
  if(final&&snap&&Math.abs(s.d-400)<=(innerWidth<700?8:4))s.d=400
  hint(s.d===400?'车尾对齐了！按停表，查看你的实测结果。':s.d>400?'开过头了，往回挪一点。':'向右拖动，让车尾对准出口。')
 }else{
  s.d=clamp(val,0,300)
  if(final&&s.d>=299){stop();return}
  s.phase=s.d?'paused':'ready'
  $('#go').innerHTML=icon('play')+(s.d?'继续':'发车')
  hint(s.d?'拖到车头刚到对岸的时刻。':'点发车，看看车头到对岸时，车尾在哪里。')
 }
 motion();dirty=true
}
function laboratory(){
 if(s.step!==6){
  saved={...s,playing:false,resumeVoice:currentVoice}
  if(s.phase==='running')saved.phase='paused'
  if(s.phase==='intro')saved.phase='scene'
  if(s.phase==='replay')Object.assign(saved,{phase:'answer',d:400})
  if(s.phase==='guess'||s.phase==='tunnel')saved.pending=$('#seconds').value
  enter(6)
 }else{
  if(!saved)return enter(0)
  hush()
  s={...saved,time:s.time};saved=null;currentVoice=s.resumeVoice
  const last=s.draft;show(s.phase)
  if(s.pending){$('#seconds').value=s.pending;$('#seconds').dispatchEvent(new Event('input',{bubbles:true}));s.pending=null}
  else if(s.phase==='guess'&&last){
   if([10,15,20].includes(last))pickValue(String(last))
   else{ s.draft=last;$('#seconds').value=last;$('#seconds').dispatchEvent(new Event('input',{bubbles:true})) }
  }
 }
}
function exitIntro(){
 s.view='wide';hush();quiet=true;show('scene');quiet=false
}
function action(b){
 let {act:a,index,view,val,name}=b.dataset
 if(!['sound','toggle','close','film'].includes(a))arm()
 if(!['toggle','sound','play','film'].includes(a))sound('tap')
 switch(a){
 case 'intro':
  s.start=s.time;s.view='wide';show('intro');break
 case 'exitIntro':exitIntro();break
 case 'step':
  if(+index===s.step)break
  if(s.step===0&&+index===1)mark(0)
  saved=null;enter(+index);break
 case 'next':
  if(s.step===0)mark(0)
  enter(s.step+1);break
 case 'reset':enter(s.step);break
 case 'saveGuess':saveGuess();break
 case 'pick':pickValue(val);break
 case 'cam':if(s.phase==='intro')exitIntro();s.view=view;navbar();paint();break
 case 'cut':s.cut=!s.cut;navbar();paint();break
 case 'lab':case 'leave':laboratory();break
 case 'play':play();break
 case 'early':miss('');show('oops');break
 case 'againDrag':case 'stay':
  s.d=s.B;show('drag');break
 case 'check':checkDrag();break
 case 'more':rewind(s.d+10,true);break
 case 'less':rewind(s.d-10,true);break
 case 'attach':
  s.attached=!s.attached;s.L=s.attached?140:100;s.view='side'
  if(s.phase==='observe')show('compare')
  else{b.innerHTML=icon('train')+(s.attached?'卸下车厢':'加挂车厢');info();navbar();paint();hint(s.attached?'车身加长到 140 米，车尾距出口 140 米。':'卸下车厢，车尾距出口又变成了 100 米。')}
  break
 case 'replay':hush();s.d=0;s.playing=true;s.view='side';show('replay');break
 case 'verify':startVerify();break
 case 'stop':stop();break
 case 'tunnel':toTunnel();break
 case 'submit':challenge();break
 case 'runTunnel':runTunnel();break
 case 'ticket':s.view='side';show('ticket');break
 case 'review':{
  const next=[0,1,2,3,4,5].find(i=>!record.complete.includes(i))
  const key=Object.keys(record.errors).sort((a,b)=>record.errors[b]-record.errors[a])[0]
  if(next!==undefined)enter(next)
  else if(key!==undefined){delete record.errors[key];enter(+key)}
  else{record=initial();enter(0)}
  break}
 case 'film':{
  silent()
  const v=$('video');if(!v.src)v.src=film
  v.currentTime=0;v.muted=!options.voice
  $('#film').showModal();v.play().catch(()=>{});break}
 case 'close':$('#film').close();break
 case 'full':if(document.fullscreenElement)document.exitFullscreen();else document.documentElement.requestFullscreen?.().catch(()=>{});break
 case 'sound':$('#options').hidden=!$('#options').hidden;b.setAttribute('aria-expanded',!$('#options').hidden);break
 case 'toggle':set(name);audioUI();break
 case 'voice':if(!options.voice){set('voice');audioUI()}speak(currentVoice);break
 }
}
function closeOpts(){$('#options').hidden=true;$('#sound').setAttribute('aria-expanded','false')}
document.addEventListener('click',e=>{
 const b=e.target.closest('button')
 if(!e.target.closest('#options,#sound'))closeOpts()
 if(b)action(b)
})
$('#film').addEventListener('close',()=>{$('video').pause();arm()})
document.addEventListener('fullscreenchange',()=>$('#full').innerHTML=icon(document.fullscreenElement?'shrink':'full'))
if(!document.fullscreenEnabled)$('#full').hidden=true
let fineKeys=false
document.addEventListener('pointerdown',()=>fineKeys=false)
document.addEventListener('input',e=>{
 const el=e.target
 if(el.id==='scrub'){arm();rewind(+el.value,false);return}
 if(el.id==='seconds'){
  if(s.phase==='guess'){
   $$('.trial .choice').forEach(b=>{b.classList.remove('picked');b.setAttribute('aria-pressed','false')})
   s.draft=null
   $('.trial .labelled b').textContent=/^[0-9]+$/.test(el.value)?el.value+' 秒':'还没选择'
  }
  return
 }
 const id=el.dataset.prop
 if(id){
  s.playing=false;s.phase='lab';s[id]=+el.value;s.d=0;bars();info()
  $('#val'+id).textContent=s[id]+(id==='V'?' 米/秒':' 米')
  $('#title').innerHTML='换个条件，<em>再发车</em>试试'
  hint('调整好了！猜一猜，这次要用几秒？')
  $('[data-act="play"]').innerHTML=icon('play')+'发车';dirty=true
 }
})
document.addEventListener('change',e=>{if(e.target.id==='scrub')rewind(+e.target.value,true,!fineKeys)})
const touch=$('#touch')
function canDrag(){return s.step===2&&['ready','running','paused','drag'].includes(s.phase)}
touch.addEventListener('pointerdown',e=>{
 if(!canDrag()||!geom||dragging)return
 arm();touch.setPointerCapture(e.pointerId)
 if(dirty)paint()
 dragging={x:e.clientX,d:s.d,ratio:s.L/(geom.nose[0]-geom.tail[0]),id:e.pointerId}
 if(s.playing){s.playing=false;show('paused')}
})
function move(e,finish=false){
 if(!dragging||dragging.id!==e.pointerId)return
 rewind(dragging.d+(e.clientX-dragging.x)*dragging.ratio,finish,true)
 if(finish)dragging=null
}
touch.addEventListener('pointermove',e=>move(e))
touch.addEventListener('pointerup',e=>move(e,true))
touch.addEventListener('pointercancel',()=>dragging=null)
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'){closeOpts();return}
 if(e.target.id==='seconds'&&e.key==='Enter'){
  e.preventDefault();arm();if(s.phase==='guess')saveGuess();else challenge();return
 }
 if(e.target.matches('input')){fineKeys=true;return}
 if(canDrag()&&['ArrowLeft','ArrowRight'].includes(e.key)){
  e.preventDefault();arm();rewind(s.d+(e.key==='ArrowRight'?10:-10),true)
 }else if(e.code==='Space'&&!e.target.closest('button')&&$('[data-act="play"]')){e.preventDefault();arm();play()}
})
function paint(){
 let custom=null
 if(s.phase==='intro'&&!reduced){
  let u=clamp((s.time-s.start-.45)/8.8,0,1),k=u*u*u*(10+u*(-15+6*u))
  custom={center:-13.4+14.2*k,width:31+24.8*k,dist:38+16*k,yaw:.24-.166*k,pitch:.158-.021*k,rail:.56-.015*k}
 }
 geom=flat?centerFlat():scene.draw({...s,custom,fixed:s.step===3&&s.phase!=='rule'})
 const html=overlay(geom,s,null,flat)
 if(html!==lastSvg){marks.innerHTML=html;lastSvg=html}
 dirty=false
}
function tick(t){
 const dt=clamp((t-prev)/1000,0,.12);prev=t
 if(document.hidden||$('#film').open)return
 if(s.playing||s.phase==='intro')s.time+=dt
 if(s.phase==='intro'){
  if(s.time-s.start>10.35){exitIntro()}
  dirty=true
 }
 if(s.playing){
  let end=s.phase==='replay'||s.tunnel||s.step===6?s.B+s.L:s.B
  s.d=Math.min(end,s.d+dt*s.V*(s.phase==='replay'?4:s.tunnel?3:1))
  if((cool-=dt)<=0){cool=.53;sound('roll')}
  if(s.d>=end)stop();else motion()
  dirty=true
 }
 if(dirty)paint()
}
document.addEventListener('visibilitychange',()=>{
 if(document.hidden){
  if(s.playing){if(s.phase==='replay')stop();else play()}
  $('video').pause();silent()
 }
 prev=performance.now()
})
window.addEventListener('resize',()=>dirty=true)
foo.addEventListener('webglcontextrestored',()=>dirty=true)
document.addEventListener('visibilitychange',()=>dirty=true)
$$('i[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i))
audioUI();enter(0);first=false;paint()
if(scene)scene.renderer.setAnimationLoop(tick)
else requestAnimationFrame(function loop(t){tick(t);requestAnimationFrame(loop)})
if(location.search.includes('test')){
 window.inspectState=()=>({...s,record,geom:{tail:geom.tail,nose:geom.nose,end:geom.end},flat})
}
