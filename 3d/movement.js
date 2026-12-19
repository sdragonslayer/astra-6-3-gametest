'use strict'

const motion={
 buffer:0,grace:0,jumping:false,onGround:false,
 step:0,landing:0,stride:0,air:0
}
const look={active:false,nudgeX:0,nudgeY:0,yawRate:0,pitchRate:0,dwell:0,height:0,zoom:10,reach:10}
const ease=(rate,dt)=>1-Math.exp(-rate*dt)

function stopLooking(){
 look.nudgeX=look.nudgeY=0
 look.active=false;look.yawRate=look.pitchRate=look.dwell=0
}
function resetMovement(){
 stopLooking()
 motion.buffer=motion.grace=motion.step=motion.landing=motion.air=motion.stride=0
 motion.jumping=motion.onGround=false
 look.height=pos.y;look.reach=look.zoom=zoom
}
function trackCursor(e){
 if(!preferences.follow||e.pointerType==='touch'||e.buttons||paused()||!hp)return stopLooking()
 // The spell tray and top controls must be safe places to park the mouse.
 const tray=$(building?'#kit':'#spells').getBoundingClientRect()
 if(e.clientY>=tray.top-5&&e.clientX>=tray.left-8&&e.clientX<=tray.right+8)return stopLooking()
 // Follow a sweep partway across the canvas without drifting once it
 // stops. Returning to center prepares another sweep in either direction.
 function sweep(value,delta){
  return Math.sign(value)*Math.min(Math.max(Math.sign(value)*delta,0),Math.max(0,Math.abs(value)-.14))
 }
 look.nudgeX+=.23*sweep(2*mouse.x/innerWidth-1,2*(e.movementX||0)/innerWidth)
 look.nudgeY+=.15*sweep(2*mouse.y/innerHeight-1,2*(e.movementY||0)/innerHeight)
 look.active=true
}
function moveView(dt){
 if(!look.active||stroke||orbit||!preferences.follow)return stopLooking()
 const x=mouse.x/innerWidth*2-1,y=mouse.y/innerHeight*2-1
 const ramp=(n,start,end)=>Math.pow(clamp((n-start)/(end-start),0,1),1.65)
 // A small dwell filters out quick trips from the arena to the spell bar.
 const h=Math.sign(x)*ramp(Math.abs(x),.43,.985)
 const v=y>0?ramp(y,.29,.645):-ramp(-y,.43,.935)
 const response=ease(21,dt)
 yaw-=look.nudgeX*response
 pitch=clamp(pitch+look.nudgeY*response,.05,1.3)
 look.nudgeX*=1-response;look.nudgeY*=1-response
 if(!h&&!v){
  look.yawRate=look.pitchRate=look.dwell=0
  if(Math.abs(look.nudgeX)+Math.abs(look.nudgeY)<.0001)stopLooking()
  return
 }
 look.dwell+=dt
 const weight=clamp((look.dwell-.045)/.095,0,1)
 look.yawRate+=(h*2.8*weight-look.yawRate)*ease(15,dt)
 look.pitchRate+=(v*1.5*weight-look.pitchRate)*ease(15,dt)
 yaw-=look.yawRate*dt
 pitch=clamp(pitch+look.pitchRate*dt,.05,1.3)
}
function updateView(dt){
 moveView(dt)
 // Brief vertical lag softens jump arcs, stair risers and landing impacts.
 // Horizontal tracking stays exact, including after a blink.
 look.height+=(pos.y-look.height)*ease(flying?14:9.5,dt)
 look.height=clamp(look.height,pos.y-1.1,pos.y+1.1)
 look.zoom+=(zoom-look.zoom)*ease(14,dt)
 look.reach+=(look.zoom-look.reach)*ease(8,dt)
}
function follow(){
 const distance=look.zoom
 const focus=new V(pos.x,look.height+1.3+Math.min(2.45,distance*.245)*Math.cos(pitch),pos.z)
 const dir=new V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
 // Pull in before a wall. Ease back out as soon as the path opens up.
 const wall=traceVoxels(focus,dir,distance+.25)
 if(wall)look.reach=Math.min(look.reach,Math.max(.4,wall.distance-.27))
 const length=Math.min(distance,look.reach)
 hero.visible=length>1.35
 camera.position.copy(focus).addScaledVector(dir,length)
 if(shock>0&&preferences.shake){
  camera.position.x+=shock*Math.sin(clock*112)
  camera.position.y+=shock*Math.sin(clock*177)
 }
 camera.lookAt(focus)
 camera.updateMatrixWorld();sky.position.copy(camera.position)
}

