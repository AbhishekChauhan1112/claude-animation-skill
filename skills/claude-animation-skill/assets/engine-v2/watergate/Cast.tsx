// Ink figures with lopsided contours and uneven ink, proportioned from measured reference heads and bodies.
// Canvas is 1100x1700, ground at y=1600. A head is 344 units wide inside its outline.
import React,{useMemo} from 'react'
import * as T from 'three'
import {art,ink} from './paint'
const {sin,cos,PI,hypot}=Math
import {build,GY,U} from './rig.mjs'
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
const button=(a,x,y,r=12)=>{a.oval(x,y,r,r,GOLD,6);a.oval(x-r*.28,y-r*.3,r*.3,r*.26,'#fff6cf')}
const shade=(a,x0,y0,x1,y1,dark='#0a0826',k='80')=>{const v=a.g.createLinearGradient(x0,y0,x1,y1);v.addColorStop(0,'#ffffff2e');v.addColorStop(.36,'#ffffff00');v.addColorStop(.62,dark+'00');v.addColorStop(1,dark+k);a.g.fillStyle=v;a.g.fillRect(-340,-540,680,1100)}

const abs=Math.abs
// Skin. The reference look is paper white. Frank Wills was a Black man, and he is drawn as one
const SKIN:any={frank:['#a4683f','#5e3018']}
const suit={spy1:{c:'#3c4660',d:'#28304a',t:'#c8322c'},spy2:{c:'#7a5238',d:'#573624',t:'#e8b23a'},spy3:{c:'#5a6a5c',d:'#3e4c42',t:'#2f5fae'},spy4:{c:'#8a8f9c',d:'#666c7c',t:'#1f7a6a'},spy5:{c:'#2f3038',d:'#1d1e26',t:'#8a2f6a'},nixon:{c:'#2a3560',d:'#1a2244',t:'#b3262c'},staff:{c:'#a8743f',d:'#7c5229',t:'#2f5fae'}} as any
// Business suit: wide 1972 lapels, wide tie, pocket square
function jacket(a,role){const {path,oval}=a,{b,h}=build[role],q=suit[role]
 inked(a,pear(0,b,h),q.c,()=>{path(`M-50 ${-h-12} L60 ${-h-12} L36 -112 L6 -84 L-26 -112Z`,'#fffdf6',7)
  path(`M-16 ${-h+30} H26 L42 -146 L8 -98 L-28 -146Z`,q.t,7);for(let i=0;i<4;i++)path(`M${-24+i*2} ${-150-i*34} L${36-i*2} ${-174-i*34}`,null,7,'#ffffff80')
  path(`M-50 ${-h-12} L-26 -108 L4 46 M60 ${-h-12} L36 -108 L4 46`,null,7)
  for(const e of [-1,1])path(`M${e*44+5} ${-h-8} L${e*92+5} ${-h+66} L${e*70+5} ${-h+104} L${e*88+5} ${-h+122} L${e*28+5} -112Z`,q.d,7)
  path('M-96 -64 H-44 V-44 H-96Z M54 -66 H106 V-46 H54Z',q.d,5);if(q.c==='#8a8f9c'||q.c==='#3c4660')for(let x=-120;x<140;x+=22)path(`M${x} ${-h+130} L${x*1.05} 30`,null,2,'#ffffff24');sheen(a,b,h)})
 streak(a,0,b,h);oval(5,-66,9,9,q.d,5);oval(5,-26,9,9,q.d,5)
 path(`M-52 ${-h-10} L-10 ${-h+18} L-40 ${-h+44} L-66 ${-h+10}Z M62 ${-h-12} L20 ${-h+18} L48 ${-h+42} L76 ${-h+8}Z`,'#fffdf6',6);path(`M-14 ${-h+16} H24 L18 ${-h+46} H-8Z`,q.t,6)
 if(role==='nixon'){path(`M-78 ${-h+82} h26 v17 h-26Z`,'#fff',4);path(`M-76 ${-h+88} h22 M-76 ${-h+95} h22`,null,3,'#c8322c');path(`M-78 ${-h+82} h11 v9 h-11Z`,'#2f5fae',2)}else path(`M58 ${-h+124} l9 -17 l12 13 l11 -12 l4 20Z`,'#fff',4)}
