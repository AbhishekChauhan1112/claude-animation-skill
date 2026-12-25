import {readFileSync} from 'node:fs'
import {lens,staged,people,screen,gait,over,onDoor,grasp,tear,DOOR,TAPE,PART,STEP} from './rig.mjs'
import assert from 'node:assert/strict'
const doc=JSON.parse(readFileSync(process.argv[2],'utf8')),rows=[],last=new Map(),dist=(a,b)=>Math.hypot(...a.map((v,i)=>v-b[i]))
for(let f=0;f<doc.frames;f++){
 const s=doc.shots.filter(s=>s.start<=f).at(-1),c=lens(s,f)
 assert(c.focus>.1&&c.focus<800,'Focus outside clip range at '+f)
 const row={frame:f,shot:s.start,actors:people(s).length,slip:0,headWidth:0,headEdge:'',legStretch:0,armReach:0,table:'',focus:c.focus},{list}=staged(s,f,c.eye)
 people(s).forEach((st,n)=>{
  const p=list[n]
  p.ground.forEach((q,i)=>{if(q.lift||!gait(st).n||q.id<0||s.state.run?.[st.id])return;const key=[s.start,st.id,i,q.id].join('/'),a=[q.x,q.z],m=last.has(key)?dist(a,last.get(key)):0;assert(m<1e-8,`Foot slides for ${st.id} at `+f);last.set(key,a);row.slip=Math.max(row.slip,m)})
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
 const q=s.state
 // The garage: nobody stands in the wall or in the swinging door, the camera stays out of the wall
 if(s.set==='garage'){const a=over(q.open,f,0);people(s).forEach((st,n)=>{const [x,,z]=list[n].pos;if(z>0)assert(z>.10,`${st.id} stands in the wall at `+f);else assert(x>DOOR.x+.1&&x<DOOR.x+DOOR.w-.1,`${st.id} stands beside the opening at `+f)
   const u=(x-DOOR.x)*Math.cos(a)+z*Math.sin(a),v=Math.abs(-(x-DOOR.x)*Math.sin(a)+z*Math.cos(a));assert(!(u>-.05&&u<DOOR.w+.10&&v<.10),`${st.id} stands in the door at `+f)})
  assert(c.eye[2]>.12||a>.3,'Camera in the wall at '+f)
  // Fingers on the tape: the hand that peels stays within a strip's length of the lock
  const h=q.tape?.hand;if(h){const w=grasp(s,f,list,h),n=people(s).findIndex(p=>p.id===h[0]),a1=screen(w,c),a2=screen(list[n].handWorld(h[1]),c),lock=onDoor(a,DOOR.w,DOOR.y,DOOR.t/2);row.table=dist(w,lock);assert(Math.hypot(a1[0]-a2[0],a1[1]-a2[1])<.004,'Hand drawn beside the tape at '+f);const pl=over(q.tape.peel,f,0),{at:tp,free}=tear(pl),d0=dist(w,onDoor(a,...tp));if(pl>.05&&!q.tape.loose)assert(d0<free*1.02&&d0>free*.35,`Tape stretched, ${d0.toFixed(3)} for ${free.toFixed(3)} at `+f);assert(q.tape.loose||dist(w,lock)<TAPE.face*2+DOOR.t+.08,`Hand ${dist(w,lock).toFixed(2)} from the tape at `+f)}}
 if(s.set==='office')people(s).forEach((st,n)=>{const z=list[n].pos[2];assert(Math.abs(z-PART.z)>.16||list[n].pos[0]<PART.x0||list[n].pos[0]>PART.x1,`${st.id} stands in the partition at `+f)})
 rows.push(row)
}
console.log(JSON.stringify(rows))
