// A two-wing floatplane with an open cockpit. Nose at +z, origin at the middle of the fuselage. Sizes come from rig.mjs.
import React,{useMemo} from 'react'
import * as T from 'three'
import {art} from './paint'
import {Part,TONE} from './matter'
import {SPAN,FLOAT,SEAT,OUTLINE,fly} from './rig.mjs'
const {PI,sin,cos,min,max,abs,pow,sqrt}=Math
const SUN='#ffab14',NAVY='#1c3a78',CREAM='#fff0cf',WOOD='#a5683a',I=TONE.iron,Cr=TONE.chrome
const mesh=(P,ix,C)=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(ix);g.computeVertexNormals();return g}
const C3=c=>new T.Color(c)
// Skin through a list of [z, half width, half height, centre]. pick(z,y) chooses the colour.
function loft(S,pick,n=200,m=10,pw=2.35){const P:number[]=[],C:number[]=[],ix:number[]=[],row=(S.length-1)*m;for(let i=0;i<=row;i++){const k=min(S.length-2,Math.floor(i/m)),t=i/m-k,a=S[max(0,k-1)],b=S[k],c=S[k+1],d=S[min(S.length-1,k+2)],q=[0,1,2,3].map(j=>.5*(2*b[j]+(c[j]-a[j])*t+(2*a[j]-5*b[j]+4*c[j]-d[j])*t*t+(3*b[j]-a[j]-3*c[j]+d[j])*t*t*t))
  for(let j=0;j<=n;j++){const u=j/n*2*PI,s=sin(u),o=cos(u),x=Math.sign(o)*pow(abs(o),2/pw)*q[1],y=Math.sign(s)*pow(abs(s),2/pw)*q[2]+q[3];P.push(x,y,q[0]);const h=pick(q[0],s,x);C.push(h.r,h.g,h.b)}}
 for(let i=0;i<row;i++)for(let j=0;j<n;j++){const a=i*(n+1)+j;ix.push(a,a+1,a+n+1,a+1,a+n+2,a+n+1)}return mesh(P,ix,C)}
// Fabric wing. The cloth sinks a little between the ribs.
function wing(span,chord,th,tone,tip,dih=0){const P:number[]=[],C:number[]=[],ix:number[]=[],nx=200,m=30,A=C3(tone),B=C3(tip);for(let i=0;i<=nx;i++){const x=(i/nx*2-1)*span,e=abs(x)/span,r=e>.86?sqrt(max(0,1-pow((e-.86)/.14,2))):1,c=chord*(.35+.65*r)*(r<.02?.02:1),rib=abs(sin(x*PI/.42));for(let j=0;j<=m;j++){const u=j/m,up=u<.5,s=up?1-u*2:u*2-1,q=1-s,t=th*r*(2.97*sqrt(s)-1.26*s-3.5*s*s+2.84*s*s*s-1.0*s*s*s*s)*(up?1:-.42),w=(up?-1:1)*.012*rib*r*sin(s*PI);P.push(x,t+w+.05*sin(s*PI)*r+dih*abs(x),c*(.42-s));const k=e>.80&&e<.88?B:e>.90&&e<.92?B:A;C.push(k.r,k.g,k.b)}}
 for(let i=0;i<nx;i++)for(let j=0;j<m;j++){const a=i*(m+1)+j;ix.push(a,a+1,a+m+1,a+1,a+m+2,a+m+1)}return mesh(P,ix,C)}
