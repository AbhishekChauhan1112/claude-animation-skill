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
const button=(a,x,y,r=12)=>{a.oval(x,y,r,r,GOLD,6);a.oval(x-r*.28,y-r*.3,r*.3,r*.26,'#fff6cf')}
const shade=(a,x0,y0,x1,y1,dark='#0a0826',k='80')=>{const v=a.g.createLinearGradient(x0,y0,x1,y1);v.addColorStop(0,'#ffffff2e');v.addColorStop(.36,'#ffffff00');v.addColorStop(.62,dark+'00');v.addColorStop(1,dark+k);a.g.fillStyle=v;a.g.fillRect(-340,-540,680,1100)}
// Outline of a robe from narrow shoulders to a wide hem at height B. w is the half width of the hem.
const robe=(b,h,B,w,sw)=>[[-b*.32,-h,8],[b*.32,-h-2,12],[b*.76,-h+32,17],[b*.93,-h*.60,20],[b*1.03,-h*.18,21],[w*.90+sw*.4,B*.48,22],[w+sw,B-48,23],[w*.93+sw*1.2,B-3,22],[w*.42+sw,B+9,20],[-w*.42+sw,B+10,17],[-w*.93+sw*1.2,B-2,12],[-w*1.01+sw,B-46,9],[-w*.91+sw*.4,B*.48,8],[-b*1.03,-h*.18,8],[-b*.93,-h*.60,8],[-b*.74,-h+34,8]]
// A small coiled dragon in gold thread
function dragon(a,x,y,k,c=GOLD,ln='#5a1a12'){const {g,path,oval}=a;g.save();g.translate(x,y);g.scale(k,k);const d='M34 -38Q-6 -62 -34 -34Q-54 0 -18 14Q18 24 30 2Q32 -18 8 -16Q-10 -12 -6 2M-18 14Q-44 26 -40 48Q-14 62 14 46Q34 34 52 44'
 path(d,null,23,ln);path(d,null,13,c);path(d,null,3,'#fff0b8');for(const [u,v,r] of [[-50,-22,-.6],[-52,8,-1.4],[20,30,2.6],[38,4,1.6],[-12,58,3]])put(a,u,v,r,()=>path('M-7 0L0 -14L7 0Z','#e2422a',4,ln));oval(40,-40,20,16,c,6,ln);oval(56,-34,12,9,c,5,ln);oval(41,-45,4,4,ln);path('M30 -54Q18 -72 4 -70M44 -56Q44 -74 32 -82M62 -36Q80 -44 76 -58',null,5,ln);for(const [u,v] of [[-44,40],[50,18],[-30,-56]])path(`M${u} ${v}l-14 -8m14 8l-16 4m16 -4l-6 14`,null,6,c);g.restore()}
const cloudlet=(a,x,y,k,c)=>a.path(`M${x-26*k} ${y+8*k}q0 -22 ${20*k} -22q${22*k} 0 ${20*k} 18q-4 12 -16 6M${x+10*k} ${y+8*k}q12 -20 ${28*k} 0`,null,5*k,c)
// Round-collar robe with a belt, cut above the ankles. A napkin is tucked into the neck.
function servant(a,sw=0,bib=true){const {path,oval}=a,{b,h}=build.taster,B=128
 inked(a,robe(b,h,B,b*1.26,sw),'#12977f',()=>{
  for(let j=0;j<8;j++)for(let i=-3;i<4;i++){const x=i*62+(j%2)*31,y=-h+70+j*62;path(`M${x} ${y-13}L${x+11} ${y}L${x} ${y+13}L${x-11} ${y}Z`,'#27b79a',0)}
  path(`M40 ${-60} Q54 40 58 ${B+20}`,null,7);path(`M-70 -40 Q-92 40 -94 ${B+20}`,null,4,'#0a5a4e')
  path(`M-240 ${B-30} Q0 ${B-12} 240 ${B-30} V${B+40} H-240Z`,'#0c6a5c',6);path(`M-240 ${B-20} Q0 ${B-2} 240 ${B-20}`,null,4,GOLD)
  path('M-200 -98 Q0 -76 200 -98 L200 -62 Q0 -38 -200 -62Z','#2b1c28',7);for(const x of [-74,-26,24,72])path(`M${x-15} ${-90+3} h30 v24 h-30Z`,GOLD,5)
  shade(a,-150,-60,170,10,'#04201c')})
 streak(a,0,b,h)
 path(`M-52 ${-h+2} Q4 ${-h+44} 60 ${-h} L66 ${-h+24} Q4 ${-h+76} -58 ${-h+26}Z`,'#0c6a5c',8)
 if(bib){path(`M-60 ${-h+34} Q4 ${-h+62} 68 ${-h+32} Q92 ${-h+110} 66 ${-h+176} Q36 ${-h+166} 6 ${-h+190} Q-24 ${-h+168} -58 ${-h+180} Q-84 ${-h+104} -60 ${-h+34}Z`,'#fffaf0',9);path(`M-30 ${-h+66} Q-40 ${-h+116} -30 ${-h+158} M34 ${-h+66} Q48 ${-h+112} 36 ${-h+152}`,null,4,'#cdbfb4');oval(26,-h+104,11,9,'#d98a3a');oval(8,-h+126,6,5,'#d98a3a')}}
