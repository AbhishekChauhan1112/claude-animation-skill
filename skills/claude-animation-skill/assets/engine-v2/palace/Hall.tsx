// The throne hall: polished stone that mirrors the room, lacquered columns with gold dragons, painted beams, brackets, lattice doors and silk.
import React,{useMemo,useRef} from 'react'
import * as T from 'three'
import {useFrame,useThree} from '@react-three/fiber'
import {art} from './paint'
import {Glow,Motes,Steam} from './kit'
import {Air,Part,field,fbm,noise,once,cl,rock,stoneMat,metal,random,tools,project} from './matter'
import {STEP,COLS,ROWS,BEAM,THRONE} from './rig.mjs'
const {PI,sin,cos,abs,min,max,floor,hypot}=Math
export const GOLD='#ffc04a',RED='#b3161a',st=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)}
// ---- polished surfaces show the room a second time, drawn from below the surface
export function Gloss({y,children,mat,power=.6,blur=1}:any){
 const size=useThree(o=>o.size),ref=useRef<any>(null)
 const w=useMemo(()=>{const t=new T.WebGLRenderTarget(Math.round(size.width*.6),Math.round(size.height*.6),{type:T.HalfFloatType,samples:2}),u={mir:{value:t.texture},tm:{value:new T.Matrix4()},pw:{value:power},bl:{value:blur}}
  mat.onBeforeCompile=s=>{Object.assign(s.uniforms,u);s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform mat4 tm;varying vec4 mv_;varying vec3 wp_;').replace('#include <project_vertex>','#include <project_vertex>\nwp_=(modelMatrix*vec4(transformed,1.)).xyz;mv_=tm*vec4(wp_,1.);')
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nuniform sampler2D mir;uniform float pw,bl;varying vec4 mv_;varying vec3 wp_;')
    .replace('#include <opaque_fragment>',`{vec2 q=mv_.xy/mv_.w*.5+.5+normal.xy*vec2(.010,.0);vec3 r=vec3(0.);float W=0.;float sp=6.2832*fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));for(int i=0;i<12;i++){float a=sp+float(i)*2.4,k=sqrt((float(i)+.5)/12.);vec2 o=vec2(cos(a)*.0032,sin(a)*.0060)*k*bl*(.5+roughnessFactor*2.);r+=min(texture2D(mir,q+o).rgb,vec3(3.));W+=1.;}r/=W;
     float c=clamp(dot(normalize(cameraPosition-wp_),vec3(0.,1.,0.)),0.,1.);float F=pw*(.055+.80*pow(1.-c,3.4))*(1.-.55*smoothstep(.25,.75,roughnessFactor));outgoingLight=outgoingLight*(1.-.55*F)+r*F;}\n#include <opaque_fragment>`)};mat.needsUpdate=true
  return {t,u,cam:new T.PerspectiveCamera()}},[size.width,size.height,mat])
 w.u.pw.value=power
 useFrame(({gl,scene,camera})=>{const c=camera as T.PerspectiveCamera,m=w.cam,d=new T.Vector3();if(c.position.y<=y+.005)return;c.getWorldDirection(d)
  m.fov=Math.min(90,c.fov*1.12);m.aspect=c.aspect;m.near=c.near;m.far=c.far;m.position.set(c.position.x,2*y-c.position.y,c.position.z);m.lookAt(c.position.x+d.x,2*y-c.position.y-d.y,c.position.z+d.z);m.updateProjectionMatrix();m.updateMatrixWorld()
  w.u.tm.value.multiplyMatrices(m.projectionMatrix,m.matrixWorldInverse)
  const old=gl.getRenderTarget(),cp=gl.clippingPlanes,au=gl.shadowMap.autoUpdate;ref.current.visible=false;gl.clippingPlanes=[new T.Plane(new T.Vector3(0,1,0),-y-.001)];gl.setRenderTarget(w.t);gl.clear();gl.render(scene,m);gl.setRenderTarget(old);gl.clippingPlanes=cp;gl.shadowMap.autoUpdate=au;ref.current.visible=true},0)
 return <group ref={ref}>{children}</group>}
