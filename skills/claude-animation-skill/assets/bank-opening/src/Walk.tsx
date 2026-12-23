import React from 'react'
import * as T from 'three'
import {shoe} from './stride.mjs'
const ink='#201827'
function Bone({a,b}:any){
 const mid=a.clone().lerp(b,.5)
 const q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),b.clone().sub(a).normalize())
 return <mesh position={mid} quaternion={q}><capsuleGeometry args={[.0205,a.distanceTo(b),4,12]}/><meshBasicMaterial color={ink}/></mesh>
}
function Oval({p,r,c}:any){return <mesh position={p} scale={r}><sphereGeometry args={[1,20,12]}/><meshBasicMaterial color={c}/></mesh>}
export function Walk({f,x,z,lean,bob,shade}:any){
 return <>{[-1,1].map(s=>{
 const foot=shoe(f,s)
 const hip=new T.Vector3(x+.106*s+.65*Math.sin(lean),.872-bob*.002,z-.028)
 const ankle=new T.Vector3(foot.x,.071+foot.y,foot.z)
 const axis=hip.clone().sub(ankle)
 const pole=new T.Vector3(s*.19,0,1)
 pole.addScaledVector(axis,-axis.dot(pole)/axis.lengthSq()).normalize()
 const knee=hip.clone().lerp(ankle,.5).addScaledVector(pole,Math.sqrt(Math.max(.0002,.415**2-axis.lengthSq()*.25)))
 return <group key={s}>
 <Bone a={hip} b={knee}/><Bone a={knee} b={ankle}/>
 <mesh position={[foot.x,.005,foot.z+.03]} rotation={[-Math.PI/2,0,0]} scale={[.225+foot.y,.34+foot.y,1]}><planeGeometry/><meshBasicMaterial transparent depthWrite={false} map={shade} opacity={.98-6*foot.y}/></mesh>
 <group position={[foot.x,foot.y,foot.z]} rotation={[foot.pitch,.17+s*.24,0]}>
 <Oval p={[0,.017,.035]} r={[.071,.017,.117]} c={ink}/>
 <Oval p={[0,.036,.034]} r={[.068,.026,.115]} c={ink}/>
 <Oval p={[0,.041,.034]} r={[.059,.026,.105]} c="#74382a"/>
 <Oval p={[0,.062,-.008]} r={[.056,.049,.067]} c={ink}/>
 <Oval p={[0,.064,-.003]} r={[.049,.043,.064]} c="#653029"/>
 <Oval p={[-.019,.062,.082]} r={[.022,.004,.011]} c="#c57946"/>
 {[0,1,2].map(i=><mesh key={i} position={[0,.095-.013*i,.039+.012*i]} rotation={[0,0,.08]}><boxGeometry args={[.064,.006,.008]}/><meshBasicMaterial color="#ffcd72"/></mesh>)}
 </group></group>
 })}</>
}