// Night guard: pale blue shirt, navy tie, badge, shoulder patches, belt with the keys
function guard(a){const {path,oval}=a,{b,h}=build.frank
 inked(a,pear(0,b,h),'#7fb0e0',()=>{path('M-240 -84 Q0 -58 240 -84 V80 H-240Z','#26356a',8);path('M6 -60 V50 M-70 -66 Q-80 0 -84 60 M82 -66 Q92 0 98 60',null,5,'#17224a')
  path(`M7 ${-h+50} L9 -90`,null,5,'#4d7fb4');for(const e of [-1,1]){path(`M${e*62-28} ${-h+104} h58 v66 q-29 14 -58 0Z`,'#90bfea',5);path(`M${e*62-30} ${-h+102} h62 v14 l-31 12 l-31 -12Z`,'#90bfea',5)}
  path('M-240 -98 Q0 -72 240 -98 L240 -64 Q0 -38 -240 -64Z','#241c2c',7);sheen(a,b,h)})
 streak(a,0,b,h);path('M-20 -96 H32 V-50 H-20Z',GOLD,7);path('M-6 -84 H18 V-62 H-6Z','#241c2c',4)
 path(`M-14 ${-h+26} H26 L20 ${-h+56} L34 -138 L8 -104 L-20 -138 L-8 ${-h+56}Z`,'#26356a',7)
 path(`M-48 ${-h-10} L6 ${-h+34} L-22 ${-h+62} L-68 ${-h+18}Z M60 ${-h-12} L6 ${-h+34} L36 ${-h+62} L80 ${-h+16}Z`,'#90bfea',7)
 put(a,-58,-h+86,0,()=>{path('M0 -28 L10 -14 L26 -18 L22 0 L30 14 Q16 34 0 40 Q-16 34 -30 14 L-22 0 L-26 -18 L-10 -14Z',GOLD,6);oval(0,8,10,10,'#fff0b0',4)})
 path(`M38 ${-h+88} h52 v17 h-52Z`,'#ffffff',4);a.g.font='900 13px Lato';a.g.textAlign='center';a.g.fillStyle=ink;a.g.fillText('F. WILLS',64,-h+102)
 // key ring on the hip
 put(a,78,-48,.12,()=>{oval(0,10,15,15,null,8);oval(0,10,15,15,null,3.5,'#dfe5f0');for(const [r,c] of [[-.45,'#ffd564'],[0,'#dfe5f0'],[.4,'#ffc23a']] as any)put(a,0,22,r,()=>{oval(0,8,8,8,c,4);path('M-4 14 H4 V44 L-4 40Z',c,4)})})}
// The president: midnight-blue wool, notched lapels, starched collar, burgundy silk, flag pin, folded linen
function president(a){const {path,oval,g}=a,{b,h}=build.nixon,C='#22305e',D='#141d40',E='#3a4a82'
 inked(a,pear(0,b,h),C,()=>{for(let x=-150;x<170;x+=13)path(`M${x} ${-h} L${x*1.04} 40`,null,1.6,'#8fa0d828');path(`M-52 ${-h-14} L64 ${-h-14} L40 -104 L7 -70 L-28 -104Z`,'#fffefb',7);path('M7 -200 V-74',null,3,'#c9c4d6')
  // tie with woven stripe, dimple and bar
  path(`M-15 ${-h+34} H29 L45 -138 L8 -84 L-29 -138Z`,'#8a1626',7);g.save();g.clip(new Path2D(`M-15 ${-h+34} H29 L45 -138 L8 -84 L-29 -138Z`));for(let i=0;i<7;i++){path(`M-60 ${-h+62+i*42} L70 ${-h+22+i*42}`,null,6,'#3a0610');path(`M-60 ${-h+68+i*42} L70 ${-h+28+i*42}`,null,2.4,'#e8c06a')}path(`M7 ${-h+36} Q12 ${-h+66} 7 ${-h+92}`,null,6,'#5a0c18');g.restore();path('M-12 -176 H30',null,8);path('M-11 -176 H29',null,4,GOLD)
  path(`M-52 ${-h-14} L-28 -100 L5 44 M64 ${-h-14} L40 -100 L5 44`,null,7)
  for(const e of [-1,1]){path(`M${e*46+6} ${-h-10} L${e*92+6} ${-h+58} L${e*66+6} ${-h+92} L${e*86+6} ${-h+112} L${e*26+6} -104Z`,E,7);path(`M${e*50+6} ${-h+8} L${e*84+6} ${-h+58} L${e*58+6} ${-h+90} M${e*76+6} ${-h+113} L${e*31+6} -128`,null,2.4,'#8fa0d8a0');path(`M${e*82-30} -58 h62 v17 h-62Z`,D,5)}
  path(`M-104 ${-h+158} Q-112 -70 -108 20 M116 ${-h+158} Q124 -70 120 20`,null,3,'#0c1230a0');sheen(a,b,h)})
 streak(a,0,b,h);for(const y of [-62,-18]){oval(7,y,10,10,D,5);oval(5,y-2,3.4,3.4,'#8fa0d8')}
 // collar, knot, flag pin, three points of linen
 path(`M-54 ${-h-12} L-8 ${-h+16} L-34 ${-h+48} L-68 ${-h+8}Z M66 ${-h-14} L22 ${-h+16} L50 ${-h+46} L80 ${-h+6}Z`,'#fffefb',6);path(`M-14 ${-h+14} H28 L21 ${-h+46} H-7Z`,'#8a1626',6);path(`M-9 ${-h+24} L22 ${-h+17}`,null,4,'#d8a03c')
 put(a,-70,-h+76,-.12,()=>{path('M-15 -10 h30 v20 h-30Z','#fff',4);for(const y of [-6,1,7])path(`M-13 ${y} h26`,null,3,'#c8241f');path('M-15 -10 h13 v10 h-13Z','#1d3a80',2);oval(16,-12,3,3,GOLD)})
 path(`M58 ${-h+128} h46`,null,5,D);path(`M60 ${-h+126} l8 -20 l10 14 l9 -17 l8 16 l7 -8 l2 15Z`,'#fffefb',4)}
