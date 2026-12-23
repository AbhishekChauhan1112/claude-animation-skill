import React,{useMemo} from 'react';
import {art as paint} from './paint';
import * as T from 'three';

function canopy(seed:number){
 const {g,tex}=paint(768,896);
 const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 const trunk=(x,y,u,v,w,col)=>{
  g.beginPath();g.moveTo(x,y);g.quadraticCurveTo((x+u)*.5+(rand()-.5)*20,(y+v)/2,u,v);
  g.lineWidth=w;g.strokeStyle=col;g.stroke()
 };
 const leaf=(x,y,w,h,color)=>{
  g.beginPath();g.ellipse(x,y,w,h,rand()*1.6-.8,0,Math.PI*2);g.fillStyle=color;g.fill()
 };
 trunk(371,892,389,280,42,'#263440');trunk(366,883,382,274,15,'#925330');
 for(let i=0;i<18;i++){
  const t=rand()*6.28,x=387+211*Math.sin(t)*(.6+rand()*.4),y=338+160*Math.cos(t);
  trunk(379,619+rand()*140,x,y,9+rand()*12,'#312e36');
  for(let j=0;j<7;j++)trunk(x,y+64,x+rand()*182-91,y-73,6,'#503633');
  for(let k=0;k<37;k++){
   const a=rand()*6.28,d=rand()*120,u=x+Math.cos(a)*d,v=y+Math.sin(a)*d*.72;
   leaf(u,v,25+rand()*29,21+rand()*19,v>y?'#073e43':'#15603d')
  }
  for(let j=0;j<620;j++){
   const a=rand()*6.28,d=Math.sqrt(rand()),u=x+Math.cos(a)*151*d,v=y+Math.sin(a)*116*d-15;
   let j2=Math.min(5,Math.max(0,Math.floor((y-v)*.016+(x-u)*.006+rand()*3+.85)));
   leaf(u,v,3+rand()*12,2+rand()*7,['#103c40','#125e38','#257835','#56a12a','#8fba2d','#bddc47'][j2])
  }
 }
 return tex
}
export function Grove(){
 const textures=useMemo(()=>[371,191,91].map(canopy),[]);
 return <>{[-8,-5.1,-2.89,.29,2.65,5.07,8.4].map((x,i)=>{
 const h=[4.1,3.29,2.43,2.05,3.62,3.23,3.9][i];
 return <mesh key={x} position={[x,h/2,-7.64-(i%3)*1.32]} rotation={[0,.08*(i%3-1),0]}><planeGeometry args={[h*.86,h]}/><meshBasicMaterial map={textures[i%3]} alphaTest={.45} side={T.DoubleSide}/></mesh>
 })}</>
}
export function skyPaint(){
 const {g,tex}=paint(3072,1536);
 const gr=g.createLinearGradient(0,227,0,1190);
 gr.addColorStop(0,'#083898');gr.addColorStop(.33,'#0064db');gr.addColorStop(.61,'#279af4');gr.addColorStop(.81,'#80cefe');gr.addColorStop(1,'#ffe8c3');
 g.fillStyle=gr;g.fillRect(0,0,3072,1536);
 let seed=601;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 for(const [x,y,r] of [[950,661,114],[1290,811,72],[1482,624,51],[1781,721,104],[1986,506,62],[1839,887,60],[1072,473,44],[1310,391,68],[1543,925,42],[2071,865,61],[701,781,111]]){
  const p=g.createLinearGradient(0,y-.5*r,0,y+.17*r);p.addColorStop(0,'#fffdf1');p.addColorStop(.62,'#f8fcff');p.addColorStop(1,'#9bd2ff');
  g.fillStyle=p;
  for(let j=0;j<33;j++){
   const u=rand()*2-1,h=(1-Math.abs(u))*.38+.06;
   g.beginPath();g.ellipse(x+u*r,y-h*rand()*r*.55,(.13+rand()*.25)*r,h*r*(.38+rand()*.71),0,0,Math.PI*2);g.fill()
  }
  for(let j=0;j<10;j++){g.beginPath();g.ellipse(x+(rand()-.5)*r*2,y+rand()*r*.081,r*rand()*.4,r*.026,0,0,Math.PI*2);g.fill()}
 }
 return tex
}
