'use strict'

// Cells are centered on integer X/Z, with their lower face on integer Y.
// The padded 64x64 addressing scheme leaves open gutters between rows.
const edge = 22
const bed = -1
const topLayer = 18
const key = (x,y,z) => x+32+(z+32)*64+y*4096
const inside = (x,y,z) => Math.abs(x)<=edge && Math.abs(z)<=edge && y>=bed && y<=topLayer
function at(x,y,z) {
  x=Math.round(x); z=Math.round(z); y=Math.floor(y)
  if (inside(x,y,z)) return tiles.get(key(x,y,z))
}
function put(x,y,z,color,type='stone') {
  if (!inside(x,y,z)) return
  const id=key(x,y,z)
  if (tiles.size>=walls.instanceMatrix.count && !tiles.has(id)) return
  const b={id,x,y,z,color,type}
  if (y===bed) fluidDirty=true
  fires.delete(id)
  tiles.set(id,b)
  dirty=true
  return b
}
function floorY(x,z,ceiling=topLayer+1) {
  x=Math.round(x); z=Math.round(z)
  if (Math.abs(x)>edge || Math.abs(z)>edge) return bed
  for (let y=Math.min(topLayer,Math.floor(ceiling)-1);y>=bed;y--) {
    if (tiles.has(key(x,y,z))) return y+1
  }
  return bed
}
function blocked(x,y,z) {
  for (const dx of [-.29,.29]) for (const dz of [-.29,.29]) {
    for (let j=Math.floor(y+.00001);j<=Math.floor(y+1.66);j++) if (at(x+dx,j,z+dz)) return true
  }
  return false
}

// Grid traversal walks exactly from face to face. A grazing shot can't jump over
// the corner of a block, and the targeting reticle gets the same surface normal.
function traceVoxels(origin,dir,limit=90) {
  let x=Math.floor(origin.x+.5),y=Math.floor(origin.y),z=Math.floor(origin.z+.5)
  const sx=Math.sign(dir.x), sy=Math.sign(dir.y), sz=Math.sign(dir.z)
  const dx=1/Math.abs(dir.x), dy=1/Math.abs(dir.y), dz=1/Math.abs(dir.z)
  let tx=sx?(x+sx*.5-origin.x)/dir.x:Infinity
  let ty=sy?(y+(sy>0?1:0)-origin.y)/dir.y:Infinity
  let tz=sz?(z+sz*.5-origin.z)/dir.z:Infinity
  let t=0, face=1
  while (t<=limit) {
    const tile=inside(x,y,z)&&tiles.get(key(x,y,z))
    if (tile) {
      const normal=new V()
      normal.setComponent(face,-[sx,sy,sz][face]||1)
      return {tile,normal,distance:t,point:origin.clone().addScaledVector(dir,t)}
    }
    if (tx<=ty && tx<=tz) {
      x+=sx; t=tx; tx+=dx; face=0
    } else if (ty<=tz) {
      y+=sy; t=ty; ty+=dy; face=1
    } else {
      z+=sz; t=tz; tz+=dz; face=2
    }
  }
  return null
}

// Each falling section is a compound of oriented boxes. Precompute all
// separating axes and projected radii once per orientation, then reuse them
// for every block in the section. Don't collide against the air inside arches.
function axesFor(rotation) {
  const unit=[new V(1,0,0),new V(0,1,0),new V(0,0,1)]
  const local=unit.map(axis=>axis.clone().applyQuaternion(rotation))
  const radius=axis=>.485*(Math.abs(axis.dot(local[0]))+Math.abs(axis.dot(local[1]))+Math.abs(axis.dot(local[2])))
  const extent=unit.map(radius)
  const planes=[]
  for (const a of unit) {
    for (const b of local) {
      const c=a.clone().cross(b)
      if (c.lengthSq()>1e-8) planes.push(c.normalize())
    }
  }
  planes.push(...local)
  const tests=planes.map(a=>[a.x,a.y,a.z,radius(a)+.5*(Math.abs(a.x)+Math.abs(a.y)+Math.abs(a.z))])
  return {extent,tests}
}

