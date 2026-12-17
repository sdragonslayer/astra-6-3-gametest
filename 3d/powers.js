'use strict'
let flying=false,frozen=false,reach=14,aimTile=null
const chunks=[]
const adjacent=[1,-1,64,-64,4096,-4096]
function disposeChunk(b){
 if(held===b)held=null
 clear(b.o);b.o.dispose();b.o.material.dispose()
 chunks.splice(chunks.indexOf(b),1)
}
function resetPowers(){
 for(const b of [...chunks])disposeChunk(b)
 flying=frozen=false;aimTile=null;reach=14
}
function detach(parts){
 const center=new V()
 for(const b of parts){
  tiles.delete(b.id)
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
  const mass=held.blocks?.length||1
  held.v.copy(ray.direction).multiplyScalar(32/(1+Math.sqrt(mass)*.055))
  held.thrown=true;held=null;return
 }
 const distance=aimTile?ray.origin.distanceTo(new V(aimTile.x,aimTile.y+.5,aimTile.z)):Infinity
 const intersection=pick.intersectObjects(chunks.map(b=>b.o),false)[0]
 if(intersection&&intersection.distance<distance)held=chunks.find(b=>b.o===intersection.object)
 if(!held)held=debris.find(b=>b.solid&&ray.distanceToPoint(b.o.position)<.65&&ray.origin.distanceTo(b.o.position)<distance)
 if(!held&&aimTile)grabSection(aimTile)
 if(held){
  reach=clamp(ray.origin.distanceTo(held.o.position)-3,zoom+2,34)
  held.thrown=false;held.v.set(0,0,0)
 }
}
function steerHeld(dt){
 if(!held)return
 pick.setFromCamera({x:mouse.x/innerWidth*2-1,y:1-mouse.y/innerHeight*2},camera)
 const target=pick.ray.at(reach,new V())
 target.y=clamp(target.y,.5,35)
 held.o.position.lerp(target,1-Math.exp(-13*dt))
 if(keys.has('KeyQ'))held.o.rotation.y+=dt*2.6
}
function advanceChunks(dt){
 const p=new V()
 for(const b of [...chunks]){
  if(b===held)continue
  b.v.y-=18*dt
  b.o.position.addScaledVector(b.v,dt)
  let impact=null
  for(const [x,y,z] of b.blocks){
   p.set(x,y,z).applyQuaternion(b.o.quaternion).add(b.o.position)
   if(p.y<-.52||at(p.x,p.y-.46,p.z)||at(p.x,p.y,p.z)||mobs.some(m=>m.o.position.distanceToSquared(p)<1.5)){
    impact=p.clone();break
   }
  }
  if(!impact&&b.o.position.length()<75)continue
  disposeChunk(b)
  if(!impact)continue
  if(b.thrown)burst(impact,Math.min(5,1.3+Math.cbrt(b.blocks.length)*.68))
  for(const [x,y,z,color] of b.blocks){
   p.set(x,y,z).applyQuaternion(b.o.quaternion).add(b.o.position)
   fragments(p,color,1,true)
   for(const m of mobs)if(m.o.position.distanceToSquared(p)<2)hit(m)
  }
 }
}

