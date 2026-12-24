// Open sea, sky and air. The water mirrors everything above it, turns turquoise over sand, foams at every shore and folds behind a moving ship.
import React,{useMemo} from 'react'
import * as T from 'three'
import {useFrame,useThree} from '@react-three/fiber'
import {ripples,froth} from './matter'
import {HULL} from './rig.mjs'
const {PI,sin,cos}=Math,V3=(a)=>new T.Vector3(...(a as [number,number,number])),rgb=c=>new T.Color(c)
export const FAR=400,NEAR=.1
// One table for each time of day. Sky, water, fog and lamps read from it, so they always change together.
export const TIME:any={
 day:{sun:[-.50,.62,.60],key:'#fff0d2',power:3.0,fill:['#cfe6ff','#5f9a86',.62],env:.62,zenith:'#0a4fb8',mid:'#2f93e6',low:'#8fcdf4',cloud:'#ffffff',under:'#a9c3e4',deep:'#033a86',body:'#0669b0',reef:'#1fc6c9',sand:'#bdf2d8',foam:'#ffffff',fog:'#84c3ec',haze:[115,305],glint:5,night:0},
 dawn:{sun:[.62,.30,.52],key:'#ffd9a0',power:3.0,fill:['#cfdcff','#7a8a8a',.62],env:.6,zenith:'#2a66c4',mid:'#7fb6ea',low:'#ffd9b0',cloud:'#fff0dc',under:'#c3a4bc',deep:'#0a3f86',body:'#1670ac',reef:'#2cc0c4',sand:'#ffe6c0',foam:'#fff8ee',fog:'#f3d3b8',haze:[120,330],glint:5,night:0},
 dusk:{sun:[-.62,.16,-.76],key:'#ffb06a',power:2.6,fill:['#a9a4e8','#6a5a78',.60],env:.55,zenith:'#2a3a8f',mid:'#c9709a',low:'#ffc07a',cloud:'#ffc59a',under:'#8a5f9c',deep:'#1c2a62',body:'#37508f',reef:'#4f9fae',sand:'#e8c6a8',foam:'#ffe6d2',fog:'#f0ab86',haze:[60,300],glint:4,night:.25},
 night:{sun:[.03,.235,-.95],key:'#a9c4ff',power:2.3,fill:['#5a76d8','#1f2f5c',.85],env:.75,zenith:'#070c2c',mid:'#1a2f74',low:'#4a6cb4',cloud:'#a9c0f0',under:'#22367a',deep:'#050d2c',body:'#0b2358',reef:'#1c5f86',sand:'#4f86a0',foam:'#c6dcff',fog:'#33529a',haze:[60,300],glint:5,night:1}}
