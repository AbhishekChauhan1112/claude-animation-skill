// The emperor's table: black lacquer that mirrors the dishes, gold and silver vessels, food, the little gold box and the drop of mercury.
import React,{useMemo} from 'react'
import * as T from 'three'
import {art} from './paint'
import {Steam} from './kit'
import {Part,metal,random,noise,once,fbm,field,cl} from './matter'
import {Gloss,GOLD} from './Hall'
import {drawCrown,mark} from './Cast'
import {STEP,TOP,TABLE,BOX,CUP,THRONE,ease,clamp,crownAt,U,over,dropAt,coronetAt,GRAINS,lerp} from './rig.mjs'
const {PI,sin,cos,abs,min,max,hypot}=Math
const X=TABLE.x,ZC=(TABLE.z0+TABLE.z1)/2,D=TABLE.z1-TABLE.z0
const SIL='#dfe6f2'
// Knock a smooth shape about, so no two pieces of food are alike
const lump=(g,s,a=.12,q=7)=>{const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=1+a*(noise((x+s)*q+20,(y+z*.7)*q+20,64,s)-.5)*2;p.setXYZ(i,x*k,y*k,z*k)}g.computeVertexNormals();return g}
const egg=(r,s,n=0,a=.1)=>{const g=new T.SphereGeometry(r,26,18);g.scale(...(s as [number,number,number]));return lump(g,n+3,a,3/r*.12)}
// Small loose pieces: rice, seeds, spring onion
function Bits({list,geo,m}:any){const g=useMemo(()=>{const M=new T.InstancedMesh(geo,m,list.length),o=new T.Object3D(),c=new T.Color();list.forEach(([p,s,r,k],i)=>{o.position.set(p[0],p[1],p[2]);o.scale.setScalar(s);o.rotation.set(r[0],r[1],r[2]);o.updateMatrix();M.setMatrixAt(i,o.matrix);M.setColorAt(i,c.set(k))});M.castShadow=M.receiveShadow=true;M.frustumCulled=false;return M},[]);return <primitive object={g}/>}
const plain=(r,o={})=>new T.MeshPhysicalMaterial({roughness:r,envMapIntensity:.6,...o})
const plate=(k,x,y,z,r,c,rim)=>{k.turn([[0,.012],[r*.55,.012],[r*.72,.018],[r*.93,.040],[r,.044],[r*.98,.034],[r*.70,.004],[r*.5,0],[0,0]],[x,y,z],c)}
const bowl=(k,x,y,z,r,h,c)=>k.turn([[0,h*.16],[r*.55,h*.22],[r*.84,h*.55],[r*.95,h],[r,h],[r*.93,h*.50],[r*.62,h*.12],[r*.46,h*.08],[r*.48,0],[0,0]],[x,y,z],c)
export function Table({f=0,s}:any){const q=s.state
 const g=useMemo(()=>{const m=new T.MeshPhysicalMaterial({color:'#140b10',roughness:.30,clearcoat:0,envMapIntensity:.06});
  const a=art(2048,840,4),{box,path,oval}=a;box(0,0,2048,840,'#160b10');box(26,26,1996,788,null as any);a.g.strokeStyle='#d9a13a';a.g.lineWidth=9;a.g.strokeRect(34,34,1980,772);a.g.lineWidth=4;a.g.strokeRect(56,56,1936,728)
  for(const [x,y,u,v] of [[90,90,1,1],[1958,90,-1,1],[90,750,1,-1],[1958,750,-1,-1]])path(`M${x} ${y+v*90}V${y}H${x+u*90}M${x+u*24} ${y+v*70}q${u*10} ${-v*44} ${u*52} ${-v*46}q${u*30} ${v*6} ${u*10} ${v*30}`,null,6,'#d9a13a')
  a.tex.anisotropy=8;m.map=a.tex;m.color.set('#ffffff')
  const r=random(41),rice:any[]=[],seeds:any[]=[],onion:any[]=[]
  for(let i=0;i<900;i++){const a=r()*2*PI,t=Math.pow(r(),.6),R=.098*t,y=.075*(1-t*t)+.004*r();rice.push([[-.98+R*cos(a)+.0,TOP+.078+y,.38+R*sin(a)],1,[r()*3,r()*6,r()*3],['#fffdf2','#f6f0df','#ffffff'][i%3]])}
  for(let i=0;i<170;i++){const a=r()*2*PI,t=r();seeds.push([[-.33+.14*(t)*cos(a),TOP+.040+.118*Math.sqrt(max(0,1-t*t)),.10+.095*t*sin(a)],1,[r(),r()*6,r()],'#fff0cf'])}
  for(let i=0;i<46;i++)onion.push([[.12+(r()-.5)*.34,TOP+.062+.030*r(),.40+(r()-.5)*.075],.7+.6*r(),[PI/2*r(),r()*6,r()],['#5fae3a','#a6d66a','#3f8f34'][i%3]])
  return {m,rice,seeds,onion}},[])
 return <group>
  {/* Table: polished top, waist, carved gold panels */}
  <Gloss y={TOP} mat={g.m} power={1} blur={.35}><mesh position={[0,TOP,ZC]} rotation-x={-PI/2} material={g.m} receiveShadow><planeGeometry args={[2*X,D]}/></mesh></Gloss>
  <Part m="lacquer" make={k=>{k.soft([0,TOP-.031,ZC],[2*X+.02,.060,D+.02],'#1b0d12',.012);k.box([0,TOP-.10,ZC],[2*X-.10,.09,D-.10],'#8f1317');k.box([0,(TOP-.12+STEP)/2,ZC],[2*X-.08,TOP-.14-STEP,D-.08],'#1b0d12');for(const e of [-1,0,1])k.soft([e*.755,(TOP+STEP)/2-.07,TABLE.z1-.036],[.64,.30,.02],'#8f1317',.006);k.soft([0,STEP+.03,ZC],[2*X,.06,D],'#1b0d12',.012)}}/>
  <Part m="gold" make={k=>{const z=TABLE.z1-.022;k.soft([0,TOP-.031,TABLE.z1+.010],[2*X+.03,.016,.012],GOLD,.004);k.soft([0,STEP+.066,TABLE.z1-.028],[2*X-.05,.012,.02],GOLD,.004)
   for(const e of [-1,1]){k.soft([e*(X+.008),TOP-.031,ZC],[.012,.016,D+.02],GOLD,.004);for(const y of [TOP-.03,STEP+.05])k.soft([e*(X-.045),y,TABLE.z1-.006],[.12,.075,.045],GOLD,.012)}
   for(const e of [-1,0,1]){const c=e*.755,y=(TOP+STEP)/2-.07;for(const s of [-1,1]){k.soft([c,y+s*.146,z],[.62,.010,.012],GOLD,.003);k.soft([c+s*.306,y,z],[.010,.30,.012],GOLD,.003)}
    // Rolling clouds round a pearl
    k.ball([c,y+.01,z],.036,'#ffe39a',[1,1,.5]);for(const s of [-1,1]){k.add(new T.TorusGeometry(.055,.010,8,28,PI*1.55),[c+s*.115,y+.012,z],GOLD,[0,0,s>0?-.6:PI*.65]);k.add(new T.TorusGeometry(.036,.009,8,24,PI*1.5),[c+s*.195,y-.035,z],GOLD,[0,0,s>0?-.3:PI*.8]);k.add(new T.TorusGeometry(.030,.008,8,22,PI*1.4),[c+s*.200,y+.060,z],GOLD,[0,0,s>0?1.2:PI*.2]);k.tube([[c+s*.05,y-.055,z],[c+s*.12,y-.085,z],[c+s*.21,y-.080,z],[c+s*.27,y-.095,z]],.008,GOLD,16)}}
   for(let i=0;i<41;i++)k.ball([-X+.09+i*.055,TOP-.10,TABLE.z1-.052],.012,GOLD)}}/>
  {/* Brocade runner hanging over the front */}
  {/* Vessels */}
  <Part m="gold" make={k=>{plate(k,-.33,TOP,.10,.255,GOLD,0);k.hoop([-.33,TOP+.043,.10],.252,.007,'#ffe39a',[PI/2,0,0])
   // Tall wine jug
   k.turn([[.07,0],[.075,.012],[.040,.030],[.050,.06],[.088,.12],[.090,.17],[.060,.23],[.030,.28],[.028,.33],[.045,.37],[.043,.375],[0,.36]],[.98,TOP,-.10],GOLD);k.tube([[1.055,TOP+.14,-.10],[1.13,TOP+.20,-.10],[1.12,TOP+.31,-.10],[1.02,TOP+.34,-.10]],.011,GOLD,24);k.tube([[.90,TOP+.15,-.10],[.84,TOP+.22,-.10],[.82,TOP+.32,-.10]],.014,GOLD,20);k.ball([.98,TOP+.395,-.10],.022,'#c4201c')
   // Emperor's cup
   k.turn([[0,.050],[.030,.055],[.045,.085],[.050,.115],[.053,.115],[.050,.078],[.034,.044],[.012,.034],[.012,.016],[.034,.006],[.036,0],[0,0]],CUP,GOLD);for(let i=0;i<8;i++)k.ball([CUP[0]+.044*cos(i*PI/4),CUP[1]+.082,CUP[2]+.044*sin(i*PI/4)],.0065,'#ffe39a')
   // Footed dish of peaches
   k.turn([[0,.105],[.12,.110],[.165,.135],[.168,.132],[.13,.095],[.03,.085],[.022,.05],[.030,.02],[.085,.008],[.088,0],[0,0]],[-.80,TOP,-.10],GOLD)}}/>
  <Part m="china" make={k=>{const W='#f2f4ee',C='#8fc7ac';bowl(k,-.98,TOP,.38,.112,.085,C);plate(k,.12,TOP,.40,.225,W,0);bowl(k,.30,TOP,.02,.185,.135,C);bowl(k,-.62,TOP,.44,.085,.055,'#f2f4ee');bowl(k,.42,TOP,.49,.060,.040,'#c8402a');k.soft([.365,TOP+.010,.33],[.030,.020,.045],W,.008)
   for(let i=0;i<10;i++){const a=i*PI/5;k.ball([.30+.176*cos(a),TOP+.085,.02+.176*sin(a)],.013,'#cdeadb',[1,1.8,1])}}}/>
  {/* Silver chopsticks on their rest */}
  {!q.stick&&<Part m="silver" make={k=>{for(const e of [-1,1])k.cyl([.365+e*.009,TOP+.027,.42],.0055,.0036,.27,SIL,[PI/2-.02,0,0],14);}}/>}
  {!q.stick&&<Part m="gold" make={k=>{for(const e of [-1,1]){k.cyl([.365+e*.009,TOP+.0245,.535],.0062,.0062,.045,GOLD,[PI/2-.02,0,0],14)}}}/>}
  {/* Silver chopsticks with the food: across the rice, on the fish plate, and holding a slice of duck */}
  {[[[-1.10,TOP+.128,.40],[.27,.004],.10],[[-.10,TOP+.052,.54],[.29,-.030],-.35],[[-.50,TOP+.024,.36],[.30,.030],.62]].map(([p,[l,t],y]:any,i)=><group key={'st'+i} position={p} rotation={[0,y,Math.atan2(t,l)]}><Part m="silver" make={k=>{for(const e of [-1,1])k.cyl([l*.5,0,e*.0105],.0068,.0046,l,SIL,[0,e*.022,PI/2],14)}}/><Part m="gold" make={k=>{for(const e of [-1,1])k.cyl([.028,0,e*.0135],.0080,.0080,.056,GOLD,[0,0,PI/2],14)}}/></group>)}
  <Part m="glaze" make={k=>{k.add(egg(.026,[1.5,.62,1.0],5),[-.245,TOP+.050,.182],'#c2571a',[0,.6,.1])}}/>
  <Part m="china" make={k=>{k.soft([-.47,TOP+.010,.338],[.028,.020,.062],'#8fc7ac',.008,[0,.62,0])}}/>
  {/* Roast duck */}
  <Part m="glaze" make={k=>{const c='#c2571a',d='#a43f10';k.add(egg(.15,[1.12,.82,.78],1),[-.33,TOP+.125,.10],c);k.add(egg(.085,[1.2,.9,1.0],2),[-.20,TOP+.150,.10],'#cf6a22');for(const e of [-1,1]){k.add(egg(.068,[1.3,.95,.8],3+e),[-.43,TOP+.105,.10+e*.095],d,[0,e*.4,.25]);k.cyl([-.535,TOP+.115,.10+e*.135],.014,.018,.11,'#d98a45',[0,e*.4,1.35]);k.add(egg(.058,[1.5,.42,.8],7+e),[-.27,TOP+.145,.10+e*.112],d,[e*.5,-e*.2,-.15])}k.tube([[-.17,TOP+.16,.10],[-.10,TOP+.21,.10],[-.11,TOP+.27,.105],[-.17,TOP+.285,.11]],.024,c,20);k.add(egg(.036,[1.2,.9,.85],9),[-.19,TOP+.285,.112],d);k.add(new T.ConeGeometry(.018,.065,10),[-.243,TOP+.275,.115],'#e0a040',[0,0,PI/2+.15])}}/>
  <Bits list={g.seeds} geo={useMemo(()=>{const b=new T.SphereGeometry(.0042,8,6);b.scale(1.6,.7,1);return b},[])} m={useMemo(()=>plain(.6),[])}/>
  <Part m="food" make={k=>{for(let i=0;i<13;i++){const a=i*2*PI/13;k.add(lump(new T.SphereGeometry(.036,12,8).scale(1.5,.28,1),i+2,.35,18),[-.33+.205*cos(a),TOP+.040,.10+.205*sin(a)],['#3f9a3a','#6abf4a','#2f7f35'][i%3],[.2*sin(i),-a,.25])}for(let i=0;i<5;i++){const a=i*2*PI/5+.3;k.add(lump(new T.CylinderGeometry(.026,.026,.010,18),i,.06),[-.33+.185*cos(a),TOP+.058,.10+.185*sin(a)],'#f08a2a',[.25,a,.2])}}}/>
  {/* Steamed fish under spring onion */}
  <Part m="glaze" make={k=>{const c='#d9a07a';const b=new T.SphereGeometry(.15,40,22);b.scale(1.18,.36,.42);const p=b.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i);p.setZ(i,p.getZ(i)*(1-.42*cl((x-.02)/.16)));p.setY(i,p.getY(i)*(1+.05*sin(x*150)*(p.getY(i)>0?1:0)))}b.computeVertexNormals();k.add(b,[.10,TOP+.062,.40],c);for(const e of [-1,1])k.add(lump(new T.SphereGeometry(.045,12,8).scale(1.3,.22,.6),4+e,.2,20),[.295,TOP+.062,.40+e*.032],'#c27a55',[0,-e*.65,0]);k.add(new T.ConeGeometry(.045,.13,4).scale(1,1,.16),[.10,TOP+.115,.40],'#c27a55',[0,0,-1.2]);k.ball([-.040,TOP+.083,.43],.012,'#ffffff');k.ball([-.043,TOP+.087,.438],.006,'#1a1014');for(let i=0;i<4;i++)k.soft([.03+i*.055,TOP+.108-.006*abs(i-1.5),.405],[.010,.012,.085],'#8a4a30',.004,[0,.35,0])}}/>
  <Bits list={g.onion} geo={useMemo(()=>new T.TorusGeometry(.010,.0035,6,14),[])} m={useMemo(()=>plain(.4),[])}/>
  <Part m="food" make={k=>{for(let i=0;i<4;i++)k.add(new T.CylinderGeometry(.030,.030,.006,24),[-.03+i*.085,TOP+.032,.545-.012*abs(i-1.5)],i%2?'#ffd23a':'#ffe27a',[.5,0,.1])}}/>
  {/* Soup */}
  <mesh position={[.30,TOP+.108,.02]} rotation-x={-PI/2}><circleGeometry args={[.168,40]}/><meshPhysicalMaterial color="#c8842a" emissive="#5a2c04" roughness={.30} clearcoat={.25} clearcoatRoughness={.1} envMapIntensity={.08}/></mesh>
  <Part m="food" make={k=>{for(const [x,z,c,r] of [[.24,.05,'#fff3d8',.026],[.36,-.03,'#e2542a',.022],[.33,.08,'#fff3d8',.022],[.26,-.06,'#8a4a22',.028],[.40,.05,'#6abf4a',.018],[.29,.01,'#6abf4a',.016]] as any)k.add(egg(r,[1,.55,1],x*50),[x,TOP+.112,z],c)}}/>
  <Steam p={[.30,TOP+.14,.02]} f={f} n={10} rise={.42} w={.15} life={80} o={.11} c="#fff0dc" spread={.09} drift={.05}/><Steam p={[-.98,TOP+.17,.38]} f={f+30} n={6} rise={.4} w={.12} life={70} o={.26} c="#fff6e8" spread={.05} drift={-.04}/>
  {/* Rice, buns in a bamboo steamer, peaches, plums */}
  <mesh position={[-.98,TOP+.062,.38]}><sphereGeometry args={[.100,24,12,0,PI*2,0,PI/2]}/><meshStandardMaterial color="#f3ecd8" roughness={.9}/></mesh><Bits list={g.rice} geo={useMemo(()=>{const b=new T.SphereGeometry(.0052,8,6);b.scale(1,2.1,1);return b},[])} m={useMemo(()=>plain(.5),[])}/>
  <Part m="food" make={k=>{const x=.70,z=-.02;k.cyl([x,TOP+.030,z],.150,.150,.06,'#c79a52',[0,0,0],48);k.cyl([x,TOP+.082,z],.150,.150,.045,'#d9b06a',[0,0,0],48);k.hoop([x,TOP+.105,z],.146,.010,'#e6c47e',[PI/2,0,0]);k.hoop([x,TOP+.058,z],.152,.006,'#8a5f2a',[PI/2,0,0]);k.hoop([x,TOP+.012,z],.152,.006,'#8a5f2a',[PI/2,0,0]);for(const [a,b] of [[0,0],[1,0],[1,1.05],[1,2.09],[1,3.14],[1,4.19],[1,5.24]]){const X=x+a*.088*cos(b),Z=z+a*.088*sin(b),g=new T.SphereGeometry(.046,28,18),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=Math.atan2(p.getZ(i),p.getX(i)),y=p.getY(i)/.046,k=1+.09*sin(t*13+y*3)*cl(y+.2);p.setXYZ(i,p.getX(i)*k,p.getY(i)*.80+(y>.9?.008:0),p.getZ(i)*k)}g.computeVertexNormals();k.add(g,[X,TOP+.128,Z],'#e6d6bd');k.ball([X,TOP+.166,Z],.006,'#d8342a')}}}/>
  <Part m="food" make={k=>{for(const [x,y,z,i] of [[-.075,0,.04,1],[.075,0,.04,2],[0,0,-.075,3],[0,.0,.09,5],[0,.088,.01,4]] as any){const g=egg(.056,[1,1,1],i,.04),p=g.attributes.position,c=new T.Color(),A=new T.Color('#ffc27a'),B=new T.Color('#f0607a');k.add(g,[-.80+x,TOP+.158+y,-.10+z],i%2?'#f58a86':'#ffa88a');k.add(new T.ConeGeometry(.014,.03,8),[-.80+x,TOP+.217+y,-.10+z],'#f0607a');k.add(new T.SphereGeometry(.03,8,6).scale(1.5,.14,.5),[-.80+x+.03,TOP+.118+y,-.10+z+.035],'#3f9a3a',[0,i,.3])}for(let i=0;i<9;i++){const a=i*.7,r=i?.048:0;k.add(egg(.022,[1,.95,1],i,.05),[-.62+r*cos(a),TOP+.052+(i?0:.012),.44+r*sin(a)],i%2?'#6a2a6a':'#8a2f58')}}}/>
  <Box f={f} open={over(q.box,f)} gone={q.gone||[]}/>{q.grab&&<Grab q={q.grab} f={f}/>}{q.pill&&<Pill f={f} at={q.pill}/>}{q.drop&&<Mercury s={s} f={f}/>}{q.coronet&&<Coronet s={s} f={f}/>}{q.crown&&<Crown s={s} f={f}/>}{q.pick&&<Pick q={q.pick} f={f}/>}{q.crack!==undefined&&<Drop f={f} k={q.crack}/>}
 </group>}
