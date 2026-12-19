'use strict'

// A free-flying enemy uses the same units of momentum as a stone. Keep the
// impulse separate from its normal attack velocity and AI timers.
function carry(m,velocity=new V(),thrown=false){
 m.push=null;m.charge=m.dash=0
 m.air={v:velocity.clone(),thrown}
}
function settleCreature(m,point,speed,victim){
 const p=m.o.position,thrown=m.air.thrown
 m.air=null;m.thrown=false;m.stun=.51
 const ground=floorY(p.x,p.z,p.y+.04)
 m.base=ground
 p.y=Math.max(p.y,ground+bestiary[m.kind].center*m.o.scale.y)
 if(thrown&&speed>9){
  pulse(point,0xa4fbff,2.5,.46,.14);cue('shatter',point)
  hit(m,2)
  if(victim)hit(victim,3)
  else breakArea(point,Math.min(2.3,.043*speed+(.4*m.o.scale.y)))
 }else if(speed>18&&m.kind!=='bat')hit(m)
}
function moveFlyingCreature(m,dt){
 const {v,thrown}=m.air,p=m.o.position
 v.y-=18*dt
 const speed=v.length(),steps=Math.max(1,Math.ceil(speed*dt/.27))
 const next=new V(),feet=bestiary[m.kind].center*m.o.scale.y
 for(let j=0;j<steps;j++){
  next.copy(p).addScaledVector(v,dt/steps)
  const ground=next.y-feet
  const victim=thrown&&mobs.find(other=>other!==m&&other.hp>0&&other.o.position.distanceToSquared(next)<1.65)
  const solid=at(next.x,next.y,next.z)||at(next.x,ground,next.z)
  if(victim||solid||ground<bed||Math.max(Math.abs(next.x),Math.abs(next.z))>21.6){
   if(ground<bed)next.y=bed
   if(solid)next.set(solid.x,solid.y+.5,solid.z)
   settleCreature(m,next,speed,victim)
   return
  }
  p.copy(next)
 }
 m.o.rotation.y+=dt*(thrown?10:4)
 if(!thrown&&m.kind==='bat'&&v.y< -4&&m.stun<=0)m.air=null
}
function blastPush(point,r,steamy){
 const radius=r*(steamy?2.45:1.7),kick=steamy?28:18
 function impulse(p,padding=0){
  const d=p.clone().sub(point)
  const falloff=1-Math.max(0,d.length()-padding)/radius
  if(falloff<=0)return null
  d.y=Math.max(.58,d.y+.46)
  return d.normalize().multiplyScalar(kick*Math.sqrt(falloff))
 }
 for(const m of mobs){
  if(m===held||m.hp<=0)continue
  const v=impulse(m.o.position)
  if(v)carry(m,v.multiplyScalar(m.boss?.32:.79))
 }
 for(const b of debris)if(b!==held){
  const v=impulse(b.o.position)
  if(v)b.v.addScaledVector(v,b.solid?.92:.36)
 }
 for(const c of chunks)if(c!==held){
  const v=impulse(c.o.position,Math.min(3,c.o.boundingSphere.radius))
  if(!v)continue
  c.v.addScaledVector(v,1/Math.pow(c.blocks.length,.13))
  c.spin=clamp(v.x*.21+v.z*.15,-4,4)
  c.tilt=clamp(-v.z*.12,-2,2)
 }
 const force=impulse(pos)
 if(force){
  force.y=Math.max(force.y,steamy?13:8.5)
  velocity.add(force);velocity.y=Math.min(18,velocity.y)
 }
}
function tossPreview(){
 if(!held||!hp||orbit||inspecting!==null)return
 const p=held.o.position.clone(),vel=pick.ray.direction.clone().multiplyScalar(throwSpeed(held))
 for(let i=0;i<50;i++){
  vel.y-=18*.026
  const next=p.clone().addScaledVector(vel,.026)
  if(next.y<bed||Math.max(Math.abs(next.x),Math.abs(next.z))>22||at(next.x,next.y,next.z)){
   ring(p.x,p.y,p.z,.68,0x9bfcff,1.2);break
  }
  p.copy(next)
  const s=i%4===0?.118:.074
  instance(spellsparks,0x96f9ff,p.x,p.y,p.z,s,s,s)
 }
}
function throwSpeed(b){
 const mass=b.blocks?.length||(b.boss?80:b.kind==='golem'?28:1)
 return 32/(1+Math.sqrt(mass)*.055)
}

