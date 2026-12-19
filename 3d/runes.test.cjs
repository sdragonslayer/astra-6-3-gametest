// Run with node 3d/runes.test.cjs. No browser or third-party modules needed.
const assert=require('node:assert/strict')
const {readRune}=require('./runes')
const points=list=>list.map(([x,y])=>({x,y}))
const spell=(list,selected=0)=>readRune(points(list),selected)[0]
const samples=[
 [[0,0],[25,13],[90,46]],
 [[0,98],[60,0],[100,117]],
 Array.from({length:41},(_,i)=>[54*Math.cos(i*.154),43*Math.sin(i*.154)]),
 [[0,0],[115,6],[5,104],[108,115]],
 [[0,0],[45,105],[100,8]],
 Array.from({length:62},(_,i)=>[51*Math.cos(i*.19),56*Math.sin(i*.19)]),
 [[0,0],[96,12],[91,113],[-15,95],[-2,14]],
 [[0,0],[40,80],[60,20],[90,80],[130,0]]
]
for(const [i,path] of samples.entries()){
 for(const factor of [.5,1,3])for(const angle of [-.15,0,.15]){
  const cos=Math.cos(angle),sin=Math.sin(angle)
  const varied=path.map(([x,y])=>[320+factor*(x*cos-y*sin),197+factor*(x*sin+y*cos)])
  assert.equal(spell(varied),i,'forward '+i)
  assert.equal(spell(varied.reverse()),i,'backwards '+i)
 }
 assert.equal(spell([[20,20],[21,21]],i),i,'click preserves selection')
}
assert.equal(spell([[0,0],[100,0],[100,100],[0,100],[0,60]]),6,'open corner')
assert.equal(spell([[0,0],[95,10],[103,100],[-5,96],[0,23]]),6,'uneven box')
assert.equal(spell([[10,40],[40,10],[100,70],[70,100],[10,40]]),6,'tilted box')
assert.equal(spell([[0,0],[30,104],[64,8]]),4,'narrow valley')
assert.equal(spell([[0,100],[45,0],[60,110]]),1,'narrow peak')

// Include off-corner starts, rounded corners, inconsistent speed, jitter,
// duplicate samples and screen-space rotations. Compare against smooth ovals.
for(let j=0;j<48;j++){
 const angle=j*.167,cos=Math.cos(angle),sin=Math.sin(angle)
 for(const box of [true,false]){
  const path=[]
  for(let i=0;i<77;i++){
   const t=i*.08+j*.19
   const axis=v=>box?Math.tanh(v*3):v
   const x=axis(Math.cos(t))*70+1.32*Math.sin(i*19)
   const y=axis(Math.sin(t))*54+1.15*Math.cos(i*5)
   path.push([x*cos-y*sin,y*cos+x*sin])
   if(i%5===0)path.push(path.at(-1))
  }
  assert.equal(spell(path),box?6:2,'closed shape '+j)
 }
}
console.log('Rune recognition tests passed')