// ---- the gold box. open 0 to 1 lifts the lid. Some of the pills are gone.
export const PILLS=[[0,0],[1,0],[2,0],[3,0],[0,1],[1,1],[3,1],[0,2],[1,2]].map(([i,j])=>[-.048+i*.032,-.030+j*.030])
function engraved(){return once('engraved',()=>{const a=art(1024,640,2),{path,oval,box}=a;box(0,0,1024,640,'#808080');const w='#f2f2f2',b='#3a3a3a';a.g.strokeStyle=b;a.g.lineWidth=16;a.g.strokeRect(40,40,944,560);a.g.save();a.g.translate(512,320);a.g.scale(4.1,4.1);{const d='M34 -38Q-6 -62 -34 -34Q-54 0 -18 14Q18 24 30 2Q32 -18 8 -16Q-10 -12 -6 2M-18 14Q-44 26 -40 48Q-14 62 14 46Q34 34 52 44';path(d,null,20,b);path(d,null,14,w);a.g.setLineDash([3,3.4]);path(d,null,12,'#b8b8b8');a.g.setLineDash([]);for(const [u,v] of [[-50,-22],[-54,6],[18,30],[40,2],[-12,62],[-8,-60]])path(`M${u-6} ${v+5}L${u} ${v-7}L${u+6} ${v+5}Z`,w,2,b);oval(42,-40,19,15,w,3,b);oval(58,-34,11,8,w,3,b);oval(44,-44,3.6,3.6,b);path('M30 -54Q18 -72 4 -70M44 -56Q44 -74 32 -78M66 -36Q84 -44 80 -58',null,4,w);for(const [u,v] of [[-46,40],[52,16],[-30,-54]])path(`M${u} ${v}l-14 -8m14 8l-16 4m16 -4l-6 14`,null,5,w)}a.g.restore();
  for(const [x,y] of [[150,160],[170,330],[150,500],[850,160],[880,330],[850,500]])path(`M${x-50} ${y+14}q0 -44 40 -44q40 0 36 34q-6 22 -28 12M${x+30} ${y+12}q20 -34 50 0`,null,12,w)
  const im=a.g.getImageData(0,0,1024,640).data;return field(512,(u,v,o)=>{const i=(Math.floor(v*639)*1024+Math.floor(u*1023))*4,h=im[i]/255;o[0]=h;o[1]=140+115*h;o[2]=130+125*h;o[3]=110+145*h;o[4]=.55-.25*h},6)})}
