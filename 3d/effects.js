'use strict'

const pulses=[]
let halos,spellsparks,windSurface,twistGeometry,powerFlash=0
let shock=0
function fxBatch(geometry,num){
 const b=batch(geometry,num)
 b.material.dispose()
 b.material=new T.MeshBasicMaterial({blending:T.AdditiveBlending,transparent:true,depthWrite:false})
 b.renderOrder=4
 return b
}

function initEffects(){
 halos=fxBatch(new T.TorusGeometry(1,.013,4,56),150)
 spellsparks=fxBatch(ball,950)
 twistGeometry=new T.CylinderGeometry(1,1,1,42,28,true)
 windSurface=new T.ShaderMaterial({
  transparent:true,depthWrite:false,side:T.DoubleSide,
  uniforms:{t:{value:0}},
  vertexShader:`varying vec2 st;
  uniform float t;
  void main(){
   st=uv;
   float h=uv.y;
   vec3 p=position;
   p.y+=.5;
   float r=.135+.36*h+.5*pow(h,4.)+.042*sin(h*12.-t*3.);
   p.xz*=r;
   p.x+=sin(h*5.+t*2.)*h*.18;
   p.z+=cos(h*6.+t*2.)*h*.19;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);
  }`,
  fragmentShader:`varying vec2 st;
  uniform float t;
  void main(){
   float v=st.y;
   float theta=st.x*6.283185;
   float u=theta+v*9.-t*4.7+.3*sin(v*16.-t*3.);
   float veil=.5+.5*sin(u*4.+v*13.);
   float fine=.5+.5*sin(theta*3.+v*93.-t*12.);
   float strand=pow(veil,8.)*.6+pow(fine,20.)*.6;
   float a=(.18+.24*veil+strand)*(1.-smoothstep(.69,1.,v));
   vec3 tint=mix(vec3(.17,.2,.39),vec3(.57,.64,.94),v);
   tint+=vec3(.45,.4,.55)*strand;
   gl_FragColor=vec4(tint,a);
  }`
 })
}
function ring(x,y,z,radius,color,strength=1,tilt=0,heading=0){
 if(halos.count>=halos.instanceMatrix.count)return
 dummy.position.set(x,y,z)
 dummy.rotation.set(Math.PI/2+tilt,heading,0,'YXZ')
 dummy.scale.setScalar(radius)
 dummy.updateMatrix()
 halos.setMatrixAt(halos.count,dummy.matrix)
 halos.setColorAt(halos.count++,new T.Color(color).multiplyScalar(strength))
}
function pulse(point,color,size,duration=.52,kick=0){
 if(pulses.length>=32)pulses.shift()
 pulses.push({p:point.clone(),color,size,life:duration,duration})
 shock=Math.max(shock,Math.min(.14,kick/(1+point.distanceTo(pos)*.16)))
}
function updateEffects(dt){
 shock=Math.max(0,shock-dt*.59)
 powerFlash=Math.max(0,powerFlash-dt)
 if(frozen)return
 for(let i=pulses.length-1;i>=0;i--)if((pulses[i].life-=dt)<=0)pulses.splice(i,1)
 for(const a of attacks){
  a.trail??=[]
  const p=a.o.position
  if(!a.trail.length||p.distanceToSquared(a.trail.at(-1))>.13)a.trail.push(p.clone())
  if(a.trail.length>13)a.trail.shift()
 }
}
function renderPulses(track){
 const t=materialTime
 windSurface.uniforms.t.value=t
 spellsparks.count=halos.count=0
 for(const q of pulses){
  const {p,color}=q,k=q.life/q.duration,f=1-k,r=Math.max(.04,q.size*(1-k*k*k))
  ring(p.x,p.y+.11,p.z,r,color,k*1.6)
  ring(p.x,p.y+.42*f,p.z,r*.86,color,k,.22,1.5)
  bloom(p.x,p.y+.33,p.z,q.size*(2+f),color,2*k*k)
  if(q.size>=2&&k>.48)track(p.clone().add(new V(0,1,0)),q.size*13*k*k,color)
  for(let j=0;j<14;j++){
   const a=j*2.4+q.size,u=r*(.6+.32*(j%3)),s=(j%2?.06:.12)*k
   const y=p.y+Math.sin(Math.PI*.85*f)*r*.23*(j%4)
   instance(spellsparks,color,p.x+Math.sin(a)*u,y,p.z+Math.cos(a)*u,s,2.2*s,s)
  }
 }
 for(const a of attacks){
  if(!a.trail)continue
  const meteor=a.kind==='meteor'
  for(let j=0;j<a.trail.length;j++){
   const k=(j+1)/a.trail.length,p=a.trail[j],r=(meteor?1.18:.48)*k
   instance(spellsparks,k>.65?0xffde50:0xff5d1d,p.x,p.y,p.z,r,r*1.25,r,t)
   if(j%3===0)bloom(p.x,p.y,p.z,r*4.6,0xff792b,k)
  }
 }
 for(const s of storms){
  if(s.r){
   const p=s.o.position
   for(let j=0;j<8;j++)ring(p.x,p.y+(j-4)*.23,p.z,s.r*(.14+.067*j),0xc7a3ff,.69,.4,t*3+j*.43)
   for(let j=0;j<64;j++){
    const angle=j*2.4+t*(4+(j%6)),r=s.r*(.8*(j%13)/13+.12)
    const k=j%3===0?.16:.08
    instance(spellsparks,0xa082ff,p.x+r*Math.cos(angle),p.y+Math.cos(angle)*r*.31,p.z+Math.sin(angle)*r,k,k,k)
   }
  }
 }
 for(const a of tornados){
  const p=a.o.position
  for(let j=0;j<86;j++){
   const u=(t*.51+j*.163)%1,k=j%3===0?.17:.09
   const angle=t*6.3+j*.49-u*5
   const r=(1.4+u*3.5+Math.sin(j*4)*.52)*a.power
   instance(spellsparks,0x86a6ed,p.x+Math.sin(angle)*r,u*11,p.z+Math.cos(angle)*r,k,k*.53,k*2,angle)
  }
  ring(p.x,.19,p.z,a.power*2.1,0x9ea9ff,.6)
 }
 const color=colors[rune??selected]
 if((stroke||rune!==null||held||flying)&&hero.visible){
  const y=pos.y+.14
  const tint=held?0x64faff:flying?0x8cefff:color
  ring(pos.x,y,pos.z,1.13,tint,.9)
  ring(pos.x,y+.03,pos.z,.94,tint,.6)
  for(let j=0;j<8;j++){
   const a=j*TAU/8+t*.9
   const x=pos.x+Math.cos(a)*1.03,z=pos.z+Math.sin(a)*1.03
   instance(spellsparks,tint,x,y+.03,z,.15,.13,.15,t)
  }
 }
 if(held){
  const a=gem.getWorldPosition(new V()),b=held.o.position
  for(let j=0;j<24;j++){
   const fraction=(j/24+clock*.45)%1
   const p=a.clone().lerp(b,fraction)
   p.y+=Math.sin(fraction*Math.PI)*.62
   instance(spellsparks,0x5cfeff,p.x,p.y,p.z,.063,.063,.063)
  }
  bloom(b.x,b.y,b.z,4,0x53eaff,.52)
 }
}
function finishEffects(){
 for(const o of [spellsparks,halos])if(o.count)o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true
}

