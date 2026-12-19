'use strict'

// Sample at even distances so a pause at a corner or a fast mouse doesn't
// give part of a rune more weight. Accept ordinary {x,y} points for testing.
function runeSamples(points,count){
 const lengths=[0]
 for(let i=1;i<points.length;i++){
  const a=points[i-1],b=points[i]
  lengths.push(lengths[i-1]+Math.hypot(b.x-a.x,b.y-a.y))
 }
 const result=[points[0]]
 let j=1
 for(let i=1;i<count-1;i++){
  const d=lengths.at(-1)*i/(count-1)
  while(j<points.length-1&&lengths[j]<d)j++
  const a=points[j-1],b=points[j]
  const f=(d-lengths[j-1])/(lengths[j]-lengths[j-1]||1)
  result.push({x:a.x+(b.x-a.x)*f,y:a.y+(b.y-a.y)*f})
 }
 result.push(points.at(-1))
 return result
}

const openRunes=[
 [1,[[0,1],[.5,0],[1,1]]],
 [4,[[0,0],[.5,1],[1,0]]],
 [7,[[0,0],[.25,1],[.5,.14],[.75,1],[1,0]]],
 [3,[[0,0],[1,0],[0,1],[1,1]]],
 [3,[[1,0],[0,0],[1,1],[0,1]]]
].map(([spell,coords])=>[spell,runeSamples(coords.map(([x,y])=>({x,y})),32)])

function openRune(points){
 const path=runeSamples(points,32)
 let best=.235,match=0
 for(const [spell,template] of openRunes){
  let forward=0,reverse=0
  for(let i=0;i<path.length;i++){
   const p=path[i],a=template[i],b=template[31-i]
   forward+=Math.hypot(a.x-p.x,a.y-p.y)
   reverse+=Math.hypot(b.x-p.x,b.y-p.y)
  }
  const error=Math.min(forward,reverse)/path.length
  if(error<best){best=error;match=spell}
 }
 return match
}

// Edges of a box point in four directions 90 degrees apart. Multiplying
// their headings by four lines them up, even when the box is tilted.
// A loop has headings in every direction so the vectors cancel out.
function boxScore(points){
 const ring=runeSamples([...points,points[0]],65)
 let x=0,y=0
 for(let i=0;i<64;i++){
  const a=ring[(i+62)%64],b=ring[(i+2)%64]
  const angle=4*Math.atan2(b.y-a.y,b.x-a.x)
  x+=Math.cos(angle);y+=Math.sin(angle)
 }
 return Math.hypot(x,y)/64
}

function readRune(points,choice){
 const a=points[0],b=points.at(-1)
 let l=a.x,t=a.y,r=a.x,u=a.y
 for(const p of points){
  l=Math.min(l,p.x);r=Math.max(r,p.x);t=Math.min(t,p.y);u=Math.max(u,p.y)
 }
 const w=r-l,h=u-t,size=Math.hypot(w,h)
 if(size<14)return [choice,b.x,b.y,1]
 const cx=(r+l)/2,cy=(u+t)/2
 const power=Math.max(.9,Math.min(1.5,.86+size/780))
 const line=[0,b.x,b.y,power]
 if(Math.min(w,h)<size*.15)return line
 const path=[a]
 for(const p of points){
  const prev=path.at(-1)
  if(Math.hypot(p.x-prev.x,p.y-prev.y)>=size*.012)path.push(p)
 }
 if(path.at(-1)!==b)path.push(b)
 let winding=0,area=0,length=0
 for(let i=1;i<path.length;i++){
  const p=path[i-1],q=path[i]
  const ax=p.x-cx,ay=p.y-cy,bx=q.x-cx,by=q.y-cy
  const cross=ax*by-ay*bx
  winding+=Math.atan2(cross,ax*bx+ay*by)
  area+=cross
  length+=Math.hypot(q.x-p.x,q.y-p.y)
 }
 const turns=Math.abs(winding)/(2*Math.PI)
 const gap=Math.hypot(a.x-b.x,a.y-b.y)
 const fill=Math.abs(area+(b.x-cx)*(a.y-cy)-(b.y-cy)*(a.x-cx))/(2*w*h)
 if(turns>1.46&&length>size*2.65)return [5,cx,cy,power]
 if(turns>.68&&gap<size*.53&&Math.hypot((a.x-b.x)/w,(a.y-b.y)/h)<.77&&length>size*1.7&&fill>.33){
  const threshold=choice===6?.24:choice===2?.44:.36
  return [boxScore(path)>threshold?6:2,cx,cy,power]
 }
 if(length<size*1.09)return line
 const spell=openRune(path.map(p=>({x:(p.x-l)/w,y:(p.y-t)/h})))
 if(!spell)return line
 if(spell===3)return [3,b.x,b.y,power]
 return [spell,cx,spell===7?cy:u,power]
}

if(typeof module!=='undefined')module.exports={readRune}