export function Box({f,open=0,gone=[]}:any){const m=useMemo(()=>{const e=engraved();return new T.MeshStandardMaterial({color:'#ffc04a',map:e.map,normalMap:e.normalMap,normalScale:new T.Vector2(.9,.9),roughnessMap:e.roughnessMap,metalness:1,roughness:1,envMapIntensity:1.5})},[]),[x,y,z]=BOX,a=-1.95*ease(open)
 const red=useMemo(()=>new T.MeshPhysicalMaterial({color:'#c4150f',roughness:.30,clearcoat:.8,clearcoatRoughness:.12,envMapIntensity:.8}),[])
 return <group position={[x,y,z]} rotation-y={-.16}>
  <Part m="gold" make={k=>{for(const [s,c] of [[[.166,.006,.120],[0,.006,0]]] as any)k.soft(c,s,GOLD,.002);for(const e of [-1,1]){k.soft([0,.032,e*.056],[.162,.050,.006],GOLD,.002);k.soft([e*.079,.032,0],[.006,.050,.112],GOLD,.002);for(const d of [-1,1]){k.ball([e*.070,.003,d*.048],.009,GOLD);k.soft([e*.079,.032,d*.056],[.010,.054,.010],'#ffdf8a',.003)}}k.hoop([0,.036,.061],.010,.0025,'#ffe39a')}}/>
  {[[0,.032,.0595,0,.140,.040],[-.0825,.032,0,-PI/2,.095,.040],[.0825,.032,0,PI/2,.095,.040]].map((q,i)=><mesh key={i} position={[q[0],q[1],q[2]]} rotation-y={q[3]} material={m} castShadow><planeGeometry args={[q[4],q[5]]}/></mesh>)}
  <Part m="silk" make={k=>{const g=new T.PlaneGeometry(.152,.106,40,28);g.rotateX(-PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,.040+.0025*sin(p.getX(i)*170)*sin(p.getZ(i)*150)+.002*noise(p.getX(i)*60+9,p.getZ(i)*60+9,64,3));g.computeVertexNormals();k.add(g,[0,0,0],'#f3e6cf')}}/>
  {PILLS.map(([a,b],i)=>gone[i]!==undefined&&f>=gone[i]?null:<mesh key={i} position={[a,.0515,b]} material={red} castShadow><sphereGeometry args={[.0115,28,20]}/></mesh>)}
  <group position={[0,.058,-.056]} rotation-x={a}><group position={[0,0,.056]}><Part m="gold" make={k=>{k.soft([0,.006,0],[.170,.012,.124],GOLD,.004);k.soft([0,.016,0],[.140,.012,.094],GOLD,.005);k.ball([0,.026,0],.009,'#ff5a3a');k.hoop([0,.022,0],.011,.0025,'#ffe39a',[PI/2,0,0])}}/><mesh position={[0,.0222,0]} rotation-x={-PI/2} material={m}><planeGeometry args={[.132,.086]}/></mesh><mesh position={[0,-.0006,0]} rotation-x={PI/2} material={m}><planeGeometry args={[.150,.104]}/></mesh></group></group>
 </group>}
