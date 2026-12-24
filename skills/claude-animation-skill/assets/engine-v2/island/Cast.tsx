// Ink figures with lopsided contours and uneven ink, proportioned from measured reference heads and bodies.
// Canvas is 1100x1700, ground at y=1600. A head is 344 units wide inside its outline.
import React,{useMemo} from 'react'
import * as T from 'three'
import {art,ink} from './paint'
const {sin,cos,PI,hypot}=Math
import {build,GY,U,robed,CHART,EXTRA} from './rig.mjs'
import {chartSheet,W as CW_} from './Chart'
export const RED='#e0202c'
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
const TWIG=['#4fae3d','#7cc84a','#2f8a3e']
// A leafy twig, drawn from its cut end
function twig(a,x,y,r,k=1,n=5){put(a,x,y,r,()=>{const {path,g}=a;g.scale(k,k);path('M0 0 Q6 -60 0 -128',null,16);path('M0 0 Q6 -60 0 -128',null,6,'#8a5a34');for(let i=0;i<n;i++){const e=i%2?1:-1,h=-34-i*(86/n)*1.15;put(a,2,h,e*(.95-.10*i),()=>path('M0 4 Q-26 -26 0 -72 Q26 -26 0 4Z',TWIG[i%3],9))}put(a,0,-120,.05,()=>path('M0 6 Q-26 -26 0 -74 Q26 -26 0 6Z',TWIG[1],9))})}
// Leather flying jacket with a sheepskin collar
function jacket(a){const {path}=a,{b,h}=build.pilot
 inked(a,pear(0,b,h),'#8a4f2b',()=>{
  path('M-220 -34 Q0 -8 220 -34 V90 H-220Z','#3d4668',7);path('M4 -14 V70',null,6)
  path(`M4 ${-h+20} V-40`,null,16,'#c9ccd6');path(`M4 ${-h+20} V-40`,null,5)
  path('M-200 -72 Q0 -46 200 -72 V-34 Q0 -8 -200 -34Z','#5c311c',7)
  path(`M-98 ${-h+120} L-34 ${-h+128} L-36 ${-h+186} L-100 ${-h+178}Z`,'#75401f',6);path(`M46 ${-h+128} L108 ${-h+120} L112 ${-h+178} L48 ${-h+186}Z`,'#6b391c',6);path(`M-98 ${-h+136} L-34 ${-h+144} M46 ${-h+144} L110 ${-h+136}`,null,5)
  path(`M-52 ${-h+60} q-24 60 -10 130 M74 ${-h+60} q20 60 8 130`,null,4,'#5c311c')
  sheen(a,b,h)})
 streak(a,0,b,h)}
// Two tails of scarf in the wind. blow is the side it flies to, t the frame.
function tails(a,p,blow,t){const {hip:[x,y]}=p,X=x+blow*34,Y=y-build.pilot.h-2;for(const k of [1,0]){const L=k?250:330,w=k?44:52,q=u=>[X+blow*L*u,Y+20-(k?66:18)*u+26*u*sin(u*7-t*.42+k*2)],A:any[]=[],B:any[]=[];for(let i=0;i<=16;i++){const u=i/16,c=q(u),d=w*(.62+.38*u)*.5;A.push([c[0],c[1]-d]);B.unshift([c[0]+blow*6*u,c[1]+d])}const d=line([...A,...B]);a.path(d,k?'#b5141f':RED,19);a.path(d,k?'#b5141f':RED,0)
   for(const u of [.80,.90]){const m=q(u),n=q(u+.04),e=w*.46;a.path(`M${m[0]} ${m[1]-e} L${n[0]} ${n[1]-e} L${n[0]} ${n[1]+e} L${m[0]} ${m[1]+e}Z`,'#fff0d6',0)}a.path(d,null,9)}}
