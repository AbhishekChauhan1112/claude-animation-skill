import React,{useMemo} from 'react';
import * as T from 'three';
import {Box,Rod,ink} from './World';
import {paint} from './Art';
export function Shade({x,z,w,d,opacity=.33}:any){
 const map=useMemo(()=>{const {g,tex}=paint(256,256);let grad=g.createRadialGradient(128,128,0,128,128,127);grad.addColorStop(0,'#201124');grad.addColorStop(.58,'#201124cc');grad.addColorStop(1,'#20112400');g.fillStyle=grad;g.fillRect(0,0,256,256);return tex},[])
 return <mesh position={[x,.019,z]} rotation={[-Math.PI/2,0,0]}><planeGeometry args={[w,d]}/><meshBasicMaterial map={map} transparent opacity={opacity} depthWrite={false}/></mesh>
}
export function Barrow({x,z,tilt=0,load=1,spin=0}:any){
 const shape=useMemo(()=>{let s=new T.Shape();s.moveTo(-.59,.77);s.lineTo(.59,.77);s.lineTo(.35,.46);s.lineTo(-.37,.46);s.closePath();return s},[])
 return <group position={[x,0,z]}>
 <Shade x={.08} z={0} w={1.73} d={.66}/>
 <group position={[.39,.238,0]} rotation={[0,0,spin]}>
 <mesh castShadow><torusGeometry args={[.184,.054,10,36]}/><meshStandardMaterial color="#272335"/></mesh>
 <mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.145,.145,.087,24]}/><meshStandardMaterial color="#b9c4cd"/></mesh>
 {[0,1,2,3].map(k=><Box key={k} p={[0,0,.049]} s={[.023,.29,.018]} r={[0,0,k*Math.PI/4]} c="#625762"/>)}
 <Rod a={[0,0,-.147]} b={[0,0,.148]} r={.061} color="#f5a937"/>
 </group>
 <group position={[.39,.238,0]} rotation={[0,0,-tilt]}>
 <group position={[-.39,-.238,0]}>
 {[-.19,.19].map(s=><group key={s}>
 <Rod a={[-1.04,.66,s]} b={[.39,.236,s*.55]} r={.038} color="#67352a"/>
 <Rod a={[-1.06,.67,s]} b={[-.83,.6,s]} r={.047}/>
 <Rod a={[-.34,.49,s]} b={[-.41,.04,s]} r={.03}/>
 <Rod a={[-.41,.04,s]} b={[-.05,.42,s]} r={.024}/>
 </group>)}
 <mesh position={[0,0,-.255]} castShadow><extrudeGeometry args={[shape,{depth:.51,bevelSegments:2,bevelSize:.018,bevelThickness:.018}]}/><meshStandardMaterial color="#cd3920"/></mesh>
 <lineSegments position={[0,0,.28]}><edgesGeometry args={[new T.ShapeGeometry(shape)]}/><lineBasicMaterial color={ink}/></lineSegments>
 <Box p={[0,.768,0]} s={[1.24,.056,.62]} c="#592830"/>
 <Box p={[0,.798,0]} s={[1.22,.028,.61]} c="#fa6d37"/>
 <Box p={[0,.666,.284]} s={[.94,.024,.01]} c="#fa8958"/>
 {[-.36,.36].map(s=><Rod key={s} a={[s,.552,.28]} b={[s,.552,.3]} r={.027} color="#f5cb9b"/>)}
 {load>.005&&<mesh position={[.2*(1-load),.8,0]} scale={[.56*load,.256*load,.294*load]} castShadow><sphereGeometry args={[1,18,9,0,Math.PI*2,0,Math.PI/2]}/><meshStandardMaterial color="#ffcd70" flatShading/></mesh>}
 </group></group></group>
}
export function Magnet({x,y,z}:any){
 return <group position={[x,y,z]} rotation={[0,0,-.18]}>
 <mesh castShadow><torusGeometry args={[.17,.058,12,28,Math.PI]}/><meshStandardMaterial color="#cc2c22"/></mesh>
 {[-.17,.17].map(u=><group key={u}><Rod a={[u,0,0]} b={[u,-.22,0]} r={.058} color="#e0321d"/><Rod a={[u,-.22,0]} b={[u,-.313,0]} r={.06} color="#d8dce3"/></group>)}
 </group>
}
export function Sand({f,fall}:any){
 const geo=useMemo(()=>new T.BufferGeometry(),[]);const count=450,arr=new Float32Array(count*3);
 for(let k=0;k<count;k++){
  const t=((k*61%457)/457+f*.049)%1;
  const x=(Math.sin(k*703.6)*.15),z=Math.cos(k*374.81)*.17;
  const y=fall?1.06-.94*t*t:1.27-.3*t*t;
  arr.set([fall?.36+t*.45+x*t:-.19+x+.057*Math.sin(f*.56-2*t),y,fall?.3+z*t:.31+z])
 }
 geo.setAttribute('position',new T.BufferAttribute(arr,3));
 return <points geometry={geo} frustumCulled={false}><pointsMaterial size={.016} color="#f6c977"/></points>
}
export function Sieve({f}:any){
 return <group position={[-.19+.057*Math.sin(f*.56),1.275,.31]}>
 <mesh rotation={[Math.PI/2,0,0]}><torusGeometry args={[.263,.033,8,36]}/><meshStandardMaterial color="#68381f"/></mesh>
 <mesh><cylinderGeometry args={[.256,.243,.085,32,1,true]}/><meshStandardMaterial color="#e5a352" side={T.DoubleSide}/></mesh>
 <mesh position={[0,.025,0]} scale={[.242,.063,.244]}><sphereGeometry args={[1,14,8]}/><meshStandardMaterial color="#efbd68" flatShading/></mesh>
 </group>
}