// Imperial robe, yellow with dragons, for the father and later the son
function imperial(a,role,len,sw=0){const {path,oval}=a,{b,h}=build[role],B=len,w=role==='emperor'?158:140
 inked(a,robe(b,h,B,w,sw),'#f7b718',()=>{
  for(const [x,y,k] of [[-86,-190,.8],[92,-176,.8],[-92,40,.9],[98,60,.9],[-20,120,.8]])cloudlet(a,x,y,k,'#d9801a')
  path(`M-240 ${B-84} Q-120 ${B-120} 0 ${B-84} T240 ${B-84} V${B+40} H-240Z`,'#1c4fa8',7);path(`M-240 ${B-62} Q-150 ${B-92} -60 ${B-60} T110 ${B-60} T260 ${B-62}`,null,8,'#fff3da');path(`M-240 ${B-40} Q-150 ${B-68} -60 ${B-38} T110 ${B-38} T260 ${B-40}`,null,8,'#2fae96');path(`M-220 ${B-24} Q0 ${B-8} 220 ${B-24} V${B+40} H-220Z`,'#b3201c',6)
  path('M-200 -104 Q0 -82 200 -104 L200 -62 Q0 -38 -200 -62Z','#b3201c',7);for(const x of [-84,-30,28,84]){path(`M${x-17} -93 h34 v26 h-34Z`,'#7fd0ae',6);path(`M${x-8} -86 h14`,null,4,'#d9f5e6')}
  path(`M-22 -52 L-26 ${B*.42} H34 L28 -52Z`,'#b3201c',7);path(`M-12 -40 L-15 ${B*.42-12} H23 L19 -40Z`,null,4,GOLD)
  shade(a,-160,-40,180,40,'#5a1a04','90')})
 streak(a,0,b,h);dragon(a,2,-h+128,.92,'#e8472a')
 path(`M-54 ${-h-4} Q-20 ${-h+34} 4 ${-h+58} Q28 ${-h+34} 66 ${-h-6} L74 ${-h+22} Q36 ${-h+66} 6 ${-h+84} Q-26 ${-h+62} -62 ${-h+22}Z`,'#b3201c',8);path(`M-42 ${-h-8} L4 ${-h+48} L54 ${-h-8}Z`,'#fffaf0',7)}
// Prince: blue silk, crossed collar, a gold crane
function princely(a,len,sw=0){const {path,oval,g}=a,{b,h}=build.prince,B=len
 inked(a,robe(b,h,B,134,sw),'#2467d6',()=>{
  for(let j=0;j<9;j++)for(let i=-3;i<4;i++){const x=i*70+(j%2)*35,y=-h+90+j*58;if(y<B-60){oval(x,y,12,12,null as any,4,'#5b9af0');oval(x,y,4,4,'#9cc6ff')}}
  path(`M-240 ${B-46} Q0 ${B-28} 240 ${B-46} V${B+40} H-240Z`,'#12367e',6);path(`M-240 ${B-34} Q0 ${B-16} 240 ${B-34}`,null,5,GOLD)
  path(`M16 -50 Q26 ${B*.5} 34 ${B+20}`,null,6);path(`M-60 -40 Q-84 ${B*.5} -84 ${B} M80 -40 Q98 ${B*.5} 98 ${B}`,null,4,'#143f8c')
  shade(a,-150,-40,170,30,'#06103c','90')
  path(`M-66 ${-h-12} Q-20 -206 44 -132`,null,37);path(`M-66 ${-h-12} Q-20 -206 44 -132`,null,24,'#fff3da');path(`M74 ${-h-12} Q36 -232 4 -184`,null,37);path(`M74 ${-h-12} Q36 -232 4 -184`,null,24,'#fff3da');path(`M-62 ${-h-12} Q-17 -206 46 -136 M71 ${-h-12} Q34 -230 6 -187`,null,4,GOLD)
  path('M-200 -140 Q0 -118 200 -140 L200 -76 Q0 -52 -200 -76Z','#c2241f',7);path('M-200 -108 Q0 -86 200 -108',null,11);path('M-200 -108 Q0 -86 200 -108',null,5,GOLD)})
 streak(a,0,b,h);oval(8,-96,25,25,'#7fd0ae',8);oval(8,-96,9,9,'#c2241f',5);path(`M2 -70 Q-10 0 -4 60 M16 -70 Q24 0 18 70`,null,13);path(`M2 -70 Q-10 0 -4 60 M16 -70 Q24 0 18 70`,null,5,'#e8472a')}
