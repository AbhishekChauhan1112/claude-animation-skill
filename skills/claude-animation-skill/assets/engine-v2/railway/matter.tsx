// Real surfaces: height fields turned into colour, relief and gloss maps, reflective metals, loose stones, swept rails.
import React,{useMemo,useLayoutEffect,useRef} from 'react'
import * as T from 'three'
import {useThree} from '@react-three/fiber'
import {mergeGeometries,mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {kit} from './kit'
import {RAIL} from './rig.mjs'
const {PI,sin,cos,floor,abs,min,max,hypot,atan2,sqrt}=Math
const cl=(x,a=0,b=1)=>min(b,max(a,x)),st=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t
export const random=(seed)=>()=>((seed=seed*16807%2147483647)/2147483647)
// Tiling value noise. Every octave repeats at the texture edge.
const TAB=(()=>{const r=random(77),a=new Float32Array(65536);for(let i=0;i<65536;i++)a[i]=r();return a})()
const h2=(x,y,s)=>TAB[(x*157+y*4217+s*911)&65535]
export function noise(x,y,p,s){const i=floor(x),j=floor(y),u=x-i,v=y-j,U=u*u*(3-2*u),V=v*v*(3-2*v),a=((i%p)+p)%p,b=(a+1)%p,c=((j%p)+p)%p,d=(c+1)%p;return mix(mix(h2(a,c,s),h2(b,c,s),U),mix(h2(a,d,s),h2(b,d,s),U),V)}
const fbm=(u,v,p,n,s)=>{let t=0,a=.5;for(let k=0;k<n;k++){t+=a*noise(u*p,v*p,p,s+k);p*=2;a*=.5}return t/(1-a*2+1e-9)*(1-Math.pow(.5,n))/(1-Math.pow(.5,n))}
const rgb=c=>{const q=parseInt(c.slice(1),16);return [q>>16,q>>8&255,q&255]}
// fn(u,v) fills o = [height, r, g, b, roughness]
function field(N,fn,depth){
 const H=new Float32Array(N*N),C=new Uint8ClampedArray(N*N*4),R=new Uint8ClampedArray(N*N*4),Q=new Uint8ClampedArray(N*N*4),o=[0,0,0,0,0]
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){fn(x/N,y/N,o);const i=y*N+x,k=i*4;H[i]=o[0];C[k]=o[1];C[k+1]=o[2];C[k+2]=o[3];C[k+3]=255;R[k]=255;R[k+1]=o[4]*255;R[k+2]=255;R[k+3]=255}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=(y*N+x)*4,dx=(H[y*N+(x+1)%N]-H[y*N+(x+N-1)%N])*depth,dy=(H[((y+1)%N)*N+x]-H[((y+N-1)%N)*N+x])*depth,l=1/sqrt(dx*dx+dy*dy+1);Q[k]=(-dx*l*.5+.5)*255;Q[k+1]=(dy*l*.5+.5)*255;Q[k+2]=(l*.5+.5)*255;Q[k+3]=255}
 const tex=(d,srgb)=>{const c=document.createElement('canvas');c.width=c.height=N;c.getContext('2d')!.putImageData(new ImageData(d as any,N,N),0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t}
 // height at texture coordinates, for true relief in the mesh
 const at=(u,v)=>{const x=((u%1)+1)%1*N,y=(1-((v%1)+1)%1)*N,i=floor(x)%N,j=floor(y)%N;return H[j*N+i]}
 return {map:tex(C,true),normalMap:tex(Q,false),roughnessMap:tex(R,false),at}
}
const cache:any={},once=(k,f)=>cache[k]||(cache[k]=f())
// Coursed masonry. Rough-hewn faces, worn edges, deep joints. wet adds glossy damp patches.
export function masonry(key,{rows=6,wide=2.1,cols,joint,wet=0,rough=.9,seed=5,N=1024,bevel=.10,chip=1}:any){return once('m'+key,()=>{
 const r=random(seed*7919),lay=Array.from({length:rows},()=>{const n=max(2,Math.round(rows/wide)),w=Array.from({length:n},()=>1+(r()-.5)*.62*chip),s=w.reduce((a,b)=>a+b),o=r();let t=0;return {o,cut:w.map(x=>(t+=x/s)),c:w.map(()=>[cols[floor(r()*cols.length)],r(),r()])}}),PAL=cols.map(rgb),J=rgb(joint)
 lay.forEach(l=>l.c.forEach((c:any)=>{c[0]=PAL[cols.indexOf(c[0])]}))
 return field(N,(u,v,o)=>{
  const wob=(fbm(u,v,14,3,3)-.5)*.10*chip,wob2=(fbm(u,v,14,3,9)-.5)*.10*chip,y=v*rows+wob,j=((floor(y)%rows)+rows)%rows,l=lay[j],fy=y-floor(y);let x=u+l.o+wob2/rows;x-=floor(x);let i=0;while(i<l.cut.length-1&&x>l.cut[i])i++
  const a=i?l.cut[i-1]:0,b=l.cut[i],dx=min(x-a,b-x)*rows,dy=min(fy,1-fy),d=min(dx,dy)-.035,q=l.c[i],e=st(0,bevel,d),corner=st(0,bevel*2.4,sqrt(max(0,dx-.03)*max(0,dy-.03)))
  const big=fbm(u+q[1],v+q[2],5,4,21),fine=fbm(u,v,40,4,31),grit=noise(u*N/3,v*N/3,floor(N/3),41),crack=st(.018,0,abs(fbm(u+q[2],v,6,4,51)-.5))*(q[1]>.62?1:0)*chip
  const f=e*mix(.75,1,corner),hgt=f*(.62+q[1]*.16+big*.42*chip+fine*.16*chip)-crack*.16*f+(1-f)*fine*.10
  const shade=(.62+.42*big+.26*(fine-.5)+.10*(grit-.5)+.14*(q[2]-.5))*mix(.62,1,corner)*(1-crack*.45),worn=st(.15,.6,e)*(1-st(.6,1,e))*.26*(.4+fine),damp=wet*st(.50,.68,fbm(u,v,4,3,71))
  for(let k=0;k<3;k++){const c=q[0][k]*shade*1.12+worn*150;o[1+k]=mix(J[k]*(.55+.6*fine),c,f)*(1-.30*damp)}
  o[0]=hgt;o[4]=cl(mix(.98,rough-.10*big+.10*(fine-.5),f)-damp*.52,.16,1)
 },N/1024*13)})}
