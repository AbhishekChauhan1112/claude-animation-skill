import {Grove,skyPaint} from './Grove';
import React,{useMemo} from 'react';
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {art as paint} from './paint';
export const ink='#302632';
export function Box({p,s,c,r=[0,0,0]}:any){return <mesh position={p} rotation={r} castShadow receiveShadow><boxGeometry args={s}/><meshStandardMaterial color={c} roughness={.82}/></mesh>}
export function Rod({a,b,r=.025,color=ink}:any){
 const A=new T.Vector3(...a),B=new T.Vector3(...b);const v=B.clone().sub(A);
 return <mesh position={A.addScaledVector(v,.5)} quaternion={new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),v.clone().normalize())} castShadow><cylinderGeometry args={[r,r,v.length(),10]}/><meshStandardMaterial color={color}/></mesh>
}
export function Sign({text,p,w,h,bg='#1c4351',color='#ffe7aa',size=91}:any){
 const tex=useMemo(()=>{let {g,tex}=paint(768,Math.round(768*h/w));const H=g.canvas.height;g.fillStyle=bg;g.fillRect(0,0,768,H);g.lineWidth=6;g.strokeStyle=color;g.strokeRect(10,10,748,H-20);
 g.font='900 '+size+'px Lato, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle=color;g.fillText(text,384,H*.53,715);return tex},[text]);
 return <mesh position={p}><planeGeometry args={[w,h]}/><meshBasicMaterial map={tex} toneMapped={false}/></mesh>
}
function blockwork(pass:number,road:boolean){
 let geometries:T.BufferGeometry[]=[];let seed=193;
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 function shape(geo:T.BufferGeometry,p:number[],color:string,rz=0,ry=0){
  geo.rotateZ(rz);geo.rotateY(ry);geo.translate(...p as [number,number,number]);let a=geo.index?geo.toNonIndexed():geo;
  let col=new T.Color(color);const n=a.attributes.position.count,b=new Float32Array(n*3);
  for(let j=0;j<n;j++)col.toArray(b,3*j);
  a.setAttribute('color',new T.BufferAttribute(b,3));a.deleteAttribute('uv');geometries.push(a)
 }
 const box=(x,y,z,w,h,d,c,rz=0,ry=0)=>shape(new T.BoxGeometry(w,h,d),[x,y,z],c,rz,ry);
 const cyl=(x,y,z,a,b,h,c)=>shape(new T.CylinderGeometry(a,b,h,20),[x,y,z],c);
 const brick=pass===1?['#a95f46','#c07757','#bf7252']:['#a74324','#bd542c','#a8482c','#c7552d','#e27439'];
 box(0,-.11,0,48,.2,50,pass===1?'#b9b1a3':'#a69f98');
 for(let j=-8;j<9;j++){
  box(0,0,j*1.08,30,.005,.012,'#293750');
  for(let k=-5;k<6;k++)box(k*2.3+j%2,0,j*1.08+.54,.012,.006,1.08,'#344366');
 }
 for(let j=0;j<24;j++)box(rand()*17-8.5,.003,rand()*10-6,.018+rand()*.125,.003,.008+rand()*.021,rand()>.5?'#ab9381':'#667594',0,rand()*.7-.35);
 if(road){
  // The approach road opens up above a low stone wall.
  box(0,.24,-4.8,34,.46,.44,'#584a51');
  for(let k=-22;k<23;k++){
   for(let j=0;j<3;j++)box(k*.75+(j%2)*.35,j*.169+.079,-4.58,.734,.153,.053,brick[Math.floor(rand()*5)]);
   box(k*.75,.52,-4.8,.74,.067,.56,'#ffc27a');
  }
  for(let k=-13;k<=13;k++){
   const h=rand()*4+2.5,x=k*1.64,z=-19-rand()*2;
   box(x,h/2,z,1.6,h,1.6,'#7493ab');box(x,h,z,1.65,.092,1.66,'#344777');
   for(let j=1;j<h/.36-1;j++)for(let i=-1;i<=1;i++)box(x+i*.44,j*.36,z+.81,.26,.22,.04,'#b5d8ef')
  }
  for(let x of [-3.3,3.7]){
   cyl(x,2.03,-6,.064,.086,4.06,'#6e4432');
   box(x,3.76,-6,1.07,.09,.17,ink);
   for(let u of [-.39,0,.39])cyl(x+u,3.86,-6,.055,.06,.13,'#9da8bc')
  }
  for(let j=0;j<2;j++)for(let k=0;k<32;k++){
   const x=(k-15.5)*7/32;
   box(x+.2+.39*j,3.07+.069*x*x,-6,.248,.017,.019,ink,Math.atan(.138*x))
  }
  return mergeGeometries(geometries);
 }
 for(let j=-3;j<4;j++){
  let x=j*5.3,z=-11-rand()*2,ht=4.4+rand()*.6;
  box(x,ht/2,z,5.29,ht,2,'#995742');
  for(let b=0;b<19;b++) for(let a=0;a<10;a++)box(x-2.46+a*.54+(b%2)*.21,b*.24+.12,z+1.01,.525,.227,.02,brick[Math.floor(rand()*brick.length)]);
  box(x,ht,z,5.34,.17,2.35,ink);box(x,ht+.11,z,5.37,.1,2.39,'#cfb397');
  for(let a=-1;a<=1;a++) for(let b=0;b<2;b++){
   const X=x+a*1.63,Y=b*2+1.27;
   box(X,Y,z+1.04,1.34,1.54,.11,'#453139');box(X,Y,z+1.11,1.19,1.39,.08,b?'#31b6ff':(j+a)%3?'#ff9123':'#3979b1');
   for(let m=-1;m<=1;m++)box(X+m*.3,Y,z+1.16,.04,1.39,.04,ink);
   for(let m=-1;m<=1;m++)box(X,Y+m*.36,z+1.17,1.21,.04,.04,ink);
   for(let ix=-1;ix<=1;ix++)box(X+.3*ix-.067,Y+.24,z+1.196,.022,.29,.012,'#aecfee',-.47);
   box(X,Y-.79,z+1.15,1.47,.12,.32,'#f2c990')
  }
 }
 for(const [x,z,h] of [[-4,-12,9],[3.7,-14,10],[6,-15,8],[-7,-16,12]]){
  cyl(x,h/2,z,.51,.77,h,'#ac5940');for(let j=0;j<4;j++)cyl(x,h-.4-j*.86,z,.54+j*.024,.56+j*.024,.34,j===0?ink:'#ffdfb4');
  cyl(x,h,z,.66,.66,.22,ink)
 }
 for(const s of [-1,1]){
  let x=s*2.58;
  box(x,1.7,-3,.62,3.4,.67,'#714438');
  for(let j=0;j<17;j++)box(x,j*.2+.1,-2.997,.65,.19,.69,brick[j%brick.length]);
  box(x,3.41,-3,.85,.18,.88,'#ffe3b8');box(x,.13,-3,.76,.26,.8,'#636574');
  box(x,3.69,-3,.31,.45,.32,ink);box(x,3.72,-2.98,.34,.28,.35,'#ffde87');
  for(let j=0;j<53;j++){let X=x+s*(.43+j*.19);box(X,1.24,-3,.048,2.48,.05,'#273644');shape(new T.ConeGeometry(.075,.2,4),[X,2.53,-3],ink)}
  for(const Y of [.33,1.94,2.22])box(x+s*5,Y,-3,10,.086,.085,'#253947');
  for(let j=0;j<15;j++)box(1.64*s,.012,-5+j*.78,.09,.009,.43,'#fff2c4');
 }
 box(0,3.09,-3,5.1,.22,.29,'#25303b');box(0,3.45,-3,4.2,.75,.22,ink);
 for(let s of [-1,1]){box(s*2,2.68,-3,1.32,.11,.16,ink,s*.72)}
 // Gatehouse siding, mullions and striped bollards
 const first=geometries.length;box(2.92,1,-1.05,2.9,2.6,2.65,'#19636a');
 for(let j=0;j<14;j++)box(2.92,j*.16+.08,.3,2.9,.152,.07,j%2?'#04787f':'#08707d');
 box(2.92,2.4,-1.04,3.2,.22,3.13,ink);box(2.92,2.52,-1.04,3.24,.09,3.17,'#e7af62');
 box(2.84,1.54,.36,2.53,1.29,.1,'#ffdc95');box(2.84,1.54,.43,2.41,1.15,.06,'#28405a');
 for(let j=0;j<4;j++){box(1.94+j*.6,1.54,.48,.54,1.08,.046,'#68a7b8');box(1.94+j*.6,1.74,.51,.54,.02,.04,ink)}
 box(2.84,.88,.42,2.75,.1,.4,'#ffce87');
 for(let n=first;n<geometries.length;n++)geometries[n].translate(1.75,0,-.55);
 for(const x of [-2.04,2.11]){
  cyl(x,.49,-1,.086,.105,.99,ink);for(let j=0;j<3;j++)cyl(x,.23+j*.27,-1,.101,.111,.146,'#ffc234')
 }
 for(let j=0;j<5;j++){
  let x=-3.1-j%3*.92,y=.46+Math.floor(j/3)*.94;
  box(x,y,-1,.9,.9,.96,'#ad6336');
  for(let s of [-1,1]){box(x+s*.388,y,-.505,.105,.9,.08,'#e8ab5f');box(x,y+s*.397,-.505,.9,.09,.08,'#edb672')}
  box(x,y,-.489,1.08,.107,.065,'#e5a666',.785)
 }
 for(let i=-2;i<=2;i++){
 const x=i*1.5;box(x,1.4,-6.6,.08,2.8,.08,'#11223c');box(x,2.72,-6.6,.19,.16,.21,'#fbaa25');
 for(let k=0;k<4;k++)box(x+.32*k,1.05,-6.6,.034,2.05,.05,'#192245');
 }
 for(let y of [.22,1.65,2.0])box(0,y,-6.6,7.5,.062,.06,'#132c47');
 for(let j=0;j<40;j++){
 const x=rand()*12-6,z=-5-rand(),h=.25+rand()*.45;
 shape(new T.IcosahedronGeometry(h,1),[x,h*.28,z],['#09645a','#388b40','#6fa427','#19614e'][j%4])
 }
 // Elevated pipe bridge and suspended utility lines
 for(const x of [-3.84,-1.92,0,1.92,3.84]){
  box(x,2.27,-8,.125,4.54,.14,'#23364a');
  for(const side of [-1,1])box(x+side*.29,3.92,-8,.85,.08,.12,'#342736',side*.72)
  for(let j=0;j<3;j++)box(x,4.43+j*.18,-7.93,.13,.126,.33,ink)
 }
 for(let j=0;j<3;j++)shape(new T.CylinderGeometry(.074,.074,14,12),[0,4.43+j*.18,-8],j===1?'#ef7842':'#396e7d',Math.PI/2);
 for(let n=0;n<2;n++)for(let k=0;k<32;k++){
  const x=(k-15.5)*.32;
  box(x,5.04+n*.16+.042*x*x,-7,.334,.026,.023,ink,Math.atan(.084*x))
 }
 for(const side of [-1,1]){
  const x=side*1.82;
  box(x,.005,-.22,.236,.02,4.18,'#262435');
  for(let j=0;j<60;j++)box(x,.018,-2.29+j*.07,.21,.016,.027,'#798790');
  for(const j of [-1,1])box(x+j*.113,.015,-.22,.022,.023,4.21,'#37394c');
  for(let j=0;j<6;j++){
   let a=2.58*side;
   box(a,j*.49+.37,-2.63,.69,.068,.13,'#844637');
   box(a,j*.49+.41,-2.63,.68,.018,.134,'#e0905b')
  }
  for(let k=0;k<17;k++){
   const u=rand()*3+.25,h=.15+rand()*.27;
   for(let j=-1;j<=1;j++)shape(new T.SphereGeometry(.063,6,5).scale(1,h/.063,.42),[u*side,.19,-4.39-rand()*.29],j?'#51912e':'#a2bf3d',j*.68);
  }
 }
 return mergeGeometries(geometries);
}
export function World({pass,f}:any){
 const road=f>=99&&f<197;
 const aggregate=useMemo(()=>{
 const {g,tex}=paint(1024,1024);let seed=157;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 g.fillStyle=road?'#886657':'#54648b';g.fillRect(0,0,1024,1024);
 for(let i=0;i<18500;i++){
  const x=rand()*1024,y=rand()*1024,r=.36+rand()**3*2.7;
  g.globalAlpha=.26+rand()*.47;
  g.fillStyle=road?'#3e2524':'#151d3b';g.beginPath();g.ellipse(x,y,r,r*.58,rand()*1.4,0,6.29);g.fill();
  g.fillStyle=road?'#ffd498':'#c4d4e9';g.fillRect(x-r,y-r*.57,r+.3,.71)
 }
 for(let j=0;j<12;j++){let x=rand()*1024,y=rand()*1024;g.strokeStyle='#584a50';g.lineWidth=1.7;g.beginPath();g.moveTo(x,y);for(let u=0;u<8;u++){x+=rand()*23;y+=(rand()-.5)*30;g.lineTo(x,y)}g.stroke()}
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(7,7);return tex},[road]);
 const geo=useMemo(()=>blockwork(pass,road),[pass,road]);
 const sky=useMemo(skyPaint,[]);
  return <>
 <color attach="background" args={['#85caff']}/><fog attach="fog" args={['#76b4f3',5,31]}/>
 <mesh position={[0,8,-24]}><planeGeometry args={[58,29]}/><meshBasicMaterial map={sky} fog={false} toneMapped={false}/></mesh>
 <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.004,0]} receiveShadow><planeGeometry args={[32,32]}/><meshStandardMaterial map={aggregate} roughness={.99}/></mesh>
 {road&&<Grove/>}
 <mesh geometry={geo} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={.95}/></mesh>
 {f>=462&&<Dock/>}
 {!road&&<>
 <Sign p={[0,3.45,-2.87]} w={3.37} h={.54} text="✦   FOUNDRY   ✦" size={62}/>
 <Sign p={[4.65,.45,-.18]} w={1.6} h={.42} text="SECURITY" size={106} bg="#a83326"/>
 <Sign p={[-2.55,1.7,-2.61]} w={.57} h={.65} text="OUT" size={265} bg="#a33324"/>
 </>}
 <hemisphereLight args={['#d7eaff','#b3849f',pass===1?1.45:1.48]}/>
 <directionalLight position={[-4,7,3.5]} color="#fff5e8" intensity={pass===1?2.25:2.66} castShadow shadow-mapSize={[2048,2048]} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-camera-left={-5} shadow-camera-right={5} shadow-normalBias={.018}/>
 {!road&&[-4,3.7,6].map((x,k)=>Array.from({length:8},(_,j)=>{const v=((f*.015+j)%8);return <mesh key={j} position={[x+.17*v+.21*Math.sin(v),9+k%2+v*.56,-12-2*k]} scale={[.36+v*.12,.54+v*.06,.38]}><sphereGeometry args={[1,12,9]}/><meshBasicMaterial transparent opacity={(1-v/8)*.23} depthWrite={false} color="#fff8e5"/></mesh>}))}
 </>
}
function Dock(){return <group position={[0,0,-2.77]}>
 <Box p={[0,1.98,0]} s={[5.3,4,.14]} c="#28435b"/>
 <Box p={[0,1.45,.093]} s={[3.4,2.94,.08]} c="#4e888a"/>
 {Array.from({length:14},(_,i)=><group key={i}><Box p={[0,.12+i*.208,.147]} s={[3.32,.175,.044]} c={i%2?'#137888':'#0e7388'}/><Box p={[0,.2+i*.208,.17]} s={[3.3,.018,.013]} c="#6cb6b4"/></group>)}
 {[-1,1].map(s=><group key={s}>
 <Box p={[s*1.73,1.53,.16]} s={[.13,3.12,.27]} c="#203144"/>
 <Box p={[s*1.72,1.47,.31]} s={[.038,2.87,.04]} c="#ffb646"/>
 <Rod a={[s*1.96,0,.19]} b={[s*1.96,3.5,.19]} r={.09} color="#ae5329"/>
 {[.24,1.67,3.2].map(y=><Rod key={y} a={[s*1.96,y,.19]} b={[s*1.96,y+.09,.19]} r={.12} color="#ffae4e"/>)}
 <mesh position={[s*1.22,3.12,.48]}><sphereGeometry args={[.119,16,12]}/><meshBasicMaterial color="#ffe58d"/></mesh>
 <mesh position={[s*1.22,3.23,.48]}><cylinderGeometry args={[.078,.257,.19,16]}/><meshStandardMaterial color="#29344b"/></mesh>
 <pointLight position={[s*1.22,3,.56]} intensity={2} color="#ffad48" distance={2}/>
 </group>)}
 <Box p={[0,3.48,.22]} s={[4.54,.18,.99]} c="#64332d"/>
 <Box p={[0,3.52,.72]} s={[4.54,.078,.027]} c="#ffc86d"/>
 {[-1,1].map(side=><group key={side} position={[side*1.23,1.57,.22]}>
 <Box p={[0,0,0]} s={[.694,2.65,.044]} c="#21304a"/>
 <Box p={[0,0,.027]} s={[.614,2.56,.036]} c="#d88a35"/>
 <Box p={[0,0,.051]} s={[.56,2.5,.02]} c="#173347"/>
 {Array.from({length:7},(_,i)=><group key={i} position={[0,1.036-i*.344,.068]}>
 <mesh><planeGeometry args={[.478,.295]}/><meshBasicMaterial color={i<3?'#85d8e9':i<5?'#3c8cb2':'#166391'}/></mesh>
 <Box p={[-.11,.02,.01]} s={[.018,.292,.01]} c="#e3f4fe" r={[0,0,-.46]}/>
 <Box p={[.082,0,.02]} s={[.022,.327,.012]} c="#2a3652"/>
 </group>)}
 </group>)}
 <Sign p={[0,3.11,.18]} w={1.53} h={.38} text="BAY   04" size={114} bg="#932e21"/>
 </group>}
