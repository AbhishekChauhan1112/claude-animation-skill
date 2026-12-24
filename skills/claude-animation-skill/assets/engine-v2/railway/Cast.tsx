// Ink figures with lopsided contours and uneven ink, proportioned from measured reference heads and bodies.
// Canvas is 1100x1700, ground at y=1600. A head is 344 units wide inside its outline.
import React,{useMemo} from 'react'
import * as T from 'three'
import {art,ink} from './paint'
const {sin,cos,PI,hypot}=Math
import {build,GY,U,robed} from './rig.mjs'
// Alpha .5 tells the lens that this pixel is a drawn character
export const mark=s=>{s.fragmentShader=s.fragmentShader.replace(/\}\s*$/,'gl_FragColor.a=.5;}')}
export const CW=1100,CH=1800
const snow='#fffdfa',LIMB=23
// Closed smooth curve through [x,y,ink]. The inner line bounds the colour. The outer line sits ink units further out.
function curve(pts,n=14){
 const m=pts.length,at=i=>pts[(i%m+m)%m],out:number[][]=[]
 for(let i=0;i<m;i++){const [p,q,r,s]=[at(i-1),at(i),at(i+1),at(i+2)]
  for(let j=0;j<n;j++){const t=j/n,c=k=>.5*(2*q[k]+(r[k]-p[k])*t+(2*p[k]-5*q[k]+4*r[k]-s[k])*t*t+(3*q[k]-p[k]-3*r[k]+s[k])*t*t*t);out.push([c(0),c(1),c(2)])}}
 return out
}
const line=q=>'M'+q.map(p=>p[0].toFixed(1)+' '+p[1].toFixed(1)).join('L')+'Z'
function contour(pts){
 const q=curve(pts),m=q.length;let area=0;q.forEach((p,i)=>{const r=q[(i+1)%m];area+=p[0]*r[1]-r[0]*p[1]})
 const s=area>0?1:-1
 return {inner:line(q),outer:line(q.map((p,i)=>{const a=q[(i-1+m)%m],b=q[(i+1)%m],dx=b[0]-a[0],dy=b[1]-a[1],l=hypot(dx,dy)||1;return [p[0]+s*dy/l*p[2],p[1]-s*dx/l*p[2]]}))}
}
function inked(a,pts,fill,inside=null){
 const {g}=a,c=contour(pts);g.fillStyle=ink;g.fill(new Path2D(c.outer));g.fillStyle=fill;g.fill(new Path2D(c.inner))
 if(inside){g.save();g.clip(new Path2D(c.inner));inside();g.restore()}
}
// Skull seen in the references: one cheek slopes almost straight to a flattish chin, the other one bulges.
const skull=[[-4,-170,12],[72,-157,16],[134,-108,21],[168,-34,25],[170,40,27],[140,104,29],[84,147,29],[20,163,26],[-42,154,21],[-96,116,15],[-140,58,10],[-168,-10,8],[-164,-78,8],[-122,-134,9],[-68,-162,10]]
// Mirrored for a figure facing left. The heavy ink stays on the shaded right and under the chin.
const facing=d=>d>0?skull:[...skull].reverse().map(p=>{const x=-p[0],y=p[1],r=x/170,b=Math.max(0,y/165);return [x,y,Math.max(8,8+(r+1)*8.2+b*9)]})
const pear=(s,b,h)=>[[-b*.30,-h,8],[b*.30,-h-2,12],[b*.70,-h+30,17],[b*.87,-h*.62,20],[b*.97,-h*.30,22],[b*.99,-46,24],[b*.84,8,25],[b*.40,27,23],[-b*.38,28,19],[-b*.84,10,13],[-b*1.01,-42,9],[-b*.98,-h*.30,8],[-b*.87,-h*.62,8],[-b*.68,-h+32,8]]
// Point in the middle of the inked outline, on side e at height y (local to the hip)
function edge(pts,e,y){const q=curve(pts,20).filter(p=>p[0]*e>0).sort((m,n)=>Math.abs(m[1]-y)-Math.abs(n[1]-y))[0];return [q[0]+e*q[2]*.5,q[1]]}
function sheen(a,b,h){ // light on the left, colour deepens to the lower right
 const {g,path}=a,v=g.createLinearGradient(-b,-h*.6,b*1.05,-h*.1);v.addColorStop(0,'#ffffff2e');v.addColorStop(.35,'#ffffff00');v.addColorStop(.62,'#14082800');v.addColorStop(1,'#14082880');g.fillStyle=v;g.fillRect(-400,-500,800,1300)
}
const streak=(a,s,b,h)=>a.path(`M${-b*.72+8} ${-h*.80} Q${-b*.93+7} ${-h*.56} ${-b*.97+9} ${-h*.24} Q${-b*.86+13} ${-h*.52} ${-b*.72+8} ${-h*.80}Z`,'#ffffffd0',0)
const bend=(p,q,k)=>{const dx=q[0]-p[0],dy=q[1]-p[1];return [p,[(p[0]+q[0])/2-dy*k,(p[1]+q[1])/2+dx*k],q]}
function tube(a,p,w=LIMB,c=ink){const {g}=a;g.beginPath();g.moveTo(p[0][0],p[0][1]);g.quadraticCurveTo(p[1][0],p[1][1],p[2][0],p[2][1]);g.lineWidth=w;g.strokeStyle=c;g.stroke()}
function put(a,x,y,r,fn){a.g.save();a.g.translate(x,y);a.g.rotate(r);fn();a.g.restore()}