// Tang plate armour: rows of small scales and two polished "bright mirror" discs
function armour(a,role){const {path,oval,g,grad}=a,{b,h}=build[role],cord=role==='guard'?'#e2482a':'#2fae96'
 path(`M-${b*.96} -56 L-${b*1.18} 92 Q-40 118 -10 96 L-6 -40Z`,'#4b5877',11);path(`M${b*.96} -56 L${b*1.20} 92 Q50 120 14 96 L8 -40Z`,'#3a4562',13)
 for(const e of [-1,1]){g.save();g.beginPath();g.rect(e<0?-200:8,-60,192,200);g.clip();for(let j=0;j<5;j++)for(let i=0;i<6;i++){const x=e*(18+i*24+(j%2)*10),y=-26+j*27;if(Math.abs(x)<b*(1.02+j*.035))path(`M${x-11} ${y-14}h22v18q-11 12 -22 0Z`,j%2?'#7f8fb4':'#94a4c8',4.5)}path(`M${e*20} 88 L${e*b*1.12} 78`,null,9,cord);g.restore()}
 inked(a,pear(0,b,h),'#5f6f95',()=>{
  for(let j=0;j<9;j++)for(let i=-6;i<=6;i++){const x=i*25+(j%2)*12.5,y=-h+66+j*32;path(`M${x-12} ${y-18}h24v22q-12 13 -24 0Z`,j%3===2?'#c9a24a':'#8c9cc2',4.5);path(`M${x-6} ${y-12}v10`,null,3.5,'#e6eefc')}
  path('M-200 -92 Q0 -70 200 -92 L200 -50 Q0 -26 -200 -50Z','#7a2a1c',8);path('M-200 -72 Q0 -48 200 -72',null,5,GOLD);sheen(a,b,h)})
 streak(a,0,b,h)
 // One large polished mirror on the chest, held by two straps
 for(const e of [-1,1]){path(`M${e*40} ${-h+92} L${e*66} ${-h+4}`,null,22);path(`M${e*40} ${-h+92} L${e*66} ${-h+4}`,null,10,cord)}{const y=-h+138,v=g.createRadialGradient(-16,y-20,4,4,y,60);oval(4,y,66,62,GOLD,11);v.addColorStop(0,'#ffffff');v.addColorStop(.35,'#dfe9f8');v.addColorStop(1,'#6f84ac');g.fillStyle=v;g.beginPath();g.ellipse(4,y,49,45,0,0,7);g.fill();path(`M-45 ${y}a49 45 0 1 0 98 0a49 45 0 1 0 -98 0`,null,5);path(`M-26 ${y-8}q6 -26 32 -30`,null,8,'#ffffff');for(let i=0;i<8;i++)oval(4+57.5*Math.cos(i*Math.PI/4),y+53.5*Math.sin(i*Math.PI/4),4.5,4.5,'#7a2a1c')}
 path('M-32 -98 H40 L32 -40 Q4 -26 -24 -40Z',GOLD,9);oval(4,-74,10,10,'#7a2a1c',5);oval(-15,-78,4,4,ink);oval(23,-78,4,4,ink);path('M-16 -54 Q4 -42 24 -54',null,5)
 path(`M-70 ${-h-4} Q4 ${-h+42} 78 ${-h-6} L84 ${-h+26} Q46 ${-h+58} 16 ${-h+54} L30 ${-h+92} L4 ${-h+80} L-16 ${-h+94} L-8 ${-h+54} Q-44 ${-h+52} -78 ${-h+28}Z`,cord,9)}
const pauldron=(a,e,cord)=>{const {path}=a;path(`M${-e*20} -30 Q${e*44} -40 ${e*58} 20 Q${e*62} 46 ${e*52} 62 Q${e*16} 62 ${-e*12} 44Z`,'#7f8fb4',10);path(`M${-e*16} 0 Q${e*22} 0 ${e*56} 14 M${-e*14} 24 Q${e*22} 28 ${e*58} 38`,null,6);path(`M${-e*12} 38 Q${e*20} 54 ${e*50} 54`,null,6,cord);a.oval(e*20,-16,9,9,GOLD,5)}
// Pill maker: ink-dark robe with cranes and a yin and yang disc
function sage(a,len,sw=0){const {path,oval,g}=a,{b,h}=build.alch,B=len
 inked(a,robe(b,h,B,146,sw),'#4a3a68',()=>{
  for(const [x,y,k] of [[-80,-200,.9],[92,-150,.8],[-92,20,1],[96,70,1],[-40,140,.9],[60,190,.9]])cloudlet(a,x,y,k,'#a48fd0')
  path(`M-240 ${B-50} Q0 ${B-32} 240 ${B-50} V${B+40} H-240Z`,'#1d1630',6);path(`M-240 ${B-38} Q0 ${B-20} 240 ${B-38}`,null,4,'#d9c8ff')
  path('M-200 -86 Q0 -64 200 -86 L200 -58 Q0 -34 -200 -58Z','#e9dcc0',7);shade(a,-150,-40,170,30,'#08041c','a0')
  path(`M-66 ${-h-12} Q-34 -170 -16 ${B+20}`,null,40);path(`M-66 ${-h-12} Q-34 -170 -16 ${B+20}`,null,26,'#1d1630');path(`M74 ${-h-12} Q44 -170 34 ${B+20}`,null,40);path(`M74 ${-h-12} Q44 -170 34 ${B+20}`,null,26,'#1d1630');path(`M-52 ${-h-12} Q-20 -170 -2 ${B+20} M60 ${-h-12} Q30 -170 20 ${B+20}`,null,4,'#d9c8ff')})
 streak(a,0,b,h)}
