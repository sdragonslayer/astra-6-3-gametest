'use strict'

const spellbook=[
 {name:'Fireball',icon:'fire',mark:'╱',shape:'Line',cost:10,color:0xff863c,tint:'#ff9e59',radius:2.35,speed:34,damage:2,help:'Hit directly for extra damage and ignite wood'},
 {name:'Ice Wall',icon:'frost',mark:'∧',shape:'Peak',cost:20,color:0x7beaff,tint:'#80edff',radius:2,help:'Raise a barrier, freeze water or extinguish fire'},
 {name:'Vortex',icon:'vortex',mark:'○',shape:'Circle',cost:25,color:0xc383ff,tint:'#d2a0ff',radius:3.4,help:'Pull foes and debris into a whirlpool'},
 {name:'Bolt',icon:'bolt',mark:'Z',shape:'Zigzag',cost:18,color:0xfff173,tint:'#ffdf76',radius:1.5,help:'Chain lightning through foes and connected water'},
 {name:'Meteor',icon:'meteor',mark:'∨',shape:'Valley',cost:35,color:0xff5433,tint:'#ff886b',radius:4,speed:26,damage:5,help:'Lead moving foes for a powerful center hit'},
 {name:'Tornado',icon:'tornado',mark:'◎',shape:'Two loops',cost:40,color:0xa1c7ff,tint:'#aecaff',radius:2.1,help:'Send a moving funnel through the keep'},
 {name:'Ward',icon:'shield',mark:'□',shape:'Square',cost:22,color:0x62ecfa,tint:'#8bebff',radius:2.28,help:'Reflect shots and push enemies away'},
 {name:'Mend',icon:'repair',mark:'W',shape:'W',cost:28,color:0x75ffbd,tint:'#89ffbc',radius:5.3,help:'Rebuild the original keep and put out fires'}
]
const names=spellbook.map(s=>s.name),colors=spellbook.map(s=>s.color)
const preferences={quality:'default',sound:true,shake:true,follow:true}
const preferenceKey='moonfall3d.preferences.v1'
try{
 const settings=JSON.parse(localStorage.getItem(preferenceKey))
 if(settings){
  if(['low','default','high'].includes(settings.quality))preferences.quality=settings.quality
  preferences.sound=settings.sound!==false;preferences.shake=settings.shake!==false
  preferences.follow=settings.follow!==false
 }
}catch{}
function writePreferences(){
 try{localStorage.setItem(preferenceKey,JSON.stringify(preferences))}catch{}
}
let inspecting=null,castReceipt=null
function makeSpellbar(){
 const bar=$('#spells')
 const buttons=spellbook.map((s,i)=>{
  const b=document.createElement('button')
  b.className='spell';b.style.setProperty('--color',s.tint)
  b.setAttribute('aria-label',s.name+', '+s.cost+' mana. Draw '+s.shape.toLowerCase()+'. '+s.help+'.')
  b.innerHTML=symbol(s.icon,29).replace('<svg ','<svg class="art" ')+'<strong>'+s.name+'</strong>'+
   '<span class="price">'+symbol('gem',11)+'<span>'+s.cost+'</span><i>'+s.mark+'</i></span>'
  b.onclick=()=>{select(i);cue('page');b.blur()}
  b.onpointerenter=()=>{inspecting=i}
  b.onpointerleave=()=>{inspecting=null}
  bar.appendChild(b)
  return b
 })
 $('#runes').innerHTML=spellbook.map(s=>'<div><b style="--color:'+s.tint+'">'+s.mark+'</b>'+s.name+'</div>').join('')
 for(const node of document.querySelectorAll('[data-icon]'))node.innerHTML=symbol(node.dataset.icon)
 return buttons
}
function textIfChanged(node,text){
 if(node.textContent!==text)node.textContent=text
}
function setModeLabel(){
 $('#mode').innerHTML=symbol(mode?'keep':'swords')+(mode?'Sandbox':'Survival')
 $('#modeGuide').textContent=mode?'Dodge orange warnings. Each cleared wave grants a relic. Frozen time drains 7 mana per second.':'C to build · Z to undo · Q to rotate. Maps lets you choose a save slot.'
}
function changeQuality(){
 const quality=preferences.quality
 setLighting(quality!=='low')
 resize()
 dirty=true
}
function showSound(){
 $('#sound').innerHTML=symbol(preferences.sound?'sound':'mute')
 $('#sound').setAttribute('aria-pressed',String(preferences.sound))
 $('#audio').checked=preferences.sound
}
function bindPreferences(){
 const quality=$('#quality'),shake=$('#shake')
 const cursor=$('#followCursor')
 cursor.checked=preferences.follow
 const describe=()=>$('#cameraGuide').textContent=preferences.follow?'Move to an edge to turn · Scroll to zoom':'Right-drag to orbit · Scroll to zoom'
 describe()
 cursor.onchange=()=>{
  preferences.follow=cursor.checked;stopLooking();hintState='';describe();writePreferences()
 }
 quality.value=preferences.quality
 shake.checked=preferences.shake
 quality.onchange=()=>{
  preferences.quality=quality.value;changeQuality();writePreferences()
 }
 shake.onchange=()=>{preferences.shake=shake.checked;writePreferences()}
 $('#sound').onclick=()=>{
  preferences.sound=!preferences.sound
  showSound();writePreferences();changeSound()
 }
 $('#audio').onchange=()=>$('#sound').click()
 changeQuality();showSound()
}
function openGuide(){
 stopLooking();motion.buffer=0;keys.clear();stroke=orbit=null;inspecting=null
 dialog.showModal()
}
let hpDisplay='',hintState='',rankDisplay=''
function paintMeters(i,price){
 const hearts=[hp,maxHearts(),run.blocks].join('-')
 if(hearts!==hpDisplay){
  hpDisplay=hearts
  const heart=symbol('heart',17)
  $('#hp').innerHTML=heart.repeat(hp)+heart.replace('<svg ','<svg class="empty" ').repeat(maxHearts()-hp)+
   symbol('shield',16).replace('<svg ','<svg class="shield" ').repeat(run.blocks)
  $('#hp').setAttribute('aria-label',hp+' of '+maxHearts()+' hearts')
 }
 textIfChanged($('#mana'),Math.floor(mana)+' / 100')
 $('#fill').style.width=mana+'%'
 $('#spend').style.left=Math.max(0,mana-price)+'%'
 $('#spend').style.width=(stroke||rune!==null?Math.min(mana,price):0)+'%'
 $('#damage').style.opacity=immune>1.02&&hp<maxHearts()?Math.min(1,(immune-1.02)*2.1):0
 const display=Object.keys(run.ranks).map(k=>k+rank(k)).join()
 if(display!==rankDisplay){
  rankDisplay=display
  $('#runStats').innerHTML=Object.keys(run.ranks).map(k=>'<span style="color:'+relics[k].color+'">'+relics[k].mark+' '+rank(k)+'</span>').join('')
 }
 const status=building?'Build mode':mode?'Wave '+wave+' · '+mobs.filter(m=>m.hp>0).length+' left · '+run.score+' pts':'Sandbox'
 textIfChanged($('#status'),frozen?'Time frozen'+(mode?' · −7 MP/s':''):status+(flying?' · Flight':'')+(ward?' · Ward '+Math.ceil(ward.life)+'s':''))
 for(const [id,on,title] of [['#fly',flying,flying?'Land':'Fly'],['#time',frozen,frozen?'Resume':'Freeze']]){
  const node=$(id)
  if(node.classList.contains('active')!==on)node.classList.toggle('active',on)
  textIfChanged(node.lastElementChild,title)
 }
 buttons.forEach((b,j)=>{
  const n=cost(j,1)
  b.classList.toggle('bound',j===rune)
  b.classList.toggle('tracing',stroke?.length>1&&i===j)
  if(b.dataset.price!==String(n)){
   b.dataset.price=n
   const s=spellbook[j]
   b.setAttribute('aria-label',(rune===null?s.name:combination(rune,j))+', '+n+' mana. Draw '+s.shape.toLowerCase()+'. '+s.help+'.')
  }
  b.classList.toggle('low',mana<n)
  textIfChanged(b.querySelector('.price span'),String(n))
 })
 const hint=building?'build':held?'hold':aimMob?'enemy'+aimMob.kind:frozen?'time':flying?'fly':mode&&!started?'survival':'base'
 if(hint!==hintState){
  hintState=hint
  const turn=preferences.follow?'Edges|Turn':'Right-drag|Orbit'
  const line={
   build:['Click|Place',turn,'WASD|Move','G|Fly'],
   base:['WASD|Move',turn,'Click|Cast','Drag|Draw','E|Grab','H|Help'],
   enemy:[bestiary[aimMob?.kind]?.name+'|Target','E|Grab','Click|Cast'],
   hold:['E|Throw','Scroll|Reach','Q|Rotate','X|Drop'],
   time:['B|Gather rubble','E|Queue throw','T|Release'],
   fly:['Space|Up','Shift|Down',turn,'E|Grab','G|Land'],
   survival:['Move or cast|to start','V|Blink','T|Freeze','H|Guide']
  }[hint.startsWith('enemy')?'enemy':hint]
  $('#hint').innerHTML=line.map(b=>{const [key,name]=b.split('|');return '<span><b>'+key+'</b>'+name+'</span>'}).join('')
 }
 showCasting(i,price)
}
let lastRecipe=''
function showCasting(i,price){
 const button=$('#fuse'),recipe=$('#recipe')
 button.hidden=building
 button.setAttribute('aria-pressed',String(rune!==null))
 textIfChanged(button.lastElementChild,rune===null?'Fuse':'Cancel')
 $('#hint').hidden=rune!==null
 recipe.hidden=rune===null
 const pick=stroke?i:inspecting??i
 const s=spellbook[pick],costNow=stroke?price:cost(pick,1)
 const tracing=stroke?.length>1
 let label=''
 if(rune!==null){
  const first=spellbook[rune],pending=!tracing&&pick===rune&&inspecting===null
  const result=combination(rune,pick)
  const low=costNow>mana
  const key=[rune,pick,pending,costNow,low,tracing,inspecting].join('/')
  if(lastRecipe!==key){
   lastRecipe=key
   const chip=spell=>'<b style="color:'+spell.tint+'">'+symbol(spell.icon,17)+spell.name+'</b>'
   const partner=pending?'<span>Pick or draw a spell</span>':chip(s)
   const action=pending?'Click for '+result:tracing?'Release to cast':inspecting!==null?'Select':'Click to cast'
   const title=pending||result===first.name+' + '+s.name?'':'<strong>'+result+'</strong>'
   recipe.innerHTML=chip(first)+'<i>+</i>'+partner+title+'<span class="next">'+action+'</span><em>'+costNow+' MP</em>'
   recipe.classList.toggle('insufficient',low)
  }
 }else if(tracing)label=s.name+' · '+price+' MP'+(mana<price?' · Low mana':'')
 else if(inspecting!==null)label=s.shape+' · '+s.help
 else if(castReceipt?.until>clock)label=castReceipt.name
 $('#casting').hidden=!label
 textIfChanged($('#casting'),label)
}
