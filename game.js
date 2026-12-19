const $=s=>document.querySelector(s), canvas=$('#world'), W=480, floor=224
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
 c=canvas.getContext('2d')
}
bindCasting()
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
sprites.push(
 ['       yyw','      ywwy','     ywwy','    ywwy','   ywwyyyyy','  ywwwwwwy',' yyyyywwy','     ywy','    ywy','   ywy','  yy',' y'],
 ['         ro','      r oyo','     r oyor','    rooyor','   royyor','  rooooyr',' roydppor',' royppvdr',' rodvvddr','  rddddr','   rrrr'])
;[...buttons.map(b=>b.firstChild),$('#portrait')].forEach((el,i)=>{
 const portrait=el.id==='portrait'
 el.width=el.height=portrait?24:16;c=el.getContext('2d')
 sprite(portrait?3:i>=3?i+1:i,portrait?3:2,2)
})
c=canvas.getContext('2d')
let audio,muted=false
function sound(from,to,duration){
 if(!audio||muted)return
 const osc=audio.createOscillator(),gain=audio.createGain(),now=audio.currentTime
 osc.type=from<170?'triangle':'sine'
 osc.frequency.setValueAtTime(from,now)
 osc.frequency.exponentialRampToValueAtTime(to,now+duration)
 gain.gain.setValueAtTime(.09,now)
 gain.gain.exponentialRampToValueAtTime(.0001,now+duration)
 osc.connect(gain).connect(audio.destination)
 osc.start();osc.stop(now+duration)
}
function unlock(){
 if(!window.AudioContext)return
 audio??=new AudioContext()
 if(audio.state==='suspended')audio.resume()
}
window.addEventListener('pointerdown',unlock,true)
window.addEventListener('keydown',unlock,true)
$('#sound').onclick=()=>{
 muted=!muted
 $('#sound').textContent=muted?'×':'♫'
 sound(450,650,.2)
}
let effects=[]
let held=null
let blocks,props,player,shots,particles,winds,mana,shake,stroke,selected=0
const columns=120, worldWidth=columns*8
let camera=0
const key=(x,y)=>y*columns+x, tile=(x,y)=>x>=0&&x<worldWidth&&blocks.get(key(Math.floor(x/8),Math.floor(y/8)))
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
$('#rune').onclick=()=>inscribe(rune===null?selected:rune)
$('#duel').onclick=()=>{duel=!duel;combat=!duel;reset()}
$('#mode').onclick=()=>{duel=false;combat=!combat;reset()}
function reset(){
 rune=null;$('#rune').textContent='Fuse';camera=0;aim=null;held=null;keys.clear()
 seed=44;blocks=new Map();effects=[]
 for(let x=0;x<columns;x++)for(let y=26;y<=27;y++)add(x,y,'soil')
 shots=[];particles=[];winds=[];props=[]
 tower(2,9,11,true);tower(11,7,6,false);tower(41,7,5,false);tower(48,9,10,true)
 tower(0,3,5,false);tower(56,4,4,false)
 tower(66,7,3,false);tower(74,7,8,true);tower(91,7,4,false)
 tower(103,7,7,false);tower(110,9,12,true)
 player={x:240,y:65,vx:0,vy:0,w:5,h:18,face:1,jumps:1}
 for(let [x,y] of [[168,208],[184,208],[176,194],[301,208],[316,208],[350,152],[366,152],[111,144],[66,80],[517,208],[688,208],[702,208],[695,194],[801,208]])
  props.push({x,y,w:7,h:14,vx:0,vy:0})
 mana=100;shake=0;stroke=null;select(0)
 embers=[];regen=12;player.hp=5;immune=dead=wave=waiting=0;active=false;enemies=[]
 $('#mode').textContent=combat?'Sandbox':'Fight monsters'
 document.body.classList.toggle('dueling',duel)
 $('#duel').textContent=duel?'Exit duel':'Duel'
 $('#discovery').textContent=''
 if(duel)setupDuel()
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
function removeBlock(k,torn=false){
 let b=blocks.get(k)
 if(!b)return
 burst(b.x+4,b.y+4,b.type==='ice'?'#9ffaff':'#87657b',5)
 if(b.type==='roof'&&!tile(b.x,b.y-1))burst(b.x,b.y-6,'#d73968',6,65)
 if(b.type==='ice')burst(b.x,b.y,'#ddfaffaa',12,95)
 if(props.length<84&&(torn||b.type!=='ice'&&k%3===0))
  props.push({rock:true,material:b.type,x:b.x+4,y:b.y+8,w:3,h:6,vx:random()*110-55,vy:-random()*100})
 blocks.delete(k)
}
function collapse(){
 const seen=new Set()
 for(let x=0;x<columns;x++)if(blocks.has(key(x,27)))seen.add(key(x,27))
 for(let k of seen)for(let i of [k-columns,k+columns,k-1,k+1]){
  if(Math.abs(i%columns-k%columns)<=1&&blocks.has(i))seen.add(i)
 }
 for(let k of blocks.keys())if(!seen.has(k))removeBlock(k)
}
const dist=(x,y)=>Math.hypot(x,y)
function explode(x,y,power=1){
 sound(142,28,.45);shake=3*power
 for(const m of enemies)if(dist(m.x-x,m.y-5-y)<30*power){hurt(m);m.vy=-95;m.vx=(m.x-x)*4}
 props=props.filter(b=>{
  const distance=dist(b.x-x,b.y-7-y)
  if(distance>12){
   if(distance<32*power&&!b.rock)b.burn=2
   return true
  }
  burst(b.x,b.y-7,'#d28346',18,108)
  return false
 })
 for(let [k,b] of blocks)if(dist(b.x+4-x,b.y+4-y)<26*power)removeBlock(k)
 collapse()
 for(let b of [player,...(duel?[rival]:[]),...props]){
  let dx=b.x-x,dy=b.y-b.h/2-y,d=dist(dx,dy)
  if(d<54){b.vx+=dx*6;b.vy=-155}
 }
 burst(x,y,'#ff6735',32,128);burst(x,y,'#ffe478',24)
}
const keys=new Set()
// Swirl light debris and deflect projectiles while retaining momentum on exit.
function swirl(p,dt){
 for(const s of winds){
  const dx=s.x-p.x,dy=s.y-p.y
  if(dx*dx+dy*dy>s.radius*s.radius)continue
  p.vx+=dt*(dx*70+dy*52-6*p.vx)
  p.vy+=dt*(dy*70-dx*52-6*p.vy-260)
 }
}
function step(dt){
 if(dead){
  dead=Math.max(0,dead-dt)
  if(!dead)reset()
  return
 }
 for(const p of shots)swirl(p,dt)
 for(const p of embers)swirl(p,dt)
 time+=dt;mana=Math.min(100,mana+regen*dt);shake=Math.max(0,shake-14*dt)
 effects=effects.filter(e=>(e.life-=dt)>0)
 if(duel){duelStep(dt);updateParticles(dt);return}
 winds=winds.filter(s=>(s.life-=dt)>0)
 props=props.filter(b=>{
  if(!b.burn)return true
  b.burn-=dt
  if(Math.random()<dt*16)burst(b.x,b.y-10,'#ff7824',2,55)
  if(b.burn<1.4){
   for(const o of props)if(!o.rock&&!o.burn&&dist(o.x-b.x,o.y-b.y)<21)o.burn=2
   for(const m of enemies)if(m.flash<=0&&dist(m.x-b.x,m.y-b.y)<17)hurt(m)
  }
  if(b.burn>0)return true
  burst(b.x,b.y-5,'#ff9836',18);return false
 })
 if(held&&!props.includes(held))held=null
 for(let b of props){
  if(b===held&&aim){
   b.vx=(aim.x-b.x)*12;b.vy=(aim.y-b.y+5)*12
  }
  move(b,dt)
  if(b.thrown&&dist(b.vx,b.vy)>90){
   for(const m of enemies)if(overlaps(m,b.x-b.w,b.y-b.h,2*b.w,b.h)){
    hurt(m);m.vx=b.vx*.5;m.vy=-90;b.thrown=false;break
   }
  }else b.thrown=false
 }
 move(player,dt)
 if(!stroke){
  const before=Math.round(camera)
  camera+=(Math.max(0,Math.min(worldWidth-W,player.x-W/2))-camera)*dt*7
  if(aim)aim.x+=Math.round(camera)-before
 }
 fight(dt)
 shots=shots.filter(s=>{
  s.x+=s.vx*dt;s.y+=s.vy*dt
  burst(s.x,s.y,'#ff943d',1,14)
  if((s.meteor&&s.y>=s.ty)||impact(s.x,s.y)||dist(s.x-s.tx,s.y-s.ty)<3){
   explode(s.x,s.y,s.power);return false
  }
  return (s.life-=dt)>0
 })
 updateParticles(dt)
}
function updateParticles(dt){
 particles=particles.filter(p=>{
  swirl(p,dt)
  p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=255*dt
  return (p.life-=dt)>0&&p.y<floor+4
 })
}
function down(k){
 if(duel){
  keys.add(k)
  const p=k==='ArrowUp'?rival:player
  if((k==='ArrowUp'||k==='KeyW')&&p.jumps>0){p.jumps--;p.vy=-187}
  duelSpell(k);return
 }
 if(dead)return
 if(k==='KeyE'&&aim){
  if(held){
   let dx=aim.x-held.x,dy=aim.y-held.y,d=dist(dx,dy)
   if(d<12){dx=aim.x-player.x;dy=aim.y-player.y;d=dist(dx,dy)}
   held.vx=d?dx/d*320:player.face*320;held.vy=d?dy/d*320:-60
   held.thrown=true;held=null
  }else{
   const distance=b=>dist(b.x-aim.x,b.y-b.h/2-aim.y)
   held=props.filter(b=>distance(b)<35).sort((a,b)=>distance(a)-distance(b))[0]||null
  }
  active=true
 }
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
 $('#book').textContent='Fusions · '+(learned.join(', ')||'None yet')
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
 if(e.code==='KeyF'&&!duel)$('#rune').click()
 down(e.code)
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>{keys.clear();stroke=null}
for(let b of document.querySelectorAll('#touch button')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);down(b.dataset.key)}
 b.onlostpointercapture=()=>keys.delete(b.dataset.key)
}
reset()
let last=0,elapsed=0
function frame(ms){
 if(!modal.open){
  elapsed+=(stroke?.length>1?.23:1)*Math.min(.05,(ms-last)/1000)
  while(elapsed>=1/120){step(1/120);elapsed-=1/120}
  draw()
 }
 last=ms;requestAnimationFrame(frame)
}
requestAnimationFrame(frame)

