import React from 'react'
import {World} from './World'
import {Workshop} from './Workshop'
import {Shadow} from './Harbor'
import {Actor} from './Actor'
import {pose} from './motion.mjs'

export function Stage({scene,s,f}){
 const interior=s.set==='workshop'||s.set==='shed'
 return <>
 {interior?<><color attach="background" args={['#352436']}/>
  <group scale={[1,1.18,1]}><Workshop shed={s.set==='shed'}/></group>
  <hemisphereLight args={['#ffe9da','#7769a5',1.61]}/>
  <directionalLight position={[-3,6,3]} color="#ffe2a8" intensity={3.03}/>
 </>:<World pass={12} f={s.set==='road'?120:0}/>}
 {s.actors.map((id,i)=>{
  const p=pose(s,f,i)
  const dx=p.walk?(f-s.start)*p.speed:0
  const x=(i-(s.actors.length-1)/2)*1.81-(p.walk?(s.move[1]-s.start)*p.speed/2:0)
  return <group key={id} position={[x,0,0]}>
   <Shadow p={[dx,.013,0]} w={1.8} d={1.05}/>
   <Actor cast={scene.cast[id]} s={s} f={f} i={i}/>
  </group>
 })}
 </>
}
