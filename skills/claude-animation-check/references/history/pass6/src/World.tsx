import React,{useMemo} from 'react';
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {paint} from './Art';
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
function blockwork(pass:number){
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
 const brick=pass===1?['#a95f46','#c07757','#bf7252']:['#aa5945','#c27859','#b76b50','#bd795f','#cb8b66'];
 box(0,-.11,0,48,.2,50,pass===1?'#b9b1a3':'#a69f98');
 for(let j=-8;j<9;j++){
  box(0,0,j*1.08,30,.005,.012,'#293750');
  for(let k=-5;k<6;k++)box(k*2.3+j%2,0,j*1.08+.54,.012,.006,1.08,'#344366');
 }
 for(let j=0;j<24;j++)box(rand()*17-8.5,.003,rand()*10-6,.018+rand()*.125,.003,.008+rand()*.021,rand()>.5?'#ab9381':'#667594',0,rand()*.7-.35);
 for(let j=-3;j<4;j++){
  let x=j*5.3,z=-11-rand()*2,ht=4.4+rand()*.6;
  box(x,ht/2,z,5.29,ht,2,'#995742');
  for(let b=0;b<19;b++) for(let a=0;a<10;a++)box(x-2.46+a*.54+(b%2)*.21,b*.24+.12,z+1.01,.525,.227,.02,brick[Math.floor(rand()*brick.length)]);
  box(x,ht,z,5.34,.17,2.35,ink);box(x,ht+.11,z,5.37,.1,2.39,'#cfb397');
  for(let a=-1;a<=1;a++) for(let b=0;b<2;b++){
   const X=x+a*1.63,Y=b*2+1.27;
   box(X,Y,z+1.04,1.34,1.54,.11,'#453139');box(X,Y,z+1.11,1.19,1.39,.08,b?'#52bcfc':'#176ed7');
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
 for(let j=0;j<54;j++){
 const x=rand()*12-6,z=-5-rand(),h=.25+rand()*.45;
 shape(new T.IcosahedronGeometry(h,0),[x,h*.28,z],['#09645a','#388b40','#6fa427','#19614e'][j%4])
 }
 return mergeGeometries(geometries);
}
export function World({pass,f}:any){
 const aggregate=useMemo(()=>{
 const {g,tex}=paint(1024,1024);let seed=157;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 g.fillStyle='#52698a';g.fillRect(0,0,1024,1024);
 for(let i=0;i<3100;i++){g.fillStyle=['#d2bb9c','#827574','#615768','#b7adac','#f7e0bc'][i%5];g.globalAlpha=.26+rand()*.54;g.fillRect(rand()*1024,rand()*1024,1+rand()*6,1+rand()*3)}
 for(let j=0;j<12;j++){let x=rand()*1024,y=rand()*1024;g.strokeStyle='#584a50';g.lineWidth=1.7;g.beginPath();g.moveTo(x,y);for(let u=0;u<8;u++){x+=rand()*23;y+=(rand()-.5)*30;g.lineTo(x,y)}g.stroke()}
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(3,3);return tex},[]);
 const geo=useMemo(()=>blockwork(pass),[pass]);
 const sky=useMemo(()=>{const {g,tex}=paint(2048,1024);const gr=g.createLinearGradient(0,65,0,810);gr.addColorStop(0,'#1d68d3');gr.addColorStop(.58,'#66bafa');gr.addColorStop(1,'#fbe4bb');g.fillStyle=gr;g.fillRect(0,0,2048,1024);
 for(let k=0;k<28;k++)for(let a=0;a<12;a++){g.fillStyle='rgba(255,253,244,.48)';g.beginPath();g.ellipse((k*539)%2048+Math.sin(a*7)*63,258+(k*131)%430+Math.cos(a*31)*31,24+a*3,15+a*2,0,0,7);g.fill()}return tex},[]);
 return <>
 <color attach="background" args={['#85caff']}/><fog attach="fog" args={['#89b9f2',5,30]}/>
 <mesh position={[0,8,-24]}><planeGeometry args={[58,29]}/><meshBasicMaterial map={sky} fog={false} toneMapped={false}/></mesh>
 <mesh rotation={[-Math.PI/2,0,0]} position={[0,-.004,0]} receiveShadow><planeGeometry args={[32,32]}/><meshStandardMaterial map={aggregate} roughness={.99}/></mesh>
 <mesh geometry={geo} castShadow receiveShadow><meshStandardMaterial vertexColors roughness={.95}/></mesh>
 <Sign p={[0,3.45,-2.87]} w={3.37} h={.54} text="✦   FOUNDRY   ✦" size={62}/>
 <Sign p={[4.65,.45,-.18]} w={1.6} h={.42} text="SECURITY" size={106} bg="#a83326"/>
 <Sign p={[-2.55,1.7,-2.61]} w={.57} h={.65} text="OUT" size={265} bg="#a33324"/>
 <hemisphereLight args={['#e4efff','#cda5a4',pass===1?1.45:1.48]}/>
 <directionalLight position={[-4,7,3.5]} color="#fff5e8" intensity={pass===1?2.25:2.66} castShadow shadow-mapSize={[2048,2048]} shadow-camera-top={5} shadow-camera-bottom={-5} shadow-camera-left={-5} shadow-camera-right={5} shadow-normalBias={.018}/>
 {[-4,3.7,6].map((x,k)=>Array.from({length:11},(_,j)=>{const v=((f*.023+j)%11);return <mesh key={j} position={[x+.41*v,9+k%2+v*.48,-12-2*k]} scale={.39+v*.09}><sphereGeometry args={[1,8,7]}/><meshBasicMaterial transparent opacity={(1-v/11)*.38} depthWrite={false} color="#fff8e5"/></mesh>}))}
 </>
}
