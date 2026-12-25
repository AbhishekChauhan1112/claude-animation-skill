// William's tower: stepped steel sunbursts, triangular windows, eagles, the lid and the needle.
import React,{useMemo} from 'react'
import * as T from 'three'
import {mergeGeometries,toCreasedNormals} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {metal,Part,tools,project,once,stoneMat,masonry} from './matter'
import {builder,wallMat,flatMat} from './City'
import {art} from './paint'
import {ARCH,LID,DECK,GROUND,needle,NEEDLE,LEDGE,EAGLE,PERCH} from './rig.mjs'
const {PI,sin,cos,abs,min,max,hypot,pow,sign,atan2}=Math
// ---- lofts: rings of points along a path, with flat or smooth shading
export function loft(rings,{smooth=true,cap=true}:any={}){const P:number[]=[],ix:number[]=[],n=rings[0].length;rings.forEach(r=>r.forEach(p=>P.push(...p)));for(let j=0;j<rings.length-1;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;ix.push(a,b,a+n,b,b+n,a+n)}
 if(cap)for(const [j,s] of [[0,-1],[rings.length-1,1]]){const m=[0,1,2].map(k=>rings[j].reduce((t,p)=>t+p[k],0)/n),c=P.length/3;P.push(...m);for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n;s>0?ix.push(a,b,c):ix.push(b,a,c)}}
 let g:any=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(ix);if(smooth)g.computeVertexNormals();g=g.toNonIndexed();if(!smooth)g.computeVertexNormals();return g}
