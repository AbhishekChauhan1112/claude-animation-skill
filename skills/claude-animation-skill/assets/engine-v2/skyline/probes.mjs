import {readFileSync} from 'node:fs'
import {lens,staged,screen,gait,LEDGE,DECK,ARCH,TERRACE,NEEDLE,COLLAR,needle} from './rig.mjs'
import assert from 'node:assert/strict'
assert(needle(0)<COLLAR-.3,'The needle does not fit through the opening')
const doc=JSON.parse(readFileSync(process.argv[2],'utf8')),rows=[],last=new Map(),dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
for(let f=0;f<doc.frames;f++){
 const s=doc.shots.filter(s=>s.start<=f).at(-1),c=lens(s,f)
 assert(c.focus>.1&&c.focus<800,'Focus outside clip range at '+f)
 const row={frame:f,shot:s.start,actors:s.staging.length,slip:0,headWidth:0,headEdge:'',legStretch:0,armReach:0,table:'',focus:c.focus},{list}=staged(s,f,c.eye)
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
  assert((st.role==='driver'?p.hands:p.hands.concat(p.feet)).every(q=>q[0]>18&&q[0]<1082&&q[1]>30&&q[1]<1790),`Limb outside the card for ${st.id} at `+f)
 })
 // Everybody stands on a floor, inside the railing and outside the steel
 s.staging.forEach((st,n)=>{if(st.role==='driver')return;const q=list[n].pos,W=s.set==='ledge'?LEDGE-.5:s.set==='terrace'?TERRACE-.45:0;if(s.set==='race'){const e=st.role==='will'?-1:1;assert(q[0]*e>1.45&&q[0]*e<8.4&&q[2]<-.15&&q[2]>-7,`${st.id} stands beside the roof at `+f);return}if(!W)return;assert(Math.abs(q[0])<W&&Math.abs(q[2])<W,`${st.id} stands in the railing at `+f);assert(Math.abs(q[1])<.001,`${st.id} floats at `+f);if(s.set==='ledge')assert(Math.abs(q[0])>ARCH[0][0]/2+.2||Math.abs(q[2])>ARCH[0][0]/2+.2,`${st.id} stands inside the crown at `+f)})
 rows.push(row)
}
console.log(JSON.stringify(rows))