const wedge='M-34 9 Q-14 -13 30 -10 Q36 -4 32 3 Q4 -2 -26 17 Q-35 17 -34 9Z'
const teeth=(a,x)=>{a.path(`M${x-50} 84 Q${x-40} 66 ${x} 68 Q${x+44} 66 ${x+52} 82 Q${x+44} 112 ${x+4} 113 Q${x-42} 112 ${x-50} 84Z`,snow,9);a.path(`M${x-46} 90 Q${x} 96 ${x+47} 89 M${x-25} 71 L${x-23} 110 M${x+1} 69 V112 M${x+27} 70 L${x+25} 109`,null,5)}



const EYES={soft:'dot',wary:'lid',stern:'lid',doubt:'lid',plain:'lid',smug:'lid',kind:'arc',happy:'arc',oh:'ring',shock:'ring',chew:'lid',sleep:'shut',dead:'cross'}
const LOW={taster:0,emperor:10,prince:6,heir:16,guard:8,guard2:8,alch:4},HAIR='#2a1a2a',WHITE='#e9e6f2'
function beard(a,lx,long,c,line,k=0){const {path}=a // hangs below the chin, over the robe
 path(`M${lx-52} 92 Q${lx-62} 150 ${lx-34} ${long*.62} Q${lx-18+k} ${long*.9} ${lx+4+k} ${long} Q${lx+28+k} ${long*.86} ${lx+42} ${long*.60} Q${lx+66} 146 ${lx+58} 90 Q${lx+34} 118 ${lx+4} 116 Q${lx-28} 118 ${lx-52} 92Z`,c,10);path(`M${lx-24} 134 Q${lx-22} ${long*.6} ${lx-2+k} ${long*.86} M${lx+6} 134 Q${lx+8} ${long*.6} ${lx+4+k} ${long*.92} M${lx+34} 132 Q${lx+32} ${long*.55} ${lx+16+k} ${long*.8}`,null,3.5,line)}