const paint=(g,c)=>{const n=g.attributes.position.count,a=new Float32Array(n*3),k=new T.Color(c);for(let i=0;i<n;i++)k.toArray(a,i*3);g.setAttribute('color',new T.BufferAttribute(a,3));g.deleteAttribute('uv');return g}
// Outline of arch i at angle a (0 right, PI left)
export const prof=(i,a)=>{const [w,t]=ARCH[i],c=cos(a),s=max(0,sin(a));return [w/2*sign(c)*pow(abs(c),.80),t*pow(s,.74)]}
const outline=(i,n=72)=>Array.from({length:n+1},(_,k)=>prof(i,PI*k/n))
// Where a ray from the heart of the arch meets outline i
const hit=(i,a,yc)=>{let lo=0,hi=90;const [w,t]=ARCH[i];for(let k=0;k<26;k++){const m=(lo+hi)/2,x=abs(cos(a)*m),y=yc+sin(a)*m,q=x<w/2?t*pow(max(0,1-pow(pow(x/(w/2),1/.80),2)),.37):-1;y<q?lo=m:hi=m}return lo}
function face(){return once('crownface',()=>{const block:any[]=[],steel:any[]=[],bead:any[]=[],glass:any[]=[],rib:any[]=[],k=tools(),q=tools(),TINT=['#dfe4ee','#e9edf5','#d4dae6']
 ARCH.forEach(([w,t],i)=>{const D=w/2,pts=outline(i),sh=new T.Shape();sh.moveTo(pts[0][0],0);pts.forEach(p=>sh.lineTo(p[0],p[1]));sh.lineTo(pts[pts.length-1][0],0)
  block.push(paint(toCreasedNormals(new T.ExtrudeGeometry(sh,{depth:2*D,bevelEnabled:false,curveSegments:1}).translate(0,0,-D),.5),TINT[i%3]))
  // rolled edges, a heavy one outside and a fine one inside
  for(const [off,r] of [[0,.24],[-.62,.09]]){const c=new T.CatmullRomCurve3(pts.map(([x,y],j)=>{const a=pts[max(0,j-1)],b=pts[min(pts.length-1,j+1)],l=hypot(b[0]-a[0],b[1]-a[1])||1;return new T.Vector3(x-(b[1]-a[1])/l*off*-1*-1,y+(b[0]-a[0])/l*off*-1,D+.02)}));bead.push(paint(new T.TubeGeometry(c,110,r,8).toNonIndexed(),'#f2f5fa'))}
  const yc=i?ARCH[i-1][1]*.42:0,N=[15,13,13,11,11,9,7][i],inner=a=>i?hit(i-1,a,yc)+.30:hit(0,a,0)*.56,z=D+.04
  for(let j=0;j<N;j++){const a=PI*(j+.5)/N*.94+PI*.03,A=inner(a),B=hit(i,a,yc)-.80,L=B-A;if(L<1.5)continue
   const da=PI/N*.94,wd=min(da*A*.40,L*.42),dir=[cos(a),sin(a)],nx=[-dir[1],dir[0]],at=(r,s)=>[dir[0]*r+nx[0]*s,yc+dir[1]*r+nx[1]*s],tri=(g,b,h0,h1,z0,z1,c)=>{const s=new T.Shape(),p=[at(A+h0,-b),at(A+h0,b),at(A+h1,0)];s.moveTo(p[0][0],p[0][1]);s.lineTo(p[1][0],p[1][1]);s.lineTo(p[2][0],p[2][1]);s.closePath();g.push(paint(new T.ExtrudeGeometry(s,{depth:z1-z0,bevelEnabled:true,bevelSize:.05,bevelThickness:.05,bevelSegments:2}).translate(0,0,z0).toNonIndexed(),c))}
   tri(steel,wd+.26,.10,.30+L*.84,z-.02,z+.16,'#f4f6fb');tri(glass,wd,.28,.14+L*.76,z+.10,z+.17,'#1a2238')
   // glazing bars
   const m1=at(A+.3,0),m2=at(A+L*.74,0);k.box([(m1[0]+m2[0])/2,(m1[1]+m2[1])/2,z+.25],[.07,L*.74-.3,.05],'#c9d0de',[0,0,a-PI/2]);const c=at(A+.28+L*.24,0);k.box([c[0],c[1],z+.25],[wd*1.32,.07,.05],'#c9d0de',[0,0,a-PI/2])}
  // seams that run out like rays, with rivets
  for(let j=0;j<=N;j++){const a=PI*j/N*.94+PI*.03,A=inner(a),B=hit(i,a,yc)-.3;if(B-A<.5)continue;const r=(A+B)/2;q.box([cos(a)*r,yc+sin(a)*r,z],[.10,B-A,.12],'#f6f8fc',[0,0,a-PI/2]);for(let m=A+.4;m<B;m+=.62)for(const e of [-.2,.2])q.ball([cos(a)*m-sin(a)*e,yc+sin(a)*m+cos(a)*e,z],.055,'#ffffff',[1,1,.6])}
  if(!i){for(let j=0;j<5;j++)for(let m=0;m<2;m++){const x=(j-2)*2.5;q.box([x,1.9+m*3.1,D+.05],[1.75,2.3,.14],'#f0f3f9');glass.push(paint(new T.BoxGeometry(1.4,1.95,.1).toNonIndexed().translate(x,1.9+m*3.1,D+.13),'#1a2238'));k.box([x,1.9+m*3.1,D+.2],[.07,1.95,.05],'#c9d0de')}}
 })
 const all=l=>{const g:any=mergeGeometries(l.map(g=>{g.deleteAttribute('uv');return g}));const h=g.clone().rotateY(PI/2),m:any=mergeGeometries([g,h]);return project(m,.35)}
 const two=l=>{const o:any[]=[];l.forEach(g=>{for(const a of [0,PI])o.push(g.clone().rotateY(a))});return o}
 return {steel:all([...block,...two(steel)]),bead:all(two(bead)),glass:all(two(glass)),bars:all(two([k.done(),q.done()]))}})}
