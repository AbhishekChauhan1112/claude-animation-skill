// Real surfaces: height fields turned into colour, relief and gloss maps, reflective metals, loose stones, swept rails.
import React,{useMemo,useLayoutEffect,useRef} from 'react'
import * as T from 'three'
import {useThree} from '@react-three/fiber'
import {mergeGeometries,mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {kit} from './kit'
const {PI,sin,cos,floor,abs,min,max,hypot,atan2,sqrt}=Math
export const cl=(x,a=0,b=1)=>min(b,max(a,x)),st=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t)},mix=(a,b,t)=>a+(b-a)*t
export const random=(seed)=>()=>((seed=seed*16807%2147483647)/2147483647)
// Tiling value noise. Every octave repeats at the texture edge.
const TAB=(()=>{const r=random(77),a=new Float32Array(65536);for(let i=0;i<65536;i++)a[i]=r();return a})()
const h2=(x,y,s)=>TAB[(x*157+y*4217+s*911)&65535]
export function noise(x,y,p,s){const i=floor(x),j=floor(y),u=x-i,v=y-j,U=u*u*(3-2*u),V=v*v*(3-2*v),a=((i%p)+p)%p,b=(a+1)%p,c=((j%p)+p)%p,d=(c+1)%p;return mix(mix(h2(a,c,s),h2(b,c,s),U),mix(h2(a,d,s),h2(b,d,s),U),V)}
export const fbm=(u,v,p,n,s)=>{let t=0,a=.5;for(let k=0;k<n;k++){t+=a*noise(u*p,v*p,p,s+k);p*=2;a*=.5}return t/(1-a*2+1e-9)*(1-Math.pow(.5,n))/(1-Math.pow(.5,n))}
const rgb=c=>{const q=parseInt(c.slice(1),16);return [q>>16,q>>8&255,q&255]}
// fn(u,v) fills o = [height, r, g, b, roughness]
export function field(N,fn,depth){
 const H=new Float32Array(N*N),C=new Uint8ClampedArray(N*N*4),R=new Uint8ClampedArray(N*N*4),Q=new Uint8ClampedArray(N*N*4),o=[0,0,0,0,0]
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){fn(x/N,y/N,o);const i=y*N+x,k=i*4;H[i]=o[0];C[k]=o[1];C[k+1]=o[2];C[k+2]=o[3];C[k+3]=255;R[k]=255;R[k+1]=o[4]*255;R[k+2]=255;R[k+3]=255}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const k=(y*N+x)*4,dx=(H[y*N+(x+1)%N]-H[y*N+(x+N-1)%N])*depth,dy=(H[((y+1)%N)*N+x]-H[((y+N-1)%N)*N+x])*depth,l=1/sqrt(dx*dx+dy*dy+1);Q[k]=(-dx*l*.5+.5)*255;Q[k+1]=(dy*l*.5+.5)*255;Q[k+2]=(l*.5+.5)*255;Q[k+3]=255}
 const tex=(d,srgb)=>{const c=document.createElement('canvas');c.width=c.height=N;c.getContext('2d')!.putImageData(new ImageData(d as any,N,N),0,0);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(srgb)t.colorSpace=T.SRGBColorSpace;return t}
 // height at texture coordinates, for true relief in the mesh
 const at=(u,v)=>{const x=((u%1)+1)%1*N,y=(1-((v%1)+1)%1)*N,i=floor(x)%N,j=floor(y)%N;return H[j*N+i]}
 return {map:tex(C,true),normalMap:tex(Q,false),roughnessMap:tex(R,false),at}
}
const cache:any={};export const once=(k,f)=>cache[k]||(cache[k]=f())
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
// Torn lines of foam between bubbles
export const froth=()=>once('froth',()=>field(512,(u,v,o)=>{const w=fbm(u,v,5,3,7)*.16,a=abs(fbm(u+w,v+w,9,4,23)-.5)*2,b=abs(fbm(u+w,v,21,3,29)-.5)*2,k=cl(1-min(a*3.0,b*2.3));o[0]=k;o[1]=o[2]=o[3]=255*cl(.12+.95*k);o[4]=.8},2))
// A cliff: layered, cracked and streaked. The ship wears the same picture as paint.
export const cliff=()=>once('cliff',()=>{const A=rgb('#a08d78'),B=rgb('#5b5048'),D=rgb('#c9b896');return field(1024,(u,v,o)=>{const w=(fbm(u,v,4,4,3)-.5)*.22,l=fbm(u*1,v+w,7,4,11),lay=noise(u*3+w*8,(v+w)*16,16,5),e=1-abs(fbm(u+w,v,6,4,31)*2-1),crack=st(.90,.985,e),e2=1-abs(fbm(u,v+w,13,3,37)*2-1),c2=st(.93,.99,e2)*.6,fine=fbm(u,v,48,3,41),h=.46*l+.30*lay+.16*fine-crack*.42-c2*.22,s=cl(.10+1.15*l*.7+.34*lay-.62*crack-.35*c2+.22*(fine-.5));o[0]=h;for(let k=0;k<3;k++)o[1+k]=mix(B[k],mix(A[k],D[k],st(.62,.95,s)),st(.12,.62,s))*(.80+.34*fine);o[4]=cl(.92-.12*l,.4,1)},11)})
// Cabinet maker's wood: long soft flames and fine pores under varnish. pale is the raw board inside
export const figured=(pale)=>once('fig'+pale,()=>{const A=rgb(pale?'#f0cf9c':'#d59a68'),B=rgb(pale?'#c08c55':'#6a3219');return field(1024,(u,v,o)=>{const w=(fbm(u,v,3,4,5)-.5)*(pale?.10:.34),r=(v+w)*(pale?9:7),k=.5+.5*sin(r*2*PI+6*fbm(u,v,2,3,9)),pore=st(.70,.92,noise(u*26,v*420,420,7)),fl=fbm(u,v,9,3,21),knot=noise(u*5,v*5,5,33),s=cl(.18+.52*k*.8+.42*(fl-.3)+.18*knot);o[0]=.6-pore*.22+s*.05;for(let q=0;q<3;q++)o[1+q]=mix(B[q],A[q],s)*(1-pore*(pale?.10:.17));o[4]=cl(.72+.22*pore-.10*s,.2,1)},1.8)})
export const weave=()=>once('weave',()=>field(256,(u,v,o)=>{const a=sin(u*2*PI*32),b=sin(v*2*PI*32),q=fbm(u,v,5,4,9);o[0]=.5+.25*max(a,b)+q*.2;o[1]=o[2]=o[3]=226+28*q;o[4]=.82+.12*q},3))
export const timber=()=>once('wood',()=>{const A=rgb('#7a5038'),B=rgb('#33201c');return field(512,(u,v,o)=>{const w=fbm(u,v,3,3,5)*.5,g=noise((v+w*.10)*70,u*3,70,7),h=noise((v+w*.10)*170,u*5,170,9),k=fbm(u,v,6,4,13),crack=st(.80,.90,noise((v+w*.05)*22,u*2,22,19));o[0]=g*.5+h*.3-crack*.9;const s=cl(g*.55+h*.35+k*.35-.18-crack*.6);for(let q=0;q<3;q++)o[1+q]=mix(B[q],A[q],s);o[4]=cl(.80-.15*g,.3,1)},5)})
const brushed=()=>once('brushed',()=>field(512,(u,v,o)=>{const a=fbm(u,v,6,4,3),b=noise(u*8,v*240,240,5),c=fbm(u,v,40,3,8);o[0]=c*.12+b*.03;o[1]=o[2]=o[3]=232+20*a;o[4]=cl(.62+.55*(a-.4)+.25*(b-.5)+.2*(c-.5),.2,1)},1.6))
const rusty=()=>once('rusty',()=>field(512,(u,v,o)=>{const a=fbm(u,v,7,5,3),c=fbm(u,v,38,4,8),k=st(.42,.62,a);o[0]=a*.3+c*.5*k;const s=.72+.5*c;o[1]=mix(120,176,k)*s;o[2]=mix(112,98,k)*s;o[3]=mix(124,74,k)*s;o[4]=mix(.42,.95,k)},5))
// ---- light seen in every polished surface
function radiance(kind){const N=256,M=128,d=new Float32Array(N*M*4),spot=(x,y,z,a,b,c,w,p)=>({n:[x,y,z].map(q=>q/hypot(x,y,z)),c:[a,b,c],w,p})
 const hall=kind==='hall',day=kind!=='night'&&!hall,eve=kind==='dusk'||kind==='blue',town=kind==='city'||kind==='dawn'||eve,L=eve?(kind==='dusk'?[spot(-1.3,1.0,-4.2,46,22,9,.985,1),spot(-1,2.4,4,1.5,1.5,2.3,.80,1),spot(3.2,1.6,2.4,2.6,1.7,1.0,.93,1)]:[spot(-1.2,.5,-4.2,3.4,1.5,1.5,.90,1),spot(-1.2,3.4,2.2,7,5.6,3.6,.985,1),spot(3.4,1.2,1.0,3.6,2.2,1.0,.95,1)]):town?[spot(-3.6,3.0,3.4,kind==='dawn'?90:80,kind==='dawn'?62:74,kind==='dawn'?34:60,.9965,1),spot(-4,1.0,-3,2.6,2.5,2.4,.80,1),spot(3.5,1.6,3,1.8,2.0,2.4,.88,1)]:hall?[...[-1,1].flatMap(e=>[spot(e*2.2,2.1,2.6,9,5.6,2.4,.985,1),spot(e*2.4,1.7,-1.6,7,4.2,1.8,.988,1),spot(e*1.2,3.2,.6,5,3.2,1.6,.982,1)]),spot(-2.2,3.4,4.4,7,6,4.4,.972,1),spot(0,.9,-5,.35,.6,1.5,.90,1),spot(4,.8,3,.9,.5,.3,.86,1)]:day?[spot(-3.6,5.6,5,90,80,62,.9975,1),spot(-4,1.6,3,2.6,2.7,3.0,.80,1),spot(4,2.2,2,1.6,1.8,2.2,.86,1)]:[spot(1.6,2.4,-5.4,9,10,13,.985,1),spot(-3,2,3,.5,.7,1.5,.82,1)]
 for(let y=0;y<M;y++)for(let x=0;x<N;x++){const el=((y+.5)/M-.5)*PI,ph=(x+.5)/N*2*PI-PI,D=[cos(ph)*cos(el),sin(el),sin(ph)*cos(el)],u=D[1],i=(y*N+x)*4
  const sky0=kind==='dusk'?[1.35,.66,.42]:kind==='blue'?[.50,.34,.56]:kind==='dawn'?[1.25,.86,.56]:[.92,1.05,1.22],sky1=kind==='dusk'?[.24,.20,.56]:kind==='blue'?[.05,.09,.34]:kind==='dawn'?[.16,.34,.80]:[.10,.32,.86],blk=town?noise(ph*9+40,el*14+40,256,3):0;let c=town?(u>.02?[0,1,2].map(k=>mix(sky0[k],sky1[k],Math.pow(u,.55))):u>-.12?[.34+.5*blk,.27+.4*blk,.25+.34*blk]:[.10+.34*blk,.085+.26*blk,.10+.22*blk]):hall?(u>0?[mix(.46,.16,u),mix(.20,.07,u),mix(.10,.05,u)]:[.13,.055,.04]):day?(u>0?[mix(1.15,.22,Math.pow(u,.5)),mix(1.10,.50,Math.pow(u,.5)),mix(1.0,1.15,Math.pow(u,.6))]:[.36+.2*u,.27+.15*u,.20+.1*u]):(u>0?[mix(.20,.05,u),mix(.30,.08,u),mix(.62,.26,u)]:[.04,.07,.16])
  for(const s of L){const q=s.n[0]*D[0]+s.n[1]*D[1]+s.n[2]*D[2],w=st(s.w-.03*(1-s.w)*8-.002,s.w+.001,q);if(w>0)c=c.map((v,k)=>v+s.c[k]*w)}
  d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=1}
 const t=new T.DataTexture(d,N,M,T.RGBAFormat,T.FloatType);t.mapping=T.EquirectangularReflectionMapping;t.flipY=false;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t}