function windElement(i){
 if(i===4)return 0
 return [0,1,3].includes(i)?i:null
}
function combination(a,b){
 if(a===null)return names[b]
 if(a===b)return 'Greater '+names[b]
 const other=k=>a===k?b:b===k?a:null
 const wind=other(5)??other(2),shield=other(6)
 const element=windElement(wind)
 if(element!==null)return (element===0?'Fire':element===1?'Frost':'Thunder')+' '+(other(5)!==null?'Tornado':'Vortex')
 if(windElement(shield)!==null)return (shield===1?'Frost':shield===3?'Lightning':'Fire')+' Ward'
 if(other(1)===0||other(1)===4)return 'Steam blast'
 return names[a]+' + '+names[b]
}
function gust(s,dt){
 const origin=s.o.position,travel=!s.r,r=s.r||s.power*5
 for(const m of mobs){
  if(!m.hp||m===held||m.air?.thrown)continue
  const p=m.o.position,dx=origin.x-p.x,dz=origin.z-p.z
  const d=Math.hypot(dx,dz)
  if(d>=r||Math.abs(p.y-origin.y)>(travel?13:r))continue
  if(!m.boss){
   if(!m.air)carry(m)
   const h=travel?6+Math.sin(m.phase+materialTime*2)*2.6:origin.y+1.2
   const dir=new V(dx*9+dz*11,21+(h-p.y)*9,dz*9-dx*11)
   m.air.v.addScaledVector(dir,dt*2.5).multiplyScalar(1-3.3*dt)
   m.stun=.25
  }
  // Overlapping funnels share a hit interval, independent of charged water.
  if(m.windCool<=0&&d<r*.76){
   hit(m);m.windCool=.76
   if(s.element===1)m.chill=2.2
  }
 }
 if(!travel){
  for(const b of chunks)if(b!==held){
   const d=origin.clone().sub(b.o.position)
   if(d.length()>=r+1)continue
   b.v.addScaledVector(new V(d.x*7+d.z*10,33+d.y*8,d.z*7-d.x*10),dt*2).multiplyScalar(1-3*dt)
   b.spin=2.6
  }
 }
 if(s.element==null)return
 s.nextArc=(s.nextArc||0)-dt
 if(s.nextArc>0)return
 // A standard Vortex gets two damaging elemental pulses. Frost refreshes
 // more often to keep the terrain frozen as a Tornado moves.
 s.nextArc=s.element===1?.43:1.2
 const center=origin.clone()
 center.y=Math.min(1,center.y)
 if(s.element===0){
  for(const b of tiles.values()){
   if(!['wood','timber','cloth'].includes(b.type))continue
   if(Math.hypot(b.x-center.x,b.z-center.z)<r+1)ignite(b)
  }
  for(const m of mobs)if(m.o.position.distanceTo(center)<r+1)hit(m)
 }else if(s.element===1){
  freezeArea(center,r/4)
 }else{
  const path=[origin.clone().add(new V(0,travel?9:4,0))]
  for(const m of mobs){
   if(path.length>3)break
   if(m.hp&&m.o.position.distanceTo(center)<r+3){
    path.push(m.o.position.clone());hit(m)
   }
  }
  const a=materialTime*3.1
  const ground=new V(center.x+Math.sin(a)*r,0,center.z+Math.cos(a)*r)
  ground.y=floorY(ground.x,ground.z)
  electrify(ground);path.push(ground)
  flashChain(path)
 }
}
function drawEnchantments(track){
 for(const stormsOfKind of [tornados,storms])for(const s of stormsOfKind){
  if(s.element==null)continue
  const color=colors[s.element],p=s.o.position,r=s.r||s.power*4,t=materialTime
  track(p.clone().add(new V(0,2,0)),50,color)
  for(let i=0;i<44;i++){
   const f=(i*.079+t*.32)%1
   const a=i*2.4+t*5-f*4,radius=s.r?r*(1-f)*.9:r*(f+.37)
   const x=p.x+Math.sin(a)*radius,y=p.y+f*(s.r?1.75:10.5),z=p.z+Math.cos(a)*radius
   const k=i%3===0?.28:.17
   if(i%2===0)bloom(x,y,z,2.8,color,1.25-f*.6)
   instance(spellsparks,color,x,y,z,k,k*2.3,k,a)
  }
 }
}
