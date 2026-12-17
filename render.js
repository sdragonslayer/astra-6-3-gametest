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
 const [i,x,y,power=1]=target()
 const color=mana<price(i,power)?'#ff5060':['#ffce74','#8cfaff','#dfafff','#fff788','#ff9572'][i]
 c.save()
 c.strokeStyle=color
 c.setLineDash([2,3])
 let tx=x,ty=y
 if(i>=3){
  if(i===4)for(let j=-offset;j<y;j+=280/120)if(impact(x,j)){ty=j;break}
  c.beginPath();c.moveTo(x,-offset);c.lineTo(tx,ty);c.stroke()
 }else if(i===0){
  const dx=x-player.x,dy=y-player.y+11,d=dist(dx,dy)
  for(let j=350/120;j<d;j+=350/120){
   const a=player.x+dx*j/d,b=player.y-11+dy*j/d
   if(impact(a,b)){tx=a;ty=b;break}
  }
  c.beginPath();c.moveTo(player.x,player.y-11);c.lineTo(tx,ty);c.stroke()
  if(tx!==x)star(x,y,2,'#ffffffaa')
 }else if(i===1){
  for(let [a,b] of icePlan(x,y,power)){
   box(a*8,b*8,8,8,color+'66')
   c.strokeRect(a*8,b*8,8,8)
  }
 }
 {
  c.globalAlpha=.65;c.beginPath();c.arc(tx,ty,[26,35,72,48,43][i]*power,0,Math.PI*2);c.stroke()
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
 const dark='#180f2a',base=m.imp?'#f36835':m.bat?'#a453b9':'#5fb85a'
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
 if(m.imp)for(const s of [-1,1]){
  box(x+5*s,y-15,2,6,'#771635');box(x+5*s,y-16,2,3,'#ffd052')
 }
 if(m.hp<m.max){
  box(x-7,y-17,14,3,dark);box(x-6,y-16,Math.ceil(12*m.hp/m.max),1,'#ff735d')
 }
}
function draw(){
 c.drawImage(bg,0,0)
 c.save();c.translate(Math.round((Math.random()-.5)*shake)-Math.round(camera),offset)
 for(let b of blocks.values())drawBlock(b)
 heraldry(52,80);heraldry(420,88);heraldry(916,72)
 for(let body of props){
  const {x,y}=body
  if(body.burn){
   glow(x,y-14,19,'#ff7614c9')
   for(let i=-4;i<=4;i+=2)disk(x+i,y-15+Math.sin(i+time*21)*3,2,'#ffc347')
  }
  if(body===held)glow(x,y-5,22,'#73ffffdd')
  if(body.rock){
   box(x-3,y-6,6,6,'#241831');box(x-2,y-5,5,4,({ice:'#73ddff',roof:'#90458b',soil:'#928052'})[body.material]||'#877293');box(x-2,y-5,4,1,'#cda696')
   continue
  }
  box(x-7,y-14,14,14,'#231328');box(x-6,y-13,12,12,'#ad5735');box(x-5,y-12,10,10,'#65313a')
  for(let i=0;i<10;i++){
   box(x-5+i,y-12+i,1,1,'#e79a4d');box(x+4-i,y-12+i,1,1,'#bd6739')
  }
  box(x-6,y-13,12,1,'#ffbf65')
 }
 for(const m of enemies)monster(m)
 for(const e of embers){
  glow(e.x,e.y,12,'#ff4112cc');disk(e.x,e.y,3,'#fe4923');disk(e.x,e.y,1,'#fff897')
 }
 const p=player
 c.save()
 if(immune&&Math.floor(time*12)%2)c.globalAlpha=.45
 c.translate(Math.round(p.x),Math.round(p.y));c.scale(p.face,1)
 if(stroke){
  const col=['#ff9840','#72faff','#ca88ff','#fff788','#ff9572'][target()[0]]
  glow(0,-12,32,col+'85')
  for(let i=0;i<8;i++)star(Math.cos(time*4+i*.785)*16,-10+Math.sin(time*4+i*.785)*14,1,col)
 }
 glow(0,-11,23,'#996bff55')
 sprite(3,-9,-21-(p.ground&&Math.abs(p.vx)>20?Math.round(Math.sin(time*24)):0))
 c.save();c.translate(10,-5)
 if(!duel&&aim)c.rotate(Math.atan2((aim.x-p.x)*p.face,p.y-5-aim.y)*.65)
 c.translate(-10,5)
 box(9,-14,2,14,'#341735');box(9,-13,1,12,'#dc823b')
 disk(10,-15,3,'#44276f');disk(10,-15,2,'#61eaff');star(10,-15,1,'white');glow(10,-15,11,'#74ffff88')
 c.restore()
 c.restore()
 if(duel){
  c.save();c.translate(Math.round(rival.x),Math.round(rival.y));c.scale(rival.face,1)
  c.filter='hue-rotate(110deg)';sprite(3,-9,-21)
  c.filter='none';box(9,-14,2,14,'#a56245');disk(10,-15,2,'#ffab52')
  c.restore()
  for(let b of [player,rival]){
   box(b.x-13,b.y-30,26,7,'#160e24')
   box(b.x-12,b.y-29,Math.round(24*b.hp/5),2,b===player?'#cf92ff':'#ff9660')
   box(b.x-12,b.y-26,Math.round(24*b.energy/100),2,'#5ccaff')
  }
 }
 for(const e of effects){
  c.save()
  c.globalAlpha=Math.min(1,e.life*8)
  c.beginPath();c.moveTo(...e.path[0])
  for(let i=1;i<e.path.length;i++){
   const [x,y]=e.path[i],[a,b]=e.path[i-1]
   for(let t=.1;t<1;t+=.1)c.lineTo(a+(x-a)*t+Math.random()*10-5,b+(y-b)*t+Math.random()*6-3)
   c.lineTo(x,y);glow(x,y,25,'#ffe773bb')
  }
  c.strokeStyle='#ffbe39';c.lineWidth=3;c.stroke()
  c.strokeStyle='#ffffff';c.lineWidth=1;c.stroke();c.restore()
 }
 for(let s of shots){
  if(s.meteor){
   glow(s.x,s.y,35,'#ff7335dd')
   for(let j=0;j<10;j++)disk(s.x+Math.sin(j+time*30)*2,s.y-4*j,9-j,'#ff803591')
   disk(s.x,s.y,9,'#ffe358');disk(s.x,s.y,7,'#8c3446')
   disk(s.x-2,s.y-2,4,'#48324e');continue
  }
  for(let j=1;j<5;j++)disk(s.x-s.vx*j*.009,s.y-s.vy*j*.009,4-j,'#ff943d88')
  glow(s.x,s.y,18,'#ff6925ee');disk(s.x,s.y,4,'#ff6a20');disk(s.x,s.y,2,'#fff7bf')
 }
 for(let s of winds){
  glow(s.x,s.y,48,'#bb62ff77')
  for(let i=0;i<135;i++){
   let a=time*10+i*.15,r=i*.32*s.radius/72
   box(s.x+Math.cos(a)*r,s.y+Math.sin(a)*r,2,2,i%5?'#c496ff':'#fffaff')
  }
 }
 for(let p of particles)box(p.x,p.y,p.life>.3?3:1,2,p.col)
 for(let i=0;i<47;i++){
  let x=camera+(i*83+time*5)%480,y=140+(i*29)%65+Math.sin(time*2+i)*5
  box(x,y,1,1,'#ffce8299')
 }
 if(!duel&&(stroke||aim)&&!dead)preview()
 $('#tip').textContent=held?'E · Throw toward cursor':stroke?spells[target()[0]]+' · '+price(target()[0],target()[3])+' mana':'Draw or click · E to lift / throw'
 if(stroke){
  c.beginPath()
  for(let p of stroke)c.lineTo(p.x,p.y)
  c.lineWidth=2;c.strokeStyle='#fffacb';c.shadowColor='#71eeff';c.shadowBlur=6;c.stroke()
 }
 c.restore()
 $('#hearts').textContent=combat?'♥'.repeat(player.hp)+'♡'.repeat(5-player.hp):''
 $('h1 small').textContent=duel?'LOCAL DUEL':combat?'WAVE '+wave+' · '+enemies.length+' LEFT':'SANDBOX'
 $('#notice').textContent=duel?(winner?winner+' wins · R to replay':''):dead?'Respawning…':waiting>0?'Wave cleared · +1 heart · '+Math.min(28,regen+2)+' mana/s':''
 $('#fill').style.width=mana+'%';$('#amount').textContent=Math.floor(mana)+' / 100'
}
