const $=s=>document.querySelector(s), canvas=$('#world'), W=480, floor=208
const bg=document.createElement('canvas')
let c=canvas.getContext('2d'), H,offset,seed,time=0
const random=()=> (seed=seed*16807%2147483647)/2147483647
function box(x,y,w,h,color){
 c.fillStyle=color;c.fillRect(Math.round(x),Math.round(y),w,h)
}
function disk(x,y,r,col){
 for(let i=-r;i<=r;i++){
  const a=Math.round(Math.sqrt(r*r-i*i))
  box(x-a,y+i,a*2+1,1,col)
 }
}
function glow(x,y,r,color){
 let g=c.createRadialGradient(x,y,0,x,y,r)
 g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
 box(x-r,y-r,2*r,2*r,g)
}
function star(x,y,r,col){
 box(x-r,y,2*r+1,1,col);box(x,y-r,1,r*2+1,col)
}
function scenery(){
 H=Math.round(480*canvas.clientHeight/canvas.clientWidth)
 offset=Math.round((H-270)*.76)
 canvas.width=bg.width=W;canvas.height=bg.height=H
 seed=734;c=bg.getContext('2d');c.translate(0,offset)
 let sky=c.createLinearGradient(0,-offset,0,189)
 ;['#171435','#342368','#704092','#cf6288','#ffa078','#ffda91'].forEach((v,i)=>sky.addColorStop(i/5,v))
 box(0,-offset,W,H,sky)
 for(let i=0;i<185;i++){
  let x=random()*480,y=random()*(104+offset)-offset
  if(y+offset>35||Math.abs(x-240)>63)star(x,y,i%19===0?2:0,i%3?'#fff1cd99':'#ffbef266')
 }
 glow(301,79,74,'#ffad7388');disk(301,79,25,'#ffd197');disk(301,78,24,'#ffefc0')
 for(let i=0;i<17;i++)disk(301+random()*28-14,77+random()*28-14,Math.floor(random()*4),'#ffd89b69')
 for(let i=0;i<34;i++){
  let x=random()*520-40,y=54+random()*87
  for(let j=0;j<12;j++){
   let d=random()*60
   box(x+d,y-Math.floor(random()*(30-Math.abs(d-30))*.32),Math.round(5+random()*27),2+Math.floor(random()*4),'#ffada441')
  }
 }
 for(let k=0;k<3;k++){
  let col=['#915184','#603e78','#392d5d'][k]
  for(let x=0;x<480;x+=2){
   let y=134+k*20+Math.sin(x*.033+k)*10+Math.cos(x*.055)*7+random()*4
   box(x,y,2,90,col)
   if(k===2&&random()<.4){
    let h=6+random()*21
    for(let i=0;i<h;i+=2)box(x-i*.18,y-h+i,Math.ceil(i*.36)+1,4,col)
   }
  }
  if(k===2)break
  for(let i=0;i<24;i++){
   let x=Math.floor(random()*490),y=123+k*29+random()*31
   if(x>175&&x<238)y-=27
   let w=4+Math.floor(random()*7)
   box(x-w,y,2*w,70,col);box(x-w-1,y,2*w+2,3,col)
   for(let j=0;j<w+2;j++)box(x-j,y-(w+1-j)*3,j*2+1,3,col)
   box(x,y-w*3-10,1,10,col)
   if(i%3===0)box(x,y-w*3-10,8,3,col)
   for(let j=0;j<5;j++)box(x-w+2+random()*(2*w-5),y+4+random()*28,1,3,'#ffb27288')
  }
 }
 for(let x=0;x<480;x+=2){
  let y=189+Math.sin(x*.057)*6+random()*5
  box(x,y,2,45,'#241e42')
 }
 box(0,208,480,H,'#100e22')
 for(let y=208;y<248;y+=6)for(let x=-(y%12);x<480;x+=12){
  box(x,y,11,5,random()<.5?'#32263f':'#2a233d')
  box(x,y,11,1,'#44314c')
 }
 let shade=c.createLinearGradient(0,208,0,240)
 shade.addColorStop(0,'#100e2200');shade.addColorStop(1,'#100e22')
 box(0,208,480,H,shade)
 for(let x=0;x<480;x++){
  box(x,208,1,Math.floor(random()*6+2),'#35314a')
  box(x,207-random()*3,1,4,random()<.5?'#608754':'#385951')
  box(x,206-random()*2,1,1,'#c4bd62')
 }
 c=canvas.getContext('2d')
}
window.onresize=scenery;scenery()
const sprites=[
 ['         r','        rr','     r ro','   r rroo r','  rorrooor','  rooooorr',' rrooyyoor',' rroyyyyoor',' rooywwyoor',' rroywwyor','  royyyor','   rrror'],
 ['      w','     wac','    wabc','    wabc  w',' w wabbc wa',' wawabbcwac',' wacabbwabc',' wacabbwabc',' wabccwabcc','  wbccabcc','  wacbbcc','   ccccc'],
 ['   ppppp','  pwwwwppp',' pw     wpp',' p   pp  wp','   pwwwp  p','  pw  wp  p','  pw pp   p','p  ppp   wp','pp      wp',' ppwwwwwp','   ppppp'],
 ['          dd','        ddvvddd','       dvlvvvppdd','      dvlvvppdddd','     dvlvvppd','     dlvvvppd','    dvlvvvpppd','    dyyyyooood','  ddvllllvvvvpdd',' dllllvvvvvvvvppd','dvvvvpppppppppppd',' dddpdddddwdwddd','    dpvdddydyd','    dpvlvvvvvd','   dpvvaaaaccd','  dpvvvllvppd','  dpvlvvvppppd',' dpvlvvvppvppd','dpvvvvvpppvpppd','dppppppdddppppd',' dddddd   dddd']]