function tubes([wall,ceil,floor,bar]:any){const N=256,M=128,d=new Float32Array(N*M*4)
 for(let y=0;y<M;y++)for(let x=0;x<N;x++){const el=((y+.5)/M-.5)*PI,ph=(x+.5)/N*2*PI-PI,D=[cos(ph)*cos(el),sin(el),sin(ph)*cos(el)],u=D[1],i=(y*N+x)*4;let c=u>0?wall.map((v,k)=>mix(v,ceil[k],st(.15,.45,u))):wall.map((v,k)=>mix(v*.8,floor[k],st(.05,.5,-u)))
  if(u>.06){const X=D[0]/u,Z=D[2]/u,a=abs(X-Math.round(X/2.1)*2.1),b=abs(Z-Math.round(Z/2.6)*2.6);if(abs(X)<7&&abs(Z)<7&&a<.16&&b<.95)c=bar}
  d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=1}
 const t=new T.DataTexture(d,N,M,T.RGBAFormat,T.FloatType);t.mapping=T.EquirectangularReflectionMapping;t.minFilter=t.magFilter=T.LinearFilter;t.needsUpdate=true;return t}
const ROOMS:any={garage:[[.42,.44,.40],[.26,.27,.28],[.16,.15,.16],[7,7.6,6.8]],office:[[.60,.54,.44],[.62,.60,.54],[.30,.20,.12],[7.5,7,5.8]],lobby:[[.62,.46,.30],[.70,.58,.42],[.24,.16,.12],[8,6,3.6]],dim:[[.18,.15,.22],[.12,.10,.16],[.12,.08,.08],[1.5,1.2,1.4]]}
export function Air({kind='tunnel',power=1,fog=null}:any){const gl=useThree(o=>o.gl),scene=useThree(o=>o.scene)
 const env=useMemo(()=>{const p=new T.PMREMGenerator(gl),t=ROOMS[kind]?tubes(ROOMS[kind]):radiance(kind);const r=p.fromEquirectangular(t).texture;t.dispose();return r},[gl,kind])
 scene.environment=env;scene.environmentIntensity=power;scene.fog=fog?new T.Fog(fog[0],fog[1],fog[2]):null;return null}