function face(a,p){
 const {path,oval,g}=a,m=p.mood,d=p.face||1,lx=(p.look||0)*52,role=p.role,kind=EYES[m]||'lid',shut=p.blink||0,pop=p.pop||0,y=LOW[role],old=role==='alch',dad=role==='emperor'
 if(role==='taster'||old)for(const s of [-1,1])oval(lx+s*(kind==='ring'?94:88),60,22,13,'#ff9da877')
 for(const s of [-1,1]){
  const x=s*(kind==='ring'?47:44)+lx,brow=(yy,q)=>put(a,x+s*3,yy-pop*7,q,()=>{g.scale(s*(old?1.25:1),old?1.3:1);path(wedge,old?WHITE:ink,old?7:0)})
  if(kind==='ring'){
   if(shut>.5)path(`M${x-32} ${y} Q${x} ${y+14} ${x+32} ${y}`,null,10)
   else{const k=1+pop*.10;oval(x,y,36*k,38*k*(1-shut*.6),snow,9);oval(x+(p.look||0)*13,y+4+(p.down||0)*12,11,13*(1-shut*.6),ink)}
   brow(-54,s*.30)
  }else if(kind==='dot'){if(shut>.5)path(`M${x-24} ${y+6} Q${x} ${y+16} ${x+24} ${y+6}`,null,10);else{oval(x+(p.look||0)*6,y+4,14,21*(1-shut*.6),ink);oval(x+(p.look||0)*6-5,y-5,5,6,'#ffffff')}brow(y-46,s*.12)}
  else if(kind==='shut'){path(`M${x-28} ${y-2} Q${x} ${y+20} ${x+28} ${y-2}`,null,11);brow(y-34,s*.10)}
  else if(kind==='cross'){path(`M${x-22} ${y-20} L${x+22} ${y+22} M${x+22} ${y-20} L${x-22} ${y+22}`,null,14);brow(y-50,s*-.25)}
  else if(kind==='arc'){path(`M${x-27} ${y+10} Q${x} ${y-24} ${x+27} ${y+10}`,null,11);brow(y-48,s*.20)}
  else{
   const drop=shut*24,q=m==='stern'?s*-.05:0
   g.save();g.beginPath();g.rect(x-50,y-3+drop,100,60);g.clip();oval(x+(p.look||0)*4,y+3+(p.down||0)*5,17,25*(1-shut*.75),ink);g.restore()
   put(a,x,y-4+drop,q,()=>path('M-31 0 Q0 -4 31 -1',null,10))
   brow(y-36-(m==='doubt'&&s===d?14:0),m==='stern'?s*.02:m==='doubt'?s*(s===d?.30:.02):s*.14)
  }
 }
 if(dad||old){const c=dad?HAIR:WHITE,l=dad?'#6a4a6a':'#a49cba'
  beard(a,lx,old?300:226+90*(p.open?.[0]||0)+(m==='chew'?5*sin(p.tick*.95):0),c,l,(p.sway||0)*.5+(m==='chew'?6*sin(p.tick*.95):0));if(kind==='ring'||m==='oh'||m==='dead')oval(lx+4,102,17,15+pop*4,'#7a1a20',5);if(m==='dead')path(`M${lx-8} 104 Q${lx-6} 138 ${lx+8} 138 Q${lx+22} 136 ${lx+18} 104Z`,'#f07f74',6)
  path(`M${lx+2} 62 Q${lx-30} 50 ${lx-66} 84 Q${lx-86} 112 ${lx-82} 136 Q${lx-60} 104 ${lx-28} 88 Q${lx-8} 84 ${lx+2} 76 Q${lx+16} 84 ${lx+38} 88 Q${lx+70} 104 ${lx+92} 132 Q${lx+94} 108 ${lx+74} 82 Q${lx+34} 50 ${lx+2} 62Z`,c,7);return}
 const grd=role==='guard'||role==='guard2';
 const my=0
 if(m==='chew'){const w=sin(p.tick*.95),u=Math.cos(p.tick*.95);path(`M${lx+34} 62 Q${lx+78+w*8} ${58+u*4} ${lx+76+w*7} ${92+u*5} Q${lx+66} 114 ${lx+34} 106`,snow,9);path(`M${lx-24+w*6} ${88+u*4} Q${lx+2+w*7} ${80+u*7} ${lx+30+w*5} ${90-u*3}`,null,10);return}
 if(m==='sleep'){oval(lx+6,92,11+3*sin(p.tick*.13),10+4*sin(p.tick*.13),ink,3);return}
 if(m==='shock')teeth(a,lx)
 else if(m==='oh')oval(lx+4,94+my*.6,17,21+pop*5,ink,3)
 else if(kind==='arc'){path(`M${lx-40} 74 Q${lx+4} 88 ${lx+48} 70 Q${lx+44} 120 ${lx+6} 122 Q${lx-36} 120 ${lx-40} 74Z`,ink,7);path(`M${lx-16} 110 Q${lx+4} 94 ${lx+26} 107 Q${lx+6} 124 ${lx-16} 110Z`,'#f07f74',0)}
 else if(m==='doubt')path(`M${lx-26} ${92+my} Q${lx-2} ${78+my} ${lx+12} ${88+my} T${lx+36} ${82+my}`,null,10)
 else if(m==='smug')path(`M${lx-20} 78 Q${lx+4} 88 ${lx+34} 70 Q${lx+22} 104 ${lx-20} 78Z`,ink,5)
 else if(grd)path(`M${lx-13} 88 Q${lx+4} 84 ${lx+21} 87`,null,8.5)
 else path(`M${lx-20} ${88+my} Q${lx+4} ${(m==='stern'?84:98)+my} ${lx+28} ${84+my}`,null,9.5)
 if(grd){const w=m==='shock'?56:m==='oh'?50:30,q=(p.sway||0)*.7;for(const e of [-1,1]){const x=lx+4+e*w,y0=m==='shock'?92:m==='oh'?96:88;path(`M${x+e*4} ${y0-4} Q${x+e*30} ${y0} ${x+e*32} ${y0+50} Q${x+e*32} ${y0+110} ${x+e*24+q} ${y0+162} Q${x+e*24} ${y0+106} ${x+e*22} ${y0+54} Q${x+e*19} ${y0+14} ${x+e*4} ${y0+4}Z`,HAIR,1.5)}}
}
// Crown with a flat board and strings of beads that swing with the head
export function crown(a,p){const {path,oval,grad}=a,q=(p.sway||0)*.6
 path('M-112 -96 Q-122 -172 -96 -204 H104 Q132 -170 124 -96 Q4 -66 -112 -96Z',grad(-110,0,130,0,'#3a2a48','#1e1428','#120a18'),12);path('M-116 -112 Q4 -80 126 -112 L126 -84 Q4 -52 -114 -84Z',GOLD,8);oval(5,-104,17,17,'#d8342a',7);path('M-150 -140 H-112 M124 -140 H168',null,17);path('M-150 -140 H-112 M124 -140 H168',null,7,GOLD)
 path('M-190 -232 L150 -246 L204 -196 L-150 -180Z','#2a1c36',12);path('M-150 -180 L204 -196 L204 -178 L-150 -160Z',GOLD,8);path('M-160 -218 L140 -231',null,6,'#7a5f98')
 for(let i=0;i<8;i++){const x=-134+i*45,y=-164-i*2.3;path(`M${x} ${y}Q${x+q*.4} ${y+40} ${x+q} ${y+84}`,null,4);for(let k=0;k<4;k++)oval(x+q*(k/3)**1.5,y+16+k*21,8.5,8.5,['#e8472a','#fff3da','#2fae96','#ffc23a'][(k+i)%4],4.5)}
 for(const e of [-1,1]){path(`M${e*150+8} ${-150}Q${e*166+8+q} -60 ${e*160+8+q} 20`,null,9);path(`M${e*150+8} ${-150}Q${e*166+8+q} -60 ${e*160+8+q} 20`,null,4,'#d8342a');oval(e*160+8+q,30,11,15,'#7fd0ae',6)}}