// ---- a pill split in two, and what was inside. k 0 to 1 is how far the drop has rolled.
export const SPOT=[.30,TOP,.36]
export function Drop({f,k=1}:any){const m=useMemo(()=>{const c=(col,side,r=.35)=>new T.MeshPhysicalMaterial({color:col,roughness:r,clearcoat:.6,side,envMapIntensity:.7});return {o:c('#c4150f',T.FrontSide,.30),i:c('#e2603a',T.BackSide,.8),i2:c('#f0835a',T.DoubleSide,.7),h:new T.MeshPhysicalMaterial({color:'#e9eef6',metalness:1,roughness:.025,envMapIntensity:1.7})}},[]),[x,y,z]=[.52,TOP,.47],e=ease(k)
 const blob=(r,wob)=>useMemo(()=>{const g=new T.SphereGeometry(r,48,32),p=g.attributes.position;for(let i=0;i<p.count;i++){const Y=p.getY(i);p.setY(i,max(0,Y*.70+r*.46));p.setX(i,p.getX(i)*(1.08+wob));p.setZ(i,p.getZ(i)*1.04)}g.computeVertexNormals();return g},[])
 const A=blob(.0150,.10),B=blob(.0055,0),C=blob(.0034,0)
 return <group position={[x,y,z]}>{[[[-.024,.0122,-.006],[PI-.35,0,.25]],[[.010,.0112,-.024],[-1.15,.25,.2]]].map(([q,r],i)=><group key={i} position={q as any} rotation={r as any}><mesh material={m.o} castShadow><sphereGeometry args={[.0125,40,24,0,2*PI,0,PI*.5]}/></mesh><mesh material={m.i}><sphereGeometry args={[.0106,40,24,0,2*PI,0,PI*.5]}/></mesh><mesh material={m.i2} rotation-x={PI/2}><ringGeometry args={[.0104,.0125,40]}/></mesh></group>)}
  {Array.from({length:26},(_,i)=>{const a=i*2.4,r=.006+.0011*i;return <mesh key={i} material={m.o} position={[-.008+r*cos(a),.0007,-.010+r*.7*sin(a)]}><sphereGeometry args={[.0007+.0008*((i*7)%5)/5,8,6]}/></mesh>})}
  <mesh geometry={A} material={m.h} position={[.004+.026*e,0,.006+.030*e]} castShadow/>{e>.3&&<><mesh geometry={B} material={m.h} position={[.004+.004*e,0,.004+.020*e]} castShadow/><mesh geometry={C} material={m.h} position={[-.004+.006*e,0,.018*e]} castShadow/><mesh geometry={C} material={m.h} position={[.040*e,0,.012*e]} castShadow/></>}</group>}