// ---- material library. Vertex colour tints every one of them.
const LIB:any={
 kawara:{metalness:.10,roughness:.40,nm:.5,rm:1,clearcoat:.55,clearcoatRoughness:.22,envMapIntensity:1.25},concrete:{metalness:0,roughness:.92,nm:1.3,envMapIntensity:.7},alu:{metalness:.9,roughness:.38,envMapIntensity:1.2},enamel:{metalness:.25,roughness:.34,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:1.15},
 walnut:{metalness:0,roughness:.55,fig:1,clearcoat:.85,clearcoatRoughness:.13,envMapIntensity:.62},tape:{metalness:.55,roughness:.42,weave:1,envMapIntensity:1.5,bright:1.05},plastic:{metalness:0,roughness:.34,clearcoat:.6,clearcoatRoughness:.2,envMapIntensity:.8},paper:{metalness:0,roughness:.9,envMapIntensity:.7},
 brass:{metalness:1,roughness:.30,rm:1,envMapIntensity:1.5},chrome:{metalness:1,roughness:.13,envMapIntensity:1.5},
 iron:{metalness:.75,roughness:.50,rm:1,nm:.35,clearcoat:.6,clearcoatRoughness:.22,envMapIntensity:1.4},nirosta:{metalness:1,roughness:.30,rm:1,nm:.18,envMapIntensity:1.55},tar:{metalness:0,roughness:.95,nm:1.6,envMapIntensity:.6},copper:{metalness:.12,roughness:.62,rm:1,nm:1.2,envMapIntensity:.9},steel:{metalness:1,roughness:.36,rm:1,envMapIntensity:1.6},rubber:{metalness:0,roughness:.55},paint:{metalness:.30,roughness:.52,rm:1,nm:.5,clearcoat:.25,clearcoatRoughness:.35,envMapIntensity:1.1},gloss:{metalness:0,roughness:.42,clearcoat:.55,clearcoatRoughness:.16,envMapIntensity:.75},cloth:{metalness:0,roughness:.95,weave:1,envMapIntensity:.8},lacquer:{metalness:0,roughness:.30,clearcoat:1,clearcoatRoughness:.10,envMapIntensity:.75},gold:{metalness:1,roughness:.34,rm:1,nm:.25,envMapIntensity:1.45},silver:{metalness:1,roughness:.14,envMapIntensity:1.5},china:{metalness:0,roughness:.22,clearcoat:1,clearcoatRoughness:.05,envMapIntensity:.8},glaze:{metalness:0,roughness:.42,clearcoat:.85,clearcoatRoughness:.16,nm:1.2,envMapIntensity:1},food:{metalness:0,roughness:.72,nm:.8,envMapIntensity:.6},silk:{metalness:.12,roughness:.46,weave:1,envMapIntensity:1.0},leather:{metalness:0,roughness:.45,nm:.8,envMapIntensity:.9},oak:{metalness:0,roughness:1,wood:1,envMapIntensity:.8,bright:2.0},wood:{metalness:0,roughness:1,wood:1}}
