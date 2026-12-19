// node smoke.cjs <path to Chrome or Chromium>
const fs=require('node:fs')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const {execFileSync}=require('node:child_process')
const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'moonfall3d-'))
try{
 const page=path.join(dir,'test.html')
 const base=pathToFileURL(__dirname+path.sep).href
 const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8')
 const test=`<script>
 try{
 function tick(n,render=false){
  for(let i=0;i<n&&!paused();i++)update(1/90)
  follow();hud()
  if(render)renderer.render(scene,camera)
 }
 tick(120,true)
function assert(ok,msg){if(!ok)throw Error(msg)}
assert(pos.y===0&&jumps===2,'land')
keys.add('KeyW');tick(45);keys.clear()
assert(pos.z<9,'walk')
onkeydown({code:'Space',preventDefault(){}});tick(20)
assert(pos.y>1,'jump')
reset();tick(125)
const total=tiles.size
const click=(x,y)=>{stroke=[new T.Vector2(x,y)];cast();stroke=null}
click(innerWidth/2,innerHeight*.47);tick(90)
assert(tiles.size<total&&debris.length,'fireball')
spell(1,new V(3,0,2),1);tick(2)
assert(at(3,2,2)?.type==='ice','wall')
spell(2,new V(3,1,2),1);tick(10)
assert(!at(3,2,2)&&storms.length,'storm')
reset();tick(120)
onkeydown({code:'KeyF'});assert(rune===0,'fuse')
select(4);click(innerWidth*.5,innerHeight*.4)
assert(attacks.length===2&&rune===null,'fusion')
tick(110)
assert(tiles.size<total,'meteor')
$('#mode').click();tick(120)
assert(mobs.length===4,'wave')
spell(3,mobs[0].o.position.clone(),1);assert(mobs[0].hp===1,'bolt')
spell(3,mobs[0].o.position.clone(),1);tick(5)
assert(mobs.length<4,'slime')
assert(ctx.getError()===0,'WebGL')
reset();tick(120)
reset();tick(120)
onkeydown({code:'KeyG'});keys.add('Space');tick(110);keys.clear()
assert(flying&&pos.y>9,'flight')
tick(100);const alt=pos.y;tick(60);assert(Math.abs(pos.y-alt)<.02,'hover')
reset();tick(120)
const screen=new V(-11,5,-8).project(camera)
mouse.set((screen.x+1)*innerWidth/2,(1-screen.y)*innerHeight/2)
lift();assert(held?.blocks.length>8,'tower lift')
keys.add('KeyQ');tick(30);keys.clear()
assert(held.o.rotation.y>.2,'spin')
lift();assert(!held&&chunks.some(c=>c.thrown),'throw')
tick(180);assert(debris.length>0,'impact')
reset();tick(120)
stroke=Array.from({length:70},(_,i)=>new T.Vector2(300+80*Math.cos(i*.18),200+80*Math.sin(i*.18)))
assert(gesture()[0]===5,'double loop');stroke=null
spell(5,new V(-11,0,-8),1)
const before=tiles.size
tick(90);assert(tiles.size<before-50&&tornados[0].o.position.z< -10,'tornado')
toggleTime()
const hold=debris[0].o.position.clone()
tick(30);assert(debris[0].o.position.equals(hold),'frozen')
arrange();assert(debris.filter(b=>b.arranged).length>50,'arrange')
const saved=debris[0].o.position.clone()
toggleTime();tick(5);assert(!debris[0].o.position.equals(saved),'release')
reset();tick(120);spell(5,new V(-11,0,-8),1);tick(60,true)
assert(renderer.info.render.calls<100,'debris batching')
toggleTime()
spell(0,new V(8,0,-5),1)
const count=tiles.size,objects=debris.filter(b=>b.solid).length
$('#save').click()
assert(localStorage.getItem(slot),'save')
reset();$('#load').click()
assert(tiles.size===count&&frozen&&debris.length===objects&&attacks.length&&tornados.length,'restore')
assert(mode&&mobs.length===4,'survival restored')
tick(5);toggleTime();tick(30,true)
assert(ctx.getError()===0,'render after restore')
mode=false;reset();tick(120)
blink();assert(pos.z===3&&mana===88,'blink')
pos.set(0,0,1)
put(0,0,0,0x888888)
blink();assert(pos.z>.5,'blink collision')
reset();tick(120)
grabSection(at(-11,4,-9));toggleTime()
const n=held.blocks.length
restore(JSON.parse(JSON.stringify(snapshot())))
assert(held?.blocks.length===n&&frozen,'held section restored')
tick(10)
reset()
for(const b of tiles.values())if(b.y===0)tiles.delete(b.id)
collapse()
assert(chunks.some(c=>c.blocks.length>100),'disconnected castle')
reset();tick(120)
for(let i=0;i<240;i++)fragments(new V(0,3,0),0xbb88ff,1,true)
arrange();tick(8)
assert(debris.filter(b=>b.arranged).length===240&&rubble.count===240,'large volley')
toggleTime();tick(10,true)
assert(ctx.getError()===0,'volley render')
mode=false;reset();tick(120)
assert(!at(64,-1,0)&&!at(0,-1,64),'coordinate bounds')
assert(traceVoxels(new V(1,5,3),new V(0,-1,0)).distance===5,'vertical aim')
put(2,0,3,0x444444)
const block=createChunk([[0,0,0,0x646464,'stone']], new V(.90,.5,3))
assert(!contact(block),'cube spacing')
block.o.rotation.y=Math.PI/4
assert(contact(block)?.tile?.x===2,'rotating corner collision')
disposeChunk(block)
const pieces=[0,1,2,3,4,5].map(i=>[i-2,0,0,0x687692,'stone'])
createChunk(pieces,new V(0,2.5,6))
tick(90)
assert([...tiles.values()].some(b=>b.type==='rubble'),'climbable wreckage')
reset();tick(120);put(0,0,10,0x888888,'rubble')
keys.add('KeyW');tick(19);keys.clear()
assert(pos.y===1&&pos.z<10.7,'climb rubble '+pos.toArray())
tick(5)
reset();tick(120);put(0,0,10,0x888888,'stone')
keys.add('KeyW');tick(30);keys.clear()
assert(pos.y===0&&pos.z>10.7,'no auto-climb for intact walls')

mode=false;reset();tick(120)
assert(water.size>=100&&poolAt(-12,-2)!==poolAt(12,-2),'separate springs')
const mx=new V(-12,-.1,-2)
pos.set(-12,-1,-2);velocity.set(0,0,0)
spell(1,mx,1);tick(10)
assert(at(-12,-1,-2)?.type==='ice'&&pos.y===0,'freeze water without trapping player')
burst(mx,2,'fire');tick(2)
assert(inWater(mx)&&vapor.length,'melt ice')
const wetMob=makeSlime(1),dryMob=makeSlime(2)
wetMob.o.position.set(-12,0,2);dryMob.o.position.set(12,0,2)
spell(3,mx,1)
assert(wetMob.hp===1&&dryMob.hp===2,'conduct only in same pool')
for(let x=-11;x<12;x++)if(at(x,-1,-2))breakTile(at(x,-1,-2))
assert(poolAt(12,-2)===poolAt(-12,-2),'connected trench')
reset();tick(120)
const wood=at(5,0,0)
ignite(wood);tick(90)
assert(fires.size>=2,'fire propagation')
toggleTime()
const pauseLife=fires.get(wood.id).life
tick(90);assert(fires.get(wood.id).life===pauseLife,'freeze fire')
restore(JSON.parse(JSON.stringify(snapshot())))
assert(fires.get(wood.id).life===pauseLife,'save fire')
toggleTime();freezeArea(new V(5,1,0),1)
tick(320);assert(!fires.size&&at(5,0,0)?.type==='wood','extinguish')
ignite(at(5,0,0));tick(350)
assert(!at(5,0,0),'wood burns away')
reset();tick(120)

mode=true;reset();tick(120)
assert(!started&&hp===5&&mobs.some(m=>m.kind==='imp')&&mobs.some(m=>m.kind==='bat'),'quiet mixed first wave')
empty(mobs)
const rover=makeSlime(0)
placeCreature(rover,0,3)
spell(1,new V(0,0,6),1)
started=true
tick(190)
assert(rover.chill>0&&rover.o.position.z===3&&rover.hp===rover.maxHp,'freeze without damage')
let flank=0
for(let i=0;i<302;i++){
 update(1/90);flank=Math.max(flank,Math.abs(rover.o.position.x))
 assert(rover.o.position.y<1.25,'no teleport onto wall')
}
assert(flank>2.45&&rover.o.position.z>7,'find route around ice')
reset();tick(120)
spell(1,new V(0,0,8),1)
launchEmber(new V(0,.8,4),new V(0,.8,11))
tick(40)
assert(!embersInFlight.length&&hp===5&&!at(0,0,8),'ice intercepts projectile')
const imp=mobs.find(m=>m.kind==='imp')
startStrike(imp)
launchEmber(new V(0,.8,10),new V(0,.8,11))
toggleTime();tick(12)
restore(JSON.parse(JSON.stringify(snapshot())))
assert(embersInFlight.length===1&&mobs.some(m=>m.kind==='imp'&&m.charge>0),'saved attack')
toggleTime();tick(8)
assert(hp===4&&immune>0,'hit by ember')
reset();tick(120);empty(mobs);wave=4;spawn()
const boss=mobs[0]
assert(boss.boss&&boss.kind==='golem'&&boss.hp>=14,'warden')
placeCreature(boss,0,8);boss.timer=0;started=true
tick(45,true)
assert(boss.charge>0&&hp===5,'smash warning')
tick(80)
assert(hp===4&&!at(0,-1,8),'warden crater')
reset();tick(120)


const clearWave=()=>{for(const m of mobs)hit(m,99);tick(129)}
started=true;hp=3
clearWave()
assert($('#reward').open&&run.score===500&&run.kills===4&&wave===1,'relic choice')
$('#relics [data-relic="pearl"]').click()
assert(!paused()&&rank('pearl')===1&&wave===2&&hp===4&&mobs.length===5,'next wave')
mana=0;tick(90)
assert(Math.abs(mana-17)<.1,'relic perk')
restore(JSON.parse(JSON.stringify(snapshot())))
assert(run.kills===4&&rank('pearl')===1&&wave===2,'save perks')
run.blocks=1;immune=0;wound(new V(1,0,2))
assert(hp===4&&!run.blocks,'ward consumed')
immune=0;hp=1;wound(new V(1,0,2))
assert($('#defeat').open&&!hp,'defeat')
onkeydown({code:'KeyR'})
assert(hp===5&&wave===1&&run.score===0&&run.best>=500&&!paused(),'retry')
toggleTime();mana=.2;tick(5);assert(!frozen,'survival freeze costs mana')
mode=false;reset();tick(120,true)
assert(!!ctx&&!ctx.getError(),'final frame')


assert(buttons.length===spellbook.length&&buttons.every(b=>b.querySelector('svg.art')),'illustrated spellbook')
onkeydown({code:'Digit3'});assert(selected===0,'numbers stay unbound')
onkeydown({code:'KeyH'});assert(dialog.open,'help')
$('#quality').value='low';$('#quality').onchange()
assert(!renderer.shadowMap.enabled&&view.width<=880,'low quality')
$('#resume').click()
const soundBefore=preferences.sound
onkeydown({code:'KeyM'});assert(preferences.sound!==soundBefore,'mute')
onkeydown({code:'KeyM'})
buttons[1].click();onkeydown({code:'KeyF'});tick(1,true)
assert(rune===1&&buttons[1].classList.contains('bound'),'fuse state')
onkeydown({code:'KeyF'})
$('#quality').value='default';$('#quality').onchange()
reset();tick(120)


function drawn(points){
 stroke=points.map(([x,y])=>new T.Vector2(x,y))
 const result=gesture()[0]
 stroke=null
 return result
}
assert(drawn([[0,0],[100,0],[100,100],[0,100],[0,0]])===6,'square ward')
assert(drawn([[0,0],[40,80],[60,20],[90,80],[130,0]])===7,'W mend')
assert(drawn(Array.from({length:40},(_,i)=>[Math.sin(i*.16)*55,Math.cos(i*.16)*55]))===2,'circle vortex')
const attacker=makeSlime(0)
placeCreature(attacker,0,2)
spell(6,pos.clone(),1)
launchEmber(new V(0,1,4),new V(0,1,11))
tick(45)
assert(embersInFlight[0].reflected&&embersInFlight[0].v.z<0&&attacker.hp===2,'ward reflects before the shot returns')
restore(JSON.parse(JSON.stringify(snapshot())))
tick(65,true)
assert(ward&&hp===5&&!mobs.length,'reflected ember hits after save')
const original=tiles.size
breakArea(new V(0,0,4),4)
spell(7,new V(0,0,4),1);tick(25)
assert(tiles.size<original&&reconstruction.size>0,'repair takes time')
restore(JSON.parse(JSON.stringify(snapshot())))
tick(100)
assert(tiles.size===original&&!reconstruction.size&&at(0,-1,4)?.type==='soil','restore original terrain')
breakTile(at(0,-1,11))
pos.set(0,-1,11);mend(pos,1);tick(100)
assert(!at(0,-1,11),'mend never buries wizard')
reset();tick(120)
const shieldChunk=createChunk([[0,0,0,0x526887,'stone']],new V(0,1.5,8))
shieldChunk.o.rotation.y=Math.PI/4
const result=findImpact(new V(0,1.5,11),new V(0,0,-1),9)
assert(result?.chunk===shieldChunk&&result.distance<2.4,'rotating piece intercepts magic')
select(1);mouse.set(innerWidth/2,innerHeight*.53);tick(1,true)
assert(aimPreview.count>0,'ice preview')
reset();tick(120)


mode=true;reset();tick(120,true)
const xy=mobs[0].o.position.clone().project(camera)
mouse.set((xy.x+1)*innerWidth/2,(1-xy.y)*innerHeight/2)
lift();assert(held?.kind==='slime'&&started,'grab slime')
tick(30);toggleTime()
restore(JSON.parse(JSON.stringify(snapshot())))
assert(held?.kind==='slime'&&frozen,'saved held slime')
mouse.set(innerWidth*.35,innerHeight*.75)
const tossed=held,anchor=tossed.o.position.clone()
lift();tick(8)
assert(!held&&tossed.air?.thrown&&anchor.equals(tossed.o.position),'queued throw')
toggleTime();tick(90)
assert(!mobs.includes(tossed)&&debris.length,'enemy impact')
mode=false;reset();tick(120)
spell(5,new V(0,0,3),1,3);tick(3,true)
assert(tornados[0].element===3&&storms.some(s=>!s.r),'thunder tornado')
restore(JSON.parse(JSON.stringify(snapshot())))
assert(tornados[0].element===3,'restored elemental storm')
reset();tick(120)
spell(2,new V(1,0,0),1,0);tick(5)
assert(fires.size>0,'vortex spreads flames')
reset();tick(120)
const victim=makeSlime(1)
victim.o.position.set(1,.54,1)
spell(2,new V(0,0,0),1)
tick(38)
assert(victim.air&&victim.o.position.y>1.1,'cyclone carries creature')
reset();tick(120)


$('#map').click()
assert($('#atlas').open&&paused(),'atlas')
$('#slots').children[1].click()
$('#maps').children[1].click()
tick(120,true)
assert(arena===1&&water.size>100&&poolAt(-3,-2)===poolAt(3,-2),'river')
const crossingCount=tiles.size
collapse();assert(tiles.size===crossingCount&&!chunks.length,'supported crossing')
$('#save').click();assert(localStorage.getItem(slotKey(1)),'separate slot')
assert(!JSON.parse(localStorage.getItem(slot)).arena,'original save retained')
for(const side of [-1,1])for(let y=0;y<9;y++)for(let z=-3;z<=-1;z++){
 const b=at(5*side,y,z)
 if(b)breakTile(b)
}
collapse()
assert(chunks.some(c=>c.blocks.length>=45),'bridge falls after cutting its supports')
$('#map').click();$('#maps').children[2].click()
assert(arena===2&&tiles.size<crossingCount,'open courtyard')
$('#load').click()
assert(arena===1&&tiles.size===crossingCount&&blueprint.size===crossingCount,'load arena and repair map')
pos.set(12,0,8);keys.add('KeyW');tick(122);keys.clear()
assert(pos.y===5&&pos.z<0,'walk into tower')
saveIndex=0;arena=0;reset();tick(120)


arena=2;reset();tick(120)
const openCount=tiles.size
onkeydown({code:'KeyC'})
const spot=new V(0,0,1).project(camera)
mouse.set((spot.x+1)*innerWidth/2,(1-spot.y)*innerHeight/2)
$('#kit').children[6].click()
assert(building&&proposal().valid,'tower footprint')
editArena();tick(2,true)
assert(tiles.size>openCount+90&&at(0,3,3)?.color===0xffb653,'build watchtower')
const custom=JSON.parse(JSON.stringify(snapshot()))
onkeydown({code:'KeyZ'})
assert(tiles.size===openCount&&edits.length===0,'undo tower')
restore(custom)
assert(building&&blueprint.size===tiles.size&&brush===6,'load custom blueprint')
onkeydown({code:'KeyC'})
breakArea(new V(0,3,3),1.2);spell(7,new V(0,3,3),1);tick(120)
assert(at(0,3,3)?.color===0xffb653,'mend custom build')
reset();tick(120)
toggleBuilding();brush=7;turn=2;editArena()
assert(mobs[0]?.kind==='imp','place monster')
undoBuilding();assert(!mobs.length,'undo monster')
toggleBuilding();mode=true;reset();toggleBuilding()
assert(!building,'survival excludes editor')
mode=false;arena=0;reset();tick(120,true)
assert(ctx.getError()===0,'game ready')


for(let a=0;a<spellbook.length;a++)for(let b=a;b<spellbook.length;b++){
 assert(cost(a,1,b)===cost(b,1,a),'symmetric fusion cost')
 assert(cost(a,1.5,b)<=100,'all fusions affordable on a full meter')
}
buttons[3].click();$('#fuse').click();tick(1)
assert(rune===3&&!$('#recipe').hidden&&$('#recipe').textContent.includes('Pick'),'prompt for partner')
buttons[5].click();tick(1)
assert($('#recipe').textContent.includes('Thunder Tornado'),'fusion preview')
mana=0;click(600,330)
assert(rune===3&&!tornados.length,'low mana leaves fusion intact')
mana=100;click(600,330)
assert(tornados[0]?.element===3&&rune===null&&mana===100-cost(3,1,5),'one cast consumes fusion')
onkeydown({code:'KeyF'});onkeydown({code:'Escape'})
assert(rune===null&&!dialog.open,'cancel fusion')
reset();tick(120)
stroke=[[490,210],[620,226],[610,325],[478,313]].map(pair=>new T.Vector2(...pair))
view.onpointerup({clientX:489,clientY:237})
assert(ward&&ward.life>4&&stroke===null,'draw a tilted open Ward')
reset();tick(120)


const movePointer=(x,y,dx=0,dy=0)=>view.onpointermove({clientX:x*innerWidth,clientY:y*innerHeight,movementX:dx,movementY:dy,buttons:0})
movePointer(.66,.5,100);tick(32)
const pan=yaw
tick(24);assert(pan<-.01&&Math.abs(yaw-pan)<.001,'cursor sweep settles')
movePointer(.97,.48);tick(30)
assert(yaw<pan-.26,'turn without right drag')
movePointer(.5,.5);const still=yaw;tick(25)
assert(yaw===still,'no drift at center')
movePointer(.5,.78);tick(30)
assert(pitch>.35,'tilt down')
stroke=[mouse.clone()];const fixedPitch=pitch;movePointer(.98,.05);tick(24)
assert(yaw===still&&pitch===fixedPitch,'drawing holds the view')
view.onpointercancel()
movePointer(.03,.5);view.onpointerleave();tick(13)
assert(yaw===still,'leaving viewport stops the turn')
$('#followCursor').click()
movePointer(.04,.5,-110);tick(40)
assert(yaw===still,'optional manual orbit')
$('#followCursor').click()
stroke=[mouse.clone()];stroke.pointerId=11
view.onpointermove({pointerId:12,clientX:20,clientY:20})
view.onpointerup({pointerId:12,clientX:20,clientY:20})
view.onlostpointercapture({pointerId:12})
assert(stroke?.length===1&&!attacks.length,'second touch cannot move or cast a rune')
view.onpointercancel({pointerId:11})
assert(!stroke&&!attacks.length,'cancel the original stroke')
reset();tick(120)
function spaceDown(){onkeydown({code:'Space',preventDefault(){}})}
spaceDown();onkeyup({code:'Space'});tick(22)
const hop=pos.y
reset();tick(120);spaceDown();tick(38)
assert(hop>.85&&pos.y>hop+.65&&pos.y>2,'hold for higher jump')
assert(look.height<pos.y&&look.height>1.5,'smooth camera rise')
onkeyup({code:'Space'});spaceDown();tick(18)
assert(pos.y>3&&jumps===0,'second jump')
onkeyup({code:'Space'})
for(let i=0;i<120&&pos.y>.55;i++)update(1/90)
spaceDown();tick(8)
assert(jumps===1&&velocity.y>0,'early input buffered for landing')
reset();tick(120)
breakTile(at(0,-1,11));tick(6)
spaceDown();tick(1)
assert(jumps===1&&velocity.y>0,'grace after leaving a ledge')
reset();tick(120)
keys.add('KeyW');tick(22)
const here=pos.z
stroke=[new T.Vector2(390,300)]
view.onpointerup({clientX:685,clientY:335})
tick(24);assert(pos.z<here-1.5&&keys.has('KeyW'),'keep moving through a cast')
keys.clear();tick(28);assert(Math.abs(velocity.z)<.05,'smooth stop')
reset();tick(120)

// Three seconds in the Courtyard. Extra health keeps overkill and kill
// refunds out of the measurements. AI stays idle until a real cast.
arena=2
function targets(...offsets){
 reset();tick(120)
 return offsets.map(x=>{
  const m=createCreature('golem',1)
  placeCreature(m,x,0);m.hp=m.maxHp=100
  m.o.updateMatrixWorld()
  return m
 })
}
const center=new V(0,1,0)
for(const [i,expected] of [
 [0,[2,1,1,0]],[3,[1,1,1,1]],[4,[5,2,2,1]],
 [2,[3,3,3,2]],[5,[3,2,3,1]]
]){
 const group=targets(0,2.2,-2.2,4.8)
 spell(i,center,1);tick(270)
 const dealt=group.map(m=>100-m.hp)
 assert(dealt.join()===expected.join(),names[i]+' damage by distance '+dealt)
}
for(const [a,b] of [[0,4],[4,0],[3,5],[5,3],[4,4]]){
 const [m]=targets(0)
 const point=m.o.position.clone().project(camera)
 select(a);toggleFuse();select(b)
 click((point.x+1)*innerWidth/2,(1-point.y)*innerHeight/2)
 assert(mana===100-cost(b,1,a)&&rune===null,'fusion cost '+a+' '+b)
 tick(12)
 if(a===4&&b===0)restore(JSON.parse(JSON.stringify(snapshot())))
 tick(258)
 const damage=100-mobs[0].hp
 assert(damage===(a===b?8:7),combination(a,b)+' moving damage '+damage)
}
targets(0)
spell(4,center,1);tick(12)
const oldSave=JSON.parse(JSON.stringify(snapshot()))
delete oldSave.attacks[0].kind
delete oldSave.mobs[0].windCool
restore(oldSave);tick(80)
assert(mobs[0].hp===95&&Number.isFinite(mobs[0].windCool),'legacy meteor and wind timers')

// A malformed slot should fail before replacing any part of the active world.
const activeMob=mobs[0],activeTiles=tiles.size
saveIndex=2
localStorage.setItem(slotKey(),JSON.stringify({...snapshot(),mobs:[null]}))
$('#load').click()
assert(mobs[0]===activeMob&&tiles.size===activeTiles&&$('#message').textContent.includes('Could not'),'failed load preserves play')
localStorage.removeItem(slotKey());saveIndex=0

const [defeated]=targets(0)
const sight=defeated.o.position.clone().project(camera)
mouse.set((sight.x+1)*innerWidth/2,(1-sight.y)*innerHeight/2)
aim();assert(aimMob===defeated,'target live enemy')
toggleTime();hit(defeated,100);aim()
const afterKill=snapshot()
assert(!aimMob&&!afterKill.mobs.length,'frozen kills no longer block aim or save')
afterKill.mobs.push(saveCreature(defeated))
restore(JSON.parse(JSON.stringify(afterKill)))
assert(frozen&&!mobs.length,'skip defeated creatures from older saves')
const [airborne]=targets(0)
airborne.chill=.2;carry(airborne,new V(0,12,0));tick(45)
assert(airborne.air&&!airborne.chill,'chill expires during flight')
const [rockTarget]=targets(0)
fragments(new V(9,2,2),0x111111,420,true)
const rock=debris.at(-1)
rock.o.position.copy(rockTarget.o.position);rock.thrown=true
tick(1)
assert(rockTarget.hp===99&&debris.filter(b=>b.solid).length===419,'hit sparks preserve other rocks at capacity')
const fullSave=JSON.parse(JSON.stringify(snapshot())),nextRandom=random()
restore(fullSave)
assert(random()===nextRandom,'restored debris preserves the next random roll')

const [frozenTarget,splash]=targets(0,2.2)
run.ranks={forge:2,rime:1}
freezeArea(center,1)
spell(4,center,1);tick(90)
assert(frozenTarget.hp===92&&splash.hp===95,'forge and rime apply once per blast hit')
const chain=targets(0,2,4,6,14,16,18)
run.ranks.echo=1
spell(3,center,1)
assert(chain.map(m=>m.hp).join()==='99,99,99,99,99,99,100','echo adds range and two jumps')
const [caught]=targets(0)
run.ranks.storm=1
spell(2,center,1);spell(2,center,1);tick(12)
assert(caught.hp===99,'overlapping wind shares one hit')
toggleTime();restore(JSON.parse(JSON.stringify(snapshot())));tick(90)
toggleTime();tick(20)
assert(mobs[0].hp===99,'frozen and restored wind cooldown')
tick(240)
assert(mobs[0].hp===96&&!storms.length,'extended wind gets one more hit')
for(const partner of [0,3]){
 const [m]=targets(0)
 spell(2,center,1,partner);tick(215)
 assert(m.hp===95,'three wind hits and two elemental pulses '+partner)
}
for(const partner of [null,0,4]){
 const [m]=targets(0)
 placeCreature(m,0,9)
 spell(6,center,1,partner);tick(1)
 assert(m.push&&m.hp===(partner===null?100:99),'plain and fire ward contact '+partner)
}
const [bystander]=targets(2)
breakTile(at(0,-1,0));spell(7,center,1);tick(90)
assert(at(0,-1,0)?.type==='soil'&&bystander.hp===100,'Mend repairs without damage')
const [covered]=targets(0)
put(0,1,6,0x888888)
spell(0,center,1,4);spell(4,center,1,0);tick(90)
assert(!at(0,1,6)&&covered.hp===95,'cover stops the paired Fireball but not Meteor')
reset();tick(120)
const farAim=new V(0,1,-21)
spell(0,farAim,1,4);spell(4,farAim,1,0);tick(1,true)
assert(attacks[1].speed<spellbook[4].speed,'distant fusion slows Meteor')
const trailSize=i=>{
 const matrix=new T.Matrix4()
 spellsparks.getMatrixAt(i,matrix)
 return new V().setFromMatrixScale(matrix).x
}
assert(trailSize(1)>trailSize(0),'slower Meteor retains its larger trail')
arena=0;reset();tick(120)
const wet=createCreature('golem',1)
placeCreature(wet,-12,-2)
spell(3,mx,1);spell(2,mx,1);tick(1)
assert(wet.hp===4,'conducted Bolt and Vortex hit independently')

arena=2;mode=true
for(const round of [5,10]){
 reset();tick(120);empty(mobs);wave=round-1;spawn()
 const warden=mobs[0],initialCount=mobs.length
 placeCreature(warden,0,0);started=true
 spell(4,warden.o.position.clone().add(new V(0,0,1.5)),1)
 tick(45)
 assert(warden.hp===warden.maxHp&&warden.o.position.z>0,'warden moves before impact')
 tick(45)
 assert(warden.boss&&warden.hp===warden.maxHp-5,'lead a wave '+round+' warden')
 assert(run.kills===initialCount-mobs.length,'count splash kills once')
}
mode=false;arena=0;reset();tick(120,true)
assert(ctx.getError()===0,'combat render')

 document.title="PASS"
 }catch(e){document.title=e.stack}
 </script>`
 fs.writeFileSync(page,html.replace('<meta charset','<base href="'+base+'"><meta charset').replace('</html>',()=>test+'</html>'))
 const output=execFileSync(process.argv[2]||'chromium',[
  '--headless','--window-size=1200,675','--enable-unsafe-swiftshader','--use-angle=swiftshader',
  '--user-data-dir='+path.join(dir,'profile'),'--dump-dom',pathToFileURL(page).href
 ],{cwd:dir,encoding:'utf8',timeout:100000})
 const result=output.match(/<title>([\s\S]*?)<\/title>/)?.[1]
 if(result!=='PASS')throw Error(result||'Missing test result')
 console.log('3D smoke tests passed')
}finally{
 fs.rmSync(dir,{recursive:true,force:true,maxRetries:3})
}
