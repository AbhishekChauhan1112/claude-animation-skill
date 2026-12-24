// The pilot's sea chart, drawn like a printed survey sheet of the 1930s: soundings, depth lines, hill contours, compass, degree border, folds and wear.
// Drawn once. The close-up and the small sheet in his hands use the same picture. No red is printed: red belongs to his pencil.
import {ISLES,EXTRA,CHART} from './rig.mjs'
import {noise} from './matter'
import {shore} from './Sea'
export const W=1400,H=1750
const S=1.6,{PI,sin,cos,hypot,min,max,floor,abs}=Math
const INK='#3a3140',BLUE='#3f7fa6',BROWN='#9a6a3c',SERIF='"Liberation Serif","Times New Roman",serif'
const NAMES=['Kelapa','Batu Kecil','Pasir','Burung','Tiga Bukit','Karang','Lontar','Besar Utara','Penyu','Gunung Api','Selatan']
const rand=s=>()=>((s=s*16807%2147483647)/2147483647)
// A true coast is never smooth: bays and points on top of the outline the sea uses
const coast=(r,k,t,s,q=1)=>shore(r,t,s)*k*q*(1+.13*(noise(cos(t)*3.2+20+s*3,sin(t)*3.2+20,64,3)-.5)+.09*(noise(cos(t)*9+20+s,sin(t)*9+20,64,5)-.5)+.05*(noise(cos(t)*24+30,sin(t)*24+30+s,128,7)-.5))
let sheet:any=null
export function chartSheet(){if(sheet)return sheet;const el=document.createElement('canvas');el.width=W*S;el.height=H*S;const g=el.getContext('2d')!;g.scale(S,S);g.lineJoin=g.lineCap='round';g.textBaseline='middle';const r=rand(4711)
 const L=ISLES.map((q,i)=>{const [x,y,k]=CHART(q[0],q[1]);return {label:0,x,y,k:max(k*1.25,34/q[2]),r:q[2],s:q[3]??1,name:NAMES[i]}}),[ex,ey]=CHART(EXTRA[0],EXTRA[1])
 const ring=(o,q,n=220)=>{const p=new Path2D();for(let i=0;i<=n;i++){const t=i/n*2*PI,d=coast(o.r,o.k,t,o.s,q);p.lineTo(o.x+d*cos(t),o.y+d*sin(t)*.82)}p.closePath();return p}
 const text=(t,x,y,size,o:any={})=>{g.save();g.translate(x,y);g.rotate(o.a||0);g.font=`${o.style||''} ${o.w||400} ${size}px ${SERIF}`;g.textAlign=o.align||'center';g.fillStyle=o.c||INK;if(o.gap)(g as any).letterSpacing=o.gap+'px';if(o.halo){g.lineWidth=o.halo;g.strokeStyle='rgba(222,228,212,.92)';g.strokeText(t,0,0)}g.fillText(t,0,0);(g as any).letterSpacing='0px';g.restore()}
 // Paper
 g.fillStyle='#efe3c4';g.fillRect(0,0,W,H);for(let i=0;i<2600;i++){g.fillStyle=r()<.5?'rgba(120,84,40,.035)':'rgba(255,252,238,.10)';const k=6+60*r()*r();g.beginPath();g.ellipse(W*r(),H*r(),k,k*(.4+.6*r()),r()*3,0,7);g.fill()}
 g.strokeStyle='rgba(110,80,44,.10)';g.lineWidth=.7;for(let i=0;i<900;i++){const x=W*r(),y=H*r(),a=r()*7,l=8+22*r();g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+l*.5*cos(a+.5),y+l*.5*sin(a+.5),x+l*cos(a),y+l*sin(a));g.stroke()}
 const X0=96,Y0=96,X1=W-96,Y1=H-96;g.fillStyle='rgba(168,205,214,.30)';g.fillRect(X0,Y0,X1-X0,Y1-Y0)
 g.save();g.beginPath();g.rect(X0,Y0,X1-X0,Y1-Y0);g.clip()
 // Bearings fan out from the compass, a finer grid lies over them
 const cx=1150,cy=1478,R=132;g.strokeStyle='rgba(122,82,120,.30)';g.lineWidth=1.3;for(let i=0;i<32;i++){const a=i*PI/16;g.beginPath();g.moveTo(cx+R*1.12*cos(a),cy+R*1.12*sin(a));g.lineTo(cx+2400*cos(a),cy+2400*sin(a));g.stroke()}
 g.strokeStyle='rgba(58,49,64,.42)';g.lineWidth=1.5;const DX=(X1-X0)/5,DY=(Y1-Y0)/6;for(let i=1;i<5;i++){g.beginPath();g.moveTo(X0+i*DX,Y0);g.lineTo(X0+i*DX,Y1);g.stroke()}for(let i=1;i<6;i++){g.beginPath();g.moveTo(X0,Y0+i*DY);g.lineTo(X1,Y0+i*DY);g.stroke()}
 // Shallow water: tints and dotted depth lines, then land with contours
 for(const o of L){g.fillStyle='rgba(120,186,204,.38)';g.fill(ring(o,1.95));g.fillStyle='rgba(120,186,204,.45)';g.fill(ring(o,1.45));g.strokeStyle=BLUE;g.lineWidth=1.8;g.setLineDash([1,6]);g.stroke(ring(o,1.95));g.setLineDash([9,5]);g.stroke(ring(o,1.45));g.setLineDash([])}
 for(const o of L){g.fillStyle='#e6c98c';g.fill(ring(o,1));g.save();g.clip(ring(o,1));g.fillStyle='rgba(133,160,92,.55)';g.fill(ring(o,.80));g.restore();g.strokeStyle='rgba(125,86,46,.85)';g.setLineDash([1.2,4.5]);g.lineWidth=2.2;g.stroke(ring(o,1.10));g.setLineDash([]);g.strokeStyle=BROWN;g.lineWidth=1.5;for(const q of [.72,.55,.39,.24])g.stroke(ring(o,q))
  g.strokeStyle='rgba(120,78,40,.65)';g.lineWidth=1.2;for(let i=0;i<46;i++){const t=i/46*2*PI,a=coast(o.r,o.k,t,o.s,.30),b=coast(o.r,o.k,t,o.s,.44+.06*(i%2));g.beginPath();g.moveTo(o.x+a*cos(t),o.y+a*sin(t)*.82);g.lineTo(o.x+b*cos(t),o.y+b*sin(t)*.82);g.stroke()}
  g.strokeStyle=INK;g.lineWidth=3.2;g.stroke(ring(o,1));const e=coast(o.r,o.k,PI/2,o.s)*.82;o.label=e+33
  // Reef crosses on one side
  g.lineWidth=1.8;for(let i=0;i<7;i++){const t=o.s*1.9+i*.13,d=coast(o.r,o.k,t,o.s,1.27+.10*(i%2)),x=o.x+d*cos(t),y=o.y+d*sin(t)*.82;g.beginPath();g.moveTo(x-5,y);g.lineTo(x+5,y);g.moveTo(x,y-5);g.lineTo(x,y+5);g.stroke()}}
 for(const o of L)text('P. '+o.name,o.x,o.y+o.label,28,{style:'italic',w:700,halo:7})
 // Soundings: small near land, deep in the open. Nothing at all is marked where the twelfth island lies.
 const clearOf=(x,y)=>{let d=1e9;for(const o of L){const t=Math.atan2((y-o.y)/.82,x-o.x);d=min(d,hypot(x-o.x,(y-o.y)/.82)-coast(o.r,o.k,t,o.s))}return d}
 for(let j=0;j<33;j++)for(let i=0;i<25;i++){const x=X0+30+i*51+(r()-.5)*24,y=Y0+28+j*48+(r()-.5)*20,d=clearOf(x,y);if(d<14||x>X1-20||y>Y1-14||hypot(x-cx,y-cy)<R*1.32||(x<650&&y>1330)||L.some(o=>abs(x-o.x)<96&&abs(y-(o.y+o.label))<24)||(abs(x-705)<165&&abs(y-1010)<52))continue
  const v=d<34?2+floor(4*r()):d<70?7+floor(12*r()):floor(38+d*.55+50*r());text(String(v),x,y,19,{c:d<70?'#2f6586':'rgba(58,49,64,.82)'})}
 text('SEA of',705,988,38,{style:'italic',c:'rgba(47,101,134,.85)',gap:9});text('ISLANDS',705,1034,38,{style:'italic',c:'rgba(47,101,134,.85)',gap:15})
 // Compass: true ring outside, magnetic ring inside
 const M='#7a5278';g.strokeStyle=M;for(const [k,w] of [[1.08,2.4],[1,1.2],[.72,1.8],[.66,1]] as any){g.lineWidth=w;g.beginPath();g.arc(cx,cy,R*k,0,7);g.stroke()}
 for(let i=0;i<180;i++){const a=i*PI/90,l=i%15===0?.86:i%5===0?.92:.96;g.lineWidth=i%5?1:2;g.beginPath();g.moveTo(cx+R*cos(a),cy+R*sin(a));g.lineTo(cx+R*l*cos(a),cy+R*l*sin(a));g.stroke()}
 for(let i=0;i<12;i++){const a=i*PI/6-PI/2;text(String(i*30),cx+R*1.19*cos(a),cy+R*1.19*sin(a),17,{c:M,w:700})}
 for(let i=0;i<72;i++){const a=i*PI/36+.05;g.lineWidth=1;g.beginPath();g.moveTo(cx+R*.72*cos(a),cy+R*.72*sin(a));g.lineTo(cx+R*(i%6?.69:.64)*cos(a),cy+R*(i%6?.69:.64)*sin(a));g.stroke()}
 for(let i=7;i>=0;i--){const a=i*PI/4-PI/2,l=i%2?.40:.60,q=.075;for(const e of [-1,1]){g.beginPath();g.moveTo(cx,cy);g.lineTo(cx+R*q*1.6*cos(a+e*PI/4),cy+R*q*1.6*sin(a+e*PI/4));g.lineTo(cx+R*l*cos(a),cy+R*l*sin(a));g.closePath();g.fillStyle=e>0?M:'#f3e8cc';g.fill();g.lineWidth=1.4;g.stroke()}}
 g.fillStyle=M;g.beginPath();g.moveTo(cx,cy-R*1.44);g.lineTo(cx+15,cy-R*1.25);g.lineTo(cx,cy-R*1.30);g.lineTo(cx-15,cy-R*1.25);g.closePath();g.fill()
 // Title and scale
 const tx=372,ty=1478;g.fillStyle='rgba(243,232,204,.94)';g.fillRect(tx-240,ty-128,480,262);g.strokeStyle=INK;g.lineWidth=3;g.strokeRect(tx-240,ty-128,480,262);g.lineWidth=1.2;g.strokeRect(tx-231,ty-119,462,244)
 text('EASTERN ARCHIPELAGO',tx,ty-86,32,{w:700,gap:1.5});text('SOUTHERN PASSAGE',tx,ty-48,25,{gap:5});text('from surveys to 1938',tx,ty-16,23,{style:'italic'});text('SOUNDINGS IN FATHOMS',tx,ty+16,19,{w:700,gap:2})
 for(let i=0;i<8;i++){g.fillStyle=i%2?'#f3e8cc':INK;g.fillRect(tx-184+i*46,ty+56,46,11);g.lineWidth=1.4;g.strokeRect(tx-184+i*46,ty+56,46,11)}for(let i=0;i<5;i++)text(String(i*5),tx-184+i*92,ty+44,17);text('NAUTICAL MILES',tx,ty+84,15,{gap:3});text('Corrected to January 1942',tx,ty+110,18,{style:'italic'})
 g.restore()
 // Graduated border
 g.strokeStyle=INK;g.lineWidth=4;g.strokeRect(X0-30,Y0-30,X1-X0+60,Y1-Y0+60);g.lineWidth=1.6;g.strokeRect(X0-22,Y0-22,X1-X0+44,Y1-Y0+44);g.lineWidth=2.4;g.strokeRect(X0,Y0,X1-X0,Y1-Y0)
 const bar=(x,y,w,h,k)=>{if(k%2){g.fillStyle=INK;g.fillRect(x,y,w,h)}};for(let i=0;i<30;i++){const w=(X1-X0)/30;bar(X0+i*w,Y0-13,w,7,i);bar(X0+i*w,Y1+6,w,7,i)}for(let i=0;i<36;i++){const h=(Y1-Y0)/36;bar(X0-13,Y0+i*h,7,h,i);bar(X1+6,Y0+i*h,7,h,i)}
 for(let i=1;i<5;i++)for(const y of [Y0-46,Y1+47])text(`${114+i}° 00′ E`,X0+i*DX,y,20,{w:700});for(let i=1;i<6;i++)for(const [x,a] of [[X0-47,-PI/2],[X1+47,PI/2]])text(`${7+floor(i/2)}° ${i%2?30:'00'}′ S`,x,Y0+i*DY,20,{w:700,a})
 text('No. 2467',X1-46,Y1+48,20,{w:700})
 // Wear: folds with rubbed ink, darkened edges, one ring from a mug, small stains
 for(const x of [W/3,2*W/3]){const q=g.createLinearGradient(x-34,0,x+34,0);q.addColorStop(0,'#6a432200');q.addColorStop(.46,'#6a43223c');q.addColorStop(.5,'#fff8e6b0');q.addColorStop(.56,'#fff8e650');q.addColorStop(1,'#fff8e600');g.fillStyle=q;g.fillRect(x-34,0,68,H)}
 for(const y of [H/4,H/2,3*H/4]){const q=g.createLinearGradient(0,y-30,0,y+30);q.addColorStop(0,'#6a432200');q.addColorStop(.46,'#6a432236');q.addColorStop(.5,'#fff8e6a0');q.addColorStop(.56,'#fff8e648');q.addColorStop(1,'#fff8e600');g.fillStyle=q;g.fillRect(0,y-30,W,60)}
 for(const x of [W/3,2*W/3])for(const y of [H/4,H/2,3*H/4])for(let i=0;i<26;i++){g.fillStyle='rgba(248,240,218,.55)';g.beginPath();g.arc(x+(r()-.5)*26,y+(r()-.5)*26,1+3*r(),0,7);g.fill()}
 g.strokeStyle='rgba(116,70,30,.20)';for(const [k,w] of [[96,11],[90,3],[103,2]]){g.lineWidth=w;g.beginPath();g.arc(1130,318,k,.3,5.9);g.stroke()}
 const v=g.createRadialGradient(W/2,H/2,520,W/2,H/2,1180);v.addColorStop(0,'#8a5a2a00');v.addColorStop(1,'#7a4a1e78');g.fillStyle=v;g.fillRect(0,0,W,H)
 return sheet=el}