// ---- the eagle: one long neck with laid feathers, brow, hooked beak
function bird(){return once('eagle',()=>{const g:any[]=[],k=tools(),ring=(c,rx,ry,up,n=36)=>{const f=new T.Vector3(...(c[1] as [number,number,number])).normalize(),s=new T.Vector3(1,0,0),u=new T.Vector3().crossVectors(f,s).normalize();return Array.from({length:n},(_,i)=>{const a=2*PI*i/n,x=cos(a)*rx,y=sin(a)*ry*(sin(a)>0?up:1),p=new T.Vector3(...(c[0] as [number,number,number])).addScaledVector(s,x).addScaledVector(u,y);return [p.x,p.y,p.z]})}
 // z runs outward
 const S:any=[[[0,-.55,-.4],[0,.22,1],1.12,1.25],[[0,-.30,.5],[0,.30,1],1.08,1.18],[[0,.02,1.4],[0,.34,1],.98,1.04],[[0,.34,2.3],[0,.24,1],.84,.90],[[0,.52,3.0],[0,.06,1],.80,.84],[[0,.52,3.55],[0,-.10,1],.70,.72],[[0,.44,3.95],[0,-.2,1],.50,.52],[[0,.38,4.12],[0,-.2,1],.34,.38]]
 g.push(paint(loft(S.map(([p,d,rx,ry])=>ring([p,d],rx,ry,1))),'#dfe4ee'))
 // beak
 const B:any=[[[0,.40,3.9],[0,-.1,1],.40,.42],[[0,.40,4.35],[0,-.25,1],.33,.40],[[0,.26,4.80],[0,-.8,1],.23,.31],[[0,-.06,5.05],[0,-1,.35],.13,.20],[[0,-.40,5.04],[0,-1,-.2],.03,.05]]
 g.push(paint(loft(B.map(([p,d,rx,ry])=>ring([p,d],rx,ry,1.1))),'#f4f6fb'));k.tube([[-.34,.14,3.9],[-.30,.10,4.4],[-.12,-.02,4.78]],.035,'#6d7690',16);k.tube([[.34,.14,3.9],[.30,.10,4.4],[.12,-.02,4.78]],.035,'#6d7690',16)
 // brow and eye
 for(const e of [-1,1]){k.tube([[e*.80,.62,2.9],[e*.74,.98,3.35],[e*.50,.86,3.95],[e*.30,.66,4.3]],.15,'#f4f6fb',24);k.ball([e*.66,.62,3.52],.17,'#2a3146',[.6,1,1]);k.add(new T.TorusGeometry(.2,.045,10,28),[e*.72,.62,3.52],'#f4f6fb',[0,PI/2,0])}
 // feathers in rows, each row over the next
 const at=(t)=>{const m=t*4,i=min(3,Math.floor(m)),u=m-i,A=S[i],D=S[i+1],l=(a,b)=>a+(b-a)*u;return {p:A[0].map((v,q)=>l(v,D[0][q])),d:A[1].map((v,q)=>l(v,D[1][q])),rx:l(A[2],D[2]),ry:l(A[3],D[3])}}
 for(let j=0;j<13;j++){const t=.015+j*.076,q=at(t),n=20;for(let i=0;i<n;i++){const a=2*PI*(i+(j%2)*.5)/n;if(sin(a)<-.86)continue;const f=new T.Vector3(...(q.d as [number,number,number])).normalize(),s=new T.Vector3(1,0,0),u=new T.Vector3().crossVectors(f,s),o=s.clone().multiplyScalar(-cos(a)/q.rx).addScaledVector(u,sin(a)/q.ry).normalize(),c=new T.Vector3(...(q.p as [number,number,number])).addScaledVector(s,-cos(a)*q.rx).addScaledVector(u,sin(a)*q.ry)
   const h=new T.Shape(),w=PI*q.rx/n*1.02;h.moveTo(-w,.16);h.lineTo(w,.16);h.quadraticCurveTo(w*.95,-.34,0,-.50);h.quadraticCurveTo(-w*.95,-.34,-w,.16);const e=new T.ExtrudeGeometry(h,{depth:.035,bevelEnabled:true,bevelSize:.012,bevelThickness:.02,bevelSegments:2,curveSegments:8}).toNonIndexed()
   const Z=o,Y=f.clone().addScaledVector(o,.10).normalize(),X=new T.Vector3().crossVectors(Y,Z).normalize();Z.crossVectors(X,Y);e.applyMatrix4(new T.Matrix4().makeBasis(X,Y,Z).setPosition(c));g.push(paint(e,['#e6eaf3','#cfd6e4','#f0f3f9'][(i+j)%3]))}}
 // plinth
 k.box([0,-1.35,.1],[2.9,.9,2.6],'#c9d0de');k.box([0,-.80,-.1],[3.2,.24,2.9],'#f0f3f9')
 for(const e of [-1,1])for(let m=0;m<5;m++)k.ball([e*1.47,-1.35,-.9+m*.5],.07,'#ffffff')
 g.push(k.done());return project(mergeGeometries(g.map(q=>{q.deleteAttribute('uv');return q})),.5)})}
