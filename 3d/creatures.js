'use strict'

const bestiary={
 slime:{name:'Briar Slime',hp:2,color:0x9fff73,speed:3.7,center:.54,radius:.67},
 bat:{name:'Nightwing',hp:1,color:0xfb85da,speed:4.3,center:.6,radius:.69},
 imp:{name:'Cinder Imp',hp:2,color:0xff7840,speed:2.4,center:.82,radius:.68},
 golem:{name:'Stone Warden',hp:6,color:0x5ee9ff,speed:1.8,center:1.28,radius:1.21}
}
const models=new Map(), monsterMats=new Map()

// Merge the fixed parts of each creature once. Each articulated wing or hand
// keeps its pivot. All instances of a body type share the resulting geometry.
function modelParts(name,parts){
 if(models.has(name))return models.get(name)
 const vertices=[],tints=[]
 const v=new V(),mat=new T.Matrix4()
 for(const [geometry,color,x,y,z,sx,sy,sz,roll=0,tilt=0] of parts){
  const attr=geometry.attributes.position,index=geometry.index
  const col=new T.Color(color)
  mat.makeRotationFromEuler(new T.Euler(tilt,0,roll))
  mat.scale(new V(sx,sy,sz));mat.setPosition(x,y,z)
  for(let i=0,n=index?index.count:attr.count;i<n;i++){
   v.fromBufferAttribute(attr,index?index.getX(i):i).applyMatrix4(mat)
   vertices.push(v.x,v.y,v.z);tints.push(col.r,col.g,col.b)
  }
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(tints,3))
 geo.computeVertexNormals()
 models.set(name,geo)
 return geo
}