function futou(a,sw){const {path,grad}=a // black gauze cap in two steps, with two long stiff tails behind
 for(const e of [-1,1])put(a,e*118+4,-84,e*-.10+sw*.004,()=>{path(`M0 -13 Q${e*80} -24 ${e*156} -8 Q${e*172} 6 ${e*150} 16 Q${e*70} 6 0 13Z`,'#3a2c48',10);path(`M${e*20} -3 Q${e*84} -10 ${e*146} 2`,null,4,'#8d78a4')})
 inked(a,[[-96,-150,8],[-104,-226,8],[-70,-272,9],[4,-262,11],[76,-276,14],[112,-228,16],[106,-150,16]],grad(-100,-270,110,-150,'#574568','#33263f','#1b1226'),()=>{path('M4 -268 Q8 -210 4 -150',null,6,'#120a18');path('M-76 -190 Q-78 -236 -56 -252',null,9,'#9a86b0')})
 inked(a,[[-146,-62,8],[-156,-116,8],[-118,-164,8],[4,-178,11],[126,-164,17],[164,-114,20],[154,-60,20],[4,-42,12]],grad(-150,-180,160,-60,'#4d3c5e','#2c2036','#181020'),()=>{path('M-190 -92 Q0 -54 190 -92 V-40 H-190Z','#150d1e',7);path('M-118 -112 Q-108 -140 -76 -152',null,9,'#8d78a4')})}
function helm(a,role,sw){const {path,oval,grad}=a,c=role==='guard'?'#e2482a':'#2fae96'
 for(let i=0;i<7;i++){const t=(i-3)*26;path(`M4 -250 Q${t*.5+sw*1.2} -330 ${t*1.25+sw*2.6} ${-388+Math.abs(t)*.9}`,null,30);}for(let i=0;i<7;i++){const t=(i-3)*26;path(`M4 -250 Q${t*.5+sw*1.2} -330 ${t*1.25+sw*2.6} ${-388+Math.abs(t)*.9}`,null,18,i%2?c:'#ff8a5a')}
 for(const e of [-1,1])path(`M${e*120} -110 Q${e*196} -60 ${e*196} 54 Q${e*176} 92 ${e*138} 82 L${e*132} -20Z`,'#7f8fb4',12);for(const e of [-1,1])path(`M${e*140} -40 L${e*192} -34 M${e*140} 4 L${e*196} 12 M${e*140} 46 L${e*194} 54`,null,6)
 inked(a,[[-150,-64,8],[-160,-140,8],[-112,-214,9],[-30,-246,10],[44,-246,13],[124,-212,17],[168,-136,20],[158,-62,20],[4,-46,12]],grad(-150,-240,160,-60,'#c3d0ea','#7f8fb4','#46526f'),()=>{path('M4 -260 V-40 M-74 -240 Q-96 -150 -84 -60 M84 -240 Q108 -150 94 -60',null,8);path('M-190 -104 Q0 -68 190 -104 V-44 H-190Z',GOLD,8);path('M-112 -150 Q-104 -196 -66 -214',null,10,'#ffffffa0')})
 path('M-34 -92 L4 -138 L44 -92 L4 -62Z',GOLD,8);oval(4,-96,11,12,c,5);path('M-16 -262 H26 L18 -240 H-8Z',GOLD,8)}
function head(a,p){
 const {path,oval,grad,g}=a,role=p.role,d=p.face||1,sk=facing(d).map(q=>[q[0],q[1],q[2]*.80]),back=p.back,royal=role==='emperor'||role==='heir'
 if(role==='prince'){path('M-30 -176 Q-52 -248 4 -262 Q62 -250 40 -176Z',HAIR,12)}
 if(role==='alch'){path('M-40 -160 Q-62 -236 4 -250 Q74 -238 50 -160Z',WHITE,12)}
 inked(a,sk,snow,()=>{
  const v=g.createRadialGradient(-38,-34,92,-14,-10,196);v.addColorStop(0,'#ffffff00');v.addColorStop(.55,'#efe9f700');v.addColorStop(1,'#a99acb99');g.fillStyle=v;g.fillRect(-220,-220,440,440)
  const c=role==='alch'?WHITE:HAIR
  if(role==='prince'||role==='alch'){path('M-220 -220 H220 V-8 L150 -22 Q132 -96 40 -110 Q-60 -116 -122 -70 L-140 -14 L-220 0Z',c,8);path('M-104 -128 Q-60 -156 -10 -156 M30 -152 Q84 -148 116 -108',null,6,role==='alch'?'#a49cba':'#6a4a6a')}
  else if(royal&&p.lean>=.5){path('M-220 -220 H220 V-8 L150 -22 Q132 -96 40 -110 Q-60 -116 -122 -70 L-140 -14 L-220 0Z',c,8)}
  else{path('M-220 -200 V16 L-150 8 L-130 -80 V-200Z',c,8);path('M220 -200 V16 L156 8 L138 -80 V-200Z',c,8)}
  if(back)path('M-220 -220 H220 V90 Q110 134 0 130 Q-110 134 -220 90Z',c,0)
  if(role!=='prince'&&role!=='alch'){const t=g.createLinearGradient(0,-90,0,-10);t.addColorStop(0,'#5a4a7a99');t.addColorStop(1,'#5a4a7a00');g.fillStyle=t;g.fillRect(-200,-90,400,80)}})
 if(!back)face(a,p)
 if(royal){if(p.lean<.5)crown(a,p);else{path('M-24 -168 Q-44 -224 4 -234 Q54 -226 36 -168Z',HAIR,12);path('M-34 -176 H46',null,17);path('M-34 -176 H46',null,7,GOLD)}}
 else if(role==='taster')futou(a,p.sway||0)
 else if(role==='guard'||role==='guard2')helm(a,role,p.sway||0)
 else if(role==='prince'){path('M-52 -172 L-60 -226 L-30 -206 L4 -248 L40 -206 L70 -228 L60 -172 Q4 -152 -52 -172Z',GOLD,10);oval(5,-196,12,14,'#d8342a',6);path('M-104 -196 L112 -206',null,15);path('M-104 -196 L112 -206',null,6,'#ffe39a')}
 else{path('M-62 -176 L-54 -236 H64 L72 -176 Q4 -156 -62 -176Z','#2a1c36',11);path('M-60 -190 Q4 -170 70 -190',null,6,GOLD);path('M-100 -212 L112 -222',null,15);path('M-100 -212 L112 -222',null,6,'#c98a4b')}
 if(p.mood==='shock'&&p.sweat!==false){const q=(1-(p.pop||0))*10,x=role==='taster'||royal?-24:0;path(`M${-188+x} ${-54+q} Q${-228+x} ${6+q} ${-196+x} ${16+q} Q${-160+x} ${16+q} ${-170+x} ${-14+q} Q${-174+x} ${-32+q} ${-188+x} ${-54+q}Z`,'#8fd6ff',7)}
}
// ---- hand props. Origin at the hand.
const sticks=(a,c,t,food=1)=>put(a,c[0],c[1],t,()=>{const {path}=a,one=s=>{path(`M${s*5} 40 L${s*25} -226`,null,14);path(`M${s*5} 38 L${s*25} -224`,null,6.5,'#eef3fb');path(`M${s*5} 38 L${s*9} -14`,null,6.5,GOLD)}
 one(-1) // one stick behind the slice, one in front
 if(food>.5){path('M-44 -178 Q-52 -214 -18 -222 L30 -226 Q56 -220 50 -186 Q48 -160 18 -160 L-22 -156 Q-42 -158 -44 -178Z','#f3c08a',10);path('M-44 -186 Q-50 -214 -18 -222 L30 -226 Q54 -220 51 -196 Q4 -190 -44 -186Z','#b84a14',5);path('M-26 -208 Q0 -214 26 -214',null,5,'#ffb070');path('M-24 -172 L26 -176',null,4,'#d08a52')}
 one(1)})