export const TONE={brass:'#ffc247',copper:'#ff8a55',chrome:'#e6ebf5',iron:'#2a2d38',steel:'#c3cad8',blue:'#0f3fb4',red:'#d8231c',cream:'#ffe9bf'}
export function metal(kind){return once('mat'+kind,()=>{const {rm,nm,wood,weave:wv,fig,pine,ns=1,bright=1,...o}=LIB[kind],m=new T.MeshPhysicalMaterial({vertexColors:true,...o});if(rm)m.roughnessMap=brushed().roughnessMap;if(nm){m.normalMap=brushed().normalMap;m.normalScale=new T.Vector2(nm,nm)}m.color.setScalar(bright);if(wood||wv){const w=wood?timber():weave();m.map=w.map;m.normalMap=w.normalMap;m.roughnessMap=w.roughnessMap;m.normalScale=new T.Vector2(ns,ns)}if(fig||pine){const w=figured(!!pine);m.map=w.map;m.normalMap=w.normalMap;m.roughnessMap=w.roughnessMap;m.normalScale=new T.Vector2(.35,.35)}return m})}
export function stoneMat(f,o:any={}){const {n=1.2,...rest}=o,m=new T.MeshStandardMaterial({map:f.map,normalMap:f.normalMap,roughnessMap:f.roughnessMap,normalScale:new T.Vector2(n,n),metalness:0,roughness:1,...rest});if(rest.vertexColors)m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\nroughnessFactor=mix(1.,roughnessFactor,smoothstep(.10,.75,vColor.r));')};return m}
// Box-projected texture coordinates, so merged parts carry grain at one scale
export function project(g,k=1){const p=g.attributes.position,n=g.attributes.normal,u=new Float32Array(p.count*2);for(let i=0;i<p.count;i+=3){let a=0,b=0,c=0;for(let q=0;q<3;q++){a+=abs(n.getX(i+q));b+=abs(n.getY(i+q));c+=abs(n.getZ(i+q))}for(let q=0;q<3;q++){const j=i+q;if(a>=b&&a>=c){u[2*j]=p.getZ(j)*k;u[2*j+1]=p.getY(j)*k}else if(b>=c){u[2*j]=p.getX(j)*k;u[2*j+1]=p.getZ(j)*k}else{u[2*j]=p.getX(j)*k;u[2*j+1]=p.getY(j)*k}}}g.setAttribute('uv',new T.BufferAttribute(u,2));return g}
export const tools=()=>{const k:any=kit(33);k.soft=(p,s,c,r=.02,q=[0,0,0])=>k.add(new RoundedBoxGeometry(s[0],s[1],s[2],3,min(r,min(...s)*.48)),p,c,q);k.turn=(pts,p,c,q=[0,0,0],n=48)=>k.add(new T.LatheGeometry((pts[pts.length-1][1]<pts[0][1]?[...pts].reverse():pts).map(a=>new T.Vector2(a[0],a[1])),n),p,c,q);k.hoop=(p,a,b,c,q=[0,0,0])=>k.add(new T.TorusGeometry(a,b,14,120),p,c,q);k.tube=(pts,r,c,n=40)=>k.add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>new T.Vector3(...a))),n,r,10),[0,0,0],c);return k}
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
// Loose ballast. place(r) returns [x, z, size, height] or null.
const leafy=(kind,s)=>{if(kind==='blade'){const g=new T.ConeGeometry(.13,1.5,3,4);const p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)+.75;p.setXYZ(i,p.getX(i)+.20*y*y*(s-2),y,p.getZ(i)*.4+.10*y*y)}g.computeVertexNormals();return g}
 if(kind==='broad'){const P:number[]=[],ix:number[]=[];for(let j=0;j<=9;j++){const t=j/9,w=.34*Math.pow(sin(PI*Math.pow(t,.62)),.8)+.01,y=2.3*t-.5*t*t*(1+s*.3),z=1.5*t*t*(.5+s*.2);for(const e of [-1,0,1])P.push(e*w*(1+.10*sin(j*2.3+s)),y,z+abs(e)*w*.35)}for(let j=0;j<9;j++)for(let k=0;k<2;k++){const a=j*3+k;ix.push(a,a+1,a+3,a+1,a+4,a+3)}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(ix);g.computeVertexNormals();return g}
 const h=new T.Shape();h.moveTo(0,-1);h.quadraticCurveTo(.72,-.25,0,1.15);h.quadraticCurveTo(-.72,-.25,0,-1);const g=new T.ShapeGeometry(h,6),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.35*abs(p.getX(i))-.18*p.getY(i)*p.getY(i));g.computeVertexNormals();return g}