// Continuous rock face for cut stones
export const rock=(key,c,wet=0)=>once('r'+key,()=>{const C=rgb(c);return field(512,(u,v,o)=>{const a=fbm(u,v,4,5,11),b=fbm(u,v,24,4,15),g=noise(u*180,v*180,180,17),pit=st(.27,.16,b)*.6,s=.66+.46*a+.24*(b-.5)+.10*(g-.5)-.25*pit;o[0]=a*.55+b*.40-pit*.25+g*.05;for(let k=0;k<3;k++)o[1+k]=C[k]*s;o[4]=cl(.86-.2*a-wet*st(.5,.7,a)*.45,.2,1)},9)})
export const ripples=()=>once('ripples',()=>field(512,(u,v,o)=>{o[0]=fbm(u,v,5,2,61)*1.2+fbm(u,v,13,2,67)*.35;o[1]=o[2]=o[3]=255;o[4]=.1},9))
export const timber=()=>once('wood',()=>{const A=rgb('#7a5038'),B=rgb('#33201c');return field(512,(u,v,o)=>{const w=fbm(u,v,3,3,5)*.5,g=noise((v+w*.10)*70,u*3,70,7),h=noise((v+w*.10)*170,u*5,170,9),k=fbm(u,v,6,4,13),crack=st(.80,.90,noise((v+w*.05)*22,u*2,22,19));o[0]=g*.5+h*.3-crack*.9;const s=cl(g*.55+h*.35+k*.35-.18-crack*.6);for(let q=0;q<3;q++)o[1+q]=mix(B[q],A[q],s);o[4]=cl(.80-.15*g,.3,1)},5)})
const brushed=()=>once('brushed',()=>field(512,(u,v,o)=>{const a=fbm(u,v,6,4,3),b=noise(u*8,v*240,240,5),c=fbm(u,v,40,3,8);o[0]=c*.12+b*.03;o[1]=o[2]=o[3]=232+20*a;o[4]=cl(.62+.55*(a-.4)+.25*(b-.5)+.2*(c-.5),.2,1)},1.6))
const rusty=()=>once('rusty',()=>field(512,(u,v,o)=>{const a=fbm(u,v,7,5,3),c=fbm(u,v,38,4,8),k=st(.42,.62,a);o[0]=a*.3+c*.5*k;const s=.72+.5*c;o[1]=mix(120,176,k)*s;o[2]=mix(112,98,k)*s;o[3]=mix(124,74,k)*s;o[4]=mix(.42,.95,k)},5))
// ---- light seen in every polished surface
function radiance(kind){const N=256,M=128,d=new Float32Array(N*M*4),spot=(x,y,z,a,b,c,w,p)=>({n:[x,y,z].map(q=>q/hypot(x,y,z)),c:[a,b,c],w,p})
 const day=kind==='day',L=day?[spot(-3.6,5.6,5,90,80,62,.9975,1),spot(-4,1.6,3,2.6,2.7,3.0,.80,1),spot(4,2.2,2,1.6,1.8,2.2,.86,1)]:[spot(-1.3,.35,-6,4.5,4.2,3.5,.988,1),spot(-2,.25,3,5,2.7,1.0,.95,1),spot(1.2,2.6,4,3.2,3.6,5.0,.90,1),spot(.9,1.5,-3,.55,.85,1.5,.965,1),spot(5,1.5,1.4,.9,1.1,2.4,.86,1),spot(-5,3,1,1.2,1.4,3.0,.88,1)]
 for(let y=0;y<M;y++)for(let x=0;x<N;x++){const el=((y+.5)/M-.5)*PI,ph=(x+.5)/N*2*PI-PI,D=[cos(ph)*cos(el),sin(el),sin(ph)*cos(el)],u=D[1],i=(y*N+x)*4
  let c=day?(u>0?[mix(1.15,.22,Math.pow(u,.5)),mix(1.10,.50,Math.pow(u,.5)),mix(1.0,1.15,Math.pow(u,.6))]:[.36+.2*u,.27+.15*u,.20+.1*u]):(u>0?[.15,.15,.34]:[.20,.13,.15])
  for(const s of L){const q=s.n[0]*D[0]+s.n[1]*D[1]+s.n[2]*D[2],w=st(s.w-.03*(1-s.w)*8-.002,s.w+.001,q);if(w>0)c=c.map((v,k)=>v+s.c[k]*w)}
  d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=1}
 const t=new T.DataTexture(d,N,M,T.RGBAFormat,T.FloatType);t.mapping=T.EquirectangularReflectionMapping;t.flipY=false;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t}