function wrap(a){const {path}=a,h=build.pilot.h;path(`M-92 ${-h+6} Q-104 ${-h+44} -70 ${-h+60} Q6 ${-h+92} 84 ${-h+58} Q112 ${-h+38} 98 ${-h+2} Q4 ${-h+36} -92 ${-h+6}Z`,RED,17);path(`M-74 ${-h+30} Q4 ${-h+62} 84 ${-h+28}`,null,6,'#8f0f1b');path(`M-80 ${-h+20} Q-60 ${-h+32} -34 ${-h+38}`,null,6,'#ff8a8a')}
function fleece(a){const {path}=a,h=build.pilot.h;path(`M-96 ${-h+4} Q-120 ${-h+44} -84 ${-h+72} Q-50 ${-h+92} -6 ${-h+70} L4 ${-h+44} L16 ${-h+70} Q58 ${-h+92} 96 ${-h+68} Q126 ${-h+40} 102 ${-h} Q4 ${-h+34} -96 ${-h+4}Z`,'#f3e0bd',15);path(`M-76 ${-h+42} q12 14 26 4 M-40 ${-h+62} q12 10 22 0 M40 ${-h+62} q12 8 22 -4 M72 ${-h+38} q12 10 20 -2`,null,5,'#b9986a')}
const UNI={boss:['#1f8a86','#125a5c','#e8dcc0'],captain:['#27407f','#172a58','#202a48'],sailor:['#fbf7ee','#cfd6e4','#fbf7ee'],sailor2:['#fbf7ee','#cfd6e4','#33406b'],digger:['#d9b679','#a07a42','#c79c5e'],docker:['#4f86c6','#2f5a94','#2f5a94']}
function tunic(a,role){
 if(role==='pilot')return jacket(a)
 const {path}=a,{b,h}=build[role],[c,d,leg]=UNI[role]
 inked(a,pear(0,b,h),c,()=>{
  path('M-220 -40 Q0 -16 220 -40 V90 H-220Z',leg,7);path('M4 -16 V70',null,6)
  if(role==='boss'){
   path(`M4 ${-h+20} V-30`,null,6);path('M-200 -104 Q0 -80 200 -104 V-66 Q0 -42 -200 -66Z','#7a4a2a',7);for(const y of [-h+92,-h+136,-h+180])button(a,4,y,12)
   for(let i=0;i<3;i++)path(`M${40+i*22} ${-h+82+i*3} v22 h16 v-22Z`,['#ffc23a','#8a5fd0','#4fae3d'][i],5);path(`M-110 ${-h+92} h62 v48 h-62Z`,d,6)
  }else if(role==='captain'){
   path(`M4 ${-h+20} V-30`,null,6);for(const y of [-h+104,-h+150,-h+196])for(const x of [-44,52])button(a,x,y,12);path('M-200 -84 Q0 -60 200 -84',null,5,'#0f1c40')
   path(`M4 ${-h+110} L-62 ${-h+30} L-30 ${-h+10} L4 ${-h+50} L40 ${-h+8} L72 ${-h+28}Z`,CREAM,7)
  }else{
   if(role==='digger'||role==='docker'){path(`M4 ${-h+20} V-30`,null,6);for(const y of [-h+92,-h+146,-h+200])button(a,4,y,11);for(const x of [-104,40])path(`M${x} ${-h+96} h66 v54 h-66Z`,role==='digger'?'#c79c5e':'#3f74b4',6);if(role==='docker')path(`M-92 ${-h+20} L-76 -60 M104 ${-h+20} L92 -60`,null,24,'#2f5a94')}
   if(role==='sailor2')for(let i=0;i<9;i++)path(`M-220 ${-h+18+i*32} Q0 ${-h+42+i*32} 220 ${-h+18+i*32}`,null,13,'#2b62c4')
   path('M-200 -74 Q0 -50 200 -74 V-44 Q0 -20 -200 -44Z',role==='sailor'?'#2b62c4':'#7a4a2a',7)
   if(role==='sailor'){path(`M-120 ${-h+10} L-84 ${-h+96} L4 ${-h+138} L92 ${-h+94} L128 ${-h+8}Z`,'#2b62c4',9);path(`M-102 ${-h+30} L-70 ${-h+84} L4 ${-h+118} L78 ${-h+82} L110 ${-h+28}`,null,5,'#ffffff');path(`M4 ${-h+124} L-24 ${-h+186} L6 ${-h+174} L34 ${-h+184}Z`,'#1d2f66',8)}
  }
  if(role==='boss'||role==='captain'){path(`M-120 ${-h+34} L-60 ${-h+22} M66 ${-h+20} L128 ${-h+34}`,null,22);path(`M-120 ${-h+34} L-60 ${-h+22} M66 ${-h+20} L128 ${-h+34}`,null,10,GOLD)}
  sheen(a,b,h)})
 streak(a,0,b,h)
 if(role==='boss')path(`M-64 ${-h-6} Q4 ${-h+22} 72 ${-h-6} L70 ${-h+30} Q4 ${-h+54} -62 ${-h+30}Z`,d,9)
}
const wedge='M-34 9 Q-14 -13 30 -10 Q36 -4 32 3 Q4 -2 -26 17 Q-35 17 -34 9Z'
const teeth=(a,x)=>{a.path(`M${x-50} 84 Q${x-40} 66 ${x} 68 Q${x+44} 66 ${x+52} 82 Q${x+44} 112 ${x+4} 113 Q${x-42} 112 ${x-50} 84Z`,snow,9);a.path(`M${x-46} 90 Q${x} 96 ${x+47} 89 M${x-25} 71 L${x-23} 110 M${x+1} 69 V112 M${x+27} 70 L${x+25} 109`,null,5)}