export function Ballast({count,place,cols,seed=5,gloss=.72,kind='stone'}:any){
 const shapes=useMemo(()=>[1,2,3].map(s=>{if(kind!=='stone')return leafy(kind,s);let g:any=mergeVertices(new T.IcosahedronGeometry(1,2).deleteAttribute('uv').deleteAttribute('normal'),1e-3);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),k=.72+.55*noise(x*1.5+20+s*7,y*1.5+z*1.3+20,64,s)+.10*noise(x*5+30,y*5+z*4+30,64,s+4);p.setXYZ(i,x*k*1.15,y*k*.74,z*k*.95)}g.computeVertexNormals();return g}),[])
 const sets=useMemo(()=>{const r=random(seed*331),out:any[][]=[[],[],[]];for(let i=0;i<count;i++){const q=place(r);if(q)out[floor(r()*3)].push([q,r(),r(),r(),r(),r()])}return out},[])
 const mat=useMemo(()=>new T.MeshStandardMaterial({roughness:gloss,metalness:.02,envMapIntensity:.9,side:kind==='stone'?T.FrontSide:T.DoubleSide}),[])
 return <>{shapes.map((g,i)=><Heap key={i} g={g} set={sets[i]} mat={mat} cols={cols} kind={kind}/>)}</>}
