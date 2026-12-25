// The Watergate office building: long curved floors of pale concrete with toothed edges and dark glass between, eleven storeys.
import React,{useMemo} from 'react'
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {metal,project,random,once,stoneMat,cement} from './matter'
const {PI,sin,cos,floor,abs}=Math
export const FLOOR=3.0,STOREYS=11,RAD=46,ARC=1.36         // storey height, storeys, radius of the front, its angle
// The front bulges toward +z. lit = share of burning windows, six lights part of the sixth floor
export function Watergate({p=[0,0,0],lit=.10,six=0,beam=null,f=0}:any){
 const g=useMemo(()=>{const r=random(911),C:any[]=[],W:any[]=[],L:any[]=[],box=(list,s,a,y,R,c)=>{const b=new T.BoxGeometry(s[0],s[1],s[2]).toNonIndexed(),n=b.attributes.position.count,k=new Float32Array(n*3),q=new T.Color(c);for(let i=0;i<n;i++)q.toArray(k,i*3);b.setAttribute('color',new T.BufferAttribute(k,3));project(b,.35);b.applyMatrix4(new T.Matrix4().makeRotationY(a).setPosition(sin(a)*R,y,cos(a)*R));list.push(b)}
  const N=84,da=ARC/N,w=RAD*da
  for(let j=0;j<=STOREYS;j++){const y=1.6+j*FLOOR
   for(let i=0;i<N;i++){const a=-ARC/2+(i+.5)*da;
    box(C,[w*1.04,.95,1.9],a,y,RAD-.55,'#efe6d6');box(C,[w*.34,.80,.30],a,y+.02,RAD+.52,'#fbf4e6');box(C,[w*1.04,.16,.5],a,y+.52,RAD+.45,'#fffaf0')
    if(j<STOREYS){const on=j===5&&six?(i>30&&i<54):r()<lit*(j===5?.0:1);const u=r();(on?L:W).push(null);const t=on?L:W;t.pop();box(t,[w*.90,FLOOR-1.15,.10],a,y+FLOOR/2,RAD-1.05,on?['#ffe2a0','#fff0c8','#ffd68a'][floor(u*3)]:['#26365e','#1c2a4e','#30426e'][floor(u*3)]);box(C,[w*.10,FLOOR-1.0,.22],a+da/2,y+FLOOR/2,RAD-1.0,'#b8b0a8')}}
  }
  // open ground floor on columns, roof house
  for(let i=0;i<16;i++){const a=-ARC/2+(i+.5)*ARC/16;box(C,[.8,1.7,.9],a,.8,RAD-.7,'#d8cfc0')}for(let i=0;i<N;i++){const a=-ARC/2+(i+.5)*da;box(i%9===4?L:W,[w,1.4,.1],a,.75,RAD-2.6,i%9===4?'#ffdc98':'#2a3354')}
  for(let i=20;i<64;i++){const a=-ARC/2+(i+.5)*da;box(C,[w*.98,2.6,4],a,3.2+STOREYS*FLOOR,RAD-5,'#cfc6b8')}
  return [C,W,L].map(l=>l.length?mergeGeometries(l):null)},[lit,six])
 const m=useMemo(()=>[stoneMat(cement(),{n:.5,vertexColors:true,color:'#ffffff',envMapIntensity:.7}),new T.MeshPhysicalMaterial({vertexColors:true,roughness:.10,metalness:.1,clearcoat:1,envMapIntensity:1.5}),new T.MeshBasicMaterial({vertexColors:true,toneMapped:false,color:new T.Color(1.7,1.5,1.2)})],[])
 return <group position={[p[0],p[1],p[2]-RAD]}>{g.map((q,i)=>q&&<mesh key={i} geometry={q} material={m[i]} castShadow={i===0} receiveShadow={i===0}/>)}</group>}