const EYES={soft:'dot',wary:'lid',stern:'lid',doubt:'lid',plain:'lid',smug:'lid',kind:'arc',happy:'arc',oh:'ring',shock:'ring'}
const LOW={pilot:10,boss:4,captain:2,sailor:4,sailor2:8,digger:6,docker:4}
function face(a,p){
 const {path,oval,g}=a,m=p.mood,d=p.face||1,lx=(p.look||0)*52,role=p.role,kind=EYES[m]||'lid',shut=p.blink||0,pop=p.pop||0,y=LOW[role],old=role==='boss',lady=false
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
 if(role==='captain')path(`M${lx+2} 64 Q${lx-30} 48 ${lx-70} 76 Q${lx-30} 82 ${lx+2} 74 Q${lx+34} 82 ${lx+76} 72 Q${lx+36} 48 ${lx+2} 64Z`,'#e58a2e',7)
 const my=role==='captain'?16:0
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
 oval(8,-126,25,25,GOLD,8);if(badge==='wheel'){oval(8,-126,11,11,d,4);path('M8 -146 V-106 M-12 -126 H28',null,4)}else if(badge==='anchor'){path('M8 -146 V-108 M-4 -136 H20 M-10 -120 Q-6 -104 8 -106 Q22 -104 26 -120',null,5,d)}else path('M8 -142 L12 -130 L24 -130 L14 -122 L18 -110 L8 -118 L-2 -110 L2 -122 L-8 -130 L4 -130Z',d,0)
}
function head(a,p){
 const {path,oval,grad,g}=a,role=p.role,d=p.face||1,sk=facing(d).map(q=>[q[0],q[1],q[2]*.80]),back=p.back,lx=(p.look||0)*52
 const HAIR={pilot:'#7a4a24',boss:'#a7a2b8',captain:'#e58a2e',sailor:'#f0b83e',sailor2:'#3a2a30',digger:'#8a5a34',docker:'#d8d2e0'}[role]
 inked(a,sk,snow,()=>{
  const v=g.createRadialGradient(-38,-34,92,-14,-10,196);v.addColorStop(0,'#ffffff00');v.addColorStop(.55,'#efe9f700');v.addColorStop(1,'#a99acb99');g.fillStyle=v;g.fillRect(-220,-220,440,440)
  if(role==='pilot'){ // leather helmet, open at the face
   path('M-230 -230 H230 V230 H60 Q120 150 132 70 Q146 -20 92 -66 Q0 -92 -88 -64 Q-138 -20 -124 66 Q-110 150 -50 230 H-230Z',grad(-160,-160,170,120,'#b06a38','#8a4d27','#552c17'),13)
   path('M-150 -70 Q0 -130 150 -72',null,5,'#5c311c')
  }else if(role==='captain'){ // full ginger beard
   path('M-230 -200 V60 L-140 20 L-128 -80 V-200Z',HAIR,8);path('M230 -200 V60 L150 20 L136 -80 V-200Z','#c96f1f',8)
   path(`M-230 10 L-146 6 Q-120 74 ${lx-64} 70 Q${lx+4} 56 ${lx+72} 68 Q136 70 152 0 L230 0 V230 H-230Z`,grad(-120,20,140,170,'#f0993a','#e08427','#a85a18'),9)
   for(let i=0;i<9;i++)path(`M${-100+i*26} ${112+(i%2)*10} q8 20 2 38`,null,5,'#a85a18')
  }else{path('M-220 -200 V14 L-150 8 L-130 -80 V-200Z',HAIR,8);path('M220 -200 V14 L156 8 L138 -80 V-200Z',HAIR,8);if(role==='sailor2')for(const [x,y] of [[-84,56],[-66,70],[-96,74],[90,52],[74,68]])oval(x+lx*.4,y,5,5,'#d98a62',0)}
  if(back)path('M-220 -220 H220 V80 Q110 120 0 116 Q-110 120 -220 80Z',role==='pilot'?'#8a4d27':HAIR,0)
  const t=g.createLinearGradient(0,-90,0,-10);t.addColorStop(0,'#5a4a7a88');t.addColorStop(1,'#5a4a7a00');g.fillStyle=t;if(role!=='pilot')g.fillRect(-200,-90,400,80)})
 if(!back)face(a,p)
 if(role==='pilot'){
  // Ear pads, chin strap and goggles pushed up on the brow
  for(const e of [-1,1]){oval(e*150,18,30,40,e<0?'#a86233':'#7a4322',11);oval(e*150,18,12,17,'#4a2614',0)}
  put(a,lx*.3,-104,.02*d,()=>{path('M-176 -8 Q0 -54 176 -8 L172 26 Q0 -18 -172 26Z','#4a2f28',9);for(const e of [-1,1]){oval(e*58,-24,56,46,'#d9a441',12);oval(e*58,-24,40,32,grad(e*58-30,-60,e*58+30,10,'#e6fbff','#7fd0ee','#2f86bd'),7);path(`M${e*58-22} -36 q8 -14 22 -14`,null,8,'#ffffff')}path('M-8 -26 H8',null,18)})
 if(p.hat)straw(a,0,-128,-.05,1.02)
 }else if(role==='boss')cap(a,'#fbf6ea','#cfc6b4','star','#125a5c')
 else if(role==='captain'){cap(a,'#fbf6ea','#cfc6b4','anchor','#172a58');if(!p.bare){twig(a,-112,-176,-.62,.95);twig(a,-44,-214,-.20,1.12);twig(a,96,-200,.42,1.0)}}
 else if(role==='sailor'){ // round cap with a ribbon
  inked(a,[[-128,-92,8],[-176,-128,8],[-158,-178,8],[-60,-204,9],[52,-204,12],[160,-172,18],[182,-124,20],[140,-88,18],[0,-74,12]],'#ffffff',()=>{path('M-200 -138 Q0 -106 200 -138',null,6,'#c9d2e2');path('M-128 -168 Q-90 -190 -50 -192',null,8,'#dfe6f2')});inked(a,[[-140,-100,8],[0,-78,9],[146,-100,15],[140,-62,17],[0,-42,13],[-136,-62,8]],'#1d2f66',()=>path('M-120 -72 Q0 -54 100 -66',null,5,'#7d93d6'));path('M132 -78 q46 10 52 58 l-22 -8 q-8 -26 -36 -30Z','#1d2f66',9);if(!p.bare){twig(a,-96,-170,-.42,1.0);twig(a,70,-184,.30,1.12)}
 }else if(role==='digger'){ // wide felt hat, one side pinned up
  inked(a,[[-120,-96,8],[-138,-170,8],[-110,-226,8],[-30,-214,10],[50,-232,13],[122,-204,17],[142,-140,19],[124,-92,17],[0,-78,12]],grad(-140,-230,150,-80,'#b98a58','#96683c','#5f3f22'),()=>{path('M-170 -132 Q0 -98 180 -132 V-96 Q0 -62 -170 -96Z','#4a2f28',7);path('M-90 -186 Q-60 -206 -26 -198',null,8,'#e0b684')});inked(a,[[-236,-86,8],[-120,-104,8],[0,-94,9],[130,-104,14],[232,-120,19],[226,-84,20],[110,-58,18],[-20,-50,13],[-150,-58,9]],grad(-230,-100,240,-60,'#b98a58','#96683c','#5f3f22'),()=>path('M-200 -78 Q-60 -72 40 -74',null,6,'#e0b684'))
 }else if(role==='docker'){ // flat cap
  inked(a,[[-150,-84,8],[-176,-130,8],[-120,-190,8],[10,-206,11],[130,-184,17],[178,-126,21],[156,-84,19],[0,-64,12]],grad(-170,-200,180,-80,'#7a7f94','#5b6078','#363a50'),()=>path('M-120 -152 Q-50 -186 30 -184',null,8,'#a7acc0'));inked(a,[[-60,-84,8],[60,-78,12],[176,-92,17],[186,-62,18],[90,-42,17],[-40,-52,11]],'#454a60')
 }else{ // beret
  inked(a,[[-140,-84,8],[-190,-128,8],[-150,-184,8],[-30,-212,10],[90,-206,15],[190,-160,21],[200,-112,22],[138,-84,18],[0,-66,12]],grad(-170,-200,190,-80,'#ff9a3d','#ee7a22','#a84d10'),()=>path('M-128 -150 Q-70 -186 0 -186',null,9,'#ffd09a'));path('M-138 -88 Q0 -62 142 -88',null,24);path('M-136 -88 Q0 -62 140 -88',null,11,'#7a3a12');if(!p.bare){twig(a,-30,-196,-.10,1.05);twig(a,104,-190,.55,1.0)}}
 if(p.mood==='shock'&&p.sweat!==false){const q=(1-(p.pop||0))*10;path(`M-196 ${-94+q} Q-236 ${-34+q} -204 ${-24+q} Q-168 ${-24+q} -178 ${-54+q} Q-182 ${-72+q} -196 ${-94+q}Z`,'#8fd6ff',7)}
}
// ---- hand props. Origin at the hand.
const straw=(a,x,y,r,k=1)=>put(a,x,y,r,()=>{const {g,path}=a;g.scale(k,k);inked(a,[[-104,-6,8],[-116,-70,8],[-80,-118,9],[10,-128,12],[92,-114,16],[122,-64,18],[108,-4,16]],'#f0cf7e',()=>{path('M-140 -34 H140 V4 H-140Z','#2f7f78',7);for(let i=0;i<4;i++)path(`M-120 ${-58-i*17} Q0 ${-70-i*17} 124 ${-58-i*17}`,null,4,'#c79c46')});inked(a,[[-222,14,9],[-120,-20,8],[0,-24,9],[124,-20,14],[232,10,19],[150,40,19],[0,48,15],[-150,42,11]],'#f0cf7e',()=>{path('M-190 14 Q0 -10 200 12 M-160 28 Q0 12 170 26',null,4,'#c79c46')})})
// The folded chart in his hands is a cut from the same printed sheet. marks 12 adds his red ring.
function chart(a,c,t,marks=11){put(a,c[0],c[1],t,()=>{const {path,g}=a;g.scale(1.18,1.18);const d='M-146 -106 L-50 -118 L48 -104 L146 -116 L150 86 L50 98 L-48 84 L-148 96Z',y0=330,h=960;path(d,'#efe3c4',13);g.save();g.clip(new Path2D(d));g.imageSmoothingQuality='high';const m=chartSheet(),k=m.width/CW_;g.drawImage(m,60*k,y0*k,1280*k,h*k,-150,-118,300,216);path('M-50 -118 L-48 84 L-148 96 L-146 -106Z','#6a432226',0);path('M48 -104 L50 98 L150 86 L146 -116Z','#6a43221c',0);g.restore();path('M-50 -118 L-48 84 M48 -104 L50 98',null,3.5,'#8a6a42');path(d,null,7)
 if(marks>11){const [x,y]=CHART(EXTRA[0],EXTRA[1]);g.beginPath();g.ellipse(-150+(x-60)/1280*300,-118+(y-y0)/h*216,29,14,0,0,7);g.lineWidth=7;g.strokeStyle=RED;g.stroke()}})}