const VEST:any={hip1:{c:'#6f7d3e',d:'#4d5829',l:'#8b9a52',in:'#d9482f'},hip2:{c:'#3f73b8',d:'#29528c',l:'#5c90d2',in:'#ffd24a'},hip3:{c:'#a8552a',d:'#7a3817',l:'#c8733f',in:'#f4ecd8'}}
// Undercover: field jacket, denim jacket with patches, fringed suede
function scruffy(a,role){const {path,oval}=a,{b,h}=build[role],q=VEST[role]
 inked(a,pear(0,b,h),q.in,()=>{if(role==='hip1')for(let i=0;i<8;i++){const y=-h+30+i*38;path(`M-60 ${y} Q6 ${y+18} 70 ${y}`,null,9,i%2?'#ffb23a':'#8a1f4a')}else if(role==='hip2'){put(a,6,-h+142,0,()=>{for(let i=0;i<8;i++)put(a,0,0,i*PI/4,()=>oval(0,-22,11,16,'#ff7a3a',4));oval(0,0,12,12,'#fff',4)})}
  path('M-240 -52 Q0 -30 240 -52 V80 H-240Z',role==='hip2'?'#8a5a34':'#3a5690',7);path('M6 -34 V50',null,5)
  for(const e of [-1,1]){path(`M${e*260} ${-h-30} L${e*36+5} ${-h-14} L${e*52+5} -140 L${e*46+5} -26 L${e*260} -10Z`,q.c,8);if(role!=='hip3'){path(`M${e*86-26} ${-h+92} h54 v52 h-54Z`,q.l,5);path(`M${e*86-28} ${-h+90} h58 v13 l-29 9 l-29 -9Z`,q.d,5)}else for(let i=0;i<8;i++)path(`M${e*(50+i*11)+5} ${-h+130} l${e*2} 40`,null,4,q.d);path(`M${e*88-24} -86 h50 v12 h-50Z`,q.d,5)}
  sheen(a,b,h)})
 streak(a,0,b,h)
 for(const e of [-1,1])path(`M${e*34+5} ${-h-14} L${e*86+5} ${-h+22} L${e*78+5} ${-h+64} L${e*36+5} ${-h+44}Z`,q.d,7)
 if(role==='hip2'){put(a,-84,-h+120,0,()=>{oval(0,0,17,17,'#fff',5);path('M0 -17 V17 M0 0 L-12 12 M0 0 L12 12',null,4)})}
 if(role==='hip1'){path(`M-34 ${-h+10} Q6 -176 46 ${-h+8}`,null,6,'#c98a3a');oval(6,-184,13,13,'#e8c84a',5);path('M6 -196 V-172 M6 -184 L-3 -175 M6 -184 L15 -175',null,3)}
 if(role==='hip3')put(a,82,-60,0,()=>path('M-14 -16 H16 V22 H-14Z',GOLD,5))}
// The same jackets from behind: yoke, seams, a patch
function behind(a,role){const {path,oval}=a,{b,h}=build[role],q=VEST[role];inked(a,pear(0,b,h),q.c,()=>{path('M-240 -20 Q0 2 240 -20 V80 H-240Z',role==='hip2'?'#8a5a34':'#3a5690',7);path(`M-200 ${-h+92} Q0 ${-h+128} 200 ${-h+92}`,null,6,q.d);path(`M-70 ${-h+110} Q-82 -120 -76 -24 M76 ${-h+110} Q90 -120 84 -24`,null,5,q.d);path('M-240 -58 Q0 -36 240 -58 L240 -22 Q0 0 -240 -22Z',q.l,6);if(role==='hip3')for(let i=-6;i<7;i++)path(`M${i*18+4} ${-h+112} l1 44`,null,4,q.d);else{oval(4,-h+176,34,34,'#fff',6);path(`M4 ${-h+142} V${-h+210} M4 ${-h+176} L-20 ${-h+200} M4 ${-h+176} L28 ${-h+200}`,null,6)}sheen(a,b,h)});streak(a,0,b,h);path(`M-60 ${-h-8} Q4 ${-h+22} 70 ${-h-10} L76 ${-h+20} Q4 ${-h+54} -68 ${-h+22}Z`,q.d,7)}
// The lookout: short-sleeved mustard shirt, brown slacks
function lookoutShirt(a){const {path,oval}=a,{b,h}=build.watch;inked(a,pear(0,b,h),'#e0a02c',()=>{for(let x=-120;x<150;x+=30)path(`M${x} ${-h} L${x*1.06} -70`,null,5,'#b8741a');path('M-240 -70 Q0 -46 240 -70 V80 H-240Z','#6a4630',8);path('M6 -50 V50',null,5);path('M-240 -84 Q0 -60 240 -84 L240 -62 Q0 -38 -240 -62Z','#33222a',6);sheen(a,b,h)});streak(a,0,b,h);path('M-10 -82 H24 V-54 H-10Z',GOLD,5)
 path(`M-52 ${-h-10} L6 ${-h+44} L-28 ${-h+72} L-78 ${-h+22}Z M64 ${-h-12} L6 ${-h+44} L40 ${-h+72} L90 ${-h+20}Z`,'#f0b84a',7);for(const y of [-h+98,-h+146,-h+194])oval(7,y,7,7,'#fff',4)}
