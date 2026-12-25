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

const HAIR='#2a1a2a'
const LOOK:any={will:{coat:'#b9682e',dark:'#7c3f1c',check:'#d98a48',lapel:'#8f4c22',vest:'#f0c04a',tie:'#1f8f86',hair:'#5a3324',hat:'#c98f4e'},craig:{coat:'#7d1f3a',dark:'#4c1024',check:null,lapel:'#3a1224',vest:'#f4e6c8',tie:'#e0a52a',hair:'#2a1a2a',hat:'#2c2236'},photo:{coat:'#fff3dc',dark:'#c9b69a',vest:'#1f8a80',tie:'#d8392e',hair:'#a4481e',hat:'#6b7a4a'},lady:{coat:'#1f9a94',dark:'#0f5f5c',hair:'#3a1f2a',hat:'#d8465a'},driver:{coat:'#d9822b',dark:'#94501a',shirt:'#e9dcc0',hair:'#3a2420',hat:'#5a4334'},worker:{coat:'#2f62b8',dark:'#1c3d7c',shirt:'#f2e2c4',hair:'#2a1a2a',hat:'#8a5a34'},worker2:{coat:'#d9822b',dark:'#94501a',shirt:'#7fa7c9',hair:'#7a3a20',hat:'#4c5468'}}
// Suit jacket over a waistcoat: lapels, buttons, pocket square, tie
function suit(a,role){const {path,oval,g}=a,{b,h}=build[role],c=LOOK[role],fat=role==='craig'
 inked(a,pear(0,b,h),c.coat,()=>{
  if(c.check){for(let i=-5;i<=5;i++)path(`M${i*30} ${-h-10} Q${i*37} ${-h*.5} ${i*33} 60`,null,3,c.check);for(let j=0;j<13;j++)path(`M-200 ${-h+j*30} Q0 ${-h+j*30+16} 200 ${-h+j*30}`,null,3,c.check)}
  sheen(a,b,h)
  // waistcoat and shirt between the open fronts
  const w=fat?58:46,low=fat?-60:-70;path(`M${-w+8} ${-h-14} L${w} ${-h-14} L${w*.62} ${-h*.5} L10 ${low+22} L${-w*.5} ${-h*.5}Z`,c.vest,7);path(`M${-w+20} ${-h-14} L${w-10} ${-h-14} L6 ${-h+(fat?104:92)}Z`,'#fffaf2',6)
  for(let i=0;i<(fat?3:3);i++)oval(6,-h+126+i*32,7,7,fat?GOLD:'#7c3f1c',4)
  if(fat){path(`M-26 ${-h+176} Q-2 ${-h+206} 34 ${-h+170}`,null,9);path(`M-26 ${-h+176} Q-2 ${-h+206} 34 ${-h+170}`,null,4,GOLD)}
  path(`M10 ${low+22} Q16 -20 14 40`,null,7)
  for(const e of [-1,1]){path(`M${e*(b*.62)} 18 Q${e*b*.78} -4 ${e*b*1.05} 4`,null,5,c.dark);path(`M${e*b*.42} -56 L${e*b*.92} -62 L${e*b*.92} -40 L${e*b*.42} -34Z`,c.dark,5)}
  // lapels
  path(`M${-w+2} ${-h-14} L${-w-(fat?34:22)} ${-h+44} L${-w-6} ${-h+62} L${-w-14} ${-h+78} L8 ${low+24} L${-w*.52} ${-h*.52}Z`,c.lapel,7);path(`M${w+4} ${-h-14} L${w+(fat?38:26)} ${-h+44} L${w+10} ${-h+62} L${w+18} ${-h+78} L12 ${low+24} L${w*.64} ${-h*.52}Z`,c.lapel,7)
  oval(16,low+46,9,9,fat?GOLD:'#4a2414',5);if(fat)for(const [x,y] of [[-26,low+42],[-26,low+80],[18,low+84]])oval(x,y,9,9,GOLD,5)
  path(`M${b*.48} ${-h+92} l12 -26 l12 16 l12 -20 l8 30Z`,fat?'#fffaf2':'#1f8f86',5)})
 streak(a,0,b,h)
 if(fat){ // fur collar on his best coat
  const F='#6a4636';for(const e of [-1,1]){const pts:any[]=[];for(let i=0;i<=9;i++){const t=i/9;pts.push([e*(56+34*sin(PI*t*.9)-t*48),-h-16+t*178])}for(const [x,y] of pts)oval(x,y,25,21,ink);for(const [x,y] of pts)oval(x,y,18,15,F);for(const [x,y] of pts)path(`M${x-9} ${y-5}q4 8 2 14M${x+4} ${y-8}q4 8 2 15`,null,3.5,'#9a6f56')}
  path(`M-24 ${-h+16} Q4 ${-h+4} 34 ${-h+14} L26 ${-h+44} Q4 ${-h+54} -14 ${-h+44}Z`,c.tie,7);path(`M-12 ${-h+44} L22 ${-h+44} L16 ${-h+92} L4 ${-h+104} L-8 ${-h+90}Z`,c.tie,6);oval(5,-h+66,6,6,'#fff6cf',4)}
 else{path(`M4 ${-h+20} L-40 ${-h-6} Q-52 ${-h+22} -38 ${-h+48}Z`,c.tie,7);path(`M6 ${-h+20} L52 ${-h-8} Q64 ${-h+20} 50 ${-h+48}Z`,c.tie,7);oval(5,-h+21,12,13,c.tie,6);path(`M-32 ${-h+10}l14 8M44 ${-h+8}l-14 9`,null,4,'#7fe0d4')}}
