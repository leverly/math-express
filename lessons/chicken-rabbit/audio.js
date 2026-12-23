export const prefs={voice:true,music:true,fx:true}
const speech=new Audio(),bg=new Audio()
bg.loop=true;bg.preload='none';bg.src=clips.music
let audio,started=false,fade
export function arm(){
 started=true
 if(!audio&&window.AudioContext) audio=new AudioContext()
 if(audio?.state==='suspended')audio.resume().catch(()=>{})
 if(bg.paused&&prefs.music){bg.volume=.17;bg.play().catch(()=>{})}
}
function volume(){
 document.querySelector('.listen').classList.toggle('playing',!speech.paused)
 clearInterval(fade)
 const target=speech.paused?.18:.063
 fade=setInterval(()=>{
  if(Math.abs(bg.volume-target)<.013){bg.volume=target;clearInterval(fade)}
  else bg.volume+=Math.sign(target-bg.volume)*.012
 },20)
}
speech.onplay=speech.onpause=speech.onended=volume
export function speak(name,force=false){
 speech.pause()
 if(!started||!clips[name]||(!force&&!prefs.voice))return
 speech.src=clips[name]
 speech.play().catch(()=>{})
}
export function stop(){bg.pause();speech.pause()}
export function toggle(k){
 prefs[k]=!prefs[k]
 if(k==='voice'&&!prefs.voice)speech.pause()
 if(k==='music'){if(prefs.music)arm();else bg.pause()}
}
const notes={tap:[520],add:[524,785],back:[622,466],check:[523,660,785],finish:[523,659,785,1046,1319],oops:[390,328],chirp:[1108,1360,1120],pick:[784,980]}
export function fx(key){
 if(!prefs.fx||!audio)return
 for(const [i,v] of notes[key].entries()){
  const t=audio.currentTime+.085*i,g=audio.createGain(),o=audio.createOscillator()
  o.frequency.setValueAtTime(v,t)
  if(key==='chirp')o.frequency.exponentialRampToValueAtTime(v*.7,t+.085)
  o.connect(g);g.connect(audio.destination)
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(key==='chirp'?.026:.058,t+.014)
  g.gain.exponentialRampToValueAtTime(.0001,t+.24);o.start(t);o.stop(t+.27)
 }
}