function Heap({g,set,mat,cols,kind}:any){const ref=useRef<any>(null);useLayoutEffect(()=>{const m=new T.Matrix4(),q=new T.Quaternion(),c=new T.Color();set.forEach(([p,a,b,d,e,f],i)=>{const w=kind==='leaf'?5:kind==='broad'?2.0:kind==='blade'?.7:1.1;q.setFromEuler(new T.Euler((a-.5)*w,b*7,(d-.5)*w));m.compose(new T.Vector3(p[0],p[3]??p[2]*.35,p[1]),q,new T.Vector3(p[2],p[2],p[2]));ref.current.setMatrixAt(i,m);c.set(cols[floor(e*cols.length)]).multiplyScalar(.70+.55*f);ref.current.setColorAt(i,c)});ref.current.instanceMatrix.needsUpdate=true;if(ref.current.instanceColor)ref.current.instanceColor.needsUpdate=true;ref.current.computeBoundingSphere()},[]);return <instancedMesh ref={ref} args={[g,mat,max(1,set.length)]} castShadow receiveShadow/>}

// City fronts, eight windows by eight floors: brick or stone, sills, piers, sash bars, blinds, dark glass
export const front=(key,{wall,trim,upright=0,seed=3,lit=0}:any)=>once('f'+key+lit,()=>{const W=rgb(wall),Tm=rgb(trim),r=random(seed*911),win=Array.from({length:64},()=>[r(),r(),r(),r()]);return field(1024,(u,v,o)=>{
 const x=u*8,y=v*8,i=floor(x)&7,j=floor(y)&7,fx=x-floor(x),fy=y-floor(y),q=win[j*8+i],big=fbm(u,v,4,4,5),fine=fbm(u,v,60,3,7),row=(v*128)%1,ln=st(.0,.12,min(row,1-row)),pier=abs(fx-.5)>.36?1:0,edge=st(.245,.262,abs(fx-.5)),top=st(.0,.02,abs(fy-.52)-.31),wallness=max(edge,top),sill=fy>.83&&fy<.89&&abs(fx-.5)<.30?1:0
 let s=(.70+.34*big+.22*(fine-.5))*(.86+.14*ln)*(1-.18*st(.89,1,fy)*(1-pier)),c=W,h=.62+.06*fine+.05*ln,ro=.92
 if(upright&&!pier){c=Tm;s*=.72;h=.46}
 if(pier&&upright){h=.86;s*=1.08}
 if(sill){c=Tm;s*=1.12;h=.95}
 if(wallness<.5){const gx=(fx-.5)/.25,gy=(fy-.52)/.31,bar=abs(gx)<.055||abs(gy)<.05||abs(gx)>.92||abs(gy)>.93,blind=(gy+1)/2<q[0]*.62&&q[1]>.35;h=bar?.34:.16;ro=bar?.6:.10
  const on=lit&&q[2]<lit,g=on?[255,190,96]:blind?[196,178,146]:[26+34*q[3]-14*gy,38+44*q[3]-16*gy,58+54*q[3]-18*gy],k=on?(.75+.35*q[3])*(blind?.8:1):blind?.62+.12*sin(gy*30):1
  if(bar){o[1]=70;o[2]=62;o[3]=58}else{o[1]=g[0]*k;o[2]=g[1]*k;o[3]=g[2]*k;if(blind&&!on)ro=.4}}
 else for(let k=0;k<3;k++)o[1+k]=c[k]*s
 o[0]=h;o[4]=ro},10)})