// Rolled shirt sleeves and a waistcoat, press pass on a ribbon
function shirt(a,role){const {path,oval,g}=a,{b,h}=build[role],c=LOOK[role]
 inked(a,pear(0,b,h),c.coat,()=>{for(let i=-5;i<=5;i++)path(`M${i*28} ${-h-10} Q${i*35} ${-h*.5} ${i*31} 60`,null,4,'#e6c9a0')
  path(`M-62 ${-h-14} Q-76 -190 -88 0 L-120 60 H140 L104 0 Q92 -190 76 ${-h-14} L10 ${-h+92}Z`,c.vest,8);path(`M8 ${-h+92} Q14 -100 12 50`,null,6);for(let i=0;i<4;i++)oval(-8,-h+126+i*42,8,8,GOLD,4.5);path('M-84 -70 L-34 -62 V-40 L-88 -46Z M44 -62 L98 -70 L102 -46 L46 -40Z','#14645d',5);path('M-200 -4 Q0 20 200 -4 V60 H-200Z','#5a4334',7);sheen(a,b,h)})
 streak(a,0,b,h);path(`M-34 ${-h-4} L6 ${-h+38} L44 ${-h-6}`,null,9);path(`M-8 ${-h+30} L18 ${-h+30} L24 ${-h+92} L6 ${-h+108} L-10 ${-h+92}Z`,c.tie,7);path(`M-14 ${-h+16} H26 L20 ${-h+38} H-6Z`,c.tie,6)
 path(`M66 ${-h+20} L78 ${-h+118}`,null,5,'#d8392e');put(a,80,-h+142,.08,()=>{path('M-24 -22 H26 V26 H-24Z','#fffaf2',6);path('M-15 -10 H17 M-15 2 H17 M-15 13 H6',null,4,'#5a4a52')})}
// Bib overalls, brass buckles, tool belt with rivet tongs
function bib(a,role){const {path,oval}=a,{b,h}=build[role],c=LOOK[role]
 inked(a,pear(0,b,h),c.shirt,()=>{for(const [i,q] of [[-1,0],[1,0]])path(`M${i*200} ${-h} Q${i*90} -210 ${i*200} -120Z`,null,4,'#00000022')
  path(`M-66 ${-h+92} Q4 ${-h+104} 74 ${-h+90} L88 -150 Q120 -130 200 -128 V60 H-200 V-128 Q-108 -130 -78 -150Z`,c.coat,8);path(`M-44 ${-h+128} Q4 ${-h+138} 52 ${-h+126} L56 -118 Q4 -106 -48 -116Z`,c.dark,6);path(`M-44 ${-h+142} Q4 ${-h+152} 52 ${-h+140}`,null,3.5,'#ffd98a');path('M6 -60 Q12 0 10 50',null,6);path('M-200 -76 Q0 -50 200 -76 V-44 Q0 -18 -200 -44Z','#6a3f26',7);path('M-16 -68 H28 V-32 H-16Z',GOLD,6);path('M-6 -58 H18 V-42 H-6Z','#6a3f26',4);sheen(a,b,h)})
 streak(a,0,b,h);for(const e of [-1,1]){path(`M${e*50+4} ${-h+102} Q${e*56} ${-h+40} ${e*44} ${-h-4}`,null,30);path(`M${e*50+4} ${-h+102} Q${e*56} ${-h+40} ${e*44} ${-h-4}`,null,17,c.coat);oval(e*50+4,-h+104,11,11,GOLD,6)}
 path(`M-40 ${-h-2} Q4 ${-h+34} 50 ${-h-4} L44 ${-h+30} Q6 ${-h+52} -34 ${-h+30}Z`,role==='worker'?'#d8392e':'#2f8f86',7);path('M66 -52 L62 34 M86 -54 L92 32',null,13);path('M66 -52 L62 32 M86 -54 L92 30',null,5,'#aeb7c9')}
