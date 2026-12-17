let duel=false,rival,winner
function setupDuel(){
 props=props.filter(b=>b.x<150||b.x>330)
 player.x=185
 rival={...player,x:293,face:-1}
 for(const p of [player,rival])Object.assign(p,{energy:100,cool:0,guard:0})
 winner=''
}
function duelSpell(code){
 const k=['KeyQ','KeyE','KeyF','KeyJ','KeyK','KeyL'].indexOf(code)
 if(k<0||winner)return
 const [p,t]=k<3?[player,rival]:[rival,player]
 const i=k%3,cost=[16,24,30][i]
 if(p.energy<cost||p.cool>0)return
 p.cool=.45;p.energy-=cost
 const dx=t.x-p.x,dy=t.y-p.y,d=Math.max(1,dist(dx,dy))
 p.face=Math.sign(dx)||p.face
 sound(490,100+i*220,.25)
 if(i===0)shots.push({owner:p,x:p.x,y:p.y-10,vx:dx/d*235,vy:dy/d*235,life:2})
 if(i===1)ice(p.x+p.face*30,p.y,.72)
 if(i===2)vortex(t.x,t.y-25,.67)
}
function duelStep(dt){
 if(winner)return
 winds=winds.filter(s=>(s.life-=dt)>0)
 for(const b of props)move(b,dt)
 for(const p of [player,rival]){
  p.cool-=dt;p.guard-=dt;p.energy=Math.min(100,p.energy+dt*14)
  move(p,dt)
  p.x=Math.max(6,Math.min(W-6,p.x))
 }
 shots=shots.filter(s=>{
  s.x+=s.vx*dt;s.y+=s.vy*dt
  const target=s.owner===player?rival:player
  if(impact(s.x,s.y)||overlaps(target,s.x-3,s.y-3,6,6)){
   explode(s.x,s.y,.75)
   if(dist(target.x-s.x,target.y-9-s.y)<21&&target.guard<=0&&!winner){
    target.guard=.55;target.vx=Math.sign(s.vx)*170;target.vy=-130
    if(--target.hp===0)winner=s.owner===player?'Violet':'Ember'
   }
   return false
  }
  return (s.life-=dt)>0
 })
}
let embers=[],regen=12
let combat=true, enemies=[], wave, waiting, active, aim, dead, immune
function spawnWave(){
 wave++
 regen=Math.min(28,12+2*(wave-1))
 player.hp=Math.min(5,player.hp+1)
 for(let i=0;i<Math.min(8,wave+2);i++){
  const bat=i%3===2
  const x=Math.round(camera)+[92,372,240,330,140,177,55,422][i]
  let y=bat?80:48-i*3
  while(y>12-offset&&[...blocks.values()].some(b=>overlaps({x,y,w:7,h:11},b.x,b.y,8,8)))y-=8
  const hp=bat?1:Math.min(3,2+Math.floor(wave/4))
  enemies.push({x,y,bat,imp:i===3||i===6,hp,max:hp,w:7,h:11,vx:0,vy:0,delay:i*.35+.45,flash:0,frozen:0})
  burst(x,y,'#baff87',12)
 }
}
function hurt(m){
 if(m.hp<=0)return
 sound(165,65,.15);m.flash=.16
 burst(m.x,m.y-6,m.bat?'#ff86ac':'#adff69',12)
 if(--m.hp===0)mana=Math.min(100,mana+6)
}
function damagePlayer(dx){
 if(immune||dead)return
 player.hp--;immune=1.5;shake=4
 player.vy=-119;player.vx=Math.sign(dx||1)*140
 burst(player.x,player.y-9,'#ff6279',20)
 if(!player.hp){shake=0;dead=2;stroke=null;keys.clear()}
}
function fight(dt){
 if(!combat)return
 immune=Math.max(0,immune-dt)
 embers=embers.filter(e=>{
  e.x+=e.vx*dt;e.y+=e.vy*dt
  if(overlaps(player,e.x-3,e.y-3,6,6)){damagePlayer(e.vx);return false}
  if(tile(e.x,e.y)||e.y>=floor)return false
  for(const b of props)if(overlaps(b,e.x-2,e.y-2,4,4)){
   if(!b.rock)b.burn=2
   return false
  }
  return (e.life-=dt)>0
 })
 if(dead)return
 if(!enemies.length){
  waiting-=dt
  if(waiting<=0)spawnWave()
 }
 for(const m of enemies){
  m.flash-=dt
  m.frozen-=dt
  if(m.hp<=0)continue
  if(m.frozen>0&&!winds.some(s=>dist(s.x-m.x,s.y-m.y)<s.radius))continue
  let dx=player.x-m.x,dy=player.y-6-m.y
  if(active)m.delay-=dt
  if(m.bat){
   const speed=Math.min(58,30+wave*3)
   const scale=active&&m.delay<=0?speed/Math.max(1,dist(dx,dy)):0
   m.vx+=(dx*scale-m.vx)*dt*4
   m.vy+=(dy*scale+Math.sin(time*6)*13-m.vy)*dt*4
   m.x+=m.vx*dt;m.y+=m.vy*dt
  }else{
   if(m.ground){
    m.vx=0
    if(m.delay<=0&&!winds.some(s=>dist(m.x-s.x,m.y-s.y)<s.radius)){
     if(m.imp){
      const speed=117/Math.max(1,dist(dx,dy))
      embers.push({x:m.x,y:m.y-7,vx:dx*speed,vy:dy*speed,life:3})
     }
     m.vx=Math.sign(dx)*Math.min(75,Math.abs(dx)*1.35)
     m.vy=dy < -25||Math.abs(dx)>60?-201:-104
     m.delay=1.2+Math.random()*.5
    }
   }
   move(m,dt)
  }
  for(const s of winds){
   if(dist(s.x-m.x,s.y-m.y)<s.radius){
    if(m.bat){
     m.vx+=(s.x-m.x+s.y-m.y)*dt*25
     m.vy+=(s.y-m.y-s.x+m.x)*dt*25
    }
    if(m.flash<=0)hurt(m)
   }
  }
  if(m.hp&&m.frozen<=0&&active&&!immune&&overlaps(player,m.x-7,m.y-11,14,11)){
   damagePlayer(dx)
   if(dead)return
  }
 }
 enemies=enemies.filter(m=>m.hp>0)
 if(!enemies.length&&waiting<=0)waiting=2.5
}