const wedge='M-34 9 Q-14 -13 30 -10 Q36 -4 32 3 Q4 -2 -26 17 Q-35 17 -34 9Z'
const teeth=(a,x)=>{a.path(`M${x-50} 84 Q${x-40} 66 ${x} 68 Q${x+44} 66 ${x+52} 82 Q${x+44} 112 ${x+4} 113 Q${x-42} 112 ${x-50} 84Z`,snow,9);a.path(`M${x-46} 90 Q${x} 96 ${x+47} 89 M${x-25} 71 L${x-23} 110 M${x+1} 69 V112 M${x+27} 70 L${x+25} 109`,null,5)}
const EYES:any={wary:'lid',stern:'lid',doubt:'lid',plain:'lid',smug:'lid',kind:'arc',happy:'arc',oh:'ring',shock:'ring',sly:'lid',squint:'cross',tired:'lid',wave:'arc'}
const HAIRC:any={frank:'#1a1118',hip1:'#33201c',hip2:'#d99a3c',hip3:'#7a4326',watch:'#5a4334',nixon:'#1e1922',staff:'#3a241e',spy1:'#5a5560',spy2:'#1b1418',spy3:'#1b1418',spy4:'#8a8590',spy5:'#2c1c1a'}
function face(a,p){
 const {path,oval,g}=a,m=p.mood,d=p.face||1,lx=(p.look||0)*52,role=p.role,kind=EYES[m]||'lid',shut=p.blink||0,pop=p.pop||0,y=role==='nixon'?-4:4,dark=!!SKIN[role],hc=HAIRC[role]
 for(const s of [-1,1]){
  const x=s*(kind==='ring'?47:44)+lx,brow=(yy,q)=>put(a,x+s*3,yy-pop*7,q,()=>{g.scale(s*(role==='nixon'?1.12:1),role==='nixon'?1.45:1);path(wedge,role==='hip2'?'#a86a20':role==='spy4'?'#6a6570':ink,0)})
  if(kind==='ring'){if(shut>.5)path(`M${x-32} ${y} Q${x} ${y+14} ${x+32} ${y}`,null,10);else{const k=1+pop*.10;oval(x,y,36*k,38*k*(1-shut*.6),snow,9);oval(x+(p.look||0)*13,y+4+(p.down||0)*12,11,13*(1-shut*.6),ink)}brow(-54,s*.30)}
  else if(kind==='cross'){path(s<0?`M${x-24} ${y-18} L${x+18} ${y+2} L${x-24} ${y+20}`:`M${x+24} ${y-18} L${x-18} ${y+2} L${x+24} ${y+20}`,null,12);brow(y-44,s*-.22)}
  else if(kind==='arc'){path(`M${x-27} ${y+10} Q${x} ${y-24} ${x+27} ${y+10}`,null,11);brow(y-48,s*.20)}
  else{const drop=shut*24+(m==='tired'?7:0),q=m==='stern'?s*-.05:0
   g.save();g.beginPath();g.rect(x-50,y-3+drop,100,60);g.clip();if(dark)oval(x,y+3,30,27,snow,6);oval(x+(p.look||0)*(dark?9:4),y+3+(p.down||0)*6,dark?14:17,(dark?18:25)*(1-shut*.75),ink);g.restore()
   put(a,x,y-4+drop,q,()=>path('M-31 0 Q0 -4 31 -1',null,10));if(m==='tired')path(`M${x-22} ${y+34} Q${x} ${y+42} ${x+22} ${y+33}`,null,5,dark?'#6a3a20':'#a79ab8')
   brow(y-36-(m==='doubt'&&s===d?14:0),m==='stern'?s*.02:m==='doubt'?s*(s===d?.30:.02):s*.14)}}
 // noses and beards that tell people apart
 if(role==='nixon'){path(`M${lx-7} 12 Q${lx-7} 40 ${lx-25} 60 Q${lx-26} 78 ${lx-4} 78 Q${lx+24} 82 ${lx+36} 66 Q${lx+34} 54 ${lx+20} 44 Q${lx+15} 30 ${lx+18} 12`,snow,8);path(`M${lx-14} 72 q6 -8 14 -2`,null,4);path(`M${lx-60} 62 Q${lx-74} 90 ${lx-62} 116 M${lx+70} 58 Q${lx+84} 88 ${lx+72} 114`,null,6,'#8a7f98')}
 if(role==='hip3'||role==='spy3')path(`M${lx-50} 78 Q${lx-20} 54 ${lx+4} 66 Q${lx+28} 54 ${lx+58} 74 Q${lx+34} 92 ${lx+4} 80 Q${lx-26} 94 ${lx-50} 78Z`,hc,5)
 const Y=role==='nixon'?14:role==='hip3'||role==='spy3'?12:0
 if(m==='shock')teeth(a,lx)
 else if(m==='oh')oval(lx+4,94+Y,17,21+pop*5,ink,3)
 else if(kind==='arc'){path(`M${lx-40} ${74+Y} Q${lx+4} ${88+Y} ${lx+48} ${70+Y} Q${lx+44} ${116+Y} ${lx+6} ${118+Y} Q${lx-36} ${116+Y} ${lx-40} ${74+Y}Z`,ink,7);if(role==='nixon')path(`M${lx-32} ${80+Y} Q${lx+4} ${92+Y} ${lx+42} ${76+Y} L${lx+38} ${92+Y} Q${lx+4} ${104+Y} ${lx-28} ${96+Y}Z`,snow,0);else path(`M${lx-16} 110 Q${lx+4} 94 ${lx+26} 107 Q${lx+6} 124 ${lx-16} 110Z`,'#f07f74',0)}
 else if(m==='doubt')path(`M${lx-26} ${96+Y} Q${lx-2} ${82+Y} ${lx+12} ${92+Y} T${lx+36} ${86+Y}`,null,10)
 else if(m==='smug'||m==='sly')path(`M${lx-20} ${82+Y} Q${lx+4} ${92+Y} ${lx+34} ${74+Y} Q${lx+22} ${108+Y} ${lx-20} ${82+Y}Z`,ink,5)
 else path(`M${lx-20} ${94+Y} Q${lx+4} ${(m==='stern'?90:102)+Y} ${lx+28} ${90+Y}`,null,9.5)}