const palette={d:'#140f29',v:'#7844ce',p:'#452584',l:'#c08aff',w:'#fffbe1',y:'#ffe078',o:'#ff8c32',r:'#dc393d',a:'#79ffff',b:'#4abaf6',c:'#2355aa'}
function sprite(i,x,y){
 sprites[i].forEach((row,j)=>[...row].forEach((v,k)=>{if(v!=' ')box(x+k,y+j,1,1,palette[v])}))
}
const buttons=[...document.querySelectorAll('.spell')]
;[...buttons.map(b=>b.firstChild),$('#portrait')].forEach((el,i)=>{
 el.width=el.height=i===3?24:16;c=el.getContext('2d');sprite(i,i===3?3:2,2)
})
c=canvas.getContext('2d')
let blocks,props,player,shots,particles,winds,mana,shake,stroke,selected=0
const key=(x,y)=>y*60+x, tile=(x,y)=>blocks.get(key(Math.floor(x/8),Math.floor(y/8)))
function add(x,y,type){
 blocks.set(key(x,y),{x:x*8,y:y*8,type,n:random()})
}
function tower(x,w,h,roof){
 let top=26-h
 for(let i=0;i<w;i++){
  for(let j=top;j<26;j++){
   let kind=i===0||i===w-1?'edge':'brick'
   if((i===2||i===w-3)&&(j-top-1)%5<2&&j>top)kind=(j-top-1)%5?'win':'arch'
   if(j===top||j===top+4)kind='ledge'
   add(x+i,j,kind)
  }
  if(!roof&&i%2===0)add(x+i,top-1,'edge')
 }
 if(roof)for(let j=0;j<=w>>1;j++)for(let i=j;i<w-j;i++)add(x+i,top-j-1,'roof')
}
let combat=true, enemies=[], wave, waiting, active, aim, dead, immune
function spawnWave(){
 wave++
 player.hp=Math.min(5,player.hp+1)
 for(let i=0;i<Math.min(8,wave+2);i++){
  const bat=i%3===2
  const x=[92,372,240,330,140,177,55,422][i]
  let y=bat?80:48-i*3
  while(y>12-offset&&[...blocks.values()].some(b=>overlaps({x,y,w:7,h:11},b.x,b.y,8,8)))y-=8
  const hp=bat?1:Math.min(3,2+Math.floor(wave/4))
  enemies.push({x,y,bat,hp,max:hp,w:7,h:11,vx:0,vy:0,delay:i*.35+.45,flash:0,frozen:0})
  burst(x,y,'#baff87',12)
 }
}
function hurt(m){
 if(m.hp<=0)return
 m.flash=.16
 burst(m.x,m.y-6,m.bat?'#ff86ac':'#adff69',12)
 if(--m.hp===0)mana=Math.min(100,mana+6)
}
function fight(dt){
 if(!combat)return
 immune=Math.max(0,immune-dt)
 if(!enemies.length){
  waiting-=dt
  if(waiting<=0)spawnWave()
 }
 for(const m of enemies){
  m.flash-=dt
  m.frozen-=dt
  if(m.hp<=0)continue
  if(m.frozen>0&&!winds.some(s=>dist(s.x-m.x,s.y-m.y)<72))continue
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
    if(m.delay<=0&&!winds.some(s=>dist(m.x-s.x,m.y-s.y)<72)){
     m.vx=Math.sign(dx)*Math.min(75,Math.abs(dx)*1.35)
     m.vy=dy < -25||Math.abs(dx)>60?-201:-104
     m.delay=1.2+Math.random()*.5
    }
   }
   move(m,dt)
  }
  for(const s of winds){
   if(dist(s.x-m.x,s.y-m.y)<72){
    if(m.bat){m.vx+=(s.x-m.x)*dt*25;m.vy+=(s.y-m.y)*dt*25}
    if(m.flash<=0)hurt(m)
   }
  }
  if(m.hp&&m.frozen<=0&&active&&!immune&&overlaps(player,m.x-7,m.y-11,14,11)){
   player.hp--;immune=1.5;shake=4
   player.vy=-119;player.vx=Math.sign(dx||1)*140
   burst(player.x,player.y-9,'#ff6279',20)
   if(!player.hp){shake=0;dead=2;stroke=null;keys.clear();return}
  }
 }
 enemies=enemies.filter(m=>m.hp>0)
 if(!enemies.length&&waiting<=0)waiting=2.5
}
$('#mode').onclick=()=>{combat=!combat;reset()}
function reset(){
 keys.clear()
 seed=44;blocks=new Map();shots=[];particles=[];winds=[];props=[]
 tower(2,9,11,true);tower(11,7,6,false);tower(41,7,5,false);tower(48,9,10,true)
 tower(0,3,5,false);tower(56,4,4,false)
 player={x:240,y:65,vx:0,vy:0,w:5,h:18,face:1,jumps:1}
 for(let [x,y] of [[168,208],[184,208],[176,194],[301,208],[316,208],[350,152],[366,152],[111,144],[66,80]])
  props.push({x,y,w:7,h:14,vx:0,vy:0})
 mana=100;shake=0;stroke=null;select(0)
 player.hp=5;immune=dead=wave=waiting=0;active=false;enemies=[]
 $('#mode').textContent=combat?'Sandbox':'Fight monsters'
 if(combat)spawnWave()
}
function drawBlock({x,y,type:t,n}){
 if(t==='ice'){
  box(x,y,8,8,'#388cdf');box(x,y,7,7,'#63daff');box(x,y,8,1,'#deffff');box(x+1,y,1,5,'#aeffff');return
 }
 if(t==='roof'){
  box(x,y,8,8,'#261b3f')
  for(let j=0;j<8;j+=4){
   box(x,y+j,8,3,n>.5?'#613674':'#533066')
   box(x+1,y+j,6,1,'#a45188');box(x+4,y+j,1,3,'#39204d')
  }
  if(!tile(x,y-1))box(x,y,8,1,'#ffaf7b')
  return
 }
 box(x,y,8,8,'#221b35')
 if(t==='ledge'||t==='edge'){
  box(x,y,8,7,t==='edge'?'#51405c':'#67506b');box(x,y,8,1,'#aa7780')
  box(x,y+5,8,2,'#392947')
 }else{
  for(let j=0;j<2;j++){
   box(x,y+j*4,8,3,n>.65?'#463650':'#3c304c')
   box(x+(j?5:1),y+j*4,1,3,'#281d3b')
   box(x+(j?1:3),y+j*4,3,1,'#58405c')
  }
 }
 if(t==='win'||t==='arch'){
  let a=t==='arch'?2:0
  box(x+1,y+a,6,8-a,'#190f2a')
  box(x+2,y+a,4,7-a,'#ff9046');box(x+3,y+a,2,6-a,'#ffe590')
  box(x+4,y+a,1,8-a,'#91454b');glow(x+4,y+4,15,'#ff752947')
 }
 if(!tile(x,y-1)){
  box(x,y,8,2,'#758651');box(x,y-1,8,1,'#cec572')
  if(n>.5)box(x+2,y,2,Math.floor(n*13),'#4c714b')
 }
}
function burst(x,y,col,count,speed=85){
 for(let i=0;i<count;i++)particles.push({x,y,col,vx:(Math.random()-.5)*speed*2,vy:-Math.random()*speed,life:.18+Math.random()*.55})
}
function removeBlock(k){
 let b=blocks.get(k)
 if(!b)return
 burst(b.x+4,b.y+4,b.type==='ice'?'#9ffaff':'#87657b',5)
 blocks.delete(k)
}
function collapse(){
 const seen=new Set()
 for(let x=0;x<60;x++)if(blocks.has(key(x,25)))seen.add(key(x,25))
 for(let k of seen)for(let i of [k-60,k+60,k-1,k+1]){
  if(Math.abs(i%60-k%60)<=1&&blocks.has(i))seen.add(i)
 }
 for(let k of blocks.keys())if(!seen.has(k))removeBlock(k)
}
const dist=(x,y)=>Math.hypot(x,y)
function explode(x,y){
 shake=3
 for(const m of enemies)if(dist(m.x-x,m.y-5-y)<30){hurt(m);m.vy=-95;m.vx=(m.x-x)*4}
 props=props.filter(b=>{
  if(dist(b.x-x,b.y-7-y)>12)return true
  burst(b.x,b.y-7,'#d28346',18,108)
  return false
 })
 for(let [k,b] of blocks)if(dist(b.x+4-x,b.y+4-y)<26)removeBlock(k)
 collapse()
 for(let b of [player,...props]){
  let dx=b.x-x,dy=b.y-b.h/2-y,d=dist(dx,dy)
  if(d<54){b.vx+=dx*6;b.vy=-155}
 }
 burst(x,y,'#ff6735',32,128);burst(x,y,'#ffe478',24)
}
function overlaps(b,x,y,w,h){
 return b.x+b.w>x&&b.x-b.w<x+w&&b.y>y&&b.y-b.h<y+h
}
function icePlan(x,y){
 const cells=[]
 let mid=Math.max(1,Math.min(58,Math.floor(x/8)))
 let row=Math.min(25,Math.floor(y/8))
 while(row>=0&&blocks.has(key(mid,row)))row--
 while(row<25&&!blocks.has(key(mid,row+1)))row++
 for(let i=0;i<3;i++){
  let col=mid+i-1
  for(let j=row;j>row-(i===1?6:5)&&j>=0;j--){
   if(blocks.has(key(col,j)))continue
   if([player,...props,...enemies].some(b=>overlaps(b,col*8,j*8,8,8)))break
   cells.push([col,j])
  }
 }
 return cells
}
function ice(x,y){
 for(let [col,j] of icePlan(x,y)){
   add(col,j,'ice');burst(col*8+4,j*8,'#aeffff',4,55)
 }
 for(let m of enemies)if(dist(x-m.x,y-m.y)<35){m.frozen=2.5;hurt(m)}
 collapse()
}
const keys=new Set()
function move(b,dt){
 const hero=b===player
 if(hero){
  let dir=Number(keys.has('KeyD')||keys.has('ArrowRight'))-Number(keys.has('KeyA')||keys.has('ArrowLeft'))
  if(dir)b.face=dir
  b.vx+=(dir*101-b.vx)*dt*(b.ground?23:6)
 }else b.vx*=b.ground?.91:.995
 b.vy=Math.min(270,b.vy+395*dt)
 for(let s of winds){
  let dx=s.x-b.x,dy=s.y-b.y+b.h/2
  if(dist(dx,dy)<72){
   b.vx+=(dx*19-b.vx*3)*dt
   b.vy+=(dy*15-545-b.vy*2)*dt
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
  resolve(-100,208,680,500)
  for(let x=Math.max(0,Math.floor((b.x-b.w)/8));x<=Math.min(59,Math.floor((b.x+b.w)/8));x++)
   for(let y=Math.floor((b.y-b.h)/8);y<=Math.floor(b.y/8);y++)
    if(blocks.has(key(x,y)))resolve(x*8,y*8,8,8)
  for(let other of props)if(other!==b)resolve(other.x-7,other.y-14,14,14)
  b.x=Math.max(b.w,Math.min(480-b.w,b.x))
  if(b.y<b.h-offset){b.y=b.h-offset;b.vy=Math.max(0,b.vy)}
 }
}
function impact(x,y){
 return tile(x,y)||y>=floor||props.some(b=>overlaps(b,x-1,y-1,2,2))||
  enemies.some(m=>m.hp>0&&overlaps(m,x-2,y-2,4,4))
}
function step(dt){
 if(dead){
  dead=Math.max(0,dead-dt)
  if(!dead)reset()
  return
 }
 time+=dt;mana=Math.min(100,mana+12*dt);shake=Math.max(0,shake-14*dt)
 winds=winds.filter(s=>(s.life-=dt)>0)
 for(let b of props)move(b,dt)
 move(player,dt)
 fight(dt)
 shots=shots.filter(s=>{
  s.x+=s.vx*dt;s.y+=s.vy*dt
  burst(s.x,s.y,'#ff943d',1,14)
  if(impact(s.x,s.y)||dist(s.x-s.tx,s.y-s.ty)<3){
   explode(s.x,s.y);return false
  }
  return (s.life-=dt)>0
 })
 particles=particles.filter(p=>{
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=255*dt
  return (p.life-=dt)>0&&p.y<212
 })
}
function select(i){
 selected=i;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
}
function cast(i,x,y){
 if(dead)return
 active=true
 let cost=[10,20,25][i]
 if(mana<cost){
  $('#amount').animate([{color:'red'},{color:'white'}],500);return
 }
 mana-=cost
 let p=player,dx=x-p.x,dy=y-p.y+11,d=dist(dx,dy)
 p.face=dx<0?-1:1
 if(i===0){
  if(d<3)explode(x,y)
  else shots.push({x:p.x,y:p.y-11,tx:x,ty:y,vx:dx/d*350,vy:dy/d*350,life:2})
 }else if(i===1)ice(x,y)
 else winds.push({x,y,life:.88})
}
function point(e){
 const r=canvas.getBoundingClientRect()
 return {x:(e.clientX-r.left)*480/r.width,y:Math.min(208,(e.clientY-r.top)*H/r.height-offset)}
}
canvas.onpointerdown=e=>{
 if(e.button||stroke||dead)return
 aim=point(e)
 canvas.setPointerCapture(e.pointerId);stroke=[point(e)];stroke.id=e.pointerId
}
canvas.onpointermove=e=>{
 if(stroke&&stroke.id!==e.pointerId)return
 aim=point(e)
 if(stroke)stroke.push(aim)
}
canvas.onpointerleave=()=>{if(!stroke)aim=null}
canvas.onpointercancel=()=>{stroke=aim=null}
canvas.onpointerup=e=>{
 if(stroke?.id!==e.pointerId)return
 stroke.push(point(e))
 cast(...target())
 stroke=null
 if(e.pointerType==='touch')aim=null
}
function target(){
 if(!stroke)return [selected,aim.x,aim.y]
 const a=stroke[0],b=stroke.at(-1)
 let l=480,r=0,t=300,u=-300
 for(let p of stroke){l=Math.min(l,p.x);r=Math.max(r,p.x);t=Math.min(t,p.y);u=Math.max(u,p.y)}
 let size=dist(r-l,u-t)
 if(size<7)return [selected,b.x,b.y]
 else if(dist(a.x-b.x,a.y-b.y)<size*.39&&Math.min(r-l,u-t)>size*.25)return [2,(l+r)/2,(t+u)/2]
 else if(Math.min(a.y,b.y)-t>(u-t)*.52&&u-t>6&&r-l>6)return [1,(l+r)/2,u]
 return [0,b.x,b.y]
}
function down(k){
 if(dead)return
 if(['KeyA','KeyD','ArrowLeft','ArrowRight','Space','KeyW','ArrowUp'].includes(k))active=true
 if(['Space','KeyW','ArrowUp'].includes(k)&&player.jumps>0){
  player.jumps--;player.vy=-187;burst(player.x,player.y,'#c796ff',10,32)
 }
 keys.add(k)
}
const modal=$('dialog')
function pause(guide){
 if(modal.open){modal.close();return}
 keys.clear();stroke=null
 $('dialog h2').textContent=guide?'Spell guide':'Paused'
 modal.showModal()
}
buttons.forEach((b,i)=>b.onclick=()=>select(i))
$('#reset').onclick=reset;$('#help').onclick=()=>pause(true);$('#pause').onclick=()=>pause(false)
$('dialog button').onclick=()=>modal.close()
window.onkeydown=e=>{
 if(e.repeat||modal.open)return
 if(e.code==='Space')e.preventDefault()
 if(e.code==='KeyR')reset()
 if(e.code==='Escape'||e.code==='KeyH')pause(e.code==='KeyH')
 if(/^Digit[123]$/.test(e.code))select(Number(e.key)-1)
 down(e.code)
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>{keys.clear();stroke=null}
for(let b of document.querySelectorAll('#touch button')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);down(b.dataset.key)}
 b.onlostpointercapture=()=>keys.delete(b.dataset.key)
}
function heraldry(x,y){
 if(tile(x,y)?.type==='roof'){
  box(x,y-22,1,22,'#281734')
  disk(x,y-22,1,'#ffcd75')
  for(let j=1;j<23;j++){
   const top=y-20+Math.round(Math.sin(j*.28-time*4)*j/11)
   box(x+j,top,1,Math.ceil((23-j)/2),'#a32e57')
   box(x+j,top,1,1,'#ff865c')
   if(j===5)box(x+j,top,1,9,'#ffcb69')
  }
 }
 y+=40
 for(let j=0;j<26;j++){
  if(!tile(x,y+j)||tile(x,y+j).type==='ice')break
  let w=Math.min(6,26-j)
  box(x-w,y+j,w*2+1,1,'#581e45')
  box(x-w+1,y+j,w*2-1,1,'#af3358')
  if(j===0||j===18)box(x-w,y+j,2*w+1,1,'#e69a5c')
  if(j>4&&j<15){
   let a=Math.round((5-Math.abs(10-j))*.6)
   box(x-a,y+j,a*2+1,1,'#ffce77')
  }
 }
}
function preview(){
 const [i,x,y]=target()
 const color=mana<[10,20,25][i]?'#ff5060':['#ffce74','#8cfaff','#dfafff'][i]
 c.save()
 c.strokeStyle=color
 c.setLineDash([2,3])
 let tx=x,ty=y
 if(i===0){
  const dx=x-player.x,dy=y-player.y+11,d=dist(dx,dy)
  for(let j=350/120;j<d;j+=350/120){
   const a=player.x+dx*j/d,b=player.y-11+dy*j/d
   if(impact(a,b)){tx=a;ty=b;break}
  }
  c.beginPath();c.moveTo(player.x,player.y-11);c.lineTo(tx,ty);c.stroke()
  if(tx!==x)star(x,y,2,'#ffffffaa')
 }else if(i===1){
  for(let [a,b] of icePlan(x,y)){
   box(a*8,b*8,8,8,color+'66')
   c.strokeRect(a*8,b*8,8,8)
  }
 }
 {
  c.globalAlpha=.65;c.beginPath();c.arc(tx,ty,[26,35,72][i],0,Math.PI*2);c.stroke()
 }
 c.restore()
 for(let k of [-1,1]){
  box(tx+(k<0?-8:4),ty,5,1,color)
  box(tx,ty+(k<0?-8:4),1,5,color)
 }
 disk(tx,ty,1,color)
}
function monster(m){
 const x=Math.round(m.x),y=Math.round(m.y)
 const dark='#180f2a',base=m.bat?'#a453b9':'#5fb85a'
 const col=m.flash>0?'#fffbe3':m.frozen>0?'#6ddaef':base
 if(m.bat){
  const flap=Math.round(Math.sin(time*17)*4)
  for(let s of [-1,1]){
   for(let j=4;j<14;j++){
    const top=y-10+Math.round((j-4)*flap/10)
    box(x+s*j,top,1,15-j,dark)
    box(x+s*j,top+1,1,13-j,col)
   }
   box(x+s*4-1,y-14,3,6,dark)
  }
  disk(x,y-6,6,dark);disk(x,y-6,5,col)
  box(x-3,y-3,1,2,'white');box(x+2,y-3,1,2,'white')
 }else{
  disk(x,y-6,6,dark);box(x-8,y-7,17,7,dark)
  disk(x,y-6,5,col);box(x-7,y-7,15,6,col)
  box(x-5,y-3,11,2,'#286b55');box(x-3,y-10,4,2,'#edff92')
 }
 for(let s of [-1,1]){
  box(x+s*3-1,y-8,3,4,dark)
  box(x+s*3,y-7,1,2,m.bat?'#ff7a68':'#fffbba')
 }
 if(m.hp<m.max){
  box(x-7,y-17,14,3,dark);box(x-6,y-16,Math.ceil(12*m.hp/m.max),1,'#ff735d')
 }
}
function draw(){
 c.drawImage(bg,0,0)
 c.save();c.translate(Math.round((Math.random()-.5)*shake),offset)
 for(let b of blocks.values())drawBlock(b)
 heraldry(52,80);heraldry(420,88)
 for(let {x,y} of props){
  box(x-7,y-14,14,14,'#231328');box(x-6,y-13,12,12,'#ad5735');box(x-5,y-12,10,10,'#65313a')
  for(let i=0;i<10;i++){
   box(x-5+i,y-12+i,1,1,'#e79a4d');box(x+4-i,y-12+i,1,1,'#bd6739')
  }
  box(x-6,y-13,12,1,'#ffbf65')
 }
 for(const m of enemies)monster(m)
 const p=player
 c.save()
 if(immune&&Math.floor(time*12)%2)c.globalAlpha=.45
 c.translate(Math.round(p.x),Math.round(p.y));c.scale(p.face,1)
 glow(0,-11,23,'#996bff55')
 sprite(3,-9,-21-(p.ground&&Math.abs(p.vx)>20?Math.round(Math.sin(time*24)):0))
 box(9,-14,2,14,'#341735');box(9,-13,1,12,'#dc823b')
 disk(10,-15,3,'#44276f');disk(10,-15,2,'#61eaff');star(10,-15,1,'white');glow(10,-15,11,'#74ffff88')
 c.restore()
 for(let s of shots){
  glow(s.x,s.y,18,'#ff6925ee');disk(s.x,s.y,4,'#ff6a20');disk(s.x,s.y,2,'#fff7bf')
 }
 for(let s of winds){
  glow(s.x,s.y,48,'#bb62ff77')
  for(let i=0;i<135;i++){
   let a=time*10+i*.15,r=i*.32
   box(s.x+Math.cos(a)*r,s.y+Math.sin(a)*r,2,2,i%5?'#c496ff':'#fffaff')
  }
 }
 for(let p of particles)box(p.x,p.y,p.life>.3?3:1,2,p.col)
 for(let i=0;i<47;i++){
  let x=(i*83+time*5)%480,y=140+(i*29)%65+Math.sin(time*2+i)*5
  box(x,y,1,1,'#ffce8299')
 }
 if((stroke||aim)&&!dead)preview()
 if(stroke){
  c.beginPath()
  for(let p of stroke)c.lineTo(p.x,p.y)
  c.lineWidth=2;c.strokeStyle='#fffacb';c.shadowColor='#71eeff';c.shadowBlur=6;c.stroke()
 }
 c.restore()
 $('#hearts').textContent=combat?'♥'.repeat(player.hp)+'♡'.repeat(5-player.hp):''
 $('h1 small').textContent=combat?'WAVE '+wave+' · '+enemies.length+' LEFT':'SANDBOX'
 $('#notice').textContent=dead?'Respawning…':waiting>0?'Wave cleared!':''
 $('#fill').style.width=mana+'%';$('#amount').textContent=Math.floor(mana)+' / 100'
}
reset()
let last=0,elapsed=0
function frame(ms){
 if(!modal.open){
  elapsed+=Math.min(.05,(ms-last)/1000)
  while(elapsed>=1/120){step(1/120);elapsed-=1/120}
  draw()
 }
 last=ms;requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

