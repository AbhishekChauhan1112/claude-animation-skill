// What plays on the lookout's television: the late edition of Stickman News. The studio picture is a public-domain photograph
// (public/anchor.jpg, see assets-public-domain/anchor-source.txt). It is only cropped and toned, never redrawn. All graphics are ours.
import {art} from './paint'
import {once} from './matter'
const {sin,cos,PI,floor,abs}=Math
const W=1200,H=900,board=()=>once('news',()=>{const a=art(W,H,13);a.tex.anisotropy=16;return a})
const man=(a,x,y,s,c,w)=>{const {g}=a;g.save();g.translate(x,y);g.scale(s,s);g.strokeStyle=c;g.lineWidth=w;g.lineCap='round';g.beginPath();g.arc(0,-34,17,0,7);g.moveTo(0,-17);g.lineTo(0,22);g.moveTo(-24,2);g.lineTo(0,-8);g.lineTo(24,2);g.moveTo(-17,52);g.lineTo(0,22);g.lineTo(17,52);g.stroke();g.restore()}
// framing of the photograph: [left, top, width] in its own pixels, height follows 4 by 3
const FRAMES=[[150,172,575]]
export function news(f=0){const a=board(),{g}=a,pic=(window as any).anchorPicture as HTMLImageElement,age=(((f-444)%120)+120)%120,close=0,[x,y,w]=FRAMES[close],z=1-.035*age/120,cw=w*z,ch=cw*.75
 g.save();g.filter='contrast(1.12) brightness(1.02)';g.drawImage(pic,x+(w-cw)/2+.5*sin(f*.7),y+(w*.75-ch)*.4,cw,ch,0,0,W,H);g.restore()
 // tube colours: cool shadows, warm lights
 g.globalCompositeOperation='multiply';let v=g.createLinearGradient(0,0,W,H);v.addColorStop(0,'#ffe6cc');v.addColorStop(1,'#e8dcd8');g.fillStyle=v;g.fillRect(0,0,W,H);g.globalCompositeOperation='screen';g.fillStyle='#081024';g.fillRect(0,0,W,H);g.globalCompositeOperation='source-over'
 // lower third
 g.fillStyle='#0a1a48';g.fillRect(0,640,W,150);v=g.createLinearGradient(0,640,0,790);v.addColorStop(0,'#3f74d8');v.addColorStop(.48,'#1d4aa8');v.addColorStop(.5,'#173c90');v.addColorStop(1,'#102c70');g.fillStyle=v;g.fillRect(0,648,W,134);g.fillStyle='#ffd25a';g.fillRect(0,640,W,8)
 g.fillStyle='#c8201c';g.beginPath();g.moveTo(0,648);g.lineTo(206,648);g.lineTo(170,782);g.lineTo(0,782);g.fill();g.fillStyle='#fff';g.beginPath();g.arc(92,715,54,0,7);g.fill();man(a,92,709,.88,'#0f1d4a',9)
 g.textBaseline='middle';g.textAlign='left';g.font='900 98px Lato';g.fillStyle='#07122f';g.fillText('STICKMAN NEWS',228,722);g.fillStyle='#ffffff';g.fillText('STICKMAN NEWS',223,716)
 // crawl, as stations ran for the weather
 g.fillStyle='#f2ead2';g.fillRect(0,782,W,118);g.fillStyle='#c8201c';g.fillRect(0,782,W,6);g.save();g.beginPath();g.rect(0,788,W,112);g.clip();g.font='900 54px Lato';g.fillStyle='#16204a';const T='LATE EDITION   •   WASHINGTON: CLEAR NIGHT, LOW 64   •   SATURDAY: SUNNY AND WARM   •   ',tw=g.measureText(T).width,o=(f*7.5)%tw;for(let i=0;i<3;i++)g.fillText(T,40-o+i*tw,846);g.restore()
 // channel mark
 g.fillStyle='#ffffffe8';g.beginPath();g.arc(1086,112,58,0,7);g.fill();g.fillStyle='#c8201c';g.beginPath();g.arc(1086,112,50,0,7);g.fill();g.textAlign='center';g.font='900 74px Lato';g.fillStyle='#fff';g.fillText('9',1086,118)
 // the tube: lines, a slow bar, sparkle, darker corners
 g.fillStyle='#05081a22';for(let i=0;i<H;i+=5)g.fillRect(0,i,W,2);const b=(f*11)%1200-260;v=g.createLinearGradient(0,b,0,b+240);v.addColorStop(0,'#ffffff00');v.addColorStop(.5,'#ffffff16');v.addColorStop(1,'#ffffff00');g.fillStyle=v;g.fillRect(0,b,W,240)
 for(let i=0;i<240;i++){const q=sin(i*12.9898+f*3.1)*43758.5,r=sin(i*78.233+f*1.7)*12543.1;g.fillStyle=i%2?'#ffffff1c':'#00000022';g.fillRect((q-floor(q))*W,(r-floor(r))*H,3+i%5,2)}
 v=g.createRadialGradient(W/2,H/2,H*.42,W/2,H/2,W*.66);v.addColorStop(0,'#04061400');v.addColorStop(1,'#040614a0');g.fillStyle=v;g.fillRect(0,0,W,H);a.tex.needsUpdate=true;return a.tex}
