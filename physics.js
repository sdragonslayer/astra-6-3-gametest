function overlaps(b,x,y,w,h){
 return b.x+b.w>x&&b.x-b.w<x+w&&b.y>y&&b.y-b.h<y+h
}
function move(b,dt){
 const hero=b===player||(duel&&b===rival)
 if(hero){
  let dir=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
  if(duel)dir=b===player?Number(keys.has('KeyD'))-Number(keys.has('KeyA')):Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'))
  if(dir)b.face=dir
  b.vx+=(dir*101-b.vx)*dt*(b.ground?(tile(b.x,b.y+1)?.type==='ice'?3:23):6)
 }else b.vx*=b.ground?.91:.995
 b.vx=Math.max(-350,Math.min(350,b.vx))
 b.vy=Math.max(-320,Math.min(270,b.vy+395*dt))
 for(let s of winds){
  let dx=s.x-b.x,dy=s.y-b.y+b.h/2
  if(dist(dx,dy)<s.radius){
   const spin=hero?10:32
   b.vx+=(dx*42+dy*spin-b.vx*5)*dt
   b.vy+=(dy*42-dx*spin-680-b.vy*5)*dt
   if(!hero)b.thrown=true
  }
 }
 b.ground=false
 for(let axis of ['x','y']){
  let v=axis==='x'?'vx':'vy'
  b[axis]+=b[v]*dt
  function resolve(x,y,w,h){
   if(!overlaps(b,x,y,w,h))return
   // A rising crate can enter a rider's feet before the rider moves.
   // Resolve that contact vertically instead of ejecting them sideways.
   if(axis==='x'&&b.y-y<=3&&b.y-y<=Math.min(b.x+b.w-x,x+w-b.x)){
    b.y=y;b.vy=Math.min(0,b.vy);return
   }
   if(axis==='x')b.x=b.vx>0?x-b.w:x+w+b.w
   else if(b.vy>=0){
    b.y=y;b.ground=true;b.jumps=2
   }else b.y=y+h+b.h
   b[v]=0
  }
  resolve(-100,floor,worldWidth+200,500)
  for(let x=Math.max(0,Math.floor((b.x-b.w)/8));x<=Math.min(columns-1,Math.floor((b.x+b.w)/8));x++)
   for(let y=Math.floor((b.y-b.h)/8);y<=Math.floor(b.y/8);y++)
    if(blocks.has(key(x,y)))resolve(x*8,y*8,8,8)
  for(let other of props)if(other!==b)resolve(other.x-other.w,other.y-other.h,other.w*2,other.h)
  b.x=Math.max(b.w,Math.min(worldWidth-b.w,b.x))
  if(b.y<b.h-offset){b.y=b.h-offset;b.vy=Math.max(0,b.vy)}
 }
}
function impact(x,y){
 return tile(x,y)||y>=floor||props.some(b=>overlaps(b,x-1,y-1,2,2))||
  enemies.some(m=>m.hp>0&&overlaps(m,x-2,y-2,4,4))
}
