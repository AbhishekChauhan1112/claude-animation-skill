import {readFileSync} from 'node:fs'
import {pose,tool,lens,inspect,stride,actorScale,leg,body,pullback} from './src/motion.mjs'
import assert from 'node:assert/strict'
const doc=JSON.parse(readFileSync(process.argv[2],'utf8'))
const rows=[]
const last=new Map()
for(let f=0;f<doc.frames;f++){
 const shot=doc.shots.filter(s=>s.start<=f).at(-1)
 const row=inspect(doc,f),cam=lens(shot,f)
 const metrics=shot.actors.map((_,i)=>framing(shot,f,i,cam))
 row.headWidth=Math.max(...metrics.map(a=>a.head))
 row.coatWidth=Math.max(...metrics.map(a=>a.coat))
 row.pullback=pullback(shot)
 row.reviewFraming=shot.lens!=="insert"&&row.headWidth>.2624?1:0
 assert(cam.focus>.04&&cam.focus<65,'Focus outside clip range at '+f)
 assert(row.headGap<1e-8,'Rig offset at '+f)
 const p=pose(shot,f),bit=tool(shot,f)
 row.axialError=null;row.slip=null
 for(const side of [-1,1]){
  if(row.left!==null){
   const [x,y,z]=p.wrist(side).map((v,i)=>v-bit.center[i])
   const co=Math.cos(bit.angle),si=Math.sin(bit.angle)
   const err=Math.hypot(x*co-z*si-side*.30,y,z*co+x*si)
   assert(err<1e-8,'Auger contact at '+f)
   row.axialError=Math.max(row.axialError??0,err)
  }
  if(p.walk){
   const t=f-shot.start,k=stride(t,side,p.speed,p.step)
   if(k.stance){
    const key=[shot.start,side,k.start].join('/')
    const scale=actorScale(shot,0)
    const x=t*p.speed+scale*leg(p,t,side,scale).foot[0]
    const slip=Math.abs((last.get(key)??x)-x)
    assert(slip<1e-8&&k.y===0,'Shoe drift at '+f)
    last.set(key,x);row.slip=Math.max(row.slip??0,slip)
   }
  }
 }
 rows.push(row)
}
console.log(JSON.stringify(rows))
// Match the Raised Hands projected diameter convention. This measures the rig,
// not a segmentation of hats, hair, limbs or foreground occluders.
function framing(shot,f,i,cam){
 const bankBack=shot.set==='bank'&&i===1
 const poseAt=bankBack?pose({...shot,action:'drill'},f-shot.start):pose(shot,f,i)
 const k=actorScale(shot,i)
 const dx=poseAt.walk?(f-shot.start)*poseAt.speed:0
 const x=i-(shot.actors.length-1)/2
 let origin
 if(shot.set==='boat')origin=[0,0,0]
 else if(shot.set==='bank')origin=bankBack?[.68,.35,-3.8]:[-.38,-.17,0]
 else if(shot.set==='quay')origin=[x*1.17+dx,0,.04-i*.21]
 else origin=[x*1.81+dx-(poseAt.walk?(shot.move[1]-shot.start)*poseAt.speed/2:0),0,0]
 const direction=cam.aim.map((v,j)=>v-cam.eye[j])
 const length=Math.hypot(...direction)
 const angle=shot.set==='boat'?.009*Math.sin(f*.082):0
 function width(local,diameter){
  const [x,y,z]=local,a=Math.cos(angle),b=Math.sin(angle)
  const point=[a*x-b*y,b*x+a*y,z]
  const depth=direction.reduce((v,d,j)=>v+d*(origin[j]+k*point[j]-cam.eye[j])/length,0)
  assert(depth>0,'Subject behind camera at '+f)
  return k*diameter/(2*depth*Math.tan(cam.fov*Math.PI/360)*9/16)
 }
 return {head:width(poseAt.head,2*.604*body.head),coat:width(poseAt.hips,2*.505*body.coatX)}
}
