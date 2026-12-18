'use strict'

// No samples or network requests. Create the audio graph on the first
// intentional input, never during loading, replay, or a simulation step.
let synth=null
const lastCue=new Map()
function unlockSound(){
 if(!preferences.sound||!window.AudioContext||navigator.userActivation?.hasBeenActive===false)return
 if(!synth)try{
  const audio=new AudioContext()
  const master=audio.createGain(),limiter=audio.createDynamicsCompressor()
  master.gain.value=.43
  limiter.threshold.value=-14
  master.connect(limiter);limiter.connect(audio.destination)
  const noise=audio.createBuffer(1,Math.floor(audio.sampleRate*2),audio.sampleRate)
  const channel=noise.getChannelData(0)
  for(let i=0;i<channel.length;i++)channel[i]=Math.random()*2-1
  synth={audio,master,noise}
 }catch{return}
 if(synth.audio.state==='suspended')synth.audio.resume().catch(()=>{})
}
function changeSound(){
 if(preferences.sound)unlockSound()
 if(!synth)return
 synth.master.gain.setTargetAtTime(preferences.sound?.43:0,synth.audio.currentTime,.02)
 if(preferences.sound)cue('page')
}
function cue(name,position){
 if(!synth||!preferences.sound)return
 const {audio,master,noise}=synth,t=audio.currentTime
 if(audio.state!=='running'||t-(lastCue.get(name)??-1)<.065)return
 lastCue.set(name,t)
 const volume=position?1/(1+pos.distanceTo(position)*.065):1
 function voice(wave,f0,f1,len,level,delay=0){
  const start=t+delay,end=start+len,env=audio.createGain()
  const hiss=wave==='noise'
  const node=hiss?audio.createBufferSource():audio.createOscillator()
  let pitch
  if(hiss){
   node.buffer=noise
   const filter=audio.createBiquadFilter()
   filter.type='lowpass';filter.Q.value=.72
   node.connect(filter);filter.connect(env);pitch=filter.frequency
  }else{node.type=wave;pitch=node.frequency;node.connect(env)}
  pitch.setValueAtTime(f0,start)
  pitch.exponentialRampToValueAtTime(f1,end)
  env.gain.setValueAtTime(.0001,start)
  env.gain.exponentialRampToValueAtTime(Math.max(.0002,level*volume),start+Math.min(.03,len*.06))
  env.gain.exponentialRampToValueAtTime(.0001,end)
  env.connect(master)
  node.start(start);node.stop(end+.01)
 }
 const tone=(a,b,len,l,d=0)=>voice('sine',a,b,len,l,d)
 const air=(a,b,len,l,d=0)=>voice('noise',a,b,len,l,d)
 const chime=(notes)=>notes.forEach((f,i)=>{tone(f*1.06,f,.57,.17,i*.074);tone(f*2,f*2,.36,.038,i*.074)})
 switch(name){
  case 'fire':air(3600,180,.68,.68);tone(322,68,.39,.34);break
  case 'frost':chime([880,1318,1760]);air(5800,3400,.24,.12);break
  case 'vortex':tone(280,36,1.24,.28);voice('triangle',147,523,.69,.09);air(2200,270,1.25,.51);break
  case 'bolt':air(11500,310,.46,.8);air(7800,120,.7,.4,.087);tone(841,56,.29,.31);break
  case 'meteor':tone(729,84,1.12,.24);air(1900,490,1.37,.57);break
  case 'tornado':air(450,2700,1.6,.62);air(2700,410,1.61,.52,.39);tone(138,73,1.72,.22);break
  case 'shatter':air(2400,120,.51,.66);tone(150,41,.42,.27);break
  case 'impact':tone(172,31,.89,.64);air(2300,94,1.18,.78);air(500,90,1.05,.53,.11);break
  case 'blink':tone(357,1130,.21,.21);tone(1046,392,.26,.19,.08);break
  case 'freeze':chime([1108,880,554,440]);tone(210,75,1,.19);break
  case 'thaw':chime([440,554,880]);break
  case 'hurt':voice('triangle',255,53,.4,.29);air(420,80,.5,.45);break
  case 'defeat':chime([440,392,330,220,164]);break
  case 'wave':chime([392,494,587,784,988]);break
  case 'shield':chime([523,784,1046]);air(3700,2300,.32,.14);break
  case 'repair':chime([523,659,784,1046]);break
  case 'danger':tone(420,240,.26,.18);tone(320,212,.14,.08,.14);break
  case 'empty':tone(170,130,.12,.12);tone(140,100,.12,.1,.07);break
  case 'grab':tone(230,440,.19,.18);break
  case 'fuse':chime([659,988]);break
  case 'page':tone(740,985,.13,.1);break
 }
}
window.addEventListener('pointerdown',unlockSound,{capture:true})
window.addEventListener('keydown',unlockSound,{capture:true})
