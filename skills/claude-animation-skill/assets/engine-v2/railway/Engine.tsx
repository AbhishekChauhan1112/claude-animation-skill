import React,{useMemo} from 'react'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {art} from './paint'
import {Glow,Motes} from './kit'
import {RAIL} from './rig.mjs'
import {CW,CH,drawFigure,mark} from './Cast'
import {Air,Part,Blocks,Rails,Ballast,rock,relief,vaultRelief,stoneMat,metal,TONE,random,noise} from './matter'
const {PI,sin,cos,hypot}=Math
// ---- engine. Front faces +z, rail height 0, chimney top about 2.42.
// The driver leans out of the cab and waves. Seen only from the front.
function Driver({f,side=1}:any){const a=useMemo(()=>{const a=art(CW,CH);a.tex.anisotropy=8;const y=590,h=560,x=230,w=640;a.tex.repeat.set(w/CW,h/CH);a.tex.offset.set(x/CW,1-(y+h)/CH);return a},[])
 drawFigure(a,{role:'driver',hip:[550,1222],tilt:.05,head:.10,look:-.2,face:1,mood:'happy',feet:[[500,1600,-1],[600,1600,1]],hands:[[430,1120],[790,900+26*sin(f*.42)]],elbow:[.3,-.26],tick:f})
 return <mesh position={[side*1.13,1.98,-2.66]}><planeGeometry args={[640/690*.86,560/690*.86]}/><meshBasicMaterial map={a.tex} onBeforeCompile={mark} alphaTest={.5} toneMapped={false}/></mesh>}
