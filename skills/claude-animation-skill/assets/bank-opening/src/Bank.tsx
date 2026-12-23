import {Walk} from './Walk'
import {pathAt} from './stride.mjs'
import {Kraft} from './Kraft'
import React,{useMemo} from 'react'
import * as T from 'three'
import {paint,Person} from './Art'
import {pose,ease} from './Acting'
import {useThree} from '@react-three/fiber'
function Box({p,s,c,tex}:any){return <mesh position={p}><boxGeometry args={s}/><meshBasicMaterial color={c||'white'} map={tex||null}/></mesh>}
function Face({p,s,tex}:any){return <mesh position={p}><planeGeometry args={s}/><meshBasicMaterial map={tex}/></mesh>}
function surface(w,h,fn){
 const {g,tex}=paint(w,h);fn(g);
 let seed=35;const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const data=g.getImageData(0,0,w,h)
 for(let k=0;k<data.data.length;k+=4){const v=(rnd()-.5)*14;for(let j=0;j<3;j++)data.data[k+j]+=v}
 g.putImageData(data,0,0);return tex
}
function gradient(g,h,...colors){
 const v=g.createLinearGradient(0,0,0,h);colors.forEach((c,i)=>v.addColorStop(i/(colors.length-1),c));return v
}
function decor(){
 const bank=surface(1800,1100,g=>{
 const rect=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)}
 rect(0,0,1800,1100,gradient(g,1100,'#4a3248','#925241','#381f2a'))
 for(let y=0;y<19;y++)for(let x=-1;x<14;x++){
 const a=x*146+(y%2)*73,b=y*61;rect(a,b,142,57,['#af6343','#9e584a','#b26952','#ba7553'][(y*17+x*3+4)%4]);rect(a,b,142,4,'#f8ad7699')}
 rect(324,384,1152,716,'#181934');rect(345,407,1110,693,gradient(g,1100,'#171e3c','#355979','#6f8ea3'))
 for(let k=0;k<4;k++){let x=382+265*k;rect(x,464,217,347,'#19273f');rect(x+9,473,199,319,'#e0bc84')
 for(let j=0;j<6;j++)rect(x+20+30*j,478,5,310,'#5d403b');rect(x,795,211,16,'#ffcc71')}
 rect(329,808,1146,286,'#62313b');rect(336,825,1126,18,'#bf8050')
 for(let k=0;k<9;k++)rect(358+k*125,861,96,204,'#823e2b')
 rect(684,383,432,715,'#20253a')
 g.save();g.translate(900,737)
 for(let [r,c] of [[198,'#121629'],[187,'#778e9b'],[173,'#374d61'],[162,'#182039'],[157,'#52697e'],[138,'#344259'],[88,'#202235'],[80,'#e2ae66'],[68,'#342a35'],[20,'#ffda82']] as any){
 g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.fillStyle=c;g.fill()}
 for(let j=0;j<24;j++){g.rotate(Math.PI/12);rect(-4,-182,8,10,'#182336');if(j%4===0)rect(-5,-73,10,61,'#ebb163')}
 g.restore()
 for(let x of [615,1185]){rect(x-4,380,8,144,'#211528');rect(x-53,515,106,19,'#5e3734')
 g.beginPath();g.arc(x,540,39,0,Math.PI);g.fillStyle='#fffbd0';g.fill()
 let a=g.createRadialGradient(x,541,10,x,541,188);a.addColorStop(0,'#ffd05abf');a.addColorStop(1,'#ef770000');rect(x-188,353,376,376,a)}
 })
 const shade=surface(256,256,g=>{
 let v=g.createRadialGradient(128,128,0,128,128,128);v.addColorStop(0,'#140d28bb');v.addColorStop(.64,'#28193366');v.addColorStop(1,'#25193200')
 g.fillStyle=v;g.fillRect(0,0,256,256)
 })
 const sign=surface(1200,230,g=>{
 g.fillStyle=gradient(g,230,'#24536a','#0d3343','#122039');g.fillRect(0,0,1200,230)
 g.strokeStyle='#eeb55a';g.lineWidth=6;g.strokeRect(14,13,1172,204)
 g.textAlign='center';g.font='bold 154px serif';g.fillStyle='#110e27';g.fillText('B A N K',600,174);g.fillStyle='#ffdf85';g.fillText('B A N K',600,166)
 for(let x of [144,1056]){g.beginPath();g.arc(x,114,63,0,7);g.stroke();g.font='bold 98px serif';g.fillText('$',x,145)}
 })
 const floor=surface(3072,3072,g=>{g.scale(2,2)
 for(let y=0;y<12;y++)for(let x=0;x<12;x++){g.fillStyle='#504655';g.fillRect(x*128,y*128,128,128);g.fillStyle=['#887984','#a69991','#8c8085'][(x*x+y*7)%3];g.fillRect(x*128,y*128,126,126);g.fillStyle='#fbe2ce';g.fillRect(x*128,y*128,126,2)}
 let seed=243;const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let y=0;y<12;y++)for(let x=0;x<12;x++){
 g.save();g.translate(x*128,y*128)
 g.strokeStyle='#46333c77';g.lineWidth=.85;g.strokeRect(3,3,120,120)
 for(let i=0;i<460;i++){
  let a=rand()*124,b=rand()*124,w=.42+rand()*1.8
  g.fillStyle=['#ffefc578','#55354570','#27183364','#eecca070'][i%4]
  g.beginPath();g.moveTo(a,b);g.lineTo(a+w,b-.35*w);g.lineTo(a+.47*w,b+w*.56);g.fill()
 }
 g.restore()}
 for(let x of [626,906]){
  g.fillStyle='#402630';g.fillRect(x,0,7,1536)
  g.fillStyle='#cb8a48';g.fillRect(x+1,0,5,1536)
  g.fillStyle='#ffd58d';g.fillRect(x+2,0,1,1536)
 }
 for(let y=512;y<1152;y+=128)for(let x of [640,896]){
  g.save();g.translate(x,y);g.rotate(Math.PI/4);g.fillStyle='#36293b';g.fillRect(-9,-9,18,18);g.fillStyle='#e39b4b';g.fillRect(-6,-6,12,12);g.restore()
 }
 g.save();g.translate(740,640);g.rotate(-.4)
 g.fillStyle='#37306954';g.fillRect(-1700,-400,3400,263)
 for(let v=0;v<3;v++){g.fillStyle='#4532633b';g.fillRect(-1700,-98+v*157,3400,19)}
 g.fillStyle='#ffd98a52';g.fillRect(-1700,-79,3400,138);g.restore()
 g.fillStyle='#56293740' ;for(let i=0;i<9200;i++)g.fillRect((i*117.644)%1536,(i*i*12.91)%1536,3,1)
 })
 const paper=surface(480,540,g=>{
 g.fillStyle=gradient(g,540,'#975530','#efb358','#d69037');g.fillRect(0,0,480,540);
 g.lineWidth=5;g.strokeStyle='#9a542b';g.strokeRect(25,30,430,485)
 for(let x of [0,480]){
 g.save();g.translate(x,0);if(x>0)g.scale(-1,1)
 for(let y of [65,114,426,481]){g.beginPath();g.moveTo(0,y);g.lineTo(84,y+(y>200?-41:42));g.lineTo(0,y+15);g.fillStyle='#85390163';g.fill();g.strokeStyle='#ffe196a8';g.lineWidth=2;g.stroke()}
 g.restore()}
 g.fillStyle='#7532174d';g.fillRect(0,0,480,56)
 g.fillStyle='#ffe58654';g.fillRect(0,64,480,6)
 g.strokeStyle='#71351e';g.lineWidth=2;g.strokeRect(34,42,412,464)
 for(let x of [51,429])for(let y of [101,480]){
 g.save();g.translate(x,y);g.rotate(.7854);g.fillStyle='#763916';g.fillRect(-8,-8,16,16);g.fillStyle='#f8cb77';g.fillRect(-4,-4,8,8);g.restore()}
 g.save();g.translate(240,276);g.rotate(-.12)
 g.strokeStyle='#904327';g.lineWidth=9;g.beginPath();g.arc(0,0,142,0,7);g.stroke()
 g.fillStyle='#713721';g.textAlign='center';g.font='bold 62px serif';g.fillText('LUNCH',0,19)
 for(let j=0;j<84;j++){g.rotate(Math.PI/42);g.fillRect(0,-153,2,j%3?5:9)}
 g.lineWidth=3;g.beginPath();g.arc(0,0,129,0,Math.PI*2);g.stroke()
 for(let y of [-98,98])for(let x of [-22,0,22]){g.beginPath();g.arc(x,y,5,0,7);g.fill()}
 for(let y of [-54,54]){g.fillRect(-89,y,178,6);g.fillRect(-48,y*1.35,96,4)}
 g.restore()
 for(let i=0;i<5200;i++){g.fillStyle='#6a370f4d';g.fillRect((i*13.258)%480,(i*i*5.411)%540,1,3+i%4)}
 })
 return {bank,sign,floor,paper,shade}
}
export function Cast({f,pass}:any){
 const {bank,sign,floor,paper,shade}=useMemo(decor,[])
 const cam=useThree(s=>s.camera) as T.PerspectiveCamera
 const q=(a,b)=>ease(a,b,f),[x,z]=pathAt(f)
 const {lean,bob}=pose(f,'milo','walk')
 const bx=x+.002*(228*Math.cos(lean)+410*Math.sin(lean)-5),by=1.08+.002*(550-967-bob-228*Math.sin(lean)+410*Math.cos(lean))
 let d=2.42-.29*q(1,38),tx=x+.066-.095*q(6,35),ty=1.44+.097*q(4,29),pan=-.27+.17*q(1,46),up=.03
 if(f>=47){d=5.22-.55*q(48,85);tx=x+.33-.32*q(47,82);ty=1.33-.24*q(52,86);pan=.72-.6*q(47,84);up=.84-.54*q(47,81)}
 if(f>=87){d=1.84-.29*q(90,137);tx=.455+x-.095+.113*q(89,123);ty=.79-.14*q(87,123);pan=.52-.2*q(89,145);up=.3-.17*q(93,139)}
 cam.position.set(tx+pan,ty+up,z+d);cam.lookAt(tx,ty,z+.16)
 cam.userData.focus=Math.hypot(d-.16,pan,up);cam.userData.aperture=f<47?3.7:f<87?1.5:4.5;cam.updateMatrixWorld()
 return <>
 <color attach="background" args={['#789bd5']}/>
 <Box p={[0,2.75,-3]} s={[9,5.5,.06]} tex={bank}/>
 <Box p={[0,3.12,-1.57]} s={[3.24,.61,.13]} c="#122335"/><Face p={[0,3.12,-1.501]} s={[3.24,.61]} tex={sign}/>
 <mesh rotation={[-Math.PI/2,0,0]} position={[0,0,.5]}><planeGeometry args={[11,11]}/><meshBasicMaterial map={floor}/></mesh>
 {[-1,1].map(s=><group key={s}>
 {[.21,.265,2.535,2.595].map(y=><Box key={y} p={[1.4*s,y,-1.60]} s={[.424,.022,.50]} c="#6b3c27"/>)}
 {[.29,2.51].map(y=><Box key={y} p={[1.4*s,y,-1.60]} s={[.425,.018,.504]} c="#ffcd68"/>)}
 <Box p={[1.4*s,1.4,-1.68]} s={[.36,2.84,.42]} c="#d3a06f"/>
 {[-1,0,1].map(i=><Box key={i} p={[1.4*s+.109*i,1.42,-1.455]} s={[.052,2.27,.01]} c="#ac7354"/>)}
 {[.13,2.68,2.83].map(y=><Box key={y} p={[1.4*s,y,-1.63]} s={[.5,.16,.55]} c="#f9c984"/>)}
 <group position={[1.11*s,0,-1.85]} rotation={[0,1.15*s,0]}>
 <mesh position={[-s*.53,1.35,0]}><boxGeometry args={[1.05,2.7,.023]}/><meshBasicMaterial color="#59bdde" transparent opacity={.28}/></mesh>
 {[0,1].map(i=><Box key={i} p={[-s*i*1.05,1.35,0]} s={[.072,2.72,.09]} c="#184158"/>)}
 {[.13,2.6,1.07].map(y=><Box key={y} p={[-s*.53,y,.01]} s={[1.1,.095,.11]} c="#b97c33"/>)}
 {[.91,1.41].map(y=><group key={y}>
 <Box p={[-s*.88,y,.048]} s={[.127,.118,.091]} c="#573421"/>
 <Box p={[-s*.88,y,.096]} s={[.099,.089,.009]} c="#ebae50"/>
 </group>)}
 <Box p={[-s*.892,1.16,.131]} s={[.008,.54,.005]} c="#fff3b4"/>
 <Box p={[-s*.88,1.16,.09]} s={[.058,.56,.075]} c="#ffda70"/>
 </group></group>)}
 <Walk {...{f,x,z,lean,bob,shade}}/>{[0].map(i=><mesh key={i} position={[x+(i===0?.33:i*.11),.007,z-(i===0?.12:0)]} rotation={[-Math.PI/2,0,0]} scale={i===0?[1.98,.72,1]:[.26,.18,1]}>
 <planeGeometry/><meshBasicMaterial map={shade} transparent depthWrite={false} opacity={i===0?.85:.8-.69*Math.max(0,i*Math.sin(f*Math.PI/14))}/></mesh>)}
 {[-1,1].map(i=><mesh key={i} position={[i*1.25,.01,-1.39]} rotation={[-Math.PI/2,0,0]} scale={[1.5,2,1]}><planeGeometry/><meshBasicMaterial transparent depthWrite={false} map={shade}/></mesh>)}
 <Person who="milo" f={f} x={x} z={z} pass={pass} act="walk"/>
 <group position={[bx,by,z+.12]} rotation={[0,-.34,.09*Math.sin(f*Math.PI/14)]}>
 <hemisphereLight args={['#fff5da','#feb795',1.74]}/>
 <directionalLight position={[-4,7,3.5]} color="#fffbf0" intensity={2.5}/>
 <Kraft paper={paper}/>
 <group position={[.138,.007,0]} rotation={[0,0,-.54+.15*Math.sin(f*.32)]}><Box p={[0,.034,0]} s={[.052,.137,.008]} c="#85cf77"/><Box p={[0,.057,.005]} s={[.036,.054,.002]} c="#276a4b"/>
 <Box p={[0,.068,.007]} s={[.029,.006,.001]} c="#c1ed9d"/>
 <Box p={[0,.043,.007]} s={[.029,.005,.001]} c="#c1ed9d"/></group>
 <mesh position={[0,.012,.011]}><sphereGeometry args={[.075,16,12]}/><meshBasicMaterial color="#221628"/></mesh>
 {[-1,0,1].map(i=><mesh key={i} position={[.039*i,-.017,.04]} scale={[1,1.84,1]}><sphereGeometry args={[.024,12,10]}/><meshBasicMaterial color="#25192f"/></mesh>)}
 </group></>
}