// Wrap coat with a big collar, pearls, hem with a band
function wrap(a,role){const {path,oval}=a,{b,h}=build[role],c=LOOK[role];inked(a,pear(0,b,h),c.coat,()=>{path(`M30 ${-h-10} Q-30 -160 -18 60`,null,7);path('M-200 -20 Q0 4 200 -20 V60 H-200Z',c.dark,6);path('M-200 -34 Q0 -10 200 -34',null,5,'#ffe08a');sheen(a,b,h)});streak(a,0,b,h);for(const [x,y] of [[-6,-150],[-10,-104]])oval(x,y,12,12,GOLD,6)
 for(const e of [-1,1])path(`M${e*8+4} ${-h+64} Q${e*70} ${-h+50} ${e*72} ${-h-2} Q${e*40} ${-h-22} ${e*20} ${-h+4}Z`,'#fff3da',8);for(let i=0;i<7;i++)oval(-30+i*11,-h+34+14*sin(PI*i/6),6.5,6.5,'#ffffff',3)}
const wedge='M-34 9 Q-14 -13 30 -10 Q36 -4 32 3 Q4 -2 -26 17 Q-35 17 -34 9Z'
const teeth=(a,x)=>{a.path(`M${x-50} 84 Q${x-40} 66 ${x} 68 Q${x+44} 66 ${x+52} 82 Q${x+44} 112 ${x+4} 113 Q${x-42} 112 ${x-50} 84Z`,snow,9);a.path(`M${x-46} 90 Q${x} 96 ${x+47} 89 M${x-25} 71 L${x-23} 110 M${x+1} 69 V112 M${x+27} 70 L${x+25} 109`,null,5)}