// ---- the throne
export function Throne(){const [x,y,z]=THRONE;return <group position={[x,y,z-.10]}>
 <Part m="gold" make={k=>{const w=.50;for(const e of [-1,1]){k.turn([[.030,1.46],[.034,1.0],[.036,0]],[e*w,0,-.10],GOLD);k.ball([e*w,1.50,-.10],.050,'#ffdf8a');for(const y of [.55,.95,1.30])k.hoop([e*w,y,-.10],.040,.010,'#ffe39a',[PI/2,0,0]);k.tube([[e*w,.92,-.08],[e*(w+.02),.93,.10],[e*(w+.01),.88,.30],[e*(w+.02),.80,.34]],.030,GOLD,24);k.ball([e*(w+.02),.86,.33],.045,GOLD);k.turn([[.028,.86],[.032,0]],[e*w,0,.28],GOLD)}
  k.tube(Array.from({length:15},(_,i)=>{const t=i/14*2-1;return [t*w,1.42+.26*(1-t*t)+.03*cos(t*9),-.10]}),.032,GOLD,60);k.soft([0,.46,.06],[1.0,.06,.50],GOLD,.015);k.soft([0,1.02,-.10],[1.0,.030,.04],GOLD,.008)
  // Two dragons and a pearl in the open back
  k.cyl([0,1.60,-.09],.070,.070,.03,'#ff6a3a',[PI/2,0,0],32);k.hoop([0,1.60,-.08],.078,.012,'#ffe39a');for(const e of [-1,1])k.tube(Array.from({length:18},(_,i)=>{const t=i/17;return [e*(.14+.30*t),1.50-.14*t+.05*sin(t*11),-.08+.01*sin(t*9)]}),.020,'#ffd06a',50)}}/>
 <Part m="silk" scale={5} make={k=>{k.soft([0,.53,.06],[.94,.10,.46],'#c4201c',.045);const g=new T.BoxGeometry(.90,.44,.05,72,36,1);const p=g.attributes.position;for(let i=0;i<p.count;i++)if(p.getZ(i)>0)p.setZ(i,p.getZ(i)+.022*(.5+.5*cos(p.getX(i)*20.9)*cos(p.getY(i)*20.9)));g.computeVertexNormals();k.add(g,[0,1.25,-.115],'#b3161a')}}/></group>}

