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
export function drawPerson(g:CanvasRenderingContext2D,who:string,f:number,act:string,pass:number){
 const guard=who==='guard',boss=who==='boss',worker=who==='worker';
 const walking=act==='walk'||act==='run',run=act==='run',t=(f-(run?462:99))*(run?Math.PI/8:Math.PI/13),cycle=walking?Math.sin(t):0;
 const lean=act==='sift'?.075:run?.12:act==='tip'?.07:.012*Math.sin(f*.08);
 const line=7;
 const fill=(color:any,width=line,stroke=ink)=>{if(color){g.fillStyle=color;g.fill()}if(width){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}};
 const path=(d:string,color:any=null,width=line,stroke=ink)=>{const p=new Path2D(d);if(color){g.fillStyle=color;g.fill(p)}if(width){g.lineWidth=width;g.strokeStyle=stroke;g.stroke(p)}};
 const oval=(x:number,y:number,a:number,b:number,color:any,width=0,rot=0)=>{g.beginPath();g.ellipse(x,y,a,b,rot,0,Math.PI*2);fill(color,width)};
 const grad=(x:number,y:number,a:number,b:number,...colors:string[])=>{const v=g.createLinearGradient(x,y,a,b);colors.forEach((s,j)=>v.addColorStop(j/(colors.length-1),s));return v};
 g.clearRect(0,0,920,1100);g.save();g.translate(455,1047);
 const bob=walking?-Math.abs(cycle)*17:Math.sin(f*.094)*3;
 for(const s of [-1,1]){
  const phase=((t/Math.PI+(s>0?1:0))%2+2)%2, u=Math.max(0,phase-1);
  const reach=run?112:78;
  let ex=s*52+(walking?reach*(phase<1?1-2*phase:-1+2*u*u*(3-2*u)):0),ey=-10-(walking?Math.sin(u*Math.PI)*76:0);
  path('M'+(s*54)+' '+(-353+bob)+' Q'+(s*52+30+cycle*25)+' '+(-164+ey)+' '+ex+' '+ey+' l31 2',null,18);
  oval(ex+14,ey,27,10,ink);
 }
 g.translate(0,bob-80);g.rotate(lean);
 const uniform=worker?['#ffde44','#ffb21b','#d56112']:guard?['#76cdff','#2871ba','#142e6b']:['#ff9f7a','#b63732','#721e2b'];
 const suit=grad(-159,-538,177,-380,...uniform);
 path('M-124 -596 Q-194 -451 -156 -329 C-119 -245 114 -252 151 -319 Q188 -407 115 -584 Z',suit,line+4);
 path('M-139 -366 Q-78 -258 153 -347 Q145 -269 -13 -274 Q-133 -270 -139 -366','#41182a44',0);
 path('M-119 -521 L-79 -325 M93 -525 L113 -326',null,worker?23:0,'#fff0b1');
 path('M-98 -541 L-45 -465 L0 -515 L53 -461 L107 -544','#fff7e8',6);
 if(!worker)path('M-19 -512 L3 -483 L-16 -368 L13 -341 L39 -372 L19 -487 L35 -513Z','#2a293e',5);
 for(let a=0;a<3;a++)oval(worker?9:-40,-431+a*50,8,8,'#fff6dd',4);
 path('M53 -443 L126 -448 L129 -388 Q94 -361 55 -381Z',suit,4);
 if(guard){
 g.fillStyle='#ffefb0';g.font='bold 28px serif';g.fillText('12',-106,-384);
 path('M-123 -373 l26 11 M-124 -351 l18 6 M70 -367 l30 2 M56 -352 l37 4',null,4,'#194270');
 }
 if(guard)path('M85 -466 l11 20 25 3 -18 16 5 23 -22 -11 -21 11 4 -23 -17 -16 24 -3Z','#ffd25d',4);
 path('M-140 -475 Q-153 -405 -134 -385',null,8,'#ffffff6b');
 if(worker){
 path('M-137 -523 L-103 -536 L-76 -441 L71 -444 L83 -535 L113 -521 L112 -424 L161 -390 L152 -317 Q109 -249 -61 -275 Q-159 -285 -158 -374 L-111 -419Z',grad(-120,-490,120,-282,'#88cced','#3882bc','#163a73'),8);
 g.setLineDash([6,5]);path('M-148 -375 L-93 -409 L-91 -431 L91 -431 L98 -402 L148 -384 M-80 -394 L75 -398 L71 -342 Q0 -311 -77 -340Z',null,3,'#ffefb8');g.setLineDash([]);
 for(let a of [-96,90]){oval(a,-430,12,12,'#ffb214',4);oval(a-3,-432,4,4,'#fff9b0')}
 path('M-60 -387 l41 -6 4 32 -37 8Z','#d53b25',3);
 for(let j=0;j<5;j++)path('M'+(-65+j*10)+' '+(-390-j*1.4)+' l7 7 m-6 27 l7 7',null,3,'#fff1c1');
 for(let j=0;j<6;j++)path('M'+(112+j*4)+' '+(-366+j*3)+' l-10 18',null,2,'#254574');
 path('M-134 -378 q-6 27 7 37 M-111 -370 q-2 20 8 26 M98 -395 q-17 43 2 68',null,4,'#194269');
 }else{
 path('M-150 -337 Q-12 -320 155 -338 L147 -307 Q0 -285 -146 -310Z','#322339',5);
 path('M-24 -332 h43 v29 h-43Z','#edac39',4);
 path('M-97 -449 l35 22 -7 55 -40 -18Z',guard?'#123775':'#922638',4);
 for(let i=0;i<3;i++)path('M-97 '+(-421+i*11)+' l22 8',null,4,'#ffdd85');
 }
 for(const a of [-1,1]){
 oval(a*122,-478,24,25,worker?'#f7a513':guard?'#2463a7':'#aa1a31',5);
 path('M'+(a*122-15)+' -484 q15 -18 29 -2',null,3,'#ffe8be');
 }
 for(let s of [-1,1]){
  if((worker && act!=="stand")||act==="magnet"||act==="sift")continue;
  let x=s*215,y=-287;
  if(worker && act!=='stand'){x=s<0?144:195;y=act==='tip'?-634:-289}
  if(act==='sift'){x=160+s*97;y=-396+Math.cos(f*.27)*26}
  if(act==='magnet'){x=191+s*71;y=-454+Math.sin(f*.18)*26}
  if(act==='run'){x=s*(236+cycle*34);y=-499+s*cycle*117}
  if(act==='yell'||act==='shock'){x=s*244;y=(boss&&s<0?-521:-632)+Math.sin(f*.28)*27}
  if(act==='suspect'){x=s<0?12:151;y=s<0?-534:-338}
  if(guard&&f<99&&s>0){const u=Math.min(1,Math.max(0,(f-22)/19));x=212+72*u;y=-340-283*u}
  if(worker&&f>575&&s===-1){const u=Math.min(1,(f-575)/15);x=-223-35*u;y=-287-345*u+Math.sin(f*.46)*18}
  let joint=s<0?-212:194;
  path('M'+(s*121)+' -491 Q'+joint+' '+(y+45)+' '+x+' '+y,null,22);oval(x,y,25,25,ink);
 }
 g.translate(0,-651+Math.sin(f*.1)*4);g.scale(worker?.8:guard?.92:.87,worker?.77:guard?.84:.94);g.rotate(act==='suspect'?-.18:act==='sift'?.22:cycle*.055);
 for(let s of [-1,1]){oval(181*s,39,31,35,'#ffe0c4',7);oval(186*s,42,13,17,'#f4a782')}
 let skin=grad(20,-92,-30,170,'#fffcf4','#fff9f3','#e5d8e7');
 path('M-181 -73 C-198 -184 -105 -211 5 -209 C154 -211 202 -128 190 10 C187 134 101 192 -5 188 C-145 182 -213 97 -181 -73Z',skin,7);
 path('M-180 -22 Q-152 119 -33 145 Q84 171 172 68 Q126 184 -1 185 Q-156 176 -180 -22','#88658c28',0);
 path('M-174 53 Q-114 196 32 166 Q173 135 184 -33 Q218 170 20 193 Q-128 205 -174 53','#443047',0);
 if(!boss)path('M-158 -48 Q0 -8 166 -42 L169 -13 Q-41 3 -158 -48','#70365c22',0);
 if(guard&&act==='shock'){path('M128 26 q-24 42 0 47 Q151 69 128 26Z','#73ccff',4);oval(125,59,4,7,'#fff')}
 if(worker){for(const d of [-1,1])for(let j=0;j<3;j++)path('M'+(d*113+j*10)+' 46 l-5 10',null,3,'#f5a080')}
 if(worker){
  path('M-180 -5 Q-235 -171 -99 -211 Q-48 -246 66 -193 Q202 -176 183 -23 L148 -86 Q56 -34 -63 -102 Q-85 -24 -140 -31 L-145 -70Z',grad(-160,-163,122,15,'#7a472e','#412131','#351b26'),9);
  path('M-206 -117 C-206 -338 197 -344 197 -120Z',grad(-159,-249,78,-90,'#ff8262','#fa3927','#ab112c'),11);
  path('M-57 -145 Q-71 -297 -8 -292 L48 -291 Q7 -262 15 -135Z','#fa5135',7);
  path('M-218 -145 Q-68 -125 196 -151 Q252 -128 221 -109 Q42 -68 -206 -102Z','#d42323',9);
  path('M-165 -175 Q-149 -230 -103 -238 M-163 -126 L-87 -122',null,10,'#fff4ad');
  oval(13,-286,18,10,'#ba1324',5);
  g.setLineDash([5,6]);path('M-198 -113 Q12 -85 211 -119',null,3,'#ffc784');g.setLineDash([]);
 } else if(guard){
  path('M-178 -78 L-228 -190 Q-208 -256 2 -257 Q202 -260 233 -187 L176 -74Z',grad(10,-260,0,-70,'#63789c','#23314d','#111727'),12);
  path('M-178 -120 Q-17 -98 179 -126 L172 -90 L-177 -87Z','#f7be38',6);
  path('M-185 -90 Q0 -67 181 -92 Q141 -20 -5 -24 Q-167 -32 -185 -90Z','#24202c',8);
  path('M-38 -196 Q-5 -221 38 -196 Q45 -130 1 -129 Q-43 -137 -38 -196Z','#ffcf55',6);
  path('M-5 -192 l6 9 14 3 -11 8 1 11 -11 -6 -10 6 3 -11 -10 -8 12 -3Z','#885628',0);
  path('M-166 -77 Q-118 -40 -21 -40 M-167 -170 Q-148 -204 -98 -211',null,6,'#bacfea');
  for(let x of [-166,166])oval(x,-105,10,10,'#ffe79e',4);
 } else {
  path('M-182 16 Q-256 -127 -154 -166 Q-128 -279 24 -209 Q154 -266 194 -120 L186 -13 L126 -84 Q31 -64 -45 -122 Q-51 -49 -130 -69Z',grad(-191,-176,65,0,'#edaf69','#9a421d','#581237'),11);
  for(let k=0;k<4;k++)path('M'+(-112+k*32)+' -182 q24 -5 50 52',null,4,'#793426');
  path('M-111 -140 Q-70 -202 -31 -167',null,10,'#fff9de');
 }
 const blink=(worker?[119,177,408,597]:boss?[476,533]:[16,69,110,225,253,352,443,558]).reduce((a,k)=>Math.min(a,Math.abs(f-k)),999);
 const wide=act==='shock'||act==='yell'||act==='run'||(act==='magnet'&&f>341);
 const effort=worker&&act==='tip'&&f<444;
 let gaze=worker?(f>=557?32-60*Math.min(1,Math.max(0,(f-580)/6)):f<99?37:f<139?29:9):guard?(act==='shock'?-18:act==='magnet'?33-66*Math.min(1,Math.max(0,(f-297)/36)):28):f>534?-27:5;
 const down=act==='sift'||act==='magnet'||act==='suspect'||act==='tip';
 for(let s of [-1,1]){
  const x=s*65+gaze,y=11;
  if(worker&&f>=589&&s===1)path('M'+(x-30)+' 16 q30 -22 60 -3',null,12);
  else if(effort)path('M'+(x-s*28)+' -3 l'+(s*42)+' 21 l'+(-s*42)+' 18',null,10);
  else if(blink<1) path('M'+(x-30)+' 10 h60',null,12);
  else if(wide){oval(x,y,boss?33:44,blink===1?19:boss?34:45,'#fffcf6',boss?0:7);oval(x+gaze*.55,y+(down?20:3),15,blink===1?6:17,ink);}
  else{oval(x,y+(down?18:5),16,blink===1?7:29,ink);path('M'+(x-35)+' -5 q34 -7 70 0',null,11);}
  path('M'+(x-32)+' '+((boss?-65:-38)-(boss||effort?-s*11:guard?s*9:0))+' q31 -12 62 '+(boss||effort?s*20:guard?-s*15:4),null,13);
  if(boss){oval(x,y,59,53,null,7);path("M"+(x-42)+" 4 l20 -22",null,6,"#a0d3ec")}
 }
 if(boss)path('M'+(gaze-10)+' 8 h20',null,8);
 g.save();g.translate(gaze,0);
 if(guard){
  path('M0 68 C-40 25 -77 92 -103 55 Q-101 118 -3 91 Q79 121 109 57 Q77 89 38 58 Q16 49 0 68Z','#58423e',7);
 }
 if(guard){for(let s of [-1,1])for(let k=0;k<4;k++)path('M'+(s*(19+k*19))+' 76 l'+(s*10)+' 12',null,3,'#996142')}
 const speak=boss&&f>=500&&f<590,amp=voice[f]||0;
 if(speak&&(amp<.075||f<507||f>=528&&f<537))path('M-32 97 Q0 82 39 93',null,9);
 else if(act==='yell'||act==='shock'||act==='run'){
  const y=guard?128:99;g.translate(0,y);const h=speak?10+amp*40:act==='shock'?32:23;oval(0,0,speak?27+amp*26:38,h,ink);
  if(speak&&h>19){oval(0,h*.46,21,h*.31,'#f27789');path('M-24 '+(-h*.68)+' h48 l-7 9 h-37Z','#fff6e7',0)}
 }else if(guard){path('M-28 124 Q0 102 37 115',null,8);}
 else if(effort){path('M-57 97 Q0 63 58 92 L52 115 Q0 104 -54 120Z','#fff',8);path('M-32 89 v22 M-5 85 v23 M21 86 v22',null,4);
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
  <mesh castShadow position={[0,1.08,0]}><planeGeometry args={[1.84,2.2]}/><meshBasicMaterial map={art.tex} transparent side={T.DoubleSide} alphaTest={.02} toneMapped={false} /></mesh>
 </group>
}
