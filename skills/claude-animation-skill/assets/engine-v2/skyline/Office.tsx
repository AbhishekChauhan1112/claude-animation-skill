// The office the two men once shared, and the drawing that tears.
import React,{useMemo} from 'react'
import * as T from 'three'
import {metal,Part,project,stoneMat,once,field,fbm,noise,st,random,Blocks} from './matter'
import {art} from './paint'
import {Glow,Motes} from './kit'
import {HALF} from './rig.mjs'
const {PI,sin,cos,abs,min,max,floor,exp}=Math
const paper=()=>once('wallpaper',()=>field(512,(u,v,o)=>{const x=u*4%1,y=(v*4+(floor(u*4)%2)*.5)%1,d=Math.hypot(x-.5,(y-.5)*.8),leaf=st(.03,.0,abs(d-.20-.07*cos(Math.atan2(y-.5,x-.5)*4))-.02),dot=st(.07,.04,d),s=.86+.18*fbm(u,v,6,4,3)+.05*(noise(u*200,v*200,200,4)-.5),k=max(leaf,dot),q=st(.46,.49,abs(x-.5));o[0]=.4+k*.25+q*.12;const c=[44,106,92],e=[106,158,122];for(let i=0;i<3;i++)o[1+i]=(c[i]+(e[i]-c[i])*max(k,q*.6))*s;o[4]=.86-.3*k},4))
// A printed plan: front view of a tower, dimensions, title block, folds
export function blueprint(){const a=art(1500,1050,17),{g}=a,W='#e8f2ff',v=g.createLinearGradient(0,0,1500,1050);v.addColorStop(0,'#2b62b4');v.addColorStop(.5,'#2457a6');v.addColorStop(1,'#1d4a94');g.fillStyle=v;g.fillRect(0,0,1500,1050);for(let i=0;i<2600;i++){g.fillStyle=i%2?'#ffffff0c':'#0010300e';g.fillRect(a.rnd()*1500,a.rnd()*1050,3+a.rnd()*16,2)}
 const l=(p,w=3)=>{g.strokeStyle=W;g.lineWidth=w;g.beginPath();p.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.stroke()},r=(x,y,w,h,k=3)=>{g.strokeStyle=W;g.lineWidth=k;g.strokeRect(x,y,w,h)},t=(s,x,y,z,al='center')=>{g.fillStyle=W;g.font='900 '+z+'px Lato';g.textAlign=al as any;g.fillText(s,x,y)}
 r(28,28,1444,994,5);r(42,42,1416,966,2)
 // tower in the middle: the tear runs through it
 const X=750;for(const [w,y0,y1] of [[330,640,930],[250,400,640],[170,230,400]]){r(X-w/2,y0,w,y1-y0,5);const n=Math.round(w/30);for(let i=1;i<n;i++)l([[X-w/2+i*w/n,y0+8],[X-w/2+i*w/n,y1-6]],2);for(let y=y0+18;y<y1-8;y+=22)l([[X-w/2+6,y],[X+w/2-6,y]],1.3)}
 l([[X-85,230],[X-52,170],[X-22,120],[X,60],[X+22,120],[X+52,170],[X+85,230]],5);l([[X-52,170],[X+52,170]],3);l([[X-22,120],[X+22,120]],3);l([[X-330,930],[X+330,930]],6)
 for(const [y0,y1,x,s] of [[60,930,1010,'840 FT'],[640,930,480,'280 FT'],[230,640,540,'395 FT']] as any){l([[x,y0],[x,y1]],2.4);for(const y of [y0,y1]){l([[x-16,y],[x+16,y]],2.4);const e=y===y0?1:-1;l([[x-8,y+e*18],[x,y],[x+8,y+e*18]],2.4)}g.save();g.translate(x-14,(y0+y1)/2);g.rotate(-PI/2);t(s,0,0,30);g.restore()}
 // plan view and section on the left
 r(110,180,270,270,4);r(150,220,190,190,3);r(205,275,80,80,3);l([[110,180],[380,450]],1.5);l([[380,180],[110,450]],1.5);for(let i=0;i<5;i++)for(const y of [180,450]){g.fillStyle=W;g.fillRect(118+i*60,y-6,12,12)}t('FLOOR PLAN',245,498,26);for(let i=0;i<7;i++)l([[110,600+i*42],[380,600+i*42]],2);for(let i=0;i<4;i++)l([[110+i*90,600],[110+i*90,852]],3);t('STEEL FRAME',245,900,26)
 // title block
 r(1080,700,350,280,4);t('SEVERANCE',1255,752,40);t('& VAN ALEN',1255,798,40);l([[1080,818],[1430,818]],2);t('ARCHITECTS',1255,856,30);t('NEW YORK · 1924',1255,896,26);l([[1080,914],[1430,914]],2);t('SHEET 1',1255,954,28)
 for(let i=0;i<4;i++){const y=150+i*120;g.beginPath();g.strokeStyle=W;g.lineWidth=3;g.arc(1180,y+40,38,0,7);g.stroke();l([[1180,y+40],[1207,y+13]],2);t(['A','B','C','D'][i],1180,y+50,26);for(let k=0;k<3;k++)l([[1250,y+20+k*20],[1400-k*30,y+20+k*20]],2.4)}
 for(const x of [500,1000]){const q=g.createLinearGradient(x-14,0,x+14,0);q.addColorStop(0,'#00103000');q.addColorStop(.5,'#00103050');q.addColorStop(.55,'#ffffff50');q.addColorStop(1,'#ffffff00');g.fillStyle=q;g.fillRect(x-14,0,28,1050)}{const q=g.createLinearGradient(0,511,0,539);q.addColorStop(0,'#00103000');q.addColorStop(.5,'#00103050');q.addColorStop(.55,'#ffffff50');q.addColorStop(1,'#ffffff00');g.fillStyle=q;g.fillRect(0,511,1500,28)}
 a.tex.anisotropy=8;return a.tex}
