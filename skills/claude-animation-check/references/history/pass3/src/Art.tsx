import React,{useMemo,useLayoutEffect} from 'react';
import * as T from 'three';
export function paint(w:number,h:number){
 const el=document.createElement('canvas');el.width=w;el.height=h;
 const g=el.getContext('2d')!;g.lineCap='round';g.lineJoin='round';
 const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=4;
 return {g,tex};
}
const ink='#261c28';
export function drawPerson(g:CanvasRenderingContext2D,who:string,f:number,act:string,pass:number){
 const guard=who==='guard',boss=who==='boss',worker=who==='worker';
 const walking=act==='walk'||act==='run',t=f*(act==='run'?.46:.28),cycle=walking?Math.sin(t):0;
 const lean=act==='sift'?.16:act==='run'?.14:act==='tip'?-.035:.018*Math.sin(f*.08);
 const line=pass===1?6:pass===2?10:9;
 const fill=(color:any,width=line,stroke=ink)=>{if(color){g.fillStyle=color;g.fill()}if(width){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}};
 const path=(d:string,color:any=null,width=line,stroke=ink)=>{const p=new Path2D(d);if(color){g.fillStyle=color;g.fill(p)}if(width){g.lineWidth=width;g.strokeStyle=stroke;g.stroke(p)}};
 const oval=(x:number,y:number,a:number,b:number,color:any,width=0,rot=0)=>{g.beginPath();g.ellipse(x,y,a,b,rot,0,Math.PI*2);fill(color,width)};
 const grad=(x:number,y:number,a:number,b:number,...colors:string[])=>{const v=g.createLinearGradient(x,y,a,b);colors.forEach((s,j)=>v.addColorStop(j/(colors.length-1),s));return v};
 g.clearRect(0,0,920,1100);g.save();g.translate(455,1047);
 const bob=walking? -Math.abs(cycle)*22:Math.sin(f*.094)*3;
 for(const s of [-1,1]){
  let ex=s*65+s*cycle*119,ey=-8-Math.max(0,s*Math.cos(t))*(walking?60:0);
  path('M'+(s*55)+' '+(-295+bob)+' Q'+(s*72+s*cycle*45+12)+' -145 '+ex+' '+ey+' l32 3',null,22);
 }
 g.translate(0,bob);g.rotate(lean);
 const uniform=worker?['#ffdf89','#ffab31','#dc6816']:guard?['#c8e4ff','#6485ac','#354b71']:['#ff9f7a','#b63732','#721e2b'];
 const suit=grad(-159,-538,177,-380,...uniform);
 path('M-124 -596 Q-194 -451 -156 -329 C-119 -245 114 -252 151 -319 Q188 -407 115 -584 Z',suit,line+4);
 path('M-139 -366 Q-78 -258 153 -347 Q145 -269 -13 -274 Q-133 -270 -139 -366','#41182a44',0);
 path('M-119 -521 L-79 -325 M93 -525 L113 -326',null,worker?23:0,'#fff0b1');
 path('M-98 -541 L-45 -465 L0 -515 L53 -461 L107 -544','#fff7e8',6);
 if(!worker)path('M-19 -512 L3 -483 L-16 -368 L13 -341 L39 -372 L19 -487 L35 -513Z','#2a293e',5);
 for(let a=0;a<3;a++)oval(worker?9:-40,-431+a*50,8,8,'#fff6dd',4);
 path('M53 -443 L126 -448 L129 -388 Q94 -361 55 -381Z',suit,4);
 if(guard)path('M85 -466 l11 20 25 3 -18 16 5 23 -22 -11 -21 11 4 -23 -17 -16 24 -3Z','#ffd25d',4);
 path('M-140 -475 Q-153 -405 -134 -385',null,8,'#ffffff6b');
 for(let s of [-1,1]){
  if((worker && act!=="stand")||act==="magnet"||act==="sift")continue;
  let x=s*215,y=-287;
  if(worker && act!=='stand'){x=s<0?144:195;y=act==='tip'?-634:-289}
  if(act==='sift'){x=160+s*97;y=-396+Math.cos(f*.27)*26}
  if(act==='magnet'){x=191+s*71;y=-454+Math.sin(f*.18)*26}
  if(act==='run'){x=s*(190+cycle*38);y=-528+s*cycle*110}
  if(act==='yell'||act==='shock'){x=s*269;y=-628+Math.sin(f*.28)*19}
  if(act==='suspect'){x=s<0?12:151;y=s<0?-534:-338}
  let joint=s<0?-212:194;
  path('M'+(s*121)+' -491 Q'+joint+' '+(y+45)+' '+x+' '+y,null,22);oval(x,y,25,25,ink);
 }
 g.translate(0,-673+Math.sin(f*.1)*4);g.rotate(act==='suspect'?-.18:act==='sift'?.22:cycle*.055);
 let skin=grad(20,-92,-30,170,'#fffcf4','#fff9f3','#e5d8e7');
 path('M-181 -73 C-198 -184 -105 -211 5 -209 C154 -211 202 -128 190 10 C187 134 101 192 -5 188 C-145 182 -213 97 -181 -73Z',skin,line+6);
 path('M-180 -22 Q-152 119 -33 145 Q84 171 172 68 Q126 184 -1 185 Q-156 176 -180 -22','#88658c28',0);
 if(worker){
  path('M-180 -5 Q-235 -171 -99 -211 Q-48 -246 66 -193 Q202 -176 183 -23 L148 -86 Q56 -34 -63 -102 Q-85 -24 -140 -31 L-145 -70Z',grad(-160,-163,122,15,'#7a472e','#412131','#351b26'),9);
  path('M-206 -117 C-206 -338 197 -344 197 -120Z',grad(-159,-249,78,-90,'#ffdf72','#ffa819','#db6b12'),11);
  path('M-57 -145 Q-71 -297 -8 -292 L48 -291 Q7 -262 15 -135Z','#ffbf38',7);
  path('M-218 -145 Q-68 -125 196 -151 Q252 -128 221 -109 Q42 -68 -206 -102Z','#ffad24',9);
  path('M-165 -175 Q-149 -230 -103 -238 M-163 -126 L-87 -122',null,10,'#fff4ad');
 } else if(guard){
  path('M-178 -78 L-228 -190 Q-208 -256 2 -257 Q202 -260 233 -187 L176 -74Z',grad(10,-260,0,-70,'#63789c','#23314d','#111727'),12);
  path('M-178 -120 Q-17 -98 179 -126 L172 -90 L-177 -87Z','#f7be38',6);
  path('M-185 -90 Q0 -67 181 -92 Q141 -20 -5 -24 Q-167 -32 -185 -90Z','#24202c',8);
  path('M-38 -196 Q-5 -221 38 -196 Q45 -130 1 -129 Q-43 -137 -38 -196Z','#ffcf55',6);
  path('M-5 -192 l6 9 14 3 -11 8 1 11 -11 -6 -10 6 3 -11 -10 -8 12 -3Z','#885628',0);
 } else {
  path('M-182 16 Q-256 -127 -154 -166 Q-128 -279 24 -209 Q154 -266 194 -120 L186 -13 L126 -84 Q31 -64 -45 -122 Q-51 -49 -130 -69Z',grad(-191,-176,65,0,'#f5efdd','#c6bbc0','#856d69'),11);
  path('M-111 -140 Q-70 -202 -31 -167',null,10,'#fff9de');
 }
 const blink=[8,52,106,145,202,255,312,370,412,478,541].reduce((a,k)=>Math.min(a,Math.abs(f-k-(worker?4:boss?-3:0))),999);
 const wide=act==='shock'||act==='yell'||act==='run'||act==='tip'||act==='magnet';
 let gaze=worker?25:7;
 for(let s of [-1,1]){
  const x=s*65+gaze,y=11;
  if(blink<1) path('M'+(x-30)+' 10 h60',null,12);
  else if(wide){oval(x,y,46,blink===1?21:48,'#fffcf6',8);oval(x+8,y+2,15,blink===1?6:17,ink);}
  else{oval(x,y+7,19,blink===1?7:29,ink);path('M'+(x-35)+' -5 q34 -7 70 0',null,11);}
  if(!worker || act==='stand')path('M'+(x-32)+' '+(-48-(boss?-s*13:0))+' q31 -12 62 '+(boss?-s*21:4),null,13);
  if(boss){oval(x,y,58,56,null,7)}
 }
 if(boss)path('M-5 8 h17',null,8);
 g.save();g.translate(gaze,0);
 if(guard){
  path('M0 68 C-40 25 -77 92 -103 55 Q-101 118 -3 91 Q79 121 109 57 Q77 89 38 58 Q16 49 0 68Z','#58423e',7);
 }
 const speak=boss&&f>=473&&f<549;
 if(speak&&f%7<2)oval(0,103,20,14,ink);
 else if(act==='yell'||act==='shock'||act==='tip'||act==='run'){
  const y=guard?116:94;g.translate(0,y);oval(0,0,46,act==='shock'?39:31,ink);
  if(speak||worker)oval(1,14,28,10,'#f27789');
  if(speak)path('M-33 -15 h63 l-8 9 h-47Z','#fff6e7',0)
 }else if(worker){
  path('M-54 74 Q-4 86 62 63 Q36 128 -32 103 Z','#fffcf5',9);
  path('M-18 82 v20 M13 78 v22 M39 75 v13',null,5)
 }else if(!guard)path('M-39 99 Q-4 70 45 101',null,10);
 g.restore();g.restore();
}
export function Person({who,f,act,pass,x,z,flip=false,scale=1}:any){
 const art=useMemo(()=>paint(920,1100),[]);
 drawPerson(art.g,who,f,act,pass);art.tex.needsUpdate=true;
 return <group position={[x,0,z]} scale={[flip?-scale:scale,scale,scale]}>
  <mesh position={[0,1.08,0]}><planeGeometry args={[1.84,2.2]}/><meshBasicMaterial map={art.tex} transparent side={T.DoubleSide} alphaTest={.02} toneMapped={false} /></mesh>
 </group>
}
