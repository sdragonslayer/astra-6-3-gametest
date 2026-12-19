'use strict'

const blueprint=new Map(),reconstruction=new Map()
let ward=null,wardSurface,ghostBlocks
function initWards(){
 const material=new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  uniforms:{time:{value:0},strength:{value:0},color:{value:new T.Color()}},
  vertexShader:`varying vec3 eye;
  varying vec3 n;
  varying vec2 st;
  void main(){
   st=uv;
   vec4 v=modelViewMatrix*vec4(position,1.);
   gl_Position=projectionMatrix*v;
   n=normalMatrix*normal;
   eye=-v.xyz;
  }`,
  fragmentShader:`varying vec3 eye;
  varying vec3 n;
  varying vec2 st;
  uniform float strength;
  uniform float time;
  uniform vec3 color;
  void main(){
   float rim=pow(1.-abs(dot(normalize(eye),normalize(n))),2.);
   vec2 p=vec2(st.x*24.,st.y*12.+time*.22);
   float diamond=abs(fract(p.x)*2.-1.)+abs(fract(p.y)*2.-1.);
   float grid=1.-smoothstep(.005,.055,abs(diamond-1.));
   float pulse=pow(max(0.,cos(st.y*10.-time*3.)),12.);
   float light=rim*.49+grid*(.047+pulse*.085);
   gl_FragColor=vec4(color,light*strength);
  }`
 })
 wardSurface=new T.Mesh(new T.SphereGeometry(1,36,22),material)
 wardSurface.visible=false;scene.add(wardSurface)
 ghostBlocks=batch(cube,720)
 ghostBlocks.material.dispose()
 ghostBlocks.material=new T.MeshBasicMaterial({transparent:true,opacity:.45,depthWrite:false})
}
function resetWards(){
 ward=null;reconstruction.clear();blueprint.clear()
}
function raiseWard(power,element=null){
 ward={radius:2.28*Math.sqrt(power),life:5.4*power,element,flash:0}
 pulse(pos,0x86ffff,ward.radius,.46)
}
function repel(point,velocity,margin,amount=19){
 if(!ward)return false
 const away=point.clone().sub(pos);away.y-=1
 const d=away.length()
 if(d>ward.radius+margin||d<.0001)return false
 away.divideScalar(d)
 const speed=away.dot(velocity)
 if(speed>0)return false
 velocity.addScaledVector(away,Math.max(amount,-speed)-speed)
 ward.flash=.26
 return true
}
function protect(dt){
 if(!ward)return
 ward.life-=dt
 if(ward.life<=0){ward=null;return}
 ward.flash=Math.max(0,ward.flash-dt)
 for(const e of embersInFlight){
  if(e.reflected)continue
  if(repel(e.p,e.v,0,14)){
   e.reflected=true
   pulse(e.p,0x96faff,1.1,.3)
   cue('shield')
  }
 }
 for(const b of debris)if(b.solid&&b!==held&&!b.thrown&&repel(b.o.position,b.v,.1,14))b.thrown=true
 for(const b of chunks)if(b!==held&&!b.thrown&&repel(b.o.position,b.v,Math.min(2,b.o.boundingSphere.radius))){
  b.thrown=true;b.spin=2
 }
 for(const m of mobs){
  if(!m.hp||m.stun>0||m===held||m.air)continue
  const p=m.o.position,dir=p.clone().sub(pos);dir.y-=1
  if(dir.length()>ward.radius+bestiary[m.kind].radius*.25)continue
  ward.flash=.22;cue('shield')
  m.dash=m.charge=0;m.stun=.56
  if(m.kind!=='bat')dir.y=0
  if(dir.lengthSq()<.01)dir.z=-1
  m.push=dir.normalize().multiplyScalar(m.boss?9:22)
  if(ward.element===1)m.chill=1.2
  if(ward.element===0||ward.element===4||ward.element===3)hit(m)
  pulse(p,0x85eaff,1.2,.36)
 }
}
function canRestore(b){
 const {x,y,z}=b
 if(overlapsWizard(x,y,z))return false
 for(const m of mobs){
  const p=m.o.position
  if(Math.abs(x-p.x)<.88&&Math.abs(z-p.z)<.88&&Math.abs(y+.5-p.y)<bestiary[m.kind].center+.48)return false
 }
 const old=tiles.get(b.id)
 return !old||old.type==='rubble'&&old.type!==b.type
}
// Reconstruct the same cells and materials as the original map, in expanding
// rings. The second occupancy check protects anyone walking into the spell.
function mend(point,power){
 const radius=5.3*power
 let count=0
 for(const b of blueprint.values()){
  const d=Math.hypot(point.x-b.x,point.y-b.y-.5,point.z-b.z)
  if(d>radius)continue
  if(fires.delete(b.id)){steam(b.x,b.y+1,b.z);count++}
  if(reconstruction.has(b.id)||!canRestore(b)||reconstruction.size>=700)continue
  reconstruction.set(b.id,.22+d*.105)
  count++
 }
 pulse(point,0x7cffe0,radius,.71)
 if(!count)notifyWorld('No damage in reach')
 return count
}
function rebuildSpell(dt){
 if(!reconstruction.size)return
 let changed=false
 for(const [id,life] of reconstruction){
  if(life>dt){reconstruction.set(id,life-dt);continue}
  reconstruction.delete(id)
  const b=blueprint.get(id)
  if(!b||!canRestore(b))continue
  put(b.x,b.y,b.z,b.color,b.type)
  changed=true
 }
 if(changed&&!reconstruction.size)collapse()
}
function drawWards(){
 wardSurface.visible=!!ward
 if(ward){
  const p=wardSurface.position.copy(pos);p.y+=1
  const life=clamp(ward.life*3,0,1),radius=ward.radius
  const color=ward.element!==null?colors[ward.element]:0x72efff
  wardSurface.scale.setScalar(radius)
  const u=wardSurface.material.uniforms
  u.time.value=materialTime;u.strength.value=(.77+ward.flash*3)*life;u.color.value.setHex(color)
  ring(p.x,p.y,p.z,radius,color,life*.83,.36,materialTime)
  ring(p.x,p.y,p.z,radius,color,life*.53,-.36,-materialTime)
  for(let j=0;j<12;j++){
   const angle=materialTime*1.3+j*TAU/12
   shimmer(p.x+Math.cos(angle)*radius,p.y+.52*Math.sin(angle*2),p.z+Math.sin(angle)*radius,.32*life,color)
  }
 }
 ghostBlocks.count=0
 for(const [id,life] of reconstruction){
  if(life>.35)continue
  const b=blueprint.get(id)
  if(!b)continue
  const size=1-life*2.33
  instance(ghostBlocks,0x67ffda,b.x,b.y+.5+life*3,b.z,size,size,size,life*3)
  if(ghostBlocks.count<=40)shimmer(b.x,b.y+1.4+life,b.z,.5,0xc2ffff)
 }
 if(ghostBlocks.count)ghostBlocks.instanceMatrix.needsUpdate=ghostBlocks.instanceColor.needsUpdate=true
}
