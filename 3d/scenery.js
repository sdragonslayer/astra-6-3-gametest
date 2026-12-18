'use strict'

// Small hand-built texture atlas. Rows share one Lambert material so all the
// blocks stay in a single draw call, including when a building is damaged.
function atlasTexture(){
 const canvas=document.createElement('canvas')
 const size=128
 canvas.width=size*4;canvas.height=size*4
 const c=canvas.getContext('2d')
 let n=654
 const rand=()=>((n=n*16807%2147483647)/2147483647)
 const rect=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)}
 function polygon(color,...points){
  c.fillStyle=color;c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.closePath();c.fill()
 }
 function line(color,width,...points){
  c.strokeStyle=color;c.lineWidth=width;c.beginPath()
  for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1])
  c.stroke()
 }
 function chips(amount,vertical=false){
  for(let i=0;i<amount;i++){
   const w=rand()*11+2,h=rand()*4+1
   rect(Math.floor(rand()*128),Math.floor(rand()*128),vertical?h:w,vertical?w:h,rand()<.5?'#25213e1f':'#fff8ff14')
  }
 }
 function masonry(x,y,w,h){
  const k=rand()*23+212
  rect(x,y,w,h,'#726c83')
  polygon('rgb('+k+','+k+','+Math.min(k+9,255)+')',x+2,y+3,x+7,y+1,x+w-3,y+1,x+w-1,y+5,x+w-1,y+h-6,x+w-5,y+h-2,x+5,y+h-2,x+1,y+h-5)
  polygon('#ffffffbc',x+1,y+6,x+6,y+1,x+w-5,y+1,x+w-12,y+4,x+5,y+5,x+2,y+h-7)
  polygon('#3933504d',x+2,y+h-6,x+w-9,y+h-7,x+w-2,y+6,x+w-1,y+h-5,x+w-5,y+h-2,x+7,y+h-2)
  if(rand()>.4)line('#49416654',1.8,x+w*.3,y+2,x+w*.39,y+h*.27,x+w*.34,y+h*.37,x+w*.5,y+h*.56)
 }
 for(let i=0;i<16;i++){
  c.save();c.translate(i%4*size,Math.floor(i/4)*size)
  c.beginPath();c.rect(0,0,size,size);c.clip()
  rect(0,0,size,size,'#f3f3f3')
  if(i<=2){
   for(let y=0;y<128;y+=64){
    const seam=[0,31,79][(i+y/64)%3]
    masonry(seam,y,128,64)
    if(seam)masonry(seam-128,y,128,64)
   }
   chips(110)
  }else if(i===3){
   rect(0,0,128,128,'#bebcd1')
   for(let j=0;j<5;j++){
    polygon(j%2?'#dee8fe':'#fff',0,rand()*128,0,rand()*128,128,rand()*128,128,rand()*128)
   }
   line('#fff',2,0,65,40,42,49,47,96,0)
  }else if(i<=7){
   masonry(0,0,128,128);chips(55)
   const x=28+rand()*68
   if(i===6)line('#6259795a',1.5,x,2,x-12,25,x+11,51,x+2,57,x+29,89)
   if(i===7)polygon('#675f7a66',0,0,23,0,16,8,9,7,0,17)
  }else if(i===8){
   for(let j=0;j<210;j++){
    const x=rand()*128,y=rand()*128
    polygon(j%2?'#50705530':'#fff5b941',x,y,x+rand()*11,y-9,x+4,y+2,x+10,y,x+7,y+4,x-3,y+4)
   }
  }else if(i===9){
   rect(0,0,128,128,'#645872')
   for(let y=0;y<128;y+=32)for(let x=(y%64?-32:0);x<128;x+=64){
    rect(x+1,y,62,27,'#dad0ef')
    rect(x+2,y,59,4,'#fff2f5')
    rect(x+2,y+18,61,8,'#b89ac2')
   }
   chips(32)
  }else if(i===10){
   for(let j=0;j<4;j++){
    let x=32*j
    rect(x,0,3,128,'#76506c')
    rect(x+4,0,3,128,'#ffefbb')
    for(let k=0;k<8;k++){
     x=32*j+rand()*24+6
     const y=rand()*128
     line('#6c465537',1+rand()*2,x,y,x+rand()*5-2,y+22,x+1,y+40)
    }
   }
   chips(25,true)
  }else if(i===11){
   const gradient=c.createLinearGradient(0,0,128,0)
   for(let j=0;j<=6;j++)gradient.addColorStop(j/6,j%2?'#d0adc8':'#ffeff5')
   rect(0,0,128,128,gradient)
   rect(6,0,3,128,'#ffd66e');rect(119,0,3,128,'#ffd66e')
  }else if(i===12){
   masonry(0,0,128,128);rect(0,18,128,4,'#bfb3ba');rect(0,107,128,4,'#bfb3ba')
   line('#fef7cc',7,64,23,92,64,64,104,36,64,64,23)
  }else if(i===13){
   rect(0,0,128,128,'#7a6e87')
   for(let x=0;x<128;x+=32)for(let y=0;y<128;y+=32){
    polygon('#fff7d4',x+16,y,x+31,y+16,x+16,y+31,x+1,y+16)
   }
  }
  c.restore()
 }
 const atlas=new T.CanvasTexture(canvas)
 atlas.flipY=false
 atlas.anisotropy=Math.min(4,renderer.capabilities.getMaxAnisotropy())
 return atlas
}