const GOLD='#ffc23a',CREAM='#fff3da'
const shade=(a,x0,y0,x1,y1,dark='#0a0826')=>{const v=a.g.createLinearGradient(x0,y0,x1,y1);v.addColorStop(0,'#ffffff2e');v.addColorStop(.36,'#ffffff00');v.addColorStop(.62,dark+'00');v.addColorStop(1,dark+'80');a.g.fillStyle=v;a.g.fillRect(-320,-520,640,860)}
const button=(a,x,y,r=12)=>{a.oval(x,y,r,r,GOLD,6);a.oval(x-r*.28,y-r*.3,r*.3,r*.26,'#fff6cf')}
// Emerald travelling coat, belted, with a short cape over the shoulders
function travel(a,sw=0){
 const {path,oval}=a,{b,h}=build.tec,B=116
 inked(a,[[-b*.32,-h,8],[b*.32,-h-2,12],[b*.74,-h+32,17],[b*.90,-h*.62,20],[b*.94,-h*.28,21],[b*1.12+sw*.4,12,22],[b*1.34+sw,B-34,23],[b*1.22+sw,B,22],[b*.5+sw,B+14,19],[-b*.5+sw,B+15,16],[-b*1.23+sw,B,12],[-b*1.35+sw,B-34,9],[-b*1.13+sw*.4,12,8],[-b*.95,-h*.28,8],[-b*.90,-h*.62,8],[-b*.72,-h+34,8]],'#1f9d78',()=>{
  path(`M4 -180 Q10 0 14 ${B+30}`,null,7);path(`M-78 0 Q-92 70 -92 ${B+20} M84 0 Q104 70 106 ${B+20}`,null,4,'#0f5e4c')
  path(`M-240 ${B-24} Q0 ${B-6} 240 ${B-24} V${B+40} H-240Z`,'#14785f',6);path(`M-240 ${B-14} Q0 ${B+4} 240 ${B-14}`,null,4,GOLD)
  path('M-190 -84 Q0 -62 190 -84 L190 -50 Q0 -28 -190 -50Z','#6b3b2a',7);path('M-190 -76 Q0 -54 190 -76',null,3.5,'#b07a4e')
  for(const y of [-14,42])button(a,30,y,11)
  shade(a,-140,-60,160,0)})
 streak(a,0,b,h)
 path('M-18 -88 H34 V-38 H-18Z',null,16);path('M-18 -88 H34 V-38 H-18Z',null,7,GOLD)
 // Cape with a scalloped hem
 inked(a,[[-b*.34,-h-4,8],[b*.34,-h-6,12],[b*.82,-h+30,17],[b*1.10,-h+104,20],[b*1.16,-h+158,19],[b*.74,-h+176,17],[b*.22,-h+186,15],[-b*.30,-h+186,12],[-b*.80,-h+174,10],[-b*1.17,-h+156,8],[-b*1.10,-h+104,8],[-b*.80,-h+30,8]],'#26b389',()=>{
  path(`M-200 ${-h+146} Q0 ${-h+186} 200 ${-h+146}`,null,5,GOLD);path(`M4 ${-h+20} L8 ${-h+200}`,null,7);path(`M-54 ${-h+60} Q-70 ${-h+110} -72 ${-h+170} M62 ${-h+60} Q82 ${-h+110} 84 ${-h+170}`,null,4,'#137058')
  shade(a,-140,-h,150,-h+190)})
 // Cream collar and brass clasp
 path(`M4 ${-h+24} Q-26 ${-h+70} -84 ${-h+52} Q-88 ${-h+18} -56 ${-h+2}Z`,CREAM,9);path(`M4 ${-h+24} Q38 ${-h+72} 94 ${-h+50} Q94 ${-h+18} 62 ${-h}Z`,'#eedfc6',10);button(a,5,-h+56,14)
}
// Uniform tunic. Colours tell the two ends of the tunnel apart.
const UNI={master:['#2c4a9c','#1c2f6b','#3a3350'],guard:['#ee7a2e','#a8461a','#33406b'],guard2:['#8a5fd0','#573a94','#33406b'],driver:['#4f86c6','#2f5a94','#2f5a94']}
function tunic(a,role){
 const {path,oval}=a,{b,h}=build[role],[c,d,leg]=UNI[role]
 inked(a,pear(0,b,h),c,()=>{
  if(role==='driver'){ // Checked shirt under a bib
   for(let i=-5;i<6;i++)path(`M${i*36} ${-h-10} V-150`,null,9,'#c43f36');for(let i=0;i<6;i++)path(`M-200 ${-h+20+i*36} H200`,null,7,'#f3d9a2')
   path(`M-220 -150 L-84 -160 L-74 ${-h+66} H82 L92 -160 L220 -150 V80 H-220Z`,c,8);path(`M-70 ${-h+68} L-92 ${-h-10} M78 ${-h+68} L98 ${-h-10}`,null,26);path(`M-70 ${-h+68} L-92 ${-h-10} M78 ${-h+68} L98 ${-h-10}`,null,13,c);path(`M-38 -178 H48 V-108 H-38Z`,d,6);button(a,-66,-h+82);button(a,74,-h+82);path('M4 -60 V60',null,6)
  }else{
   path(`M-220 -40 Q0 -16 220 -40 V90 H-220Z`,leg,7);path('M4 -16 V70',null,6)
   path(`M4 ${-h+20} V-30`,null,6);path('M-200 -104 Q0 -80 200 -104 V-66 Q0 -42 -200 -66Z',role==='master'?GOLD:CREAM,7);
   if(role==='master'){for(const y of [-h+92,-h+136,-h+180])for(const x of [-44,52])button(a,x,y,12);path(`M44 ${-h+230} q34 34 70 -6`,null,5,GOLD)}
   else{for(const y of [-h+92,-h+142,-h+192])button(a,4,y,12);path(`M-150 ${-h+44} L124 -72`,null,30);path(`M-150 ${-h+44} L124 -72`,null,16,CREAM)}
   path(`M-120 ${-h+34} L-60 ${-h+22} M66 ${-h+20} L128 ${-h+34}`,null,22);path(`M-120 ${-h+34} L-60 ${-h+22} M66 ${-h+20} L128 ${-h+34}`,null,10,GOLD)
  }
  sheen(a,b,h)})
 streak(a,0,b,h)
 if(role!=='driver'){path(`M-64 ${-h-6} Q4 ${-h+22} 72 ${-h-6} L70 ${-h+30} Q4 ${-h+54} -62 ${-h+30}Z`,d,9);path(`M-56 ${-h+20} Q4 ${-h+42} 64 ${-h+20}`,null,4,GOLD);if(role!=='master'){path('M-20 -98 H32 V-50 H-20Z',null,14);path('M-20 -98 H32 V-50 H-20Z',GOLD,4)}}
 else{path(`M4 ${-h+14} L-46 ${-h+40} L-34 ${-h+66} L4 ${-h+34} L46 ${-h+64} L56 ${-h+38}Z`,'#c43f36',8)}
}
const wedge='M-34 9 Q-14 -13 30 -10 Q36 -4 32 3 Q4 -2 -26 17 Q-35 17 -34 9Z'
const teeth=(a,x)=>{a.path(`M${x-50} 84 Q${x-40} 66 ${x} 68 Q${x+44} 66 ${x+52} 82 Q${x+44} 112 ${x+4} 113 Q${x-42} 112 ${x-50} 84Z`,snow,9);a.path(`M${x-46} 90 Q${x} 96 ${x+47} 89 M${x-25} 71 L${x-23} 110 M${x+1} 69 V112 M${x+27} 70 L${x+25} 109`,null,5)}