function contact(body,includeMobs=true) {
  const o=body.o
  if (!body.rotation || !body.rotation.equals(o.quaternion)) {
    body.rotation=o.quaternion.clone()
    body.axes=axesFor(o.quaternion)
  }
  const {extent:[ex,ey,ez],tests}=body.axes
  const p=new V()
  for (const block of body.blocks) {
    p.fromArray(block).applyQuaternion(o.quaternion).add(o.position)
    if (p.y-ey<bed) return {p,bedrock:true}
    const xEnd=Math.floor(p.x+ex+.5), zEnd=Math.floor(p.z+ez+.5)
    const yEnd=Math.floor(p.y+ey)
    for (let x=Math.ceil(p.x-ex-.5);x<=xEnd;x++) {
      for (let z=Math.ceil(p.z-ez-.5);z<=zEnd;z++) {
        for (let y=Math.floor(p.y-ey);y<=yEnd;y++) {
          const tile=inside(x,y,z)&&tiles.get(key(x,y,z))
          if (!tile) continue
          const dx=p.x-x,dy=p.y-y-.5,dz=p.z-z
          let separate=false
          for (const [nx,ny,nz,r] of tests) {
            if (Math.abs(dx*nx+dy*ny+dz*nz)>=r) {separate=true;break}
          }
          if (!separate) return {p,tile}
        }
      }
    }
    if (includeMobs) {
      const mob=mobs.find(m=>m.hp>0&&m.o.position.distanceToSquared(p)<1.4)
      if (mob) return {p,mob}
    }
  }
  return null
}

function overlapsWizard(x,y,z) {
  return Math.abs(pos.x-x)<.85 && Math.abs(pos.z-z)<.85 && pos.y<y+1 && pos.y+1.75>y
}

// Keep a solid portion of the ruin in the voxel map. An impact spreads the
// pile out to the surrounding cells, instead of recreating an upright tower.
function settle(body,violent) {
  const p=new V()
  const blocks=body.blocks.map(([x,y,z,color,type])=>{
    p.set(x,y,z).applyQuaternion(body.o.quaternion).add(body.o.position)
    return {x:p.x,y:p.y,z:p.z,color,type}
  }).sort((a,b)=>a.y-b.y)
  const fraction=violent?.22:.64
  let saved=0
  for (const b of blocks) {
    if (b.type==='ice'||b.type==='cloth'||b.type==='soil') continue
    saved+=fraction
    if (saved<1) continue
    const x=Math.round(b.x),z=Math.round(b.z)
    let best=null
    for (const [dx,dz] of [[0,0],[1,0],[-1,0],[0,-1],[0,1]]) {
      const i=x+dx,k=z+dz
      const y=floorY(i,k,Math.max(1,Math.floor(b.y+1)))
      if (!inside(i,y,k)||y>topLayer-1||at(i,y,k)||overlapsWizard(i,y,k)) continue
      if (mobs.some(m=>Math.hypot(m.o.position.x-i,m.o.position.z-k)<.95)) continue
      const score=y+(Math.abs(dx)+Math.abs(dz))*.6
      if (!best||score<best.score) best={i,y,k,score}
    }
    if (!best) continue
    put(best.i,best.y,best.k,b.color,b.type==='wood'?'wood':'rubble')
    saved--
  }
}

function advanceChunks(dt) {
  const p=new V()
  for (const b of [...chunks]) {
    if (b===held) continue
    const {o,v,blocks}=b
    v.y-=18*dt
    if (b.spin) o.rotation.y+=b.spin*dt
    if (b.tilt) o.rotation.x+=b.tilt*dt
    // Even a heavy section with a large impulse shouldn't tunnel through cover.
    const steps=Math.max(1,Math.ceil(v.length()*dt/.25))
    let collision=null
    for (let j=0;j<steps;j++) {
      o.position.addScaledVector(v,dt/steps)
      collision=contact(b)
      if (collision) break
    }
    if (!collision && o.position.length()<75) continue
    disposeChunk(b)
    if (!collision) continue
    if (b.thrown) burst(collision.p,Math.min(5,1.3+Math.cbrt(blocks.length)*.68))
    const violent=b.thrown||v.length()>17
    if(violent&&!b.thrown)cue('shatter',collision.p)
    settle(b,violent)
    for (let i=0;i<blocks.length;i++) {
      const [x,y,z,color]=blocks[i]
      p.set(x,y,z).applyQuaternion(o.quaternion).add(o.position)
      if (violent||i%2===0) fragments(p,color,1,true)
      for (const m of mobs) if (m.o.position.distanceToSquared(p)<2) hit(m)
    }
  }
}


// Resolve a loose stone against the faces it entered this tick. Thrown stones
// break the struck material instead and are handled by the impact queue.
function rebound(body,dt) {
  const p=body.o.position, v=body.v
  if (!at(p.x,p.y,p.z)) return
  p.addScaledVector(v,-dt)
  for (const axis of ['x','z','y']) {
    const next=p[axis]+v[axis]*dt
    const old=p[axis]
    p[axis]=next
    if (at(p.x,p.y,p.z)) {
      p[axis]=old; v[axis]*=-.38
    }
  }
}