// Square court tiles of dark polished clay, each fired a little differently
const slab=()=>once('slab',()=>field(1024,(u,v,o)=>{const n=4,x=u*n,y=v*n,i=floor(x),j=floor(y),d=min(min(x-i,1-x+i),min(y-j,1-y+j)),e=st(.006,.026,d),t=noise(i+.5+31*j,j*3+.5,64,7),big=fbm(u,v,6,4,11),fine=fbm(u,v,48,3,15),scr=st(.72,.8,noise(u*26+v*14,v*30-u*9,30,3))*.05,s=(.72+.40*t)*(.70+.55*big)+.12*(fine-.5);o[0]=e*(.8+.12*t)+fine*.015;o[1]=mix(16,74,s)*(.35+.65*e);o[2]=mix(12,56,s)*(.35+.65*e);o[3]=mix(18,62,s)*(.35+.65*e);o[4]=cl(mix(.9,.20+.18*big+.10*fine+scr,e),.1,1)},7))
const mix=(a,b,t)=>a+(b-a)*t
// ---- painted things
// Blue-green mountains on gold leaf, the court painting of the time
function landscape(){const W=2400,H=1700,a=art(W,H,63),{g,rnd,box,grad,path,oval,glow}=a;box(0,0,W,H,'#86673a')
 for(let y=0;y<H;y+=113)for(let x=0;x<W;x+=113){const k=rnd();box(x,y,112,112,`rgba(${k>.5?240:70},${k>.5?214:46},${k>.5?160:20},${.06+.15*rnd()})`);g.strokeStyle='#8a5a1a40';g.lineWidth=2;g.strokeRect(x,y,113,113)}
 oval(1730,330,120,120,'#d2321f',7,'#7d1a14');glow(1730,330,300,'#ff7a3a50')
 const peak=(cx,by,w,h,c)=>{const n=26,L:any[]=[];for(let i=0;i<=n;i++){const t=i/n,e=Math.pow(1-abs(2*t-1),.72);L.push([cx+(t-.5)*w+(rnd()-.5)*w*.035,by-h*e*(1-.10*rnd())-(i===n>>1?h*.05:0)])}
  const d='M'+L.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L')+`V${by+200}H${L[0][0]}Z`,p=new Path2D(d);g.save();g.fillStyle=grad(0,by-h,0,by,...c);g.fill(p);g.clip(p)
  for(let k=0;k<16;k++){const x=cx+(rnd()-.5)*w*.8,y=by-h*(1-abs(x-cx)/w*2)*.94;let d='M'+x+' '+y,X=x,Y=y;for(let q=0;q<7;q++){X+=(X>cx?1:-1)*w*.028*rnd()+(rnd()-.5)*18;Y+=h*(.06+.07*rnd());d+=`L${X.toFixed(0)} ${Y.toFixed(0)}`}path(d,null,9,'#0c2d5a55');g.save();g.translate(-7,-3);path(d,null,4,'#ffe08a88');g.restore()}g.restore();path('M'+L.map(p=>p.map(v=>v.toFixed(1)).join(' ')).join('L'),null,15,'#13283f');path('M'+L.map(p=>[p[0],p[1]+9].map(v=>v.toFixed(1)).join(' ')).join('L'),null,6,'#ffd76a')}
 const A=['#1b4fa8','#2676b8','#3aa58c','#cfae5a'],B=['#12408f','#1f7f8f','#58b07a','#d8b45e'],C=['#1e6a5c','#2f9a6a','#86bf6a','#dcb85f']
 const mist=(y,h)=>{for(let i=0;i<60;i++)glow(rnd()*W,y+(rnd()-.5)*h,90+120*rnd(),'#f0cf8450')}
 for(const [x,w,h] of [[420,620,760],[1180,760,980],[2050,640,700]])peak(x,1120,w,h,A);mist(1120,120)
 for(const [x,w,h] of [[120,560,560],[800,560,640],[1560,620,600],[2300,560,680]])peak(x,1330,w,h,B);mist(1330,100)
 for(const [x,w,h] of [[430,640,330],[1230,760,360],[1980,700,340]])peak(x,1520,w,h,C)
 // Waterfall, water lines, pines, a small pavilion and rolling clouds
 path('M1188 640 Q1176 860 1200 1080',null,34,'#13283f');path('M1188 640 Q1176 860 1200 1080',null,22,'#eef6f4')
 box(0,1530,W,170,grad(0,1530,0,1700,'#2f86a8','#154a7f'));for(let i=0;i<150;i++){const x=rnd()*W,y=1545+rnd()*150;path(`M${x} ${y}q26 -16 52 0t52 0`,null,4,'#e8d28a90')}
 const pine=(x,y,k)=>{path(`M${x} ${y}q${14*k} ${-60*k} ${-6*k} ${-150*k}`,null,15*k,'#3a2018');for(const [u,v,w] of [[-34,-92,62],[40,-120,58],[-8,-160,66],[-52,-128,40]])for(const [c,o] of [['#0e3a2c',0],['#1f7a4c',-7]])oval(x+u*k,y+v*k+Number(o),w*k*(o?.88:1),21*k*(o?.7:1),c as string)}
 for(const [x,y,k] of [[250,1490,1.5],[350,1510,1.0],[1010,1500,1.25],[1640,1500,1.4],[1730,1520,.9],[2210,1500,1.5],[660,1260,.8],[1420,1250,.8]])pine(x,y,k)
 const roof=(x,y,w)=>{box(x-w*.32,y,w*.64,w*.42,'#c3281e',6);for(let i=-1;i<2;i++)box(x+i*w*.2-w*.05,y+w*.10,w*.10,w*.32,'#ffd68a',4);path(`M${x-w*.62} ${y+8}Q${x-w*.3} ${y-w*.08} ${x-w*.16} ${y-w*.34}H${x+w*.16}Q${x+w*.3} ${y-w*.08} ${x+w*.62} ${y+8}Z`,'#1d5a6b',7)};roof(1260,1230,170);roof(1260,1175,110)
 const cloud=(x,y,k)=>{for(const [c,q] of [['#7d4a18',0],['#fff0c0',7]])for(const [u,v,r] of [[-90,0,36],[-40,-24,46],[24,-12,52],[86,4,34],[0,16,50]])oval(x+u*k,y+v*k,(r as number)*k-Number(q),(r as number)*k*.72-Number(q),c as string);for(const [u,v] of [[-40,-20],[26,-8],[80,6]])path(`M${x+(u-16)*k} ${y+v*k}q${16*k} ${-24*k} ${32*k} 0q${-4*k} ${16*k} ${-18*k} ${8*k}`,null,4,'#c98a3a')}
 cloud(300,300,1.2);cloud(860,210,1.0);cloud(2120,520,1.2);cloud(1450,600,.9);cloud(560,760,.8);a.tex.anisotropy=8;return a.tex}
