// Evening sky over the town, and one table for each time of day.
import React,{useMemo} from 'react'
import * as T from 'three'
import {useThree} from '@react-three/fiber'
import {Air} from './matter'
const V3=(a)=>new T.Vector3(...(a as [number,number,number])),rgb=c=>new T.Color(c)
export const FAR=900,NEAR=.1
// lit is how strongly windows and lamps burn
export const TIME:any={
 day:{sun:[.46,.74,.50],key:'#fff0d2',power:3.2,fill:['#cfe4ff','#a89684',.85],env:.62,air:'city',zenith:'#0b56c8',mid:'#3a9af0',low:'#9fd4f6',cloud:'#ffffff',under:'#a9c4e6',fog:'#a8d2f0',haze:[40,420],night:0,lit:0,tint:'#fffdf8'},
 dusk:{sun:[-.27,.17,-.94],key:'#ffb070',power:3.4,fill:['#b9a6ec','#a8644e',1.15],env:.70,air:'dusk',zenith:'#2a2f86',mid:'#b45a96',low:'#ffa04e',cloud:'#ffc48c',under:'#8a4c8c',fog:'#f0956a',haze:[16,230],night:0,lit:.8,tint:'#fff0e4'},
 night:{sun:[-.35,.60,.52],key:'#8fa6f0',power:.75,fill:['#6478d8','#4a3450',.80],env:.62,air:'blue',zenith:'#0a0f3c',mid:'#26348a',low:'#a8527e',cloud:'#5a5aa8',under:'#20235e',fog:'#3e3a78',haze:[14,190],night:1,lit:1,tint:'#eceaff'}}
const NOISE=`float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`
const SOLID=`float h31(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yzx+33.33);return fract((p.x+p.y)*p.z);}
float v3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);vec2 e=vec2(0.,1.);return mix(mix(mix(h31(i),h31(i+e.yxx),f.x),mix(h31(i+e.xyx),h31(i+e.yyx),f.x),f.y),mix(mix(h31(i+e.xxy),h31(i+e.yxy),f.x),mix(h31(i+e.xyy),h31(i+e.yyy),f.x),f.y),f.z);}
float f3(vec3 p){float a=.5,s=0.;for(int i=0;i<5;i++){s+=a*v3(p);p=p*2.03+17.1;a*=.5;}return s;}`
export function Sky({time,f,seed=0}:any){const c=TIME[time],cam=useThree(o=>o.camera),eve=time!=='day'
 const m=useMemo(()=>new T.ShaderMaterial({side:T.BackSide,depthWrite:false,fog:false,uniforms:{sun:{value:V3(eve?TIME.dusk.sun:c.sun).normalize()},zenith:{value:rgb(c.zenith)},mid:{value:rgb(c.mid)},low:{value:rgb(c.low)},cloud:{value:rgb(c.cloud)},under:{value:rgb(c.under)},fogc:{value:rgb(c.fog)},kind:{value:time==='day'?0:time==='dusk'?1:2},seed:{value:seed},tick:{value:0}},
  vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:NOISE+SOLID+`varying vec3 d;uniform vec3 sun,zenith,mid,low,cloud,under,fogc;uniform float kind,seed,tick;
  void main(){vec3 q=normalize(d);float e=q.y,s=max(dot(q,sun),0.);float a0=kind>.5?.10:.30,a1=kind>.5?.62:.95;
   vec3 c=mix(low,mid,smoothstep(.0,kind>.5?.34:a0,e));c=mix(c,zenith,smoothstep(kind>.5?.20:.22,a1,e));
   if(kind<.5)c+=cloud*(.55*pow(s,220.)+.20*pow(s,10.));else if(kind<1.5)c+=vec3(1.,.55,.18)*(.26*pow(s,7.)+.55*pow(s,160.));else c+=vec3(.9,.35,.25)*.30*pow(s,7.);
   if(kind>1.5){vec2 g=vec2(atan(q.x,q.z)*46.,e*74.);vec2 id=floor(g);float r=h21(id+7.);vec2 o=fract(g)-.5-.6*(vec2(h21(id+1.),h21(id+2.))-.5);c+=vec3(.85,.92,1.)*smoothstep(.12,.0,length(o))*step(.90,r)*(.4+1.2*h21(id+3.))*smoothstep(.22,.5,e);}
   if(kind<1.5)c+=vec3(3.,2.2,1.2)*smoothstep(kind<.5?.9992:.9986,kind<.5?.9997:.9990,s);
   if(kind<.5){vec2 w2=normalize(q.xz+1e-5);vec3 p=vec3(w2*3.1,e*6.4)+40.+seed+tick;vec3 to=vec3(normalize(sun.xz)*.5,.75)*.20;float bank=smoothstep(.0,.05,e)*(1.-smoothstep(.16,.62,e));
    float a=f3(p*1.25)+.25*f3(p*4.3)-.10,b=f3((p+to)*1.25)+.25*f3((p+to)*4.3)-.10,t=mix(.90,.55,bank),w=smoothstep(t,t+.13,a);
    c=mix(c,mix(under,cloud*1.16,clamp(.55+(a-b)*3.2+.25*(e*4.),0.,1.)),w*.94);}
   else{ // long torn evening clouds, lit from below
    vec2 u=q.xz/(e+.16);vec3 p=vec3(u.x*.55+seed,u.y*1.5,tick*2.+seed);float n=f3(p*1.15),m=f3(p*1.15+vec3(0.,.22,0.)),w=smoothstep(.50,.72,n)*smoothstep(.02,.12,e)*(1.-smoothstep(.55,.95,e)),glow=clamp(.35+(n-m)*4.5+.5*pow(s,3.),0.,1.);
    c=mix(c,mix(under,cloud*(kind<1.5?1.18:.95),glow),w*.86);}
   c=mix(fogc,c,smoothstep(-.02,.05,e));gl_FragColor=vec4(c,1.);}`}),[time])
 m.uniforms.tick.value=f*.00016;return <mesh position={[cam.position.x,cam.position.y,cam.position.z]} material={m} frustumCulled={false} renderOrder={-10}><sphereGeometry args={[FAR*.8,48,32]}/></mesh>}
export function Light({time,at,sun=null}:any){const c=TIME[time],[x,y,z,r]=at,L=(sun||c.sun) as [number,number,number],l=Math.hypot(...L),d=L.map(v=>v/l),target=useMemo(()=>new T.Object3D(),[]);target.position.set(x,y,z)
 return <><Air kind={c.air} power={c.env} fog={[c.fog,c.haze[0],c.haze[1]]}/><hemisphereLight args={c.fill as any}/><primitive object={target}/>
  <directionalLight key={r} target={target} position={[x+d[0]*r*4,y+d[1]*r*4,z+d[2]*r*4]} intensity={c.power} color={c.key} castShadow shadow-mapSize={[4096,4096]} shadow-bias={-.0006} shadow-normalBias={r*.0022} shadow-radius={2.5} shadow-camera-left={-r} shadow-camera-right={r} shadow-camera-top={r} shadow-camera-bottom={-r} shadow-camera-near={.1} shadow-camera-far={r*9}/></>}
