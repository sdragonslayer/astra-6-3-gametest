'use strict'

// Build rings along a changing axis to give the hat a soft, bent silhouette.
function tailoredShape(rows,segments=16){
 const points=[],triangles=[]
 for(let i=0;i<rows.length;i++){
  const [y,r,x,tilt,z=0]=rows[i]
  for(let j=0;j<segments;j++){
   const a=Math.PI*2*j/segments
   const edge=r*(1+Math.sin(5*a+i*.24)*.014)
   points.push(x+edge*Math.cos(a),y+tilt*Math.cos(a)+.029*r*Math.sin(3*a),z+edge*Math.sin(a))
   if(i){
    const b=(i-1)*segments+j,c=(i-1)*segments+(j+1)%segments
    triangles.push(b,b+segments,c,c,b+segments,c+segments)
   }
  }
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(points,3))
 g.setIndex(triangles);g.computeVertexNormals()
 return g
}
function starOn(c,x,y,r){
 c.beginPath()
 for(let i=0;i<8;i++){
  const a=i*Math.PI/4,l=i%2?r*.27:r
  c.lineTo(x+Math.cos(a)*l,y+Math.sin(a)*l)
 }
 c.fill()
}
function cloakTexture(){
 const canvas=document.createElement('canvas')
 canvas.width=canvas.height=256
 const c=canvas.getContext('2d')
 const paint=c.createLinearGradient(0,0,0,256)
 paint.addColorStop(0,'#8f4cca');paint.addColorStop(.5,'#6230a8');paint.addColorStop(1,'#331367')
 c.fillStyle=paint;c.fillRect(0,0,256,256)
 c.strokeStyle='#e4a14e';c.lineWidth=7;c.strokeRect(6,0,244,247)
 c.strokeStyle='#c07984';c.lineWidth=3;c.strokeRect(15,-6,226,242)
 c.fillStyle='#ffdf8a'
 c.beginPath();c.arc(128,113,49,.4,1.56*Math.PI)
 c.arc(144,97,47,1.39*Math.PI,.92,true);c.fill()
 starOn(c,154,94,25)
 for(const [x,y] of [[80,59],[170,157],[128,201],[69,181],[187,51]])starOn(c,x,y,9)
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace
 return texture
}
function wizardModel(){
 const hero=group(),body=group(hero),hat=group(body),staff=group(body),feet=[]
 const robe=tailoredShape([[.17,.48,0,0],[.25,.56,0,0],[.75,.38,0,0],[1.08,.32,0,0]])
 mesh(body,robe,0x402184,0,0,0,1)
 mesh(body,cylinder,0xeaaf50,0,.22,0,1.115,.059,1.115)
 mesh(body,round,0x170d2d,0,1.37,0,.78,.8,.78)
 mesh(body,cylinder,0xca285c,0,1.08,0,.89,.21,.89)
 mesh(body,cylinder,0x6e3853,0,.74,0,.82,.12,.82)
 mesh(body,cube,0xe5a653,0,.74,-.42,.16,.12,.045)
 for(const s of [-1,1]){
  feet.push(mesh(hero,cube,0x211331,s*.21,.12,0,.235,.23,.4))
  mesh(body,ball,0x7b42c4,s*.43,.9,0,.46,.64,.46)
  mesh(body,cube,0xffec9e,s*.122,1.34,-.368,.058,.139,.036,false)
 }
 const cloth=new T.PlaneGeometry(1,1,14,10)
 const cape=new T.Mesh(cloth,new T.MeshLambertMaterial({map:cloakTexture(),side:T.DoubleSide,emissive:0x180827}))
 cape.frustumCulled=false
 body.add(cape)
 hat.position.y=1.57
 mesh(hat,tailoredShape([[.005,.02,0,0],[0,.82,0,-.025],[.055,.84,0,-.03],[.115,.55,0,0],[.16,.467,0,0],[.51,.338,-.025,.025],[.8,.24,-.12,.053],[1.02,.142,-.25,.078],[1.10,.067,-.43,.055],[1.06,.005,-.61,.02]]),0x7137c0,0,0,0,1)
 mesh(hat,tailoredShape([[.035,.847,0,-.03],[.063,.844,0,-.03],[.066,.827,0,-.03]]),0xe7a54b,0,0,0,1)
 mesh(hat,tailoredShape([[.18,.471,0,0],[.3,.426,-.012,.012]]),0x482043,0,0,0,1)
 mesh(hat,tailoredShape([[.197,.482,0,0],[.23,.468,0,0]]),0xefa956,0,0,0,1)
 mesh(hat,ball,0xffc553,-.592,1.026,0,.103,.137,.103)
 mesh(hat,ball,0xffce6b,.1,.255,.44,.178,.2,.09)
 staff.position.set(.58,.98,-.05)
 mesh(staff,cylinder,0x75412c,0,-.08,0,.083,1.74,.083)
 mesh(staff,cylinder,0xfac46d,0,.623,0,.138,.24,.138)
 mesh(staff,cylinder,0xe59d42,0,-.87,0,.126,.17,.126)
 const crown=mesh(staff,new T.TorusGeometry(.23,.036,5,14),0xf7b557,0,.9,0,1,1.29,1)
 const gem=mesh(staff,ball,0x76ffff,0,.9,0,.255,.44,.255,false)
 const glow=new T.PointLight(0x46eaff,3,3.4)
 gem.add(glow)
 return {hero,body,staff,hat,feet,gem,glow,crown,cape}
}
let castTimer=0,castAngle=0,lastElement=0
function beginCast(target,element){
 castTimer=.48;lastElement=element
 castAngle=Math.atan2(pos.x-target.x,pos.z-target.z)
}
function animateWizard(dt,dir){
 const moving=dir.lengthSq()>0
 castTimer=Math.max(0,castTimer-dt)
 const cast=castTimer/.48
 const facing=cast>.36?castAngle:moving?Math.atan2(-dir.x,-dir.z):hero.rotation.y
 const diff=facing-hero.rotation.y
 hero.rotation.y+=Math.atan2(Math.sin(diff),Math.cos(diff))*(1-Math.exp(-dt*23))
 const speed=Math.min(1,Math.hypot(velocity.x,velocity.z)/7)
 const stride=flying?0:speed*(1-motion.air)
 const walk=Math.sin(motion.stride)*stride
 const tuck=motion.air*clamp((velocity.y+9)/16,0,1)
 actor.body.scale.set(1+motion.landing*.32,1-motion.landing*.7,1+motion.landing*.32)
 const rising=flying?.14*Math.sin(clock*3.6)+.15:0
 const lift=flying?1:0
 const charge=stroke?.length>1||held?.o
 actor.body.position.y=motion.step+rising+.018*Math.cos(clock*3)+.047*Math.abs(walk)
 actor.body.rotation.x=-speed*(flying?.46:.075)+cast*.1+tuck*.09
 actor.hat.rotation.z=.06+walk*.055+Math.cos(clock*4)*.04
 actor.feet[0].position.z=walk*.23+.14*lift+.17*tuck
 actor.feet[1].position.z=-walk*.23+.14*lift-.14*tuck
 actor.feet[0].position.y=.12+motion.step+.12*Math.max(0,walk)+rising+.18*tuck
 actor.feet[1].position.y=.12+motion.step+.12*Math.max(0,-walk)+rising+.1*tuck
 actor.staff.rotation.x=charge?.31:-cast*1.13+walk*.1
 actor.staff.rotation.z=-.09-(charge?.26:0)+cast*.3
 actor.crown.rotation.y=.35*Math.sin(clock*2)
 actor.gem.rotation.y=clock*3
 actor.glow.intensity=charge?9:2.7+cast*9+Math.cos(clock*3)*.45
 actor.gem.material.color.setHex(cast?colors[lastElement]:charge?colors[gesture()[0]]:rune!==null?colors[rune]:0x87faff)
 actor.glow.color.copy(actor.gem.material.color)
}
function animateCloth(){
 const speed=Math.min(1,Math.hypot(velocity.x,velocity.z)/7)
 const cloth=actor.cape.geometry
 const a=cloth.attributes.position
 for(let j=0;j<=10;j++){
  const t=j/10
  for(let i=0;i<=14;i++){
   const f=i/7-1
   const fold=Math.sin(f*9)*.038
   const wind=.05*Math.sin(t*4-clock*6+f*1.2)*t
   const tail=speed*Math.pow(t,1.5)
   a.setXYZ(j*15+i,
    f*(.36+t*.17)+wind,
    1.17-.93*t+.23*tail+Math.abs(f)*.13*t,
    .456+.21*t+fold-f*f*.18+.45*tail+wind)
  }
 }
 a.needsUpdate=true;cloth.computeVertexNormals()
}