const gloss=a=>{const v=a.g.createLinearGradient(-150,-220,170,-90);v.addColorStop(0,'#ffffff38');v.addColorStop(.45,'#ffffff00');v.addColorStop(1,'#14082890');a.g.fillStyle=v;a.g.fillRect(-300,-300,600,700)}
const side=[[-164,14,8],[-178,-80,8],[-130,-172,9],[-30,-206,10],[82,-198,13],[162,-138,18],[184,-50,19],[172,18,17],[148,-50,10]]
// From behind: hair over the whole skull, a cap with its strap
function nape(a,role){const {path,oval}=a,c=HAIRC[role]
 if(role==='hip3'){inked(a,[[-150,-90,8],[0,-120,11],[156,-92,16],[176,0,20],[160,84,20],[96,150,20],[4,166,18],[-90,150,12],[-156,84,9],[-172,0,8]],c,()=>{for(let i=-3;i<4;i++)path(`M${i*40+4} -80 Q${i*46+4} 40 ${i*36+4} 156`,null,5,'#5a3018');gloss(a)});inked(a,[[-172,-52,8],[-172,-140,8],[-106,-224,9],[4,-242,11],[118,-220,15],[182,-140,19],[182,-50,18],[4,-22,14]],'#efe6d0',()=>{path('M4 -242 V-30 M4 -242 Q-90 -170 -104 -40 M4 -242 Q98 -170 112 -40',null,5,'#b8ab8c');path('M-220 -66 Q4 -26 220 -66 V-10 H-220Z','#c8322c',6);path('M-34 -46 H42 V-14 H-34Z','#8a2320',5);gloss(a)});return}
 inked(a,[[-120,-168,9],[0,-214,11],[128,-176,15],[196,-70,18],[206,60,20],[200,180,20],[164,222,20],[84,236,18],[4,240,16],[-84,234,12],[-160,218,10],[-198,176,8],[-206,40,8],[-184,-90,8]],c,()=>{for(let i=-4;i<5;i++)path(`M4 -200 Q${i*50} -60 ${i*42} 230`,null,5,'#6a4a3c');gloss(a)});path('M-190 -74 Q4 -40 196 -72 L198 -42 Q4 -8 -194 -46Z','#d9482f',7);for(let i=-3;i<4;i++)oval(i*46+6,-46+abs(i)*-4,6,6,'#ffd24a')}