export function Air({kind='tunnel',power=1,fog=null}:any){const gl=useThree(o=>o.gl),scene=useThree(o=>o.scene)
 const env=useMemo(()=>{const p=new T.PMREMGenerator(gl),t=radiance(kind);const r=p.fromEquirectangular(t).texture;t.dispose();return r},[gl,kind])
 scene.environment=env;scene.environmentIntensity=power;scene.fog=fog?new T.Fog(fog[0],fog[1],fog[2]):null;return null}
// ---- material library. Vertex colour tints every one of them.
const LIB:any={
 enamel:{metalness:.25,roughness:.34,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.15},
 brass:{metalness:1,roughness:.30,rm:1,envMapIntensity:1.5},chrome:{metalness:1,roughness:.13,envMapIntensity:1.5},
 iron:{metalness:.75,roughness:.50,rm:1,nm:.35,clearcoat:.6,clearcoatRoughness:.22,envMapIntensity:1.4},steel:{metalness:1,roughness:.36,rm:1,envMapIntensity:1.6},rubber:{metalness:0,roughness:.55},wood:{metalness:0,roughness:1,wood:1}}
export const TONE={brass:'#ffc247',copper:'#ff8a55',chrome:'#e6ebf5',iron:'#2a2d38',steel:'#c3cad8',blue:'#0f3fb4',red:'#d8231c',cream:'#ffe9bf'}
export function metal(kind){return once('mat'+kind,()=>{const {rm,nm,wood,...o}=LIB[kind],m=new T.MeshPhysicalMaterial({vertexColors:true,...o});if(rm)m.roughnessMap=brushed().roughnessMap;if(nm){m.normalMap=brushed().normalMap;m.normalScale=new T.Vector2(nm,nm)}if(wood){const w=timber();m.map=w.map;m.normalMap=w.normalMap;m.roughnessMap=w.roughnessMap}return m})}
export function stoneMat(f,o:any={}){const {n=1.2,...rest}=o,m=new T.MeshStandardMaterial({map:f.map,normalMap:f.normalMap,roughnessMap:f.roughnessMap,normalScale:new T.Vector2(n,n),metalness:0,roughness:1,...rest});if(rest.vertexColors)m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(1.,roughnessFactor,smoothstep(.10,.75,vColor.r));')};return m}
// Box-projected texture coordinates, so merged parts carry grain at one scale
export function project(g,k=1){const p=g.attributes.position,n=g.attributes.normal,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i+=3){let a=0,b=0,c=0;for(let q=0;q<3;q++){a+=abs(n.getX(i+q));b+=abs(n.getY(i+q));c+=abs(n.getZ(i+q))}for(let q=0;q<3;q++){const j=i+q;if(a>=b&&a>=c){u[2*j]=p.getZ(j)*k;u[2*j+1]=p.getY(j)*k}else if(b>=c){u[2*j]=p.getX(j)*k;u[2*j+1]=p.getZ(j)*k}else{u[2*j]=p.getX(j)*k;u[2*j+1]=p.getY(j)*k}}}g.setAttribute('uv',new T.BufferAttribute(u,2));return g}
const tools=()=>{const k:any=kit(33);k.soft=(p,s,c,r=.02,q=[0,0,0])=>k.add(new RoundedBoxGeometry(s[0],s[1],s[2],3,min(r,min(...s)*.48)),p,c,q);k.turn=(pts,p,c,q=[0,0,0],n=48)=>k.add(new T.LatheGeometry((pts[pts.length-1][1]<pts[0][1]?[...pts].reverse():pts).map(a=>new T.Vector2(a[0],a[1])),n),p,c,q);k.hoop=(p,a,b,c,q=[0,0,0])=>k.add(new T.TorusGeometry(a,b,14,120),p,c,q);k.tube=(pts,r,c,n=40)=>k.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),n,r,10),[0,0,0],c);return k}
// share: a name lets repeated vehicles use one geometry
export function Part({m='brass',make,scale=1,cast=true,share=''}:any){const g=useMemo(()=>{const f=()=>{const k=tools();make(k);return project(k.done(),scale)};return share?once('g'+share,f):f()},[]);return <mesh geometry={g} material={metal(m)} castShadow={cast} receiveShadow/>}
// Hand-cut stones: rounded, knocked about, each with its own piece of rock texture. list: [pos, size, rot, colour]
export function Blocks({list,mat,wear=.018,r=.035}:any){const g=useMemo(()=>{const rnd=random(4711),col=new T.Color(),out=list.map(([p,s,q=[0,0,0],c='#ffffff'],n)=>{
  let b:any=new RoundedBoxGeometry(s[0],s[1],s[2],5,min(r,min(...s)*.4));b=b.index?b.toNonIndexed():b;const P=b.attributes.position,o=[rnd()*9,rnd()*9,rnd()*9]
  for(let i=0;i<P.count;i++){const x=P.getX(i),y=P.getY(i),z=P.getZ(i),w=k=>noise((x+o[0]+k)*7+z*5,(y+o[1]+k)*7-z*4,64,n+k)-.5;P.setXYZ(i,x+w(1)*wear*2,y+w(2)*wear*2,z+w(3)*wear*2)}
  b.computeVertexNormals();project(b,.9);const U=b.attributes.uv;for(let i=0;i<U.count;i++)U.setXY(i,U.getX(i)+o[0],U.getY(i)+o[1])
  const e=min(s[0],s[1])*.5,a=new Float32Array(P.count*3);col.set(c).multiplyScalar(.86+.28*rnd());for(let i=0;i<P.count;i++)col.toArray(a,i*3);b.setAttribute('color',new T.BufferAttribute(a,3))
  // keep the rounded-box normals smooth across the bevel
  let m=mergeVertices(b.clone().deleteAttribute('normal'),1e-4);m.computeVertexNormals();m=m.toNonIndexed();return m.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...p as [number,number,number]),new T.Quaternion().setFromEuler(new T.Euler(...q as [number,number,number])),new T.Vector3(1,1,1)))});return mergeGeometries(out)},[]);return <mesh geometry={g} material={mat} castShadow receiveShadow/>}
