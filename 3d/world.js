'use strict'
const slot='moonfall3d.world.v1'
function packBody(b){
 return {position:b.o.position.toArray(),rotation:b.o.quaternion.toArray(),
  velocity:b.v?.toArray(),held:b===held,thrown:b.thrown,spin:b.spin}
}
function unpackBody(b,data){
 b.o.position.fromArray(data.position)
 b.o.quaternion.fromArray(data.rotation)
 if(data.velocity)b.v.fromArray(data.velocity)
 if(data.held){
  held=b
  if(b.blocks){
   held.clearance=.51-Math.min(...held.blocks.map(block=>block[1]))
   held.o.material.emissive.set(0x286475)
  }
 }
 b.thrown=data.thrown;b.spin=data.spin||0
 return b
}
function snapshot(){
 return {
  ward:ward&&{...ward},reconstruction:[...reconstruction],
  fires:[...fires],charges:[...chargedPools],materialTime,
  tiles:Array.from(tiles.values(),b=>[b.x,b.y,b.z,b.color,b.type]),
  wizard:{p:pos.toArray(),v:velocity.toArray(),angle:hero.rotation.y,jumping:motion.jumping,grace:motion.grace,hp,mana,jumps,immune,flying,yaw,pitch,zoom,selected,rune,reach},
  plans:[...planChanges],building,brush,turn,
  arena,mode,wave,started,delay,clock,frozen,seed,run:saveRun(),
  mobs:mobs.filter(m=>m.hp>0).map(saveCreature),
  shots:embersInFlight.map(e=>[e.p.toArray(),e.v.toArray(),e.life,e.reflected]),
  debris:debris.filter(b=>b.solid).map(b=>({...packBody(b),color:b.color,life:b.life,arranged:b.arranged})),
  chunks:chunks.map(b=>({...packBody(b),blocks:b.blocks,tilt:b.tilt})),
  tornados:tornados.map(s=>({...packBody(s),power:s.power,life:s.life,pulse:s.pulse,element:s.element,nextArc:s.nextArc})),
  storms:storms.filter(s=>s.r).map(s=>({...packBody(s),life:s.life,r:s.r,element:s.element,nextArc:s.nextArc})),
  attacks:attacks.map(a=>({...packBody(a),kind:a.kind,r:a.r,speed:a.speed,p:a.p.toArray()}))
 }
}
// Check the snapshot before reset() removes the current world and its undo
// history. The original v1 format predates arenas, relics and creature kinds.
function validateWorld(data){
 function requireField(ok){if(!ok)throw Error('Invalid world save')}
 const vector=(a,n=3)=>Array.isArray(a)&&a.length===n&&a.every(Number.isFinite)
 const block=row=>Array.isArray(row)&&row.length>=4&&row.slice(0,4).every(Number.isFinite)
 const spellIndex=i=>Number.isInteger(i)&&!!spellbook[i]
 const w=data?.wizard
 requireField(w&&vector(w.p)&&vector(w.v)&&spellIndex(w.selected)&&(w.rune==null||spellIndex(w.rune)))
 requireField([w.angle,w.mana,w.jumps,w.immune,w.yaw,w.pitch,w.zoom,w.reach,data.clock,data.wave,data.delay].every(Number.isFinite))
 const ranks=data.run?.ranks??{}
 if(data.run)requireField([data.run.score,data.run.kills,data.run.blocks].every(Number.isFinite))
 for(const [id,n] of Object.entries(ranks)){
  requireField(Object.hasOwn(relics,id)&&Number.isInteger(n)&&n>=0&&n<=relics[id].limit)
 }
 requireField(Number.isInteger(w.hp)&&w.hp>=1&&w.hp<=5+(ranks.heart||0))
 const {brush=0,turn=0}=data
 requireField(Number.isInteger(brush)&&kit[brush]&&Number.isInteger(turn)&&turn>=0&&turn<4)
 requireField(Array.isArray(data.tiles)&&data.tiles.length<=walls.instanceMatrix.count&&data.tiles.every(block))
 for(const list of [data.mobs,data.debris,data.chunks,data.tornados,data.storms,data.attacks]){
  requireField(Array.isArray(list))
  for(const b of list)requireField(vector(b?.position)&&vector(b.rotation,4)&&(!b.velocity||vector(b.velocity)))
 }
 for(const m of data.mobs){
  requireField(Number.isFinite(m.hp)&&Number.isFinite(m.phase)&&Object.hasOwn(bestiary,m.kind??'slime'))
  requireField((!m.lock||vector(m.lock))&&(!m.push||vector(m.push))&&(!m.air||vector(m.air.v)))
 }
 for(const b of data.chunks)requireField(Array.isArray(b.blocks)&&b.blocks.length&&b.blocks.every(block))
 for(const b of data.debris)requireField(Number.isFinite(b.life))
 for(const s of data.tornados)requireField([s.life,s.power,s.pulse].every(Number.isFinite))
 for(const s of data.storms)requireField(Number.isFinite(s.life)&&Number.isFinite(s.r))
 for(const a of data.attacks){
  requireField(vector(a.p)&&a.r>0&&Number.isFinite(a.r))
  requireField((a.kind==null||a.kind==='fire'||a.kind==='meteor')&&(a.speed==null||Number.isFinite(a.speed)))
 }
 for(const list of [data.plans,data.fires,data.charges,data.reconstruction,data.shots]){
  if(list!=null)requireField(Array.isArray(list)&&list.every(Array.isArray))
 }
 for(const [,row] of data.plans||[])requireField(row===null||block(row))
 for(const [,fire] of data.fires||[])requireField(Number.isFinite(fire?.life)&&Number.isFinite(fire.spread))
 for(const [p,v,life] of data.shots||[])requireField(vector(p)&&vector(v)&&Number.isFinite(life))
}
function restore(data){
 validateWorld(data)
 arena=arenas[data.arena]?data.arena:0
 mode=false;reset()
 restorePlan(data.plans)
 restoreRun(data.run)
 mode=data.mode;wave=data.wave;started=data.started;delay=data.delay;clock=data.clock
 building=!mode&&!!data.building;brush=data.brush||0;turn=data.turn||0
 setModeLabel();showKit()
 const w=data.wizard
 pos.fromArray(w.p);velocity.fromArray(w.v);hero.rotation.y=w.angle
 hp=w.hp;mana=w.mana;jumps=w.jumps;immune=w.immune;flying=w.flying
 yaw=w.yaw;pitch=w.pitch;zoom=w.zoom;select(w.selected);rune=w.rune??null;reach=w.reach
 tiles.clear()
 for(const row of data.tiles)put(...row)
 materialTime=data.materialTime||0
 for(const [id,fire] of data.fires||[])if(tiles.has(id))fires.set(id,{...fire})
 for(const [pool,life] of data.charges||[])chargedPools.set(pool,life)
 flowWater()
 rebuild()
 for(const m of data.mobs)if(m.hp>0)restoreCreature(m)
 for(const [p,v,life,reflected] of data.shots||[])embersInFlight.push({p:new V().fromArray(p),v:new V().fromArray(v),life,reflected})
 ward=data.ward?{...data.ward}:null
 for(const [id,t] of data.reconstruction||[])if(blueprint.has(id))reconstruction.set(id,t)
 for(const b of data.debris){
  fragments(new V(),b.color,1,true)
  const body=unpackBody(debris.at(-1),b)
  body.life=b.life;body.arranged=b.arranged
 }
 for(const b of data.chunks)unpackBody(createChunk(b.blocks,new V()),b).tilt=b.tilt||0
 for(const s of data.tornados){
  tornado(new V(),s.power,s.element)
  const body=unpackBody(tornados.at(-1),s)
  body.life=s.life;body.pulse=s.pulse;body.nextArc=s.nextArc
 }
 for(const s of data.storms){
  createVortex(new V(),s.r/6,s.element)
  const body=unpackBody(storms.at(-1),s)
  body.life=s.life;body.nextArc=s.nextArc
 }
 for(const a of data.attacks){
  // Older saves identified the projectile only by its speed.
  const kind=a.kind??(a.speed===26?'meteor':'fire')
  const i=kind==='meteor'?4:0
  spell(i,new V().fromArray(a.p),a.r/spellbook[i].radius)
  const shot=unpackBody(attacks.at(-1),a)
  shot.speed=a.speed??shot.speed
 }
 if(data.frozen)toggleTime()
 // Rebuilding debris consumes random numbers. Resume the saved sequence.
 if(Number.isInteger(data.seed)&&data.seed>0&&data.seed<2147483647)seed=data.seed
 resetMovement();motion.jumping=!!w.jumping;motion.grace=w.grace||0
 motion.onGround=!flying&&velocity.y<=0&&(pos.y<=bed||blocked(pos.x,pos.y-.01,pos.z))
 follow()
}
let toastTimer
function notifyWorld(message){
 clearTimeout(toastTimer)
 $('#message').textContent=message
 toastTimer=setTimeout(()=>{if(hp)$('#message').textContent=''},1900)
}
function bindWorld(){
 $('#save').onclick=()=>{
  if(!hp)return
  try{
   localStorage.setItem(slotKey(),JSON.stringify(snapshot()))
   notifyWorld('World saved · Slot '+(saveIndex+1))
  }catch{notifyWorld('Save failed · Check browser storage')}
 }
 $('#load').onclick=()=>{
  try{
   const data=localStorage.getItem(slotKey())
   if(!data)return notifyWorld('Slot '+(saveIndex+1)+' is empty')
   restore(JSON.parse(data))
   notifyWorld('World restored')
  }catch{notifyWorld('Could not load this save')}
 }
}