function skin(state){
 if(!monsterMats.has(state)){
  const settings={
   normal:{emissive:0x0d0716},
   hit:{emissive:0xffcab2},
   ice:{color:0x86cbff,emissive:0x269ada},
   windup:{emissive:0xb23723}
  }
  monsterMats.set(state,new T.MeshLambertMaterial({vertexColors:true,...settings[state],side:T.DoubleSide}))
 }
 return monsterMats.get(state)
}
function segmentModel(parent,name,parts){
 const mesh=new T.Mesh(modelParts(name,parts),skin('normal'))
 parent.add(mesh)
 return mesh
}
function createCreature(kind,phase){
 const o=group(),parts=[],joints=[]
 const signs=[-1,1]
 if(kind==='slime'){
  parts.push([round,0x5bcc60,0,-.065,0,1.34,1.07,1.33],
   [ball,0x8fd349,0,-.24,0,1.51,.74,1.45],
   [ball,0xbded64,-.12,.54,0,.21,.47,.21,.63],
   [ball,0x78be3a,.14,.51,0,.21,.41,.14,-.78],
   [cube,0x163032,0,-.12,.659,.14,.044,.032])
  for(const s of signs)parts.push(
   [cube,0x122338,s*.226,.018,.61,.134,.245,.095],
   [cube,0xf6ffab,s*.207,.055,.668,.05,.083,.033],
   [ball,0xacf772,s*.33,-.16,.598,.21,.12,.12])
 }else if(kind==='bat'){
  parts.push([ball,0x63307f,0,0,0,.98,1,.88],[ball,0x181738,0,-.05,.24,.84,.66,.71])
  for(const s of signs){
   parts.push([cone,0xab4caa,s*.30,.43,0,.33,.55,.35,-s*.36],
    [cube,0xff8180,s*.17,.044,.56,.182,.088,.08,s*.2],
    [cone,0xffe9e7,s*.12,-.18,.5,.095,.22,.09,Math.PI])
   const wing=segmentModel(o,'wing'+s,[
    [ball,0xa94fa2,s*.46,.15,0,1.22,.55,.14,s*.31],
    [ball,0x572762,s*.35,-.02,0,.75,.49,.155,-s*.28],
    [cone,0x392456,s*.22,-.26,0,.4,.46,.124,Math.PI+s*.24],
    [ball,0xe493c2,s*.61,.36,.005,1.24,.081,.1,s*.37]
   ])
   wing.position.set(s*.31,.03,0);joints.push(wing)
  }
 }else if(kind==='imp'){
  parts.push([ball,0xc23b24,0,-.25,0,.79,.94,.72],
   [ball,0xfa6731,0,.27,0,1.19,1,.97],
   [ball,0x361b3c,0,.185,.21,1,.72,.76],
   [cube,0xab4631,0,-.44,0,.71,.19,.68],
   [ball,0xffed52,0,-.28,.38,.21,.33,.16])
  for(const s of signs)parts.push(
   [cone,0xffca5f,s*.36,.74,-.03,.28,.61,.29,-s*.42],
   [cube,0xffe064,s*.19,.24,.56,.22,.105,.09,s*.27],
   [cube,0x381933,s*.22,-.66,.045,.28,.35,.35],
   [ball,0xe86a34,s*.44,-.27,.12,.30,.42,.41],
   [cone,0xe33f25,s*.48,.18,0,.35,.66,.24,-s*1.25])
 }else{
  parts.push([cube,0x3c3d5d,0,-.28,0,1.15,1.2,1.05],
   [cube,0x7682a1,0,.14,0,1.59,.89,1.21],
   [cube,0x545670,0,.86,0,.98,.73,.86],
   [cube,0x20243d,0,.88,.4,.98,.29,.125],
   [cube,0xffb448,0,1.25,0,1.12,.105,.98],
   [cube,0x1c2d45,0,.16,.66,.65,.65,.155,.785],
   [cube,0x61eeff,0,.16,.76,.475,.475,.165,.785],
   [cube,0xf6ffff,0,.16,.86,.24,.24,.06,.785])
  for(const s of signs){
   parts.push([cube,0x5cffff,s*.235,.88,.47,.35,.115,.064],
    [cube,0x34324c,s*.44,-.95,.1,.63,.7,.85],
    [cube,0xb27651,s*.44,-.86,.11,.66,.118,.88],
    [cone,0xc8a060,s*.35,1.43,0,.25,.49,.25,-s*.21])
   const arm=segmentModel(o,'gauntlet',[
    [cube,0x777594,0,.02,0,.72,.78,.94],
    [cube,0x34354e,0,-.68,0,.61,.63,.67],
    [cube,0x536080,0,-1.05,.18,.84,.79,.93],
    [cube,0xd39a60,0,-.77,.18,.88,.19,.95],
    [cube,0x79f9ff,0,-1.03,.65,.47,.09,.047]
   ])
   arm.position.set(s*1.08,.31,0);joints.push(arm)
  }
 }
 const core=segmentModel(o,kind,parts)
 const stat=bestiary[kind]
 const m={o,kind,core,joints,phase,hp:stat.hp,maxHp:stat.hp,cool:0,windCool:0,chill:0,flash:0,stun:0,
  timer:1.8+phase%1.8,charge:0,dash:0,lock:new V(),v:new V(),base:0,hop:0}
 mobs.push(m)
 return m
}
function makeSlime(phase){
 const m=createCreature('slime',phase)
 m.o.position.set(6*Math.cos(phase),.5,6*Math.sin(phase))
 return m
}
function pose(m){
 const phase=materialTime*5+m.phase
 const tint=m.flash>0?'hit':m.chill>0?'ice':m.charge>0?'windup':'normal'
 m.core.material=skin(tint)
 if(m.kind==='slime'){
  const squash=.094*Math.cos(m.hop*TAU)
  m.core.scale.set(1+squash,1-squash*1.6,1+squash)
 }else if(m.kind==='imp'){
  m.core.rotation.z=Math.sin(phase)*.072
  m.core.position.y=.048*Math.sin(phase*1.5)
 }
 for(let i=0;i<m.joints.length;i++){
  const joint=m.joints[i]
  joint.material=m.core.material
  if(m.kind==='bat')joint.rotation.z=(i?1:-1)*Math.sin(phase*4)*.77
  else joint.rotation.x=m.charge>0?-2.6:Math.sin(phase+i*Math.PI)*.23
 }
}