// A wall with real relief. x runs a..b, holes are arches [centre, half width, spring].
export function relief(a,b,H,f,rep,depth,arch,step=.022){const nx=Math.round((b-a)/step),ny=Math.round(H/step),P=new Float32Array((nx+1)*(ny+1)*3),U=new Float32Array((nx+1)*(ny+1)*2),ix:number[]=[],inside=(x,y)=>arch&&abs(x-arch[0])<arch[1]&&(y<arch[2]||hypot(x-arch[0],y-arch[2])<arch[1])
 for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){const k=j*(nx+1)+i,x=a+(b-a)*i/nx,y=H*j/ny;U[2*k]=x*rep;U[2*k+1]=y*rep;P[3*k]=x;P[3*k+1]=y;P[3*k+2]=(f.at(x*rep,y*rep)-.8)*depth;if(i<nx&&j<ny&&!inside(x+step*.5,y+step*.5))ix.push(k,k+1,k+nx+1,k+1,k+nx+2,k+nx+1)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(P,3));g.setAttribute('uv',new T.BufferAttribute(U,2));g.setIndex(ix);g.computeVertexNormals();return g}
// Rounded roof with relief. Soot darkens it by soot(z).
export function vaultRelief(cx,R,spr,z0,z1,f,rep,depth,soot=(z)=>0,step=.045){const A=PI*R,L=2*spr+A,m=Math.round(L/step),n=Math.round(abs(z1-z0)/step),P:number[]=[],U:number[]=[],C:number[]=[],ix:number[]=[]
 for(let j=0;j<=n;j++){const z=z0+(z1-z0)*j/n;for(let i=0;i<=m;i++){const s=L*i/m;let x,y,nx,ny;if(s<spr){x=-R;y=s;nx=1;ny=0}else if(s>spr+A){x=R;y=L-s;nx=-1;ny=0}else{const a=PI-(s-spr)/R;x=R*cos(a);y=spr+R*sin(a);nx=-cos(a);ny=-sin(a)}
   const u=z*rep,v=s*rep,h=(f.at(u,v)-.8)*depth;P.push(cx+x+nx*h,y+ny*h,z);U.push(u,v);const up=cl((y-spr*.75)/(R*.75)),k=cl(soot(z)*(up*1.3-.16*noise(z*2+9,s*2,64,3)));C.push(mix(1,.045,k),mix(1,.038,k),mix(1,.055,k))}}
 for(let j=0;j<n;j++)for(let i=0;i<m;i++){const a=j*(m+1)+i;ix.push(a,a+m+1,a+1,a+1,a+m+1,a+m+2)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.setAttribute('color',new T.Float32BufferAttribute(C,3));g.setIndex(ix);g.computeVertexNormals();return g}
// ---- railway. Real rail section: foot, web and head, swept along the line.
const HALF=[[.068,0],[.068,.012],[.020,.028],[.012,.040],[.012,.098],[.034,.112],[.036,.140],[.030,.150]]
const SECT=[...HALF,...[...HALF].reverse().map(([x,y])=>[-x,y])]
function sweep(fn,t0,t1,n,off,sect,closed){const P:number[]=[],C:number[]=[],U:number[]=[];const q=Array.from({length:n+1},(_,i)=>{const o=fn(t0+(t1-t0)*i/n),nx=-o.dz,nz=o.dx;return sect.map(([x,y])=>[o.x+nx*(off+x),y,o.z+nz*(off+x)])});let run=0
 for(let i=0;i<n;i++){const l=hypot(q[i+1][0][0]-q[i][0][0],q[i+1][0][2]-q[i][0][2]);for(let k=0;k<sect.length-(closed?0:1);k++){const a=q[i][k],b=q[i][(k+1)%sect.length],c=q[i+1][k],d=q[i+1][(k+1)%sect.length];P.push(...a,...c,...b,...b,...c,...d);const u0=run*1.2,u1=(run+l)*1.2,v0=k*.12,v1=v0+.12;U.push(u0,v0,u1,v0,u0,v1,u0,v1,u1,v0,u1,v1)}run+=l}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));g.computeVertexNormals();return g}