function hair(a,p){if(p.back&&p.role.startsWith('hip')){nape(a,p.role);return}const {path,oval}=a,role=p.role,c=HAIRC[role],top=(low,mid)=>inked(a,[...side,[122,mid-6,9],[30,low,8],[-60,low-14,8],[-122,mid,8],[-144,-40,8]],c,()=>gloss(a))
 if(role==='frank'){ // short natural hair: a soft uneven edge
  const q:any[]=[];for(let i=0;i<=18;i++){const t=PI*(1.02-1.04*i/18),w=i%2?6:-3;q.push([cos(t)*(176+w)+4,-34-sin(t)*(176+w),8+i*.6])}q.push([150,-34,10],[132,-74,8],[70,-104,8],[4,-108,8],[-62,-102,8],[-122,-72,8],[-146,-30,8]);inked(a,q,c,()=>{for(let i=0;i<120;i++){const t=PI*a.rnd(),r=110+66*a.rnd();oval(cos(t)*r+4,-34-sin(t)*r,3.2,3.2,i%3?'#4a3440':'#0d070c')}gloss(a)});for(const e of [-1,1])path(`M${e*150+(e>0?4:0)} -40 L${e*156} 26`,null,13,c)}
 else if(role==='hip1'){inked(a,[[-120,-168,9],[0,-214,11],[128,-176,15],[196,-70,18],[206,60,20],[196,176,20],[160,214,18],[138,150,12],[150,20,10],[122,-74,8],[40,-128,8],[2,-150,8],[-44,-126,8],[-118,-66,8],[-142,20,8],[-136,150,9],[-160,212,9],[-196,170,8],[-206,40,8],[-184,-90,8]],c,()=>{path('M0 -200 Q-150 -150 -172 170 M10 -200 Q156 -150 176 170 M-20 -180 Q-120 -130 -150 40 M30 -180 Q130 -130 158 40',null,5,'#7a5a48');gloss(a)});path('M-172 -88 Q4 -140 186 -84 L188 -56 Q4 -112 -176 -60Z','#d9482f',7);for(let i=-3;i<4;i++)oval(i*46+6,-104+abs(i)*7,6,6,'#ffd24a')}
 else if(role==='hip2'){inked(a,[[-150,-140,8],[-60,-212,9],[50,-216,11],[158,-150,16],[204,-40,19],[214,70,20],[176,120,18],[148,60,12],[146,-30,9],[96,-92,8],[60,-66,8],[10,-104,8],[-40,-66,8],[-88,-100,8],[-138,-24,8],[-144,70,8],[-184,118,9],[-212,60,8],[-198,-50,8]],c,()=>{path('M-60 -190 Q-160 -100 -176 90 M60 -194 Q160 -110 180 90 M0 -200 Q-30 -150 -40 -80 M10 -200 Q50 -150 62 -80',null,5,'#a86a20');gloss(a)})}
 else if(role==='hip3'){top(-104,-86);for(const e of [-1,1])path(`M${e*150} -30 Q${e*168} 40 ${e*140} 84`,null,26,c);inked(a,[[-164,-86,8],[-168,-150,8],[-104,-222,9],[4,-240,11],[116,-218,15],[176,-148,19],[172,-84,18],[4,-112,12]],'#efe6d0',()=>{path('M-200 -104 Q4 -140 200 -104 V-60 H-200Z','#c8322c',6);gloss(a)});inked(a,[[-120,-110,8],[-176,-88,9],[-90,-66,11],[4,-60,14],[100,-66,17],[186,-86,18],[130,-108,12],[4,-124,6]],'#e2d6bb',()=>{})}
 else if(role==='watch'){inked(a,[[-164,-20,8],[-170,-90,8],[-130,-168,9],[-96,-194,9],[100,-196,14],[140,-166,17],[178,-84,18],[170,-16,16],[146,-66,10],[96,-120,8],[-80,-122,8],[-138,-70,8]],c,()=>{for(let i=-7;i<8;i++)path(`M${i*18+4} -194 L${i*19+4} -128`,null,4,'#8a6a54');gloss(a)})}
 else if(role==='nixon'){inked(a,[[-162,16,8],[-176,-80,8],[-134,-170,9],[-40,-212,10],[74,-208,13],[160,-140,18],[184,-50,19],[172,20,17],[148,-44,10],[128,-104,8],[74,-140,8],[34,-96,8],[4,-84,8],[-28,-96,8],[-66,-142,8],[-124,-100,8],[-144,-40,8]],c,()=>{for(const e of [-1,1])for(let i=0;i<4;i++)path(`M${e*(166-i*7)+(e>0?6:0)} ${-70+i*4} Q${e*(168-i*7)} -30 ${e*(158-i*5)+(e>0?6:0)} 6`,null,3.4,'#8f8aa4');path('M4 -90 Q-40 -170 -120 -150 M4 -90 Q60 -180 140 -140 M20 -110 Q80 -170 150 -110',null,5,'#5a5068');gloss(a)})}
 else if(role==='spy1'){for(const e of [-1,1])inked(a,[[e*150,20,9],[e*182,-20,14],[e*186,-84,14],[e*150,-122,12],[e*142,-60,8]].slice(),c,()=>{});path('M-60 -164 Q0 -150 70 -166',null,6,c)}
 else if(role==='spy4'){top(-118,-92);path('M-120 -160 Q-20 -120 130 -150 M-140 -120 Q-80 -140 0 -130',null,5,'#c9c4d2')}
 else if(role==='spy2'){top(-112,-100);path('M-110 -172 Q0 -140 140 -160 M-126 -140 Q-20 -112 120 -134 M-80 -190 Q20 -164 120 -182',null,5,'#5a4a62')}
 else top(-120,-94)
 if(role==='spy5'){const x=(p.look||0)*52;for(const s of [-1,1]){path(`M${s*45+x-34} -22 H${s*45+x+34} V30 Q${s*45+x} 48 ${s*45+x-34} 30Z`,null,10)}path(`M${x-12} -4 H${x+12}`,null,9)}}
function head(a,p){const {path,oval,g}=a,role=p.role,d=p.face||1,sk=facing(d).map(q=>[q[0],q[1],q[2]*.80]),S=SKIN[role]||[snow,'#a99acb'],hc=HAIRC[role]
 inked(a,sk,S[0],()=>{const v=g.createRadialGradient(-38,-34,92,-14,-10,196);v.addColorStop(0,S[0]+'00');v.addColorStop(.55,S[1]+'00');v.addColorStop(1,S[1]+'99');g.fillStyle=v;g.fillRect(-220,-220,440,440);if(S[0]!==snow){const w=g.createRadialGradient(-60,-40,10,-50,-30,130);w.addColorStop(0,'#ffd9a855');w.addColorStop(1,'#ffd9a800');g.fillStyle=w;g.fillRect(-220,-220,440,440)}
  if(p.back)path('M-220 -220 H220 V96 Q110 134 0 130 Q-110 134 -220 96Z',hc,0)
  if(role==='nixon'||role==='hip1'){const t=g.createLinearGradient(0,60,0,160);t.addColorStop(0,'#6a608000');t.addColorStop(1,'#6a608070');g.fillStyle=t;g.fillRect(-200,60,400,110)}})
 if(!p.back)face(a,p)
 hair(a,p)
 if(p.mood==='shock'){const q=(1-(p.pop||0))*10,x=-14;path(`M${-188+x} ${-24+q} Q${-228+x} ${36+q} ${-196+x} ${46+q} Q${-160+x} ${46+q} ${-170+x} ${16+q} Q${-174+x} ${-2+q} ${-188+x} ${-24+q}Z`,'#8fd6ff',7)}}
