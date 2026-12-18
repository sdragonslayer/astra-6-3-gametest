'use strict'

const relics={
 heart:{title:'Lionheart',mark:'♥',color:'#fc849b',limit:3,lore:'Gain one more heart and heal it.'},
 pearl:{title:'Moon Pearl',mark:'☾',color:'#91daff',limit:3,lore:'Regenerate 4 extra mana a second.'},
 echo:{title:'Thunderbird',mark:'ϟ',color:'#ffdb79',limit:2,lore:'Bolt jumps twice more and reaches 2 blocks farther.'},
 rime:{title:'Winter Fang',mark:'❄',color:'#99fbfa',limit:2,lore:'Deal one extra damage to frozen foes.'},
 ward:{title:'Star Shield',mark:'✧',color:'#e1a8ff',limit:2,lore:'Block an incoming hit each wave.'},
 step:{title:'Comet Boots',mark:'☄',color:'#ffa878',limit:2,lore:'Blink burns through foes along your path.'},
 storm:{title:'Tempest Eye',mark:'◎',color:'#a4b9ff',limit:2,lore:'Vortex and Tornado last 25% longer.'},
 forge:{title:'Sun Hammer',mark:'✴',color:'#ffb177',limit:2,lore:'Meteor and Fireball deal one extra damage.'}
}
const run={ranks:{},score:0,kills:0,blocks:0,best:0}
const rank=k=>run.ranks[k]||0
const maxHearts=()=>5+rank('heart')
const recordKey='moonfall3d.record.v1'
function resetRun(){
 inspecting=null
 run.ranks={};run.score=run.kills=run.blocks=0
 try{run.best=Number(localStorage.getItem(recordKey))||0}catch{}
 for(const id of ['#reward','#defeat'])if($(id).open)$(id).close()
}
function saveRun(){
 return {ranks:{...run.ranks},score:run.score,kills:run.kills,blocks:run.blocks}
}
function restoreRun(data){
 if(!data)return
 run.ranks={...data.ranks}
 run.score=data.score;run.kills=data.kills;run.blocks=data.blocks
}
function record(points){
 if(!mode)return
 run.score+=points
 if(run.score<=run.best)return
 run.best=run.score
 try{localStorage.setItem(recordKey,String(run.best))}catch{}
}
function loseRun(){
 cue('defeat')
 keys.clear();stroke=orbit=null
 $('#finalWave').textContent='Wave '+wave+'  ·  '+run.kills+' defeated'
 $('#finalScore').textContent=run.score+' points  ·  Best '+run.best
 $('#defeat').showModal()
}
function takeRelic(key){
 if(!$('#reward').open)return
 if(key){
  run.ranks[key]=rank(key)+1
  if(key==='heart')hp++
 }else hp=maxHearts()
 $('#reward').close()
 mana=100;hp=Math.min(maxHearts(),hp+1);run.blocks=rank('ward')
 immune=1.5
 spawn()
}
function grantReward(){
 cue('wave')
 delay=0;embersInFlight.length=0;keys.clear();stroke=orbit=null
 record(wave*100)
 const list=$('#relics')
 list.replaceChildren()
 $('#cleared').textContent='Wave '+wave+' cleared'
 $('#tally').textContent=run.score+' points  ·  '+run.kills+' defeated'
 const pool=Object.keys(relics).filter(k=>rank(k)<relics[k].limit)
 // A fixed rotation gives a restored wave the same choice of relics.
 const n=Math.min(3,pool.length)
 for(let i=0;i<n;i++){
  const [key]=pool.splice((wave*3+i*5)%pool.length,1)
  const r=relics[key]
  const b=document.createElement('button')
  b.dataset.relic=key;b.style.setProperty('--gem',r.color)
  b.innerHTML='<span aria-hidden="true">'+r.mark+'</span><strong>'+r.title+'</strong><small>Rank '+(1+rank(key))+' / '+r.limit+'</small><div>'+r.lore+'</div>'
  b.onclick=()=>takeRelic(key)
  list.appendChild(b)
 }
 $('#gift').textContent=n?'Choose a relic':'All relics mastered'
 $('#continue').hidden=!!n
 $('#reward').showModal()
}
function bindSurvival(){
 $('#reward').oncancel=e=>e.preventDefault()
 $('#defeat').oncancel=e=>e.preventDefault()
 $('#retry').onclick=reset
 $('#leave').onclick=()=>{mode=false;reset()}
 $('#continue').onclick=()=>takeRelic(null)
}
function paused(){
 return dialog.open||$('#atlas').open||$('#reward').open||$('#defeat').open
}