const EYES={soft:'dot',wary:'lid',stern:'lid',doubt:'lid',plain:'lid',smug:'lid',kind:'arc',happy:'arc',oh:'ring',shock:'ring'}
const LOW={tec:14,master:4,guard:4,guard2:4,driver:4}
function face(a,p){
 const {path,oval,g}=a,m=p.mood,d=p.face||1,lx=(p.look||0)*52,role=p.role,kind=EYES[m]||'lid',shut=p.blink||0,pop=p.pop||0,y=LOW[role],old=role==='master',lady=role==='tec'
 if(old||lady)for(const s of [-1,1])oval(lx+s*(kind==='ring'?94:90),62,20,12,'#ff9da866')
 for(const s of [-1,1]){
  const x=s*(kind==='ring'?47:44)+lx,brow=(yy,q)=>!lady&&kind!=='ring'&&m!=='doubt'?0:put(a,x+s*3,yy-pop*7,q,()=>{g.scale(s*(lady?.86:1),lady?.8:1);path(wedge,old?'#8d889c':ink,old?7:0)})
  if(kind==='ring'){
   if(shut>.5)path(`M${x-32} ${y} Q${x} ${y+14} ${x+32} ${y}`,null,10)
   else{const k=1+pop*.10;oval(x,y,36*k,38*k*(1-shut*.6),snow,9);oval(x+(p.look||0)*13,y+4+(p.down||0)*12,11,13*(1-shut*.6),ink)}
   brow(-54,s*.30)
  }else if(kind==='dot'){if(shut>.5)path(`M${x-24} ${y+6} Q${x} ${y+16} ${x+24} ${y+6}`,null,10);else{oval(x+(p.look||0)*6,y+4,14,21*(1-shut*.6),ink);oval(x+(p.look||0)*6-5,y-5,5,6,'#ffffff')}brow(y-46,s*.12)}
  else if(kind==='arc'){path(`M${x-27} ${y+10} Q${x} ${y-24} ${x+27} ${y+10}`,null,11);brow(y-48,s*.20)}
  else{
   const drop=shut*24,q=m==='stern'?s*-.05:0
   g.save();g.beginPath();g.rect(x-50,y-3+drop,100,60);g.clip();oval(x+(p.look||0)*4,y+3+(p.down||0)*5,17,25*(1-shut*.75),ink);g.restore()
   put(a,x,y-4+drop,q,()=>path('M-31 0 Q0 -4 31 -1',null,10))
   brow(y-36-(m==='doubt'&&s===d?14:0),m==='stern'?s*.02:m==='doubt'?s*(s===d?.30:.02):s*.14)
  }
  if(lady&&shut<.5)path(kind==='lid'?`M${x+s*30} ${y-4} l${s*15} -9`:`M${x+s*13} ${y-9} l${s*13} -8 M${x+s*15} ${y+2} l${s*13} -2`,null,6.5)
 }
 if(old){ // walrus moustache
  path(`M${lx+2} 60 Q${lx-34} 42 ${lx-92} 96 Q${lx-84} 118 ${lx-40} 112 Q${lx-12} 110 ${lx+2} 88 Q${lx+18} 110 ${lx+48} 112 Q${lx+92} 116 ${lx+98} 92 Q${lx+38} 42 ${lx+2} 60Z`,'#a7a2b8',9);path(`M${lx-62} 98 q26 -4 42 -20 M${lx+68} 96 q-26 -4 -42 -20 M${lx-36} 106 q16 -8 24 -20 M${lx+42} 106 q-16 -8 -24 -20`,null,3.5,'#6f6a84')
  if(kind==='ring')oval(lx+4,126,17,15+pop*4,ink,3)
  return}
 if(role==='guard')path(`M${lx+2} 66 Q${lx-26} 52 ${lx-56} 74 Q${lx-24} 78 ${lx+2} 72 Q${lx+30} 78 ${lx+62} 72 Q${lx+32} 52 ${lx+2} 66Z`,'#5a3322',5)
 const my=role==='guard'?14:0
 if(m==='shock')teeth(a,lx)
 else if(m==='oh')oval(lx+4,94+my*.6,17,21+pop*5,ink,3)
 else if(kind==='arc'){path(`M${lx-40} 74 Q${lx+4} 88 ${lx+48} 70 Q${lx+44} 120 ${lx+6} 122 Q${lx-36} 120 ${lx-40} 74Z`,ink,7);path(`M${lx-16} 110 Q${lx+4} 94 ${lx+26} 107 Q${lx+6} 124 ${lx-16} 110Z`,'#f07f74',0)}
 else if(m==='doubt')path(`M${lx-26} ${92+my} Q${lx-2} ${78+my} ${lx+12} ${88+my} T${lx+36} ${82+my}`,null,10)
 else if(m==='smug')path(`M${lx-20} 78 Q${lx+4} 88 ${lx+34} 70 Q${lx+22} 104 ${lx-20} 78Z`,ink,5)
 else path(`M${lx-20} ${88+my} Q${lx+4} ${(m==='stern'?84:98)+my} ${lx+28} ${84+my}`,null,9.5)
}
function cap(a,c,d,badge,band){ // peaked railway cap
 const {path,grad,oval}=a
 inked(a,[[-140,-92,8],[-172,-164,8],[-150,-214,8],[-60,-236,9],[30,-240,12],[132,-218,16],[184,-168,20],[150,-90,20],[0,-70,12]],grad(-150,-230,160,-90,c,c,d),()=>{path('M-190 -132 Q0 -96 190 -132 V-50 H-190Z',band,7);path('M-190 -122 Q0 -86 190 -122',null,4,GOLD);path('M-118 -160 Q-114 -196 -76 -208',null,9,'#ffffff8c')})
 inked(a,[[-146,-86,8],[-40,-74,8],[60,-74,12],[156,-88,17],[128,-50,19],[20,-32,17],[-96,-46,10]],'#2a2036',()=>path('M-108 -66 Q0 -48 92 -58',null,6,'#8d82a8'))
 oval(8,-126,25,25,GOLD,8);if(badge==='wheel'){oval(8,-126,11,11,d,4);path('M8 -146 V-106 M-12 -126 H28',null,4)}else path('M8 -142 L12 -130 L24 -130 L14 -122 L18 -110 L8 -118 L-2 -110 L2 -122 L-8 -130 L4 -130Z',d,0)
}
function head(a,p){
 const {path,oval,grad,g}=a,role=p.role,d=p.face||1,sk=facing(d).map(q=>[q[0],q[1],q[2]*.80]),back=p.back,hair='#33203f'
 if(role==='tec')inked(a,[[-120,-150,8],[-186,-70,8],[-202,20,9],[-206,96,10],[-176,138,12],[-120,128,12],[0,110,12],[124,130,17],[186,140,20],[214,92,21],[206,10,20],[186,-76,18],[120,-150,14]],grad(-200,-100,210,120,'#5a3a6b',hair,'#1f1330'),()=>path('M-176 -20 Q-190 50 -178 104',null,9,'#9d78b8'))
 inked(a,sk,snow,()=>{
  const v=g.createRadialGradient(-38,-34,92,-14,-10,196);v.addColorStop(0,'#ffffff00');v.addColorStop(.55,'#efe9f700');v.addColorStop(1,'#a99acb99');g.fillStyle=v;g.fillRect(-220,-220,440,440)
  if(role==='tec'){
   if(back)path('M-220 -220 H220 V90 Q110 134 0 130 Q-110 134 -220 90Z',grad(-140,-150,130,60,'#5a3a6b',hair,'#1f1330'),0)
   else{path('M-220 -200 V120 L-146 112 Q-112 60 -132 -10 L-112 -60 L-110 -200Z',hair,8);path('M220 -200 V120 L152 114 Q120 60 138 -10 L118 -60 L116 -200Z','#271737',8);path('M-150 -50 Q-60 -26 10 -44 Q80 -24 150 -50 V-200 H-150Z',hair,8)}
  }else if(role==='master'){path('M-220 -200 V20 L-150 16 L-130 -80 V-200Z','#a7a2b8',8);path('M220 -200 V20 L156 16 L138 -80 V-200Z','#8d889c',8)}
  else{const c=role==='guard'?'#5a3322':role==='guard2'?'#d99a3a':'#3a2a30';path('M-220 -200 V10 L-150 4 L-130 -80 V-200Z',c,8);path('M220 -200 V10 L156 4 L138 -80 V-200Z',c,8);if(back)path('M-220 -220 H220 V60 Q110 100 0 96 Q-110 100 -220 60Z',c,0)}
  if(role==='driver'&&!back){oval(-92,70,34,18,'#4a405e55');oval(104,44,26,15,'#4a405e55');path('M-116 62 l44 -10 M-104 82 l36 -8',null,5,'#3a304e88')}
  const t=g.createLinearGradient(0,-90,0,-10);t.addColorStop(0,'#5a4a7a99');t.addColorStop(1,'#5a4a7a00');g.fillStyle=t;g.fillRect(-200,-90,400,80)})
 if(!back)face(a,p)
 if(role==='tec')put(a,0,-8,-.04,()=>{ // cloche hat
  inked(a,[[-146,-62,8],[-158,-130,8],[-120,-206,8],[-50,-240,9],[34,-242,12],[116,-212,17],[164,-136,20],[156,-62,20],[0,-40,12]],grad(-150,-230,160,-60,'#d64a5f','#b2304c','#6f1b38'),()=>{path('M-190 -118 Q0 -80 190 -118 V-66 Q0 -28 -190 -66Z',CREAM,7);path('M-112 -160 Q-104 -200 -66 -216',null,10,'#ff9aa4')})
  inked(a,[[-176,-66,8],[-90,-62,8],[0,-50,9],[96,-62,13],[190,-70,17],[172,-36,20],[70,-20,19],[-60,-18,14],[-164,-34,9]],grad(-180,-60,190,-20,'#c43f56','#a02a45','#671833'),()=>path('M-150 -50 Q-60 -36 0 -34',null,6,'#f08a98'))
  oval(112,-92,30,30,GOLD,9);oval(112,-92,12,12,'#b2304c',5);for(let i=0;i<6;i++)path(`M${112+15*cos(i*PI/3)} ${-92+15*sin(i*PI/3)} L${112+24*cos(i*PI/3)} ${-92+24*sin(i*PI/3)}`,null,4)})
 else if(role==='driver'){
  inked(a,[[-142,-84,8],[-164,-150,8],[-120,-214,8],[-20,-230,10],[96,-220,15],[164,-160,20],[152,-84,20],[0,-64,12]],'#e9eefb',()=>{for(let i=-8;i<9;i++)path(`M${i*24} -240 Q${i*27} -150 ${i*25} -50`,null,9,'#5b86c9');shade(a,-140,-220,160,-80)})
  inked(a,[[-150,-84,8],[0,-66,9],[156,-84,17],[128,-44,19],[10,-30,16],[-106,-44,9]],'#3f6cb0',()=>path('M-110 -64 Q0 -44 90 -52',null,6,'#9cc0f0'))}
 else if(role==='master')cap(a,'#d8443a','#8a1f2c','star','#8a1f2c')
 else cap(a,UNI[role][0],UNI[role][1],'wheel',UNI[role][2])
 if(p.mood==='shock'&&p.sweat!==false){const q=(1-(p.pop||0))*10;path(`M-188 ${-94+q} Q-228 ${-34+q} -196 ${-24+q} Q-160 ${-24+q} -170 ${-54+q} Q-174 ${-72+q} -188 ${-94+q}Z`,'#8fd6ff',7)}
}
// ---- hand props. Origin at the hand.
function match(a,c,lean=0,t=0,lit=1){const {path,g,oval}=a,tip=[c[0]+34,c[1]-92]
 path(`M${c[0]-10} ${c[1]+26} L${tip[0]} ${tip[1]}`,null,18);path(`M${c[0]-9} ${c[1]+24} L${tip[0]} ${tip[1]}`,null,8,'#e9b978');oval(tip[0],tip[1],9,9,'#3a2028',0)
 if(lit<.05)return
 const w=sin(t*.6)*3,F=(k,col,ln)=>{const H=112*k*lit,W=32*k*(.4+.6*lit),x=tip[0],y=tip[1]+10,X=x+lean*H*1.15+w,Y=y-H*(1-.42*Math.abs(lean));path(`M${x-W*.55} ${y-6*k} Q${x-W*1.15+lean*8} ${y-H*.38} ${x+lean*H*.42-W*.35} ${y-H*.58} Q${x+lean*H*.72} ${Y+H*.12} ${X} ${Y} Q${x+lean*H*.86+W*.55} ${y-H*.44} ${x+W*.95+lean*H*.18} ${y-H*.20} Q${x+W*.75} ${y+4*k} ${x} ${y+7*k} Q${x-W*.45} ${y+5*k} ${x-W*.55} ${y-6*k}Z`,col,ln)}
 F(1,'#ff7a2a',8);F(.70,'#ffc23a',0);F(.40,'#fff8d8',0)
}
export const flameTip=(c,lean)=>[c[0]+34+lean*70,c[1]-150]
// Open bottle. t tips it over, flow lets the water fall to the ground.
function pour(a,c,t,flow,k){const {g,path}=a,mx=c[0]+Math.sin(t)*150,my=c[1]-Math.cos(t)*150
 if(flow>.02){const end=my+(1592-my)*Math.min(1,flow*1.6),w=6+9*Math.min(1,flow),j=sin(k*.9)*3,d=`M${mx-w*.5} ${my-6} Q${mx+16+j} ${(my+end)*.5} ${mx+13-w} ${end} L${mx+13+w} ${end} Q${mx+30+j} ${(my+end)*.5} ${mx+w*.7} ${my-8}Z`;path(d,null,13);path(d,'#6cc6f0',0);path(`M${mx+4} ${my+12} Q${mx+20+j} ${(my+end)*.5} ${mx+13} ${end-8}`,null,5,'#ffffffcc')
  if(flow>.6)for(let i=0;i<7;i++){const u=((k*.09+i*.31)%1),s=i%2?1:-1;a.oval(mx+13+s*(8+u*(34+i*7)),1588-44*u*(1-u)*(2.2+i*.3),6*(1-u)+2,6*(1-u)+2,'#a9e2fb',4)}}
 put(a,c[0],c[1],t,()=>{path('M-34 -50 Q-40 -76 -14 -86 V-150 H16 V-86 Q42 -76 36 -50 V66 Q34 80 18 80 H-18 Q-32 80 -34 66Z','#8fd0ea',11);g.save();g.beginPath();g.rect(-29,-150,60,226);g.clip();g.rotate(-t);g.fillStyle='#3f9fd6';const l=-34+78*Math.min(1,flow*.6);g.fillRect(-190,l,380,260);g.restore();path('M-34 -50 Q-40 -76 -14 -86 V-150 H16 V-86 Q42 -76 36 -50 V66 Q34 80 18 80 H-18 Q-32 80 -34 66Z',null,11);path('M-22 -46 V54',null,8,'#ffffffcc')})}