const jag=(()=>{const r=random(61),a=Array.from({length:15},(_,i)=>(r()-.5)*.075);return v=>{const x=min(13.999,max(0,v*14)),i=floor(x);return a[i]+(a[i+1]-a[i])*(x-i)}})()
const NX=20,NY=28,H=.70
function Half({side,hand,mate,map,f,tear}:any){const G=useMemo(()=>[0,1].map(()=>{const g=new T.PlaneGeometry(1,1,NX,NY);return g}),[]),t=f-tear,torn=t>=0,w0=HALF+.04
 // Until it tears, the two halves meet in the middle between the hands. Afterwards each keeps its own width.
 const join=[(mate[1]-hand[1])/2,(mate[2]-hand[2])/2],mid=(hand[0]+mate[0])/2,wide=torn?w0:abs(mid-hand[0])+.04,k=torn?1-exp(-t*.10):0,a=torn?side*(.62*k-.35*exp(-t*.14)*sin(t*.55)*k):0
 // side -1 is the left half: its hand is at the left edge and the tear lies to the right
 G.forEach((g,n)=>{const P=g.attributes.position,U=g.attributes.uv;for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const q=j*(NX+1)+i,u=i/NX,v=1-j/NY,z=jag(v),lip=n?-side*(.012+.006*sin(v*60)):0,x=side*.04*(1-u)+u*(-side*(wide-.04)+z+lip),y=(v-.5)*H,c=cos(a*u),s=sin(a*u),wave=torn?.10*u*u*sin(t*.32+v*2)*exp(-t*.03):.014*sin(PI*u)*sin(v*9+f*.4)
   P.setXYZ(q,x*c-y*s*.3,y+x*s*.9-(torn?.05*k*u*u:-u*join[0]),(n?-.004:0)+wave+(torn?0:u*join[1]));U.setXY(q,.5+side*.5*(1-u)+u*z/(2*w0),v)}
  P.needsUpdate=true;U.needsUpdate=true;g.computeVertexNormals()})
 return <group position={[hand[0],hand[1],hand[2]-.02]}><mesh geometry={G[0]} castShadow receiveShadow><meshStandardMaterial map={map} roughness={.85} side={T.DoubleSide} envMapIntensity={.7}/></mesh>{torn&&<mesh geometry={G[1]}><meshStandardMaterial color="#f3f0e6" roughness={.95} side={T.DoubleSide}/></mesh>}</group>}
