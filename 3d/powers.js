'use strict'
let flying=false,frozen=false,reach=14,aimTile=null,aimMob=null
const chunks=[]
const adjacent=[1,-1,64,-64,4096,-4096]
function disposeChunk(b){
 if(held===b)held=null
 clear(b.o)
 chunks.splice(chunks.indexOf(b),1)
}
function resetPowers(){
 for(const b of [...chunks])disposeChunk(b)
 empty(tornados);document.body.classList.remove('frozen')
 flying=frozen=false;aimTile=aimMob=null;reach=14
}
function detach(parts){
 const center=new V()
 for(const b of parts){
  if(b.y===bed)fluidDirty=true
  fires.delete(b.id);tiles.delete(b.id)
  center.x+=b.x;center.y+=b.y+.5;center.z+=b.z
 }
 center.divideScalar(parts.length);dirty=true
 return createChunk(parts.map(b=>[b.x-center.x,b.y+.5-center.y,b.z-center.z,b.color,b.type]),center)
}
function createChunk(blocks,center){
 const o=batch(cube,blocks.length)
 for(const [x,y,z,color] of blocks)instance(o,color,x,y,z,.985,.985,.985)
 o.position.copy(center);o.computeBoundingSphere()
 const item={o,blocks,v:new V(),thrown:false}
 chunks.push(item)
 return item
}
// Flood from bedrock, then let each disconnected island fall as one body.
function collapse(){
 const loose=new Set(tiles.keys()),supported=new Set()
 for(const b of tiles.values())if(b.y===-1){supported.add(b.id);loose.delete(b.id)}
 function flood(ids){
  for(const id of ids)for(const step of adjacent)if(loose.delete(id+step))ids.add(id+step)
 }
 flood(supported)
 while(loose.size){
  const first=loose.values().next().value
  const island=new Set([first]);loose.delete(first);flood(island)
  const blocks=Array.from(island,id=>tiles.get(id))
  if(blocks.length===1)breakTile(blocks[0])
  else detach(blocks)
 }
}
function grabSection(root){
 const ids=new Set([root.id])
 for(const id of ids){
  if(ids.size>=120)break
  for(const step of adjacent){
   const b=tiles.get(id+step)
   if(!b||(root.y<0)!==(b.y<0))continue
   if(Math.max(Math.abs(b.x-root.x),Math.abs(b.y-root.y),Math.abs(b.z-root.z))<=2)ids.add(b.id)
  }
 }
 held=detach(Array.from(ids,id=>tiles.get(id)))
 collapse()
}
function lift(){
 aim()
 const ray=pick.ray
 if(held){
  held.v.copy(ray.direction).multiplyScalar(throwSpeed(held))
  if(held.kind)carry(held,held.v,true)
  if(held.blocks)held.spin=keys.has('KeyQ')?1.4:0
  if(held.blocks)held.o.material.emissive.set(0)
  held.thrown=true;held=null;cue('fire');return
 }
 const distance=aimTile?ray.origin.distanceTo(new V(aimTile.x,aimTile.y+.5,aimTile.z)):Infinity
 const intersection=pick.intersectObjects(chunks.map(b=>b.o),false)[0]
 if(aimMob?.hp&&(!intersection||intersection.distance>ray.origin.distanceTo(aimMob.o.position))){
  held=aimMob;held.charge=held.dash=0;held.air=held.push=null;held.stun=.35
  held.clearance=bestiary[held.kind].center*held.o.scale.y
 }
 if(!held&&intersection&&intersection.distance<distance)held=chunks.find(b=>b.o===intersection.object)
 if(!held)held=debris.find(b=>b.solid&&ray.distanceToPoint(b.o.position)<.65&&ray.origin.distanceTo(b.o.position)<distance)
 if(!held&&aimTile)grabSection(aimTile)
 if(held){
  started=true;cue('grab')
  // Pull far enough from the facade that a newly lifted section can rotate.
  const clearance=held.blocks?held.o.boundingSphere.radius+3:3
  reach=clamp(ray.origin.distanceTo(held.o.position)-clearance,zoom+2,34)
  if(held.blocks){
   held.clearance=.51-Math.min(...held.blocks.map(b=>b[1]))
   held.o.material.emissive.set(0x286475)
  }
  held.arranged=false;held.thrown=false;held.spin=0;held.v.set(0,0,0)
 }
}
function dropHeld(){
 if(!held)return
 held.v.set(0,0,0)
 if(held.kind)carry(held)
 if(held.blocks)held.o.material.emissive.set(0)
 held=null
}
function steerHeld(dt){
 if(!held)return
 pick.setFromCamera({x:mouse.x/innerWidth*2-1,y:1-mouse.y/innerHeight*2},camera)
 const target=pick.ray.at(reach,new V())
 target.y=clamp(target.y,held.clearance??.5,35)
 const o=held.o
 const delta=target.sub(o.position).multiplyScalar(1-Math.exp(-13*dt))
 const steps=Math.max(1,Math.ceil(delta.length()/.35))
 delta.divideScalar(steps)
 if(keys.has('KeyQ')){
  const spin=dt*2.6
  o.rotation.y+=spin
  if(held.blocks&&contact(held,false))o.rotation.y-=spin
 }
 // Slide across a surface rather than pulling the held section through it.
 for(let i=0;i<steps;i++){
  for(const axis of ['y','x','z']){
   const v=delta[axis]
   if(Math.abs(v)<.0001)continue
   o.position[axis]+=v
   if(held.blocks?contact(held,false):at(o.position.x,o.position.y,o.position.z)){
    o.position[axis]-=v;delta[axis]=0
   }
  }
 }
}
// A travelling funnel cuts through a column of terrain on each pulse.
const tornados=[]
function tornado(p,power=1,partner=null){
 const o=group(),v=new V(-Math.sin(yaw),0,-Math.cos(yaw)).multiplyScalar(4.8)
 o.position.set(clamp(p.x,-21,21),0,clamp(p.z,-21,21))
 const wind=new T.Mesh(twistGeometry,windSurface)
 wind.scale.set(4.6*power,13,4.6*power);wind.frustumCulled=false
 o.add(wind)
 pulse(o.position,0x91bcff,3*power,.72,.13)
 tornados.push({o,v,element:windElement(partner),life:8*(1+.25*rank('storm')),pulse:0,power})
}
function updateTornados(dt){
 for(let i=tornados.length-1;i>=0;i--){
  const s=tornados[i],center=s.o.position
  s.life-=dt;s.pulse-=dt
  if(s.life<=0){clear(s.o);tornados.splice(i,1);continue}
  center.addScaledVector(s.v,dt);s.o.rotation.y+=dt*1.24
  for(const axis of ['x','z'])if(Math.abs(center[axis])>21){
   center[axis]=clamp(center[axis],-21,21);s.v[axis]*=-1
  }
  if(s.pulse<=0){
   s.pulse=.14
   let torn=0
   for(const b of tiles.values()){
    if(Math.hypot(b.x-center.x,b.z-center.z)>(2.1+Math.max(0,b.y)*.25)*s.power)continue
    breakTile(b)
    if(++torn===60)break
   }
   if(torn)collapse()
  }
  for(const b of [...debris,...chunks]){
   if(b===held)continue
   const p=b.o.position,x=center.x-p.x,z=center.z-p.z
   if(x*x+z*z>64*s.power*s.power||p.y>16)continue
   const target=3+Math.abs(Math.sin(p.x*.28+p.z*.22))*9
   b.v.addScaledVector(new V(x*26+z*22,18+(target-p.y)*8,z*26-x*22),dt)
   b.v.multiplyScalar(1-dt*3.1)
   b.o.rotation.y+=dt*4
  }
  gust(s,dt)
  if(!flying&&pos.distanceTo(center)<4*s.power)velocity.y=11
 }
}
function toggleTime(){
 frozen=!frozen
 cue(frozen?'freeze':'thaw')
 document.body.classList.toggle('frozen',frozen)
 if(!frozen)for(const b of debris)b.arranged=false
}
// Stack loose stones in rings around the cursor, ready for a simultaneous volley.
function arrange(){
 if(!frozen)toggleTime()
 const point=aim().clone();point.y=Math.max(4,point.y+3)
 const pieces=debris.filter(b=>b.solid&&b!==held)
 const dir=pick.ray.direction.clone().multiplyScalar(23)
 pieces.forEach((b,i)=>{
  const ring=Math.floor(i/36),angle=(i%36)*Math.PI/18+ring*.17
  b.o.position.set(point.x+Math.cos(angle)*4,point.y+ring*.64,point.z+Math.sin(angle)*4)
  b.v.copy(dir);b.arranged=b.thrown=true;b.life=12
 })
}


