'use strict'

const kit=[
 {name:'Stone',icon:'build',type:'stone',color:0x8c799c},
 {name:'Timber',icon:'build',type:'timber',color:0xc67d45},
 {name:'Ice',icon:'frost',type:'ice',color:0x81e6ff},
 {name:'Crate',icon:'build',type:'wood',color:0xca8642},
 {name:'Lamp',icon:'spark',type:'lantern',color:0xffb663},
 {name:'Wall',icon:'shield',type:'wall',color:0x9ba4bb},
 {name:'Tower',icon:'keep',type:'tower',color:0xcda5ff},
 {name:'Monster',icon:'swords',type:'monster',color:0xa6e17e},
 {name:'Erase',icon:'reset',type:'erase',color:0xff7c92}
]
const planChanges=new Map(),edits=[]
let building=false,brush=0,turn=0
function showKit(){
 $('#spells').hidden=building;$('#kit').hidden=!building
 $('#build').hidden=mode
 $('#build').classList.toggle('active',building)
 $('#build').lastElementChild.textContent=building?'Cast':'Build'
 $('#build').setAttribute('aria-pressed',String(building))
 $('#kit').querySelectorAll('button').forEach((b,i)=>b.classList.toggle('active',i===brush))
}
function bindKit(){
 $('#build').onclick=toggleBuilding
 for(const [i,tool] of kit.entries()){
  const b=document.createElement('button')
  b.innerHTML=symbol(tool.icon,21)+tool.name
  b.style.setProperty('--ink','#'+tool.color.toString(16).padStart(6,'0'))
  b.onclick=()=>{brush=i;showKit();cue('page');b.blur()}
  $('#kit').appendChild(b)
 }
}
function resetKit(){
 building=false;edits.length=0;planChanges.clear()
 turn=brush=0
 showKit()
}
function toggleBuilding(){
 if(mode||!hp||paused())return
 if(held)dropHeld()
 stroke=orbit=null;rune=null;inspecting=null
 building=!building;edits.length=0
 if(!building){
  collapse()
  if(mobs.length)started=true
 }
 showKit();cue('page')
}
function updatePlan(id,b){
 if(b)blueprint.set(id,b)
 else blueprint.delete(id)
 planChanges.set(id,b?[b.x,b.y,b.z,b.color,b.type]:null)
}
function restorePlan(list){
 for(const [id,row] of list||[]){
  if(!row)updatePlan(id,null)
  else{
   const [x,y,z,color,type]=row
   updatePlan(id,{id,x,y,z,color,type})
  }
 }
}
function removeBlock(b){
 tiles.delete(b.id);fires.delete(b.id);reconstruction.delete(b.id)
 if(b.y===bed)fluidDirty=true
 dirty=true
}
function occupied(x,y,z){
 if(overlapsWizard(x,y,z))return true
 return mobs.some(m=>{
  const p=m.o.position
  return Math.abs(p.x-x)<.92&&Math.abs(p.z-z)<.92&&Math.abs(p.y-y-.5)<bestiary[m.kind].center+.46
 })
}
function rotateKit(){
 turn=(turn+1)%4;cue('page')
}
function proposal(){
 const {type,color}=kit[brush]
 aim()
 const blocks=[]
 let origin
 if(aimTile){
  origin=new V(aimTile.x,aimTile.y,aimTile.z)
  if(type!=='erase')origin.add(aimNormal)
 }else if(type!=='erase'&&!aimMob&&pick.ray.direction.y<-.001){
  const d=(bed-pick.ray.origin.y)/pick.ray.direction.y
  const q=pick.ray.at(d,new V())
  if(d>0&&Math.max(Math.abs(q.x),Math.abs(q.z))<22.5)origin=new V(Math.round(q.x),bed,Math.round(q.z))
 }
 if(type==='erase'&&aimMob)return {erase:aimMob,blocks,valid:true}
 if(!origin)return {blocks,valid:false,reason:'Aim at a surface'}
 let reason=''
 function block(dx,dy,dz,t=type,c=color){
  for(let i=0;i<turn;i++)[dx,dz]=[-dz,dx]
  const x=origin.x+dx,y=origin.y+dy,z=origin.z+dz
  if(!inside(x,y,z))reason='Outside the arena'
  else if(t!=='erase'&&(at(x,y,z)||occupied(x,y,z)))reason='Space occupied'
  blocks.push([x,y,z,c,t])
 }
 if(type==='wall'){
  for(let x=-2;x<=2;x++)for(let y=0;y<(x%2?3:4);y++)block(x,y,0,'stone',y===3?0xa38c9b:0x82728c)
 }else if(type==='tower'){
  for(let x=-2;x<=2;x++)for(let z=-2;z<=2;z++){
   if(Math.max(Math.abs(x),Math.abs(z))!==2)continue
   for(let y=0;y<6;y++){
    if(z===2&&!x&&y<3)continue
    if(y===5&&(x+z)%2)continue
    const window=y===3&&(!x||!z)
    block(x,y,z,'stone',window?0xffb653:y===5?0xa38c9b:(x+y+z)%2?0x77668a:0x82728c)
   }
  }
  for(let x=-1;x<=1;x++)for(let z=-1;z<=1;z++)block(x,4,z,'timber',0xaa6b42)
  for(const x of [-2,2])for(const z of [-2,2])block(x,6,z,'lantern',0xffb758)
 }else if(type==='monster'){
  const kind=Object.keys(bestiary)[turn]
  if(mobs.length>=16)reason='Creature limit reached'
  for(let y=0;y<(kind==='golem'?3:kind==='bat'?4:2);y++)block(0,y,0,type,bestiary[kind].color)
  return {monster:kind,origin,blocks,valid:!reason,reason}
 }else block(0,0,0)
 if(type!=='erase'&&tiles.size+blocks.length>walls.instanceMatrix.count)reason='Block limit reached'
 return {blocks,valid:!reason,reason}
}
function editArena(){
 const placement=proposal()
 if(!placement.valid){cue('empty');notifyWorld(placement.reason);return}
 const undo=[]
 if(placement.monster){
  const p=placement.origin
  const m=createCreature(placement.monster,random()*TAU)
  placeCreature(m,p.x,p.z)
  m.base=p.y;m.o.position.y=p.y+(m.kind==='bat'?3.55:bestiary[m.kind].center)
  undo.push({created:m})
 }else if(placement.erase){
  const m=placement.erase
  undo.push({deleted:m})
  clear(m.o);mobs.splice(mobs.indexOf(m),1)
 }else{
  for(const [x,y,z,color,type] of placement.blocks){
   const id=key(x,y,z),prev=tiles.get(id)
   undo.push({id,prev,plan:blueprint.get(id),fire:fires.get(id),repair:reconstruction.get(id)})
   if(prev)removeBlock(prev)
   const b=type==='erase'?null:put(x,y,z,color,type)
   updatePlan(id,b)
  }
 }
 edits.push(undo)
 if(edits.length>64)edits.shift()
 cue('grab')
}
function undoBuilding(){
 if(!edits.length){notifyWorld('No edits to undo');return}
 const actions=edits.at(-1)
 if(actions.some(({prev:b})=>b&&occupied(b.x,b.y,b.z)))return notifyWorld('Move clear to undo')
 for(const action of actions){
  if(action.created){
   const m=action.created
   clear(m.o);mobs.splice(mobs.indexOf(m),1)
  }else if(action.deleted){mobs.push(action.deleted);scene.add(action.deleted.o)}
  else{
   const {id,prev,plan,fire,repair}=action,b=tiles.get(id)
   if(b)removeBlock(b)
   if(prev)put(prev.x,prev.y,prev.z,prev.color,prev.type)
   if(fire)fires.set(id,fire)
   if(repair)reconstruction.set(id,repair)
   updatePlan(id,plan)
  }
 }
 edits.pop();cue('page')
}
function drawConstruction(){
 marker.visible=false;aimPreview.count=0
 if(orbit)return
 const plan=proposal()
 const color=plan.valid?0x7effcc:0xff4945
 for(const [x,y,z,,type] of plan.blocks){
  const size=type==='erase'?1.045:.973
  instance(aimPreview,type==='erase'?0xff4242:color,x,y+.5,z,size,size,size)
 }
 if(plan.erase){
  const p=plan.erase.o.position
  ring(p.x,p.y,p.z,1.2,0xff6565,2)
 }
 if(aimPreview.count)aimPreview.instanceMatrix.needsUpdate=aimPreview.instanceColor.needsUpdate=true
}
function constructionHints(){
 const tool=kit[brush],target=tool.type==='monster'?bestiary[Object.keys(bestiary)[turn]].name:tool.name
 const text='Build · '+target+' · '+(tool.type==='monster'?'Q change creature':'Q rotate')+' · Z undo · C cast'
 const label=$('#casting')
 label.hidden=false;textIfChanged(label,text)
}
