'use strict'

// Ground creatures share a distance map. Search just the walkable layer, so
// a bridge high above the gate doesn't count as a step onto its roof.
const routes=new Int16Array(4096),tops=new Int8Array(4096),openCells=new Int16Array(4096)
const steps4=[1,-1,64,-64]
let nextRoute=0,enemyShadows
const embersInFlight=[]
const indexAt=(x,z)=>key(Math.round(x),0,Math.round(z))
function groundAt(x,z){
 const h=at(x,0,z)?1:at(x,bed,z)?0:bed
 return at(x,h,z)||at(x,h+1,z)||at(x,h+2,z)?9:h
}
function planRoutes(){
 routes.fill(-1);tops.fill(9)
 let dest=-1,best=Infinity
 for(let z=-21;z<=21;z++)for(let x=-21;x<=21;x++){
  const i=indexAt(x,z),y=groundAt(x,z)
  tops[i]=y
  if(y===9)continue
  const distance=(x-pos.x)**2+(z-pos.z)**2
  if(distance<best){best=distance;dest=i}
 }
 if(dest<0)return
 let n=0
 openCells[n++]=dest
 routes[dest]=0
 for(let j=0;j<n;j++){
  const i=openCells[j]
  for(const d of steps4){
   const k=i+d
   if(routes[k]>=0||Math.abs(tops[k]-tops[i])>1)continue
   routes[k]=routes[i]+1
   openCells[n++]=k
  }
 }
 nextRoute=.27
}
function canSee(a,b){
 const dir=b.clone().sub(a),length=dir.length()
 return length<.01||!traceVoxels(a,dir.normalize(),length)
}
function groundTarget(p){
 const i=indexAt(p.x,p.z)
 if(routes[i]===0)return pos
 let best=i,distance=routes[i]<0?Infinity:routes[i]
 for(const d of steps4){
  const k=i+d
  if(routes[k]>=0&&routes[k]<distance){best=k;distance=routes[k]}
 }
 return best===i?null:new V((best%64)-32,0,Math.floor(best/64)-32)
}
function placeCreature(m,x,z){
 const p=m.o.position,h=groundAt(x,z),stat=bestiary[m.kind]
 m.base=h===9?floorY(x,z):h
 p.set(x,m.base+(m.kind==='bat'?3.6:stat.center),z)
 m.o.lookAt(pos.x,p.y,pos.z)
 pose(m)
}
function crown(m){
 m.boss=true;m.maxHp=m.hp=14+2*Math.floor(wave/5)
 m.o.scale.setScalar(1.32)
}
function spawn(){
 wave++
 planRoutes()
 const roster=['slime','bat','imp','slime','imp','bat','golem','slime','bat','imp','golem','bat']
 const opening=arena===1?[[-2,3],[3,3],[1,-8],[-4,-7]]:[[-2,3],[3,2],[1,-4],[-4,-2]]
 const count=Math.min(3+wave,12)
 for(let i=0;i<count;i++){
  const boss=wave%5===0&&i===0
  const kind=boss||wave>=3&&i===count-1?'golem':roster[i]
  const m=createCreature(kind,random()*TAU)
  if(boss)crown(m)
  let [x,z]=opening[i]||[0,0]
  if(wave>1)for(let attempt=0;attempt<90;attempt++){
   const angle=i*TAU/count+wave*1.43+random()*.65+attempt*.2
   const r=10+random()*7
   x=clamp(Math.round(pos.x+Math.cos(angle)*r),-20,20)
   z=clamp(Math.round(pos.z+Math.sin(angle)*r),-20,20)
   if(routes[indexAt(x,z)]>8&&!mobs.some(other=>other!==m&&Math.hypot(other.o.position.x-x,other.o.position.z-z)<2.5))break
  }
  placeCreature(m,x,z)
  if(wave>1)pulse(m.o.position,bestiary[kind].color,2,.73)
 }
}
function resetSurvival(){
 nextRoute=0;embersInFlight.length=0
 if(!enemyShadows){
  enemyShadows=batch(cylinder,32)
  enemyShadows.material.dispose();enemyShadows.material=shadowMat
 }
}
function wound(from){
 if(immune>0||!hp)return
 if(run.blocks>0){
  run.blocks--;immune=1.1
  pulse(pos,0x6edfff,2.6,.65);return
 }
 if(mode)hp--
 immune=1.4;cue('hurt')
 const impulse=pos.clone().sub(from).setY(0).normalize().multiplyScalar(13)
 velocity.add(impulse);velocity.y=5.6
 pulse(pos,0xff4931,1.6,.42,.155)
 if(!hp)loseRun()
}
function launchEmber(origin,target){
 const dir=target.clone().sub(origin)
 if(dir.lengthSq()<.001)return
 embersInFlight.push({p:origin.clone(),v:dir.normalize().multiplyScalar(10.6),life:4.7})
}
function tickEmbers(dt){
 for(let i=embersInFlight.length-1;i>=0;i--){
  const e=embersInFlight[i],p=e.p
  p.addScaledVector(e.v,dt);e.life-=dt
  const block=at(p.x,p.y,p.z)
  if(block){
   if(block.type==='ice'){
    breakTile(block);steam(p.x,p.y,p.z);collapse()
   }else ignite(block)
  }else if(inWater(p))steam(p.x,0,p.z)
  else if(e.reflected){
   const target=mobs.find(m=>m.hp>0&&m.o.position.distanceToSquared(p)<1.24)
   if(target)hit(target,2)
   else if(e.life>0)continue
  }
  else if(p.distanceToSquared(wizardCenter)<.59)wound(p)
  else if(e.life>0)continue
  if(e.life>0)pulse(p,0xff7c39,.8,.31)
  embersInFlight.splice(i,1)
 }
}
const windup={imp:.94,slime:.41,bat:.69,golem:1.22}
const wizardCenter=new THREE.Vector3()
function startStrike(m){
 m.lock.copy(wizardCenter)
 m.charge=windup[m.kind];cue('danger',m.o.position)
}
function endStrike(m){
 const p=m.o.position
 if(m.kind==='imp'){
  launchEmber(p,m.lock)
  m.timer=2.3
 }else if(m.kind==='golem'){
  const r=m.boss?5.1:3.7
  const impact=p.clone().setY(m.base+.1)
  pulse(impact,0xffac67,r,.71,.39)
  if(impact.distanceTo(wizardCenter)<r)wound(p)
  cue('impact',impact);breakArea(impact,r*.72)
  if(m.boss)for(let j=-2;j<=2;j++){
   const dir=m.lock.clone().sub(p).applyAxisAngle(new V(0,1,0),j*.28)
   launchEmber(p,dir.add(p))
  }
  m.timer=m.boss?1.55:2.35
 }else{
  const air=m.kind==='bat'
  m.dash=air?.55:.31
  m.timer=air?2.7:1.42
  m.v.copy(m.lock).sub(p)
  if(!air)m.v.y=0
  m.v.normalize().multiplyScalar(air?15:8)
 }
}
function moveGround(m,dir,dt){
 const p=m.o.position
 for(const axis of ['x','z']){
  const n=clamp(p[axis]+dir[axis]*dt,-21.45,21.45)
  const x=axis==='x'?n:p.x,z=axis==='z'?n:p.z
  const h=groundAt(x,z)
  if(h===9||h-m.base>1.01)continue
  p[axis]=n
 }
 const floor=groundAt(p.x,p.z)
 if(floor===9){
  // A wall materialized on top of the monster. Let it thaw in place,
  // then cut a way out instead of teleporting it to the parapet.
  const obstruction=at(p.x,m.base+1,p.z)||at(p.x,m.base,p.z)
  if(obstruction){breakTile(obstruction);collapse();m.stun=.42}
 }else m.base=Math.max(floor,m.base-dt*7)
 const bounce=m.kind==='slime'?.56:m.kind==='imp'?.10:.045
 p.y=m.base+bestiary[m.kind].center*m.o.scale.y+Math.sin(m.hop*Math.PI)*bounce
}
function groundAI(m,dist,dt){
 const p=m.o.position,imp=m.kind==='imp',big=m.kind==='golem'
 const reach=imp?24:big?(m.boss?4.6:3.3):2.35
 if(m.dash>0){moveGround(m,m.v,dt);return}
 if(dist<reach&&m.timer<=0&&canSee(p,wizardCenter)){
  startStrike(m);return
 }
 const goal=groundTarget(p)
 if(!goal&&m.timer<=0){
  const dir=wizardCenter.clone().sub(p).setY(0).normalize()
  const block=traceVoxels(p,dir,1.9)?.tile
  if(block&&block.y>=0){breakTile(block);collapse();m.timer=.65;nextRoute=0}
 }
 const speed=bestiary[m.kind].speed*Math.min(1.55,1+.045*wave)
 const dir=(goal||pos).clone().sub(p).setY(0).normalize()
 if(imp&&dist<13&&canSee(p,wizardCenter))dir.multiplyScalar(dist<6?-.75:0)
 if(!big&&!imp&&dist<1.3)dir.multiplyScalar(0)
 for(const other of mobs)if(m!==other&&other.kind!=='bat'){
  const away=p.clone().sub(other.o.position).setY(0),d=away.length()
  if(d<1.35)dir.addScaledVector(away.normalize(),(1.35-d)*.85)
 }
 m.hop=(m.hop+dt*(big?1.2:1.76))%1
 dir.clampLength(0,1).multiplyScalar(speed*(inWater(p)?.63:1)*(m.kind==='slime'?1.45*Math.sin(m.hop*Math.PI):1))
 moveGround(m,dir,dt)
}
function flyAI(m,dist,dt){
 const p=m.o.position
 const dir=m.v.clone()
 if(m.dash<=0){
  if(dist<7&&m.timer<=0&&canSee(p,wizardCenter)){startStrike(m);return}
  const angle=materialTime*1.3+m.phase
  dir.copy(pos).sub(p)
  dir.x+=Math.sin(angle)*2.5;dir.z+=Math.cos(angle)*2.5
  dir.y+=3.25+Math.sin(angle*1.5)*.43
  dir.normalize().multiplyScalar(bestiary.bat.speed+.12*Math.min(wave,10))
 }
 const next=p.clone().addScaledVector(dir,dt)
 next.x=clamp(next.x,-21.5,21.5);next.z=clamp(next.z,-21.5,21.5)
 if(at(next.x,next.y-.32,next.z)||next.y<bed+.32){
  if(m.dash>0){m.dash=0;m.stun=.29}
  else p.y+=dt*4
 }else p.copy(next)
}
function tickSurvival(dt){
 if(!mode&&!mobs.length&&!embersInFlight.length)return
 wizardCenter.copy(pos).y+=.8
 if((nextRoute-=dt)<=0&&started)planRoutes()
 tickEmbers(dt)
 for(let i=mobs.length-1;i>=0;i--){
  const m=mobs[i],p=m.o.position
  if(!m.hp){mobs.splice(i,1);continue}
  m.cool-=dt;m.windCool-=dt;m.flash-=dt;m.stun-=dt
  const chilled=m.chill>0
  if(chilled)m.chill=Math.max(0,m.chill-dt)
  if(m===held)continue
  if(m.air){moveFlyingCreature(m,dt);continue}
  if(m.push){
   if(m.kind==='bat'){
    const next=p.clone().addScaledVector(m.push,dt)
    if(!at(next.x,next.y,next.z)&&next.y>bed+.4&&Math.max(Math.abs(next.x),Math.abs(next.z))<21.6)p.copy(next)
   }else moveGround(m,m.push,dt)
   m.push.multiplyScalar(Math.exp(-6*dt))
   if(m.push.lengthSq()<.2)m.push=null
  }
  if(chilled||!started||m.stun>0)continue
  if(m.charge>0){
   m.charge=Math.max(0,m.charge-dt)
   if(!m.charge)endStrike(m)
   continue
  }
  const dist=p.distanceTo(wizardCenter)
  m.timer-=dt
  if(m.dash<=0)m.o.lookAt(pos.x,p.y,pos.z)
  if(m.kind==='bat')flyAI(m,dist,dt)
  else groundAI(m,dist,dt)
  if(m.dash>0){
   m.dash=Math.max(0,m.dash-dt)
   if(dist<1.23&&canSee(p,wizardCenter)){wound(p);m.dash=0}
  }
 }
 if(mode&&hp>0&&!mobs.length&&(delay+=dt)>1.25)grantReward()
}

