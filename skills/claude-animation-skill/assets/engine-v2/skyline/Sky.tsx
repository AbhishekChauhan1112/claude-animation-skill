// Sky over the city, and one table for each time of day.
import React,{useMemo} from 'react'
import * as T from 'three'
import {useThree} from '@react-three/fiber'
import {Air} from './matter'
const V3=(a)=>new T.Vector3(...(a as [number,number,number])),rgb=c=>new T.Color(c)
export const FAR=900,NEAR=.1
export const TIME:any={
 day:{sun:[-.62,.50,.60],key:'#ffedcb',power:3.3,fill:['#cfe2ff','#a08a78',.75],env:.66,zenith:'#0d52bd',mid:'#3f9cec',low:'#8fc8f2',cloud:'#ffffff',under:'#a9c0e0',fog:'#94c0e8',haze:[190,860],night:0},
 dawn:{sun:[-.80,.26,.52],key:'#ffcf96',power:3.0,fill:['#c3cffa','#a57f70',.75],env:.62,zenith:'#1f58ba',mid:'#86b4e6',low:'#ffcf9c',cloud:'#fff0da',under:'#c89fae',fog:'#c9b2c2',haze:[190,1250],night:0},
 night:{sun:[.35,.42,-.84],key:'#a9c4ff',power:1.7,fill:['#5a76d8','#3a3050',.75],env:.7,zenith:'#070c2c',mid:'#1a2f74',low:'#51609c',cloud:'#8fa4dc',under:'#1d2c66',fog:'#2b3c7c',haze:[50,520],night:1}}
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
 m.uniforms.tick.value=f*.00016;m.uniforms.sun.value.set(...((sun||c.sun) as [number,number,number])).normalize();return <mesh position={[cam.position.x,cam.position.y,cam.position.z]} material={m} frustumCulled={false} renderOrder={-10}><sphereGeometry args={[FAR*.8,48,32]}/></mesh>}

// The lit stage: at = [x, y, z, half size]
export function Light({time,at}:any){const c=TIME[time],[x,y,z,r]=at,l=Math.hypot(...(c.sun as [number,number,number])),d=c.sun.map(v=>v/l),target=useMemo(()=>new T.Object3D(),[]);target.position.set(x,y,z)
 return <><Air kind={time==='night'?'night':time==='dawn'?'dawn':'city'} power={c.env} fog={[c.fog,c.haze[0],c.haze[1]]}/><hemisphereLight args={c.fill as any}/><primitive object={target}/>
  <directionalLight key={r} target={target} position={[x+d[0]*r*4,y+d[1]*r*4,z+d[2]*r*4]} intensity={c.power} color={c.key} castShadow shadow-mapSize={[4096,4096]} shadow-bias={-.0006} shadow-normalBias={r*.0022} shadow-radius={2.5} shadow-camera-left={-r} shadow-camera-right={r} shadow-camera-top={r} shadow-camera-bottom={-r} shadow-camera-near={.1} shadow-camera-far={r*9}/></>}
