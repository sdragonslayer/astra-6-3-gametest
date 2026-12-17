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