// Beam painting: blue and green fields, gold lines, lotus medallions
function caihua(){const W=2048,H=256,a=art(W,H,17),{g,box,path,oval,grad}=a;box(0,0,W,H,'#12408f')
 for(let i=0;i<4;i++){const x=i*512;box(x,0,512,H,i%2?'#0f6b58':'#14479c');path(`M${x} 0L${x+96} 128L${x} 256M${x+512} 0L${x+416} 128L${x+512} 256`,i%2?'#14479c':'#0f6b58',12,'#ffcf5a');path(`M${x+30} 0L${x+126} 128L${x+30} 256M${x+482} 0L${x+386} 128L${x+482} 256`,null,6,'#f7f0dc')
  const c=x+256;oval(c,128,104,104,'#b3201c',12,'#ffcf5a');for(let k=0;k<8;k++){g.save();g.translate(c,128);g.rotate(k*PI/4);path('M0 -22Q-32 -58 0 -92Q32 -58 0 -22Z',k%2?'#fff0c8':'#ffb93a',6,'#6a1410');g.restore()}oval(c,128,24,24,'#1d9a78',8,'#ffcf5a')
  for(const s of [-1,1])for(const y of [58,198])path(`M${c+s*122} ${y}q${s*34} -30 ${s*52} 0q${-s*6} 30 ${-s*34} 16`,null,8,'#ffcf5a')}
 box(0,0,W,16,'#ffc64a');box(0,240,W,16,'#ffc64a');box(0,20,W,7,'#f7f0dc');box(0,229,W,7,'#f7f0dc');a.tex.wrapS=T.RepeatWrapping;a.tex.anisotropy=8;return a.tex}
function coffer(){const a=art(512,512,5),{box,oval,path,g}=a;box(0,0,512,512,'#0d4a44');box(20,20,472,472,'#12408f',10,'#ffc64a');oval(256,256,190,190,'#0f6b58',12,'#ffc64a');oval(256,256,140,140,'#a81c1a',9,'#ffe2a0');for(let k=0;k<8;k++){g.save();g.translate(256,256);g.rotate(k*PI/4);path('M0 -34Q-40 -80 0 -124Q40 -80 0 -34Z','#ffc64a',6,'#5a1410');g.restore()}oval(256,256,34,34,'#fff0c8',8,'#5a1410');for(const [x,y] of [[70,70],[442,70],[70,442],[442,442]])oval(x,y,26,26,'#ffc64a',6,'#5a1410');a.tex.wrapS=a.tex.wrapT=T.RepeatWrapping;return a.tex}
function rug(){const W=1400,H=2048,a=art(W,H,9),{g,box,path,oval}=a;box(0,0,W,H,'#9c1218');box(40,40,W-80,H-80,'#d9a13a');box(70,70,W-140,H-140,'#123a7c');box(180,180,W-360,H-360,'#d9a13a');box(204,204,W-408,H-408,'#b0161c')
 for(let i=0;i<13;i++)for(const e of [0,1])for(const [x,y] of [[125+(i*96),e?H-125:125],[e?W-125:125,125+i*150]])if(x<W-60&&y<H-60){oval(x,y,30,24,'#f0c15a');oval(x,y,16,12,'#b0161c')}
 for(let j=0;j<7;j++)for(let i=0;i<4;i++){const x=330+i*246,y=340+j*232;for(let k=0;k<6;k++){g.save();g.translate(x,y);g.rotate(k*PI/3+(i+j)%2*.5);path('M0 -14Q-24 -46 0 -70Q24 -46 0 -14Z','#efb94c',0);g.restore()}oval(x,y,15,15,'#1d6a7c')}
 for(let i=0;i<9000;i++)box(a.rnd()*W,a.rnd()*H,2,7,a.rnd()>.5?'#ffffff14':'#0000001c');a.tex.anisotropy=8;return a.tex}
// Lattice door: warm wood squares with paper behind
function lattice(){const a=art(512,1024,3),{box,g}=a;g.clearRect(0,0,512,1024);const c='#7a1a18',e='#c24a2a';const bar=(x,y,w,h)=>{box(x,y,w,h,'#2a0a0c');box(x+2,y+2,w-6,h-6,c);box(x+3,y+3,w>h?w-8:3,w>h?3:h-8,e)};for(let i=0;i<=8;i++)bar(20+i*57,20,15,620);for(let j=0;j<=10;j++)bar(20,20+j*60.5,472,15);for(let i=0;i<8;i++)for(let j=0;j<10;j++)if((i+j)%2)bar(20+i*57+21,20+j*60.5+30,30,11)
 box(0,0,24,1024,c,4);box(488,0,24,1024,c,4);box(0,0,512,26,c,4);box(0,640,512,34,c,4);box(20,674,472,330,'#8f1f1c',8,'#2a0a0c');box(56,712,400,254,'#7a1614',7,'#ffc64a');for(const x of [150,256,362])a.path(`M${x-44} 850q0 -56 44 -56q44 0 44 40q0 34 -34 30q-20 -4 -14 -22`,null,10,'#ffc64a');box(0,1000,512,24,c,4);return a.tex}