const glint=(a,x,y,k)=>{const s=26*k;if(s>1){a.path(`M${x} ${y-s*1.6} Q${x+s*.14} ${y-s*.14} ${x+s*1.2} ${y} Q${x+s*.14} ${y+s*.14} ${x} ${y+s*1.6} Q${x-s*.14} ${y+s*.14} ${x-s*1.2} ${y} Q${x-s*.14} ${y-s*.14} ${x} ${y-s*1.6}Z`,'#ffffff',5,'#8fb4e8')}}
const casket=(a,c,open=1)=>{const {path,oval}=a,[x,y]=c,w=74;if(open>.05){path(`M${x-w} ${y-34} L${x-w+10} ${y-34-86*open} H${x+w-10} L${x+w} ${y-34}Z`,'#d98a1a',11);path(`M${x-w+16} ${y-42} L${x-w+22} ${y-28-80*open} H${x+w-22} L${x+w-16} ${y-42}Z`,'#ffcf5a',5);path(`M${x-w+4} ${y-34} H${x+w-4} V${y-22} H${x-w+4}Z`,'#fff3da',6);for(let i=0;i<5;i++)oval(x-48+i*24,y-38,12,12,'#d8201a',6)}else path(`M${x-w-4} ${y-52} H${x+w+4} V${y-32} H${x-w-4}Z`,'#ffcf5a',10)
 path(`M${x-w} ${y-34} H${x+w} V${y+34} H${x-w}Z`,a.grad(x-w,0,x+w,0,'#ffe08a','#f0ab2a','#a8660f'),11);oval(x,y-2,13,13,'#8a4a10',6);path(`M${x-54} ${y+8}q10 -26 28 -14M${x+54} ${y+8}q-10 -26 -28 -14`,null,5,'#8a4a10')}