// A single instanced mesh draws the bolt and its forks. Geometry is reused
// across strikes and only the per-strike instance data needs to be released.
function flashChain(path){
 const o=batch(cube,Math.max(1,path.length*32))
 o.material.dispose();o.material=new T.MeshBasicMaterial()
 const dir=new V(),up=new V(0,0,1)
 function segment(a,b,width,color){
  dummy.position.lerpVectors(a,b,.5)
  dir.subVectors(b,a)
  dummy.scale.set(width,width,dir.length()+.03)
  dummy.quaternion.setFromUnitVectors(up,dir.normalize())
  dummy.updateMatrix()
  o.setMatrixAt(o.count,dummy.matrix)
  o.setColorAt(o.count++,new T.Color(color))
 }
 for(let j=1;j<path.length;j++){
  let prev=path[j-1]
  const len=prev.distanceTo(path[j]),num=clamp(Math.ceil(len*1.6),5,21)
  for(let k=1;k<=num;k++){
   const end=path[j-1].clone().lerp(path[j],k/num)
   if(k<num){
    end.x+=(random()-.5)*1.44
    end.z+=(random()-.5)*1.44
    end.y+=(random()-.5)*.34
   }
   segment(prev,end,k%3===0?.105:.143,0xfffec1)
   if(k%4===1&&k<num){
    const fork=end.clone().add(new V((random()-.5)*2.4,-.88,(random()-.5)*2.4))
    segment(end,fork,.045,0x8fefff)
   }
   prev=end
  }
  pulse(path[j],0xa0edff,1.5,.38,.09)
 }
 storms.push({o,life:.24,r:0})
}
