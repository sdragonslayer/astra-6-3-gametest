// Run with node smoke.cjs <path-to-Chrome-or-Chromium>
const fs=require('node:fs')
const path=require('node:path')
const {pathToFileURL}=require('node:url')
const {execFileSync}=require('node:child_process')
const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'moonfall-'))
const page=path.join(dir,'smoke.html')
try{
 const html=fs.readFileSync(path.join(__dirname,'index.html'),'utf8')
  .replace('<head>', '<head><script>window.failures=[];window.onerror=message=>failures.push(message);localStorage.moonfallBook="null"</script>')
  .replace(/<script src="([a-z]+\.js)"><\/script>/g,(_,src)=>
   '<script>'+fs.readFileSync(path.join(__dirname,src),'utf8')+'</script>')
 const check=`<script>
try{
const tick=n=>{for(let i=0;i<n;i++)step(1/120)}
function assert(ok,name){if(!ok)throw Error(name)}
assert(!failures.length,failures.join(', '))
assert(Array.isArray(learned)&&!learned.length,'ignore invalid saved spellbook')
canvas.setPointerCapture=()=>{}
const pointer=(x,y)=>({pointerId:4,clientX:x,clientY:y,button:0})
canvas.onpointerdown(pointer(700,300))
canvas.onpointercancel({pointerId:5})
assert(stroke?.id===4,'ignore unrelated cancellation')
canvas.onlostpointercapture({pointerId:4})
assert(!stroke&&!shots.length,'lost capture cancels without casting')
canvas.onpointerdown(pointer(700,300))
canvas.onpointermove(pointer(950,360))
canvas.onpointerup(pointer(980,370))
assert(shots.length===1&&mana<90,'gesture')
reset()
tick(240)
assert(enemies.length===3&&player.hp===5,'spawn')
aim={x:240,y:80}
for(let i=0;i<3;i++){select(i);draw()}
cast(0,240,80);tick(60)
assert(enemies.length===2,'bat '+enemies.length)
for(let m of enemies)cast(2,m.x,m.y)
tick(120)
assert(!enemies.length,'vortex '+enemies.length)
tick(300);assert(wave===2&&regen===14&&enemies.some(m=>m.imp),'wave')
reset();tick(240);cast(1,92,108);tick(4)
assert(enemies[0].frozen>0,'ice')
reset();active=true
for(let i=0;i<6000&&!dead;i++)step(1/120)
assert(dead,'no death '+JSON.stringify(enemies))
tick(260);assert(player.hp===5&&!active,'respawn')
$('#mode').click();tick(240)
assert(!combat&&!enemies.length,'mode')
for(let i=0;i<3;i++){
 reset();tick(180);down('KeyA');tick(14);onkeyup({code:'KeyA'});cast(i,100,150);down('KeyD');tick(48);onkeyup({code:'KeyD'})
 assert(player.x>240,'move')
}
reset();aim={x:168,y:201};down('KeyE');assert(held,'lift')
aim={x:220,y:110};down('KeyE');assert(!held&&props[0].thrown,'throw')
explode(49,150);assert(props.some(b=>b.rock),'debris')
reset();explode(152,202);assert(props[0].burn,'fire')
ice(168,200,1);assert(!props[0].burn,'extinguish')
reset();player.x=725;tick(180);assert(camera>440,'camera');draw()
select(4)
for(const key of ['1','2','3'])onkeydown({code:'Digit'+key,key})
assert(selected===4,'number keys')
onkeydown({code:'KeyF'});assert(rune===4,'fuse key')
onkeydown({code:'KeyF'});assert(rune===null,'cancel')
stroke=[{x:100,y:100},{x:150,y:100},{x:100,y:150},{x:150,y:150}]
assert(target()[0]===3,'bolt')
stroke=[{x:100,y:100},{x:130,y:150},{x:160,y:100}]
assert(target()[0]===4,'meteor')
reset();vortex(240,202,1);tick(12)
assert(!tile(240,212)&&props.some(b=>b.material==='soil'&&b.y<208),'torn soil')
const spark={x:270,y:202,vx:0,vy:0}
swirl(spark,1/120);assert(spark.vx<0&&spark.vy>0,'swirl')
reset();meteor(240,208,1);tick(120);assert(!tile(240,212),'meteor crater')
for(let a=0;a<5;a++)for(let b=a;b<5;b++){reset();inscribe(a);cast(b,275,190);tick(20);draw()}
assert(learned.length===15,'fuse')
$('#duel').click();tick(160);down('KeyJ');tick(80);draw()
assert(player.hp===4,'p2 shot '+player.hp)
reset();tick(160)
player.x=220;rival.x=260
explode(240,player.y-9)
assert(player.vx<0&&rival.vx===-player.vx&&rival.vy===player.vy,'symmetric duel knockback')
reset();tick(160)
for(let i=0;i<24&&!winner;i++){down('KeyQ');tick(145)}
assert(winner==='Violet','winner '+rival.hp)
$('#duel').click();assert(combat&&!duel,'exit')
document.title='PASS'
}catch(e){document.title=e.stack}
</script>`
 fs.writeFileSync(page,html.replace('</body>',()=>check+'</body>'))
 const result=execFileSync(process.argv[2]||'chromium',[
  '--headless','--disable-gpu','--window-size=1200,675','--dump-dom',
  '--user-data-dir='+path.join(dir,'profile'),pathToFileURL(page).href
 ],{cwd:dir,encoding:'utf8',timeout:30000})
 const title=result.match(/<title>([\s\S]*?)<\/title>/)?.[1]
 if(title!=='PASS')throw Error(title||'No test result')
 console.log('Moonfall Keep smoke tests passed')
}finally{
 fs.rmSync(dir,{recursive:true,force:true,maxRetries:3})
}