export const Eagle=(p)=><mesh geometry={bird()} material={metal('nirosta')} castShadow receiveShadow {...p}/>
// ---- the needle: four tall blades round a core, bolted rings
export function Needle({y=0}:any){const g=useMemo(()=>once('needle',()=>{const rings=Array.from({length:41},(_,j)=>{const u=j/40,h=NEEDLE.L*u,r=needle(u);return Array.from({length:16},(_,i)=>{const a=2*PI*i/16,k=i%4===0?1:i%4===2?.60:.66;return [cos(a)*r*k,h,sin(a)*r*k]})});const k=tools()
  for(let j=1;j<13;j++){const u=j/14,r=needle(u);k.add(new T.TorusGeometry(r*.70,.05+.05*(1-u),8,4),[0,NEEDLE.L*u,0],'#ffffff',[PI/2,0,0])}
  for(let i=0;i<4;i++){const a=i*PI/2;for(let m=0;m<150;m++){const u=m/170,r=needle(u);for(const e of [-1,1]){const w=e*(.10+.0*r);k.ball([cos(a)*r*.82-sin(a)*e*.13*r,NEEDLE.L*u+.1,sin(a)*r*.82+cos(a)*e*.13*r],.030,'#ffffff')}}}
  for(let j=0;j<46;j++){const u=j/52,r=needle(u);k.add(new T.CylinderGeometry(r*.655,r*.655,.035,8),[0,NEEDLE.L*u+.5,0],'#aeb6c8',[0,PI/8,0]);for(let i=0;i<8;i++){const a=(i+.5)*PI/4;for(const e of [-.15,.15])k.ball([cos(a+e)*r*.64,NEEDLE.L*u+.62,sin(a+e)*r*.64],.032*(1-u*.4),'#ffffff')}}
  k.ball([0,NEEDLE.L+.02,0],.16,'#ffffff');return project(mergeGeometries([paint(loft(rings.map(r=>[...r].reverse()),{smooth:false}),'#eef1f7'),k.done()]),.4)}),[]);return <mesh geometry={g} material={metal('nirosta')} position={[0,y,0]} castShadow receiveShadow/>}