function styleBlocks(){
 const atlas=atlasTexture()
 // The geometry is cloned here because the cube is shared with non-instanced props.
 walls.geometry=cube.clone()
 const styles=new T.InstancedBufferAttribute(new Float32Array(walls.instanceMatrix.count*3),3)
 walls.geometry.setAttribute('style',styles)
 walls.material.onBeforeCompile=shader=>{
  shader.uniforms.blockAtlas={value:atlas}
  shader.vertexShader='attribute vec3 style; varying vec2 blockUv; varying vec2 windowLight;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
   #include <uv_vertex>
   float index=style.x;
   if(index==8.0&&normal.y<.5)index=0.;
   vec2 corner=vec2(mod(index,4.),floor(index/4.));
   blockUv=(corner+mix(vec2(.009),vec2(.991),vec2(uv.x,1.-uv.y)))*.25;
   windowLight=style.yz;`)
  shader.fragmentShader='uniform sampler2D blockAtlas; varying vec2 blockUv; varying vec2 windowLight;\n'+shader.fragmentShader
    .replace('#include <map_fragment>',`vec3 tex=texture2D(blockAtlas,blockUv).rgb;
      diffuseColor.rgb*=tex*tex*1.2;`)
    .replace('#include <emissivemap_fragment>',`totalEmissiveRadiance+=vec3(1.3,.53,.09)*windowLight.x*tex+
            vec3(.85,.27,.05)*windowLight.y*(tex*tex)*(.5+diffuseColor.rgb);`)
 }
 return styles
}

function surface(b){
 const variant=(Math.abs(b.id*173+21)%7)%3
 switch(b.type){
  case 'soil':return Math.abs(b.x)<4||Math.abs(b.z)<4||Math.hypot(b.x,b.z)<8 ? 4+Math.abs(b.x*7+b.z*13)%4:8
  case 'ice':return 3
  case 'roof':return 9
  case 'wood':
  case 'timber':return 10
  case 'cloth':return 11
  case 'lantern':return 13
  case 'gilt':return 12
  default:return b.color===0xffb653?13:variant
 }
}

function skyDome(){
 return new T.Mesh(new T.SphereGeometry(135,36,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,
  uniforms:{time:{value:0},boreal:{value:0}},
  vertexShader:`varying vec3 v;
   void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec3 v;
    uniform float time;
    uniform float boreal;
    float hash(vec2 p){
      vec3 a=fract(vec3(p.xyx)*vec3(.1031,.103,.0973));
      a+=dot(a,a.yzx+33.33);
      return fract((a.x+a.y)*a.z);
    }
    float noise(vec2 p){
      vec2 i=floor(p),f=fract(p);
      f=f*f*(3.-2.*f);
      return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
    }
    void main(){
      vec3 n=normalize(v);
      float h=max(0.,n.y);
      vec3 horizon=vec3(.99,.58,.365);
      vec3 c=mix(horizon,vec3(.73,.30,.54),smoothstep(-.02,.155,h));
      c=mix(c,vec3(.235,.15,.474),smoothstep(.04,.31,h));
      c=mix(c,vec3(.039,.053,.21),smoothstep(.22,.7,h));
      if(boreal>.5){
        float lon=atan(n.z,n.x);
        c=mix(vec3(.93,.47,.48),vec3(.07,.22,.42),smoothstep(-.06,.21,h));
        c=mix(c,vec3(.02,.035,.17),smoothstep(.15,.46,h));
        float phase=lon*5.-time*.073;
        float band=h-.16-.058*sin(phase)-.042*cos(phase*2.14);
        float folds=.5+.5*sin(phase*2.+sin(phase*4.)*1.8+time*.19);
        float aurora=exp(-abs(band)*9.)*smoothstep(-.04,.019,band);
        float strands=noise(vec2(lon*106.,time*.19));
        c+=mix(vec3(.34,.18,.61),vec3(.04,.84,.56),folds)*aurora*(.43+.72*strands);
      }
      vec3 moon=normalize(mix(vec3(.153,.183,-1.),vec3(-.24,.204,-1.),boreal));
      float d=distance(n,moon);
      float glow=exp(-d*10.);
      c+=vec3(.49,.25,.07)*glow;
      vec2 uv=vec2(atan(n.z,n.x),asin(n.y));
      vec2 p=uv*93.;
      float lum=hash(floor(p));
      vec2 delta=abs(fract(p)-.5);
      if(lum>.944&&h>.08){
        float r=lum>.994?.22:.115;
        float k=1.-smoothstep(.0,r,length(delta));
        if(lum>.994)k+=.58*(1.-smoothstep(.0,.034,min(delta.x,delta.y)))*(1.-smoothstep(.02,.36,length(delta)));
        c+=vec3(.96,.89,.78)*k*(.8+.2*sin(time*2.+lum*839.));
      }
      if(d<.082){
        vec3 m=vec3(1.,.96,.79);
        vec2 q=(n.xy-moon.xy)/.08;
        m-=vec3(.018,.075,.10)*smoothstep(.48,.66,noise(q*3.)+noise(q*8.)*.18);
        c=m;
      }
      float line=1.-smoothstep(.0005,.00165,abs(d-.094));
      c+=vec3(1.,.72,.35)*line*.57;
      vec2 w=vec2(uv.x*5.+time*.009,uv.y*28.);
      float wind=noise(w)*.63+noise(w*2.6)*.24+noise(w*6.)*.13;
      float vapor=smoothstep(.52,.79,wind)*(1.-smoothstep(.11,.33,h));
      c=mix(c,mix(vec3(1.,.72,.51),vec3(.55,.27,.54),smoothstep(.03,.25,h)),vapor*.54);
      gl_FragColor=vec4(c,1.);
    }`
 }))
}

// A ring of uneven ridgelines keeps the horizon layered as the camera turns.
function landscape(){
 const positions=[],colors=[]
 function triangle(a,b,c,color){
  const tint=new T.Color(color)
  for(const p of [a,b,c]){
   positions.push(...p)
   colors.push(tint.r,tint.g,tint.b)
  }
 }
 const tint=new T.Color()
 for(let layer=0;layer<3;layer++){
  const ridge=[]
  for(let j=0;j<144;j++){
   const a=j/144*TAU,r=89-19*layer+random()*6
   const h=(.165-.043*layer+.036*Math.sin(a*9+layer)+.027*Math.cos(a*16)+.058*random())*r+2
   ridge.push([r*Math.sin(a),h,r*Math.cos(a)])
  }
  for(let j=0;j<ridge.length;j++){
   const p=ridge[j],q=ridge[(j+1)%ridge.length]
   const a=[p[0]*.91,-5,p[2]*.91],b=[q[0]*.91,-5,q[2]*.91]
   tint.set([0x895386,0x573d72,0x312951][layer]).multiplyScalar(.8+random()*.35)
   triangle(a,b,p,tint);triangle(p,q,b,tint.multiplyScalar(1.07))
  }
 }
 // Continue the forest floor past the arena so the sky never shows through
 // the trunks while the wizard is flying. Leave the playable bed unobstructed.
 const terrain=[]
 for(let j=0;j<=9;j++){
  const band=[]
  for(let i=0;i<100;i++){
   const a=TAU*i/100,c=Math.cos(a),s=Math.sin(a)
   const radius=j===0?21:(23.2+j*6)
   const k=Math.min(84,radius/Math.max(Math.abs(c),Math.abs(s)))
   band.push([k*c,j===0?-1.7:j<4?-1+random()*1.1:-2+random()*6,k*s])
  }
  if(j>0)for(let i=0;i<100;i++){
   const next=(i+1)%100
   const color=new T.Color(j<=3?0x223051:0x392959).multiplyScalar(.72+random()*.4)
   triangle(terrain[j-1][i],terrain[j-1][next],band[i],color)
   triangle(terrain[j-1][next],band[i],band[next],color.multiplyScalar(.93))
  }
  terrain.push(band)
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3))
 scene.add(new T.Mesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide,vertexColors:true,fog:false})))
 const trees=batch(cone,750),trunks=batch(cube,400)
 for(let i=0;i<210;i++){
  const a=random()*TAU,r=(24+random()*16)/Math.max(Math.abs(Math.cos(a)),Math.abs(Math.sin(a)))
  const x=r*Math.sin(a),z=r*Math.cos(a),h=3+random()*8
  instance(trunks,0x34213a,x,1,z,.45,3,.45)
  for(let j=0;j<3;j++){
   const width=h*(.5-j*.1)
   instance(trees,[0x102843,0x17415a,0x275862][j],x,h*(.31+j*.21),z,width,h*.57,width,a)
  }
 }
}

function baseShading(b,color){
 const {x,y,z}=b
 if(y===bed)return
 if(b.type==='stone'||b.type==='rubble'){
  if(b.color===0xffb653)return
  if(b.color===0xa38c9b||b.color===0x95829d||b.color===0xb09ca1){
   color.setHex(0xb3a1ba)
  }else{
   color.multiply(new T.Color(.7,.8,1))
   if(at(x,y+1,z)?.type==='roof')color.multiplyScalar(.64)
  }
 }
 if(b.type==='cloth')color.setHex(0xb4204d)
 if(b.type==='roof')color.setHex(arena===1?b.y%2?0x1a7375:0x294966:b.y%2?0x532667:0x40215b)
 if(b.type==='lantern')color.setHex(0xffb85b)
 if(at(x,y+1,z)&&b.type!=='cloth')color.multiplyScalar(.85)
}

function inlaidPath(b){
 const {x,y,z}=b
 if(y!==bed||b.type!=='soil'||at(x,0,z))return
 if(x!==0&&Math.abs(x)===3&&Math.abs(z)>6){
  for(const delta of [-.11,.11])instance(details,0xc69756,x+delta,.007,z,.035,.015,.996)
  if(z%2===0)instance(details,0xe1bd78,x,.018,z,.25,.02,.25,Math.PI*.25)
 }
 const r=Math.sqrt(x*x+z*z)
 if(r>5&&r<6.6){
  const a=Math.atan2(x,z)
  for(let i=0;i<4;i++){
   const angle=a+(i-1.5)*.036
   if(Math.round(Math.sin(angle)*5.75)!==x||Math.round(Math.cos(angle)*5.75)!==z)continue
   instance(details,0xeabd64,Math.sin(angle)*5.75,.01,Math.cos(angle)*5.75,.215,.01,.08,angle)
  }
 }
}

function decorate(b){
 const {x,y,z,type}=b
 if(type==='cloth'){
  const front=z+.515
  for(const s of [-1,1])instance(details,0xe0a956,x+.415*s,y+.5,front,.057,1,.05)
  if(!at(x,y+1,z)||at(x,y+1,z).type!=='cloth'){
   instance(details,0xfbc070,x,y+.895,front,1.52,.10,.14)
   for(const s of [-1,1])instance(lights,0xffcc65,x+.75*s,y+.89,front,.2,.2,.2)
  }
  if(b.color===0xffb64e){
   // Stitched star on each hanging banner.
   for(let i=-5;i<=5;i++){
    const width=i===0?.73:.56*Math.pow(1-Math.abs(i)/6,2)+.06
    instance(details,0xffdb74,x,y+.5+i*.136,front,width,.14,.055)
   }
  }
 }
 if(type==='roof'){
  if(b.color===0xffc159){
   instance(details,0x8b5b41,x,y+.92,z,.12,2.35,.12)
   instance(lights,0xffc453,x,y+2.08,z,.42,.72,.42)
  }
  if(!at(x,y+1,z)){
   instance(details,0x8b4367,x,y+.89,z,1.046,.08,1.046)
   instance(details,0x281b48,x,y+.05,z,1.09,.16,1.09)
  }
 }
 if(type==='stone'){
  if(y===0){
   instance(details,0x3b3254,x,.17,z,1.14,.36,1.14)
   instance(details,0x847493,x,.38,z,1.115,.07,1.115)
  }
  if((y===3||y===6)&&b.color!==0xffb653){
   instance(details,0x4d4068,x,y+.71,z,1.15,.16,1.15)
   instance(details,0xa491af,x,y+.87,z,1.2,.15,1.2)
  }
  if(b.color===0xffb653){
   instance(details,0x392034,x,y+.5,z,.065,1,1.06)
   instance(details,0x392034,x,y+.5,z,1.06,1,.065)
   for(const side of [-1,1]){
    if(at(x+1,y,z)?.type==='stone')instance(details,0x392034,x+side*.455,y+.5,z,.115,1,1.035)
    if(at(x+1,y,z)?.type!=='stone')instance(details,0x392034,x,y+.5,z+side*.455,1.06,1,.07)
   }
   instance(details,0x48213d,x,y+.98,z,1.08,.08,1.08)
   if(at(x,y-1,z)?.color!==0xffb653)instance(details,0x9d82a0,x,y+.03,z,1.19,.15,1.19)
  }
 }
 if(type==='lantern'){
  for(const side of [-1,1]){
   for(const j of [-1,1])instance(details,0x482844,x+side*.46,y+.5,z+j*.46,.105,1.03,.105)
   instance(details,0x8f532b,x,y+.5+side*.47,z,1.15,.12,1.15)
  }
  instance(details,0xd69e4f,x,y+1.12,z,.65,.22,.65)
  instance(lights,0xffc24a,x,y+1.37,z,.36,.49,.36)
 }
 if(arena===1&&type==='timber'&&y===4&&z===-1&&Math.abs(x)<=9){
  for(let j=0;j<=7;j++)instance(details,0x5e3031,x+j*.133-.46,y+.5+(j*.12-.42)*(x%2?1:-1),z+.515,.18,.16,.08)
  if(x%2!==0)instance(details,0x60303a,x,y+1.63,z,1,.11,.13)
 }
 if(type==='timber'){
  for(const h of [.14,.86])instance(details,0x3a2545,x,y+h,z,1.045,.1,1.045)
 }
}

function addLandmarks(){
 // Amber guide lights along the causeway and gate. Each lamp has a destructible base.
 for(const side of [-1,1]){
  for(const z of [6,-2,13]){
   put(side*5,1,z,0xffca72,'lantern')
   for(const x of [6,7,8]) {
    const block=at(x*side,0,z)
    if(block)block.color=0x675577
   }
  }
  for(const z of [-9,-11]){
   for(let y=0;y<=4;y++)put(side*4,y,z,y===3?0xa38c9b:0x82708c)
   put(side*4,5,z,0xffca72,'lantern')
  }
  for(const x of [4,6,8])put(x*side,7,-10,0xa38c9b)
  for(let y=0;y<=4;y++)put(side*7,y,-10,y===3?0xa38c9b:0x8c7c97)
  for(const x of [5,6,8]){
   put(side*x,2,-10,0xffb653)
   put(side*x,3,-10,0xffb653)
  }
  put(side*3,4,-10,0x978099)
  put(side*3,3,-10,0x776583)
  put(side*2,4,-10,0xaa91a7)
 }
 for(let x=-2;x<=2;x++)put(x,6,-10,0xbb8547,'gilt')
}