// A gold dragon wound around a column
function Dragon({x,z,flip=1,r=.175}:any){const g=useMemo(()=>{const k=tools(),N=220,M=14,turn=1.75,P:number[]=[],C:number[]=[],ix:number[]=[],y0=.62,y1=2.36
  const at=t=>{const a=flip*(t*turn*2*PI)+.6+(flip<0?PI*.9:0),R=r+.050+.012*sin(t*26);return new T.Vector3(R*cos(a),y0+(y1-y0)*t+.055*sin(t*19),R*sin(a))},w=t=>.052*Math.pow(sin(PI*min(1,.06+t*.62)),.6)*(t<.12?t/.12*.8+.2:1),c1=new T.Color('#ffc750'),c2=new T.Color('#c9741c')
  for(let i=0;i<=N;i++){const t=i/N,p=at(t),d=at(min(1,t+.004)).sub(at(max(0,t-.004))).normalize(),out=new T.Vector3(p.x,0,p.z).normalize(),up=new T.Vector3().crossVectors(d,out).normalize(),o2=new T.Vector3().crossVectors(up,d);for(let j=0;j<M;j++){const a=j/M*2*PI,sc=1+.13*max(0,sin(t*N*.9+(j%2)*PI)),q=p.clone().addScaledVector(o2,cos(a)*w(t)*sc).addScaledVector(up,sin(a)*w(t)*1.15*sc);P.push(q.x,q.y,q.z);const c=c2.clone().lerp(c1,.35+.65*max(0,cos(a))*(sc>1.05?1:.72));C.push(c.r,c.g,c.b)}}
  for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*M+j,b=i*M+(j+1)%M;ix.push(a,b,a+M,b,b+M,a+M)}
  let b:any=new T.BufferGeometry();b.setAttribute('position',new T.Float32BufferAttribute(P,3));b.setAttribute('color',new T.Float32BufferAttribute(C,3));b.setIndex(ix);b.computeVertexNormals()
  // Fins, legs, clouds and the head
  for(let i=6;i<64;i++){const t=i/66,p=at(t),o=new T.Vector3(p.x,0,p.z).normalize(),q=p.clone().addScaledVector(o,w(t)*1.05);k.add(new T.ConeGeometry(.013,.05,5),[q.x,q.y+.012,q.z],'#e2542a',[o.z*1.2,0,-o.x*1.2])}
  for(const t of [.26,.40,.62,.76]){const p=at(t),o=new T.Vector3(p.x,0,p.z).normalize(),s=new T.Vector3(-o.z,0,o.x),e=(t*100%2<1?1:-1),q=p.clone().addScaledVector(o,.05).add(new T.Vector3(0,-.07*e,0)).addScaledVector(s,.05*e),h=q.clone().addScaledVector(s,.06*e).add(new T.Vector3(0,-.03*e,0));k.tube([p.toArray(),q.toArray(),h.toArray()],.020,GOLD,12);for(const u of [-1,0,1]){const f=h.clone().addScaledVector(s,.045*e).add(new T.Vector3(0,.03*u-.01,0)).addScaledVector(o,.012);k.tube([h.toArray(),h.clone().lerp(f,.6).addScaledVector(o,.015).toArray(),f.toArray()],.0075,'#ffe08a',6)}}
  const p=at(1),d=at(1).sub(at(.97)).normalize(),o=new T.Vector3(p.x,0,p.z).normalize(),H=p.clone().addScaledVector(d,.03).addScaledVector(o,.035),put=(u,v,n)=>{const s=new T.Vector3(0,1,0);return H.clone().addScaledVector(d,u).addScaledVector(s,v).addScaledVector(o,n).toArray()};const ball=(q,a,c,s=[1,1,1])=>k.ball(q,a,c,s)
  ball(put(0,0,0),.072,GOLD,[1,.86,1]);ball(put(.075,-.004,.012),.048,GOLD,[1.1,.75,1]);ball(put(.115,.016,.020),.022,'#e2542a');ball(put(.07,-.045,.010),.032,'#c9501f',[1.2,.5,1]);for(const s of [-1,1]){ball(put(.035,.045,.02+s*.030),.017,'#ffffff');ball(put(.046,.050,.028+s*.034),.008,'#1a0a0a');k.tube([put(-.01,.05,s*.03),put(-.07,.115,s*.045),put(-.15,.135,s*.06)],.010,'#ffe9b0',12);k.tube([put(.11,0,s*.025),put(.18,.05,.05+s*.05),put(.21,-.03,.06+s*.07)],.0055,'#ffd76a',14)}for(let i=0;i<7;i++)k.add(new T.ConeGeometry(.018,.10,5),put(-.06,-.05+i*.018,(i%3-1)*.03),'#d8452a',[0,0,1.2-i*.2])
  return {b,h:project(k.done(),3)}},[]);return <group position={[x,0,z]}><mesh geometry={g.b} material={metal('gold')} castShadow/><mesh geometry={g.h} material={metal('gold')} castShadow/></group>}
