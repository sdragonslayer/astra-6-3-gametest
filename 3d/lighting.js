'use strict'

const lamps=[]
let flares,flashes,dust,twinkles
let shadowsEnabled=true

// One pool of camera-facing lights handles windows, sparks and spell glow.
// These share geometry and depth testing so a wall can occult the effect.
function haloBatch(capacity,mode){
 const geometry=new T.PlaneGeometry(1,1)
 const material=new T.ShaderMaterial({
  vertexShader:`
   varying vec2 st;
   varying vec3 tint;
   void main(){
    st=uv*2.-1.;
    tint=instanceColor;
    vec4 center=modelViewMatrix*instanceMatrix[3];
    center.xy+=position.xy*vec2(instanceMatrix[0][0],instanceMatrix[1][1]);
    center.z+=min(.24,-center.z*.012);
    gl_Position=projectionMatrix*center;
   }`,
  fragmentShader:`
   varying vec2 st;
   varying vec3 tint;
   void main(){
    float d=length(st);
    float a=max(0.,1.-d);
    float halo=a*a*a;
    ${mode==='star'?'halo+=exp(-abs(st.x)*60.-abs(st.y)*4.)+exp(-abs(st.y)*60.-abs(st.x)*4.);':''}
    gl_FragColor=vec4(tint,halo);
   }`,
  depthWrite:false,transparent:true,blending:T.AdditiveBlending
 })
 const o=new T.InstancedMesh(geometry,material,capacity)
 o.count=0;o.renderOrder=5;o.frustumCulled=false;scene.add(o)
 return o
}
function initLighting(){
 flares=haloBatch(320)
 twinkles=haloBatch(300,'star')
 dust=batch(ball,200)
 dust.material.dispose();dust.material=new T.MeshBasicMaterial()
 const light=new T.PointLight(0xff7a26,0,10,1.55)
 scene.add(light)
 flashes=light
 renderer.shadowMap.type=T.PCFShadowMap
 renderer.shadowMap.autoUpdate=false
 sun.shadow.mapSize.set(1024,1024)
 sun.shadow.camera.left=-34;sun.shadow.camera.right=34
 sun.shadow.camera.top=32;sun.shadow.camera.bottom=-32
 sun.shadow.camera.near=.3;sun.shadow.camera.far=100
 sun.position.set(-43,48,-31)
 sun.shadow.bias=-.0004
 sun.shadow.normalBias=.037
 sun.shadow.camera.updateProjectionMatrix()
 walls.castShadow=walls.receiveShadow=true
 details.castShadow=details.receiveShadow=true
 grass.receiveShadow=true
 setLighting(true)
}
function setLighting(enable){
 shadowsEnabled=enable
 renderer.shadowMap.enabled=enable;sun.castShadow=enable
 renderer.shadowMap.needsUpdate=true
}
function collectLamps(){
 lamps.length=0
 for(const b of tiles.values()){
  const {x,y,z}=b
  if(b.type==='lantern'){
   lamps.push({x,y:y+.5,z,large:true})
  }else if(b.color===0xffb653&&b.type==='stone'){
   for(const [i,k] of [[0,1],[1,0],[-1,0],[0,-1]]){
    if(!at(x+i,y,z+k))lamps.push({x:x+.59*i,y:y+.5,z:z+.59*k,large:false})
   }
  }
 }
 renderer.shadowMap.needsUpdate=true
}
function warmthAt(x,y,z){
 let light=0
 for(const l of lamps){
  const dx=l.x-x,dy=l.y-y,dz=l.z-z
  const rr=dx*dx+dy*dy+dz*dz
  if(rr>30)continue
  const fade=1-rr/30
  light+=(l.large?1.65:.55)*fade*fade/(1+rr)
 }
 return light
}
function bloom(x,y,z,size,color,power=1,h=size){
 const c=new T.Color(color).multiplyScalar(power)
 instance(flares,c,x,y,z,size,h,1)
}
function shimmer(x,y,z,size,color){
 instance(twinkles,color,x,y,z,size,size,1)
}
function lightingPass(){
 const t=materialTime
 flares.count=twinkles.count=dust.count=0
 for(const lamp of lamps){
  const {x,y,z,large}=lamp
  if(large){
   // A lantern's emitting surface is on the outside of the glass.
   const f=camera.position.clone().sub(new V(x,y,z)).normalize()
   const k=.62/Math.max(Math.abs(f.x),Math.abs(f.y),Math.abs(f.z))
   bloom(x+f.x*k,y+f.y*k,z+f.z*k,5.8,0xff9030,.58+Math.sin(t*5+x)*.048)
   bloom(x+f.x*k,y+f.y*k,z+f.z*k,2.45,0xffbf5a,.5)
   shimmer(x,y+.95,z,.7,0xffd994)
  }else bloom(x,y,z,3.75,0xff812a,.54)
 }
 // Slowly rising fireflies mark the edges of the paths.
 for(let j=0;j<96;j++){
  const x=(j%2?1:-1)*(3.6+Math.pow(Math.sin(j*84),2)*14)+Math.cos(t*.45+j)
  const z=Math.sin(j*9.137)*17+.45*Math.sin(t*.63+j)
  const y=.36+Math.pow(Math.cos(t*.38+j*3.1),2)*2.55
  const s=.018+.055*(.5+.5*Math.sin(t*2.3+j*6.94))
  if(!at(x,y,z)){
   instance(dust,j%4===0?0x7ef9ff:0xffda80,x,y,z,s,s,s)
   bloom(x,y,z,s*9,j%4===0?0x55caff:0xffaa43,.8)
  }
 }
 const tip=gem.getWorldPosition(new V())
 if(hero.visible){
  bloom(tip.x,tip.y,tip.z,1.9,gem.material.color,1.3)
  shimmer(tip.x,tip.y,tip.z,.87,0x57faff)
 }
 flashes.intensity=0
 let priority=Infinity
 function track(p,power,color){
  const d=camera.position.distanceToSquared(p)/power
  if(d>=priority)return
  priority=d;flashes.position.copy(p);flashes.color.setHex(color);flashes.intensity=power
 }
 for(const a of attacks){
  const p=a.o.position
  bloom(p.x,p.y,p.z,a.r*2.4,0xff6330,1.8)
  track(p,a.r*5,0xff7327)
 }
 for(const s of storms){
  if(!s.r)continue
  const p=s.o.position
  track(p,17,0xb157ff)
  bloom(p.x,p.y,p.z,8,0xab5cf5,1.15)
 }
 for(const id of fires.keys()){
  const b=tiles.get(id)
  if(!b)continue
  const p=new V(b.x,b.y+1.25,b.z)
  track(p,12+Math.sin(t*12+id)*2,0xff7b23)
  bloom(p.x,p.y,p.z,5,0xff7119,.95)
 }
 return track
}
function finishLighting(){
 for(const b of [flares,twinkles,dust]){
  if(b.count)b.instanceMatrix.needsUpdate=b.instanceColor.needsUpdate=true
 }
}
