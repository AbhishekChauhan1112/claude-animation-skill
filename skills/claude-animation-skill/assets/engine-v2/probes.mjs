import {readFileSync} from 'node:fs'
import {pose,tool,lens,inspect,stride} from './src/motion.mjs'
import assert from 'node:assert/strict'
const doc=JSON.parse(readFileSync(process.argv[2],'utf8'))
const rows=[]
const last=new Map()
for(let f=0;f<doc.frames;f++){
 const shot=doc.shots.filter(s=>s.start<=f).at(-1)
 const row=inspect(doc,f),cam=lens(shot,f)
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
    const x=t*p.speed+(k.x-t*p.speed+side*.24)
    const slip=Math.abs((last.get(key)??x)-x)
    assert(slip<1e-8&&k.y===0,'Shoe drift at '+f)
    last.set(key,x);row.slip=Math.max(row.slip??0,slip)
   }
  }
 }
 rows.push(row)
}
console.log(JSON.stringify(rows))
