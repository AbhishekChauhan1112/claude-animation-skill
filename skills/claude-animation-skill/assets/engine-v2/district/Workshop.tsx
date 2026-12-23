import React,{useMemo} from 'react';
import {art as paint} from './paint';
import {Box,Rod} from './World';
import * as T from 'three';
function panel(kind:string){
 const {g,tex}=paint(2048,1024);
 let seed=76;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 const line=(x,y,u,v,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()};
 const dot=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
 const ink='#192036',cream='#ffe7ae';
 if(kind==='floor'||kind==='shed'){
 const wood=kind==='shed';
 rect(0,0,2048,1024,wood?'#542419':'#283954');
 for(let j=0;j<16;j++){
  let y=64*j;
  for(let i=-1;i<5;i++){
   const x=i*512+(j%3)*161;
   rect(x+1,y+1,509,61,wood?['#a55a2f','#c2723a','#af5427','#be6230'][Math.floor(rand()*4)]:['#425e86','#405c81','#466b91'][Math.floor(rand()*3)]);
   line(x+2,y+2,x+506,y+2,wood?'#ffd47f99':'#a1c5da88',1.8);
   if(wood){
    for(let m=0;m<16;m++){const v=y+rand()*53+5;g.strokeStyle=m%2?'#4216053a':'#fbb45b6b';g.lineWidth=1.5;g.beginPath();g.moveTo(x+4,v);g.bezierCurveTo(x+130,v-7,x+200,v+7,x+492,v);g.stroke()}
    for(let u of [14,490]){dot(x+u,y+15,3,ink);dot(x+u,y+14,1.5,cream)}
   }
  }
 }
 if(!wood){for(let k=0;k<260;k++){let x=rand()*2048,y=rand()*1024;line(x,y,x+rand()*14,y+rand()*2,'#bdd2e033',2)}}
 }else{
 const shed=kind==='wall';
 rect(0,0,2048,1024,ink);
 for(let j=0;j<17;j++)for(let i=-1;i<16;i++){
  const x=i*136+(j%2)*68,y=j*62;
  rect(x+2,y+1,133,59,shed?['#235572','#255c75','#234e6b'][Math.floor(rand()*3)]:['#067583','#098694','#045f75','#118184'][Math.floor(rand()*4)]);
  line(x+4,y+3,x+132,y+3,'#b6fafa6b',3);
  for(let k=0;k<17;k++){let a=x+rand()*117+3,b=y+rand()*52+4;line(a,b,a+rand()*12,b+rand()*2,k%2?'#04193245':'#9ce6e338',1+rand()*3)}
 }
 if(shed){for(let x=0;x<2048;x+=89){rect(x,0,89,1024,ink);rect(x+3,0,83,1024,['#854327','#a65b2b','#844225','#af6638'][Math.floor(rand()*4)]);rect(x+5,0,4,1024,'#e7a054');for(let j=0;j<78;j++){let u=x+12+rand()*68,v=rand()*1024;line(u,v,u+rand()*4-2,v+21+rand()*56,j%3?'#45233655':'#ffd28063',1+rand()*2)}}}
 for(const x of [80,517,1513,1956]){
  rect(x,0,31,1024,ink);rect(x+4,0,22,1024,'#324465');rect(x+6,0,3,1024,'#81a2be');
  for(let y=36;y<1024;y+=97){dot(x+15,y,7,ink);dot(x+14,y-2,4,'#bdcde5')}
 }
 for(const x of [187,1586]){
  rect(x-14,146,299,394,ink);rect(x-8,152,287,382,'#ffc966');
  for(let j=0;j<3;j++)for(let i=0;i<3;i++){
   let u=x+i*93,v=163+j*121;
   const grad=g.createLinearGradient(u,v,u+40,v+118);grad.addColorStop(0,shed?'#ffb329':'#47c3fc');grad.addColorStop(1,shed?'#fff3a4':'#dcfaff');
   rect(u,v,84,112,grad);line(u+14,v+71,u+52,v+10,'#ffffffaa',8);line(u+20,v+95,u+60,v+32,'#ffffff8c',3)
  }
  rect(x-30,532,325,25,ink);rect(x-30,532,325,10,cream);
 }
 for(let x of [620,1250]){
  rect(x+12,427,186,241,'#0a213bae');rect(x,410,186,237,'#16263d');rect(x+6,416,174,225,'#ffde99');
  rect(x+13,423,160,50,'#a9311d');g.font='900 28px sans-serif';g.textAlign='center';g.fillStyle='#fff7d9';g.fillText(shed?'INVENTORY':'CAUTION',x+93,457,153);
  if(!shed){g.fillStyle=ink;g.beginPath();g.moveTo(x+94,481);g.lineTo(x+39,576);g.lineTo(x+147,576);g.fill();rect(x+89,511,10,36,cream);dot(x+94,560,6,cream)}
  for(let y=shed?493:593;y<635;y+=13){rect(x+22,y,135-rand()*32,4,'#764627');if(shed)rect(x+148,y,12,4,ink)}
 }
 for(let y of [128,704,952]){
  rect(0,y,2048,33,ink);rect(0,y+3,2048,19,'#ab582d');rect(0,y+5,2048,5,'#ffbb58');
  for(let x=0;x<2048;x+=91){dot(x,y+16,7,ink);dot(x,y+14,3,cream)}
 }
 if(!shed)for(let k=0;k<3;k++){
  const x=855+k*169,y=270;
  dot(x+7,y+12,73,ink);dot(x,y,71,'#bb5c2a');dot(x,y,62,ink);dot(x,y,55,cream);
  for(let j=0;j<=12;j++){let a=j*.395-.8;line(x-43*Math.cos(a),y-43*Math.sin(a),x-50*Math.cos(a),y-50*Math.sin(a),j>9?'#ba2012':ink,3)}
  line(x,y,x+32-k*27,y-32,ink,5);dot(x,y,9,'#941f12');
 }
 for(let x=160;x<=1750;x+=312){
  rect(x,790,243,123,ink);rect(x+5,795,233,111,'#274158');
  for(let i=0;i<7;i++){rect(x+15,800+i*14,212,7,'#121b31');rect(x+15,800+i*14,212,2,'#537f97')}
 }
 g.fillStyle='#ffdc8123';g.beginPath();g.moveTo(0,120);g.lineTo(338,120);g.lineTo(1080,1024);g.lineTo(593,1024);g.fill();
 }
 tex.anisotropy=8;return tex
}
export function Workshop({shed=false}:any){
 const wall=useMemo(()=>panel(shed?'wall':'bay'),[shed]),floor=useMemo(()=>panel(shed?'shed':'floor'),[shed]);
 const z=shed?-2.03:-2.85;
 return <>
 <mesh position={[0,1.98,z]} receiveShadow><planeGeometry args={[8,4]}/><meshStandardMaterial map={wall} roughness={.8}/></mesh>
 <mesh position={[0,.006,0]} rotation={[-Math.PI/2,0,0]} receiveShadow><planeGeometry args={[13,7]}/><meshStandardMaterial map={floor} roughness={1}/></mesh>
 {[-1,1].map(s=><group key={s} position={[s*1.81,0,z+.21]}>
 <Rod a={[0,0,0]} b={[0,3.25,0]} r={.083} color="#ae521c"/>
 <Rod a={[-.048,0,.061]} b={[-.048,3.25,.061]} r={.009} color="#ffc466"/>
 {[.3,1.18,1.45,2.78,3.12].map(y=><Rod key={y} a={[0,y,0]} b={[0,y+.079,0]} r={.117} color="#263245"/>)}
 <group position={[0,1.32,.17]}><mesh><torusGeometry args={[.218,.026,8,30]}/><meshStandardMaterial color="#f23114"/></mesh>
 {[0,1,2].map(j=><Box key={j} p={[0,0,0]} s={[.41,.021,.027]} c="#d72e11" r={[0,0,j*1.047]}/>)}</group>
 </group>)}
 {[-1,1].map(s=><group key={s} position={[s*1.17,2.9,z+.65]}>
 <Rod a={[0,0,0]} b={[0,1.27,0]} r={.012}/>
 <mesh><cylinderGeometry args={[.073,.228,.18,24]}/><meshStandardMaterial color="#185264"/></mesh>
 <mesh position={[0,-.086,0]}><sphereGeometry args={[.092,16,10]}/><meshBasicMaterial color="#fff5ab"/></mesh>
 <pointLight color="#ffe19a" intensity={5.7} distance={3.7} position={[0,-.22,.17]}/>
 </group>)}
 </>}