function Crown({s,f}:any){const a=useMemo(()=>{const a=art(512,360);a.tex.anisotropy=8;return a},[]),c=crownAt(s,f);if(!c)return null;drawCrown(a,c.sway);const k=.80-.20*clamp((f-s.state.crown[0])/max(1,s.state.crown[1]-s.state.crown[0]))
 return <group position={c.p as any} rotation={[0,-.05,c.turn]} scale={k}><mesh position={[0,.145,0]}><planeGeometry args={[512*U,360*U]}/><meshBasicMaterial map={a.tex} alphaTest={.5} side={T.DoubleSide} toneMapped={false} onBeforeCompile={mark}/></mesh><mesh position={[0,.145,0]} castShadow><planeGeometry args={[512*U,360*U]}/><meshBasicMaterial map={a.tex} alphaTest={.5} colorWrite={false} depthWrite={false} side={T.DoubleSide}/></mesh></group>}
// The taster's hand along the table. keys: [frame, x, y, z of the tips, gap]. food: [from, to, kind]
function Pick({q,f}:any){const K=q.keys,i=max(0,K.findLastIndex(k=>k[0]<=f)),A=K[i],B=K[min(i+1,K.length-1)],t=B===A?0:ease((f-A[0])/(B[0]-A[0])),[,x,y,z,gap]=A.map((v,n)=>v+(B[n]-v)*t),fd=q.food.find(o=>f>=o[0]&&f<o[1])
 const m=useMemo(()=>new T.MeshBasicMaterial({color:'#211526',toneMapped:false}),[]);m.onBeforeCompile=mark as any
 const arm=useMemo(()=>new T.TubeGeometry(new T.CatmullRomCurve3([[0,0,0],[-.10,.16,-.10],[-.16,.42,-.26],[-.14,.80,-.45]].map(p=>new T.Vector3(...(p as [number,number,number])))),30,.0165,12),[]),L=.33
 // Sticks run from the tips up to the hand
 return <group position={[x,y,z]}><group rotation={[-.50,0,.42]}>{[-1,1].map(e=><group key={e} position={[e*(.006+gap),0,0]} rotation-z={e*(.012+gap*1.9)}><mesh material={metal('silver')} position={[0,L/2,0]} castShadow><primitive object={tinted(.0072,.0046,L,SIL)} attach="geometry"/></mesh><mesh material={metal('gold')} position={[0,L-.02,0]} castShadow><primitive object={tinted(.0084,.0084,.07,GOLD)} attach="geometry"/></mesh></group>)}
   <group position={[0,L*.72,0]}><mesh material={m} castShadow><sphereGeometry args={[.034,24,18]}/></mesh></group></group>
  <group position={[-L*.72*sin(.42)*cos(.0),L*.72*cos(.42)*cos(.50),-L*.72*sin(.50)*cos(.42)]}><mesh geometry={arm} material={m} castShadow/></group>
  {fd&&<Morsel key={fd[2]} k={fd[2]}/>}</group>}
