// New York from the air, 1929: blocks, avenues, stepped towers, cornices, water tanks, traffic, steam and a river.
import React,{useMemo,useLayoutEffect,useRef} from 'react'
import * as T from 'three'
import {front,stoneMat,random,noise,metal,once,tools,project,Part,ripples} from './matter'
import {GROUND,CLEAR} from './rig.mjs'
import {Steam} from './kit'
const {PI,sin,cos,floor,abs,min,max,hypot}=Math
const cl=(x,a=0,b=1)=>min(b,max(a,x)),st=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)}
export const FRONTS:any={stone:{wall:'#e0cda9',trim:'#f3e6cb',seed:3},brick:{wall:'#b4553a',trim:'#e8d2ac',seed:5},buff:{wall:'#cf9d68',trim:'#f0dcb8',seed:7},grey:{wall:'#a99c98',trim:'#6e5a50',upright:1,seed:9},white:{wall:'#efe9df',trim:'#5a5660',upright:1,seed:11}}
export const wallMat=(k,lit=0)=>once('wm'+k+lit,()=>{const f=front(k,{...FRONTS[k],lit}),m=stoneMat(f,{vertexColors:false,n:1.1,envMapIntensity:.9});m.vertexColors=true;if(lit){m.emissiveMap=f.map;m.emissive=new T.Color('#ffb35a');m.emissiveIntensity=.0;m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','vec3 em=texture2D(map,vMapUv).rgb;totalEmissiveRadiance+=em*vec3(1.6,1.1,.55)*smoothstep(.45,.75,em.r-em.b*.8);')}}return m})
// Collects upright walls with window-sized texture steps, and flat parts in plain colour
export function builder(){const W:any={},R:any={P:[],N:[],C:[],U:[]},c=new T.Color(),quad=(B,a,b,d,e,n,col,shade,uv)=>{const v=[a,b,d,a,d,e],t=uv?[uv[0],uv[1],uv[2],uv[0],uv[2],uv[3]]:null;v.forEach((p,i)=>{B.P.push(...p);B.N.push(...n);c.set(col).multiplyScalar(shade(p[1]));B.C.push(c.r,c.g,c.b);B.U.push(...(t?t[i]:[p[0]*.09+p[1]*.02,p[2]*.09+p[1]*.09]))})}
 const dusk=y=>.34+.70*st(GROUND-5,GROUND+115,y)
 const slab=(x0,x1,y0,y1,z0,z1,col,sh=dusk)=>{quad(R,[x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],col,sh,null);quad(R,[x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],col,sh,null);quad(R,[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],col,sh,null);quad(R,[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],col,sh,null);quad(R,[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0],[0,1,0],col,sh,null)}
 const tower=(kind,x0,x1,y0,y1,z0,z1,col,o=0,sx=19,sy=25,sh=dusk)=>{const B=W[kind]||(W[kind]={P:[],N:[],C:[],U:[]}),t=(a,y)=>[a/sx+o*.125,y/sy+o*.375]
  // whole windows only: stretch each front to a whole number of bays
  const f=(L)=>max(1,Math.round(L/sx*8))/8*sx/L,fx=f(x1-x0),fz=f(z1-z0),Y0=0,H=max(1,Math.round((y1-y0)/sy*8))/8*sy
  const face=(a,b,d,e,n,L,k)=>quad(B,a,b,d,e,n,col,sh,[t(0,Y0),t(L*k,Y0),t(L*k,Y0+H),t(0,Y0+H)])
  face([x0,y0,z1],[x1,y0,z1],[x1,y1,z1],[x0,y1,z1],[0,0,1],x1-x0,fx);face([x1,y0,z0],[x0,y0,z0],[x0,y1,z0],[x1,y1,z0],[0,0,-1],x1-x0,fx);face([x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1],[1,0,0],z1-z0,fz);face([x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0],[-1,0,0],z1-z0,fz)}
 const geo=B=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(B.P,3));g.setAttribute('normal',new T.Float32BufferAttribute(B.N,3));g.setAttribute('color',new T.Float32BufferAttribute(B.C,3));g.setAttribute('uv',new T.Float32BufferAttribute(B.U,2));return g}
 return {tower,slab,done:()=>({walls:Object.entries(W).map(([k,b])=>[k,geo(b)]),flat:geo(R)})}}
export const flatMat=()=>once('flatm',()=>new T.MeshStandardMaterial({vertexColors:true,roughness:.92,envMapIntensity:.7}))
const TANK=()=>once('tankg',()=>{const k=tools();for(const [x,z] of [[-.75,-.75],[.75,-.75],[-.75,.75],[.75,.75]]){k.cyl([x,1.0,z],.08,.08,2.0,'#3a3038',[0,0,0],8)}k.box([0,1.98,0],[2.1,.12,2.1],'#4a3a34');k.cyl([0,3.2,0],1.12,1.2,2.4,'#9a6238',[0,0,0],20);for(const y of [2.4,3.1,3.8])k.ring([0,y,0],1.18,.035,'#3a3038',[PI/2,0,0]);k.cyl([0,4.75,0],.05,1.36,.95,'#6b4a3a',[0,0,0],20);return k.done()})
const CAR=()=>once('carg',()=>{const k=tools();k.soft([0,.42,0],[1.15,.52,3.0],'#ffffff',.16);k.soft([0,.92,-.25],[1.05,.62,1.5],'#ffffff',.14);k.soft([0,1.25,-.25],[1.1,.08,1.6],'#2a2230',.04);return k.done()})
// Traffic drives along its street and starts again at the far end
function Traffic({g,list,mat,f}:any){const ref=useRef<any>(null);useLayoutEffect(()=>{const c=new T.Color();list.forEach(([p,a,s,col],i)=>{c.set(col);ref.current.setColorAt(i,c)});ref.current.instanceColor.needsUpdate=true},[list])
 useLayoutEffect(()=>{const m=new T.Matrix4(),q=new T.Quaternion();list.forEach(([p,a,s,,v],i)=>{const d=((((v*f)%900)+900)%900),w=x=>((x+450)%900+900)%900-450,x=p[0]+0,z=p[2]+0,dx=Math.round(sin(a)),dz=Math.round(cos(a));q.setFromEuler(new T.Euler(0,a,0));m.compose(new T.Vector3(dx?w(x+dx*d):x,p[1],dz?w(z+dz*d):z),q,new T.Vector3(s,s,s));ref.current.setMatrixAt(i,m)});ref.current.instanceMatrix.needsUpdate=true},[list,f]);return <instancedMesh ref={ref} frustumCulled={false} args={[g,mat,list.length]} castShadow receiveShadow/>}
function Many({g,list,mat}:any){const ref=useRef<any>(null);useLayoutEffect(()=>{const m=new T.Matrix4(),q=new T.Quaternion(),c=new T.Color();list.forEach(([p,a,s,col],i)=>{q.setFromEuler(new T.Euler(0,a,0));m.compose(new T.Vector3(...(p as [number,number,number])),q,new T.Vector3(s,s,s));ref.current.setMatrixAt(i,m);c.set(col);ref.current.setColorAt(i,c)});ref.current.instanceMatrix.needsUpdate=true;ref.current.instanceColor.needsUpdate=true;ref.current.computeBoundingSphere()},[list]);return <instancedMesh ref={ref} args={[g,mat,max(1,list.length)]} castShadow receiveShadow/>}
const AX=62,AG=17,SZ=42,SG=11 // block and street sizes
export function layout(clear){const r=random(4242),B=builder(),tanks:any[]=[],steams:any[]=[],cars:any[]=[]
 const tints=['#ffffff','#f3e4d6','#e6dcd6','#ffeeda','#dccfc8']
 for(let i=-8;i<=8;i++)for(let j=-13;j<=11;j++){const X=i*(AX+AG)+AG/2+22,Z=j*(SZ+SG)+SG/2+14,R=hypot(X+AX/2,Z+SZ/2);if(R>640||X>390)continue
  B.slab(X-2,X+AX+2,GROUND,GROUND+.3,Z-2,Z+SZ+2,'#9a8f8c')
  let x=X;while(x<X+AX-6){const w=min(X+AX-x,13+r()*17),two=r()<.62;for(const [z0,z1] of two?[[Z,Z+SZ/2-.6],[Z+SZ/2+.6,Z+SZ]]:[[Z,Z+SZ]]){
   const x0=x+.25,x1=x+w-.25,cx=(x0+x1)/2,cz=(z0+z1)/2;if(clear.some(([a,b,q])=>abs(cx-a)<q+w/2&&abs(cz-b)<q+(z1-z0)/2)){r();continue}
   const mid=noise(cx*.008+20,cz*.008+20,64,5),hot=st(.40,.85,mid),near=clear.some(([a,b,q])=>hypot(cx-a,cz-b)<q+75),kind=['stone','brick','buff','brick','grey','stone'][floor(r()*6)],col=tints[floor(r()*5)],o=floor(r()*8)
   let h=26+r()*40+hot*r()*110;const giant=!near&&R>85&&R<470&&w>17&&r()<.13;if(giant)h=150+r()*52;else if(near)h=min(h,95);const y0=GROUND+.3;let a=x0,b=x1,c=z0,d=z1,y=y0;const steps=h>75?2+floor(r()*2):h>48&&r()<.5?1:0
   for(let s=0;s<=steps;s++){const top=s===steps?y0+h:y0+h*(.45+.5*s/(steps+.2));B.tower(kind,a,b,y,top,c,d,col,o);const lip=FRONTS[kind].trim;B.slab(a-.35,b+.35,top-1.1,top+.35,c-.35,d+.35,lip);B.slab(a+.35,b-.35,top+.30,top+.42,c+.35,d-.35,['#5a4e52','#6e5c54','#4b4450'][floor(r()*3)]);y=top;if(s<steps){const e=min((b-a)*.16,(d-c)*.16,3.4);a+=e;b-=e;c+=e;d-=e}}
   const W=b-a,D=d-c;if(giant){const m=min(W,D),q=floor(r()*3),C=['#5fae93','#c98a4b','#dcd2c2'][q];for(let e=0;e<7;e++){const t=(1-Math.pow(e/7,1.25))*.5;B.slab(cx-W*t,cx+W*t,y+e*m*.17,y+(e+1)*m*.17,cz-D*t,cz+D*t,C)}B.slab(cx-.25,cx+.25,y,y+m*1.9,cz-.25,cz+.25,'#d8dde8')}else if(W>5&&D>5){B.tower('brick',a+W*.25,a+W*.25+4,y,y+3.2,c+D*.3,c+D*.3+3.6,col,o);B.slab(a+W*.25-.2,a+W*.25+4.2,y+3.2,y+3.5,c+D*.3-.2,c+D*.3+3.8,'#6a5a58');if(r()<.7)tanks.push([[a+W*(.6+.2*r()),y+.4,c+D*(.35+.4*r())],r()*3,1+.5*r(),['#ffffff','#e8d6c6','#d9c0ae'][floor(r()*3)]]);if(r()<.10&&R<330)steams.push([a+W*.4,y+1,c+D*.75])}
  }x+=w}}
 for(let k=0;k<1700;k++){const av=r()<.6,i=floor(r()*13)-6,j=floor(r()*20)-10,s=r()<.5?-1:1,t=(r()-.5)*900;const col=r()<.32?'#ffb81c':['#2a2430','#5a2a2a','#2c3f5a','#8a8078','#3a4a3a'][floor(r()*5)];cars.push([av?[i*(AX+AG)+22+s*3.2-.0,GROUND+.05,t]:[t,GROUND+.05,j*(SZ+SG)+14+s*2],av?(s>0?0:PI):s*PI/2,1.35,col,.24+.16*r()])}
 return {...B.done(),tanks,steams,cars}}
export function City({f=0,time='day',clear=CLEAR,at=[0,0,0]}:any){const lit=time==='night'?.42:0,g=useMemo(()=>layout(clear),[]),rip=useMemo(()=>{const m=new T.MeshPhysicalMaterial({color:time==='night'?'#101c44':'#3f7fae',roughness:.22,metalness:.0,normalMap:ripples().normalMap,envMapIntensity:1.1});m.normalMap!.repeat.set(1,1);m.normalScale=new T.Vector2(.5,.5);return m},[time])
 const water=useMemo(()=>{const q=new T.PlaneGeometry(700,1700);const u=q.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*26,u.getY(i)*64);return q},[])
 return <group position={at}>
  {g.walls.map(([k,b]:any)=><mesh key={k} geometry={b} material={wallMat(k,lit)} castShadow receiveShadow/>)}
  <mesh geometry={g.flat} material={flatMat()} castShadow receiveShadow/>
  <mesh rotation-x={-PI/2} position={[0,GROUND,0]}><planeGeometry args={[840,1700]}/><meshStandardMaterial color="#4d4753" roughness={.9}/></mesh>
  <mesh rotation-x={-PI/2} position={[760,GROUND+.2,0]} geometry={water} material={rip}/><mesh rotation-x={-PI/2} position={[-900,GROUND+.2,0]} geometry={water} material={rip}/>
  <Many g={TANK()} list={g.tanks} mat={flatMat()}/><Part m="paint" share="lines" cast={false} make={k=>{for(let i=-7;i<=6;i++)for(let j=-60;j<60;j++)k.box([i*(AX+AG)+22,GROUND+.06,j*7.5],[.28,.03,3.6],'#ffd25a')}}/><Traffic g={CAR()} list={g.cars} mat={metal('enamel')} f={f}/>
  {g.steams.slice(0,26).map((p,i)=><Steam key={i} p={p} f={f+i*13} n={7} rise={13} w={6} life={150} o={.42} c={time==='night'?'#8a96cc':'#fffaf2'} spread={.6} drift={7}/>)}
 </group>}
