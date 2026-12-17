// node smoke.cjs <path to Chrome or Chromium>
const fs=require('node:fs')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const {execFileSync}=require('node:child_process')
const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'moonfall3d-'))
try{
 const page=path.join(dir,'test.html')
 const base=pathToFileURL(__dirname+path.sep).href
 const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8')
 const test=`<script>
 try{
 function tick(n){for(let i=0;i<n;i++)update(1/90);follow();hud();renderer.render(scene,camera)}
 tick(120)
function assert(ok,msg){if(!ok)throw Error(msg)}
assert(pos.y===0&&jumps===2,'land')
keys.add('KeyW');tick(45);keys.clear()
assert(pos.z<9,'walk')
onkeydown({code:'Space',preventDefault(){}});tick(20)
assert(pos.y>1,'jump')
reset();tick(125)
const total=tiles.size
const click=(x,y)=>{stroke=[new T.Vector2(x,y)];cast();stroke=null}
click(innerWidth/2,innerHeight*.47);tick(90)
assert(tiles.size<total&&debris.length,'fireball')
spell(1,new V(3,0,2),1);tick(2)
assert(at(3,2,2)?.type==='ice','wall')
spell(2,new V(3,1,2),1);tick(10)
assert(!at(3,2,2)&&storms.length,'storm')
reset();tick(120)
onkeydown({code:'KeyF'});assert(rune===0,'fuse')
select(4);click(innerWidth*.5,innerHeight*.4)
assert(attacks.length===2&&rune===null,'fusion')
tick(110)
assert(tiles.size<total,'meteor')
$('#mode').click();tick(120)
assert(mobs.length===4,'wave')
spell(3,mobs[0].o.position.clone(),1);assert(mobs[0].hp===1,'bolt')
spell(3,mobs[0].o.position.clone(),1);tick(5)
assert(mobs.length<4,'slime')
assert(ctx.getError()===0,'WebGL')
reset();tick(120)
reset();tick(120)
onkeydown({code:'KeyG'});keys.add('Space');tick(110);keys.clear()
assert(flying&&pos.y>9,'flight')
tick(100);const alt=pos.y;tick(60);assert(Math.abs(pos.y-alt)<.02,'hover')
reset();tick(120)
const screen=new V(-11,5,-8).project(camera)
mouse.set((screen.x+1)*innerWidth/2,(1-screen.y)*innerHeight/2)
lift();assert(held?.blocks.length>8,'tower lift')
keys.add('KeyQ');tick(30);keys.clear()
assert(held.o.rotation.y>.2,'spin')
lift();assert(!held&&chunks.some(c=>c.thrown),'throw')
tick(180);assert(debris.length>0,'impact')
reset();tick(120)
stroke=Array.from({length:70},(_,i)=>new T.Vector2(300+80*Math.cos(i*.18),200+80*Math.sin(i*.18)))
assert(gesture()[0]===5,'double loop');stroke=null
spell(5,new V(-11,0,-8),1)
const before=tiles.size
tick(90);assert(tiles.size<before-50&&tornados[0].o.position.z< -10,'tornado')
toggleTime()
const hold=debris[0].o.position.clone()
tick(30);assert(debris[0].o.position.equals(hold),'frozen')
arrange();assert(debris.filter(b=>b.arranged).length>50,'arrange')
const saved=debris[0].o.position.clone()
toggleTime();tick(5);assert(!debris[0].o.position.equals(saved),'release')
reset();tick(120);spell(5,new V(-11,0,-8),1);tick(60)
assert(renderer.info.render.calls<100,'debris batching')
toggleTime()
spell(0,new V(8,0,-5),1)
const count=tiles.size,objects=debris.filter(b=>b.solid).length
$('#save').click()
assert(localStorage.getItem(slot),'save')
reset();$('#load').click()
assert(tiles.size===count&&frozen&&debris.length===objects&&attacks.length&&tornados.length,'restore')
assert(mode&&mobs.length===4,'survival restored')
tick(5);toggleTime();tick(30)
assert(ctx.getError()===0,'render after restore')
mode=false;reset();tick(120)
blink();assert(pos.z===3&&mana===88,'blink')
pos.set(0,0,1)
put(0,0,0,0x888888)
blink();assert(pos.z>.5,'blink collision')
reset();tick(120)
grabSection(at(-11,4,-9));toggleTime()
const n=held.blocks.length
restore(JSON.parse(JSON.stringify(snapshot())))
assert(held?.blocks.length===n&&frozen,'held section restored')
tick(10)
reset()
for(const b of tiles.values())if(b.y===0)tiles.delete(b.id)
collapse()
assert(chunks.some(c=>c.blocks.length>100),'disconnected castle')
reset();tick(120)
for(let i=0;i<240;i++)fragments(new V(0,3,0),0xbb88ff,1,true)
arrange();tick(8)
assert(debris.filter(b=>b.arranged).length===240&&rubble.count===240,'large volley')
toggleTime();tick(10)
assert(ctx.getError()===0,'volley render')
 document.title="PASS"
 }catch(e){document.title=e.stack}
 </script>`
 fs.writeFileSync(page,html.replace('<meta charset','<base href="'+base+'"><meta charset').replace('</html>',()=>test+'</html>'))
 const output=execFileSync(process.argv[2]||'chromium',[
  '--headless','--window-size=1200,675','--enable-unsafe-swiftshader','--use-angle=swiftshader',
  '--user-data-dir='+path.join(dir,'profile'),'--dump-dom',pathToFileURL(page).href
 ],{cwd:dir,encoding:'utf8',timeout:60000})
 const result=output.match(/<title>([\s\S]*?)<\/title>/)?.[1]
 if(result!=='PASS')throw Error(result||'Missing test result')
 console.log('3D smoke tests passed')
}finally{
 fs.rmSync(dir,{recursive:true,force:true,maxRetries:3})
}