// ---- things in the hand. Origin at the hand
const at0=(a,c,t,fn)=>put(a,c[0],c[1],t,fn)
const PROPS:any={
 torch:(a,c,t)=>at0(a,c,t,()=>{const {path}=a;path('M-17 70 H17 V-40 H-17Z','#2c3140',10);for(let i=0;i<4;i++)path(`M-15 ${54-i*14} H15`,null,4,'#6a7288');path('M-32 -82 H32 L20 -38 H-20Z','#c9cfda',10);path('M-32 -86 H32',null,14,'#fff6cf')}),
 handset:(a,c,t)=>at0(a,c,t,()=>{const {path}=a;path('M-14 -86 Q16 -84 16 0 Q16 84 -14 88 L-44 92 Q-58 70 -46 48 L-20 44 Q-10 0 -20 -44 L-46 -48 Q-58 -70 -44 -90Z','#f0e6cf',11);path('M4 -56 Q10 0 4 56',null,5,'#ffffff')}),
 burger:(a,c,t,b=0)=>at0(a,c,t,()=>{const {path,oval,g}=a;if(b){g.beginPath();g.rect(-120,-120,300,260);g.save();const q=new Path2D();q.rect(-120,-120,300,260);for(const [x,y,r] of (b>1?[[-58,-52,30],[-66,-14,30],[-56,22,28],[-30,-34,26],[-32,8,26]]:[[-58,-52,28],[-66,-14,28],[-56,22,26]]))q.arc(x,y,r,0,7,true);g.clip(q,'evenodd')}path('M-58 -18 Q-54 -74 0 -76 Q56 -74 60 -18Z','#e39a3c',10);for(const [x,y] of [[-26,-52],[4,-60],[32,-46],[-6,-38]])oval(x,y,5,3.4,'#fff0c8');path('M-64 -16 Q-40 -2 -20 -12 Q0 2 22 -12 Q44 0 66 -16 L62 -4 H-60Z','#6cc04a',6);path('M-60 -4 H62 V10 H-60Z','#5a2f1e',7);path('M-52 -2 L-30 18 L-8 0Z M12 0 L34 16 L54 -2Z','#ffc63a',5);path('M-58 12 H60 Q56 36 30 36 H-28 Q-54 36 -58 12Z','#e39a3c',9);if(b)g.restore()}),
 glasses:(a,c,t)=>at0(a,c,t,()=>{const {path,oval}=a;for(const e of [-1,1]){path(`M${e*34-22} 20 L${e*34-26} -44 H${e*34+26} L${e*34+22} 20Z`,'#2f3444',10);path(`M${e*34-28} -44 H${e*34+28} V-60 H${e*34-28}Z`,'#4a5268',9)}path('M-12 -20 H12 V0 H-12Z','#4a5268',8);path('M-44 -30 V8 M24 -30 V8',null,5,'#8a93ac')}),
 strips:(a,c,t)=>PROPS.strip(a,c,t),
 badge:(a,c,t,b=0)=>at0(a,c,t,()=>{const {path,oval}=a;a.g.scale(1.3,1.3);path('M-46 -118 H46 V-6 H-46Z','#3a2218',10);path('M-46 -118 H46 V-104 H-46Z','#5a3626',5);path('M0 -100 L12 -88 L30 -92 L28 -70 Q38 -40 0 -18 Q-38 -40 -28 -70 L-30 -92 L-12 -88Z',GOLD,7);oval(0,-62,13,13,'#fff0b0',5);path('M0 -71 V-53 M-9 -62 H9',null,3.5);path('M-20 -84 L-14 -46',null,5,'#fff6cf');if(b>.02){a.g.save();a.g.translate(18,-86);a.g.rotate(b*.5);a.g.scale(b,b);path('M0 -78 Q5 -9 9 -8 Q66 -4 74 0 Q12 5 9 8 Q5 12 0 78 Q-5 12 -9 8 Q-66 4 -74 0 Q-12 -5 -9 -8 Q-5 -12 0 -78Z','#fffdf0',0);a.g.restore()}}),
 radio:(a,c,t)=>at0(a,c,t,()=>{const {path,oval}=a;path('M22 -96 V-210',null,12);path('M22 -96 V-208',null,5,'#dfe5f0');path('M-34 -98 H36 V72 H-34Z','#3a4256',11);for(let i=0;i<5;i++)path(`M-20 ${-78+i*13} H22`,null,5,'#8a93ac');path('M-22 0 H24 V44 H-22Z','#c9cfda',5);oval(-18,-110,9,8,GOLD,5)}),
 strip:(a,c,t)=>at0(a,c,t,()=>{const {path,g}=a,d='M-19 -10 Q-26 38 -14 76 Q-4 110 -22 152 L-12 144 L-4 156 L4 145 L14 154 Q30 112 20 74 Q10 36 19 -10Z';path(d,null,17);const v=g.createLinearGradient(-24,0,26,0);v.addColorStop(0,'#eef1f6');v.addColorStop(.55,'#c3cad6');v.addColorStop(1,'#8d96a8');path(d,v as any,0);g.save();g.clip(new Path2D(d));for(let i=0;i<13;i++)path(`M-40 ${i*13-8} H40`,null,1.6,'#7f889b80');path('M-30 58 Q0 74 34 52',null,7,'#ffffffb0');g.restore()})}