const pencil=(a,c,t)=>put(a,c[0],c[1],t,()=>{a.path('M-9 -70 H9 V52 L0 80 L-9 52Z',RED,8);a.path('M-9 -86 H9 V-66 H-9Z','#e6e9f2',7);a.path('M-3 68 L0 80 L3 68Z',ink,3)})
const brush=(a,c,t)=>put(a,c[0],c[1],t,()=>{a.path('M-8 70 L-6 -40 H8 L10 70Z','#b9713a',8);a.path('M-22 -40 H24 V-66 H-22Z','#c9ccd6',8);a.path('M-22 -66 Q-28 -104 -14 -128 Q4 -112 24 -126 Q30 -100 24 -66Z','#a08d78',9)})
const bucket=(a,c,t)=>put(a,c[0],c[1],t,()=>{a.path('M-44 44 Q0 -46 46 44',null,8);a.path('M-50 40 H52 L40 132 H-38Z','#8f9aa8',11);a.oval(1,42,50,13,'#a08d78',8);a.path('M-34 48 q4 34 14 40 q8 -8 6 -40Z','#a08d78',4)})
export function drawFigure(a,p){
 const {g,oval,path}=a,role=p.role,[hx,hy]=p.hip,{b,h}=build[role],tl=p.tilt||0
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,CW,CH)
 const at=(x,y)=>[hx+x*cos(tl)-y*sin(tl),hy+x*sin(tl)+y*cos(tl)],shape=pear(0,b,h),shoulderAt=i=>{const q=edge(shape,i?1:-1,-h+58);return at(q[0],q[1])}
 const low=24
 for(const i of [0,1]){const e=i?1:-1,f=p.feet[i],o=at(e*b*.40,low),dir=f[2]||e,t=f[3]||0,an=[f[0],f[1]-14]
  tube(a,bend(o,an,(p.knee||[0,0])[i]*(low>50?.7:1)))
  put(a,an[0],an[1],t,()=>path(`M0 0 Q${dir*4} 3 ${dir*14} 3 L${dir*52} 5`,null,LIMB))}
 const arm=i=>tube(a,bend(shoulderAt(i),p.hands[i],(p.elbow||[.2,-.2])[i])),hand=i=>oval(p.hands[i][0],p.hands[i][1],20,19,ink)
 if(p.scarf&&p.blow&&p.drawnTails)tails(a,p,p.blow,p.tick||0)
 for(const i of [0,1])if(!p.front?.[i])arm(i)
 put(a,hx,hy,tl,()=>{tunic(a,role);if(role==='pilot')p.scarf?wrap(a):fleece(a);if(p.scarf&&role!=='pilot'){a.g.save();a.g.translate(0,build.pilot.h-h);wrap(a);a.g.restore()}})
 const c=at((p.face||1)*4,-h-122);put(a,c[0],c[1],p.head??tl,()=>head(a,p))
 for(const i of [0,1])if(p.front?.[i])arm(i)
 const [L,R]=p.hands,s=p.sling||0
 if(p.prop==='map'||p.prop==='draw')chart(a,[L[0]+8,L[1]-30],p.turnProp||0,p.marks??11)
 if(p.prop==='draw')pencil(a,[R[0],R[1]-8],.5)
 if(p.prop==='branch'&&(p.lit??1)>.5){twig(a,L[0],L[1]+30,-.18+s*.4,2.0,7);twig(a,R[0],R[1]+30,.20+s*.4,2.1,7)}
 if(p.prop==='sunhat'&&p.lit>.5)straw(a,L[0]+6,L[1]-24,p.turnProp||0,1.0)
 if(p.prop==='paint'){bucket(a,[L[0],L[1]-30],s*.5);brush(a,R,p.turnProp||0)}
 hand(0);hand(1)
 a.tex.needsUpdate=true
}
// The card moves toward the lens on the same sight line, so a foot planted in front of the body is never cut by the floor.
const CLOSER=.90
export function Figure({p,eye,k=1,tint='#ffffff',shade=true}){
 const a=useMemo(()=>{const a=art(CW,CH);a.tex.anisotropy=8;return a},[]);drawFigure(a,p)
 const blob=useMemo(()=>{const b=art(128,128);b.glow(64,64,64,'#07040fff');return b.tex},[])
 const NEAR=p.riding||!shade?1:p.crew?.985:CLOSER,K=U*k,y=p.pos[1]+(GY-CH/2)*K,at=[p.pos[0],y,p.pos[2]],near=at.map((v,i)=>eye[i]+(v-eye[i])*NEAR)
 return <group>
  <mesh rotation={[0,p.yaw,p.bank||0,'YXZ']} position={near as any} scale={NEAR*k}><planeGeometry args={[CW*U,CH*U]}/><meshBasicMaterial map={a.tex} color={tint} onBeforeCompile={mark} alphaTest={.5} side={T.DoubleSide} toneMapped={false}/></mesh>
  {shade&&<mesh rotation={[0,p.yaw*.3+.35,0]} position={at as any} scale={k} castShadow><planeGeometry args={[CW*U,CH*U]}/><meshBasicMaterial map={a.tex} alphaTest={.5} colorWrite={false} depthWrite={false} side={T.DoubleSide}/></mesh>}
  {shade&&!p.riding&&p.ground.map((q,i)=><mesh key={i} position={[q.x+.02,p.pos[1]+.013+i*.001,q.z]} rotation-x={-PI/2}><planeGeometry args={[(p.prone?1.3:robed(p.role)?.62:.52)*k*(1+q.lift*.3),.32*k]}/><meshBasicMaterial map={blob} transparent opacity={.85*(1-.55*q.lift)} depthWrite={false}/></mesh>)}
 </group>
}