function plaque(){const a=art(1400,300),{g}=a;const v=g.createLinearGradient(0,0,0,300);v.addColorStop(0,'#2c4a3e');v.addColorStop(1,'#1a3029');g.fillStyle=v;g.fillRect(0,0,1400,300);g.strokeStyle='#e8b84a';g.lineWidth=10;g.strokeRect(22,22,1356,256);g.textAlign='center';g.font='900 112px Lato';const w=g.createLinearGradient(0,60,0,170);w.addColorStop(0,'#fff0b8');w.addColorStop(1,'#d99a2a');g.fillStyle=w;g.fillText('SEVERANCE & VAN ALEN',700,158);g.font='900 58px Lato';g.fillText('A R C H I T E C T S',700,238);a.tex.anisotropy=8;return a.tex}
export function Office({f,s,hands}:any){const [ink,setInk]=React.useState(()=>[blueprint(),plaque()]);React.useEffect(()=>{document.fonts?.load('900 100px Lato').then(()=>setInk([blueprint(),plaque()]))},[])
 const wall=useMemo(()=>{const h=new T.Shape();h.moveTo(-6,0);h.lineTo(6,0);h.lineTo(6,7);h.lineTo(-6,7);h.closePath();const w=new T.Path();w.moveTo(-.98,1.12);w.lineTo(.98,1.12);w.lineTo(.98,3.15);w.lineTo(-.98,3.15);w.closePath();h.holes.push(w);return project(new T.ExtrudeGeometry(h,{depth:.3,bevelEnabled:false}).toNonIndexed(),.9)},[]),m=useMemo(()=>stoneMat(paper(),{n:.6,envMapIntensity:.6}),[]),tear=s.state.tear??1e6,L=hands.will?.[1],R=hands.craig?.[0]
 return <group><mesh geometry={wall} material={m} position={[0,0,-2.5]} receiveShadow/>
  <Part m="oak" scale={1.3} share="panel" make={k=>{const c='#a9653a',d='#8a4e2c';k.box([0,.52,-2.16],[12,1.04,.05],d);k.soft([0,1.07,-2.11],[12,.10,.14],c,.03);k.soft([0,.09,-2.12],[12,.18,.10],c,.03);for(let i=-7;i<=7;i++){k.soft([i*.78,.56,-2.12],[.10,.90,.05],c,.02);k.soft([i*.78+.39,.56,-2.13],[.50,.66,.05],'#b8713f',.03)}
    // window frame
    for(const e of [-1,1])k.soft([e*1.04,2.13,-2.17],[.16,2.24,.14],c,.03);for(const y of [1.10,3.20])k.soft([0,y,-2.15],[2.36,.16,.20],c,.03);k.soft([0,2.13,-2.30],[2,.09,.08],c,.02);for(const x of [-.34,.34])k.soft([x,2.13,-2.30],[.05,2.05,.06],c,.015);k.soft([0,1.03,-2.04],[2.5,.07,.34],'#c07a48',.02);k.box([0,-.04,0],[12,.08,9],'#8a5230')}}/>
  <mesh position={[0,3.72,-2.10]} castShadow receiveShadow><boxGeometry args={[2.1,.45,.05]}/><meshPhysicalMaterial map={ink[1]} roughness={.35} clearcoat={.8}/></mesh>
  {/* drawing table with instruments */}
  <group position={[0,0,.52]}><Part m="oak" scale={1.6} share="desk" make={k=>{const c='#c27f48';k.soft([0,.60,0],[2.5,.06,.86],'#d5925a',.02);k.soft([0,.53,0],[2.4,.10,.76],c,.02);for(const x of [-.82,0,.82]){k.soft([x,.275,.10],[.80,.47,.50],'#b8713f',.02);for(const y of [.39,.17])k.soft([x,y,.355],[.68,.18,.03],'#d5925a',.015)}k.soft([0,.03,.10],[2.5,.07,.56],'#9a5a32',.02);k.soft([.42,.638,.12],[.9,.012,.06],'#f0c78e',.004,[0,.2,0]);k.soft([-.06,.638,.03],[.05,.012,.34],'#f0c78e',.004,[0,.2,0])}}/>
   <Part m="china" share="cups" make={k=>{for(const [x,z] of [[-.66,.24],[.62,.20]]){k.turn([[0,.64],[.07,.64],[.075,.65],[.04,.652]],[x,0,z],'#fffaf0');k.turn([[.02,.65],[.045,.66],[.055,.72],[.052,.72],[.042,.668],[0,.662]],[x,0,z],'#fffaf0');k.hoop([x+.062,.69,z],.018,.006,'#fffaf0')}}}/>
   <Part m="brass" share="tools" make={k=>{k.tube([[-.42,.645,.20],[-.36,.80,.18]],.007,'#ffc247',4);k.tube([[-.30,.645,.18],[-.36,.80,.18]],.007,'#ffc247',4);k.ball([-.36,.81,.18],.018,'#ffdc80');for(const x of [-.82,0,.82])for(const y of [.39,.17]){k.tube([[x-.07,y+.015,.375],[x-.05,y-.02,.405],[x+.05,y-.02,.405],[x+.07,y+.015,.375]],.010,'#ffc247',14);for(const e of [-1,1])k.ball([x+e*.07,y+.016,.375],.016,'#ffdc80')}}}/>
   <Part m="lacquer" share="banker" make={k=>{for(let i=0;i<5;i++)k.cyl([-.62+i*.045,.655,-.10+i*.02],.008,.008,.24,['#e2a83a','#c8322c','#2f6fc0','#e2a83a','#3a8a5a'][i],[PI/2,0,.3+i*.12],8);k.cyl([-.98,.68,-.12],.035,.04,.08,'#1c1c30',[0,0,0],20)}}/></group>
  <Part m="food" share="rolls" make={k=>{for(let i=0;i<7;i++){const a=i*.9;k.cyl([-1.72+.10*cos(a),.62+.05*(i%3),-1.45+.09*sin(a)],.045,.045,1.1,['#3a74c4','#f4ead2','#e8d9b8'][i%3],[.10*sin(a),0,-.10*cos(a)],18)}k.turn([[.18,0],[.21,.02],[.24,.42],[.22,.42],[.19,.03],[0,.03]],[-1.72,0,-1.45],'#a9713f')}}/>
  <Motes box={[0,1.2,-.6,3,2,2]} f={f} n={34} c="#ffe9bd" s={.022} o={.6} rise={.002}/>
  {L&&R&&<><Half side={-1} hand={L} mate={R} map={ink[0]} f={f} tear={tear}/><Half side={1} hand={R} mate={L} map={ink[0]} f={f} tear={tear}/></>}
 </group>}
