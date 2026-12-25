// Merged vertex-colour geometry builder, glow, steam and floating dust.
import React,{useMemo} from 'react'
import * as T from 'three'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {art} from './paint'
export const PI=Math.PI
export function kit(seed=91){
 const parts:T.BufferGeometry[]=[]
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 function add(geo,p,c,r=[0,0,0]){
  let g=geo.index?geo.toNonIndexed():geo
  g.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),new T.Vector3(1,1,1)))
  if(c!==null){const n=g.attributes.position.count,b=new Float32Array(n*3),col=new T.Color(c);for(let j=0;j<n;j++)col.toArray(b,3*j)
  g.setAttribute('color',new T.BufferAttribute(b,3))}g.deleteAttribute('uv');parts.push(g)
 }
 const box=(p,s,c,r=[0,0,0])=>add(new T.BoxGeometry(...s),p,c,r)
 const cyl=(p,a,b,h,c,r=[0,0,0],n=24)=>add(new T.CylinderGeometry(a,b,h,n),p,c,r)
 const ball=(p,a,c,s=[1,1,1])=>{const g=new T.SphereGeometry(a,18,12);g.scale(...s);add(g,p,c)}
 const ring=(p,a,b,c,r=[0,0,0])=>add(new T.TorusGeometry(a,b,10,32),p,c,r)
 return {box,cyl,ball,ring,rnd,add,done:()=>mergeGeometries(parts)}
}
export function Glow({p,w,h=w,c='#ffb14d',o=1}:any){
 const map=useMemo(()=>{const a=art(256,256);a.glow(128,128,128,c.length>7?c:c+'dd');return a.tex},[c])
 return <sprite position={p} scale={[w,h,1]}><spriteMaterial map={map} transparent opacity={o} depthWrite={false} blending={T.AdditiveBlending} toneMapped={false}/></sprite>
}
function puff(){const a=art(256,256,5);for(let i=0;i<16;i++){const t=i*2.4,r=8+i*4.2;a.glow(128+r*Math.cos(t),128+r*Math.sin(t)*.8,56,'#ffffff38')}return a.tex}
// Puffs loop on absolute frame. Each has its own drift, growth and fade.
export function Steam({p,f,n=9,rise=1.5,w=.8,life=70,o=.4,c='#fff3e2',spread=.3,drift=.25}:any){
 const map=useMemo(puff,[])
 return <>{Array.from({length:n},(_,i)=>{
  const t=((f+i*life/n)%life)/life,a=i*2.399
  return <sprite key={i} position={[p[0]+Math.cos(a)*spread*(.3+t)+drift*t*t,p[1]+rise*t,p[2]+Math.sin(a)*spread*.6]} scale={[w*(.35+t*1.05),w*(.35+t*.95),1]}><spriteMaterial map={map} color={c} transparent opacity={o*Math.sin(PI*Math.pow(t,.7))} rotation={a+t} depthWrite={false}/></sprite>})}</>
}
export function Motes({box:b,f,n=40,c='#ffd68a',s=.03,o=.8,rise=.004}:any){
 const map=useMemo(()=>{const a=art(64,64);a.glow(32,32,32,'#ffffffee');return a.tex},[])
 return <>{Array.from({length:n},(_,i)=>{
  const r=k=>{const v=Math.sin(i*127.1+k*311.7)*43758.5;return v-Math.floor(v)},h=((r(2)+f*rise*(.5+r(4)))%1+1)%1
  return <sprite key={i} position={[b[0]+b[3]*(r(1)-.5)+.05*Math.sin(f*.04+i),b[1]+b[4]*h,b[2]+b[5]*(r(3)-.5)]} scale={s*(.5+r(5))}><spriteMaterial map={map} color={c} transparent opacity={o*Math.sin(PI*h)*(.55+.45*Math.sin(f*.11+i*2))} depthWrite={false} blending={T.AdditiveBlending}/></sprite>})}</>
}
