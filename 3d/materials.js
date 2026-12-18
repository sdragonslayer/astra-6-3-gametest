'use strict'

// Water flows into connected craters and beneath a frozen surface.
// Characters and lightning touch only exposed water.
const springs=[[-12,-2],[12,-2]]
const water=new Map(), fires=new Map(), chargedPools=new Map()
const vapor=[]
let fluidDirty=true, materialTime=0, fluids, foam, fireMesh, smokeMesh, embers
function initMaterials() {
  fluids=batch(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),2025)
  foam=batch(cube,4096)
  fireMesh=batch(ball,960)
  smokeMesh=batch(ball,550)
  embers=batch(cube,650)
  for(const o of [foam,fireMesh,smokeMesh,embers]){
    o.material.dispose()
    o.material=new T.MeshBasicMaterial()
  }
  fluids.material.dispose()
  fluids.material=new T.ShaderMaterial({
    uniforms:{t:{value:0},charge:{value:new T.Vector2()}},
    vertexShader:`
      varying vec3 atPoint;
      varying float live;
      uniform float t;
      uniform vec2 charge;
      void main(){
        vec4 p=instanceMatrix*vec4(position,1.);
        live=dot(instanceColor.xy,charge);
        atPoint=p.xyz;
        gl_Position=projectionMatrix*viewMatrix*p;
      }`,
    fragmentShader:`
      varying vec3 atPoint;
      varying float live;
      uniform float t;
      void main(){
        vec2 p=atPoint.xz;
        float wav=sin(p.y*6.+t*2.+cos(p.x*2.+t))+sin(p.y*11.-t*2.+sin(p.x*1.4+t));
        float facing=clamp(1.-normalize(cameraPosition-atPoint).y,0.,1.);
        vec3 base=mix(vec3(.07,.34,.48),vec3(.22,.63,.76),.33+wav*.16);
        base=mix(base,vec3(.80,.64,.87),facing*facing*.83);
        base+=smoothstep(1.7,1.95,wav)*vec3(.49,.36,.28);
        float arc=sin(p.x*9.+sin(t*22.+p.y*8.)+p.y*12.);
        gl_FragColor=vec4(mix(base,vec3(1.,.96,.56),live*(.27+.72*smoothstep(.64,.98,arc))),1.);
      }`
  })
  smokeMesh.material.transparent=true
  smokeMesh.material.opacity=.4
  smokeMesh.material.depthWrite=false
}
function resetMaterials(){
  if(!fluids)initMaterials()
  water.clear();fires.clear();chargedPools.clear()
  vapor.length=materialTime=0;fluidDirty=true
}
function carvePools(){
  for(const [x,z] of springs) {
    for(let dx=-4;dx<=4;dx++)for(let dz=-6;dz<=6;dz++){
      const a=x+dx,c=z+dz
      if((dx/3.6)**2+(dz/5.6)**2<=1&&!at(a,0,c))tiles.delete(key(a,bed,c))
    }
  }
  fluidDirty=true
}
function poolAt(x,z){
  if(fluidDirty)flowWater()
  x=Math.round(x);z=Math.round(z)
  return inside(x,bed,z)?water.get(key(x,bed,z))?.pool:undefined
}
function flowWater(){
  fluidDirty=false;water.clear()
  const cells=[]
  for(let pool=0;pool<springs.length;pool++){
    const [x,z]=springs[pool]
    const queue=[[x,z]],seen=new Set()
    for(let j=0;j<queue.length;j++){
      const [a,c]=queue[j],id=key(a,bed,c)
      if(!inside(a,bed,c)||water.has(id)||seen.has(id))continue
      seen.add(id)
      const b=tiles.get(id)
      if(b&&b.type!=='ice')continue
      if(!b){
        const cell={x:a,z:c,pool}
        water.set(id,cell);cells.push(cell)
      }
      queue.push([a+1,c],[a-1,c],[a,c+1],[a,c-1])
    }
  }
  fluids.count=foam.count=0
  for(const {x,z,pool} of cells){
    instance(fluids,pool===0?0xff0000:0x00ff00,x,-.12,z,1,1,1)
    for(const [i,j] of [[0,1],[0,-1],[-1,0],[1,0]]){
      if(!water.has(key(x+i,bed,z+j))){
        instance(foam,0x9ad9df,x+i*.475,-.116,z+j*.475,i?.055:.98,.01,j?.055:.98)
      }
    }
  }
  for(const o of [fluids,foam])if(o.count)o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true
}
function steam(x,y,z,n=4){
  for(let i=0;i<n&&vapor.length<125;i++)vapor.push({x,y,z,phase:random()*6,life:.65+random()*.5})
}
function ignite(b){
  if(!b||fires.has(b.id)||!['wood','cloth','timber'].includes(b.type))return
  const life=b.type==='cloth'?1.7:3.2
  fires.set(b.id,{life:life+random()*.35,spread:.58+random()*.24})
}
function freezeArea(point,power){
  const r=4.4*power
  for(const id of fires.keys()){
    const b=tiles.get(id)
    if(b&&Math.hypot(b.x-point.x,b.y+.5-point.y,b.z-point.z)<r){
      fires.delete(id);steam(b.x,b.y+1,b.z)
    }
  }
  for(const m of mobs)if(m.o.position.distanceTo(point)<r)m.chill=2.7*power
  if(fluidDirty)flowWater()
  for(const {x,z} of water.values()){
    if(Math.hypot(x-point.x,z-point.z,point.y)<r){
      if(overlapsWizard(x,bed,z)){
        if(blocked(pos.x,0,pos.z))continue
        pos.y=0;velocity.y=Math.max(0,velocity.y)
      }
      put(x,bed,z,0x82eafa,'ice')
    }
  }
}
// Heat shatters stone on impact, but leaves a short window to put out a
// wooden structure before its fire spreads and its supports burn away.
function heatImpact(p,r,meteor=false){
  let melted=false
  const boiling=p.y<1&&poolAt(p.x,p.z)!==undefined
  if(boiling)steam(p.x,0,p.z,18)
  const r2=r*r,limit=(r+1.6)**2
  for(const b of tiles.values()){
    const d=(b.x-p.x)**2+(b.y+.5-p.y)**2+(b.z-p.z)**2
    if(d>limit)continue
    if(b.type==='ice'){
      tiles.delete(b.id);dirty=true
      if(b.y===bed)fluidDirty=true
      steam(b.x,b.y+.5,b.z,2);melted=true
    }else if(['wood','timber','cloth'].includes(b.type)&&(!meteor||d>r2)){
      ignite(b)
    }else if(d<r2){
      const above=at(b.x,b.y+1,b.z)
      if(!meteor&&above&&['wood','timber'].includes(above.type))continue
      breakTile(b)
    }
  }
  if(melted)steam(p.x,p.y,p.z,10)
  collapse()
  return melted||boiling
}
function electrify(p){
  if(p.y>1)return null
  const pool=poolAt(p.x,p.z)
  if(pool===undefined)return null
  chargedPools.set(pool,1.45)
  return pool
}
function inWater(p){
  return p.y<.4&&poolAt(p.x,p.z)!==undefined
}
function tickMaterials(dt){
  materialTime+=dt
  if(fluidDirty)flowWater()
  for(let i=vapor.length-1;i>=0;i--)if((vapor[i].life-=dt)<0)vapor.splice(i,1)
  for(const [pool,life] of chargedPools){
    if(life<=dt)chargedPools.delete(pool)
    else chargedPools.set(pool,life-dt)
  }
  let changed=false
  for(const [id,fire] of fires){
    const b=tiles.get(id)
    if(!b){fires.delete(id);continue}
    fire.spread-=dt;fire.life-=dt
    if(fire.spread<=0){
      fire.spread=1
      for(const delta of adjacent)ignite(tiles.get(id+delta))
      for(const m of mobs){
        const p=m.o.position
        if(Math.hypot(p.x-b.x,p.y-b.y-.8,p.z-b.z)<1.55)hit(m)
      }
    }
    if(fire.life<=0){
      fires.delete(id)
      breakTile(b);changed=true
    }
  }
  if(changed)collapse()
  for(const m of mobs){
    const p=m.o.position
    if(p.y<.95&&chargedPools.has(poolAt(p.x,p.z))&&m.cool<=0){
      hit(m);m.cool=1.7
    }
  }
}
function drawMaterials(){
  if(fluidDirty)flowWater()
  fluids.material.uniforms.t.value=materialTime
  fluids.material.uniforms.charge.value.set(Math.min(1,(chargedPools.get(0)||0)*4),Math.min(1,(chargedPools.get(1)||0)*4))
  const t=materialTime
  fireMesh.count=smokeMesh.count=embers.count=0
  for(const [id,fire] of fires){
    const b=tiles.get(id)
    if(!b)continue
    const {x,y,z}=b
    const size=Math.min(1,fire.life*2)
    for(let j=0;j<6;j++){
      const a=j*2.4+id, wave=t*10+a, height=(.75+.35*Math.sin(wave))*size
      const u=x+.52*Math.cos(a),v=z+.52*Math.sin(a)
      instance(fireMesh,0xff5816,u,y+.9,v,.53,height*1.8,.53,a)
      instance(fireMesh,0xffcf44,u+.06*Math.cos(a),y+.75,v+.06*Math.sin(a),.42,height,.42,a)
      const k=(t*.84+j*.27+Math.abs(id))%1
      instance(embers,0xffd35c,u+.4*k*Math.sin(wave),y+1+2*k,v,.06,.15,.06)
      if(j%2===0)instance(smokeMesh,0x503a54,u+k,y+1.45+2.7*k,v,.45+k,.65+k,.45+k,a)
    }
  }
  for(const w of vapor){
    const k=1.25-w.life
    instance(smokeMesh,0xe7f7f8,w.x+k*Math.cos(w.phase),w.y+1.8*k,w.z+k*Math.sin(w.phase),.55+k*.35,.45+k*.3,.55+k*.35,w.phase)
  }
  for(const o of [fireMesh,smokeMesh,embers])if(o.count)o.instanceMatrix.needsUpdate=o.instanceColor.needsUpdate=true
}