function drawCombat(){
 const shadows=enemyShadows
 shadows.count=0
 for(const m of mobs){
  if(!m.hp)continue
  pose(m)
  const p=m.o.position,foot=floorY(p.x,p.z,p.y+.03)+.026
  const size=bestiary[m.kind].radius*2*m.o.scale.x
  instance(shadows,0xffffff,p.x,foot,p.z,size,.014,size*.74)
  if(m.chill>0)ring(p.x,p.y,p.z,size*.53,0x54f5ff,1.3,.42,materialTime*2)
  if(m.charge>0){
   const t=1-m.charge/windup[m.kind],r=m.kind==='golem'?(m.boss?5.1:3.7):1
   const color=0xff4823
   if(m.kind==='golem'){
    ring(p.x,foot+.01,p.z,r,color,2)
    ring(p.x,foot+.03,p.z,t*r,color,1.4)
   }else{
    for(let j=1;j<=12;j++){
     const u=p.clone().lerp(m.lock,j/12)
     const s=j<12*t?.117:.057
     instance(spellsparks,0xff712d,u.x,u.y,u.z,s,s,s)
    }
    ring(m.lock.x,m.lock.y-.62,m.lock.z,r*(1-t)+.2,color)
   }
   bloom(p.x,p.y+.5,p.z,1.2+t*2,color,1+t)
  }
  if(m.boss)bloom(p.x,p.y+.3,p.z,2.7,0x52fbff,.95)
 }
 if(shadows.count)shadows.instanceMatrix.needsUpdate=true
 if(run.blocks>0){
  ring(pos.x,pos.y+1,pos.z,1.18,0x6ddfff,.89,.4,materialTime)
  if(run.blocks>1)ring(pos.x,pos.y+1,pos.z,1.18,0xebafff,.8,-.4,materialTime)
 }
 for(const e of embersInFlight){
  const {p,v}=e
  for(let i=0;i<7;i++){
   const s=.45-i*.065
   instance(spellsparks,i?0xff3608:0xffdfa1,p.x-v.x*.019*i,p.y-v.y*.019*i,p.z-v.z*.019*i,s,s,s)
  }
  bloom(p.x,p.y,p.z,2.75,0xff4f18,2)
 }
}
function showThreats(){
 if(!mode||!hp)return
 pen.save();pen.shadowBlur=0
 const w=ink.width,h=ink.height
 for(const m of mobs){
  if(!m.hp)continue
  const p=m.o.position.clone()
  p.y+=bestiary[m.kind].center*m.o.scale.y+.47
  const v=p.clone().project(camera)
  const x=(v.x+1)*w*.5,y=(1-v.y)*h*.5
  const visible=v.z<1&&v.z>0&&x>0&&x<w&&y>0&&y<h
  if(visible){
   if(m.hp===m.maxHp&&!m.charge&&!m.boss)continue
   if(!canSee(camera.position,p))continue
   const bar=m.boss?91:34
   pen.fillStyle='#251831';pen.fillRect(x-bar/2-1,y-1,bar+2,5)
   pen.fillStyle=m.charge?'#ff8657':m.chill>0?'#63ebff':'#ff536d'
   pen.fillRect(x-bar/2,y,bar*m.hp/m.maxHp,3)
  }else if(started){
   const d=p.sub(pos).applyAxisAngle(new V(0,1,0),-yaw)
   const a=Math.atan2(d.z,d.x)
   pen.save()
   pen.translate(w*.5+Math.cos(a)*w*.395,h*.5+Math.sin(a)*h*.31)
   pen.rotate(a)
   pen.fillStyle=m.charge?'#ff5438':'#ffdc96'
   pen.strokeStyle='#311633';pen.lineWidth=2
   pen.beginPath();pen.moveTo(6,0);pen.lineTo(-4,-5);pen.lineTo(-2,0);pen.lineTo(-4,5);pen.closePath()
   pen.stroke();pen.fill();pen.restore()
  }
 }
 pen.restore()
}
function saveCreature(m){
 return {...packBody(m),air:m.air&&{v:m.air.v.toArray(),thrown:m.air.thrown},kind:m.kind,boss:m.boss,hp:m.hp,maxHp:m.maxHp,phase:m.phase,
  cool:m.cool,windCool:m.windCool,chill:m.chill,stun:m.stun,timer:m.timer,charge:m.charge,dash:m.dash,base:m.base,hop:m.hop,lock:m.lock.toArray(),push:m.push?.toArray()}
}
function restoreCreature(data){
 const m=unpackBody(createCreature(data.kind||'slime',data.phase),data)
 if(data.boss)crown(m)
 for(const k of ['hp','maxHp','cool','windCool','chill','stun','timer','charge','dash','base','hop'])m[k]=data[k]??m[k]
 if(data.lock)m.lock.fromArray(data.lock)
 if(data.push)m.push=new V().fromArray(data.push)
 if(data.air)carry(m,new V().fromArray(data.air.v),data.air.thrown)
 if(held===m)m.clearance=bestiary[m.kind].center*m.o.scale.y
 pose(m)
}
