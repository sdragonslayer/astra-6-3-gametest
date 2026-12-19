'use strict'

// Sample the same swept path for the aim preview and the simulation. Terrain
// is a voxel walk. Creatures are spheres. Moving towers are tested in their
// own rotated frame, skipping the fine test when the ray misses the sphere.
function findImpact(start,dir,range){
 let hit=traceVoxels(start,dir,range)
 let limit=hit?hit.distance:range
 const ray=new T.Ray(start,dir)
 for(const mob of mobs){
  if(!mob.hp)continue
  const center=mob.o.position,r=bestiary[mob.kind].radius*mob.o.scale.y
  const point=ray.intersectSphere(new T.Sphere(center,r),new V())
  if(!point)continue
  const d=point.distanceTo(start)
  if(d>limit)continue
  limit=d
  hit={point,normal:point.clone().sub(center).normalize(),mob,distance:d}
 }
 for(const b of chunks){
  const {o}=b
  const radius=o.boundingSphere.radius
  if(o.position.distanceTo(start)>limit+radius||ray.distanceSqToPoint(o.position)>radius*radius)continue
  const inverse=o.quaternion.clone().invert()
  const local=new T.Ray(start.clone().sub(o.position).applyQuaternion(inverse),dir.clone().applyQuaternion(inverse))
  const box=new T.Box3(),q=new V()
  for(const [x,y,z] of b.blocks){
   box.min.set(x-.5,y-.5,z-.5);box.max.set(x+.5,y+.5,z+.5)
   if(!local.intersectBox(box,q))continue
   const d=q.distanceTo(local.origin)
   if(d>limit)continue
   const n=q.clone().sub(new V(x,y,z)),normal=new V()
   const axis=Math.abs(n.x)>.499?'x':Math.abs(n.y)>.499?'y':'z'
   normal[axis]=Math.sign(n[axis])
   hit={point:ray.at(d,new V()),normal:normal.applyQuaternion(o.quaternion),chunk:b,distance:d}
   limit=d
  }
 }
 return hit
}
function shotOrigin(i,p){
 return i===4?p.clone().add(new V(0,21,0)):pos.clone().add(new V(0,1.5,0))
}
function shotStep(a,dt){
 const origin=a.o.position,dir=a.p.clone().sub(origin),range=dir.length()
 const step=Math.min(range,a.speed*dt)
 const hit=range>1e-5?findImpact(origin,dir.normalize(),step):null
 if(hit)origin.copy(hit.point)
 else origin.addScaledVector(dir,step)
 a.o.rotation.x+=dt*6
 if(!hit&&range>step+.001){
  if(random()<.65)fragments(origin,0xffb538)
  return
 }
 if(hit?.chunk){
  const chunk=hit.chunk
  if(held===chunk)dropHeld()
  chunk.v.addScaledVector(dir,a.speed===26?24:16)
  chunk.thrown=true;chunk.spin=(random()>.5?1:-1)*3
 }
 burst(origin,a.r,a.speed===26?'meteor':'fire')
 a.done=true;clear(a.o)
}
function iceCells(p,power){
 const x=Math.round(p.x),z=Math.round(p.z)
 const axis=Math.abs(Math.cos(yaw))>.7?'x':'z'
 const result=[]
 for(let j=-2;j<=2;j++){
  const a=clamp(x+(axis==='x'?j:0),-22,22),b=clamp(z+(axis==='z'?j:0),-22,22)
  const bottom=floorY(a,b,p.y+1)
  for(let k=bottom;k<Math.min(19,bottom+Math.round(4*power)-Math.floor(Math.abs(j)/2));k++){
   if(!overlapsWizard(a,k,b)&&!at(a,k,b))result.push([a,k,b])
  }
 }
 return result
}
let aimPreview
function initPreview(){
 aimPreview=batch(cube,200)
 aimPreview.material.dispose()
 aimPreview.material=new T.MeshBasicMaterial({transparent:true,opacity:.21,depthWrite:false})
}
function castPreview(i,x,y,p,price){
 aimPreview.count=0
 marker.visible=!held&&!orbit&&hp>0&&inspecting===null
 const target=aim(x,y)
 if(!marker.visible)return
 const color=mana<price?0xff3b4d:colors[i]
 const scale=p*(rune===i?1.55:1)
 marker.position.copy(target)
 const normal=aimNormal.clone()
 if(i===0||i===4){
  const start=shotOrigin(i,target),dir=target.clone().sub(start),range=dir.length()
  if(range>.01){
   const impact=findImpact(start,dir.normalize(),range)
   if(impact){
    marker.position.copy(impact.point)
    normal.copy(impact.normal)
   }
   const count=Math.min(25,Math.floor(start.distanceTo(marker.position)*1.3))
   for(let j=1;j<count;j++){
    const u=(j+(clock*1.3)%1)/count
    const q=start.clone().lerp(marker.position,u)
    const k=(j%4===0?.094:.051)*(1+u*.3)
    instance(spellsparks,color,q.x,q.y,q.z,k,k,k)
   }
  }
 }else if(i===1&&!inWater(target)){
  for(const [a,b,c] of iceCells(target,scale))instance(aimPreview,color,a,b+.5,c,.965,.965,.965)
  if(aimPreview.count)aimPreview.instanceMatrix.needsUpdate=aimPreview.instanceColor.needsUpdate=true
  marker.visible=false
 }else if(i===6){
  marker.position.copy(pos);normal.set(0,1,0)
 }else if(i===5){
  const dir=new V(-Math.sin(yaw),0,-Math.cos(yaw))
  for(let j=0;j<10;j++){
   const q=target.clone().addScaledVector(dir,j*.83)
   if(Math.max(Math.abs(q.x),Math.abs(q.z))>21)break
   const y=floorY(q.x,q.z)+.13
   instance(spellsparks,color,q.x,y,q.z,.087,.078,.38,yaw)
  }
 }
 marker.position.addScaledVector(normal,.058)
 marker.quaternion.setFromUnitVectors(new V(0,0,1),normal)
 marker.scale.setScalar(i===6?spellbook[i].radius*Math.sqrt(scale):spellbook[i].radius*scale)
 marker.material.color.setHex(color)
}
function drawCursor(i,x,y,price){
 if(orbit||inspecting!==null||!hp)return
 const s=spellbook[i]
 const tint=mana<price?'#ff657e':s.tint
 pen.save()
 pen.shadowColor='#130e2a';pen.shadowBlur=4;pen.lineCap='round'
 if(stroke&&stroke.length>1){
  pen.beginPath();for(const v of stroke)pen.lineTo(v.x,v.y)
  pen.strokeStyle=tint;pen.lineWidth=5;pen.stroke()
  pen.strokeStyle='#fffbe9';pen.lineWidth=1.6;pen.stroke()
  const tip=stroke.at(-1)
  pen.fillStyle='#fffcee';pen.beginPath();pen.arc(tip.x,tip.y,4,0,TAU);pen.fill()
  if(i===6||i===2){
   pen.setLineDash([3,5]);pen.strokeStyle=tint
   pen.beginPath();pen.moveTo(tip.x,tip.y);pen.lineTo(stroke[0].x,stroke[0].y);pen.stroke()
   pen.setLineDash([])
  }
 }
 pen.translate(x,y)
 pen.lineWidth=1.5;pen.strokeStyle='#fff7db'
 pen.beginPath();pen.arc(0,0,6,0,TAU);pen.stroke()
 pen.strokeStyle=tint;pen.lineWidth=2;pen.beginPath()
 for(let i=0;i<4;i++){
  pen.rotate(Math.PI/2)
  pen.moveTo(0,8);pen.lineTo(0,11)
 }
 pen.stroke()
 pen.fillStyle=tint;pen.beginPath();pen.arc(0,0,1.5,0,TAU);pen.fill()
 pen.restore()
}
