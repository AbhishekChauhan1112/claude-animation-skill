// The island that is a ship: painted hull, grey steel, and a jungle of cut branches. Origin at the waterline amidships, bow at +z.
import React,{useMemo} from 'react'
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {Part,Ballast,cliff,metal,TONE,random,noise,stoneMat,rock} from './matter'
import {Glow} from './kit'
import {HULL,DECK,half,side,sheer,PALMS,crown,ROOF,SNAG,SCARF,ease,clamp} from './rig.mjs'
import {shore} from './Sea'
const {PI,sin,cos,min,max,abs,hypot,sqrt,pow}=Math
export const JUNGLE=['#2f8a3a','#4aa83f','#74c24a','#1f6b38','#8fd052','#3a9a48','#18583a','#a8d85a']
const GREY='#7f8b99',SLAB='#5c6877',PALE='#a3aebb',DARK='#2a313c'
const buf=(P,ix,C=null,U=null)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));if(C)g.setAttribute('color',new T.Float32BufferAttribute(C,3));if(U)g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setIndex(ix);g.computeVertexNormals();return g}
// ---- palms: a ringed trunk and sixteen feathered fronds
export function trunk(h,l){const n=46,m=12,P:number[]=[],C:number[]=[],ix:number[]=[],a=new T.Color('#8d745c'),b=new T.Color('#4f3f38'),c=new T.Color();for(let i=0;i<=n;i++){const t=i/n,x=l*pow(t,1.7),y=h*t,r=(.21-.10*t+.10*Math.exp(-t*14))*(1+.13*((t*h*4.6)%1)),k=(t*h*4.6)%1;for(let j=0;j<=m;j++){const q=j/m*2*PI;P.push(x+r*cos(q),y,r*sin(q));c.copy(b).lerp(a,.25+.75*k).multiplyScalar(.85+.3*noise(j*1.7,t*30,64,3));C.push(c.r,c.g,c.b)}}
 for(let i=0;i<n;i++)for(let j=0;j<m;j++){const q=i*(m+1)+j;ix.push(q,q+m+1,q+1,q+1,q+m+1,q+m+2)}return buf(P,ix,C)}
export function fronds(seed){const r=random(seed*97),P:number[]=[],C:number[]=[],ix:number[]=[],c=new T.Color(),tone=['#4fae3d','#6cc247','#3b9540','#8ccf4f','#2f8240']
 const quad=(a,b,q,w,col)=>{const i=P.length/3;for(const p of [a,b,q,w]){P.push(...p);C.push(col.r,col.g,col.b)}ix.push(i,i+1,i+2,i+1,i+3,i+2)}
 for(let k=0;k<22;k++){const dead=k>19,az=k*2.399+r()*.4,up=dead?-.9:1.10-.072*k+.18*(r()-.5),L=2.35+.65*r(),drop=dead?.35:1.0+.35*r(),X=cos(az),Z=sin(az),col=new T.Color(dead?'#a9824a':tone[Math.floor(r()*5)])
  const at=s=>{const d=L*s*(1-.16*s);return [d*cos(up*.8)*X,L*(sin(up*.8)*s-drop*.62*s*s),d*cos(up*.8)*Z]}
  for(let i=0;i<14;i++){const a=at(i/14),b=at((i+1)/14),w=.030*(1-i/15);c.copy(col).lerp(new T.Color('#c8d77a'),.45);quad([a[0]-Z*w,a[1],a[2]+X*w],[b[0]-Z*w,b[1],b[2]+X*w],[a[0]+Z*w,a[1]+.012,a[2]-X*w],[b[0]+Z*w,b[1]+.012,b[2]-X*w],c)}
  for(let i=0;i<34;i++)for(const e of [-1,1]){const s=.09+.90*i/34,a=at(s),q=at(min(1,s+.03)),len=.78*pow(sin(PI*(.10+.86*s)),.65)*(.88+.2*r()),f=.42+.5*s,dx=X*f-e*Z*(1-.35*s),dz=Z*f+e*X*(1-.35*s),n=hypot(dx,dz),sag=.30+.45*r()+(dead?.4:0),m=[a[0]+dx/n*len*.55,a[1]-len*.55*sag*.55+.03,a[2]+dz/n*len*.55],t=[a[0]+dx/n*len,a[1]-len*sag,a[2]+dz/n*len],w=.043;c.copy(col).multiplyScalar(.78+.45*r())
   const px=X*w,pz=Z*w;quad([a[0]-px,a[1],a[2]-pz],[m[0]-px,m[1],m[2]-pz],[a[0]+px,a[1],a[2]+pz],[m[0]+px,m[1],m[2]+pz],c);c.multiplyScalar(1.18);quad([m[0]-px,m[1],m[2]-pz],[t[0]-px*.15,t[1],t[2]-pz*.15],[m[0]+px,m[1],m[2]+pz],[t[0]+px*.15,t[1],t[2]+pz*.15],c)}}
 return buf(P,ix,C)}
