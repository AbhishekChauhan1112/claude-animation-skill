import React,{useMemo} from 'react'
import * as T from 'three'
import {tool} from './motion.mjs'
import {Shadow} from './Harbor'
const {PI,sin,cos}=Math
export function Auger({s,f}){
 const b=tool(s,f)
 const helix=useMemo(()=>{
 const points=Array.from({length:126},(_,j)=>new T.Vector3(.042*cos(j*.24),j*.0028,.042*sin(j*.24)))
 return new T.TubeGeometry(new T.CatmullRomCurve3(points),125,.013,6,false)},[])
 return <group position={[.4,0,.67]}>
 <Shadow p={[0,.01,0]} w={.81} d={.66}/>
 <mesh rotation-x={-PI/2} position-y={.011}><circleGeometry args={[.079*b.depth+.005,32]}/><meshBasicMaterial color="#251424"/></mesh>
 <group position-y={b.tip} rotation-y={b.angle}>
 <mesh position-y={.522}><cylinderGeometry args={[.033,.022,1.044,18]}/><meshStandardMaterial color="#91abc7" metalness={.31} roughness={.31}/></mesh>
 <mesh geometry={helix}><meshStandardMaterial color="#effbff" metalness={.2} roughness={.24}/></mesh>
 <mesh position-y={1.045} rotation-z={PI/2}><cylinderGeometry args={[.052,.052,.867,20]}/><meshStandardMaterial color="#c86e37"/></mesh>
 {[0,-.41,.41,-.167,.167].map(k=><mesh key={k} position={[k,1.045,0]} rotation-z={PI/2}><cylinderGeometry args={[.064,.064,k?.038:.092,16]}/><meshStandardMaterial color={k?'#ffbf49':'#404051'}/></mesh>)}
 </group>
 {Array.from({length:34},(_,j)=>{
 const a=j*2.4,r=.099+.25*(j%7)/7,u=Math.min(1,Math.max(0,b.depth*2-j/24))
 return u>0?<mesh key={j} scale={u} position={[r*u*cos(a),.025+.22*sin(PI*u),r*u*sin(a)]} rotation={[a,u*7,a]}><torusGeometry args={[.029,.008,4,9,4.9]}/><meshStandardMaterial color="#ffcd77"/></mesh>:null})}
 {b.water>0&&<>
 <mesh position-y={.02} scale={[b.water,.09,b.water]}><sphereGeometry args={[.267,30,10]}/><meshStandardMaterial color="#44caff"/></mesh>
 {Array.from({length:53},(_,j)=>{
 const u=(j*.618+f*.047)%1,a=j*4.2,r=u*(.28+.1*sin(a)),h=4*u*(1-u)*(.16+.24*cos(j*.47)**2)
 return <mesh key={j} position={[r*cos(a),.033+h*b.water,r*sin(a)]} scale={[.014,.026,.014]}><sphereGeometry args={[1,9,8]}/><meshBasicMaterial color={j%3?'#6adaff':'#edffff'}/></mesh>})}
 {[0,1,2].map(i=><mesh key={i} position-y={.055} rotation-x={PI/2}><torusGeometry args={[.05+.19*((i/3+f*.043)%1),.008,5,38]}/><meshBasicMaterial color="#dcffff"/></mesh>)}
 </>}
 </group>
}