export function Rails({fn,t0,t1,len,gauge=RAIL,y=.03,ties=true,gap=.42,plates=true,n=70}:any){
 const g=useMemo(()=>{const side:any[]=[],top:any[]=[];for(const e of [-1,1]){side.push(sweep(fn,t0,t1,n,e*gauge,SECT,true));top.push(sweep(fn,t0,t1,n,e*gauge,[[.0315,.1492],[.022,.1532],[-.022,.1532],[-.0315,.1492]],false))}
  const N=Math.round(len/gap),wood:any[]=[],bolt=kit(8) as any;const rnd=random(91)
  for(let i=0;i<N;i++){const o=fn(t0+(t1-t0)*(i+.5)/N),yaw=atan2(o.dx,o.dz),nx=-o.dz,nz=o.dx,j=(rnd()-.5)*.03
   wood.push([[o.x+nx*j,-.045,o.z+nz*j],[1.68+rnd()*.06,.10,.19+rnd()*.02],[0,yaw+(rnd()-.5)*.03,0],['#ffffff','#e4d6d0','#cfc0c4'][floor(rnd()*3)]])
   for(const e of [-1,1]){const at=(a,b)=>[o.x+nx*(e*gauge+a)+o.dx*b,.0,o.z+nz*(e*gauge+a)+o.dz*b];const pl=at(0,0);bolt.add(new RoundedBoxGeometry(.24,.018,.15,2,.007),[pl[0],.014,pl[2]],'#5b5560',[0,yaw,0]);for(const a of [-.092,.092])for(const b of [-.042,.042]){const s=at(a,b);bolt.cyl([s[0],.036,s[2]],.017,.019,.028,'#8a8490',[0,0,0],6)}}}
  return {side:mergeGeometries(side),top:mergeGeometries(top),wood,bolt:ties&&plates?project(bolt.done(),3):null}},[])
 const m=useMemo(()=>{const r=rusty();return {side:new T.MeshStandardMaterial({map:r.map,normalMap:r.normalMap,roughnessMap:r.roughnessMap,metalness:.72,roughness:.9,color:'#a89a9c',envMapIntensity:1.2,side:T.DoubleSide}),top:new T.MeshStandardMaterial({color:'#eef1f8',metalness:1,roughness:.30,roughnessMap:brushed().roughnessMap,envMapIntensity:1.9,side:T.DoubleSide})}},[])
 return <group position-y={y}><mesh geometry={g.side} material={m.side} castShadow receiveShadow/><mesh geometry={g.top} material={m.top} receiveShadow/>{ties&&<Blocks list={g.wood} mat={metal('wood')} wear={.007} r={.012}/>}{g.bolt&&<mesh geometry={g.bolt} material={metal('iron')} castShadow receiveShadow/>}</group>}