// Looking down into the dark: rungs and ribs that fade after a few metres
const shaftMap=()=>once('shaftmap',()=>{const a=art(512,512),{g}=a;a.box(0,0,512,512,'#07060d');for(let j=0;j<9;j++){const r=250*Math.pow(.74,j),c=Math.round(78*Math.pow(.62,j));g.strokeStyle=`rgb(${c},${Math.round(c*.62)},${Math.round(c*.55)})`;g.lineWidth=13*Math.pow(.74,j);g.beginPath();g.arc(256,256,r,0,7);g.stroke();for(let i=0;i<8;i++){const t=i*PI/4+.2,q=r*.74;g.lineWidth=8*Math.pow(.74,j);g.beginPath();g.moveTo(256+cos(t)*r,256+sin(t)*r);g.lineTo(256+cos(t)*q,256+sin(t)*q);g.stroke()}}return a.tex})
// ---- shaft, ledge, crown, lid
export const BRICK=()=>masonry('whitebrick',{rows:22,wide:2.4,cols:['#f2ece2','#e6ddd2','#f7f3ea','#d9d0c8'],joint:'#a59a94',seed:9,bevel:.06,chip:.35})
export function Crown({s,f,pos=[0,0,0],spire=null,open=0,shaft=true}:any){const q=useMemo(()=>face(),[])
 const body=useMemo(()=>{const B=builder(),L=LEDGE,sh=y=>.42+.6*min(1,max(0,(y-GROUND)/130));B.tower('white',-L,L,GROUND,DECK-2.6,-L,L,'#ffffff',0,19,25,sh);for(const [e,h] of [[4,-70],[9,-118],[16,-150]])B.tower('white',-L-e,L+e,GROUND,h,-L-e,L+e,'#f4efe8',2,19,25,sh),B.slab(-L-e-.2,L+e+.2,h-.8,h+.4,-L-e-.2,L+e+.2,'#8a8088');return B.done()},[])
 const trim=useMemo(()=>{const L=LEDGE,m=stoneMat(BRICK(),{n:1.1,envMapIntensity:.9}),w=(a,b,c)=>project(new T.BoxGeometry(a,b,c).toNonIndexed(),.32);return {m,band:w(2*L+.02,2.6,2*L+.02),rail:w(2*L,.78,.5),floor:w(2*L-.4,.08,2*L-.4)}},[])
 return <group position={pos}>
  <mesh geometry={q.steel} material={metal('nirosta')} castShadow receiveShadow/><mesh geometry={q.bead} material={metal('chrome')} castShadow/><mesh geometry={q.bars} material={metal('nirosta')} castShadow receiveShadow/><mesh geometry={q.glass} material={metal('lacquer')} receiveShadow/>
  {shaft&&<>{body.walls.map(([k,b]:any)=><mesh key={k} geometry={b} material={wallMat(k)} receiveShadow castShadow/>)}<mesh geometry={body.flat} material={flatMat()} receiveShadow/>
  <mesh geometry={trim.band} material={trim.m} position={[0,DECK-1.3,0]} castShadow receiveShadow/>
  {[0,1,2,3].map(i=><mesh key={i} geometry={trim.rail} material={trim.m} rotation-y={i*PI/2} position={[sin(i*PI/2)*(LEDGE-.25),DECK+.39,cos(i*PI/2)*(LEDGE-.25)]} castShadow receiveShadow/>)}
  <Part m="nirosta" share="ledge" scale={.5} make={k=>{const L=LEDGE;for(let i=0;i<4;i++){const c=cos(i*PI/2),n=sin(i*PI/2),R=[0,i*PI/2,0],p=(x,y,z)=>[x*c+z*n,y,-x*n+z*c];k.soft(p(0,DECK+.83,L-.25),[2*L+.3,.13,.72],'#eef1f7',.05,R);k.box(p(0,DECK-2.7,L+.12),[2*L+.5,.34,.4],'#dfe4ee',R);k.box(p(0,DECK-.12,L+.1),[2*L+.3,.2,.3],'#dfe4ee',R);for(let j=0;j<17;j++){const x=(j-8)*1.9;k.cyl(p(x,DECK-1.4,L+.08),.62,.7,.22,'#e6eaf3',[PI/2,0,-i*PI/2*0],24)}}}}/>
  {EAGLE.map((a,i)=><Eagle key={i} rotation={[0,a,0]} scale={PERCH} position={[sin(a)*(LEDGE*1.414-1.7),DECK+1.80*PERCH,cos(a)*(LEDGE*1.414-1.7)]}/>)}</>}
  <Part m="nirosta" share="collar" scale={.5} make={k=>{k.turn([[3.9,LID-9],[3.0,LID-5.2],[2.62,LID-3],[2.55,LID-2.7],[2.55,LID-.5],[2.72,LID-.35],[2.72,LID]],[0,0,0],'#e6eaf3');for(let i=0;i<20;i++){const a=2*PI*i/20;k.ball([cos(a)*2.56,LID-1.0,sin(a)*2.56],.09,'#ffffff');k.ball([cos(a)*2.56,LID-2.2,sin(a)*2.56],.09,'#ffffff')}}}/>
  <mesh position={[0,LID-.95,0]} receiveShadow><cylinderGeometry args={[2.36,2.36,1.9,64,1,true]}/><meshStandardMaterial color="#59637c" metalness={.7} roughness={.45} side={T.BackSide}/></mesh><mesh position={[0,LID-.01,0]} rotation-x={-PI/2}><ringGeometry args={[2.36,2.72,64]}/><meshStandardMaterial color="#d9dfea" metalness={1} roughness={.35}/></mesh>
  <mesh position={[0,LID-1.72,0]} rotation-x={-PI/2}><circleGeometry args={[2.37,64]}/><meshBasicMaterial map={shaftMap()}/></mesh>
  {[-1,1].map(e=><group key={e} position={[e*2.6,LID,0]} rotation-z={-e*open*2.5}><Part m="nirosta" share={'lid'+e} scale={.5} make={k=>{const s=new T.Shape();s.absarc(0,0,2.7,-PI/2,PI/2,false);s.closePath();k.add(new T.ExtrudeGeometry(s,{depth:.2,bevelEnabled:true,bevelSize:.05,bevelThickness:.05}).rotateX(-PI/2).rotateY(e>0?0:PI).translate(-e*2.6,.05,0),[0,0,0],'#eef1f7');for(let i=0;i<9;i++){const a=(i-4)*.36;k.ball([e*cos(a)*2.35-e*2.6,.30,sin(a)*2.35],.09,'#ffffff')}}}/></group>)}
  {spire!==null&&<Needle y={LID+spire-NEEDLE.L}/>}
 </group>}
