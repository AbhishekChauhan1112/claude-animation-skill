import React,{useMemo} from 'react';
import * as T from 'three';
import {Sign,Box,Rod,ink} from './World';
import {paint} from './Art';
export function Shade({x,z,w,d,opacity=.33}:any){
 const map=useMemo(()=>{const {g,tex}=paint(256,256);let grad=g.createRadialGradient(128,128,0,128,128,127);grad.addColorStop(0,'#201124');grad.addColorStop(.58,'#201124cc');grad.addColorStop(1,'#20112400');g.fillStyle=grad;g.fillRect(0,0,256,256);return tex},[])
 return <mesh position={[x,.019,z]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[w,d]}/><meshBasicMaterial map={map} transparent opacity={opacity} depthWrite={false}/></mesh>
}
export function Grains(){
 const tex=useMemo(()=>{
 const {g,tex}=paint(768,384);let seed=403;const rnd=()=>((seed=seed*16807%2147483647)/2147483647);
 g.fillStyle='#ffcf65';g.fillRect(0,0,768,384);
 for(let k=0;k<9900;k++){g.fillStyle=['#fff2bd','#c28026','#e9a344','#ffe486'][k%4];g.fillRect(rnd()*768,rnd()*384,1+rnd()*3,1+rnd()*2)}
 return tex},[]);
 return <meshStandardMaterial map={tex} flatShading roughness={1}/>
}
function Enamel(){
 const tex=useMemo(()=>{
  const {g,tex}=paint(1024,320);let seed=81;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
  const gr=g.createLinearGradient(0,0,75,320);
  gr.addColorStop(0,'#8e130a');gr.addColorStop(.19,'#ce2816');gr.addColorStop(.65,'#f5421c');gr.addColorStop(.94,'#af160d');gr.addColorStop(1,'#6e1116');
  g.fillStyle=gr;g.fillRect(0,0,1024,320);
  for(let i=0;i<135;i++){
   let x=rand()*1024,y=rand()*320;
   g.fillStyle=i%3?'#66102159':'#ffb77470';g.fillRect(x,y,1+rand()*19,1+rand()*2);
  }
  for(let j=0;j<24;j++){
   let x=rand()*1000,y=j%2?12+rand()*30:286+rand()*27;
   g.fillStyle='#721626';g.beginPath();g.moveTo(x,y);g.lineTo(x+8,y-6);g.lineTo(x+14+rand()*12,y-4);g.lineTo(x+5,y+2);g.fill();g.fillStyle='#ffc273';g.fillRect(x+2,y+2,11,1.7)
  }
  return tex
 },[]);
 return <meshStandardMaterial map={tex} roughness={.46} metalness={.18}/>
}
export function Barrow({x,z,tilt=0,load=1,spin=0}:any){
 const shape=useMemo(()=>{let s=new T.Shape();s.moveTo(-.59,.77);s.lineTo(.59,.77);s.lineTo(.35,.46);s.lineTo(-.37,.46);s.closePath();return s},[])
 const tub=useMemo(()=>{
  const geo=new T.ExtrudeGeometry(shape,{depth:.026,bevelSegments:1,bevelSize:.009,bevelThickness:.008});
  const {position,uv}=geo.attributes;
  for(let i=0;i<position.count;i++)uv.setXY(i,(position.getX(i)+.61)/1.22,(position.getY(i)-.45)/.33);
  return geo
 },[shape]);
 return <group position={[x,0,z]}>
 <Shade x={.08} z={0} w={1.73} d={.66}/>
 <group position={[.39,.238,0]} rotation={[0,0,spin]}>
 {Array.from({length:24},(_,i)=><group key={i} rotation={[0,0,i*Math.PI/12]}><Box p={[0,.233,0]} s={[.023,.011,.059]} c="#393345" r={[0,.24,0]}/></group>)}
 <mesh castShadow><torusGeometry args={[.184,.054,10,36]}/><meshStandardMaterial color="#272335"/></mesh>
 <mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.145,.145,.087,24]}/><meshStandardMaterial color="#b9c4cd"/></mesh>
 {[0,1,2,3].map(k=><Box key={k} p={[0,0,.049]} s={[.023,.29,.018]} r={[0,0,k*Math.PI/4]} c="#625762"/>)}
 <mesh position={[0,0,.061]}><torusGeometry args={[.139,.009,6,32]}/><meshStandardMaterial color="#eeb160"/></mesh>
 <Rod a={[0,0,.148]} b={[0,0,.159]} r={.032} color="#54324a"/>
 <Rod a={[0,0,-.147]} b={[0,0,.148]} r={.061} color="#f5a937"/>
 </group>
 <group position={[.39,.238,0]} rotation={[0,0,-tilt]}>
 <group position={[-.39,-.238,0]}>
 {[-.19,.19].map(s=><group key={s}>
 <Rod a={[-1.04,.66,s]} b={[.39,.236,s*.55]} r={.038} color="#67352a"/>
 <Rod a={[-.79,.594,s]} b={[-.75,.582,s]} r={.045} color="#ffbd62"/>
 <Rod a={[-1.06,.67,s]} b={[-.83,.6,s]} r={.047}/>
 <Rod a={[-.34,.49,s]} b={[-.41,.04,s]} r={.03}/>
 <Rod a={[-.41,.04,s]} b={[-.05,.42,s]} r={.024}/>
 </group>)}
 {[-1,1].map(s=><group key={s}>
 <Rod a={[-.605,.777,s*.272]} b={[.608,.777,s*.272]} r={.012} color="#381529"/>
 <Rod a={[-.57,.76,s*.27]} b={[-.365,.465,s*.27]} r={.009}/>
 <Rod a={[.57,.76,s*.27]} b={[.365,.465,s*.27]} r={.009}/>
 <Rod a={[-.36,.46,s*.27]} b={[.36,.46,s*.27]} r={.009}/>
 <Rod a={[-.39,.7,s*.276]} b={[.34,.7,s*.276]} r={.007} color="#ffb646"/>
 {[-.27,-.18,.18,.27].map(x=><group key={x}>
 <Rod a={[x,.557,s*.263]} b={[x,.557,s*.283]} r={.021}/>
 <Rod a={[x,.562,s*.284]} b={[x,.562,s*.29]} r={.013} color="#ffbb67"/>
 </group>)}
 </group>)}
 <Box p={[0,.605,.273]} s={[.269,.144,.024]} c="#422632"/>
 <Sign p={[0,.605,.287]} w={.247} h={.126} bg="#ffdb88" color="#49232b" text="F • 12" size={218}/>
 {[-.42,-.33,-.19,.24,.29,.44].map((x,i)=><Box key={i} p={[x,.765,.279]} s={[.013+i*.005,.006,.002]} r={[0,0,i*.08]} c="#ffd885"/>)}
 <Box p={[0,.481,0]} s={[.76,.045,.48]} c="#792032"/>
 {[-1,1].map(s=><group key={s}>
 <mesh position={[0,0,s*.24-.013]} castShadow geometry={tub}><Enamel/></mesh>
 <Box p={[s*.486,.615,0]} s={[.032,.38,.487]} r={[0,0,-s*.64]} c="#ae2312"/>
 <Box p={[s*.6,.78,0]} s={[.042,.043,.54]} c="#ff8c29"/>
 <Box p={[0,.775,s*.255]} s={[1.245,.044,.041]} c="#ff7026"/>
 <Box p={[0,.747,s*.258]} s={[1.22,.012,.035]} c="#581727"/>
 <Box p={[0,.64,s*.26]} s={[.9,.018,.012]} c="#fa6137"/>
 {[-.36,.36].map(u=><Rod key={u} a={[u,.56,s*.25]} b={[u,.56,s*.28]} r={.025} color="#f5cb9b"/>)}
 </group>)}
 {load>.005&&<mesh position={[.2*(1-load),.738,0]} scale={[.56*Math.sqrt(load),.287*load,.238]} castShadow><sphereGeometry args={[1,18,9,0,Math.PI*2,0,Math.PI/2]}/><Grains/></mesh>}
 </group></group></group>
}
export function Magnet({x,y,z}:any){
 return <group position={[x,y,z]} rotation={[0,0,-.18]}>
 <mesh position={[0,0,.048]}><torusGeometry args={[.187,.006,8,28,Math.PI]}/><meshBasicMaterial color="#ff926b"/></mesh>
 <mesh position={[0,0,.057]}><torusGeometry args={[.154,.0024,6,36,Math.PI]}/><meshBasicMaterial color="#471223"/></mesh>
 <mesh castShadow><torusGeometry args={[.17,.058,12,28,Math.PI]}/><meshStandardMaterial color="#e72a16"/></mesh>
 {[-.17,.17].map(u=><group key={u}><Rod a={[u,0,0]} b={[u,-.22,0]} r={.058} color="#e0321d"/><Rod a={[u,-.22,0]} b={[u,-.313,0]} r={.06} color="#eff7ff"/>
 <Rod a={[u,-.211,0]} b={[u,-.225,0]} r={.063} color="#23162b"/>
 <Rod a={[u-.026,-.233,.055]} b={[u-.026,-.301,.055]} r={.0035} color="#8daccd"/>
 <Rod a={[u,-.303,0]} b={[u,-.312,0]} r={.061} color="#4a3945"/></group>)}
 </group>
}
export function Sand({f,fall}:any){
 const geo=useMemo(()=>new T.BufferGeometry(),[]);const arr=[];
 for(let k=0;k<1620;k++){
 const start=fall?418:203,span=fall?23:40;
 const emit=start+span*((k*61%1621)/1621),t=(f-emit)/(fall?9:10);
 if(t<0||t>=1)continue;
 const r=Math.sin(k*703.6),d=Math.cos(k*374.81);
 if(fall){
 const q=Math.min(1,Math.max(0,(emit-401)/28)),ang=q*q*(3-2*q)*1.14;
 const x=.49+.21*Math.cos(ang)+.54*Math.sin(ang),y=.238-.21*Math.sin(ang)+.54*Math.cos(ang);
 arr.push(x+.19*t+.09*r*t,y*(1-t*t)+.085*t*t,.18+.205*d)
 }else arr.push(-.08+.18*r+.062*Math.sin(emit*.55),1.19-.42*t*t,.37+.15*d)
 }
 geo.setAttribute('position',new T.Float32BufferAttribute(arr,3));
 return <points geometry={geo} frustumCulled={false}><pointsMaterial size={fall?.027:.018} color="#ffcf59"/></points>
}
export function Sieve({f}:any){
 return <group position={[-.08+.062*Math.sin(f*.55),1.21,.37]}>
 <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[.269,.033,8,36]}/><meshStandardMaterial color="#76340d"/></mesh>
 {[-.03,.025].map(y=><mesh key={y} position={[0,y,0]} rotation={[Math.PI/2,0,0]}><torusGeometry args={[.269,.005,6,42]}/><meshStandardMaterial color="#381c22"/></mesh>)}
 <mesh><cylinderGeometry args={[.26,.243,.074,32,1,true]}/><meshStandardMaterial color="#e68c20" side={T.DoubleSide}/></mesh>
 {Array.from({length:15},(_,i)=>{const x=(i-7)*.032,l=Math.sqrt(.244**2-x*x);return <group key={i}><Rod a={[x,-.033,-l]} b={[x,-.033,l]} r={.004}/><Rod a={[-l,-.032,x]} b={[l,-.032,x]} r={.004}/></group>})}
 {f<244&&<mesh position={[0,-.025,0]} scale={[.239,.105*Math.min(1,(244-f)/35),.233]}><sphereGeometry args={[1,18,8,0,Math.PI*2,0,Math.PI/2]}/><Grains/></mesh>}
 </group>
}
