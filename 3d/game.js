'use strict'
function createVortex(p,power){
  const o=group();o.position.copy(p);o.position.y+=1.3
  for(let n=0;n<6;n++){
   const ring=mesh(o,hoop,0xc59aff,0,n*.65-1.4,0,(.85+n*.55)*power, (.85+n*.55)*power,1,false)
   ring.rotation.set(Math.PI/2+.28,n*.35,0)
  }
  storms.push({o,life:2.2,r:6*power})

}
function makeSlime(a){
  const o=group();o.position.set(6*Math.cos(a),.5,6*Math.sin(a))
  mesh(o,ball,0x72bc46,0,0,0,1.42,1.2,1.42)
  for(const s of [-1,1])mesh(o,cube,0x221737,s*.22,.1,.55,.13,.24,.1)
  mobs.push({o,hp:2,phase:a,cool:0})
 return mobs.at(-1)
}

const $=s=>document.querySelector(s), T=THREE, V=T.Vector3, view=$('#view'),ink=$('#ink'),pen=ink.getContext('2d')
const ctx=view.getContext('webgl2',{antialias:true})||view.getContext('webgl',{antialias:true})
if(!ctx){
 $('#message').innerHTML='WebGL is unavailable. <a style="color:white;pointer-events:auto" href="../index.html">Play in 2D</a>'
 throw Error('WebGL required')
}
const renderer=new T.WebGLRenderer({canvas:view,context:ctx})
const scene=new T.Scene(),camera=new T.PerspectiveCamera(65,1,.08,170)
function resize(){
 ink.width=innerWidth;ink.height=innerHeight
 renderer.setSize(innerWidth,innerHeight)
 renderer.setPixelRatio(Math.min(1,1350/innerWidth))
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix()
}
window.onresize=resize;resize()
const clamp=T.MathUtils.clamp, TAU=Math.PI*2
let seed=14
function random(){return (seed=seed*16807%2147483647)/2147483647}
function group(parent=scene){
 const g=new T.Group();parent.add(g);return g
}
const cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(.5,0),round=new T.SphereGeometry(.5,12,8)
const cone=new T.ConeGeometry(.5,1,9), cylinder=new T.CylinderGeometry(.5,.5,1,12)
const mats=new Map()
function mesh(parent,geo,color,x,y,z,w,h=w,d=w,lit=true){
 const key=color+':'+lit
 if(!mats.has(key))mats.set(key,lit?new T.MeshLambertMaterial({color,flatShading:true}):new T.MeshBasicMaterial({color}))
 const o=new T.Mesh(geo,mats.get(key))
 o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o
}
const hemi=new T.HemisphereLight(0xffe6fa,0xb292da,1.6)
const sun=new T.DirectionalLight(0xffcca0,2.1);sun.position.set(-20,28,-12)
scene.add(hemi,sun)
scene.fog=new T.FogExp2(0xc477a1,.017)
const sky=new T.Mesh(new T.SphereGeometry(130,48,24),new T.ShaderMaterial({
 side:T.BackSide,depthWrite:false,
 vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 v;
 void main(){
 vec3 n=normalize(v);
 vec3 c=mix(vec3(1.,.59,.39),vec3(.56,.27,.59),smoothstep(-.04,.25,n.y));
 c=mix(c,vec3(.12,.08,.31),smoothstep(.11,.53,n.y));
 float d=distance(n,normalize(vec3(.146,.19,-1.)));
 c+=vec3(.36,.21,.08)*exp(-d*9.);
 if(d<.066)c=vec3(1.,.94,.72);
 vec2 uv=vec2(atan(n.z,n.x),n.y)*115.;
 float star=fract(sin(dot(floor(uv),vec2(31.7,19.9)))*4375.);
 if(star>.975&&length(fract(uv)-.5)<.10&&n.y>.09)c+=.68;
 gl_FragColor=vec4(c,1.);
 }`
}))
scene.add(sky)
const dummy=new T.Object3D()
function batch(geo,count){
 const o=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),count)
 o.count=0;o.frustumCulled=false;scene.add(o);return o
}
function instance(o,color,x,y,z,w,h,d,angle=0){
 if(o.count>=o.instanceMatrix.count)return
 dummy.position.set(x,y,z);dummy.rotation.set(0,angle,0);dummy.scale.set(w,h,d);dummy.updateMatrix()
 o.setMatrixAt(o.count,dummy.matrix);o.setColorAt(o.count++,new T.Color(color))
}
const trees=batch(cone,750),trunks=batch(cube,400)
for(let i=0;i<95;i++){
 const a=i*2.4,r=48+random()*36
 instance(trees,0x53436b,Math.sin(a)*r,0,Math.cos(a)*r,24,13+random()*30,24,a)
}
for(let i=0;i<155;i++){
 const a=random()*TAU,r=(24+random()*11)/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)))
 const x=r*Math.sin(a),z=r*Math.cos(a),h=3+random()*9
 instance(trunks,0x44324c,x,1,z,.55,4,.55)
 for(let j=0;j<3;j++)instance(trees,[0x1a3542,0x205050,0x30645a][j],x,h*(.35+j*.2),z,h*(.48-j*.09),h*.6,h*(.48-j*.09),a)
}
const shadowMat=new T.MeshBasicMaterial({color:0x21112e,transparent:true,opacity:.42,depthWrite:false})
function shadow(){
 const o=new T.Mesh(cylinder,shadowMat);o.scale.set(1.35,.012,.85);scene.add(o);return o
}
const hero=group(),shade=shadow(),pos=hero.position
const robe=new T.CylinderGeometry(.28,.54,.94,10)
mesh(hero,robe,0x5325a5,0,.66,0,1)
mesh(hero,cylinder,0xffb450,0,.23,0,1.06,.065,1.06)
mesh(hero,round,0x1a1129,0,1.32,0,.77)
mesh(hero,cylinder,0xb44397,0,1.07,0,.85,.18,.85)
const scarf=mesh(hero,cube,0xd73a76,-.22,.86,.41,.21,.66,.07)
scarf.rotation.z=-.24
const feet=[]
for(const s of [-1,1]){
 feet.push(mesh(hero,cube,0x281638,s*.21,.12,0,.25,.25,.38))
 mesh(hero,ball,0x8144ca,s*.42,.89,0,.4,.58,.46)
 mesh(hero,cube,0xffeb7c,s*.115,1.32,-.36,.06,.12,.04,false)
}
const hat=group(hero);hat.position.y=1.55;hat.rotation.z=.09
mesh(hat,cylinder,0x6428ae,0,0,0,1.55,.105,1.55)
mesh(hat,cone,0x7138c0,0,.51,0,1.08,1.1,1.08).rotation.z=.16
mesh(hat,cylinder,0xf0a03a,0,.16,0,.935,.116,.935)
mesh(hat,cone,0x914cd5,-.19,.91,0,.31,.48,.31).rotation.z=.79
mesh(hero,cylinder,0x6f3e2a,.61,.81,0,.08,1.55,.08)
mesh(hero,cylinder,0xffc463,.61,1.5,0,.17,.15,.17)
const gem=mesh(hero,ball,0x74ffff,.61,1.77,0,.31,.46,.31,false)
const glow=new T.PointLight(0x46eaff,3,3)
gem.add(glow)
const details=batch(cube,8000)
const grass=batch(cone,5500)
const lights=batch(ball,500)
const tiles=new Map(),walls=batch(cube,12000),pick=new T.Raycaster()
let dirty=true
function rebuild(){
 walls.count=details.count=grass.count=lights.count=0
 const savedSeed=seed
 for(const b of tiles.values()){
  const {x,y,z,type}=b
  const color=new T.Color(b.color)
  if(y===-1){
   seed=(b.id+7001)*3181
   let dark=1
   for(let i=1;i<=6;i++)if(at(x-i, i-1,z-i)){dark=.62;break}
   if(at(x,0,z)||at(x,0,z-1)||at(x-1,0,z))dark*=.7
   color.multiplyScalar(dark)
   if(Math.abs(x)>3&&Math.abs(z)>3&&Math.hypot(x,z)>=8&&!at(x,0,z)&&random()<.45){
    for(let j=0;j<3;j++)instance(grass,j?0x659348:0x95af57,x+random()-.5,.1,z+random()-.5,.14,random()*.34+.17,.15)
    if(random()<.15)instance(lights,0xffce61,x,.25,z,.14,.15,.14)
   }
   if(Math.abs(x)===3&&Math.abs(z)>7)instance(details,0xe1ae62,x,.006,z,.07,.01,.79)
  }
  if(type==='rubble'){
   instance(details,0x524252,x+.12,y+.94,z-.09,.69,.18,.55,.24)
   instance(details,0x857085,x-.20,y+.94,z+.16,.47,.20,.48,-.32)
  }
  if(type==='wood'){
   for(let j of [-.41,.41]){
    instance(details,0x66323a,x,y+.5+j,z,1.045,.105,1.045)
    for(let k of [-.41,.41])instance(details,0x733939,x+j,y+.5,z+k,.21,.98,.21)
   }
   for(let j of [-.25,0,.25])instance(details,0x84402e,x+j,y+.5,z,.025,.8,1.01)
  }
  if(type==='stone'&&b.color===0xffb653){
   instance(lights,0xffe299,x,y+.5,z,1.36,1.17,1.36)
   instance(details,0x563145,x,y+.5,z,.09,1,1.44)
   instance(details,0x563145,x,y+.5,z,1.44,1,.09)
  }
  if(type==='stone'&&(y===3||y===6)&&!at(x,y+1,z))instance(details,0xb39aad,x,y+.94,z,1.11,.15,1.11)
  instance(walls,color,x,y+.5,z,.992,.996,.992)
 }
 for(const o of [walls,details,grass,lights])if(o.count)o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true
 seed=savedSeed;dirty=false
}
const stones=[0x655779,0x746583,0x82728c,0x625677,0x79698b]
function stone(){return stones[Math.floor(random()*stones.length)]}
function tower(x,z,h,roof){
 for(let i=-2;i<=2;i++)for(let j=-2;j<=2;j++){
  if(Math.max(Math.abs(i),Math.abs(j))===2){
   for(let y=0;y<h;y++){
    let color=y===h-1||y===3?0xa38c9b:stone()
    if((!i||!j)&&y%4>=1&&y%4<=2)color=0xffb653
    put(x+i,y,z+j,color)
   }
   if(!roof&&(i+j)%2===0)put(x+i,h,z+j,0x95829d)
  }
 }
 if(roof)for(let y=0;y<=6;y++){
  const r=3-Math.ceil(y/2)
  for(let i=-r;i<=r;i++)for(let j=-r;j<=r;j++)
   put(x+i,h+y,z+j,y===6?0xffc159:y%2?0x63316d:0x402359,'roof')
 }
 for(let y=h-2;y>h-6;y--)put(x,y,z+3,y===h-4?0xffb64e:0xb52a54,'cloth')
}
function build(){
 tiles.clear();seed=462
 for(let x=-22;x<=22;x++)for(let z=-22;z<=22;z++){
  const road=Math.abs(x)<4||Math.abs(z)<4||Math.hypot(x,z)<8
  const colors=road?[0x988097,0x88788f,0xa28b99,0x897487]:[0x527559,0x5c8060,0x638656,0x557458]
  put(x,-1,z,colors[Math.floor(random()*4)],'soil')
  if(Math.max(Math.abs(x),Math.abs(z))===22){
   for(let y=0;y<3;y++)put(x,y,z,stone())
   if((x+z)%2===0)put(x,3,z,0xa8939e)
  }
 }
 for(const s of [-1,1]){
  tower(11*s,-11,7,true);tower(16*s,7,6,false)
  for(let x=4;x<=9;x++)for(let y=0;y<5;y++)put(x*s,y,-10,stone())
  for(const z of [-2,6,13])for(let x=5;x<=8;x++)put(x*s,0,z,stone())
 }
 for(let x=-9;x<=9;x++)for(let y=5;y<=6;y++)put(x,y,-10,y===6?0xb5a0a1:stone())
 for(let x=-2;x<=2;x+=2)put(x,7,-10,0xb09ca1)
 for(const [x,z] of [[-5,3],[-6,3],[-5,4],[5,0],[6,0],[6,1],[2,-6],[-9,10],[9,9]]){
  put(x,0,z,0xb36c39,'wood')
  if(!(x%2))put(x,1,z,0xdb8c41,'wood')
 }
 carvePools()
 rebuild()
}
mesh(scene,cube,0x403445,0,-1.56,0,46,1,46)

const keys=new Set(),velocity=new V(),mouse=new T.Vector2(),debris=[],attacks=[],storms=[],mobs=[]
let yaw=0,pitch=.31,zoom=8,mana=100,hp=5,jumps=1,mode=false,wave=0,immune=0,delay=0
let stroke=null,orbit=null,selected=0,rune=null,held=null,clock=0,started=false
const buttons=[...document.querySelectorAll('footer button')],dialog=$('dialog')
const names=['Fireball','Ice Wall','Vortex','Bolt','Meteor','Tornado'],colors=[0xff792f,0x7beaff,0xc383ff,0xfff173,0xff5433,0xa1c7ff]
const clear=o=>scene.remove(o)
function empty(arr){for(const a of arr)if(a.o.parent)clear(a.o);arr.length=0}
function reset(){
 resetPowers();resetMaterials()
 for(const arr of [debris,attacks,storms,mobs])empty(arr)
 build();pos.set(0,6,11);velocity.set(0,0,0);keys.clear()
 yaw=clock=wave=delay=immune=0;pitch=.21;zoom=10;mana=100;hp=5;jumps=1
 started=false;stroke=orbit=rune=held=null;select(0)
 $('#message').textContent=''
 if(mode)spawn()
}
function spawn(){
 wave++
 for(let i=0;i<Math.min(3+wave,11);i++){
  const a=i*2.4
  makeSlime(a)
 }
}
function walk(dt){
 const dir=new V(+keys.has('KeyD')-keys.has('KeyA'),0,+keys.has('KeyS')-keys.has('KeyW'))
 dir.normalize().applyAxisAngle(new V(0,1,0),yaw)
 if(dir.lengthSq())hero.rotation.y=Math.atan2(-dir.x,-dir.z)
 if(flying){
  const rise=Number(keys.has('Space'))-Number(keys.has('ShiftLeft')||keys.has('ShiftRight'))
  velocity.y+=(rise*10-velocity.y)*dt*14
 }else velocity.y-=23*dt
 const wet=!flying&&inWater(pos)
 const sliding=!flying&&at(pos.x,pos.y-.1,pos.z)?.type==='ice'
 const speed=flying?12:wet?4:sliding?9:7
 for(const axis of ['x','z']){
  velocity[axis]+=(dir[axis]*speed-velocity[axis])*dt*(sliding?2.3:12)
  const old=pos[axis]
  pos[axis]=clamp(pos[axis]+velocity[axis]*dt,-21.8,21.8)
  if(blocked(pos.x,pos.y,pos.z)){
   // Step onto rubble while walking, never through a wall or a ceiling.
   const step=at(pos.x+(axis==='x'?.29*Math.sign(velocity.x):0),pos.y+.01,pos.z+(axis==='z'?.29*Math.sign(velocity.z):0))
   const top=step?.y+1
   if(!flying&&step?.type==='rubble'&&velocity.y<=0&&velocity.y>=-1&&top-pos.y<=1.001&&!blocked(pos.x,top,pos.z)){
    pos.y=top;velocity.y=0;jumps=2
   }else{pos[axis]=old;velocity[axis]=0}
  }
 }
 const y=pos.y+velocity.y*dt
 if(y<=-1||blocked(pos.x,y,pos.z)){
  if(velocity.y<0){pos.y=Math.max(-1,Math.round(pos.y));jumps=2}
  velocity.y=0
 }else pos.y=Math.min(y,32)
 shade.position.set(pos.x,floorY(pos.x,pos.z,pos.y+.15)+.02,pos.z)
 const stride=Math.min(1,Math.hypot(velocity.x,velocity.z)/7)
 feet[0].position.z=Math.sin(clock*15)*.22*stride
 feet[1].position.z=-feet[0].position.z
 scarf.rotation.x=-.18-stride*.7+Math.sin(clock*8)*.14
 hat.rotation.z=.09+Math.sin(clock*15)*stride*.045
 gem.rotation.y+=dt*3
}
function follow(){
 const focus=pos.clone().add(new V(0,1.3+Math.min(2.45,zoom*.245)*Math.cos(pitch),0))
 const dir=new V(Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),Math.cos(yaw)*Math.cos(pitch))
 let length=zoom
 for(let d=.6;d<zoom;d+=.22){
  const v=focus.clone().addScaledVector(dir,d)
  if(at(v.x,v.y,v.z)){length=Math.max(.4,d-.32);break}
 }
 hero.visible=length>1.35
 camera.position.copy(focus).addScaledVector(dir,length);camera.lookAt(focus)
 camera.updateMatrixWorld();sky.position.copy(camera.position)
}
let aimNormal=new V(0,1,0)
function aim(x=mouse.x,y=mouse.y){
 pick.setFromCamera({x:x/innerWidth*2-1,y:1-y/innerHeight*2},camera)
 const hit=pick.intersectObjects(mobs.map(m=>m.o),true)[0]
 aimNormal.set(0,1,0);aimTile=null
 const block=traceVoxels(pick.ray.origin,pick.ray.direction,hit?.distance??85)
 if(pick.ray.direction.y<-.001){
  const d=(-.12-pick.ray.origin.y)/pick.ray.direction.y
  if(d>0&&d<(block?.distance??hit?.distance??85)){
   const p=pick.ray.at(d,new V())
   if(poolAt(p.x,p.z)!==undefined)return p
  }
 }
 if(block){
  aimTile=block.tile;aimNormal.copy(block.normal)
  return block.point.addScaledVector(aimNormal,.01)
 }
 if(hit)return hit.point.clone()
 const v=pick.ray.at(26,new V())
 v.y=clamp(v.y,-1,17);v.x=clamp(v.x,-22,22);v.z=clamp(v.z,-22,22);return v
}
// Keep physics transforms separate from the two shared render batches.
const rubble=batch(cube,420),sparks=batch(cube,420)
sparks.material.dispose();sparks.material=new T.MeshBasicMaterial()
function drawDebris(){
 if(dirty)rebuild()
 rubble.count=sparks.count=0
 for(const b of debris){
  const o=b.solid?rubble:sparks
  b.o.updateMatrix()
  o.setMatrixAt(o.count,b.o.matrix)
  o.setColorAt(o.count++,new T.Color(b.arranged?0x80faff:b===held?0xffd864:b.color))
 }
 for(const o of [rubble,sparks])if(o.count)o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true
}
function fragments(p,color,count=1,solid=false){
 for(let i=0;i<count;i++){
  if(debris.length>=420){debris.splice(debris[0]===held?1:0,1)}
  const size=solid?.46:.16
  const o=new T.Object3D()
  o.position.copy(p);o.scale.setScalar(size)
  debris.push({o,color,v:new V(random()*8-4,random()*8+2,random()*8-4),life:solid?25:.6,solid})
 }
}
function breakTile(b){
 if(b.y===bed)fluidDirty=true
 fires.delete(b.id);tiles.delete(b.id);dirty=true
 fragments(new V(b.x,b.y+.5,b.z),b.color,1,true)
}
function breakArea(p,r){
 for(const b of tiles.values())if((b.x-p.x)**2+(b.y+.5-p.y)**2+(b.z-p.z)**2<r*r)breakTile(b)
 collapse()
}
function hit(m){
 if(m.hp<=0)return
 fragments(m.o.position,0x94ff59,7)
 if(--m.hp<=0){clear(m.o);mana=Math.min(100,mana+6)}
}
function burst(p,r,kind){
 if(kind)heatImpact(p,r,kind==='meteor')
 else breakArea(p,r)
 for(const m of mobs)if(m.o.position.distanceTo(p)<r+1)hit(m)
 for(const b of debris){
  const d=b.o.position.clone().sub(p)
  if(d.length()<r+1)b.v.add(d.normalize().multiplyScalar(9))
 }
 if(pos.distanceTo(p)<r){velocity.y=9;velocity.x+=5*(pos.x-p.x);velocity.z+=5*(pos.z-p.z)}
 fragments(p,0xffac37,24)
}
const hoop=new T.TorusGeometry(1,.025,5,40)
function spell(i,p,power){
 if(i===5)return tornado(p,power)
 const x=Math.round(p.x),z=Math.round(p.z)
 if(i===0||i===4){
  const meteor=i===4, start=meteor?p.clone().add(new V(0,21,0)):pos.clone().add(new V(0,1.5,0))
  const o=mesh(scene,ball,colors[i],start.x,start.y,start.z,meteor?1.65:.57,meteor?1.65:.57,meteor?1.65:.57,false)
  attacks.push({o,p,r:(meteor?4:2.35)*power,speed:meteor?26:34})
 }else if(i===1){
  const waterHit=inWater(p)
  freezeArea(p,power)
  if(waterHit)return
  const axis=Math.abs(Math.cos(yaw))>.7?'x':'z'
  for(let j=-2;j<=2;j++){
   const a=clamp(x+(axis==='x'?j:0),-22,22),b=clamp(z+(axis==='z'?j:0),-22,22)
   const bottom=floorY(a,b,p.y+1)
   for(let k=bottom;k<Math.min(19,bottom+Math.round(4*power)-Math.floor(Math.abs(j)/2));k++){
    if(overlapsWizard(a,k,b))continue
    if(!at(a,k,b))put(a,k,b,k%2?0x69dfff:0x9befff,'ice')
   }
  }
 }else if(i===2){
  breakArea(p,3.4*power)
  createVortex(p,power)
 }else{
  const conductor=electrify(p)
  if(conductor===null)breakArea(p,1.5*power)
  const path=[p.clone().add(new V(0,22,0)),p]
  const pool=[]
  for(const m of mobs)if(m.hp>0){
   const p=m.o.position
   if(conductor!==null&&p.y<1.2&&poolAt(p.x,p.z)===conductor){
    hit(m);m.cool=1.7;path.push(p.clone())
   }else pool.push(m)
  }
  while(pool.length&&path.length<6){
   const last=path.at(-1),distance=m=>last.distanceTo(m.o.position)
   pool.sort((a,b)=>distance(a)-distance(b))
   if(distance(pool[0])>7*power)break
   const m=pool.shift();hit(m);path.push(m.o.position.clone())
  }
  const o=group()
  for(let j=1;j<path.length;j++){
   let prev=path[j-1]
   for(let k=1;k<=9;k++){
    const end=path[j-1].clone().lerp(path[j],k/9)
    if(k<9)end.x+=random()*1.4-.7
    const mid=end.clone().lerp(prev,.5)
    const line=mesh(o,cube,0xfffaac,mid.x,mid.y,mid.z,.13,.13,prev.distanceTo(end)+.08,false)
    line.lookAt(end);prev=end
   }
  }
  storms.push({o,life:.28,r:0})
 }
}

function update(dt){
 clock+=dt
 if(!frozen)immune-=dt
 mana=Math.min(100,mana+dt*13)
 walk(dt);steerHeld(dt)
 if(frozen)return
 updateTornados(dt);advanceChunks(dt);tickMaterials(dt)
 for(const a of attacks){
  const p=a.o.position,d=a.p.clone().sub(p)
  p.addScaledVector(d.normalize(),Math.min(a.speed*dt,p.distanceTo(a.p)))
  a.o.rotation.x+=dt*6
  if(p.distanceTo(a.p)<.08||at(p.x,p.y,p.z)||mobs.some(m=>m.o.position.distanceTo(p)<.69)){
   burst(p,a.r,a.speed===26?'meteor':'fire');a.done=true;clear(a.o)
  }else if(random()<.65)fragments(p,0xffb538)
 }
 for(let i=attacks.length-1;i>=0;i--)if(attacks[i].done)attacks.splice(i,1)
 for(let i=storms.length-1;i>=0;i--){
  const s=storms[i];s.life-=dt
  if(s.r){
   s.o.rotation.y+=dt*5
   for(const b of debris){
    const d=s.o.position.clone().sub(b.o.position)
    if(d.length()<s.r)b.v.addScaledVector(new V(d.x*7+d.z*10,15+d.y*9,d.z*7-d.x*10),dt*3).multiplyScalar(1-4*dt)
   }
   for(const m of mobs){
    const d=s.o.position.clone().sub(m.o.position)
    if(d.length()<s.r){
     m.o.position.addScaledVector(new V(d.z*4+d.x,0,-d.x*4+d.z),dt)
     if(m.cool<=0){hit(m);m.cool=.65}
    }
   }
   if(pos.distanceTo(s.o.position)<s.r)velocity.y=Math.max(velocity.y,5)
  }
  if(s.life<0){clear(s.o);storms.splice(i,1)}
 }
 const impacts=[]
 for(let i=debris.length-1;i>=0;i--){
  const b=debris[i],p=b.o.position
  if(b===held)continue
  b.life-=dt;b.v.y-=18*dt
  p.addScaledVector(b.v,dt)
  if(b.solid&&!b.thrown)rebound(b,dt)
  if(b.v.lengthSq()>1){b.o.rotation.x+=dt*4;b.o.rotation.z+=dt*3}
  if(b.thrown&&b.life>0){
   const m=mobs.find(m=>m.o.position.distanceTo(p)<1)
   if(m){hit(m);b.life=0}
   if(at(p.x,p.y,p.z)){b.thrown=false;impacts.push(p.clone());b.life=0}
  }
  const ground=floorY(p.x,p.z,p.y+.48)+.22
  if(p.y<ground&&b.v.y<=0){
   p.y=ground;b.v.x*=.8;b.v.z*=.8;b.v.y*=-.28
  }
  if(b.life<=0||Math.abs(p.x)>29||Math.abs(p.z)>29)debris.splice(i,1)
 }
 if(impacts.length){
  for(const b of tiles.values())if(impacts.some(p=>(b.x-p.x)**2+(b.y+.5-p.y)**2+(b.z-p.z)**2<1.4))breakTile(b)
  collapse()
 }
 for(let i=mobs.length-1;i>=0;i--){
  const m=mobs[i],p=m.o.position,d=pos.clone().sub(p)
  if(!m.hp){mobs.splice(i,1);continue}
  m.cool-=dt;m.o.lookAt(pos.x,p.y,pos.z)
  if(m.chill>0){m.chill-=dt;continue}
  const jump=Math.max(0,Math.sin(clock*4+m.phase))
  if(started&&jump>0)p.addScaledVector(d.setY(0).normalize(),dt*(4+wave*.25))
  p.y=floorY(p.x,p.z)+.5+jump
  if(started&&p.distanceTo(pos)<1.3&&immune<=0){
   hp--;immune=1.4;velocity.y=6
   if(!hp){$('#message').textContent='Fallen · Press R to restart';keys.clear()}
  }
 }
 if(mode&&!mobs.length&&(delay+=dt)>2){delay=0;hp=Math.min(5,hp+1);spawn()}
}
function select(i){
 selected=i;buttons.forEach((b,j)=>b.classList.toggle('active',j===i))
}
function gesture(){
 if(!stroke)return [selected,mouse.x,mouse.y,1]
 const a=stroke[0],b=stroke.at(-1)
 let l=Infinity,t=Infinity,r=-Infinity,u=-Infinity
 for(const p of stroke){l=Math.min(l,p.x);r=Math.max(r,p.x);t=Math.min(t,p.y);u=Math.max(u,p.y)}
 const size=Math.hypot(r-l,u-t),power=clamp(.75+size/500,.85,1.75)
 if(size<14)return [selected,b.x,b.y,1]
 let winding=0
 for(let j=1;j<stroke.length;j++){
  const angle=v=>Math.atan2(v.y-(u+t)/2,v.x-(l+r)/2)
  const d=angle(stroke[j])-angle(stroke[j-1])
  winding+=Math.atan2(Math.sin(d),Math.cos(d))
 }
 if(Math.abs(winding)>TAU*1.42)return [5,(l+r)/2,(t+u)/2,power]
 if(a.distanceTo(b)<size*.38&&Math.min(r-l,u-t)>size*.24)return [2,(l+r)/2,(t+u)/2,power]
 if(r-l>16&&u-t>16){
  const sign=Math.sign(b.x-a.x)
  let across=false
  for(const p of stroke){
   if((p.x-a.x)*sign>(r-l)*.65&&Math.abs(p.y-a.y)<(u-t)*.35)across=true
   if(across&&(b.x-p.x)*sign>(r-l)*.6&&Math.abs(p.y-b.y)<(u-t)*.35)return [3,b.x,b.y,power]
  }
  if(u-Math.max(a.y,b.y)>(u-t)*.52)return [4,(l+r)/2,u,power]
  if(Math.min(a.y,b.y)-t>(u-t)*.52)return [1,(l+r)/2,u,power]
 }
 return [0,b.x,b.y,power]
}
const cost=(i,p)=>Math.round([10,20,25,18,35,40][i]*p)+(rune===null?0:15)
function cast(){
 const [i,x,y,p]=gesture(),n=cost(i,p)
 if(mana<n||!hp)return
 started=true;mana-=n
 const point=aim(x,y)
 if(rune!==null&&rune!==i)spell(rune,point,p)
 spell(i,point,rune===i?p*1.55:p);rune=null
}
buttons.forEach((b,i)=>b.onclick=()=>select(i))
$('#mode').onclick=()=>{mode=!mode;$('#mode').textContent=mode?'Sandbox':'Survival';reset()}
$('#reset').onclick=reset
$('#help').onclick=()=>{keys.clear();stroke=orbit=null;dialog.showModal()}
$('dialog button').onclick=()=>dialog.close()
window.onkeydown=e=>{
 if(dialog.open||e.repeat)return
 if(e.code==='Space')e.preventDefault()
 if(e.code==='KeyR')return reset()
 if(e.code==='KeyH'||e.code==='Escape')return $('#help').click()
 if(!hp)return
 keys.add(e.code)
 if(['KeyW','KeyA','KeyS','KeyD','Space'].includes(e.code))started=true
 if(e.code==='KeyP')$('#perf').hidden=!$('#perf').hidden
 if(e.code==='KeyV')blink()
 if(e.code==='KeyG')$('#fly').click()
 if(e.code==='Space'&&!flying&&jumps>0){jumps--;velocity.y=9}
 if(e.code==='KeyF')rune=rune===null?selected:null
 if(e.code==='KeyE')lift()
 if(e.code==='KeyT')toggleTime()
 if(e.code==='KeyB')arrange()
 if(e.code==='KeyX')dropHeld()
}
window.onkeyup=e=>keys.delete(e.code)
window.onblur=()=>{stroke=orbit=null;keys.clear()}
view.oncontextmenu=e=>e.preventDefault()
view.onwheel=e=>{if(held){reach=clamp(reach+e.deltaY*.012,3,42);return}zoom=clamp(zoom+e.deltaY*.012,3,15)}
view.onpointerdown=e=>{
 if(stroke||orbit||!hp)return
 view.setPointerCapture(e.pointerId);mouse.set(e.clientX,e.clientY)
 if(e.button===2)orbit=mouse.clone()
 else if(!e.button)stroke=[mouse.clone()]
}
view.onpointermove=e=>{
 mouse.set(e.clientX,e.clientY)
 if(orbit){
  yaw-=(mouse.x-orbit.x)*.006
  pitch=clamp(pitch+(mouse.y-orbit.y)*.005,.05,1.3);orbit.copy(mouse)
 }else if(stroke)stroke.push(mouse.clone())
}
view.onpointercancel=()=>{stroke=orbit=null}
view.onpointerup=e=>{
 if(stroke){mouse.set(e.clientX,e.clientY);stroke.push(mouse.clone());cast()}
 stroke=orbit=null
}
const marker=mesh(scene,hoop,0xffffff,0,0,0,1,1,1,false)
marker.rotation.x=Math.PI/2
function hud(){
 drawDebris();drawMaterials()
 const [i,x,y,p]=gesture(),price=cost(i,p)
 marker.visible=!held&&!orbit&&hp>0
 marker.position.copy(aim(x,y));marker.position.addScaledVector(aimNormal,.055)
 marker.quaternion.setFromUnitVectors(new V(0,0,1),aimNormal)
 marker.scale.setScalar([2.35,2,3.4,1.5,4,2.1][i]*p)
 marker.material.color.setHex(mana<price?0xff1234:colors[i])
 pen.clearRect(0,0,ink.width,ink.height)
 pen.lineWidth=2;pen.strokeStyle=mana<price?'#ff4359':'#fff6c4';pen.shadowColor='#3b1b56';pen.shadowBlur=5
 if(stroke){pen.beginPath();for(const v of stroke)pen.lineTo(v.x,v.y);pen.stroke()}
 if(!orbit){pen.beginPath();pen.arc(x,y,6,0,TAU);pen.stroke()}
 $('#fly').classList.toggle('active',flying)
 $('#time').classList.toggle('active',frozen)
 $('#fly').textContent=flying?'G · Land':'G · Fly'
 $('#time').textContent=frozen?'T · Resume':'T · Freeze'
 $('#hp').textContent='♥'.repeat(hp)+'♡'.repeat(5-hp)
 $('#mana').textContent=Math.floor(mana)+' MP'
 $('#fill').style.width=mana+'%'
 $('#status').textContent=mode?'WAVE '+wave+' · '+mobs.length+' LEFT':'SANDBOX'
 if(frozen)$('#status').textContent='TIME FROZEN · T RESUME'
 if(flying)$('#status').textContent+=' · FLIGHT'
 $('#hint').textContent=held?'E throw · Scroll reach · Q rotate · X drop':stroke||rune!==null?(rune===null?'':names[rune]+' + ')+names[i]+' · '+price+' MP':frozen?'B arrange rubble · E queue throw · T release':flying?'Space up · Shift down · Right-drag orbit · E grab':'WASD move · Right-drag orbit · Draw or click · E grab · F fuse'
}
bindWorld()
$('#fly').onclick=()=>{if(hp&&!dialog.open){flying=!flying;velocity.y=flying?4:0}}
$('#time').onclick=()=>{if(hp&&!dialog.open)toggleTime()}
mouse.set(innerWidth*.5,innerHeight*.47)
reset()
let last=performance.now(),sampleStart=last,frames=0
function frame(ms){
 const delta=Math.max(0,Math.min(.08,(ms-last)/1000));last=ms
 if(!dialog.open){
  let left=delta*(stroke?.28:1)
  while(left>0&&hp){const dt=Math.min(left,1/90);update(dt);left-=dt}
  follow();hud();renderer.render(scene,camera)
  frames++
  if(ms-sampleStart>=600){
   $('#perf').textContent=Math.round(1000*frames/(ms-sampleStart))+' fps · '+renderer.info.render.calls+' draws · '+tiles.size+' blocks · '+debris.length+' fragments'
   sampleStart=ms;frames=0
  }
 }
 requestAnimationFrame(frame)
}
frame(last)

