import * as T from 'three'
import React,{useMemo} from 'react'

// Folded lunch sack, broad base, pinched mouth and a tuck along each gusset.
export function Kraft({paper}:any){
 const sides=useMemo(()=>{
 const levels=[
 [-.50,.202,.104,.004],[-.445,.203,.106,.017],[-.394,.211,.111,.038],
 [-.231,.206,.101,.048],[-.165,.194,.077,.049],[-.108,.203,.047,.076],[-.06,.186,.021,.086]]
 const pieces=[]
 for(const sign of [1,-1]){
 const edge=(j:number,k:number)=>{
 const [y,w,d,t]=levels[j]
 return [sign*(k===1?w-t:w),y,d*(1-k)]
 }
 for(const k of [0,1]){
 const points=[]
 for(let j=0;j<levels.length-1;j++){
 points.push(...edge(j,k),...edge(j+1,k),...edge(j,k+1),...edge(j+1,k+1),...edge(j,k+1),...edge(j+1,k))
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(points,3));g.computeVertexNormals()
 pieces.push(<mesh key={sign*3+k} geometry={g}><meshBasicMaterial color={k?'#b96123':'#813b19'} side={T.DoubleSide}/></mesh>)
 }
 }
 const geo=new T.PlaneGeometry(.4,.44,16,6)
 const pos=geo.attributes.position
 for(let j=0;j<7;j++){
 const [y,w,d]=levels[6-j]
 for(let i=0;i<=16;i++){
 const u=i/8-1,k=j*17+i
 pos.setXYZ(k,u*w,y,d+(1-u*u)*(.012+.005*Math.sin(i*1.8+j*.88)))
 geo.attributes.uv.setY(k,(y+.5)/.44)
 }}
 geo.computeVertexNormals()
 pieces.push(<mesh key="front" geometry={geo}><meshLambertMaterial map={paper} side={T.DoubleSide}/></mesh>)
 return pieces
 },[paper])
 return <>{sides}
 <mesh position={[0,-.056,0]} rotation={[0,0,.018]}><boxGeometry args={[.395,.068,.061]}/><meshLambertMaterial color="#eda851"/></mesh>
 <mesh position={[0,-.022,.002]} rotation={[0,0,.018]}><boxGeometry args={[.396,.012,.066]}/><meshBasicMaterial color="#ffd68b"/></mesh>
 <mesh position={[0,-.088,.032]} rotation={[0,0,.018]}><boxGeometry args={[.398,.005,.004]}/><meshBasicMaterial color="#6f351a"/></mesh>
 </>
}
