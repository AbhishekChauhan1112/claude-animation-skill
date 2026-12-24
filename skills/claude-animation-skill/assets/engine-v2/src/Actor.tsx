// Bank drawing conventions on a normalized curved patch with a single origin.
import React,{useMemo} from 'react'
import * as T from 'three'
import {faceRadius,faceDistance} from './face.mjs'
import {art,ink} from './paint'
import {pose,shellFrame,leg} from './motion.mjs'
const gold='#ffca55',snow='#fff9ee'
function paintActor(a,cast,p,head,night){
 const {g,grad,path,box,oval,glow}=a
 const skipper=cast.style==='skipper',kid=cast.style==='boy'
 g.clearRect(0,0,768,768);g.save();g.translate(384,384);g.scale(1.5,1.5)
 if(!head){
 path('M-108 -124 Q-190 -73 -146 118 Q-8 159 146 116 Q182 -84 95 -124Z',grad(-153,0,153,50,'#fbc679',cast.coat,cast.coat,'#211936'),10)
 path('M-148 81 Q-8 124 149 81 L148 116 Q27 165 -145 116Z','#572c2a',7)
 path('M-124 -61 Q-45 78 118 -52 L86 -134 L-91 -134Z','#17143579',0)
 path('M-107 -102 L-38 40 L0 -22 L41 40 L111 -107',cast.accent,6)
 path('M0 -41 L-5 97 M-137 91 Q0 133 144 91',null,3,'#120f21')
 g.setLineDash([5,4]);path('M-141 106 Q0 143 140 105 M-130 -42 Q-145 26 -132 72 M103 -51 L52 45',null,2.4,'#fed790');g.setLineDash([])
 box(-25,101,50,28,gold,5);box(-14,108,28,13,ink)
 for(let i of [-1,1])for(let k=0;k<2;k++){oval(51*i,54+k*25,8,8,gold,3);oval(51*i-2,51+k*25,3,2,snow)}
 path('M-90 -86 Q-12 -16 98 -84 L43 -15 L14 -3 L29 63 L-6 44 L-12 1 L-92 -28Z',kid?'#11755f':'#c6382c',5)
 path('M-69 -53 Q-26 -26 22 -30 M3 -10 L11 27',null,4,'#ff9351')
 }else{
 // Keep the original head bounds and expression coordinates. Only the contour changes.
 const face=new Path2D()
 face.roundRect(-183,-184,366,368,{x:183*faceRadius,y:184*faceRadius})
 g.save()
 g.fillStyle=grad(-85,-70,86,168,'#fffef7','#fff8ed','#d5c8de')
 g.fill(face)
 g.clip(face)
 path('M-183 13 Q-157 160 17 155 Q122 149 183 41 V190 H-183Z','#74496645',0)
 g.restore()
 g.strokeStyle=ink
 g.lineWidth=12
 g.stroke(face)
 if(skipper){
 path('M-181 13 Q-173 74 -116 77 Q-41 28 3 58 Q63 28 133 75 L177 22 Q188 110 122 149 L124 165 L82 159 Q33 210 -1 209 L-44 190 L-43 202 Q-173 159 -181 13Z',grad(-100,72,88,178,'#fffbe0','#fffbed','#aeabc5'),9)
 path('M-131 103 Q-106 143 -82 144 M-85 137 L-61 154 M16 172 L49 151 M55 160 L85 134',null,4,'#afa2b8')
 }
 if(skipper||cast.style==='bowler'){
 path('M-164 -71 Q-251 -147 -157 -184 Q-53 -221 77 -210 Q235 -203 164 -74Z',grad(-103,-221,49,-79,'#8796bb',skipper?'#25416b':'#924a28','#14172d'),11)
 path('M-158 -106 Q-17 -134 154 -109 L158 -62 Q11 -95 -158 -59Z',grad(-140,0,151,0,'#e08631','#fff48f','#bd5b1b'),7)
 path('M-171 -60 Q-57 -102 162 -70 Q131 -31 32 -43 Q-119 -53 -171 -60Z','#23152a',9)
 path('M-164 -131 Q-153 -167 -65 -182 M-144 -124 Q-134 -144 -108 -153',null,4,'#ffd38f')
 if(skipper){
 oval(0,-129,40,42,'#18233c',5,gold);oval(0,-149,7,7,null,4,gold)
 path('M0 -140 V-104 M-14 -136 H14 M-23 -122 Q-11 -83 24 -122 M-27 -114 L-24 -124 L-15 -120 M16 -121 L25 -125 L25 -115',null,5,gold)
 }
 }else if(kid){
 path('M-176 -20 Q-230 -156 -112 -192 Q-42 -232 47 -202 Q138 -241 180 -127 L199 -129 Q195 -84 171 -47 Q147 -52 125 -101 Q80 -53 3 -76 L47 -104 Q-34 -54 -119 -92 L-136 -35Z',grad(-20,-213,10,-56,'#e88934','#8d3c20','#432131'),10)
 path('M-139 -124 Q-81 -192 13 -174 M-103 -122 Q-52 -154 -11 -151 M78 -157 Q124 -161 151 -125',null,7,'#ffc277')
 }else{
 path('M-175 48 Q-238 -177 -61 -204 Q171 -244 183 -47 L166 46 Q122 -105 15 -89 Q-111 -87 -175 48Z',grad(-136,-171,97,-51,'#ff9e44','#cc3b36','#742044'),10)
 for(let i=-5;i<=5;i++)oval(i*27,-131+.48*i*i*3,5,6,'#ffdc92')
 }
 g.translate(260*p.look,0)
 for(let s of [-1,1]){
 const x=s*66
 g.save();g.translate(x,-18-(p.surprised?12:p.grin*5));g.rotate(-s*(p.surprised?-.26:.25-.20*p.grin))
 path('M-32 0 Q-5 -12 31 -3',null,12);g.restore()
 const y=14+p.down*171
 if(p.blink>.78||p.grin>.93)path('M'+(x-19)+' '+y+' q18 -20 39 0',null,8)
 else{oval(x+p.look*223,y,14,(p.surprised?28:22)*(1-p.blink),ink);oval(x+p.look*223-4,y-7,4,5,'white')}
 for(let j=0;j<2;j++)path('M'+(x*1.67+j*10)+' 48 l-5 10',null,3,'#e58764')
 }
 if(p.surprised)oval(0,95,14,21,ink)
 else if(p.grin>.56){path('M-46 94 Q-6 104 48 89 Q7 181 -46 94',ink,5);path('M-17 121 Q-4 111 16 120',null,8,'#f28a7c')}
 else path('M-29 99 Q0 '+(85+p.grin*50)+' 34 97',null,8)
 if(skipper)path('M0 68 C-28 44 -52 98 -98 65 Q-73 115 0 87 Q72 118 102 66 C45 98 32 44 0 68',snow,7)
 }
 g.globalCompositeOperation='source-atop'
 if(night)box(-256,-256,512,512,'#4261c32e')
 glow(-208,-120,272,night?'#ffc05e83':'#ffc24f68')
 g.restore();a.tex.needsUpdate=true
}
function Shell({cast,p,head,night}){
 const a=useMemo(()=>art(768,768),[])
 paintActor(a,cast,p,head,night)
 const rig=shellFrame(p,head)
 const geo=useMemo(()=>{
  const m=new T.PlaneGeometry(1.68,1.68,64,64),pos=m.attributes.position
  for(let i=0;i<pos.count;i++){
   const x=pos.getX(i)/rig.rx,y=pos.getY(i)/rig.ry
   const radial2=head?faceDistance(x,y)**2:x*x+y*y
   const dome=Math.pow(Math.max(0,1-.85*radial2),1.26)
   pos.setZ(i,rig.depth*dome+(head?.036*Math.exp(-(((y-.4)/.18)**2))*Math.max(0,1-x*x):0))
  }
  m.computeVertexNormals();return m
 },[head])
 const mat=useMemo(()=>{
 const m=new T.MeshBasicMaterial({map:a.tex,alphaTest:.42,side:T.DoubleSide,toneMapped:false})
 m.onBeforeCompile=shader=>{
 shader.vertexShader='varying vec3 curved;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n curved=normalize(normalMatrix*normal);')
 shader.fragmentShader='varying vec3 curved;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
 vec3 n=normalize(curved);
 float key=dot(n,normalize(vec3(-.65,.88,.46)));
 float band=smoothstep(-.085,.07,key);
 float rim=pow(max(0.,1.-abs(n.z)),2.);
 outgoingLight*=mix(vec3(.57,.57,.72),vec3(1.07,1.035,.97),band)*(.95+.13*key);
 outgoingLight+=vec3(.19,.14,.08)*rim*band;
 #include <opaque_fragment>`)
 };return m},[])
 return <mesh position={rig.center} scale={rig.scale} rotation-z={rig.rotation} geometry={geo} material={mat}/>
}
// Camera-facing ink strip along a spatial Bezier. Width is independent of tessellation.
function Ribbon({a,b,c,width=.034}){
 const geo=useMemo(()=>new T.PlaneGeometry(1,1,1,18),[])
 const curve=new T.QuadraticBezierCurve3(...[a,b,c].map(v=>new T.Vector3(...v)))
 const pos=geo.attributes.position
 for(let j=0;j<=18;j++){
  const v=curve.getPoint(j/18),t=curve.getTangent(j/18),k=width/2/Math.max(.001,Math.hypot(t.x,t.y))
  for(let i=0;i<2;i++)pos.setXYZ(2*j+i,v.x+(2*i-1)*t.y*k,v.y-(2*i-1)*t.x*k,v.z)
 }
 pos.needsUpdate=true;geo.computeBoundingSphere()
 return <mesh geometry={geo}><meshBasicMaterial side={T.DoubleSide} color={ink}/></mesh>
}
export function Actor({cast,s,f,i=0,seated=false,position=[0,0,0],scale=1}:any){
 const p=pose(s,f,i),night=s.light==='night'
 const time=f-s.start
 return <group position={[position[0]+(p.walk?time*p.speed:0),position[1],position[2]]} scale={scale}>
 {[false,true].map(h=><Shell key={String(h)} cast={cast} p={p} head={h} night={night}/>)}
 {[-1,1].map(side=>{
 const a=p.shoulder(side),b=p.wrist(side)
 const {hip,knee,foot}=leg(p,time,side,scale)
 return <group key={side}>
 <Ribbon a={a} b={[(a[0]+b[0])*.5+side*(seated?.19:.105),Math.min(a[1],b[1])-.045,Math.max(.21,b[2])]} c={b}/>
 <mesh position={b} scale={[.065,.067,.066]}><sphereGeometry args={[1,18,12]}/><meshStandardMaterial color={ink}/></mesh>
 {[-1,0,1].map(j=><mesh key={j} position={[b[0]+j*.029,b[1]-.031,b[2]+.053]} scale={[.018,.036,.021]}><sphereGeometry args={[1,10,7]}/><meshBasicMaterial color={ink}/></mesh>)}
 <Ribbon a={hip} b={[(hip[0]+knee[0])/2,(hip[1]+knee[1])/2,knee[2]]} c={knee}/>
 <mesh position={knee}><sphereGeometry args={[.018,10,6]}/><meshBasicMaterial color={ink}/></mesh>
 <Ribbon a={knee} b={[(knee[0]+foot[0])/2,(knee[1]+foot[1])/2,foot[2]]} c={foot}/>
 <mesh position={foot} scale={[.081,.052,.125]}><sphereGeometry args={[1,18,10]}/><meshStandardMaterial color="#39212a"/></mesh>
 {[0,1,2].map(j=><mesh key={j} position={[foot[0],foot[1]+.048-j*.009,foot[2]+.04+j*.022]}><boxGeometry args={[.072,.008,.013]}/><meshBasicMaterial color={gold}/></mesh>)}
 </group>})}
 </group>
}
