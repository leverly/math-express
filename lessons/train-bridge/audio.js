const $=s=>document.querySelector(s)
let ctx, last='', speech=new Audio(), music=new Audio()
music.preload='none';music.src=clips.music;music.loop=true
const options={voice:true,fx:true,music:true}
let started=false
function duck(){
 music.volume=speech.paused ? .25 : .105
 $('.listen').classList.toggle('on',!speech.paused)
}
function arm(){
 if(!started)started=true
 if(!ctx && window.AudioContext)ctx=new AudioContext()
 if(ctx?.state==='suspended')ctx.resume().catch(()=>{})
 if(music.paused&&options.music){duck();music.play().catch(()=>{})}
}
speech.onplaying=speech.onpause=speech.onended=duck
function speak(key=last){
 if(!key)return
 last=key;speech.pause()
 if(!started||!options.voice||!clips[key])return
 speech.src=clips[key]
 speech.play().catch(()=>{})
}
function note(freq,len=.11,vol=.07,delay=0,type='sine',end){
 if(!ctx||!options.fx)return
 const g=ctx.createGain(),osc=ctx.createOscillator(),t=ctx.currentTime+delay
 osc.type=type;osc.frequency.value=freq
 if(end)osc.frequency.exponentialRampToValueAtTime(end,t+len)
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(vol,t+.016);g.gain.exponentialRampToValueAtTime(.0001,t+len)
 osc.connect(g).connect(ctx.destination)
 osc.start(t);osc.stop(t+len+.03)
}
function sound(key='tap'){
 if(key==='tap')note(523,.1,.055,0,'sine',640)
 if(key==='horn')for(let n of [492,622,737])note(n,.78,.052,0,'sine',n*1.025)
 if(key==='yes')[659,784,987].forEach((n,i)=>note(n,.46,.065,.095*i))
 if(key==='no')note(256,.27,.067,0,'sine',177)
 if(key==='roll'){note(134,.126,.046,0,'triangle',72);note(192,.11,.032,.12,'triangle',96)}
 if(key==='stop')note(882,.43,.064)
}
function set(key){
 options[key]=!options[key]
 if(key==='voice'){if(options.voice)speak();else speech.pause()}
 if(key==='music'){if(options.music)arm();else music.pause()}
 if(key==='fx')sound('tap')
}
export function hush(){speech.pause()}
function silent(){speech.pause();music.pause()}
export {arm,speak,sound,options,set,silent}