export function Engine({lamps=1,roll=0,f=0,side=1}:any){
 const plate=useMemo(()=>{const {tex,g,oval}=art(256,256);oval(128,128,126,126,'#7d1016');oval(128,128,108,108,null as any,7,'#ffd98a');g.font='900 150px Lato';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#ffe3a0';g.fillText('1',126,136);return tex},[])
 const {brass:G,copper:Cu,chrome:Cr,iron:I,steel:S,blue:B,red:R,cream:W}=TONE,Z=.20
 return <group>
  <Part m="enamel" make={k=>{
   k.cyl([0,1.30,-1.55],.70,.70,2.5,B,[PI/2,0,0],64)
   k.soft([0,.70,-1.3],[1.62,.07,3.3],B,.03);k.soft([0,.52,.30],[1.96,.36,.15],R,.05)
   // Smoke deflectors
   for(const e of [-1,1]){k.soft([e*.96,1.36,-.22],[.035,.98,.98],B,.016);k.soft([e*.45,.60,-1.6],[.10,.18,2.6],R,.03)}
   k.soft([0,1.55,-3.1],[1.92,1.75,1.0],B,.08);for(const e of [-1,1])k.soft([e*1.10,1.45,-2.62],[.31,.62,.04],B,.015);for(let i=0;i<9;i++){const x=(i-4)*.205;k.soft([x,.235,.45+.13*(1-Math.abs(i-4)/4)],[.045,.40,.045],R,.018,[.42,0,(i-4)*.075])}k.soft([0,.075,.60],[1.72,.05,.06],R,.02)
  }}/>
  <Part m="iron" scale={1.6} make={k=>{
   k.cyl([0,1.30,-.10],.735,.735,.62,I,[PI/2,0,0],64);k.turn([[0,.30],[.10,.297],[.26,.272],[.42,.215],[.53,.145],[.575,.09],[.60,.07],[.735,.07],[.745,.05],[.745,0]],[0,1.30,Z-.05],I,[PI/2,0,0],64)
   for(let i=0;i<28;i++){const a=i*PI/14;k.ball([.672*cos(a),1.30+.672*sin(a),Z+.025],.020,'#6a7080')}
   k.turn([[.27,0],[.215,.06],[.175,.14],[.165,.34],[.20,.40]],[0,1.98,-.10],I);for(const e of [-1,1]){k.soft([e*.40,1.95,-.10],[.05,.10,.40],I,.02,[0,0,e*-.55])
    k.cyl([e*.76,.46,-.12],.215,.215,.62,I,[PI/2,0,0],40);k.soft([e*.72,.76,-.12],[.28,.24,.40],I,.03)}
   k.soft([0,2.47,-3.05],[2.1,.10,1.28],I,.045);k.soft([0,.42,-1.7],[.9,.28,2.9],'#2c2f3b',.05)
   for(const e of [-1,1])for(let i=0;i<9;i++)k.ball([e*(.10+i*.105),.655,.375],.013,'#7b8292')}}/>
  <Part m="brass" make={k=>{
   k.hoop([0,1.30,Z+.035],.590,.018,G);for(const z of [-.46,-1.15,-1.85,-2.52])k.cyl([0,1.30,z],.712,.712,.055,G,[PI/2,0,0],64)
   k.turn([[.165,.32],[.20,.38],[.268,.42],[.288,.455],[.282,.49],[.235,.50],[.19,.47]],[0,1.99,-.10],Cu)
   k.turn([[.30,0],[.245,.05],[.225,.13],[.222,.20],[.20,.27],[.14,.325],[.06,.350],[0,.354]],[0,1.95,-1.15],G);k.turn([[.19,0],[.15,.05],[.12,.12],[.13,.22],[.08,.28],[0,.29]],[0,1.96,-1.95],G)
   k.cyl([-.30,2.10,-1.75],.022,.028,.22,G);k.ball([-.30,2.23,-1.75],.036,G)
   k.soft([0,.715,.385],[1.99,.030,.03],G,.012);k.soft([0,.335,.385],[1.99,.022,.02],G,.009)
   // Door hinge straps and handles
   const dome=r=>{const D=[[0,.30],[.10,.297],[.26,.272],[.42,.215],[.53,.145],[.60,.07],[.8,.05]];let i=0;while(D[i+1][0]<r)i++;return Z-.05+D[i][1]+(D[i+1][1]-D[i][1])*(r-D[i][0])/(D[i+1][0]-D[i][0])};for(const y of [1.53,1.07]){for(const q of [-.013,0,.013])k.tube(Array.from({length:12},(_,i)=>{const x=-.16+i*.066;return [x,y+q,dome(hypot(x,y-1.3))+.008]}),.014,G,40);k.ball([-.16,y,dome(hypot(.16,y-1.3))+.010],.034,G);for(const x of [.06,.28])k.ball([x,y,dome(hypot(x,y-1.3))+.022],.014,G)}k.cyl([.565,1.30,Z+.085],.020,.020,.62,G);for(const y of [1.01,1.30,1.59])k.ball([.565,y,Z+.085],.032,G)
   k.cyl([0,1.30,Z+.29],.040,.050,.10,G,[PI/2,0,0]);for(const [r,z] of [[.6,.33],[2.3,.355]]){const a=[.17*cos(r),.17*sin(r)];k.tube([[0,1.30,Z+z],[a[0]*.5,1.30+a[1]*.5,Z+z+.006],[a[0],1.30+a[1],Z+z]],.014,G,8);k.ball([a[0],1.30+a[1],Z+z],.026,G)}
   for(const e of [-1,1]){
    // Lamps: body, hood and bezel
    k.turn([[0,-.17],[.07,-.165],[.125,-.12],[.150,-.05],[.158,.07],[.176,.085],[.182,.105],[.172,.125],[.150,.128]],[e*.62,.985,.34],G,[PI/2,0,0]);k.cyl([e*.62,1.165,.27],.040,.052,.07,G);k.cyl([e*.62,1.21,.27],.058,.050,.022,G);k.cyl([e*.62,.785,.30],.028,.046,.10,G)
    k.cyl([e*.76,.46,.200],.222,.222,.035,G,[PI/2,0,0],40);for(const q of [-1,1])k.soft([e*.96+0,1.36+q*.485,-.22],[.05,.026,1.0],G,.012);k.soft([e*.96,1.36,.275],[.05,.98,.026],G,.012)
    k.soft([e*.815,.745,-1.4],[.022,.022,3.1],G,.01);for(const x of [.36])k.ring([e*(.60),1.90,-2.585],.17,.026,G)}}}/>
  <Part m="chrome" make={k=>{
   for(const e of [-1,1]){k.turn([[0,.115],[.08,.110],[.150,.088],[.168,.066],[.165,.045],[.05,.035],[.045,-.10],[.075,-.105],[.075,-.17]],[e*.62,.52,.54],Cr,[PI/2,0,0]);
    k.turn([[0,.075],[.07,.070],[.16,.045],[.185,.02],[.185,0]],[e*.76,.46,.215],Cr,[PI/2,0,0]);for(let i=0;i<8;i++){const a=i*PI/4+.2;k.cyl([e*.76+.150*cos(a),.46+.150*sin(a),.245],.017,.017,.04,Cr,[PI/2,0,0],6)}
    k.tube([[e*.60,1.93,-.10],[e*.71,1.84,-.6],[e*.71,1.84,-1.6],[e*.71,1.84,-2.55]],.017,Cr,30);for(const z of [-.7,-1.4,-2.1])k.ball([e*.70,1.83,z],.030,Cr)
    k.cyl([e*.76,.46,-.70],.026,.026,.7,Cr,[PI/2,0,0])}
   k.tube([[-.58,1.62,Z+.02],[-.50,1.86,Z+.05],[-.26,2.03,Z+.06],[0,2.085,Z+.06],[.26,2.03,Z+.06],[.50,1.86,Z+.05],[.58,1.62,Z+.02]],.015,Cr,50)
   for(let i=0;i<12;i++){const a=i*PI/6+.26;k.soft([.622*cos(a),1.30+.622*sin(a),Z+.055],[.095,.030,.030],Cr,.012,[0,0,a])}
   // Coupling hook and chain
   k.cyl([0,.53,.42],.045,.055,.10,S,[PI/2,0,0]);k.ring([0,.475,.485],.052,.016,S,[0,PI/2,0]);k.ring([0,.395,.485],.052,.016,S);k.ring([0,.315,.485],.052,.016,S,[0,PI/2,0])}}/>
  <Part m="rubber" make={k=>{for(const e of [-1,1])k.tube([[e*.27,.60,.38],[e*.27,.56,.52],[e*.255,.38,.56],[e*.21,.27,.50],[e*.17,.30,.46]],.026,'#1b1a22',20)}}/>
  <mesh position={[0,1.30+.36,Z+.21]} rotation-x={-.42}><circleGeometry args={[.105,40]}/><meshPhysicalMaterial map={plate} roughness={.3} clearcoat={1}/></mesh>
  <Part m="brass" make={k=>{for(const e of [-1,1]){k.hoop([e*.60,1.92,-3.615],.17,.024,G);k.hoop([e*.965,1.92,-3.05],.20,.024,G,[0,PI/2,0]);k.cyl([e*.34,1.32,-3.66],.014,.014,.86,G);for(const y of [.92,1.72])k.ball([e*.34,y,-3.645],.024,G);k.soft([e*.90,1.55,-3.615],[.022,1.62,.02],G,.008);k.soft([e*.972,.78,-3.1],[.02,.022,.90],G,.008)}k.soft([0,2.36,-3.615],[1.80,.022,.02],G,.008);for(const e of [-1,1])k.soft([e*1.10,1.765,-2.60],[.33,.028,.05],G,.01);k.turn([[0,-.10],[.07,-.09],[.09,0],[.105,.02],[.09,.04]],[0,.84,-3.70],G,[-PI/2,0,0])}}/>
  <Part m="iron" make={k=>{k.soft([0,1.34,-3.606],[.52,1.12,.02],'#0c0b12',.008);k.soft([0,.60,-3.55],[1.86,.26,.12],I,.03);for(const e of [-1,1]){k.turn([[0,.13],[.09,.12],[.145,.09],[.145,.06],[.05,.05],[.045,-.02]],[e*.58,.60,-3.62],'#7b8292',[-PI/2,0,0]);for(let j=0;j<8;j++)k.ball([e*.82,.86+j*.19,-3.612],.014,'#7b8292')}}}/>
  <mesh position={[0,.84,-3.745]} rotation-y={PI}><circleGeometry args={[.085,28]}/><meshBasicMaterial color={new T.Color(2.2,.25,.18)} toneMapped={false}/></mesh><Glow p={[0,.84,-3.80]} w={.5} c="#ff4a36" o={.45}/>
  <mesh position={[0,1.12,-3.620]} rotation-y={PI}><circleGeometry args={[.13,28]}/><meshBasicMaterial color={new T.Color(2.0,.85,.22)} toneMapped={false}/></mesh>
  {[-1,1].map(e=><mesh key={'w'+e} position={[e*.60,1.92,-3.612]} rotation-y={PI}><circleGeometry args={[.16,32]}/><meshPhysicalMaterial color="#26364f" roughness={.05} clearcoat={1} envMapIntensity={2}/></mesh>)}
  {[-1,1].map(e=><mesh key={'s'+e} position={[e*.966,1.92,-3.05]} rotation-y={e*PI/2}><circleGeometry args={[.19,32]}/><meshBasicMaterial color={new T.Color(1.2,.80,.38)} toneMapped={false}/></mesh>)}
  <Driver f={f} side={side}/>
  {[-1,1].map(e=><mesh key={e} position={[e*.60,1.90,-2.592]}><circleGeometry args={[.16,32]}/><meshBasicMaterial color={new T.Color(1.4,.95,.45)} toneMapped={false}/></mesh>)}
  {[-1,1].map(e=><group key={e}><mesh position={[e*.62,.985,.452]}><circleGeometry args={[.150,40]}/>{lamps?<meshBasicMaterial color={new T.Color(2.3,2.0,1.35)} toneMapped={false}/>:<meshPhysicalMaterial color="#9fb2d8" roughness={.06} metalness={.6} clearcoat={1}/>}</mesh>{lamps>0&&<><Glow p={[e*.62,.985,.56]} w={.8*lamps} c="#ffe28a" o={.38}/><pointLight position={[e*.62,.95,.85]} color="#ffdf9a" intensity={.6*lamps} distance={3} decay={1.6}/></>}</group>)}
  {[-.72,-1.62,-2.52].map(z=><Axle key={z} z={z} roll={roll}/>)}
  {[-1,1].map(q=><group key={q} position={[0,.40+.16*sin(roll+(q>0?0:PI/2)),.16*cos(roll+(q>0?0:PI/2))]}><Part m="chrome" make={k=>{k.soft([q*.725,0,-1.62],[.040,.075,1.98],Cr,.018);for(const z of [-.72,-1.62,-2.52])k.cyl([q*.70,0,z],.055,.055,.10,Cr,[0,0,PI/2],20)}}/></group>)}
 </group>}
// One axle: red spokes, steel tyre with flange, brass hub. roll is the turning angle.
export function Axle({z,r=.40,x=RAIL,roll,n=10}:any){return <group position={[0,r,z]} rotation-x={roll}><Part share={"ax"+r+n} m="enamel" make={k=>{for(const e of [-1,1]){k.hoop([e*x,0,0],r*.84,.032,TONE.red,[0,PI/2,0]);for(let i=0;i<n;i++){const a=i*2*PI/n;k.cyl([e*x,r*.45*sin(a),r*.45*cos(a)],.015,.022,r*.74,TONE.red,[PI/2-a,0,0],8)}}}}/><Part share={"as"+r+n} m="steel" make={k=>{k.cyl([0,0,0],.045,.045,x*2,TONE.steel,[0,0,PI/2],16);for(const e of [-1,1]){{const i=[[.87,-.042],[.99,-.042],[1.0,.026],[1.075,.034],[1.075,.050],[.87,.050],[.87,-.042]].map(([a,b])=>[a*r,b*e]);k.turn(e>0?i:i.reverse(),[e*x,0,0],TONE.steel,[0,0,PI/2],72)}}}}/><Part share={"ab"+r+n} m="brass" make={k=>{for(const e of [-1,1])k.cyl([e*(x+.03),0,0],.070,.082,.09,TONE.brass,[0,0,PI/2],28)}}/></group>}
// ---- gold bars, for the inside of a coach. list: [x, y, z, turn]
const bar=()=>{const g=new RoundedBoxGeometry(.30,.095,.135,3,.014),p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getY(i)>0){p.setX(i,p.getX(i)*.86);p.setZ(i,p.getZ(i)*.74)}g.computeVertexNormals();return g}
export function Bars({list,seed=3}:any){const m=useMemo(()=>{const r=random(seed*77),m=new T.InstancedMesh(bar(),new T.MeshPhysicalMaterial({color:'#ffbe2e',emissive:'#8a4a00',emissiveIntensity:.34,metalness:1,roughness:.16,envMapIntensity:2.0,clearcoat:.5,clearcoatRoughness:.05}),list.length),o=new T.Object3D(),c=new T.Color();list.forEach(([x,y,z,a],i)=>{o.position.set(x,y,z);o.rotation.set(0,a,0);o.updateMatrix();m.setMatrixAt(i,o.matrix);m.setColorAt(i,c.setHSL(.115+.012*r(),.98,.60+.10*r()))});m.castShadow=m.receiveShadow=true;m.computeBoundingSphere();return m},[]);return <primitive object={m}/>}
// ---- armoured coach: riveted plate, barred slits, a round vault door on each side. Origin at its centre, wheels on y 0.
export const COACH=3.95,COACHES=13,ENGINE=4.55
const PLATE='#66728c',SLAB='#434d63',EDGE='#8b97b0'
export function Coach({roll=0,last=false}:any){const {iron:I,brass:G,red:R,chrome:Cr,steel:S}=TONE
 return <group>
  <Part share="coachslab" m="iron" scale={1.3} make={k=>{
   k.soft([0,1.46,0],[1.78,1.62,3.62],SLAB,.05);k.soft([0,.60,0],[1.62,.18,3.66],I,.03)
   // Stepped armoured roof with ribs, hatch and vents
   k.soft([0,2.31,0],[1.94,.12,3.74],EDGE,.045);k.soft([0,2.41,0],[1.60,.12,3.66],PLATE,.05);k.soft([0,2.49,0],[1.06,.10,3.58],PLATE,.045);for(const z of [-1.5,-.75,.75,1.5])k.soft([0,2.43,z],[1.76,.20,.07],SLAB,.03);k.cyl([0,2.56,0],.27,.31,.10,SLAB,[0,0,0],28);k.cyl([0,2.62,0],.22,.25,.05,EDGE,[0,0,0],28)
   for(const e of [-1,1]){
    // Three heavy plates a side, the middle one frames the vault door
    for(const z of [-1.19,0,1.19]){k.soft([e*.915,1.47,z],[.07,1.42,1.10],PLATE,.022)
     for(let i=0;i<7;i++)for(const y of [.83,2.11])k.add(new T.SphereGeometry(.023,8,6),[e*.953,y,z-.48+i*.16],EDGE);for(let i=1;i<7;i++)for(const w of [-.49,.49])k.add(new T.SphereGeometry(.023,8,6),[e*.953,.83+i*.183,z+w],EDGE)}
    for(const z of [-.595,.595])k.soft([e*.945,1.47,z],[.05,1.50,.085],SLAB,.02)
    for(const z of [-1.19,1.19]){k.soft([e*.955,1.72,z],[.045,.30,.66],SLAB,.02);k.soft([e*.972,1.72,z],[.03,.17,.52],'#0b0d14',.012)}
    k.cyl([e*.965,1.47,0],.50,.53,.09,SLAB,[0,0,PI/2],56)
    // Bogies
    for(const z of [-1.16,1.16]){k.soft([e*.70,.40,z],[.09,.20,1.12],I,.03);for(const w of [-.35,.35])k.soft([e*.71,.32,z+w],[.12,.17,.19],'#3a4154',.03);k.cyl([e*.70,.36,z],.075,.075,.16,'#7b8292',[0,0,0],14)}
    // Ends
    k.soft([0,1.47,e*1.825],[1.62,1.46,.06],PLATE,.02);for(let i=0;i<9;i++)for(const y of [.84,2.12])k.add(new T.SphereGeometry(.023,8,6),[-.72+i*.18,y,e*1.86],EDGE);k.soft([0,1.36,e*1.86],[.62,1.18,.05],SLAB,.02)
    k.cyl([0,.56,e*1.92],.045,.055,.24,I,[PI/2,0,0]);for(const x of [-.55,.55]){k.cyl([x,.60,e*1.90],.05,.06,.16,I,[PI/2,0,0]);k.cyl([x,.60,e*1.985],.13,.13,.035,'#7b8292',[PI/2,0,0],24)}}}}/>
  <Part share="coachsteel" m="chrome" make={k=>{for(const e of [-1,1]){k.cyl([e*1.005,1.47,0],.43,.46,.07,S,[0,0,PI/2],56);for(let i=0;i<12;i++){const a=i*PI/6;k.cyl([e*1.045,1.47+.375*sin(a),.375*cos(a)],.026,.026,.03,Cr,[0,0,PI/2],10)}
    for(const z of [-1.19,1.19])for(let i=0;i<5;i++)k.cyl([e*.992,1.72,z-.20+i*.10],.012,.012,.20,Cr)
    for(const y of [1.22,1.72])k.soft([e*.995,y,-.50],[.07,.11,.20],S,.025);k.cyl([e*1.0,1.05,1.70],.012,.012,.62,Cr);k.cyl([e*1.0,1.05,-1.70],.012,.012,.62,Cr)}}}/>
  <Part share="coachbrass" m="brass" make={k=>{for(const e of [-1,1]){k.hoop([e*1.03,1.47,0],.44,.020,G,[0,PI/2,0]);k.hoop([e*1.13,1.47,0],.20,.022,G,[0,PI/2,0]);for(let i=0;i<5;i++){const a=i*2*PI/5+.3;k.cyl([e*1.12,1.47+.10*sin(a),.10*cos(a)],.013,.016,.20,G,[PI/2-a,0,0],10);k.ball([e*1.13,1.47+.225*sin(a),.225*cos(a)],.026,G)}k.cyl([e*1.09,1.47,0],.050,.065,.12,G,[0,0,PI/2],24)
    k.soft([e*.955,2.215,0],[.035,.028,3.62],G,.01);k.soft([e*.955,.735,0],[.035,.028,3.62],G,.01);for(const z of [-1.19,1.19])for(const y of [-1,1])k.soft([e*.985,1.72+y*.115,z],[.025,.022,.60],G,.008);k.soft([e*.966,1.16,1.19],[.014,.15,.36],G,.008);k.soft([e*.966,1.16,-1.19],[.014,.15,.36],G,.008)}}}/>
  <Part share="coachred" m="enamel" make={k=>{for(const e of [-1,1])for(const z of [-1.19,1.19])k.soft([e*.956,.965,z],[.012,.10,.98],R,.006)}}/>
  {[-1.51,-.81,.81,1.51].map(z=><Axle key={z} z={z} r={.30} roll={roll*1.333} n={8}/>)}
  {last&&[-1,1].map(e=><group key={e}><mesh position={[e*.62,1.92,-1.90]} rotation-y={PI}><circleGeometry args={[.085,28]}/><meshBasicMaterial color={new T.Color(2.6,.28,.18)} toneMapped={false}/></mesh><Glow p={[e*.62,1.92,-1.96]} w={.75} c="#ff4a36" o={.55}/></group>)}</group>}
// Engine and 13 coaches on straight track. z is the front of the engine, dir the way it faces.
export function Train({z,dir=1,roll,f=0,lamps=1}:any){return <group position={[0,.20,z]} rotation-y={dir>0?0:PI}><group position={[0,0,-.7]}><Engine lamps={lamps} roll={roll} f={f} side={dir}/></group>{Array.from({length:COACHES},(_,i)=>{const q=-(ENGINE+COACH*(i+.5));return Math.abs(z+dir*q)<34&&<group key={i} position={[0,.012*sin(f*.55+i*1.9),q]} rotation-z={.006*sin(f*.31+i*1.3)}><Coach roll={roll} last={i===COACHES-1}/></group>})}</group>}
// The same train on a curve. at(d) gives position and heading at distance d from the start of the line.
export function Convoy({front,at,f=0,scale=1}:any){const put=d=>{const q=at(d);return {position:[q.x,.20*scale,q.z] as any,rotation:[0,Math.atan2(q.dx,q.dz),0] as any,scale}},roll=front/(.40*scale)
 return <group><group {...put(front-2.3*scale)}><group position={[0,0,1.6]}><Engine roll={roll} f={f}/></group></group>{Array.from({length:COACHES},(_,i)=><group key={i} {...put(front-(ENGINE+COACH*(i+.5))*scale)}><Coach roll={roll} last={i===COACHES-1}/></group>)}</group>}
export const CHIMNEY=.80
// Smoke left behind in the air. from(t) gives where the chimney was at frame t. ceil stops the rise.
export function Trail({f,from,ceil=99,n=34,every=2,c='#f4efe9',o=.62,w=.62,drift=0}:any){const map=useMemo(()=>{const a=art(256,256,5);for(let i=0;i<22;i++){const t=i*2.4,r=8+i*3.4;a.glow(128+r*cos(t),128+r*sin(t)*.85,46,'#ffffff3c')}return a.tex},[])
 const base=Math.floor(f/every);return <>{Array.from({length:n},(_,i)=>{const k=base-i,t0=k*every,age=(f-t0)/(n*every),p=from(t0);if(!p||age<0)return null;const q=v=>{const u=sin(k*12.9+v*78.2)*43758.5;return u-Math.floor(u)},up=1.75*Math.pow(age*1.15,.62)+.15,y=Math.min(p[1]+up,ceil-.10-.12*q(4)),flat=Math.max(0,p[1]+up-ceil),s=w*(.45+1.9*Math.sqrt(age))*(.8+.4*q(1))
  return <sprite key={k} position={[p[0]+(q(2)-.5)*.35*(1+age*2)+(q(5)-.5)*flat*2.2+drift*age,y,p[2]+(q(3)-.5)*.3]} scale={[s*(1+flat*.6),s*(1-Math.min(.62,flat*.7)),1]}><spriteMaterial map={map} color={c} fog={false} transparent opacity={o*Math.min(1,age*9)*Math.pow(1-age,1.1)} rotation={k*1.7+age*(q(6)-.5)*2} depthWrite={false}/></sprite>})}</>}