export function drawFigure(a,p){
 const {g,oval,path}=a,role=p.role,[hx,hy]=p.hip,{b,h}=build[role],tl=p.tilt||0
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,CW,CH)
 const at=(x,y)=>[hx+x*cos(tl)-y*sin(tl),hy+x*sin(tl)+y*cos(tl)],shape=pear(0,b,h),shoulderAt=i=>{const q=edge(shape,i?1:-1,-h+58);return at(q[0],q[1])},c=at((p.face||1)*4,-h-122),ht=p.head??tl
 for(const i of [0,1]){const e=i?1:-1,f=p.feet[i],o=at(e*b*.40,24),dir=f[2]||e,t=f[3]||0,an=[f[0],f[1]-14]
  tube(a,bend(o,an,(p.knee||[0,0])[i]));put(a,an[0],an[1],t,()=>{path(`M0 -24 L0 0 Q${dir*4} 3 ${dir*14} 3 L${dir*50} 5`,null,38);path(`M0 -20 L0 0 Q${dir*4} 3 ${dir*14} 3 L${dir*50} 5`,null,19,role.startsWith('hip')?'#4a2f2a':'#2a2030');if(role==='nixon'){path(`M${dir*-9} -26 L${dir*-9} 2 Q${dir*20} 16 ${dir*58} 12 Q${dir*70} 4 ${dir*56} -8 Q${dir*30} -14 ${dir*12} -26Z`,'#15121c',6);path(`M${dir*28} -5 Q${dir*44} -3 ${dir*54} 1`,null,5,'#aab4d8')}})}
 const arm=i=>{if(p.shade)return;const q=bend(shoulderAt(i),p.hands[i],(p.elbow||[.2,-.2])[i]);tube(a,q);if(p.gloves){const [m,w]=[q[1],q[2]],d=hypot(w[0]-m[0],w[1]-m[1])||1,u=[(w[0]-m[0])/d,(w[1]-m[1])/d];put(a,w[0]-u[0]*34,w[1]-u[1]*34,Math.atan2(u[1],u[0]),()=>path('M-24 -19 L30 -17 V17 L-24 19 Q-30 0 -24 -19Z','#e8f4f2',8))}}
 // White rubber gloves keep their fingers. V stands for two raised fingers
 const hand=i=>{const [x,y]=p.hands[i];if(p.gloves){const up=y<hy-h*.6?-1:1;put(a,x,y,(i?1:-1)*.10,()=>{for(const [dx,l,r] of [[-20,30,-.34],[-7,38,-.10],[7,38,.10],[20,30,.34]])put(a,dx,up*10,r*-up,()=>path(`M0 0 V${up*l}`,null,22));path(`M${i?-22:22} 4 L${i?-42:42} ${up*18}`,null,22);oval(0,0,27,25,'#e8f4f2',9);for(const [dx,l,r] of [[-20,30,-.34],[-7,38,-.10],[7,38,.10],[20,30,.34]])put(a,dx,up*10,r*-up,()=>path(`M0 0 V${up*l}`,null,10,'#e8f4f2'));path(`M${i?-18:18} 3 L${i?-40:40} ${up*17}`,null,10,'#e8f4f2');oval(0,2,20,17,'#e8f4f2')})}
  else if(role==='nixon'){const m=bend(shoulderAt(i),p.hands[i],(p.elbow||[.2,-.2])[i])[1],d=hypot(x-m[0],y-m[1])||1,u=[(x-m[0])/d,(y-m[1])/d];put(a,x-u[0]*33,y-u[1]*33,Math.atan2(u[1],u[0]),()=>{path('M-13 -17 H13 V17 H-13Z','#fffefb',7);oval(3,2,4,4,GOLD,2)});if(p.lean<=.5)oval(x,y,20,19,ink);else put(a,x,y,(i?1:-1)*.16,()=>{for(const r of [-.30,.30])put(a,r*20,-8,r,()=>{path('M0 0 V-54',null,19)});oval(0,0,23,22,ink)})}
  else oval(x,y,20,19,ink)}
 for(const i of [0,1])if(!p.front?.[i])arm(i)
 put(a,hx,hy,tl,()=>role==='frank'?guard(a):role.startsWith('hip')?(p.back?behind(a,role):scruffy(a,role)):role==='watch'?lookoutShirt(a):role==='nixon'?president(a):jacket(a,role))
 put(a,c[0],c[1],ht,()=>head(a,p))
 for(const i of [0,1])if(p.front?.[i])arm(i)
 if(p.shade){g.globalCompositeOperation='source-atop';g.fillStyle=`rgba(16,12,26,${p.shade})`;g.fillRect(0,0,CW,CH);g.globalCompositeOperation='source-over'}
 if(p.prop&&PROPS[p.prop]&&p.held!==false)PROPS[p.prop](a,p.hands[1],p.turnProp||0,p.prop==='badge'?Math.max(0,p.lit-1):p.bites);if(p.prop==='strips'&&p.second)PROPS.strip(a,p.hands[0],-(p.turnProp||0))
 if(!p.shade){hand(0);hand(1)}a.tex.needsUpdate=true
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
  {shade&&!p.bust&&(p.fast?[]:p.ground).map((q,i)=><mesh key={i} position={[q.x+.02,p.pos[1]+.013+i*.001,q.z]} rotation-x={-PI/2}><planeGeometry args={[.52*k*(1+q.lift*.3),.32*k]}/><meshBasicMaterial map={blob} transparent opacity={.85*(1-.55*q.lift)} depthWrite={false}/></mesh>)}
 </group>
}