const drumstick=(a,c,t)=>put(a,c[0],c[1],t,()=>{a.path('M0 20 L0 -70',null,26);a.path('M0 18 L0 -70',null,13,'#fff3da');a.oval(-7,24,10,10,'#fff3da',7);a.oval(8,24,10,10,'#fff3da',7);a.path('M-36 -96 Q-46 -160 2 -172 Q50 -160 40 -98 Q28 -62 2 -60 Q-26 -62 -36 -96Z','#c2571a',11);a.path('M-20 -120 Q-20 -146 4 -154',null,8,'#ffb070')})
const goblet=(a,c,t)=>put(a,c[0],c[1],t,()=>{a.path('M-46 -92 Q-44 -30 -10 -22 L-10 6 L-32 22 H36 L14 6 L14 -22 Q48 -30 50 -92Z',a.grad(-46,0,50,0,'#ffe9a0','#f0ab2a','#a8660f'),11);a.path('M-46 -92 Q2 -78 50 -92 Q2 -108 -46 -92Z','#8a2418',8);a.path('M-32 -70 Q-30 -46 -16 -36',null,7,'#fff8d8')})
const dish=(a,c)=>{a.path(`M${c[0]-70} ${c[1]-34} Q${c[0]-60} ${c[1]+30} ${c[0]-24} ${c[1]+34} H${c[0]+28} Q${c[0]+64} ${c[1]+30} ${c[0]+74} ${c[1]-34}Z`,a.grad(c[0]-70,0,c[0]+74,0,'#c98a5a','#9a5f3a','#6a3c26'),11);a.path(`M${c[0]-70} ${c[1]-34} Q${c[0]+2} ${c[1]-14} ${c[0]+74} ${c[1]-34} Q${c[0]+2} ${c[1]-54} ${c[0]-70} ${c[1]-34}Z`,'#4a2a1e',9)}
const halberd=(a,c,t,slide=0)=>put(a,c[0],c[1],t,()=>{const {path,oval}=a;a.g.translate(0,slide*300);path('M0 380 V-600',null,25);path('M0 378 V-600',null,12,'#9c2420');path('M-16 -596 H16 V-560 H-16Z',GOLD,8);path('M-14 -600 L0 -790 L16 -600Z',a.grad(-14,0,16,0,'#f4f8ff','#aebcd6','#7484a4'),10);path('M14 -700 Q92 -720 104 -650 Q70 -664 14 -640Z','#dfe8f6',10);for(const s of [-1,0,1])path(`M${s*8} -556 Q${s*26} -510 ${s*18} -478`,null,17,'#d8342a')})
const pinch=(a,c)=>{a.oval(c[0]-24,c[1]-24,15,15,'#d8201a',7);a.oval(c[0]-29,c[1]-29,4,4,'#ffc0a8')}
export function drawCrown(a,sway){const {g}=a;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,512,360);g.translate(250,298);crown(a,{sway});a.tex.needsUpdate=true}
export function drawFigure(a,p){
 const {g,oval,path}=a,role=p.role,[hx,hy]=p.hip,{b,h}=build[role],tl=p.tilt||0,long=robed(role),grd=role==='guard'||role==='guard2'
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,CW,CH)
 const at=(x,y)=>[hx+x*cos(tl)-y*sin(tl),hy+x*sin(tl)+y*cos(tl)],shape=pear(0,b,h),shoulderAt=i=>{const q=edge(shape,i?1:-1,-h+(grd?72:58));return at(q[0],q[1])}
 const low=role==='taster'?104:24
 for(const i of [0,1]){const e=i?1:-1,f=p.feet[i],o=long?[hx+e*46,GY-90]:at(e*b*.40,low),dir=f[2]||e,t=f[3]||0,an=[f[0],f[1]-14]
  tube(a,bend(o,an,long?0:(p.knee||[0,0])[i]*(low>50?.7:1)))
  put(a,an[0],an[1],t,()=>{const d=`M0 ${long?-20:-34} L0 0 Q${dir*4} 3 ${dir*14} 3 L${dir*52} 5`;if(grd||long){path(d,null,40);path(d,null,20,long?'#fff3da':'#7a2a1c')}else path(`M0 0 Q${dir*4} 3 ${dir*14} 3 L${dir*52} 5`,null,LIMB)})}
 const arm=i=>tube(a,bend(shoulderAt(i),p.hands[i],(p.elbow||[.2,-.2])[i])),hand=i=>oval(p.hands[i][0],p.hands[i][1],20,19,ink)
 for(const i of [0,1])if(!p.front?.[i])arm(i)
 const len=GY-22-hy
 put(a,hx,hy,long?tl*.5:tl,()=>role==='taster'?servant(a,p.sway):role==='emperor'||role==='heir'?imperial(a,role,len,p.sway):role==='prince'?princely(a,len,p.sway):role==='alch'?sage(a,len,p.sway):armour(a,role))
 if(grd)for(const i of [0,1]){const q=shoulderAt(i);put(a,q[0],q[1]-6,tl,()=>pauldron(a,i?1:-1,role==='guard'?'#e2482a':'#2fae96'))}
 const c=at((p.face||1)*4,-h-122);put(a,c[0],c[1],p.head??tl,()=>head(a,p))
 for(const i of [0,1])if(p.front?.[i])arm(i)
 const [L,R]=p.hands
 if(p.prop==='halberd')halberd(a,R,p.turnProp||0,p.lean)
 if(p.prop==='halberdL')halberd(a,L,p.turnProp||0,p.lean)
 if(p.prop==='sticks')sticks(a,R,p.turnProp||0,p.lit)
 if(p.prop==='clean'){sticks(a,R,p.turnProp||0,0);const t=p.turnProp||0,q=Math.max(0,p.lit)*(.75+.25*sin(p.tick*.5));glint(a,R[0]+214*sin(t)+18,R[1]-214*cos(t),q)}
 if(p.prop==='box')casket(a,[(L[0]+R[0])/2,(L[1]+R[1])/2-30],p.lit)
 if(p.prop==='leg')drumstick(a,R,p.turnProp||0)
 if(p.prop==='cup')goblet(a,[R[0],R[1]+20],p.turnProp||0)
 if(p.prop==='bowl')dish(a,[(L[0]+R[0])/2,(L[1]+R[1])/2])
 if(p.prop==='pill')pinch(a,R)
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