const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1.,0.)),f.x),mix(h21(i+vec2(0.,1.)),h21(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*vn(p);p=mat2(1.6,1.2,-1.2,1.6)*p;a*=.5;}return s;}`
const SOLID=`float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float v3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(h31(i),h31(i+e.yxx),f.x),mix(h31(i+e.xyx),h31(i+e.yyx),f.x),f.y),mix(mix(h31(i+e.xxy),h31(i+e.yxy),f.x),mix(h31(i+e.xyy),h31(i+e.yyy),f.x),f.y),f.z);}
float f3(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*v3(p);p=p*2.03+17.1;a*=.5;}return s;}`
export function Sky({time,f,seed=0,sun=null}:any){const c=TIME[time],cam=useThree(o=>o.camera)
 const m=useMemo(()=>new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{sun:{value:V3(c.sun).normalize()},zenith:{value:rgb(c.zenith)},mid:{value:rgb(c.mid)},low:{value:rgb(c.low)},cloud:{value:rgb(c.cloud)},under:{value:rgb(c.under)},fogc:{value:rgb(c.fog)},night:{value:c.night},seed:{value:seed},tick:{value:0}},
  vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:NOISE+SOLID+`varying vec3 d;uniform vec3 sun,zenith,mid,low,cloud,under,fogc;uniform float night,seed,tick;
  void main(){vec3 q=normalize(d);float e=q.y;vec3 c=mix(low,mid,smoothstep(.0,.30,e));c=mix(c,zenith,smoothstep(.22,.95,e));float s=max(dot(q,sun),0.);
   c+=cloud*(night>.9?.22*pow(s,60.)+.10*pow(s,8.):.55*pow(s,220.)+.20*pow(s,10.));
   if(night>.9){vec2 g=vec2(atan(q.x,q.z)*46.,e*74.);vec2 id=floor(g);float r=h21(id+7.);vec2 o=fract(g)-.5-.6*(vec2(h21(id+1.),h21(id+2.))-.5);c+=vec3(.85,.92,1.)*smoothstep(.13,.0,length(o))*step(.86,r)*(.5+1.4*h21(id+3.))*smoothstep(.02,.3,e);
    float k=acos(clamp(s,0.,1.));float disc=smoothstep(.092,.089,k);vec3 u=normalize(cross(sun,vec3(0.,1.,0.)));vec2 mp=vec2(dot(q,u),q.y-sun.y)*16.;c=mix(c,vec3(1.22,1.24,1.12)*(.86+.26*fb(mp*1.6+3.)-.42*smoothstep(.46,.68,fb(mp*1.05+9.))),disc);}
   else c+=vec3(3.,2.6,1.9)*smoothstep(.9992,.9997,s);
   // Heaped clouds near the horizon, lit from the sun side
   vec2 w2=normalize(q.xz+1e-5);float an=seed+tick;vec3 p=vec3((mat2(cos(an),-sin(an),sin(an),cos(an))*w2)*3.1,e*6.4)+40.;vec2 sw=normalize(sun.xz)-w2*dot(normalize(sun.xz),w2);vec3 to=vec3((mat2(cos(an),-sin(an),sin(an),cos(an))*sw)*.8,.75)*.20;float bank=smoothstep(.0,.05,e)*(1.-smoothstep(.16,.62,e));
   float a=f3(p*1.25)+.25*f3(p*4.3)-.10,b=f3((p+to)*1.25)+.25*f3((p+to)*4.3)-.10,t=mix(.90,.55,bank);float w=smoothstep(t,t+.13,a);
   vec3 body=mix(under,cloud*(night>.9?.75:1.16),clamp(.55+(a-b)*3.2+.25*(e*4.),0.,1.));c=mix(c,body,w*(night>.9?.72:.94));
   c=mix(fogc,c,smoothstep(-.01,.055,e));gl_FragColor=vec4(c,1.);}`}),[time])
 m.uniforms.tick.value=f*.00016;m.uniforms.sun.value.set(...((sun||c.sun) as [number,number,number])).normalize();return <mesh position={cam.position} material={m} frustumCulled={false} renderOrder={-10}><sphereGeometry args={[FAR*.8,48,32]}/></mesh>}
export const MAXI=14
// Outline of a real island at angle a. The mesh and the water share it.
export const shore=(r,a,s)=>r*(1+.16*sin(3*a+s)+.09*sin(5*a+2.3*s)+.04*sin(9*a+4.1*s))
const g=n=>n.toFixed(4)
export function Sea({f,time,haze=null,isles=[],ship=null,speed=0,swell=.06,drift=[0,0],sun=null}:any){const c=TIME[time],size=useThree(o=>o.size)
 const w=useMemo(()=>{const target=new T.WebGLRenderTarget(Math.round(size.width*.8),Math.round(size.height*.8),{type:T.HalfFloatType,samples:2}),cam=new T.PerspectiveCamera(),rip=ripples().normalMap,fr=froth().map
  // Rings of points, close together near the lens and far apart at the horizon
  const P:number[]=[],ix:number[]=[],nr=150,na=180;for(let j=0;j<=nr;j++){const r=.05+FAR*.78*Math.pow(j/nr,3.1);for(let i=0;i<na;i++){const a=i/na*2*PI;P.push(r*cos(a),0,r*sin(a))}}for(let j=0;j<nr;j++)for(let i=0;i<na;i++){const a=j*na+i,b=j*na+(i+1)%na;ix.push(a,b,a+na,b,b+na,a+na)}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(P,3));geo.setIndex(ix)
  const u:any={t:{value:0},mirror:{value:target.texture},tm:{value:new T.Matrix4()},rip:{value:rip},fr:{value:fr},isle:{value:Array.from({length:MAXI},()=>new T.Vector4(0,0,-1,0))},ship:{value:new T.Vector4(0,0,0,0)},hasShip:{value:0},swell:{value:swell},off:{value:new T.Vector2()},sun:{value:new T.Vector3()},glint:{value:0},night:{value:0},haze:{value:new T.Vector2()}};for(const k of ['deep','body','reef','sand','foam','fog','key'])u[k]={value:new T.Color()}
  const head=`uniform float t,swell;uniform vec2 off;
  vec3 roll(vec2 p){vec3 o=vec3(0.);float a=swell;vec2 d=vec2(.8,.6);float k=.62;for(int i=0;i<5;i++){float h=dot(p,d)*k-t*sqrt(9.8*k)*.62;o.x+=a*sin(h);o.yz+=a*k*cos(h)*d;d=mat2(.36,.93,-.93,.36)*d;k*=1.72;a*=.62;}return o;}`
  const mat=new T.ShaderMaterial({uniforms:u,side:T.DoubleSide,vertexShader:head+`uniform mat4 tm;varying vec3 wp;varying vec4 mv;varying vec2 sl;void main(){vec4 p=modelMatrix*vec4(position,1.);float r=length(p.xz-cameraPosition.xz),q=1.-smoothstep(25.,90.,r);vec3 o=roll(p.xz+off);p.y+=o.x*q;sl=o.yz*q;wp=p.xyz;mv=tm*vec4(p.x,0.,p.z,1.);gl_Position=projectionMatrix*viewMatrix*p;}`,
   fragmentShader:NOISE+`uniform float t,glint,night,hasShip;uniform vec2 off,haze;uniform sampler2D mirror,rip,fr;uniform vec4 isle[${MAXI}],ship;uniform vec3 sun,deep,body,reef,sand,foam,fog,key;varying vec3 wp;varying vec4 mv;varying vec2 sl;
   float hull(float z){float u=(z+${g(HULL.L)})/${g(2*HULL.L)};if(u<=0.||u>=1.)return 0.;return ${g(HULL.B)}*(u<${g(HULL.stern)}?${g(HULL.sw)}+${g(1-HULL.sw)}*sin(u/${g(HULL.stern)}*1.5708):1.)*(u>${g(HULL.bow)}?1.-pow((u-${g(HULL.bow)})/${g(1-HULL.bow)},${g(HULL.bp)}):1.);}
   vec2 bump(vec2 p,float k,vec2 v){return texture2D(rip,p*k+v*t).xy*2.-1.;}
   void main(){vec3 E=cameraPosition-wp;float D=length(E);vec3 V=E/D;vec2 p=wp.xz+off;
    float calm=1./(1.+D*.012);vec2 s=bump(p,.045,vec2(.010,.006))*.55+bump(p.yx,.13,vec2(-.016,.011))*.50+bump(p,.41,vec2(.03,-.024))*.42*calm+bump(p.yx,1.15,vec2(-.05,.04))*.30*calm*calm;
    vec3 N=normalize(vec3(-sl.x-s.x*.34*calm-s.x*.04,1.,-sl.y-s.y*.34*calm-s.y*.04));
    // Water over sand: every true island has a beach and a bright shelf around it
    float shelf=0.,edge=1e3;for(int i=0;i<${MAXI};i++){if(isle[i].z<0.)continue;vec2 q=wp.xz-isle[i].xy;float a=atan(q.y,q.x),r=isle[i].z,e=isle[i].w;float R=r*(1.+.16*sin(3.*a+e)+.09*sin(5.*a+2.3*e)+.04*sin(9.*a+4.1*e));float d=length(q)-R;edge=min(edge,d);float wide=r*.62+1.6,n=fb(q*.55)*1.1;shelf=max(shelf,clamp(1.-(d+n*wide*.55)/wide,0.,1.));}
    float patchy=fb(p*.035);vec3 c=mix(deep,body,.30+.75*patchy);c=mix(c,reef,smoothstep(.0,.62,shelf));c=mix(c,sand,smoothstep(.62,1.,shelf)*.80);
    c*=.80+.34*clamp(dot(N,sun),0.,1.)+.10*(s.x+s.y);
    vec4 m=mv;m.xy+=N.xz*vec2(.55,1.25)*m.w*.17*min(1.,.35+6./D);vec3 sky=min(texture2DProj(mirror,m).rgb,vec3(3.));
    float F=.03+.97*pow(1.-clamp(dot(normalize(vec3(N.x*.55,1.,N.z*.55)),V),0.,1.),5.);F=min(F,.60);c=mix(c,sky,F+night*.05);
    // Sparkle
    vec3 G=normalize(N+vec3(bump(p.yx,2.6,vec2(.06,.05)),0.).xzy*.10*calm);float h=max(dot(G,normalize(V+sun)),0.);c+=key*glint*(pow(h,900.)*1.1+pow(h,160.)*.055);
    float fo=texture2D(fr,p*.16+vec2(.004,.003)*t).r,fi=texture2D(fr,p.yx*.43-vec2(.007,.004)*t).r,froth=fo*.6+fi*.4,W=0.;
    if(edge<4.){float w=.5+.5*sin(t*.9+fb(p*.3)*7.);W=max(W,smoothstep(.75,.0,edge-.10)*1.05);W=max(W,exp(-pow((edge-.9-.7*w)*2.6,2.))*(.75-.4*w));}
    if(hasShip>.5){vec2 q=wp.xz-ship.xy;float C=cos(ship.z),S=sin(ship.z);vec2 l=vec2(q.x*C-q.y*S,q.x*S+q.y*C);float z=clamp(l.y,-${g(HULL.L-.05)},${g(HULL.L-.05)}),d=length(vec2(max(abs(l.x)-hull(z)*.90,0.),l.y-z)),v=ship.w;
     W=max(W,smoothstep(.55+.35*v,.0,d)*(.80+.25*sin(t*1.3+l.y*.8)));c*=1.-.30*smoothstep(1.6,.0,d);
     float a=-${g(HULL.L)}-l.y;if(a>-1.){float wd=${g(HULL.B*.85)}+.12*a;W=max(W,v*smoothstep(wd,wd*.35,abs(l.x))*exp(-max(a,0.)/24.)*1.15);}
     float b=${g(HULL.L)}-l.y;if(b>0.){float arm=abs(l.x)-.36*b-.12;W=max(W,v*exp(-arm*arm*(2.6/(.5+b*.12)))*exp(-b/19.)*1.25);}}
    float th=1.02-clamp(W,0.,1.);float k=smoothstep(th,th+.20,froth)*step(.02,W);c=mix(c,foam*(.86+.25*froth)*(night>.9?.42:1.),k*(night>.9?.80:.94));
    c=mix(c,fog,pow(smoothstep(haze.x,haze.y,D),.85));gl_FragColor=vec4(c,1.);}`})
  const mesh=new T.Mesh(geo,mat);mesh.frustumCulled=false;return {target,cam,mesh,u}},[size.width,size.height])
 const u=w.u;for(const k of ['deep','body','reef','sand','foam','fog','key'])u[k].value.set(c[k]);u.sun.value.set(...((sun||c.sun) as [number,number,number])).normalize();u.t.value=f/30;u.glint.value=c.glint;u.night.value=c.night;u.haze.value.set(...((haze||c.haze) as [number,number]));u.swell.value=swell;u.off.value.set(...(drift as [number,number]))
 u.isle.value.forEach((v,i)=>{const q=isles[i];q?v.set(q[0],q[1],q[2],q[3]??1):v.set(0,0,-1,0)});u.hasShip.value=ship?1:0;if(ship)u.ship.value.set(ship[0],ship[1],ship[2],speed)
 // Draw the world upside down through the surface first. The lens draws the picture afterwards.
 useFrame(({gl,scene,camera})=>{const C=camera as T.PerspectiveCamera,m=w.cam,n=new T.Vector3(0,1,0),e=C.position,o=new T.Matrix4().extractRotation(C.matrixWorld)
  const look=new T.Vector3(0,0,-1).applyMatrix4(o).add(e);m.position.set(e.x,-e.y,e.z);m.up.set(0,1,0).applyMatrix4(o).reflect(n).negate().multiplyScalar(-1);m.lookAt(look.x,-look.y,look.z);m.updateMatrixWorld();m.projectionMatrix.copy(C.projectionMatrix);/* wider than the picture, so ripples never reach past the edge */for(const k of [0,5])m.projectionMatrix.elements[k]*=.74;m.matrixWorldInverse.copy(m.matrixWorld).invert()
  u.tm.value.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1).multiply(m.projectionMatrix).multiply(m.matrixWorldInverse)
  // Cut away everything under the surface
  const plane=new T.Plane().setFromNormalAndCoplanarPoint(n,new T.Vector3(0,-.02,0)).applyMatrix4(m.matrixWorldInverse),k=new T.Vector4(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant),P=m.projectionMatrix,E=P.elements,q=new T.Vector4((Math.sign(k.x)+E[8])/E[0],(Math.sign(k.y)+E[9])/E[5],-1,(1+E[10])/E[14]);k.multiplyScalar(2/k.dot(q));E[2]=k.x;E[6]=k.y;E[10]=k.z+1;E[14]=k.w;m.projectionMatrixInverse.copy(P).invert()
  w.mesh.visible=false;const old=gl.getRenderTarget();gl.setRenderTarget(w.target);gl.clear();gl.render(scene,m);gl.setRenderTarget(old);w.mesh.visible=true})
 const e=useThree(o=>o.camera).position;return <primitive object={w.mesh} position={[e.x,0,e.z]}/>}