// Poured concrete floor, sealed and polished by tyres: stains, hairline cracks, wet shine
export const cement=()=>once('cement',()=>field(1024,(u,v,o)=>{const a=fbm(u,v,4,5,3),b=fbm(u,v,40,3,9),g=noise(u*320,v*320,320,5),oil=st(.66,.80,fbm(u,v,5,4,31)),c=st(.0035,0,abs(fbm(u,v,3,5,51)-.5))*.45,s=(.72+.34*a+.10*(g-.5)+.12*(b-.5))*(1-.42*oil)*(1-.5*c);o[0]=.5+.05*g+.10*b-c*.4;o[1]=176*s;o[2]=172*s;o[3]=164*s;o[4]=max(.14,.56-.34*oil-.22*a+.1*b)},4))
// Painted concrete blocks, two courses and a half to the unit
export const cmu=()=>masonry('cmu',{rows:5,wide:1.95,cols:['#f2ecdc','#ece5d3','#f6f1e4'],joint:'#d6cfbd',seed:23,bevel:.05,chip:.11,rough:.62})
// Shag carpet and low office carpet
export const carpet=(key,a,b)=>once('cpt'+key,()=>{const A=rgb(a),B=rgb(b);return field(1024,(u,v,o)=>{const g=noise(u*260,v*260,260,5),h=noise(u*120+3,v*120,120,8),q=fbm(u,v,6,4,3),t=cl(g*.6+h*.5+q*.4-.35);o[0]=g*.7+h*.5;for(let k=0;k<3;k++)o[1+k]=mix(B[k],A[k],t);o[4]=.98},6)})
// Suspended ceiling: pierced mineral tiles in a thin grid, two by two to one repeat
export const tilesUp=()=>once('ceil',()=>field(1024,(u,v,o)=>{const x=u*2%1,y=v*2%1,e=min(x,1-x,y,1-y),bar=e<.022?1:0,p=noise(u*170,v*170,170,3)>.74&&!bar?1:0,s=(.93+.08*fbm(u,v,5,3,4))*(p?.62:1)*(bar?1.06:1);o[0]=bar?.9:.6-p*.4;o[1]=246*s;o[2]=240*s;o[3]=226*s;o[4]=.92},4))
export const marble=(key,a,b)=>once('mrb'+key,()=>{const A=rgb(a),B=rgb(b);return field(1024,(u,v,o)=>{const w=fbm(u,v,3,5,7)*1.4,n=1-abs(fbm(u+w*.3,v+w*.2,4,6,13)*2-1),k=.55*st(.955,.998,n)+.22*st(.80,.95,n)*fbm(u,v,14,3,5),x=u*2%1,y=v*2%1,e=min(x,1-x,y,1-y)<.004?1:0;o[0]=.5-e*.4;for(let q=0;q<3;q++)o[1+q]=mix(A[q],B[q],cl(k))*(.92+.14*fbm(u,v,5,3,31))*(e?.55:1);o[4]=.26},2)})
export const plane=(w,h,k=1)=>{const p=new T.PlaneGeometry(w,h),u=p.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,u.getX(i)*w*k,u.getY(i)*h*k);return p}