// Hanging palace lantern: six silk panes in a carved frame
function pane(){const a=art(256,384,8),{box,path,oval,grad}=a;box(0,0,256,384,grad(0,0,0,384,'#ffd98a','#fff0bc','#ffb95a'));path('M40 384Q90 250 150 190T226 40',null,9,'#7a3a1a');for(const [x,y] of [[96,262],[150,190],[186,130],[214,70],[70,320],[168,216]])for(let k=0;k<5;k++)oval(x+17*cos(k*1.256),y+17*sin(k*1.256),11,11,'#d8342a');box(0,0,256,384,'#00000000',14,'#8a1a14');return a.tex}
export function Lamp({p,f=0,power=2,k=1,seed=0,swing=0}:any){const tex=useMemo(()=>once('lampPane',pane),[]),a=.02*sin(f*.043+seed)+swing*sin(f*.16+seed)
 return <group position={[p[0],p[1]+.55,p[2]]} rotation={[a*.5,0,a]}><group position={[0,-.55,0]} scale={k}>
  <Part share="lampwood" m="lacquer" make={k=>{for(const [y,r,h] of [[.24,.235,.045],[-.22,.215,.045]])k.cyl([0,y,0],r,r,h,'#8f1414',[0,PI/6,0],6);for(let i=0;i<6;i++){const a=i*PI/3;k.cyl([.205*cos(a),.01,.205*sin(a)],.013,.013,.45,'#a81a18')}}}/>
  <Part share="lampgold" m="gold" make={k=>{k.cyl([0,.275,0],.10,.235,.05,GOLD,[0,PI/6,0],6);k.cyl([0,.33,0],.03,.09,.07,GOLD);k.cyl([0,.62,0],.006,.006,.55,GOLD);k.cyl([0,-.255,0],.20,.12,.035,GOLD,[0,PI/6,0],6);k.ball([0,-.30,0],.035,GOLD);for(let i=0;i<6;i++){const a=i*PI/3;k.tube([[.215*cos(a),.25,.215*sin(a)],[.27*cos(a),.255,.27*sin(a)],[.295*cos(a),.30,.295*sin(a)]],.011,GOLD,10);k.ball([.295*cos(a),.305,.295*sin(a)],.017,'#ffdf8a')}}}/>
  <Part share="lamptassel" m="silk" make={k=>{k.cyl([0,-.37,0],.026,.020,.08,'#c4201c');k.cyl([0,-.52,0],.030,.040,.24,'#d8281f',[0,0,0],12);for(let i=0;i<6;i++){const a=i*PI/3;k.cyl([.29*cos(a),.21,.29*sin(a)],.008,.012,.15,'#d8281f')}}}/>
  {Array.from({length:6},(_,i)=>{const a=i*PI/3+PI/6,r=.178;return <mesh key={i} position={[r*cos(a),.01,r*sin(a)]} rotation-y={PI/2-a}><planeGeometry args={[.200,.43]}/><meshBasicMaterial map={tex} color={new T.Color(1.35*min(1.2,power),1.12*min(1.2,power),.82*min(1.2,power))} side={T.DoubleSide} toneMapped={false} fog={false}/></mesh>})}
 </group><Glow p={[0,-.55,0]} w={1.7*k} c="#ffb04a" o={.24*min(1.2,power)}/></group>}
// Silk, gathered at the top and tied to one side
function Curtain({x,z,w=.9,dir=1,h=2.75,c='#0d6467',lining='#8f1a1a',f=0}:any){const g=useMemo(()=>{const nx=90,ny=70,P=new Float32Array((nx+1)*(ny+1)*3),U:number[]=[],ix:number[]=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const u=i/nx,v=j/ny,tie=Math.exp(-(((v-.60)/.17)**2)),pull=st(0,.60,v),W=w*(1-.80*tie-(v>.6?.42*(1-tie):0)),X=dir*(-w*.5*pull*.0)+dir*(u*W),fold=(.055+.03*sin(v*3))*sin(u*2*PI*7.5+v*2.2)*(1-.55*tie),k=(j*(nx+1)+i)*3;P[k]=x+X;P[k+1]=h-(h-.03)*v-.16*sin(u*PI)*(1-v)*st(0,.3,v);P[k+2]=z+fold;U.push(u*3,v*6);if(i<nx&&j<ny){const a=j*(nx+1)+i;ix.push(a,a+nx+1,a+1,a+1,a+nx+1,a+nx+2)}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(new Float32Array(P.length).fill(1),3));g.setIndex(ix);g.computeVertexNormals();return g},[]),m=useMemo(()=>new T.MeshPhysicalMaterial({color:c,roughness:.42,metalness:.15,sheen:1,sheenColor:new T.Color('#9fe0d0'),sheenRoughness:.4,envMapIntensity:.9,side:T.DoubleSide}),[])
 return <group><mesh geometry={g} material={m} castShadow receiveShadow/><Part m="gold" make={k=>{k.add(new T.TorusGeometry(w*.115,.020,10,30),[x+dir*w*.10,h*.41,z],GOLD,[PI/2,0,0]);k.cyl([x+dir*w*.20,h*.41-.16,z+.05],.018,.034,.24,'#c4201c')}}/></group>}
