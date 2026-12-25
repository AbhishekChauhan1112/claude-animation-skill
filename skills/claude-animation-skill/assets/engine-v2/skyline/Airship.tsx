// A silver airship: long ribbed hull, tail fins, cabin, engine pods with turning propellers.
import React,{useMemo} from 'react'
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {metal,Part,project,once,tools} from './matter'
import {loft} from './Crown'
const {PI,sin,cos,pow}=Math
const R=u=>9*pow(sin(PI*pow(u,.72)),.62)
export function Airship({p,f}:any){const g=useMemo(()=>once('airship',()=>{const n=24,rings=Array.from({length:49},(_,j)=>{const u=.004+.992*j/48,r=R(u);return Array.from({length:n},(_,i)=>{const a=2*PI*i/n;return [cos(a)*r,sin(a)*r,(.5-u)*96]})}),h=loft(rings,{smooth:false}),c=new Float32Array(h.attributes.position.count*3).fill(.86);h.setAttribute('color',new T.BufferAttribute(c,3));const k=tools();for(let j=1;j<16;j++){const u=j/16;k.add(new T.TorusGeometry(R(u)*1.004,.07,6,n),[0,0,(.5-u)*96],'#b8c0d0')}
  return project(mergeGeometries([h,k.done()]),.08)}),[])
 return <group position={[p[0]+p[4]*f,p[1],p[2]+(p[5]||0)*f]} rotation-y={p[3]}><mesh geometry={g} material={metal('paint')} castShadow receiveShadow/>
  <Part m="enamel" share="shipfins" make={k=>{for(let i=0;i<4;i++){const a=i*PI/2;k.soft([cos(a)*6.6,sin(a)*6.6,-39],[i%2?.5:9,i%2?9:.5,12],'#d3372e',.2);k.soft([cos(a)*7.4,sin(a)*7.4,-46],[i%2?.4:8,i%2?8:.4,3],'#fff0d4',.15)}k.soft([0,-9.4,22],[3.4,2.6,13],'#e9edf5',.8);for(let j=0;j<8;j++)for(const e of [-1,1])k.box([e*1.72,-9.3,17+j*1.45],[.06,1,.95],'#26304a');for(const e of [-1,1])for(const z of [6,-14]){k.soft([e*8.4,-6.2,z],[1.7,1.7,4.6],'#e9edf5',.7);k.cyl([e*7,-5,z],.14,.14,3.2,'#59617a',[0,0,e*.9])}}}/>
  {[-1,1].flatMap(e=>[6,-14].map(z=><mesh key={e+'/'+z} position={[e*8.4,-6.2,z-2.6]} rotation-z={f*1.9+z}><boxGeometry args={[5,.4,.1]}/><meshStandardMaterial color="#5a4030"/></mesh>))}</group>}