const BODY=[[-3.62,.05,.17,.34],[-3.1,.13,.27,.29],[-2.2,.31,.44,.17],[-1.2,.47,.59,.06],[-.3,.57,.66,.0],[.6,.62,.69,.0],[1.32,.66,.70,.0]]
export const FLOATS=[[-2.35,.05,.05,.20],[-1.7,.20,.15,.10],[-.6,.31,.25,.0],[.5,.33,.28,.0],[1.5,.29,.25,.05],[2.15,.17,.15,.13],[2.42,.04,.04,.19]]
const TOP=.66,RIM=[0,.665,SEAT[2]]
function fin(){const s=new T.Shape();s.moveTo(-3.62,.36);s.quadraticCurveTo(-3.72,1.28,-3.30,1.32);s.quadraticCurveTo(-2.86,1.30,-2.55,.44);s.closePath();return new T.ExtrudeGeometry(s,{depth:.05,bevelEnabled:true,bevelSize:.03,bevelThickness:.025,bevelSegments:4,curveSegments:24}).rotateY(-PI/2).translate(.025,0,0)}
let blur:any=null;const disc=()=>{if(blur)return blur;const a=art(512,512),g=a.g;for(const [r0,r1,c] of [[20,250,'#d9c7a22a'],[226,248,'#ffd45a66'],[120,220,'#ffffff12']] as any){g.beginPath();g.arc(256,256,r1,0,7);g.arc(256,256,r0,0,7,true);g.fillStyle=c;g.fill()}for(let k=0;k<2;k++)for(let i=0;i<26;i++){g.beginPath();g.moveTo(256,256);g.arc(256,256,246,k*PI+i*.022,k*PI+i*.022+.03);g.closePath();g.fillStyle='rgba(60,38,30,'+(.20*(1-i/26))+')';g.fill()}return blur=a.tex}
export function Plane({p,f=0,spin=1,angle=0}:any){
 return <group position={[p[0],p[1],p[2]]} rotation={[p[4],p[3],p[5],'YXZ']}>
  <Part m="gloss" share="planeskin" make={k=>{const Y=C3(SUN),N=C3(NAVY),W=C3(CREAM)
   k.add(loft(BODY,(z,s)=>z>1.02?N:s>-.16&&s<-.02?W:s>-.22&&s<=-.16?N:Y),[0,0,0],null)
   for(const e of [-1,1])k.add(loft(FLOATS,(z,s)=>s<-.10?N:s<.02?W:Y,160,10,2.5),[e*1.05,FLOAT+.30,0],null)
   k.add(fin(),[0,0,0],SUN)}}/>
  <Part m="cloth" scale={5} share="planewings" make={k=>{k.add(wing(SPAN,1.55,.17,SUN,NAVY,.0),[0,1.55,.95],null);k.add(wing(3.5,1.40,.16,SUN,NAVY,.018),[0,-.22,.50],null);k.add(wing(1.42,.92,.09,SUN,NAVY),[0,.42,-3.05],null)}}/>
  {/* Engine: ring cowl, nine finned cylinders, exhaust collector */}
  <Part m="enamel" share="planecowl" make={k=>{k.turn([[.74,1.28],[.79,1.42],[.80,1.70],[.76,1.93],[.70,1.99],[.655,1.95],[.655,1.40]],[0,0,0],NAVY,[PI/2,0,0],64);k.hoop([0,0,1.985],.705,.018,CREAM)}}/>
  <Part m="iron" share="planeengine" make={k=>{k.cyl([0,0,1.42],.60,.60,.10,'#15171d',[PI/2,0,0],40);k.turn([[.30,1.5],[.30,1.78],[.24,1.92],[.13,2.02],[.09,2.12]],[0,0,0],'#5d6470',[PI/2,0,0]);for(let i=0;i<9;i++){const a=i*2*PI/9;for(let j=0;j<8;j++)k.cyl([-(.32+j*.036)*sin(a),(.32+j*.036)*cos(a),1.72],.125,.125,.018,'#3a3f4a',[0,0,a],20);k.cyl([-.45*sin(a),.45*cos(a),1.72],.095,.095,.30,'#23262e',[0,0,a],16)}
    for(const e of [-1,1])k.tube([[e*.5,-.42,1.35],[e*.66,-.50,1.1],[e*.70,-.52,.55]],.060,'#6b5148',24)}}/>
  {/* Struts, float legs and rigging */}
  <Part m="wood" share="planestruts" make={k=>{for(const e of [-1,1]){for(const z of [.40,1.30]){k.tube([[e*2.75,-.12,z-.35],[e*2.95,1.55,z]],.040,'#ffffff');k.tube([[e*.42,.60,z],[e*.72,1.54,z]],.034,'#ffffff')}for(const z of [-.75,1.0]){k.tube([[e*.40,-.52,z],[e*1.05,FLOAT+.52,z+.08]],.045,'#ffffff');}}for(const z of [-.67,1.08])k.tube([[-1.05,FLOAT+.42,z],[1.05,FLOAT+.42,z]],.035,'#ffffff')}}/>
  <Part m="chrome" share="planewire" cast={false} make={k=>{const w=(a,b)=>k.tube([a,b],.0075,Cr,2);for(const e of [-1,1]){w([e*.72,1.54,.95],[e*2.8,-.10,.40]);w([e*.55,-.18,.55],[e*2.92,1.52,.95]);w([e*1.05,FLOAT+.5,.9],[e*.42,-.45,-.6]);w([0,1.2,-3.2],[e*1.2,.45,-3.1])}}}/>
  {/* Cockpit: dark well, padded rim, windscreen, struts for the glass */}
  <mesh position={[RIM[0],RIM[1]+.012,RIM[2]]} rotation-x={-PI/2+.03} scale={[.40,.50,1]}><circleGeometry args={[1,40]}/><meshBasicMaterial color="#1a1014" toneMapped={false}/></mesh>
  <Part m="leather" share="planerim" make={k=>{const n=48,P:any[]=[];for(let i=0;i<=n;i++){const a=i/n*2*PI;P.push([.41*cos(a),RIM[1]+.01-.10*pow(abs(cos(a)),3),RIM[2]+.51*sin(a)])}k.tube(P,.052,'#7a4a2c',90)}}/>
  <group position={[0,.70,.02]} rotation-x={-.50}><mesh><cylinderGeometry args={[.42,.44,.40,30,1,true,-1.05,2.1]}/><meshPhysicalMaterial color="#cfeaff" transparent opacity={.22} roughness={.04} metalness={0} envMapIntensity={2.2} side={T.DoubleSide} depthWrite={false}/></mesh><Part m="brass" share="planeglass" make={k=>{const A=[];for(let i=0;i<=20;i++){const a=-1.05+2.1*i/20;A.push([.425*sin(a),.205,.425*cos(a)])}k.tube(A,.014,TONE.brass,40)}}/></group>
  {/* Propeller */}
  <group position={[0,0,2.16]} rotation-z={spin>.5?0:angle}><Part key={spin>.5?"hub":"blades"} m="wood" share={spin>.5?"planeboss":"planeprop"} cast={false} make={k=>{if(spin>.5)return k.cyl([0,0,-.01],.11,.11,.08,'#ffffff',[PI/2,0,0]);const g=new T.SphereGeometry(1,26,16);g.scale(.115,1.06,.030);k.add(g,[0,0,0],'#ffffff');}}/><Part m="brass" share="planehub" make={k=>k.turn([[.12,0],[.115,.06],[.075,.16],[.02,.20]],[0,0,0],TONE.brass,[PI/2,0,0])}/></group>
  {spin>.5&&<mesh position={[0,0,2.18]} rotation-z={f*1.31}><circleGeometry args={[1.10,64]}/><meshBasicMaterial map={disc()} transparent depthWrite={false} side={T.DoubleSide} toneMapped={false}/></mesh>}
 </group>}