function bottle(a,c,t){put(a,c[0],c[1],t,()=>{a.path('M-34 -30 Q-40 -56 -14 -66 V-96 H16 V-66 Q42 -56 36 -30 V86 Q34 100 18 100 H-18 Q-32 100 -34 86Z','#8fd0ea',11);a.path('M-28 6 Q0 14 30 4 V84 Q28 94 16 94 H-16 Q-28 94 -28 84Z','#3f9fd6',0);a.path('M-22 -26 V74',null,8,'#ffffffcc');a.path('M-16 -94 H18 V-120 H-16Z','#c98a4b',9)})}
const flag=(a,c,t,col,k=0)=>put(a,c[0],c[1],t,()=>{const w=sin(k*.33)*9,u=cos(k*.33)*9;a.path('M0 40 V-190',null,17);a.path('M0 38 V-188',null,7,'#e9b978');a.path(`M4 -188 Q50 ${-210+w} 92 ${-186+u} T176 ${-192+w} L170 ${-96+w} Q130 ${-80+u} 92 ${-98+u} T4 -92Z`,col,11);a.path(`M20 -176 Q52 ${-190+w} 84 ${-176+u}`,null,6,'#ffffff80')})
// Brass lantern, matching the solid one that stands on the ground
const lantern=(a,c,t)=>put(a,c[0],c[1],t,()=>{const {path,oval,grad}=a;path('M-40 60 Q-46 2 0 2 Q46 2 40 60',null,17);path('M-40 60 Q-46 2 0 2 Q46 2 40 60',null,7,'#e8a93a');path('M-52 78 Q-40 44 -16 40 L-10 28 H12 L18 40 Q42 44 54 78Z',grad(-50,0,54,0,'#ffe08a','#e8a21f','#9a5f12'),10);path('M-42 82 H44 V164 H-42Z',grad(0,80,0,170,'#fff6c0','#ffd45a','#ff9a2a'),9);oval(1,128,13,24,'#fffdf0',0);path('M-20 82 V164 M22 82 V164 M-42 122 H44',null,5,'#8a5a16');path('M-54 164 H56 L48 190 H-46Z',grad(-50,0,54,0,'#ffe08a','#e8a21f','#9a5f12'),10)})
const scissors=(a,c,o)=>put(a,c[0],c[1],-.12,()=>{for(const s of [-1,1])put(a,36,0,s*(.10+.34*o),()=>{a.path(`M-4 ${-s*2} L150 ${s*12} L144 ${-s*16} L4 ${-s*20}Z`,s>0?'#eef3fb':'#b9c5da',9);a.oval(-40,s*20,27,20,null,17);a.oval(-40,s*20,27,20,null,7,'#e0392e');a.path(`M-16 ${s*10} L6 0`,null,14)});a.oval(36,0,9,9,GOLD,6)})
const handlamp=(a,c,col,t=0)=>put(a,c[0],c[1],t,()=>{a.g.translate(0,76);a.path('M-30 -44 Q0 -100 30 -44',null,13);a.path('M-38 -46 H38 L44 40 H-44Z','#3a4462',11);a.oval(0,-2,25,25,col,9);a.oval(-7,-9,8,7,'#ffffffcc');a.path('M-46 42 H46 V56 H-46Z','#5b6890',9)})
export function drawFigure(a,p){
 const {g,oval,path}=a,role=p.role,[hx,hy]=p.hip,{b,h}=build[role],tl=p.tilt||0
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,CW,CH)
 const at=(x,y)=>[hx+x*cos(tl)-y*sin(tl),hy+x*sin(tl)+y*cos(tl)],shape=pear(0,b,h),shoulderAt=i=>{const q=edge(shape,i?1:-1,-h+58);return at(q[0]*(role==='tec'?1.10:1),q[1]+(role==='tec'?26:0))}
 const low=role==='tec'?96:24
 for(const i of [0,1]){const e=i?1:-1,f=p.feet[i],o=at(e*b*.40,low),dir=f[2]||e,t=f[3]||0,an=[f[0],f[1]-14]
  tube(a,bend(o,an,(p.knee||[0,0])[i]*(low>50?.7:1)))
  put(a,an[0],an[1],t,()=>path(`M0 0 Q${dir*4} 3 ${dir*14} 3 L${dir*52} 5`,null,LIMB))}
 const arm=i=>tube(a,bend(shoulderAt(i),p.hands[i],(p.elbow||[.2,-.2])[i])),hand=i=>oval(p.hands[i][0],p.hands[i][1],20,19,ink)
 for(const i of [0,1])if(!p.front?.[i])arm(i)
 put(a,hx,hy,tl,()=>role==='tec'?travel(a,p.sway):tunic(a,role))
 const c=at((p.face||1)*4,-h-122);put(a,c[0],c[1],p.head??tl,()=>head(a,p))
 for(const i of [0,1])if(p.front?.[i])arm(i)
 const [L,R]=p.hands,s=p.sling||0
 if(p.prop==='match')match(a,R,p.lean||0,p.tick,p.lit)
 if(p.prop==='pour')pour(a,R,p.turnProp||0,p.lean||0,p.tick)
 if(p.prop==='bottle'||p.prop==='kit')bottle(a,[L[0],L[1]+78],p.prop==='kit'?-s*.6:p.turnProp||0)
 if(p.prop==='kit'||p.prop==='lantern')lantern(a,R,s)
 if(p.prop==='flag')flag(a,R,p.turnProp||0,'#e0392e',p.tick)
 if(p.prop==='greenlamp')handlamp(a,R,'#6be08a',s)
 if(p.prop==='scissors')scissors(a,R,p.turnProp||0)
 hand(0);hand(1)
 a.tex.needsUpdate=true
}
// The card moves toward the lens on the same sight line, so a foot planted in front of the body is never cut by the floor.
const CLOSER=.90
export function Figure({p,eye,k=1,tint='#ffffff',shade=true}){
 const a=useMemo(()=>{const a=art(CW,CH);a.tex.anisotropy=8;return a},[]);drawFigure(a,p)
 const blob=useMemo(()=>{const b=art(128,128);b.glow(64,64,64,'#07040fff');return b.tex},[])
 const NEAR=shade?CLOSER:1,K=U*k,y=p.pos[1]+(GY-CH/2)*K,at=[p.pos[0],y,p.pos[2]],near=at.map((v,i)=>eye[i]+(v-eye[i])*NEAR)
 return <group>
  <mesh rotation={[0,p.yaw,0]} position={near as any} scale={NEAR*k}><planeGeometry args={[CW*U,CH*U]}/><meshBasicMaterial map={a.tex} color={tint} onBeforeCompile={mark} alphaTest={.5} side={T.DoubleSide} toneMapped={false}/></mesh>
  {shade&&<mesh rotation={[0,p.yaw*.3+.35,0]} position={at as any} scale={k} castShadow><planeGeometry args={[CW*U,CH*U]}/><meshBasicMaterial map={a.tex} alphaTest={.5} colorWrite={false} depthWrite={false} side={T.DoubleSide}/></mesh>}
  {shade&&p.ground.map((q,i)=><mesh key={i} position={[q.x+.02,p.pos[1]+.013+i*.001,q.z]} rotation-x={-PI/2}><planeGeometry args={[(p.prone?1.3:robed(p.role)?.62:.52)*k*(1+q.lift*.3),.32*k]}/><meshBasicMaterial map={blob} transparent opacity={.85*(1-.55*q.lift)} depthWrite={false}/></mesh>)}
 </group>
}