const store:any={},once=(k,f)=>store[k]||(store[k]=f())
const leafMat=()=>once('leaf',()=>new T.MeshStandardMaterial({vertexColors:true,side:T.DoubleSide,roughness:.50,envMapIntensity:.7})),barkMat=()=>once('bark',()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.95}))
export function Palm({p,h,lean=1,turn=0,seed=0,f=0,sway=.02,k=1}:any){const g=useMemo(()=>once('t'+h.toFixed(2)+lean.toFixed(2),()=>trunk(h,lean)),[]),l=once('f'+seed%4,()=>fronds(seed%4+1)),a=sway*sin(f*.055+seed*1.7),b=sway*.8*sin(f*.043+seed*2.9)
 return <group position={p} rotation={[b*.35,-turn,a*.35]}><mesh geometry={g} material={barkMat()} castShadow receiveShadow/><group position={[lean,h-.03,0]} rotation={[b*1.6,seed*1.3,a*1.6]} scale={k}><mesh geometry={l} material={leafMat()} castShadow receiveShadow/><mesh geometry={once('nuts',()=>mergeGeometries([0,1,2,3].map(i=>new T.SphereGeometry(.13,14,10).translate(.17*cos(i*1.7),-.10-.05*(i%2),.17*sin(i*1.7)))))} castShadow><meshStandardMaterial color="#6d4a2c" roughness={.7}/></mesh></group></group>}
// ---- hull. rocky pushes the skin out into boulders. patch [z,width] leaves a stretch of bare steel the painters have not reached.
function hull(rocky,patch){const nz=420,ny=40,P:number[]=[],C:number[]=[],U:number[]=[],S:number[]=[],ix:number[]=[],c=new T.Color(),wet=new T.Color('#2f3a33'),moss=new T.Color('#9fb867'),one=new T.Color('#ffffff'),warm=new T.Color('#ffe2bd'),f=cliff()
 for(const e of [-1,1]){const base=P.length/3;for(let i=0;i<=nz;i++){const z=-13.99+27.98*i/nz,top=sheer(z)+.22;for(let j=0;j<=ny;j++){const y=-.7+(top+.7)*j/ny,x=side(z,y),big=noise(z*.55+30,y*.8+20+e,64,3),mid=noise(z*1.5+30,y*1.9+9+e*3,64,5),u=z*.17+(e>0?.37:0),v=y*.23,d=rocky*(.62*pow(big,1.5)+.30*mid+.24*(f.at(u,v)-.35))*(1-.75*ease((y-1.35)/.6)),bow=max(0,z/HULL.L)
    P.push(e*(x+d),y+rocky*.18*(mid-.5),z+(rocky*.25*(big-.5)));U.push(u,v);c.copy(one).lerp(warm,big).lerp(moss,.65*ease((y-1.1+big*.8-.5)/.7)).lerp(wet,.86*ease((.42-y+.25*mid)/.30));C.push(c.r,c.g,c.b)
    const q=patch?ease((patch[1]*.5-abs(z-patch[0])+.55*(noise(z*2.6+9,y*3.1+5,64,9)-.5)+.22*(noise(z*9+9,y*11+5,128,11)-.5))/.05):0;S.push(q)}}
  for(let i=0;i<nz;i++)for(let j=0;j<ny;j++){const a=base+i*(ny+1)+j;e>0?ix.push(a,a+1,a+ny+1,a+1,a+ny+2,a+ny+1):ix.push(a,a+ny+1,a+1,a+1,a+ny+1,a+ny+2)}}
 const g=buf(P,ix,C,U);g.setAttribute('steel',new T.Float32BufferAttribute(S,1));return g}
