function icePlan(x,y,power=1){
 const cells=[]
 let mid=Math.max(1,Math.min(columns-2,Math.floor(x/8)))
 let row=Math.min(27,Math.floor(y/8))
 while(row>=0&&blocks.has(key(mid,row)))row--
 while(row<27&&!blocks.has(key(mid,row+1)))row++
 for(let i=0;i<3;i++){
  let col=mid+i-1
  for(let j=row;j>row-Math.round((i===1?6:5)*power)&&j>=0;j--){
   if(blocks.has(key(col,j)))continue
   if([player,...(duel?[rival]:[]),...props,...enemies].some(b=>overlaps(b,col*8,j*8,8,8)))break
   cells.push([col,j])
  }
 }
 return cells
}
function ice(x,y,power=1){
 for(const b of props)if(b.burn&&dist(b.x-x,b.y-y)<35*power){
  b.burn=0;burst(b.x,b.y-10,'#c8edff',15)
 }
 for(let [col,j] of icePlan(x,y,power)){
   add(col,j,'ice');burst(col*8+4,j*8,'#aeffff',4,55)
 }
 for(let m of enemies)if(dist(x-m.x,y-m.y)<35*power){m.frozen=2.5;hurt(m)}
 collapse()
}
function select(i){
 selected=i;buttons.forEach((b,j)=>b.setAttribute('aria-pressed',j===i))
}
let rune=null
const names=['Fire','Ice','Wind','Bolt','Meteor']
const spells=['Fireball','Ice Wall','Vortex','Bolt','Meteor']
const recipes=['Inferno','Frostfire','Firestorm','Arc Flash','Sunfall','Glacier','Blizzard','Frost Arc','Hailstorm','Cyclone','Thunderhead','Starfall','Overload','Skyfire','Cataclysm']
let learned=[]
try{
 const book=JSON.parse(localStorage.moonfallBook||'[]')
 if(Array.isArray(book))learned=[...new Set(book.filter(name=>recipes.includes(name)))]
}catch{}
function inscribe(i){
 rune=rune===i?null:i
 $('#rune').textContent=rune===null?'Fuse':names[rune]+' +'
}
function price(i,power=1){return Math.round([10,20,25,18,35][i]*power)+(rune===null?0:15)}
function fuse(i,x,y,power){
 const a=Math.min(i,rune),b=Math.max(i,rune)
 const name=recipes[[0,5,9,12,14][a]+b-a]
 if(!learned.includes(name)){
  learned.push(name)
  try{localStorage.moonfallBook=JSON.stringify(learned)}catch{}
 }
 $('#discovery').textContent=name+' · '+learned.length+'/'+recipes.length
 const runeIndex=rune
 inscribe(rune)
 if(a===b)return power*1.6
 if(b>=3){
  if(runeIndex===0)explode(x,y,power)
  if(runeIndex===1)ice(x,y,power)
  if(runeIndex===2)vortex(x,y,power)
  if(runeIndex===3)bolt(x,y,power)
  if(runeIndex===4)meteor(x,y,power)
  return power
 }
 if(a===0){
  if(b===1)for(const m of enemies){if(dist(m.x-x,m.y-y)<52)m.frozen=3}
  if(i!==0)explode(x,y,power)
 }
 if(b===2&&i!==2)vortex(x,y,power)
 if(a===1&&i!==1)ice(x,y,power)
 return power
}
function cast(i,x,y,power=1){
 if(dead)return
 active=true
 let cost=price(i,power)
 if(mana<cost){
  $('#amount').animate([{color:'red'},{color:'white'}],500);return
 }
 sound([480,810,220,1400,160][i],[110,1600,680,65,36][i],.38)
 mana-=cost
 if(rune!==null)power=fuse(i,x,y,power)
 let p=player,dx=x-p.x,dy=y-p.y+11,d=dist(dx,dy)
 p.face=dx<0?-1:1
 if(i===0){
  if(d<3)explode(x,y,power)
  else shots.push({x:p.x,y:p.y-11,tx:x,ty:y,power,vx:dx/d*350,vy:dy/d*350,life:2})
 }else if(i===1)ice(x,y,power)
 else if(i===2)vortex(x,y,power)
 else if(i===3)bolt(x,y,power)
 else meteor(x,y,power)
}
function meteor(x,y,power){
 shots.push({meteor:true,x,y:-offset-8,tx:x,ty:y,power:power*1.65,vx:0,vy:280,life:2})
}
function bolt(x,y,power){
 const path=[[x,-offset],[x,y]]
 let pool=enemies.filter(m=>m.hp>0)
 for(let j=0;j<4&&pool.length;j++){
  const distance=m=>dist(m.x-x,m.y-6-y)
  const m=pool.sort((a,b)=>distance(a)-distance(b))[0]
  if(distance(m)>(j?88:48)*power)break
  pool.shift();hurt(m);m.frozen=.55
  x=m.x;y=m.y-6;path.push([x,y])
 }
 effects.push({path,life:.26})
 const [tx,ty]=path[1]
 for(const [k,b] of blocks)if(dist(b.x+4-tx,b.y+4-ty)<13*power)removeBlock(k)
 for(const b of props)if(!b.rock&&dist(b.x-tx,b.y-6-ty)<28*power)b.burn=1
 collapse()
 burst(tx,ty,'#fff57e',24)
}
function vortex(x,y,power){
 const radius=72*power
 winds.push({x,y,radius,life:1.2*power})
 for(const [k,b] of blocks){
  const dx=b.x+4-x,dy=b.y+4-y
  if(dist(dx,dy)<radius*.68)removeBlock(k,true)
 }
 collapse()
}
function point(e){
 const r=canvas.getBoundingClientRect()
 return {x:Math.round(camera)+(e.clientX-r.left)*480/r.width,y:Math.min(floor,(e.clientY-r.top)*H/r.height-offset)}
}
function bindCasting(){
canvas.onpointerdown=e=>{
 if(duel||e.button||stroke||dead)return
 aim=point(e)
 canvas.setPointerCapture(e.pointerId);stroke=[point(e)];stroke.id=e.pointerId
}
canvas.onpointermove=e=>{
 if(stroke&&stroke.id!==e.pointerId)return
 aim=point(e)
 if(stroke)stroke.push(aim)
}
canvas.onpointerleave=()=>{if(!stroke)aim=null}
canvas.onpointercancel=canvas.onlostpointercapture=e=>{
 if(stroke&&stroke.id===e.pointerId)stroke=aim=null
}
canvas.onpointerup=e=>{
 if(stroke?.id!==e.pointerId)return
 stroke.push(point(e))
 cast(...target())
 stroke=null
 if(e.pointerType==='touch')aim=null
}
}
function target(){
 if(!stroke)return [selected,aim.x,aim.y]
 const a=stroke[0],b=stroke.at(-1)
 let l=worldWidth,r=0,t=300,u=-300
 for(let p of stroke){l=Math.min(l,p.x);r=Math.max(r,p.x);t=Math.min(t,p.y);u=Math.max(u,p.y)}
 let size=dist(r-l,u-t)
 const power=Math.min(1.8,.65+size/160)
 if(size<7)return [selected,b.x,b.y]
 else if(dist(a.x-b.x,a.y-b.y)<size*.39&&Math.min(r-l,u-t)>size*.25)return [2,(l+r)/2,(t+u)/2,power]
 if(r-l>9&&u-t>9){
  const direction=Math.sign(b.x-a.x)
  let across=false
  for(const p of stroke){
   if((p.x-a.x)*direction>(r-l)*.65&&Math.abs(p.y-a.y)<(u-t)*.35)across=true
   if(across&&(b.x-p.x)*direction>(r-l)*.6&&Math.abs(p.y-b.y)<(u-t)*.35)return [3,b.x,b.y,power]
  }
  if(u-Math.max(a.y,b.y)>(u-t)*.52)return [4,(l+r)/2,u,power]
 }
 if(Math.min(a.y,b.y)-t>(u-t)*.52&&u-t>6&&r-l>6)return [1,(l+r)/2,u,power]
 return [0,b.x,b.y,power]
}
