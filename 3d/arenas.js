'use strict'

const arenas=[
 {name:'Moonfall Keep',sub:'Castle walls and twin springs',icon:'keep'},
 {name:'Starfall Crossing',sub:'A timber bridge over a river',icon:'moon'},
 {name:'The Courtyard',sub:'Open ground for building',icon:'build'}
]
let arena=0,saveIndex=0
function applyAtmosphere(){
 const north=arena===1
 sky.material.uniforms.boreal.value=north?1:0
 scene.fog.color.setHex(north?0x5376a1:0x875688)
 hemi.color.setHex(north?0x92eeff:0xb3c6ff)
 hemi.groundColor.setHex(north?0x7b72a6:0xa377ca)
 sun.color.setHex(north?0xffdfcd:0xffcb92)
 $('h1').textContent=arenas[arena].name
}
function buildCrossing(){
 springs[0][0]=-4;springs[1][0]=4
 // The river runs under the span. The two springs are in one watershed.
 for(let x=-20;x<=20;x++)for(let z=-6;z<=2;z++){
  if(Math.abs(z+2)<=3.35+Math.cos(x*.57))tiles.delete(key(x,bed,z))
 }
 for(const side of [-1,1]){
  const x=side*12
  // Real bridge piers, rooted in the riverbed. The span hangs from two
  // narrow timber abutments and comes down if both are severed.
  for(let i=-2;i<=2;i++)for(let z=-4;z<=0;z++){
   put(x+i,bed,z,0x737887,'stone')
   for(let y=0;y<=1;y++)put(x+i,y,z,stone())
  }
  tower(x,-2,8,true)
  for(const end of [-1,1]){
   for(let y=5;y<=7;y++)for(let z=-3;z<=-1;z++)tiles.delete(key(x+end*2,y,z))
  }
  // A stair from either river bank reaches a door through the tower.
  for(let z=-3;z<=0;z++)for(let dx=-2;dx<=2;dx++)put(x+dx,4,z,0x957590)
  for(let y=5;y<=7;y++)tiles.delete(key(x,y,0))
  for(let y=3;y<7;y++){
   const flag=at(x,y,1)
   if(!flag||flag.type!=='cloth')continue
   tiles.delete(flag.id)
   put(x+side,y,1,flag.color,'cloth')
  }
  for(let z=1;z<=5;z++){
   put(x,bed,z,stone())
   for(let y=0;y<=5-z;y++)put(x,y,z,0xb4a2b1,'stairs')
  }
  for(let y=0;y<4;y++){
   const sx=side*(9-y)
   for(let z=-3;z<=-1;z++){
    if(!at(sx,bed,z))put(sx,bed,z,stone())
    for(let h=0;h<=3-y;h++)put(sx,h,z,stone())
   }
  }
  for(const z of [-4,0]){
   for(let i=1;i<=4;i++)for(let y=0;y<i;y++){
    if(!at(x+side*i,bed,z))put(x+side*i,bed,z,0x737887)
    put(x+side*i,y,z,0x877288)
   }
  }
  for(const z of [6,14]){
   for(let n=0;n<2;n++)put(6*side,n,z,0x778597)
   put(6*side,2,z,0xffb758,'lantern')
  }
  tower(side*16,-16,6,false)
  for(let z=-8;z>=-14;z--){
   const h=2+(z%2===0?1:0)
   for(let y=0;y<h;y++)put(side*17,y,z,0x627c92)
  }
  // The terraced wooden docks are flammable, down to the pilings.
  for(let i=3;i<=9;i++)for(let z=3;z<=5;z++)put(i*side,0,z,0xab6844,'timber')
  for(const i of [4,8]){
   put(i*side,1,4,0xd78e47,'wood')
   put((i+1)*side,1,4,0xb96b31,'wood')
   put(i*side,2,4,0xd08246,'wood')
  }
  for(let i=0;i<=4;i++){
   for(let z=6;z<=9;z++)put((14+i)*side,0,z,0x86433c,'timber')
  }
 }
 for(let x=-9;x<=9;x++){
  for(let z=-3;z<=-1;z++)put(x,4,z,x%2?0xbe7942:0xd09049,'timber')
  for(const z of [-3,-1]){
   if(x%2===0)put(x,5,z,0x784239,'timber')
   if(x%4===0)put(x,6,z,0xffb758,'lantern')
   const h=Math.round(x*x*.046)
   if(h>0)for(let y=0;y<h;y++)put(x,3-y,z,0x884235,'timber')
  }
 }
 // Gold teeth and lanterns frame the far archway.
 for(let x=-10;x<=10;x++){
  const y=7-Math.floor((x*x)/30)
  put(x,y,-16,x%2===0?0xf4ac5e:0x7e8ca3,'gilt')
  put(x,y+1,-16,stone())
  if(Math.abs(x)>=9)for(let k=0;k<y;k++)put(x,k,-16,stone())
  if(!(x%5))put(x,y+2,-16,0xffca72,'lantern')
 }
 for(let x=-10;x<=9;x++){
  const a=7-Math.floor((x*x)/30),b=7-Math.floor((x+1)**2/30)
  if(a!==b)put(x,Math.max(a,b),-16,0xbfa6a2)
 }
 fluidDirty=true
}
function openAtlas(){
 stroke=orbit=null;keys.clear();inspecting=null
 const panel=$('#atlas'),grid=$('#maps')
 grid.replaceChildren()
 arenas.forEach((map,i)=>{
  const button=document.createElement('button')
  button.innerHTML=symbol(map.icon,29)+'<strong>'+map.name+'</strong><span>'+map.sub+'</span>'
  button.classList.toggle('active',arena===i)
  button.onclick=()=>{
   if(arena!==i){
    arena=i
    reset()
   }
   panel.close()
  }
  grid.appendChild(button)
 })
 slotLabels()
 panel.showModal()
}
function slotKey(index=saveIndex){return index?slot+'.'+index:slot}
function slotLabels(){
 const list=$('#slots')
 list.replaceChildren()
 for(let i=0;i<3;i++){
  let desc='Empty'
  try{
   const s=JSON.parse(localStorage.getItem(slotKey(i)))
   if(s?.tiles){
    desc=(arenas[s.arena||0]?.name||'World')+' · '+(s.mode?'Wave '+s.wave:'Sandbox')
   }
  }catch{desc='Unavailable'}
  const b=document.createElement('button')
  b.textContent='Slot '+(i+1)+'   ·   '+desc
  b.classList.toggle('active',i===saveIndex)
  b.setAttribute('aria-pressed',String(i===saveIndex))
  b.onclick=()=>{saveIndex=i;slotLabels()}
  list.appendChild(b)
 }
 $('#save').title='Replace save in slot '+(saveIndex+1)
 $('#load').title='Restore slot '+(saveIndex+1)
}
function bindAtlas(){
 $('#map').onclick=openAtlas
 $('#closeAtlas').onclick=()=>$('#atlas').close()
 slotLabels()
}