// Check intermediate positions so a blink cannot cross a solid wall.
function blink(){
 if(mana<12||!hp)return
 const direction=new V(+keys.has('KeyD')-keys.has('KeyA'),0,+keys.has('KeyS')-keys.has('KeyW'))
 if(!direction.lengthSq())direction.z=-1
 direction.normalize().applyAxisAngle(new V(0,1,0),yaw)
 const end=pos.clone()
 let steps=0
 for(;steps<32;steps++){
  const x=end.x+direction.x*.25,z=end.z+direction.z*.25
  if(Math.max(Math.abs(x),Math.abs(z))>21.8||blocked(x,pos.y,z))break
  end.set(x,pos.y,z)
 }
 if(!steps)return
 cue('blink')
 pulse(pos,0x72defe,1.7,.38);pulse(end,0xa089fe,1.8,.36)
 mana-=12;started=true
 if(rank('step'))for(const m of mobs){
  const u=clamp(m.o.position.clone().sub(pos).dot(direction),0,steps*.25)
  if(m.o.position.distanceTo(pos.clone().addScaledVector(direction,u).add(new V(0,.9,0)))<1.9)hit(m,rank('step'))
 }
 for(let i=0;i<=steps;i+=2){
  const p=pos.clone().lerp(end,i/steps)
  p.y+=.7;fragments(p,0x80e4ff,2)
 }
 pos.copy(end)
}
