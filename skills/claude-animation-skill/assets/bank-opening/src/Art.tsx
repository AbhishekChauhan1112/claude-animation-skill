import {pose,ease} from './Acting';
import React,{useMemo,useLayoutEffect} from 'react';
import * as T from 'three';
export function paint(w:number,h:number){
 const el=document.createElement('canvas');el.width=w;el.height=h;
 const g=el.getContext('2d')!;g.lineCap='round';g.lineJoin='round';
 const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 return {g,tex};
}
import voice from './voice.json';
const ink='#231728';
export function drawPerson(g:CanvasRenderingContext2D,who:string,f:number,act:string,pass:number,head=false){
 const guard=who==='guard',boss=who==='boss',worker=who==='worker';
 const walking=act==='walk'||act==='run',run=act==='run',t=(f)*(run?Math.PI/8:Math.PI/14),cycle=walking?Math.sin(t):0;
 const {lean,bob,tilt,turn,look,lift,squint}=pose(f,who,act);
 const step=(a:number,b:number)=>Math.min(1,Math.max(0,(f-a)/(b-a)));
 const shock=act==='shock',age=f-(f<284?250:353);
 const line=7;
 const fill=(color:any,width=line,stroke=ink)=>{if(color){g.fillStyle=color;g.fill()}if(width){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}};
 const path=(d:string,color:any=null,width=line,stroke=ink)=>{const p=new Path2D(d);if(color){g.fillStyle=color;g.fill(p)}if(width){g.lineWidth=width;g.strokeStyle=stroke;g.stroke(p)}};
 const oval=(x:number,y:number,a:number,b:number,color:any,width=0,rot=0)=>{g.beginPath();g.ellipse(x,y,a,b,rot,0,Math.PI*2);fill(color,width)};
 const grad=(x:number,y:number,a:number,b:number,...colors:string[])=>{const v=g.createLinearGradient(x,y,a,b);colors.forEach((s,j)=>v.addColorStop(j/(colors.length-1),s));return v};
 g.clearRect(0,0,920,1100);g.save();g.translate(455,1047)
 g.translate(0,bob-80);g.rotate(lean)
 if(!head){
 const arm=55*Math.cos(t)
 path('M-117 -498 Q-226 -399 -206 '+(-270+arm),null,20)
 oval(-206,-270+arm,24,25,ink)
 path('M-119 -587 Q-190 -474 -145 -304 C-105 -259 103 -262 148 -316 Q175 -450 107 -582Z',grad(-133,-411,150,-441,'#ffda64','#fa912c','#b7381c'),10)
 path('M-150 -341 Q-35 -290 148 -359 L147 -308 Q-13 -245 -147 -309Z','#833828',6)
 path('M-103 -535 L-29 -426 L6 -494 L66 -429 L112 -545','#fff4db')
 path('M-13 -505 L19 -505 L28 -480 L16 -462 L31 -348 L7 -321 L-14 -353 L-2 -467 L-21 -478Z','#126368',5)
 path('M59 -415 L126 -420 L124 -362 Q99 -345 61 -359Z','#ec7620',4)
 path('M72 -412 l-2 -30 13 -2 2 30','#39485a',4)
 path('M-124 -488 Q-144 -438 -130 -388',null,8,'#fff3b5')
 for(let k=0;k<3;k++)oval(-55,-407+35*k,6,6,'#fddf91',3)
 path('M-129 -514 Q-4 -387 138 -524 L126 -477 Q22 -376 -139 -481Z','#61131852',0)
 g.setLineDash([5,4])
 path('M-138 -328 Q-8 -284 145 -341 M65 -410 L118 -414 L116 -368 Q99 -352 68 -365',null,2,'#ffcf74')
 g.setLineDash([])
 path('M-120 -519 L-86 -456 L-98 -442 L-57 -374 M117 -511 L89 -463 L110 -452 L91 -431',null,3,'#a04724')
 path('M-118 -516 L-83 -456 L-95 -442 L-56 -381 M67 -403 L123 -407',null,2,'#ffe49b')
 for(let k=0;k<4;k++)path('M'+(-6+k*1.6)+' '+(-396-k*14)+' l21 -15',null,3,'#5bb49c')
 for(let j=0;j<10;j++)path('M'+(-133+j*3)+' '+(-345+j*1.5)+' l4 -9',null,1.4,'#aa5535')
 oval(92,-391,5,5,'#fcbe53',2)
 path('M123 -485 Q180 -375 228 -410',null,21)
 }else{
 g.translate(turn*.33,-651+Math.sin(f*.1)*4-9*Math.sin(tilt*4));g.rotate(tilt);g.scale(.94,.94)
 oval(0,0,183,184,grad(-60,-64,90,168,'#fffcf5','#fff7f0','#d7c6de'),13)
 path('M-177 13 Q-157 160 17 155 Q122 149 179 41 Q151 182 0 183 Q-152 175 -177 13','#74496645',0)
 path('M-176 -20 Q-230 -156 -112 -192 Q-42 -232 47 -202 Q138 -241 180 -127 L199 -129 Q195 -84 171 -47 Q147 -52 125 -101 Q80 -53 3 -76 L47 -104 Q-34 -54 -119 -92 L-136 -35Z',grad(-20,-213,10,-56,'#d47538','#8d3c20','#432131'),10)
 path('M-139 -124 Q-81 -192 13 -174 M-103 -122 Q-52 -154 -11 -151 M78 -157 Q124 -161 151 -125',null,7,'#ffc277')
 path('M-179 -24 L-141 -35 L-131 -85 M113 -99 Q139 -128 144 -151 M-98 -89 Q-33 -82 27 -122',null,4)
 for(let j=0;j<5;j++){
  g.save();g.translate(j*6,-j*4)
  path('M-156 -98 Q-113 -163 -52 -155 M78 -133 Q117 -149 140 -117',null,1.8,j%2?'#8b392a':'#fda75d')
  g.restore()
 }
 g.translate(turn,0)
 for(let s of [-1,1]){
  let x=62*s
  g.save();g.translate(x,-30-(s<0?lift:0));g.rotate(s*-.16)
  path('M-35 0 Q-9 -11 34 -5',null,12);g.restore()
  if(squint>.75)path('M'+(x-18)+' 20 h36',null,7)
  else {oval(x+look,15+step(51,65)*14,13,24*(1-squint),ink);oval(x+look-4,9+step(51,65)*14,3,4,'#fff')}
 }
 let grin=ease(30,52,f)*15;
 path('M-29 86 Q3 '+(96+grin)+' 36 '+(86-grin),null,8)
 path('M-100 54 l-6 11 m16 -10 l-6 10 M99 54 l-6 10 m17 -10 l-6 10',null,3,'#e8957d')
 }
 g.restore()
}
function Shell({who,f,act,pass,head}:any){
 const {lean,bob,turn,tilt}=pose(f,who,act);
 const art=useMemo(()=>{
  const size=head?1.5:1;
  const canvas=paint(920*size,1100*size);
  canvas.g.scale(size,size);return canvas
 },[head]);
 const geo=useMemo(()=>new T.PlaneGeometry(1.84,2.2,138,165),[]);
 const pos=geo.attributes.position,uv=geo.attributes.uv;
 const cos=Math.cos(lean),sin=Math.sin(lean);
 const cx=head?turn*.33:0,cy=head?-651+Math.sin(f*.1)*4-9*Math.sin(tilt*4):-432;
 for(let i=0;i<pos.count;i++){
  const x=uv.getX(i)*920-455,y=(1-uv.getY(i))*1100-967-bob;
  let u=x*cos+y*sin-cx,v=-x*sin+y*cos-cy;
  const width=head?(who==='worker'?167:185):164;
  const radial=u*u/(width*width)+v*v/(head?39500:31800);
  const bulge=Math.pow(Math.max(0,1-radial*.85),1.26);
  const zz=head?.067+.169*bulge+.018*Math.sin(u/106)*turn/34:.111*bulge;
  // Position ridges on the actor under the same tilt and turn as the artwork.
  let relief=0;
  if(head){
   const a=u/(who==='worker'?.8:who==='guard'?.92:.87),b=v/(who==='worker'?.77:who==='guard'?.84:.94);
   const X=a*Math.cos(tilt)+b*Math.sin(tilt),Y=b*Math.cos(tilt)-a*Math.sin(tilt);
   if(who==="guard"){
    const visor=who==='worker'?-107:-62;
    relief=.052*Math.exp(-(((Y-visor+X*X*.00045)/32)**2))*Math.max(0,1-X*X/44000);
    if(who==='guard')relief+=.027*Math.exp(-(((Y-78)/25)**2+((X-turn)/85)**2));
   }else{
    const lens=(Math.abs(X-turn*.7)-65)/58;
    relief=.022*Math.exp(-(((Y+115)/37)**2))*Math.max(0,1-X*X/30000);
   }
  }else{
   relief=.011*Math.exp(-(((v-107)/18)**2))*Math.max(0,1-u*u/26800);
  }
  pos.setZ(i,zz+relief);
 }
 pos.needsUpdate=true;geo.computeVertexNormals();
 drawPerson(art.g,who,f,act,pass,head);art.tex.needsUpdate=true;
 const light=useMemo(()=>new T.MeshBasicMaterial({map:art.tex,alphaToCoverage:true,alphaTest:.29,side:T.DoubleSide,toneMapped:false}),[art]);
 light.onBeforeCompile=shader=>{
  shader.vertexShader='varying vec3 curved;\n'+shader.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n curved=normalize(normalMatrix*normal);');
  shader.fragmentShader='varying vec3 curved;\n'+shader.fragmentShader.replace('#include <opaque_fragment>', `
    vec3 n=normalize(curved);
    float key=dot(n,normalize(vec3(-.65,.88,.46)));
    float band=smoothstep(-.085,.07,key);
    float rim=pow(max(0.,1.-abs(n.z)),2.);
    outgoingLight*=mix(vec3(.57,.57,.72),vec3(1.07,1.035,.97),band)*(.95+.13*key);
    outgoingLight+=vec3(.19,.14,.08)*rim*band;
    #include <opaque_fragment>
  `);
 };
 return <mesh position={[0,1.08,0]} geometry={geo} material={light} castShadow/>
}
export function Person({who,f,act,pass,x,z,flip=false,scale=1}:any){
 return <group position={[x,0,z]} scale={[flip?-scale:scale,scale,scale]}>
 {[false,true].map(head=><Shell key={String(head)} {...{who,f,act,pass,head}}/>)}
 </group>
}