const tinted=(a,b,l,c)=>once('rod'+a+l,()=>{const g=new T.CylinderGeometry(a,b,l,14),n=g.attributes.position.count,q=new Float32Array(n*3),k=new T.Color(c);for(let i=0;i<n;i++)k.toArray(q,i*3);g.setAttribute('color',new T.BufferAttribute(q,3));return g})
const Morsel=({k}:any)=><Part share={'morsel'+k} m={k==='duck'?'glaze':'food'} make={g=>{if(k==='duck')g.add(egg(.030,[1.25,.55,.9],6),[0,.004,0],'#c2571a',[.2,.3,.1]);else if(k==='fish')g.add(egg(.026,[1.3,.5,.9],8),[0,.004,0],'#f3dcc4',[.1,.4,0]);else g.add(egg(.040,[1,.84,1],11,.04),[0,.006,0],'#e6d6bd')}}/>

function Coronet({s,f}:any){const a=useMemo(()=>{const a=art(512,360);a.tex.anisotropy=8;return a},[]),c=coronetAt(s,f);if(!c)return null;drawCrown(a,c.sway)
 return <group position={c.p as any} rotation={[0,-.02,c.turn]}><mesh position={[0,.145,0]}><planeGeometry args={[512*U,360*U]}/><meshBasicMaterial map={a.tex} alphaTest={.5} side={T.DoubleSide} toneMapped={false} onBeforeCompile={mark}/></mesh></group>}
