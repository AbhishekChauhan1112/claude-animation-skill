import {pose} from './Acting';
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
 const walking=act==='walk'||act==='run',run=act==='run',t=(f-(run?462:99))*(run?Math.PI/8:Math.PI/13),cycle=walking?Math.sin(t):0;
 const {lean,bob,tilt,turn,look,lift,squint}=pose(f,who,act);
 const step=(a:number,b:number)=>Math.min(1,Math.max(0,(f-a)/(b-a)));
 const shock=act==='shock',age=f-(f<284?250:353);
 const line=7;
 const fill=(color:any,width=line,stroke=ink)=>{if(color){g.fillStyle=color;g.fill()}if(width){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}};
 const path=(d:string,color:any=null,width=line,stroke=ink)=>{const p=new Path2D(d);if(color){g.fillStyle=color;g.fill(p)}if(width){g.lineWidth=width;g.strokeStyle=stroke;g.stroke(p)}};
 const oval=(x:number,y:number,a:number,b:number,color:any,width=0,rot=0)=>{g.beginPath();g.ellipse(x,y,a,b,rot,0,Math.PI*2);fill(color,width)};
 const grad=(x:number,y:number,a:number,b:number,...colors:string[])=>{const v=g.createLinearGradient(x,y,a,b);colors.forEach((s,j)=>v.addColorStop(j/(colors.length-1),s));return v};
 g.clearRect(0,0,920,1100);g.save();g.translate(455,1047);

 if(!head)for(const s of [-1,1]){
  const phase=((t/Math.PI+(s>0?1:0))%2+2)%2, u=Math.max(0,phase-1);
  const reach=run?61:78;
  let ex=s*(run?69:52)+(walking?reach*(phase<1?1-2*phase:-1+2*u*u*(3-2*u)):0),ey=26-(walking?Math.sin(u*Math.PI)*76:0);
  path('M'+(s*54*Math.cos(lean)+314*Math.sin(lean))+' '+(-80+bob+s*54*Math.sin(lean)-314*Math.cos(lean))+' Q'+(s*52+(run?-57:25)+cycle*25)+' '+(-164+ey)+' '+ex+' '+ey+' l31 2',null,18);
  g.save();g.translate(ex,ey);g.scale(run?-1:1,1);
  g.rotate(walking?Math.sin(2*u*Math.PI)*.49:0);
  if(guard||worker){
   path('M-17 7 L-17 -27 Q4 -22 16 -28 L19 -13 Q49 -12 49 7Z',guard?'#322b3a':'#603830',6);
   path('M-17 8 L50 8',null,8);path('M17 -16 L25 -22 M21 -10 L30 -15',null,3,'#ffcf8b');
   path('M-11 -19 L-11 -5',null,4,'#ffffff5b')
  }else oval(14,0,27,10,ink);
  g.restore();
  
 }
 g.translate(0,bob-80);g.rotate(lean);
 if(!head){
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
  if(act==='suspect'){
    const order=step(386,395)-.55*step(405,415);
    x=s<0?-166:188+112*order;y=s<0?-341:-324-207*order
  }
  if(shock){const burst=Math.min(1,Math.max(0,(age-3)/6)),fall=Math.min(1,Math.max(0,(age-12)/15));x=s*(145+119*burst-65*fall);y=-353-322*burst+(s>0?142:343)*fall}
  if(boss&&f>=500){const point=step(503,510)-step(522,531),ask=step(531,541);x=s*(194+point*75+ask*86);y=-353-(s<0?142:285)*point-(s<0?314:205)*ask+8*Math.sin(f*.45)}
  if(act==='run'){x=s*(212+cycle*48);y=-415+s*cycle*141}
  if(guard&&f<99&&s>0){const u=step(22,41)-.5*step(58,73);x=201+76*u+24*step(76,84);y=-340-283*u+57*step(75,88)}
  if(worker&&f>575&&s===-1){const u=Math.min(1,(f-575)/15);x=-223-35*u;y=-287-345*u+Math.sin(f*.46)*18}
  if(worker&&f>582&&s>0){let flourish=step(582,594)-step(600,613);x=210+57*flourish;y=-287-185*flourish}
  let joint=s<0?-212:194;
  path('M'+(s*121)+' -491 Q'+joint+' '+(y+45)+' '+x+' '+y,null,22);oval(x,y,23,24,ink);
  if(boss||shock||worker&&f>=575||guard&&act==="suspect"&&s>0){
   g.save();g.translate(x,y);g.rotate(s*.38);g.scale(s,1);
   const pointing=guard&&f>=390||boss&&f>=505&&f<529&&s<0;
   path(pointing?'M-18 13 Q-26 -6 -14 -19 L35 -48 Q54 -53 50 -35 L21 -13 Q35 -5 24 7 Q24 25 1 19Z':'M-22 14 Q-36 0 -29 -8 Q-32 -29 -14 -21 Q-11 -35 1 -25 Q15 -33 19 -15 Q37 -15 26 2 Q20 24 -6 20Z','#fff1cf',6);
   path('M-14 -18 l5 12 M0 -21 l4 12 M13 -17 l3 9',null,3);g.restore()
  }
 }
 // Occlusion where the head overhangs the collar.
 path('M-130 -505 Q-36 -443 125 -521 Q97 -477 30 -461 Q-79 -451 -130 -505','#23153441',0);
 for(const side of [-1,1]){
   g.save();g.scale(side,1);
   path('M145 -414 Q162 -349 126 -318 L141 -377Z','#40214247',0);
   path('M112 -331 Q144 -357 140 -390 M126 -331 L147 -354',null,2.4,'#21162f');
   for(let k=0;k<6;k++)path('M'+(121+k*3)+' '+(-319-k*5)+' l10 -3',null,1.6,'#fffaca99');
   g.restore();
 }
 if(guard){
   path('M-151 -371 C-238 -326 -168 -235 -110 -308',null,6,'#35162c');
   for(let j=0;j<3;j++){g.save();g.translate(-144,-280);g.rotate(-.3+.32*j+.36*Math.sin(.34*f+j*.13));oval(0,0,10,10,'#f1b853',4);path('M0 9 v38 h12 v-9',null,9);path('M0 9 v38 h12 v-9',null,4,'#ffdb84');g.restore()}
   g.setLineDash([5,4]);path('M-125 -351 Q1 -339 138 -352 M61 -432 L65 -388 L113 -392',null,2,'#98cbf5');g.setLineDash([])
 }
 if(boss){
  path('M-140 -510 L-32 -419 L-4 -496 M125 -506 L54 -414 L22 -493',null,6,'#641c29');
  path('M57 -442 l32 -23 12 18 17 -7 7 16Z','#ffecd0',4);
  path('M58 -431 l63 -5 M-137 -380 l29 22 M119 -371 l-15 12',null,4,'#752037')
 }
 }else{
 g.translate(turn*.33,-651+Math.sin(f*.1)*4-9*Math.sin(tilt*4));g.scale(worker?.8:guard?.92:.87,worker?.77:guard?.84:.94);g.rotate(tilt);
 for(let s of [-1,1]){oval(181*s,39,31,35,'#ffe0c4',7);oval(186*s,42,13,17,'#f4a782')}
 let skin=grad(20,-92,-30,170,'#fffcf4','#fff9f3','#e5d8e7');
 path('M-181 -73 C-198 -184 -105 -211 5 -209 C154 -211 202 -128 190 10 C187 134 101 192 -5 188 C-145 182 -213 97 -181 -73Z',skin,7);
 path('M-180 -22 Q-152 119 -33 145 Q84 171 172 68 Q126 184 -1 185 Q-156 176 -180 -22','#88658c28',0);
 path('M-174 53 Q-114 196 32 166 Q173 135 184 -33 Q218 170 20 193 Q-128 205 -174 53','#443047',0);
 if(!boss)path('M-158 -48 Q0 -8 166 -42 L169 -13 Q-41 3 -158 -48','#70365c22',0);
 if(guard&&shock&&age>=8){g.save();g.translate(0,(age-8)*1.8);path('M128 26 q-24 42 0 47 Q151 69 128 26Z','#73ccff',4);oval(125,59,4,7,'#fff');g.restore()}
 if(worker){for(const d of [-1,1])for(let j=0;j<3;j++)path('M'+(d*113+j*10)+' 46 l-5 10',null,3,'#f5a080')}
 if(worker){
  path('M-180 -5 Q-235 -171 -99 -211 Q-48 -246 66 -193 Q202 -176 183 -23 L148 -86 Q56 -34 -63 -102 Q-85 -24 -140 -31 L-145 -70Z',grad(-160,-163,122,15,'#7a472e','#412131','#351b26'),9);
  path('M-206 -117 C-206 -338 197 -344 197 -120Z',grad(-159,-249,78,-90,'#ff8262','#fa3927','#ab112c'),11);
  path('M-57 -145 Q-71 -297 -8 -292 L48 -291 Q7 -262 15 -135Z','#fa5135',7);
  path('M-218 -145 Q-68 -125 196 -151 Q252 -128 221 -109 Q42 -68 -206 -102Z','#d42323',9);
  path('M-165 -175 Q-149 -230 -103 -238 M-163 -126 L-87 -122',null,10,'#fff4ad');
  path('M64 -149 Q54 -251 100 -256 M88 -151 Q85 -221 113 -242 M-115 -155 Q-115 -239 -74 -267',null,3,'#671526');
  path('M-107 -153 Q-104 -236 -65 -259 M68 -148 Q60 -237 97 -248',null,2.7,'#ffb374');
  for(let k=0;k<6;k++)path('M'+(129+6*k)+' -153 l9 -15',null,2,'#7c1926');
  oval(13,-286,18,10,'#ba1324',5);
  g.setLineDash([5,6]);path('M-198 -113 Q12 -85 211 -119',null,3,'#ffc784');g.setLineDash([]);
 } else if(guard){
  path('M-178 -78 L-228 -190 Q-208 -256 2 -257 Q202 -260 233 -187 L176 -74Z',grad(10,-260,0,-70,'#63789c','#23314d','#111727'),12);
  path('M-178 -120 Q-17 -98 179 -126 L172 -90 L-177 -87Z','#f7be38',6);
  path('M-185 -90 Q0 -67 181 -92 Q141 -20 -5 -24 Q-167 -32 -185 -90Z','#24202c',8);
  path('M-38 -196 Q-5 -221 38 -196 Q45 -130 1 -129 Q-43 -137 -38 -196Z','#ffcf55',6);
  path('M-5 -192 l6 9 14 3 -11 8 1 11 -11 -6 -10 6 3 -11 -10 -8 12 -3Z','#885628',0);
  path('M-166 -77 Q-118 -40 -21 -40 M-167 -170 Q-148 -204 -98 -211',null,6,'#bacfea');
  path('M-186 -208 Q-49 -271 154 -221 M-141 -72 Q-39 -44 94 -63',null,2.7,'#c0def8');
  path('M-171 -122 Q-23 -101 174 -126 M-118 -89 Q-34 -72 103 -88',null,2.2,'#0d0e1a');
  for(let j=0;j<12;j++)path('M'+(109+j*5)+' '+(-133-j*.52)+' l15 -21',null,2.1,'#0c1126');
  for(let x of [-166,166])oval(x,-105,10,10,'#ffe79e',4);
 } else {
  path('M-182 16 Q-256 -127 -154 -166 Q-128 -279 24 -209 Q154 -266 194 -120 L186 -13 L126 -84 Q31 -64 -45 -122 Q-51 -49 -130 -69Z',grad(-191,-176,65,0,'#edaf69','#9a421d','#581237'),11);
  for(let k=0;k<4;k++)path('M'+(-112+k*32)+' -182 q24 -5 50 52',null,4,'#793426');
  path('M80 -206 Q150 -187 166 -101 M90 -192 Q129 -164 139 -113 M122 -188 Q160 -174 175 -138',null,3,'#541523');
  path('M-177 -53 Q-177 -119 -148 -129 M-164 -69 Q-156 -112 -144 -119 M-23 -204 Q27 -172 31 -132',null,3,'#ffc36b');
  path('M-111 -140 Q-70 -202 -31 -167',null,10,'#fff9de');
 }
 const blink=(worker?[55,130,177,400,574]:boss?[476,501,532]:[15,66,222,253,299,355,399]).reduce((a,k)=>Math.min(a,Math.abs(f-k)),999);
 const wide=shock&&age>=5||boss||act==='magnet'&&f>=339||worker&&f>=111&&f<132;
 const effort=worker&&act==='tip'&&f<444;
 let gaze=turn;
 for(let s of [-1,1]){
  const x=s*65+turn*.7,y=11,eyelid=blink===1?.32:1;
  if(worker&&f>=588&&f<600&&s===1||blink===0)path('M'+(x-30)+' 16 q30 -13 60 -3',null,11);
  else if(effort||boss&&f>=519&&f<525)path('M'+(x-s*28)+' -3 l'+(s*42)+' 21 l'+(-s*42)+' 18',null,10);
  else if(wide){
    const h=(boss?34:45)*(1-.52*squint)*eyelid;
    if(!boss)oval(x,y,43,h,'#fffcf6',7);
    const px=x+turn*.49,py=y+(look*.78)*eyelid;
    oval(px,py,14,Math.min(17,h*.69),ink);if(h>18)oval(px-4,py-6,3.6,3.6,'#fff');
  }else{oval(x+turn*.24,y+look*.58,15,Math.max(4,(27-13*squint)*eyelid),ink);path('M'+(x-33)+' '+(-9+11*squint)+' q32 -6 66 '+(-s*10*squint),null,10);}
  const by=(boss?-66:guard?-19:-37)-(guard?.38:1)*lift+(s===1?7:-5)*Math.sin(f*.143);
  path('M'+(x-32)+' '+by+' q31 '+(-12-lift*.5)+' 62 '+(s*(-8-22*squint)+6),null,11);
  if(boss){oval(x+1,y+5,58,52,null,6);oval(x,y,57,51,'#c9f3ff13',7);
    path('M'+(x-50)+' -6 q18 -38 65 -29',null,2,'#f5edce');
    path('M'+(x-30)+' 6 l11 -12',null,3,'#91c0e5');path("M"+(x-42)+" 4 l20 -22",null,6,"#a0d3ec")}
 }
 if(boss)path('M'+(gaze*.7-10)+' 8 h20',null,8);
 g.save();g.translate(gaze,0);
 if(guard){
  path('M0 68 C-40 25 -77 92 -103 55 Q-101 118 -3 91 Q79 121 109 57 Q77 89 38 58 Q16 49 0 68Z','#58423e',7);
 }
 if(guard){for(let s of [-1,1])for(let k=0;k<4;k++)path('M'+(s*(19+k*19))+' 76 l'+(s*10)+' 12',null,3,'#996142')}
 const speak=boss&&f>=500&&f<590,amp=voice[f]||0;
 if(speak){
  const closed=f<507||f>=528&&f<537||f>=551&&f<554||amp<.05;
  const round=f>=537&&f<543||f>=507&&f<509;
  if(closed)path('M-39 105 Q-5 84 40 105',null,10);
  else if(round){oval(0,99,20+amp*8,21+amp*18,ink);oval(0,111,11,7,'#ec7880')}
  else{g.save();g.translate(0,99);g.scale(f<518?.82:1.12,.36+amp*.93);
  path('M-51 7 Q-37 -46 5 -40 Q49 -37 53 8 Q53 28 35 32 Q8 18 -29 34 Q-52 34 -51 7',ink,6);
  path('M-34 -21 Q1 -48 36 -20 L35 -12 Q1 -26 -36 -10Z','#fffcf3',0);
  path('M-33 26 Q-22 -1 23 18 Q-4 16 -33 26','#f6818b',0);g.restore()}
 }else if(shock){
  if(age<5||age>20&&f>350)path('M-32 125 Q-14 111 3 121 T36 120',null,8);
  else{oval(0,126,age<13?26:36,age<13?28:17,ink);oval(0,137,15,6,'#ff9188')}
 }else if(act==='run'){oval(0,100,30,19+cycle*9,ink)}
 else if(worker&&f<557&&!effort){
  if(f>=111&&f<132)oval(0,91,19,14,ink);
  else if(f<99||f>383)path('M-35 96 Q-4 81 41 89',null,8);
  else path('M-37 87 Q-10 121 51 76',null,9);
 }else if(guard&&f>=391&&f<410){oval(0,126,27,14+9*Math.sin((f-391)*.28),ink);oval(0,134,15,5,'#f88a84')}else if(guard){path('M-28 124 Q0 102 37 115',null,8);}
 else if(effort){path('M-57 97 Q0 63 58 92 L52 115 Q0 104 -54 120Z','#fff',8);path('M-32 89 v22 M-5 85 v23 M21 86 v22',null,4);
 }else if(worker){
  path('M-54 74 Q-4 86 62 63 Q36 128 -32 103 Z','#fffcf5',9);
  path('M-18 82 v20 M13 78 v22 M39 75 v13',null,5)
 }else if(!guard)path('M-39 99 Q-4 70 45 101',null,10);
 g.restore();}
 g.restore();
 // A cool occluded side and a warm edge from the practicals, confined to the painted silhouette.
 const interior=f>=197&&f<383,finale=f>=557;
 g.globalCompositeOperation='source-atop';
 g.fillStyle=grad(guard?640:270,360,guard?274:651,620,...(finale?['#ffb3274f','#ffed810b','#93253951']:interior?['#ffde853b','#ffffff00','#216c8536']:['#ffecae16','#ffffff00','#41337533']));
 g.fillRect(0,0,920,1100);g.globalCompositeOperation='source-over';
}
// Each drawn layer follows a separately curved, animated mesh in local actor coordinates.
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
   if(who!=='boss'){
    const visor=who==='worker'?-107:-62;
    relief=.052*Math.exp(-(((Y-visor+X*X*.00045)/32)**2))*Math.max(0,1-X*X/44000);
    if(who==='guard')relief+=.027*Math.exp(-(((Y-78)/25)**2+((X-turn)/85)**2));
   }else{
    const lens=(Math.abs(X-turn*.7)-65)/58;
    relief=.025*Math.exp(-(lens*lens+((Y-11)/51)**2));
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