function toggleFlight(){
 if(!hp||paused())return
 started=true;flying=!flying
 motion.buffer=motion.grace=0;motion.jumping=motion.onGround=false
 jumps=1;velocity.y=flying?4:0
}
function jump(){
 if(motion.buffer<=0||!jumps)return
 const double=jumps===1
 if(double)pulse(pos,0x94edff,1.18,.28)
 velocity.y=double?9.5:10
 jumps--;motion.jumping=true;motion.onGround=false
 motion.grace=motion.buffer=motion.landing=0
}
function walk(dt){
 const dir=new V(+keys.has('KeyD')-keys.has('KeyA'),0,+keys.has('KeyS')-keys.has('KeyW'))
 dir.normalize().applyAxisAngle(new V(0,1,0),yaw)
 motion.step*=Math.exp(-dt*17)
 motion.landing*=Math.exp(-dt*14)
 if(flying){
  const rise=Number(keys.has('Space'))-Number(keys.has('ShiftLeft')||keys.has('ShiftRight'))
  velocity.y+=(rise*10-velocity.y)*ease(14,dt)
 }else{
  if(velocity.y>0)motion.onGround=false
  if(motion.onGround)motion.grace=.115
  else{
   motion.grace=Math.max(0,motion.grace-dt)
   if(!motion.grace&&jumps===2)jumps=1
  }
  jump()
  motion.buffer=Math.max(0,motion.buffer-dt)
  const gravity=velocity.y<0?29:motion.jumping&&!keys.has('Space')?45:23.5
  velocity.y=Math.max(-28,velocity.y-gravity*dt)
 }
 const wet=!flying&&inWater(pos)
 const sliding=!flying&&at(pos.x,pos.y-.1,pos.z)?.type==='ice'
 const speed=flying?12:wet?4.5:sliding?9:7.6
 const moving=dir.lengthSq()>0
 const reversing=dir.x*velocity.x+dir.z*velocity.z<0
 const rate=flying?12:sliding?2.7:!motion.onGround?(moving?9:5.8):reversing?22:moving?16:20
 for(const axis of ['x','z']){
  velocity[axis]+=(dir[axis]*speed-velocity[axis])*ease(rate,dt)
  if(!moving&&Math.abs(velocity[axis])<.012)velocity[axis]=0
  const old=pos[axis]
  pos[axis]=clamp(pos[axis]+velocity[axis]*dt,-21.8,21.8)
  if(blocked(pos.x,pos.y,pos.z)){
   // Only stairs and rubble can be climbed without jumping.
   const step=at(pos.x+(axis==='x'?.29*Math.sign(velocity.x):0),pos.y+.01,pos.z+(axis==='z'?.29*Math.sign(velocity.z):0))
   const top=step?.y+1
   if(!flying&&(step?.type==='rubble'||step?.type==='stairs')&&velocity.y<=0&&velocity.y>=-1&&top-pos.y<=1.001&&!blocked(pos.x,top,pos.z)){
    motion.step=Math.max(-.85,motion.step+pos.y-top)
    pos.y=top;velocity.y=0;jumps=2
   }else{pos[axis]=old;velocity[axis]=0}
  }
 }
 const y=pos.y+velocity.y*dt
 motion.onGround=false
 if(y<=bed||blocked(pos.x,y,pos.z)){
  if(velocity.y<=0){
   pos.y=Math.max(bed,Math.round(pos.y))
   if(!flying){
    if(velocity.y< -4)motion.landing=Math.min(.16,-velocity.y*.011)
    motion.onGround=true;motion.jumping=false;jumps=2
   }
  }
  velocity.y=0
  if(motion.onGround)jump()
 }else pos.y=Math.min(y,32)
 motion.air+=((!motion.onGround&&!flying?1:0)-motion.air)*ease(14,dt)
 motion.stride+=Math.hypot(velocity.x,velocity.z)*dt*1.93
 shade.position.set(pos.x,floorY(pos.x,pos.z,pos.y+.15)+.02,pos.z)
 animateWizard(dt,dir)
}