// A hand that comes down to the box and leaves with a pill. keys: [frame, x, y, z], take: the frame it closes on the pill
function Grab({q,f}:any){const K=q.keys,i=max(0,K.findLastIndex(k=>k[0]<=f)),A=K[i],B=K[min(i+1,K.length-1)],t=B===A?0:ease((f-A[0])/(B[0]-A[0])),[,x,y,z]=A.map((v,n)=>v+(B[n]-v)*t),e=q.side||1
 const m=useMemo(()=>{const m=new T.MeshBasicMaterial({color:'#211526',toneMapped:false});m.onBeforeCompile=mark as any;return m},[]),red=useMemo(()=>new T.MeshPhysicalMaterial({color:'#c4150f',roughness:.30,clearcoat:.8,envMapIntensity:.8}),[])
 const arm=useMemo(()=>new T.TubeGeometry(new T.CatmullRomCurve3([[0,.018,-.004],[e*.030,.10,-.06],[e*.030,.26,-.20],[-e*.02,.46,-.46]].map(p=>new T.Vector3(...(p as [number,number,number])))),30,.0125,12),[])
 return <group position={[x,y,z]}><mesh geometry={arm} material={m} castShadow/><mesh position={[0,.022,-.002]} material={m} castShadow><sphereGeometry args={[.0215,24,18]}/></mesh>{[-1,1].map(s=><mesh key={s} position={[s*.0105,.004,.004]} rotation-z={s*.45} material={m}><capsuleGeometry args={[.0052,.016,6,12]}/></mesh>)}{f>=q.take&&<mesh position={[0,-.004,.004]} material={red} castShadow><sphereGeometry args={[.0115,26,18]}/></mesh>}</group>}
// One pill on the lacquer. at = [x, z, frame it splits]
function Pill({f,at}:any){const m=useMemo(()=>{const c=(col,side,r=.35)=>new T.MeshPhysicalMaterial({color:col,roughness:r,clearcoat:.6,side,envMapIntensity:.7});return {o:c('#c4150f',T.FrontSide,.30),i:c('#e2603a',T.BackSide,.8),i2:c('#f0835a',T.DoubleSide,.7)}},[])
 const [x,z,s]=at,k=f<s?0:1-Math.pow(1-min(1,(f-s)/9),3),hop=f<s?0:.012*sin(PI*min(1,(f-s)/9)),bend=(a,b)=>a.map((v,i)=>lerp(v,b[i],k)) as any
 return <group position={[x,TOP,z]}>{[[[0,.0122,0],[PI,0,0],[-.024,.0122,-.006],[PI-.35,0,.25]],[[0,.0124,0],[0,0,0],[.006,.0112,-.028],[-1.15,.25,.2]]].map(([p,r,P,R],i)=><group key={i} position={bend(p,P).map((v,j)=>j===1?v+hop*(i?1:.4):v)} rotation={bend(r,R)}><mesh material={m.o} castShadow><sphereGeometry args={[.0125,40,24,0,2*PI,0,PI*.5]}/></mesh><mesh material={m.i}><sphereGeometry args={[.0106,40,24,0,2*PI,0,PI*.5]}/></mesh>{k>0&&<mesh material={m.i2} rotation-x={PI/2}><ringGeometry args={[.0104,.0125,40]}/></mesh>}</group>)}
  {k>0&&Array.from({length:30},(_,i)=>{const a=i*2.4,r=(.005+.0012*i)*k;return <mesh key={i} material={m.o} position={[-.006+r*cos(a),.0007,-.008+r*.7*sin(a)]}><sphereGeometry args={[.0007+.0008*((i*7)%5)/5,8,6]}/></mesh>})}</group>}
// Liquid metal: flattened beads that stretch as they roll, quiver when they stop, part round the rice and close again
const bead=()=>once('bead',()=>{const g=new T.SphereGeometry(1,64,40),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,max(0,p.getY(i)*.70+.46));g.computeVertexNormals();return g})
function Mercury({s,f}:any){const d=dropAt(s,f),m=useMemo(()=>new T.MeshPhysicalMaterial({color:'#eef2f8',metalness:1,roughness:.02,envMapIntensity:1.75}),[]),grain=useMemo(()=>new T.MeshPhysicalMaterial({color:'#fffaf0',roughness:.45,clearcoat:.3}),[])
 const q=d&&.05*sin(f*.85)*(1-d.roll*.6),one=d&&d.gap<.0004,R=d?d.r*(1-.20*min(1,d.gap/.0165)):0
 return <group position={[0,TOP,0]}>{d&&(one?[0]:[-1,1]).map(e=><mesh key={e} geometry={bead()} material={m} position={[d.x,0,d.z+e*d.gap]} scale={[R*(1.04+.16*d.roll+q),R*(1-.06*d.roll-q*.6),R*(1.02-.08*d.roll-q)]} castShadow/>)}
  {d&&d.roll>.05&&s.state.trail&&[1,2,3].map(i=>{const b=dropAt(s,f-i*7-4);return b&&<mesh key={i} geometry={bead()} material={m} position={[b.x-.006*i,0,b.z+.007*(i%2?1:-1)]} scale={d.r*(.26-.05*i)}/>})}
  {s.state.grains&&[[0,0,.3],[.011,.008,1.4],[-.009,.007,2.2],[.004,-.010,.9]].map(([a,b,r],i)=><mesh key={i} material={grain} position={[GRAINS[0]+a,.0036,GRAINS[1]+b]} rotation={[PI/2,0,r]} castShadow><capsuleGeometry args={[.0036,.0085,6,14]}/></mesh>)}</group>}