const hullMat=rocky=>once('hull'+rocky,()=>{const m=stoneMat(cliff(),{vertexColors:true,n:rocky?1.9:.28,envMapIntensity:rocky?.75:1.0});m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nattribute float steel;varying float vSteel;').replace('#include <begin_vertex>','#include <begin_vertex>\nvSteel=steel;')
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying float vSteel;').replace('#include <color_fragment>','#include <color_fragment>\nfloat fresh=smoothstep(.35,.65,vSteel);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.23,.29,.36),fresh);').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor'+(rocky?'':'*.72')+',.42,fresh);').replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\nmetalnessFactor=mix(metalnessFactor,.55,fresh);')};return m})
// Seams, rivets, portholes and the hawse pipe. They sit on the plate, so the boulders of the daytime skin cover them.
export const ANCHOR=[side(11.2,1.45)+.05,1.42,11.2]
const plate=k=>{for(const e of [-1,1]){for(let i=0;i<13;i++){const z=-12.4+i*2.06;for(let j=0;j<13;j++){const y=.10+j*.135;if(y>sheer(z)+.05)continue;const x=side(z,y);for(const w of [-.07,.07])k.add(new T.SphereGeometry(.020,7,5),[e*(x+.004),y,z+w],PALE)}}
  for(let i=0;i<190;i++){const z=-12.9+i*.137,y=1.02;k.add(new T.SphereGeometry(.020,7,5),[e*(side(z,y)+.004),y,z],PALE)}
  for(let i=0;i<9;i++){const z=-9.5+i*2.05+1.0;if(z>9)continue;k.hoop([e*(side(z,1.36)+.030),1.36,z],.135,.034,PALE,[0,e*Math.atan2(1,Math.max(0,half(z-.2)-half(z+.2))/.4),0])}}}
// Stem of the bow, and the two hawse pipes the chains run through
const stem=k=>{k.soft([0,1.02,13.97],[.11,3.5,.15],SLAB,.02);for(const e of [-1,1]){const a=Math.atan2(half(11.0)-half(11.4),.4);k.hoop([e*(ANCHOR[0]-.03),ANCHOR[1]+.06,ANCHOR[2]],.17,.055,SLAB,[0,e*(PI/2-a),0]);k.cyl([e*(ANCHOR[0]-.05),ANCHOR[1]+.06,ANCHOR[2]],.15,.15,.05,'#0a0b10',[PI/2,0,e*-(PI/2-a)],28)}}
const lights=()=>Array.from({length:9},(_,i)=>-9.5+i*2.05+1.0).filter(z=>z<9)
// ---- everything above the deck, in navy grey
export const works=k=>{const s=k.soft
 // bridge block with a stepped front and a wheelhouse
 s([0,DECK+.95,3.2],[3.5,1.95,4.2],GREY,.07);s([0,DECK+1.96,3.2],[3.8,.10,4.5],SLAB,.03);s([0,DECK+2.75,3.7],[2.7,1.5,2.5],GREY,.07);s([0,DECK+3.56,3.7],[3.1,.12,2.9],SLAB,.04)
 for(const e of [-1,1]){s([e*1.62,DECK+2.35,3.9],[.55,.72,1.1],GREY,.05);for(let i=0;i<4;i++)s([e*1.765,DECK+1.15,1.7+i*.95],[.05,.36,.40],DARK,.05);for(let i=0;i<14;i++)k.add(new T.SphereGeometry(.022,7,5),[e*1.76,DECK+.18,1.25+i*.30],PALE)
  s([e*1.40,DECK+2.98,3.7],[.06,.50,1.9],DARK,.03)}
 s([0,DECK+2.98,4.965],[2.3,.52,.06],DARK,.03);for(const x of [-.72,0,.72])s([x,DECK+2.98,4.99],[.06,.56,.05],PALE,.01);s([0,DECK+.85,5.32],[.78,1.55,.06],SLAB,.03)
 const F=5.315;for(let i=0;i<24;i++)for(const y of [DECK+.10,DECK+1.80])k.add(new T.SphereGeometry(.021,7,5),[-1.66+i*.1445,y,F],PALE);for(const x of [-1.16,1.16]){k.soft([x,DECK+.95,F-.005],[.05,1.80,.03],SLAB,.01);for(let i=0;i<13;i++)for(const w of [-.055,.055])k.add(new T.SphereGeometry(.018,7,5),[x+w,DECK+.18+i*.128,F],PALE)}
 for(const e of [-1,1])for(let i=0;i<19;i++)k.add(new T.SphereGeometry(.020,7,5),[-1.25+i*.139,DECK+(e>0?3.40:2.12),4.965],PALE)
 s([0,DECK+.86,F+.02],[.90,1.66,.05],PALE,.03);s([0,DECK+.86,F+.05],[.72,1.48,.06],SLAB,.05);for(const y of [.42,1.30])s([-.40,DECK+y,F+.07],[.20,.09,.05],PALE,.02);k.hoop([.10,DECK+.92,F+.13],.13,.018,PALE);k.cyl([.10,DECK+.92,F+.10],.03,.03,.08,PALE,[PI/2,0,0]);for(let i=0;i<3;i++)k.cyl([.10,DECK+.92,F+.13],.010,.010,.26,PALE,[0,0,i*PI/3]);k.hoop([0,DECK+1.36,F+.085],.10,.022,PALE);k.cyl([0,DECK+1.36,F+.08],.095,.095,.02,'#10141c',[PI/2,0,0],24)
 for(const e of [-1,1]){k.cyl([1.42+e*.15,DECK+.98,F+.07],.018,.018,1.92,PALE);}for(let i=0;i<8;i++)k.cyl([1.42,DECK+.16+i*.235,F+.07],.014,.014,.30,PALE,[0,0,PI/2]);k.tube([[-1.52,DECK+.05,F+.05],[-1.52,DECK+1.5,F+.05],[-1.44,DECK+1.72,F+.05],[-.9,DECK+1.74,F+.05]],.035,SLAB,30);k.tube([[-1.62,DECK+.05,F+.04],[-1.62,DECK+1.88,F+.04]],.022,DARK,8)
 // funnel, vents, mast
 k.turn([[.60,0],[.62,.1],[.56,2.2],[.62,2.25],[.62,2.42],[.50,2.42]],[0,DECK+1.0,-.2],GREY);k.cyl([0,DECK+3.38,-.2],.50,.50,.05,'#0b0d12');k.cyl([0,DECK+2.9,-.2],.60,.60,.34,DARK,[0,0,0],40);s([0,DECK+.6,-.9],[2.6,1.2,3.0],GREY,.06)
 for(const [x,z] of [[-1.6,-3.2],[1.6,-3.2],[-1.5,1.0],[1.5,.5]]){k.cyl([x,DECK+.55,z],.17,.20,1.1,PALE);k.add(new T.SphereGeometry(.27,20,14),[x,DECK+1.18,z+.05],PALE)}
 k.cyl([0,DECK+3.5,2.2],.07,.13,2.2,GREY);k.cyl([0,DECK+4.1,2.2],.04,.04,1.6,GREY,[0,0,PI/2])
 // stern winch and depth-charge rack
 s([0,DECK+.35,-8.4],[1.9,.5,1.1],SLAB,.05);k.cyl([0,DECK+.75,-8.4],.42,.42,1.5,PALE,[0,0,PI/2],32);for(let i=0;i<4;i++)for(const e of [-1,1])k.cyl([e*.75,DECK+.45,-10.2-i*.55],.24,.24,.62,DARK,[0,0,PI/2],24)
 // capstan and bollards on the bow
 k.turn([[.34,0],[.30,.12],[.19,.35],[.28,.55],[.28,.62]],[0,sheer(10.4),10.4],SLAB);for(const e of [-1,1])for(const z of [8.6,11.8])for(const w of [-.16,.16]){k.cyl([e*(half(z)-.42),sheer(z)+.20,z+w],.075,.075,.42,DARK);k.cyl([e*(half(z)-.42),sheer(z)+.42,z+w],.10,.10,.05,DARK)}}
// Forward gun. It turns to turn and lifts to lift.
export function Gun({turn=0,lift=.12}:any){return <group position={[0,sheer(8)-.02,8]}><Part m="paint" make={k=>{k.turn([[.82,0],[.80,.14],[.60,.20],[.52,.62],[.60,.66]],[0,0,0],SLAB);for(let i=0;i<12;i++)k.add(new T.SphereGeometry(.035,8,6),[.70*cos(i*PI/6),.18,.70*sin(i*PI/6)],PALE)}}/>
 <group rotation-y={turn}><Part m="paint" make={k=>{const g=new T.Shape();g.moveTo(-.86,-.35);g.lineTo(.86,-.35);g.lineTo(.86,.55);g.quadraticCurveTo(.80,.95,.42,.98);g.lineTo(-.42,.98);g.quadraticCurveTo(-.80,.95,-.86,.55);g.closePath();const h=new T.Path();h.moveTo(-.17,-.12);h.lineTo(.17,-.12);h.lineTo(.17,.62);h.lineTo(-.17,.62);h.closePath();g.holes.push(h);k.add(new T.ExtrudeGeometry(g,{depth:.05,bevelEnabled:true,bevelSize:.02,bevelThickness:.02}),[0,1.0,.50],GREY,[-.16,0,0]);for(const e of [-1,1]){k.soft([e*.83,1.15,.14],[.05,1.0,.80],GREY,.02);k.soft([e*.34,.98,0],[.12,.72,.55],SLAB,.04);for(let i=0;i<7;i++)k.add(new T.SphereGeometry(.024,8,6),[e*.74,.75+i*.17,.585-.012*i],PALE)}}}/>
  <group position={[0,1.18,.05]} rotation-x={-lift}><Part m="steel" make={k=>{k.turn([[.17,-.7],[.19,-.4],[.18,.6],[.125,.72],[.105,2.4],[.125,2.44],[.125,2.62],[.09,2.62]],[0,0,0],'#6b7683',[PI/2,0,0]);k.cyl([0,0,2.615],.062,.062,.02,'#08090d',[PI/2,0,0])}}/><Part m="brass" make={k=>{k.hoop([.46,-.05,-.28],.20,.022,TONE.brass,[0,PI/2,0]);k.cyl([.40,-.05,-.28],.025,.025,.16,TONE.brass,[0,0,PI/2])}}/></group></group></group>}
// ---- cloth caught on a branch. A long red scarf with cream ends.
export function Ribbon({f,length=SCARF[0],wide=SCARF[1],wind=1,hang=.7}:any){const g=useMemo(()=>{const q=new T.PlaneGeometry(1,1,60,20),n=q.attributes.position.count,C=new Float32Array(n*3),a=new T.Color('#c80e1c'),b=new T.Color('#fff0d6'),c=new T.Color(),d=new T.Color('#211526');for(let i=0;i<n;i++){const x=q.attributes.position.getX(i)+.5,y=abs(q.attributes.position.getY(i));c.copy(y>.44||x>.985?d:(x>.80&&x<.86)||(x>.90&&x<.95)?b:a);C.set([c.r,c.g,c.b],i*3)}q.setAttribute('color',new T.BufferAttribute(C,3));return q},[]),b=useMemo(()=>Float32Array.from(g.attributes.position.array as any),[]),p=g.attributes.position
 for(let i=0;i<p.count;i++){const u=b[3*i]+.5,v=b[3*i+1],s=u*length,w=sin(u*8.4-f*.30*wind+v*.9),z=sin(u*5.6-f*.22*wind+1.2);p.setXYZ(i,s*(.93-.30*hang*u),v*wide*(.38+.62*min(1,u*7))*(1+.10*z)-hang*s*u*.52+.16*u*w,(.24*u+.03)*z+v*.10*w)}p.needsUpdate=true;g.computeVertexNormals()
 return <mesh geometry={g} castShadow><meshPhysicalMaterial vertexColors side={T.DoubleSide} roughness={.8} sheen={.25} sheenColor="#ff5a50" envMapIntensity={.45}/></mesh>}
// The scarf where it caught: one turn round the frond, a short end down and the long end in the wind
function Snagged({at,f,turn}:any){return <group position={at} rotation-y={turn}><mesh rotation={[.5,.9,.6]} position={[.02,-.05,.02]} scale={[1.25,.85,1]} castShadow><torusGeometry args={[.050,.052,14,30]}/><meshPhysicalMaterial color="#d01a27" roughness={.62} sheen={1} sheenColor="#ff8a80"/></mesh><group position={[.06,-.04,.05]}><Ribbon f={f} length={SCARF[0]*.80} hang={.40}/></group><group position={[-.02,-.08,.10]} rotation-z={-1.25}><Ribbon f={f+40} length={SCARF[0]*.32} hang={.1} wind={.4}/></group></group>}
// Chain from the hawse pipe. up 0 hangs into the water, 1 is hauled in.
export function Chain({up=0,f=0,from=ANCHOR,down=3.2}:any){const n=34,step=.155,g=useMemo(()=>{const c=new T.CatmullRomCurve3([[0,.10,0],[.062,.05,0],[.062,-.05,0],[0,-.10,0],[-.062,-.05,0],[-.062,.05,0]].map(a=>new T.Vector3(...a)),true);return project2(new T.TubeGeometry(c,30,.026,9,true))},[]),off=(up*down)%step
 return <group>{Array.from({length:n},(_,i)=>{const y=from[1]+.05-i*step+off;if(y<-(.4))return null;return <mesh key={i} geometry={g} material={metal('iron')} position={[from[0]+.05+.02*sin(i*.7+f*.05),y,from[2]+.012*sin(i*1.1)]} rotation-y={i%2?PI/2:0} castShadow/>})}</group>}
const project2=g=>{const n=g.toNonIndexed(),c=new Float32Array(n.attributes.position.count*3).fill(0).map((_,i)=>[.42,.40,.42][i%3]);n.setAttribute('color',new T.BufferAttribute(c,3));return n}
// A white lifebuoy with teal bands and its rope
function Buoy({p,r=.24}:any){return <group position={p}><Part m="gloss" share={'buoy'+r} make={k=>{k.hoop([0,0,0],r,r*.27,'#fff6e4');for(let i=0;i<4;i++){const a=i*PI/2+PI/4;const g=new T.TorusGeometry(r,r*.285,14,14,.5);g.rotateZ(a-.25);k.add(g,[0,0,0],'#1f8a86')}}}/><Part m="cloth" share={'buoyrope'+r} make={k=>{for(let i=0;i<4;i++){const a=i*PI/2+PI/4,P=[];for(let j=0;j<=8;j++){const t=a+j/8*PI/2,d=r*(1.30+.12*sin(j/8*PI));P.push([d*cos(t),d*sin(t),.02])}k.tube(P,.012,'#d9bd8c',14)}}}/></group>}
// ---- the jungle: mounds of leaves over a dark core
export const gone=(bare,z,x=0)=>bare&&bare.some(b=>z>b[0]&&z<b[1]&&(b[2]===undefined||x*b[2]>0))
export const mound=(z,a)=>{const h=ROOF(z)-sheer(z),n=noise(z*.62+30,a*1.5+20,64,3),m=noise(z*1.7+30,a*3.4+9,64,7),k=.80+.40*n+.12*m,c=cos(a);return [half(z)*(1.05+.10*m)*Math.sign(c)*pow(abs(c),.55)*(.92+.14*n),sheer(z)-.05+h*pow(max(0,sin(a)),.75)*k]}
function core(bare){const P:number[]=[],ix:number[]=[],C:number[]=[],nz=130,na=34;for(let i=0;i<=nz;i++)for(let j=0;j<=na;j++){const z=-13.7+27.4*i/nz,q=mound(z,PI*j/na);P.push(q[0]*.90,sheer(z)+(q[1]-sheer(z))*.86,z);const s=.5+.7*noise(z*4+9,j*.9+9,64,5);C.push(.030*s,.105*s,.045*s);if(i<nz&&j<na&&!gone(bare&&bare.map(b=>[b[0]-2.2,b[1]+2.2,b[2]]),z,q[0])){const a=i*(na+1)+j;ix.push(a,a+na+1,a+1,a+1,a+na+1,a+na+2)}}return buf(P,ix,C)}
export function Jungle({f=0,shake=0,bare=null,dense=1}:any){const inner=useMemo(()=>core(bare),[]),t=shake*.05,d=[t*sin(f*2.1),t*.5*sin(f*2.9+1),t*sin(f*2.5+2)]
 const roof=(lo,hi,size)=>r=>{const z=-13.5+27*r(),w=r(),up=r()<.62?Math.asin(pow(.03+.96*w,1/.75)):Math.acos(pow(.02+.96*w,1/.55)),a=r()<.5?up:PI-up,q=mound(z,a),k=lo+(hi-lo)*r();if(gone(bare,z,q[0]))return null;return [q[0]*k,z+(r()-.5)*.2,size*(.75+.6*r()),sheer(z)+(q[1]-sheer(z))*k]}
 return <group position={d as any}><mesh geometry={inner} receiveShadow><meshStandardMaterial vertexColors roughness={1} side={T.DoubleSide} envMapIntensity={.4}/></mesh>
  <Ballast kind="leaf" count={Math.round(21000*dense)} seed={71} gloss={.46} cols={JUNGLE} place={roof(.90,1.07,.135)}/>
  <Ballast kind="broad" count={Math.round(2600*dense)} seed={72} gloss={.42} cols={['#3f9e42','#66b945','#2c7f3d','#8fcf52','#4bb05a']} place={roof(.88,1.0,.30)}/>
  {/* Where the ship lies open, the cut edge of the jungle is leafy too */}
  {bare&&<Ballast kind="leaf" count={2600*bare.length*2} seed={75} gloss={.46} cols={JUNGLE} place={r=>{const b=bare[Math.floor(r()*bare.length)],e=r()<.5?0:1,z=b[e];if(abs(z)>13.2)return null;const u=r(),q=mound(z,PI*r()),k=sqrt(u);return [q[0]*k,z+(e?1:-1)*(.02+.30*r()),.15*(.7+.6*r()),sheer(z)+(q[1]-sheer(z))*(.12+.88*r())]}}/>}
  {/* Branches hung over the side to hide the edge of the deck */}
  <Ballast kind="leaf" count={Math.round(8200*dense)} seed={73} gloss={.46} cols={JUNGLE} place={r=>{const z=-13.8+27.6*r(),e=r()<.5?-1:1;if(gone(bare,z,e))return null;const len=.25+1.35*pow(noise(z*1.05+40,e*3+9,64,3),1.6)+.35*noise(z*4.1+9,e+9,64,5),y=sheer(z)+.25-len*pow(r(),.8);return [e*(side(z,max(.1,y))+.10+.34*r()),z,.115*(.75+.6*r()),y]}}/></group>}
// ---- the whole thing. rocky: daytime skin. steel: draw the ship under the leaves.
export function Ship({f=0,rocky=.62,steel=true,shake=0,bare=null,patch=null,scarf=null,chain=null,ports=0,gun=[0,.12],sway=.02,dense=1,pose=[0,0,0],palms=true}:any){
 const g=useMemo(()=>hull(rocky,patch),[]),deck=useMemo(()=>{const P:number[]=[],ix:number[]=[],U:number[]=[],C:number[]=[],n=120;for(let i=0;i<=n;i++){const z=-13.95+27.9*i/n,w=half(z)-.02;for(let j=0;j<=6;j++){const x=w*(j/3-1);P.push(x,sheer(z),z);U.push(x*1.1,z*.5);C.push(.92,.86,.80);if(i<n&&j<6){const a=i*7+j;ix.push(a,a+7,a+1,a+1,a+7,a+8)}}}return buf(P,ix,C,U)},[])
 const roll=.006*sin(f*.05),s=sway+shake*.10,k=crown(PALMS[0])
 return <group position={[pose[0],.035*sin(f*.045),pose[1]]} rotation={[0,pose[2],roll,'YXZ']}><mesh geometry={g} material={hullMat(rocky>.3)} castShadow receiveShadow/><mesh geometry={deck} material={metal('wood')} receiveShadow/>
  {steel&&<><Part m="paint" scale={.8} share="works" make={works}/><Part m="paint" share="plate" make={plate}/>{rocky<.3&&<Part m="paint" share="stem" make={stem}/>}{gun&&<Gun turn={gun[0]} lift={gun[1]}/>}</>}
   {steel&&rocky<.3&&<><Buoy p={[-.80,DECK+1.02,5.375]}/><Buoy p={[1.32,DECK+2.82,5.02]} r={.19}/><mesh position={[.62,DECK+1.56,5.40]}><sphereGeometry args={[.075,20,14]}/><meshBasicMaterial color={ports>0?new T.Color(2.2,1.5,.7):'#ffe9b8'} toneMapped={false}/></mesh><Part m="iron" share="cage" make={k=>{k.cyl([.62,DECK+1.66,5.38],.09,.10,.06,DARK);for(const a of [0,PI/2])k.hoop([.62,DECK+1.56,5.40],.095,.008,DARK,[0,a,0])}}/>
   {/* What is left of the camouflage hangs from the roof edges */}
   {bare&&<Ballast kind="leaf" count={900} seed={76} gloss={.46} cols={JUNGLE} place={r=>{const top=r()<.5,x=(r()*2-1)*(top?1.62:1.95),n=noise(x*2.2+30,top?4:9,64,3),y=top?DECK+3.62-.62*n*r():DECK+2.02-.50*n*r();if(n<.42)return null;return [x,(top?5.17:5.47)+.10*r(),.085*(.7+.6*r()),y]}}/>}</>}
  {ports>0&&lights().map(z=>[-1,1].map(e=><React.Fragment key={z+'/'+e}><mesh position={[e*(side(z,1.36)+.040),1.36,z]} rotation-y={e*Math.atan2(1,Math.max(0,half(z-.2)-half(z+.2))/.4)}><circleGeometry args={[.125,28]}/><meshBasicMaterial color={new T.Color(1.9*ports,1.25*ports,.5*ports)} toneMapped={false}/></mesh><Glow p={[e*(side(z,1.36)+.13),1.36,z+.02]} w={.40} c="#ffb95a" o={.32*ports}/></React.Fragment>))}
  {dense>0&&<Jungle f={f} shake={shake} bare={bare} dense={dense}/>}
  {palms&&PALMS.map(([x,z,h,l,t],i)=>gone(bare,z,x)?null:<Palm key={i} p={[x,sheer(z)-.2,z]} h={h} lean={l} turn={t} seed={i} f={f*(1+shake*9)} sway={s}/>)}
  {scarf!==null&&<Snagged at={[k[0]+SNAG[0],k[1]+SNAG[1],k[2]+SNAG[2]]} f={f} turn={scarf}/>}
  {chain!==null&&<Chain up={chain} f={f}/>}</group>}
// ---- a true island: beach, shelf and a round green hill
export function Cay({p,seed=1,f=0,leaves=1}:any){const [X,Z,R]=p,rise=(q,a)=>{const n=noise(cos(a)*q*3+30+seed*3,sin(a)*q*3+30,64,3),m=noise(cos(a)*q*9+30,sin(a)*q*9+30+seed,64,5);return -.55+.75*ease((1.30-q)/.42)+R*.46*pow(max(0,1-pow(q/.86,2)),.8)*(.45+.85*n)*(.85+.3*m)}
 const g=useMemo(()=>{const P:number[]=[],C:number[]=[],ix:number[]=[],nr=60,na=120,c=new T.Color(),sand=new T.Color('#ffe9b8'),wet=new T.Color('#d8b98a'),G=[new T.Color('#1f6b34'),new T.Color('#6cba45')];for(let j=0;j<=nr;j++)for(let i=0;i<=na;i++){const a=i/na*2*PI,q=1.35*j/nr,r=q*shore(R,a,seed),y=rise(q,a);P.push(r*cos(a),y,r*sin(a));c.copy(sand).lerp(wet,ease((.12-y)/.2)).lerp(G[0].clone().lerp(G[1],noise(a*6+9,q*20,64,9)),ease((.88-q+.12*(noise(a*4+9,3,64,3)-.5))/.06));C.push(c.r,c.g,c.b);if(j<nr&&i<na){const b=j*(na+1)+i;ix.push(b,b+1,b+na+1,b+1,b+na+2,b+na+1)}}return buf(P,ix,C)},[])
 const r0=random(seed*37+5),trees=useMemo(()=>Array.from({length:R>6?9:6},(_,i)=>{const a=i*2.4+r0()*.8,q=.50+.40*r0();return [q*shore(R,a,seed)*cos(a),rise(q,a)-.1,q*shore(R,a,seed)*sin(a),2.6+1.7*r0(),a]}),[])
 return <group position={[X,0,Z]}><mesh geometry={g} receiveShadow castShadow><meshStandardMaterial vertexColors roughness={.95}/></mesh>
  {leaves>0&&<Ballast kind="leaf" count={Math.round(min(5200,R*R*85)*leaves)} seed={200+seed} gloss={.5} cols={JUNGLE} place={r=>{const a=r()*6.283,q=.86*sqrt(r()),s=shore(R,a,seed)*q;return [s*cos(a),s*sin(a),.24*(.7+.7*r()),rise(q,a)+.16*r()]}}/>}
  {trees.map(([x,y,z,h,a],i)=><Palm key={i} p={[x,y,z]} h={h} lean={.8} turn={-a} seed={i+seed} f={f} k={.8}/>)}</group>}