const EYES={soft:'dot',wary:'lid',stern:'lid',doubt:'lid',plain:'lid',smug:'lid',kind:'arc',happy:'arc',oh:'ring',shock:'ring',sly:'lid'}
const LOW={lady:4,driver:6,will:4,craig:0,photo:4,worker:6,worker2:6}
function face(a,p){
 const {path,oval,g}=a,m=p.mood,d=p.face||1,lx=(p.look||0)*52,role=p.role,kind=EYES[m]||'lid',shut=p.blink||0,pop=p.pop||0,y=LOW[role],old=false,dad=false,tash=role==='craig'
 if(tash||role==='photo'||role==='lady')for(const s of [-1,1])oval(lx+s*(kind==='ring'?94:88),60,22,13,'#ff9da877')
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

 // Round wire glasses sit over whatever the eyes do
 if(role==='will'){for(const s of [-1,1]){const x=s*(kind==='ring'?49:45)+lx,r=kind==='ring'?50:41;oval(x,y+3,r,r,null as any,9);path(`M${x-r*.55} ${y-r*.45} Q${x-r*.3} ${y-r*.75} ${x} ${y-r*.72}`,null,5,'#ffffffb0')}path(`M${lx-8} ${y-2} Q${lx} ${y-10} ${lx+8} ${y-2} M${lx-88} ${y-4} L-172 ${y-16} M${lx+88} ${y-4} L172 ${y-14}`,null,8)}
 if(tash){const op=kind==='ring'||kind==='arc'||m==='oh';if(op){path(`M${lx-32} 92 Q${lx+4} 104 ${lx+42} 90 Q${lx+38} 136 ${lx+5} 138 Q${lx-28} 136 ${lx-32} 92Z`,ink,7);path(`M${lx-14} 128 Q${lx+4} 112 ${lx+24} 126 Q${lx+6} 138 ${lx-14} 128Z`,'#f07f74',0)}else path(m==='smug'?`M${lx-12} 116 Q${lx+10} 124 ${lx+36} 108`:`M${lx-16} 116 Q${lx+4} 110 ${lx+26} 116`,null,9)
  const q=(p.sway||0)*.25,up=m==='shock'?14:kind==='arc'||m==='smug'?-6:0;path(`M${lx+3} 68 Q${lx-24} 48 ${lx-56} 66 Q${lx-84} 84 ${lx-104+q} ${62+up} Q${lx-118+q} ${40+up} ${lx-98+q} ${34+up} Q${lx-124+q} ${34+up} ${lx-126+q} ${64+up} Q${lx-122} ${108+up*.5} ${lx-68} 108 Q${lx-26} 108 ${lx+3} 88 Q${lx+32} 108 ${lx+76} 106 Q${lx+128} ${104+up*.5} ${lx+132+q} ${60+up} Q${lx+128+q} ${30+up} ${lx+104+q} ${32+up} Q${lx+122+q} ${40+up} ${lx+110+q} ${60+up} Q${lx+90} 82 ${lx+62} 64 Q${lx+30} 46 ${lx+3} 68Z`,'#4a2a22',8);path(`M${lx-14} 74 Q${lx-46} 74 ${lx-72} 92 M${lx+20} 74 Q${lx+52} 72 ${lx+80} 90`,null,4,'#8a5a44');return}
 if(role==='worker'){for(let i=0;i<13;i++)oval(lx-62+i*10.5,116+12*sin(i*2.6)-((i-6)*(i-6))*.55,2.6,2.6,'#8a7f94')}
 const grd=false;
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

// Felt hat with a pinched crown and a curled brim
function felt(a,c,band,tall=0,sw=0){const {path}=a;inked(a,[[-108,-118,8],[-116,-196-tall,8],[-78,-252-tall,9],[-18,-240-tall,10],[36,-250-tall,12],[98,-234-tall,15],[126,-180-tall,18],[122,-116,18]],c,()=>{const v=a.g.createLinearGradient(-110,-240,130,-120);v.addColorStop(0,'#ffffff40');v.addColorStop(.4,'#ffffff00');v.addColorStop(1,'#1a081890');a.g.fillStyle=v;a.g.fillRect(-160,-340,340,260);path(`M-30 ${-238-tall} Q0 ${-196-tall} 40 ${-246-tall}`,null,7,'#00000055');path('M-160 -168 Q4 -138 170 -170 V-108 H-160Z',band,7);path('M70 -156 L104 -162 L104 -118 L70 -112Z',band,6)})
 inked(a,[[-186,-128,8],[-196,-112,8],[-150,-92,9],[4,-76,13],[164,-94,17],[208,-122,19],[192,-140,15],[120,-120,8],[4,-108,6],[-116,-116,6]],c,()=>{path('M-190 -112 Q4 -70 200 -120',null,5,'#ffffff40')})}
function flat(a,c,card=0){const {path,oval}=a;inked(a,[[-150,-92,8],[-168,-140,8],[-120,-202,9],[0,-226,11],[128,-204,16],[178,-140,19],[156,-88,18],[4,-108,12]],c,()=>{path('M4 -224 Q-60 -170 -84 -96 M4 -224 Q70 -170 92 -96',null,5,'#00000050');path('M-130 -150 Q-110 -186 -66 -200',null,9,'#ffffff55');sheenHat(a)});oval(4,-222,14,9,c,6);inked(a,[[-126,-112,8],[-150,-84,9],[-96,-70,11],[4,-62,14],[112,-72,17],[160,-88,18],[132,-114,12],[4,-122,6]],c,()=>path('M-140 -86 Q4 -50 150 -92',null,6,'#ffffff40'));if(card)put(a,92,-168,.22,()=>{path('M-36 -24 H38 V22 H-36Z','#fffaf2',7);a.g.fillStyle=ink;a.g.font='900 25px Lato';a.g.textAlign='center';a.g.fillText('PRESS',1,8)})}
function cloche(a,c){const {path,oval}=a;inked(a,[[-158,-40,8],[-170,-118,8],[-124,-196,9],[-20,-228,10],[84,-214,14],[160,-146,19],[170,-44,20],[90,-74,16],[4,-82,12],[-86,-72,8]],c,()=>{sheenHat(a);path('M-190 -116 Q0 -78 200 -122 V-84 Q0 -40 -190 -80Z','#7d1f3a',7);path('M-118 -140 Q-104 -184 -58 -200',null,10,'#ffffff70')});for(let i=0;i<5;i++){const t=i*2*PI/5;oval(108+20*cos(t),-104+20*sin(t),14,14,'#ffd98a',5)}oval(108,-104,10,10,'#e0a52a',4)}
const sheenHat=a=>{const v=a.g.createLinearGradient(-150,-220,170,-90);v.addColorStop(0,'#ffffff30');v.addColorStop(.45,'#ffffff00');v.addColorStop(1,'#14082890');a.g.fillStyle=v;a.g.fillRect(-190,-240,390,170)}
function head(a,p){const {path,g}=a,role=p.role,d=p.face||1,sk=facing(d).map(q=>[q[0],q[1],q[2]*.80]),c=LOOK[role]
 inked(a,sk,snow,()=>{const v=g.createRadialGradient(-38,-34,92,-14,-10,196);v.addColorStop(0,'#ffffff00');v.addColorStop(.55,'#efe9f700');v.addColorStop(1,'#a99acb99');g.fillStyle=v;g.fillRect(-220,-220,440,440)
  path('M-220 -200 V10 L-152 4 L-132 -74 V-200Z',c.hair,8);path('M220 -200 V10 L156 4 L140 -74 V-200Z',c.hair,8);if(p.back)path('M-220 -220 H220 V90 Q110 134 0 130 Q-110 134 -220 90Z',c.hair,0)
  const t=g.createLinearGradient(0,-90,0,-20);t.addColorStop(0,'#5a4a7a99');t.addColorStop(1,'#5a4a7a00');g.fillStyle=t;g.fillRect(-200,-90,400,80)})
 if(!p.back)face(a,p)
 if(role==='lady')cloche(a,c.hat);else if(role==='will')felt(a,c.hat,'#5a2e1a',0);else if(role==='craig')felt(a,c.hat,'#7d1f3a',34);else flat(a,c.hat,role==='photo'?1:0)
 if(p.mood==='shock'&&p.sweat!==false){const q=(1-(p.pop||0))*10,x=-14;path(`M${-188+x} ${-54+q} Q${-228+x} ${6+q} ${-196+x} ${16+q} Q${-160+x} ${16+q} ${-170+x} ${-14+q} Q${-174+x} ${-32+q} ${-188+x} ${-54+q}Z`,'#8fd6ff',7)}}
// ---- hand props. Origin at the hand.
const coupe=(a,c,t)=>put(a,c[0],c[1],t,()=>{a.path('M0 26 L0 -46 M-26 28 H28',null,12);a.path('M0 26 L0 -46 M-24 28 H26',null,4.5,'#dfeefa');a.path('M-52 -92 Q-46 -46 0 -44 Q48 -46 54 -92Z','#eaf6ff',9);a.path('M-46 -80 Q-40 -52 0 -51 Q42 -52 48 -80Z','#ffc84f',4,'#c98a1f');for(const [x,y] of [[-14,-66],[8,-72],[22,-62],[-2,-60]])a.oval(x,y,3.6,3.6,'#fff6cf');a.path('M-40 -84 Q-36 -62 -22 -56',null,5,'#ffffff')})
const plan=(a,c,t)=>put(a,c[0],c[1],t,()=>{a.path('M-30 -120 L30 -120 L30 120 L-30 120Z','#2f6fc0',10);a.path('M-14 -118 V118 M8 -118 V118',null,4,'#bfe0ff');a.path('M-30 -120 Q0 -138 30 -120 Q0 -102 -30 -120Z','#dcecff',7);a.path('M-32 -10 H32 V12 H-32Z','#d8392e',6)})
const flash=(a,c,t)=>put(a,c[0],c[1],t,()=>{a.path('M0 40 V-120',null,20);a.path('M0 38 V-120',null,9,'#c98a52');a.path('M-86 -146 H90 L78 -118 H-74Z','#dfe6f2',10);a.path('M-70 -148 Q0 -172 76 -148Z','#8a8f9c',7)})
const wrench=(a,c,t)=>put(a,c[0],c[1],t,()=>{a.path('M0 60 V-110',null,30);a.path('M0 58 V-110',null,16,'#b9c3d6');a.path('M-36 -168 Q-44 -118 0 -106 Q46 -118 40 -168 L20 -160 L18 -138 H-14 L-16 -160Z','#cfd8e8',10)})
const hanky=(a,c,t,k)=>put(a,c[0],c[1],t,()=>{const w=8*sin(k*.5);a.path(`M-6 6 Q-34 -40 ${-58+w} -66 Q${-20+w} -96 ${10+w} -84 Q${46-w} -92 ${62-w} -58 Q30 -34 8 6Z`,'#ffffff',9);a.path(`M-2 -4 Q-18 -40 ${-22+w} -70 M4 -4 Q20 -36 ${26-w} -66`,null,4,'#b9c0d6')})
const phone=(a,L,R)=>{a.path(`M${L[0]} ${L[1]+30} V${L[1]-110}`,null,30);a.path(`M${L[0]} ${L[1]+28} V${L[1]-108}`,null,16,'#3a3444');a.path(`M${L[0]-34} ${L[1]+34} H${L[0]+34} V${L[1]+14} H${L[0]-34}Z`,'#3a3444',9);a.path(`M${L[0]-8} ${L[1]-126} L${L[0]+44} ${L[1]-148} L${L[0]+44} ${L[1]-92}Z`,GOLD,9);a.path(`M${R[0]-26} ${R[1]-44} Q${R[0]} ${R[1]-58} ${R[0]+16} ${R[1]-40} L${R[0]+14} ${R[1]+46} H${R[0]-12}Z`,'#3a3444',9);a.path(`M${L[0]} ${L[1]+20} Q${(L[0]+R[0])/2} ${L[1]+120} ${R[0]} ${R[1]+46}`,null,5)}
const glasses=(a,c,t)=>put(a,c[0],c[1],t,()=>{for(const e of [-1,1]){a.path(`M${e*44-34} -34 L${e*44+34} -34 L${e*44+28} 36 L${e*44-28} 36Z`,'#3a3040',10);a.oval(e*44,-34,35,15,'#8fc6f0',8);a.oval(e*44-10,-38,9,4,'#ffffff')}a.path('M-16 -10 H16 V12 H-16Z',GOLD,7)})
export function drawFigure(a,p){
 const {g,oval,path}=a,role=p.role,[hx,hy]=p.hip,{b,h}=build[role],tl=p.tilt||0
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,CW,CH)
 const at=(x,y)=>[hx+x*cos(tl)-y*sin(tl),hy+x*sin(tl)+y*cos(tl)],shape=pear(0,b,h),shoulderAt=i=>{const q=edge(shape,i?1:-1,-h+58);return at(q[0],q[1])},shoe=role==='will'?'#6a3a22':role==='craig'?'#1c141f':role==='photo'?'#7a4a2a':'#5a4334'
 if(!p.bust)for(const i of [0,1]){const e=i?1:-1,f=p.feet[i],o=at(e*b*.40,24),dir=f[2]||e,t=f[3]||0,an=[f[0],f[1]-14]
  tube(a,bend(o,an,(p.knee||[0,0])[i]));put(a,an[0],an[1],t,()=>{path(`M0 -24 L0 0 Q${dir*4} 3 ${dir*14} 3 L${dir*50} 5`,null,36);path(`M0 -20 L0 0 Q${dir*4} 3 ${dir*14} 3 L${dir*50} 5`,null,17,shoe);if(role==='craig')path(`M0 -26 L0 -10 L${dir*14} -6`,null,15,'#fff6e8')})}
 const arm=i=>tube(a,bend(shoulderAt(i),p.hands[i],(p.elbow||[.2,-.2])[i])),hand=i=>oval(p.hands[i][0],p.hands[i][1],20,19,ink)
 for(const i of [0,1])if(!p.front?.[i])arm(i)
 put(a,hx,hy,tl,()=>role==='photo'?shirt(a,role):role==='worker'||role==='worker2'||role==='driver'?bib(a,role):role==='lady'?wrap(a,role):suit(a,role))
 const c=at((p.face||1)*4,-h-122);put(a,c[0],c[1],p.head??tl,()=>head(a,p))
 const [L,R]=p.hands,T=p.turnProp||0
 if(p.prop==='plan')plan(a,L,T)
 for(const i of [0,1])if(p.front?.[i])arm(i)
 if(p.prop==='coupe')coupe(a,[R[0],R[1]-4],T)
 if(p.prop==='flash')flash(a,R,T)
 if(p.prop==='wrench')wrench(a,R,T)
 if(p.prop==='hanky')hanky(a,R,T,p.tick)
 if(p.prop==='phone')phone(a,L,R)
 if(p.prop==='glasses')glasses(a,[(L[0]+R[0])/2,(L[1]+R[1])/2-6],T)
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
  {shade&&!p.bust&&p.ground.map((q,i)=><mesh key={i} position={[q.x+.02,p.pos[1]+.013+i*.001,q.z]} rotation-x={-PI/2}><planeGeometry args={[.52*k*(1+q.lift*.3),.32*k]}/><meshBasicMaterial map={blob} transparent opacity={.85*(1-.55*q.lift)} depthWrite={false}/></mesh>)}
 </group>
}
