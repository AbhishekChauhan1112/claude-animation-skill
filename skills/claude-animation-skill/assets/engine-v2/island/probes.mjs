import {readFileSync} from 'node:fs'
import {lens,staged,screen,gait,planeAt,shipAt,room,half,ROOF} from './rig.mjs'

import assert from 'node:assert/strict'
const doc=JSON.parse(readFileSync(process.argv[2],'utf8')),rows=[],last=new Map(),dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
for(let f=0;f<doc.frames;f++){
 const s=doc.shots.filter(s=>s.start<=f).at(-1),c=lens(s,f)
 assert(c.focus>.1&&c.focus<200,'Focus outside clip range at '+f)
 const row={frame:f,shot:s.start,actors:s.staging.length,slip:0,headWidth:0,headEdge:'',legStretch:0,armReach:0,planeGap:'',focus:c.focus},{list}=staged(s,f,c.eye)
 s.staging.forEach((st,n)=>{
  const p=list[n]
  p.ground.forEach((q,i)=>{if(q.lift||!gait(st).n||q.id<0)return;const key=[s.start,st.id,i,q.id].join('/'),a=[q.x,q.z],m=last.has(key)?dist(a,last.get(key)):0;assert(m<1e-8,`Foot slides for ${st.id} at `+f);last.set(key,a);row.slip=Math.max(row.slip,m)})
  if(!st.crop){
   const wide=Math.tan(c.fov*Math.PI/360)*.5625
   const w=.545*st.k/(2*dist(p.headWorld,c.eye)*wide),h=screen(p.headWorld,c)
   row.headWidth=Math.max(row.headWidth,w)
   assert(w<.31,`Head too large ${w.toFixed(2)} for ${st.id} at `+f);assert(h[2]>.45,'Camera inside a head at '+f)
   if(h[0]>-.2&&h[0]<1.2){const e=Math.min(h[0]-w/2,1-h[0]-w/2);row.headEdge=row.headEdge===''?e:Math.min(row.headEdge,e);assert(e>-.02,`Head cut by the frame edge ${e.toFixed(2)} for ${st.id} at `+f)}
   p.hands.forEach((h,i)=>{const r=Math.hypot(h[0]-p.hip[0]-(i?95:-95),h[1]-p.hip[1]+268);row.armReach=Math.max(row.armReach,r);assert(r<420,`Arm overstretched ${r.toFixed(0)} for ${st.id} at `+f)})
   p.feet.forEach(q=>{const r=Math.hypot(q[0]-p.hip[0],q[1]-p.hip[1]);row.legStretch=Math.max(row.legStretch,r);assert(r<560,`Leg overstretched ${r.toFixed(0)} for ${st.id} at `+f)})
  }
  assert(p.hands.concat(p.feet).every(q=>q[0]>18&&q[0]<1082&&q[1]>30&&q[1]<1790),`Limb outside the card for ${st.id} at `+f)
 })
 // The aircraft clears every crown and the jungle roof. The camera stays out of the hull and above the water.
 const gap=room(s,f);if(gap!==null){row.planeGap=gap;assert(gap>.25,`Aircraft ${gap.toFixed(2)} from the island at `+f)}
 assert(s.set==='lap'||c.eye[1]>.12,'Camera under water at '+f)
 const h=shipAt(s,f);if(h){const C=Math.cos(h[2]),S=Math.sin(h[2]),dx=c.eye[0]-h[0],dz=c.eye[2]-h[1],x=dx*C-dz*S,z=dx*S+dz*C;assert(s.state.bare||Math.abs(z)>14.3||!(Math.abs(x)<half(z)+.5&&c.eye[1]<ROOF(z)+.2),'Camera inside the jungle at '+f)}
 rows.push(row)
}
console.log(JSON.stringify(rows))