// Loose ballast. place(r) returns [x, z, size, height] or null.
const leafy=(kind,s)=>{if(kind==='blade'){const g=new T.ConeGeometry(.13,1.5,3,4);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)+.75;p.setXYZ(i,p.getX(i)+.20*y*y*(s-2),y,p.getZ(i)*.4+.10*y*y)}g.computeVertexNormals();return g}
 const h=new T.Shape();h.moveTo(0,-1);h.quadraticCurveTo(.72,-.25,0,1.15);h.quadraticCurveTo(-.72,-.25,0,-1);const g=new T.ShapeGeometry(h,6),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.35*abs(p.getX(i))-.18*p.getY(i)*p.getY(i));g.computeVertexNormals();return g}
export function Ballast({count,place,cols,seed=5,gloss=.72,kind='stone'}:any){
 const shapes=useMemo(()=>[1,2,3].map(s=>{if(kind!=='stone')return leafy(kind,s);let g:any=mergeVertices(new T.IcosahedronGeometry(1,2).deleteAttribute('uv').deleteAttribute('normal'),1e-3);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.72+.55*noise(x*1.5+20+s*7,y*1.5+z*1.3+20,64,s)+.10*noise(x*5+30,y*5+z*4+30,64,s+4);p.setXYZ(i,x*k*1.15,y*k*.74,z*k*.95)}g.computeVertexNormals();return g}),[])
 const sets=useMemo(()=>{const r=random(seed*331),out:any[][]=[[],[],[]];for(let i=0;i<count;i++){const q=place(r);if(q)out[floor(r()*3)].push([q,r(),r(),r(),r(),r()])}return out},[])
 const mat=useMemo(()=>new T.MeshStandardMaterial({roughness:gloss,metalness:.02,envMapIntensity:.9,side:kind==='stone'?T.FrontSide:T.DoubleSide}),[])
 return <>{shapes.map((g,i)=><Heap key={i} g={g} set={sets[i]} mat={mat} cols={cols} kind={kind}/>)}</>}
function Heap({g,set,mat,cols,kind}:any){const ref=useRef<any>(null);useLayoutEffect(()=>{const m=new T.Matrix4(),q=new T.Quaternion(),c=new T.Color();set.forEach(([p,a,b,d,e,f],i)=>{const w=kind==='leaf'?5:kind==='blade'?.7:1.1;q.setFromEuler(new T.Euler((a-.5)*w,b*7,(d-.5)*w));m.compose(new T.Vector3(p[0],p[3]??p[2]*.35,p[1]),q,new T.Vector3(p[2],p[2],p[2]));ref.current.setMatrixAt(i,m);c.set(cols[floor(e*cols.length)]).multiplyScalar(.70+.55*f);ref.current.setColorAt(i,c)});ref.current.instanceMatrix.needsUpdate=true;if(ref.current.instanceColor)ref.current.instanceColor.needsUpdate=true;ref.current.computeBoundingSphere()},[]);return <instancedMesh ref={ref} args={[g,mat,max(1,set.length)]} castShadow receiveShadow/>}