export const marble=()=>rock('marble','#e6dccf',.15)
export function Hall({f=0,s}:any){const q=s.state,night=s.light!=='dawn'
 const g=useMemo(()=>{const tile=(r,sx,sy)=>{const b=slab(),m=new T.MeshStandardMaterial({map:b.map.clone(),normalMap:b.normalMap.clone(),roughnessMap:b.roughnessMap.clone(),normalScale:new T.Vector2(.55,.55),metalness:0,roughness:r,envMapIntensity:.35});for(const k of ['map','normalMap','roughnessMap']){m[k].repeat.set(sx,sy);m[k].needsUpdate=true}return m}
  const P=landscape(),ca=caihua(),co=coffer(),la=lattice();co.repeat.set(9,9)
  const beam=(w)=>{const t=ca.clone();t.repeat.set(w/2.4,1);t.needsUpdate=true;return new T.MeshPhysicalMaterial({map:t,roughness:.45,clearcoat:.5,clearcoatRoughness:.2,envMapIntensity:.6})}
  return {floor:tile(1,3.4,5),P:new T.MeshPhysicalMaterial({map:P,color:'#a9a6a4',roughness:.42,metalness:.25,clearcoat:.35,clearcoatRoughness:.25,envMapIntensity:.55}),b8:beam(9),b6:beam(8),co:new T.MeshStandardMaterial({map:co,roughness:.6,envMapIntensity:.5}),la:new T.MeshPhysicalMaterial({map:la,transparent:true,alphaTest:.5,roughness:.4,clearcoat:.6,envMapIntensity:.6,side:T.DoubleSide}),
   rug:(()=>{const w=metal('cloth');return new T.MeshStandardMaterial({map:rug(),roughness:.95,normalMap:(()=>{const n=w.normalMap!.clone();n.repeat.set(9,14);n.needsUpdate=true;return n})(),normalScale:new T.Vector2(.9,.9),envMapIntensity:.4})})(),mar:stoneMat(marble(),{vertexColors:true,n:.7,envMapIntensity:.8})}},[])
 const Z=-5.7
 return <group><color attach="background" args={[night?'#160a12':'#5a3a2a']}/><Air kind="hall" power={night?.62:.95} fog={night?['#38141a',6.5,16]:['#e8b98a',7,24]}/>
  <hemisphereLight args={night?['#ffc08a','#3f1a2a',.30]:['#ffe8c8','#8a4a3a',1.0]}/>
  <directionalLight position={night?[-2.7,4.2,4.4]:[4.2,3.6,3.6]} target-position={[0,.6,-.6]} intensity={night?1.35:2.15} color={night?'#ffcf98':'#ffe2b0'} castShadow shadow-mapSize={[4096,4096]} shadow-bias={-.0004} shadow-normalBias={.012} shadow-radius={5} shadow-camera-left={-3.4} shadow-camera-right={3.4} shadow-camera-top={4} shadow-camera-bottom={-3.4} shadow-camera-far={16}/>
  {/* Light from the lamps, and the moon through the doors */}
  <pointLight position={[-.93,2.10,-.45]} color="#ffa94a" intensity={night?5.4:1.2} distance={6} decay={1.5}/><pointLight position={[1.02,2.15,-.45]} color="#ffa94a" intensity={night?5.4:1.2} distance={6} decay={1.5}/><pointLight position={[0,2.3,-4.4]} color="#ff9a4a" intensity={night?3.2:1.5} distance={7} decay={1.4}/>
  <spotLight position={[-3.1,2.7,-4.9]} target-position={[.2,.4,-1]} color={night?'#6f9bff':'#fff0cc'} intensity={night?4:11} angle={.6} penumbra={.7} distance={12} decay={1.3}/>
  <Gloss y={0} mat={g.floor} power={.85} blur={1.2}><mesh rotation-x={-PI/2} position={[0,0,-.6]} material={g.floor} receiveShadow><planeGeometry args={[9,13]}/></mesh></Gloss>
  {/* Low marble platform with a carpet */}
  <mesh position={[0,STEP/2,-1.35]} receiveShadow castShadow><boxGeometry args={[4.5,STEP,5.0]}/><primitive object={g.mar2||(g.mar2=(()=>{const m=stoneMat(marble(),{n:.7,envMapIntensity:.8});return m})())} attach="material"/></mesh>
  <Part m="gold" make={k=>{k.soft([0,STEP-.018,1.155],[4.54,.030,.03],GOLD,.01);k.soft([0,.022,1.155],[4.54,.030,.03],GOLD,.01);for(let i=0;i<27;i++){const x=-2.1+i*.1615;k.add(new T.TorusGeometry(.036,.007,8,20,PI*1.5),[x,.082,1.153],GOLD,[0,0,i%2?0:PI]);k.ball([x+.0,.082,1.153],.012,GOLD)}}}/>
  <mesh rotation-x={-PI/2} position={[0,STEP+.006,-.55]} material={g.rug} receiveShadow><planeGeometry args={[3.0,3.3]}/></mesh>
  {/* Painted screen behind the throne */}
  <group position={[0,STEP,-2.55]}>{[-1,0,1].map(e=><group key={e} position={[e*1.07,0,abs(e)*.16]} rotation-y={-e*.30}><mesh position={[0,1.42,.035]} receiveShadow><planeGeometry args={[1.0,1.86]} onUpdate={(b:any)=>{if(b.userData.cut)return;b.userData.cut=1;const u=b.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,(e+1+u.getX(i))/3);u.needsUpdate=true}}/><primitive object={g.P} attach="material"/></mesh></group>)}
   <Part m="lacquer" make={k=>{for(const e of [-1,0,1]){const c=cos(-e*.30),s_=sin(-e*.30),at=(x,y,z)=>[e*1.07+x*c+z*s_,y,abs(e)*.16-x*s_+z*c];const bar=(x,y,w,h,d=.09,col='#160d12')=>k.soft(at(x,y,0),[w,h,d],col,.015,[0,-e*.30,0]);bar(-.525,1.2,.055,2.45);bar(.525,1.2,.055,2.45);bar(0,2.40,1.1,.075);bar(0,.44,1.1,.07);bar(0,.06,1.1,.10);bar(0,.25,1.0,.32,.05,'#7d1216')}}}/>
   <Part m="gold" make={k=>{for(const e of [-1,0,1]){const c=cos(-e*.30),s_=sin(-e*.30),at=(x,y,z)=>[e*1.07+x*c+z*s_,y,abs(e)*.16-x*s_+z*c],R=[0,-e*.30,0];for(const y of [2.355,.488])k.soft(at(0,y,.045),[1.02,.018,.02],GOLD,.005,R);for(const x of [-.492,.492])k.soft(at(x,1.42,.045),[.018,1.88,.02],GOLD,.005,R);for(let i=0;i<5;i++){const x=-.36+i*.18;k.add(new T.TorusGeometry(.055,.011,8,24,PI*1.6),at(x,.25,.035),GOLD,[0,-e*.30,i%2?1:3.6])}
     // Crest of clouds and a sun disc
     for(let i=-3;i<=3;i++)k.add(new T.TorusGeometry(.070-.008*abs(i),.016,8,24,PI),at(i*.135,2.44+.05*(3-abs(i))*.5,0),GOLD,R);if(!e){k.cyl([0,2.66,0],.10,.10,.035,'#ffdf8a',[PI/2,0,0],40);for(let i=0;i<14;i++){const a=i*PI/7;k.add(new T.ConeGeometry(.018,.08,5),[.145*cos(a),2.66+.145*sin(a),0],GOLD,[0,0,a-PI/2])}}for(const x of [-.525,.525])k.ball(at(x,2.47,0),.038,GOLD)}}}/></group>
  {/* Columns */}
  <Part m="lacquer" make={k=>{for(const z of ROWS)for(const e of [-1,1])for(const x of COLS){if(z>2&&x<2)continue;k.turn([[.150,BEAM],[.175,BEAM-.4],[.178,1.2],[.176,.30]],[e*x,0,z],'#a8151a')}}}/>
  <Part m="gold" make={k=>{for(const z of ROWS)for(const e of [-1,1])for(const x of COLS){if(z>2&&x<2)continue;for(const [y,h] of [[.34,.035],[.44,.018],[BEAM-.32,.02],[BEAM-.10,.05]])k.cyl([e*x,y,z],.186,.186,h,GOLD,[0,0,0],40);for(let i=0;i<14;i++){const a=i*PI/7;k.add(new T.ConeGeometry(.034,.13,4),[e*x+.176*cos(a),BEAM-.41,z+.176*sin(a)],GOLD,[PI,a,0])}}}}/>
  <Part m="china" make={k=>{for(const z of ROWS)for(const e of [-1,1])for(const x of COLS){if(z>2&&x<2)continue;k.turn([[.19,.32],[.25,.27],[.29,.19],[.27,.13],[.32,.10],[.33,0]],[e*x,0,z],'#e9dfd2');for(let i=0;i<12;i++){const a=i*PI/6;k.ball([e*x+.262*cos(a),.205,z+.262*sin(a)],.062,'#f3ebdf',[1,.95,.62])}}}}/>
  {[-1,1].map(e=><Dragon key={e} x={e*COLS[0]} z={ROWS[1]} flip={e}/>)}
  {/* Beams, brackets, ceiling */}
  {ROWS.map((z,i)=><React.Fragment key={i}><mesh position={[0,BEAM+.15,z]} material={g.b8}><boxGeometry args={[9,.30,.24]}/></mesh></React.Fragment>)}
  {[-1,1].map(e=><mesh key={e} position={[e*COLS[0],BEAM+.16,-1.2]} rotation-y={PI/2} material={g.b6}><boxGeometry args={[8,.26,.20]}/></mesh>)}
  <Part m="lacquer" make={k=>{const c1='#0f6b58',c2='#174a9c',c3='#b3201c';for(const z of ROWS)for(let i=-7;i<=7;i++){const x=i*.57+.0,a=i%2?c1:c2,b=i%2?c2:c1;k.soft([x,BEAM+.35,z],[.15,.10,.26],a,.02);for(const [y,w] of [[.44,.36],[.56,.50]]){k.soft([x,BEAM+y,z],[w,.055,.07],b,.02);k.soft([x,BEAM+y,z],[.07,.055,w+.08],c3,.02);for(const e of [-1,1]){k.soft([x+e*(w/2-.03),BEAM+y+.055,z],[.085,.055,.09],a,.015);k.soft([x,BEAM+y+.055,z+e*(w/2)],[.085,.055,.085],a,.015)}}}}}/>
  <mesh rotation-x={PI/2} position={[0,BEAM+.74,-1.2]} material={g.co}><planeGeometry args={[9,9.4]}/></mesh>
  <Part m="lacquer" cast={false} make={k=>{for(let i=0;i<=9;i++){k.box([-4.5+i,BEAM+.70,-1.2],[.09,.10,9.4],'#7d1216');k.box([0,BEAM+.70,-5.7+i*1.0],[9,.10,.09],'#7d1216')}}}/>
  {/* Lattice doors with night or morning behind the paper */}
  <mesh position={[0,1.5,Z-.06]}><planeGeometry args={[9,3.1]}/><meshBasicMaterial color={night?new T.Color(.16,.30,.78):new T.Color(1.5,1.18,.78)} toneMapped={false} fog={false}/></mesh>
  {[-1,1].map(e=><mesh key={e} position={[e*4.06,1.5,-1.4]} rotation-y={-e*PI/2}><planeGeometry args={[9,3.1]}/><meshBasicMaterial color={night?new T.Color(.13,.24,.64):new T.Color(1.35,1.02,.66)} toneMapped={false} fog={false}/></mesh>)}
  {Array.from({length:9},(_,i)=><mesh key={i} position={[-4+i*1.0,1.5,Z]} material={g.la}><planeGeometry args={[1.0,3.02]}/></mesh>)}
  {[-1,1].map(e=>Array.from({length:9},(_,i)=><mesh key={e+'_'+i} position={[e*4.0,1.5,2.6-i]} rotation-y={-e*PI/2} material={g.la}><planeGeometry args={[1.0,3.02]}/></mesh>))}
  {[-1,1].map(e=><Curtain key={e} x={e*2.12} z={ROWS[1]-.42} w={.92} dir={-e} f={f}/>)}
  {/* Lamps */}
  <Lamp p={[-.93,2.56,-.75]} f={f} k={.92} seed={1} swing={q.swing||0} power={night?1.15:.6}/><Lamp p={[1.02,2.62,-.75]} f={f} k={.92} seed={2} swing={q.swing||0} power={night?1.15:.6}/>{night&&[-1,1].map(e=><Lamp key={e} p={[e*2.6,2.35,-3.4]} f={f} seed={3+e}/>)}
  {/* Bronze incense burner on three legs */}
  <group position={[-1.72,0,1.75]}><Part m="gold" make={k=>{const c='#b8823a',d='#8a5a2a';k.turn([[.05,.62],[.17,.60],[.24,.52],[.26,.42],[.22,.32],[.12,.26],[0,.25]],[0,0,0],c);k.hoop([0,.60,0],.19,.018,c,[PI/2,0,0]);k.turn([[0,.90],[.03,.88],[.05,.84],[.12,.78],[.17,.70],[.18,.63]],[0,0,0],d);for(let i=0;i<3;i++){const a=i*2*PI/3+.5;k.tube([[.16*cos(a),.32,.16*sin(a)],[.23*cos(a),.20,.23*sin(a)],[.19*cos(a),.08,.19*sin(a)],[.22*cos(a),.01,.22*sin(a)]],.030,c,14)}for(const e of [-1,1])k.tube([[e*.20,.56,0],[e*.30,.64,0],[e*.28,.76,0],[e*.19,.62,0]],.018,c,16);for(let i=0;i<10;i++){const a=i*PI/5;k.add(new T.TorusGeometry(.030,.007,6,16,PI*1.6),[.258*cos(a),.44,.258*sin(a)],'#f0c06a',[0,PI/2-a,0])}}}/><Steam p={[0,.92,0]} f={f} n={12} rise={1.5} w={.34} life={110} o={.30} c="#cdb6c8" spread={.03} drift={.20}/></group>
  {q.aura&&<><Steam p={q.aura} f={f} n={16} rise={1.5} w={.62} life={90} o={.42} c="#ffcf6a" spread={.42} drift={.10}/><Motes box={[q.aura[0],q.aura[1],q.aura[2],1.3,1.5,.5]} f={f} n={44} c="#ffe08a" s={.030} o={1}/></>}
  <Motes box={[0,.5,-.4,3.6,2.4,3.4]} f={f} n={46} c="#ffd68a" s={.018} o={.65}/>
 </group>}
