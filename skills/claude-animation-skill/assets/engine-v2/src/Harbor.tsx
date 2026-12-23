import React,{useMemo} from 'react'
import * as T from 'three'
import {art,ink} from './paint'
import {palettes} from './palette.mjs'
const {sin,cos,PI}=Math
function backdrop(c,night){
 const {g,tex,rnd,box,oval,path,glow,grad}=art(3072,1536)
 box(0,0,3072,1536,grad(0,0,0,1420,...c.sky))
 for(let i=0;i<680;i++){let x=rnd()*3072,y=rnd()*1210,r=rnd()*2.6;oval(x,y,r,r,night?'#fffefaaf':'#fff8ca24')}
 const x=night?1890:1180,y=night?607:914
 glow(x,y,535,night?'#6accff87':'#fff183bd');oval(x,y,103,103,c.sun);glow(x,y,192,'#fff9bdd2')
 for(let j=0;j<67;j++){
  let x=rnd()*3190,y=200+rnd()*930,s=22+rnd()*76
  for(let k=0;k<6;k++)oval(x+k*s*.8,y+sin(k)*s*.21,s*(.5+rnd()),s*.26*rnd(),night?'#8b97e331':'#fff4af60')
 }
 for(let j=0;j<3;j++){
  g.beginPath();g.moveTo(0,1536)
  for(let i=0;i<=3080;i+=8)g.lineTo(i,1107+j*106+82*sin(i*.007+j)+29*sin(i*.019)+rnd()*15)
  g.lineTo(3100,1536);g.fillStyle=night?['#354f83','#283664','#162445'][j]:['#b77578','#95516a','#593753'][j];g.fill()
 }
 return tex
}
function village(c,night){
 const {g,tex,rnd,box,oval,path,glow,grad}=art(4096,1024)
 for(let i=0;i<35;i++){
  const x=i*122,y=645+rnd()*170
  for(let k=0;k<9;k++)oval(x+85*rnd(),y+150*rnd(),62,88,night?'#112239':'#473144')
 }
 box(0,878,4096,146,c.shade)
 for(let i=0;i<24;i++){
 const x=i*178-50,y=569+195*rnd(),w=130+rnd()*53,rise=81+64*rnd()
 g.save();g.translate(x,y)
 box(0,0,w,940-y,grad(0,0,w,43,c.wall[i%4],c.shade),5,ink)
 box(12,-85,29,88,c.shade,3);box(6,-90,40,14,ink)
 path('M-21 8 L36 -'+rise+' H'+(w-19)+' L'+(w+15)+' 7Z',c.shade,6)
 path('M-12 7 L38 -'+(rise-2)+' L98 6Z',c.wall[i%4],4)
 path('M-21 8 L37 -'+rise+' L97 9',null,9,night?'#465780':'#d0764c')
 box(87,7,w-77,8,ink)
 for(let h=0;h<4;h++)for(let k=0;k<3;k++){
 const X=16+k*(w-49)/2,Y=29+76*h
 if(Y+y>881)continue
 const on=rnd()>.29
 box(X,Y,29,44,on?c.light:ink,5);box(X-6,Y+43,40,6,ink)
 box(X+13,Y,3,45,ink);box(X,Y+18,30,3,ink)
 if(on)glow(X+16,Y+22,60,'#ffaa416c')
 }
 if(i%3===1){box(w,45,19,273,ink);for(let j=0;j<40;j++)oval(w+7+118*(rnd()-.5),60+133*rnd(),29,35,night?'#101831':j%2?'#713940':'#99482d')}
 g.restore()
 }
 for(let i=0;i<38;i++){
 const x=i*110;box(x,858,11,121,ink);box(x-9,831,28,40,c.light,6);glow(x+5,852,60,'#ffc24695')
 }
 box(0,965,4096,13,ink);return tex
}
function river(c,night){
 const {tex,rnd,box,grad,glow,oval}=art(2048,2048)
 box(0,0,2048,2048,grad(0,0,0,2048,night?'#091732':'#3d426d',c.water,night?'#125d86':'#398aaf'))
 for(let j=0;j<400;j++){let y=rnd()*2048;oval(860+(rnd()-.5)*264,y,9+55*rnd(),2+6*rnd(),j%3?'#ffbf6680':'#ffedd8be')}
 for(let j=0;j<7500;j++){
 const x=rnd()*2048,y=rnd()*2048
 oval(x,y,3+rnd()*45,.65+rnd()*2.8,j%5?j%2?'#00124642':'#74ded838':c.glint+'89')
 }
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(3,2);return tex
}
function timber(){
 const {tex,rnd,box,path,oval,grad}=art(1536,512)
 box(0,0,1536,512,grad(0,0,0,512,'#b66332','#f2a455','#b75e31'))
 for(let k=0;k<6;k++){
 const y=k*85
 box(0,y,1536,84,k%2?'#6c22152b':'#ffba7130');box(0,y,1536,5,'#49212a');box(0,y+6,1536,3,'#ffc478')
 for(let j=0;j<69;j++){
 let x=rnd()*1536,h=y+12+rnd()*65
 path('M'+x+' '+h+' q56 '+(rnd()*12-6)+' '+(14+rnd()*223)+' 1',null,.8+rnd()*1.5,j%3?'#62251855':'#ffe6a76b')}
 let x=rnd()*1536;for(let j=1;j<5;j++)oval(x,y+46,14*j,3*j,null,1.8,'#71341d99')
 for(let x of [15,32,509,1017,1510]){oval(x,y+18,5,6,'#391923');oval(x-1,y+15,3,2,'#ffcc79')}
 }
 for(let i=0;i<17000;i++)box(rnd()*1536,rnd()*512,rnd()*2,.9,'#33122832')
 return tex
}
export function Block({p,s,c,map=null,r=[0,0,0]}:any){
 return <mesh position={p} rotation={r}><boxGeometry args={s}/><meshStandardMaterial color={c} map={map} roughness={.84}/></mesh>
}
export function Shadow({p,w,d}){
 const map=useMemo(()=>{let a=art(128,128);a.glow(64,64,64,'#190e22d8');return a.tex},[])
 return <mesh position={p} rotation-x={-PI/2}><planeGeometry args={[w,d]}/><meshBasicMaterial map={map} transparent depthWrite={false}/></mesh>
}
function Lantern({p}){
 const glow=useMemo(()=>{let a=art(256,256);a.glow(128,128,128,'#ffa534d8');return a.tex},[])
 return <group position={p}>
 <Block p={[0,-.57,0]} s={[.084,1.16,.084]} c="#703328"/>
 <mesh><cylinderGeometry args={[.102,.084,.256,8]}/><meshBasicMaterial color="#fff4aa"/></mesh>
 {[-1,1].map(k=><Block key={k} p={[0,k*.14,0]} s={[.247,.043,.22]} c="#59302a"/>)}
 <mesh position-y={.226}><coneGeometry args={[.191,.15,6]}/><meshStandardMaterial color="#523545"/></mesh>
 <sprite scale={[1.48,1.48,1.48]} position-z={.16}><spriteMaterial map={glow} transparent blending={T.AdditiveBlending} depthWrite={false}/></sprite>
 <pointLight position={[.18,.12,.15]} intensity={1.45} color="#ff972d" distance={3.4}/>
 </group>
}
export function Boat({dock=false}){
 const map=useMemo(timber,[])
 return <>
 <Block p={[0,-.097,0]} s={[dock?6:3.57,.19,2.12]} c="#fff4ec" map={map}/>
 {[-1,1].map(k=><group key={k}>
 <Block p={[0,-.23,k*1.03]} s={[3.63,.208,.104]} c="#672424"/>
 <Block p={[0,-.15,k*1.086]} s={[3.64,.032,.036]} c="#ffc046"/>
 <Block p={[1.76*k,.075,0]} s={[.091,.248,2.1]} c="white" map={map}/>
 <Block p={[1.76*k,.227,0]} s={[.12,.056,2.14]} c="#ffbd68"/>
 </group>)}
 <Block p={[0,.16,-1]} s={[3.6,.36,.08]} c="#e9ac90" map={map}/>
 <Block p={[0,.36,-1]} s={[3.64,.067,.12]} c="#ffb458"/>
 <Lantern p={[-1.01,1.16,-.26]}/>
 {!dock&&<>
 <Block p={[0,.301,-.075]} s={[.67,.59,.52]} c="#774335" map={map}/>
 <Block p={[0,.591,-.075]} s={[.86,.084,.67]} c="white" map={map}/>
 <Shadow p={[0,.004,.15]} w={2} d={1.6}/>
 <Shadow p={[0,.008,.31]} w={1.1} d={.43}/>
 </>}
 </>
}
export function Reeds({f}){
 return <>{Array.from({length:32},(_,j)=>{
 const k=j%2?1:-1,x=k*(.55+.066*(j%16)),h=.49+((j*37)%17)*.115,z=.33+.33*cos(j*6.95)
 return <group key={j} position={[x,0,z+.11]} rotation-z={.082*sin(j*21)+.032*sin(f*.065+j)}>
 <Block p={[0,h*.5,0]} s={[.019,h,.019]} c={j%2?'#799041':'#36532f'}/>
 <mesh position-y={h}><capsuleGeometry args={[.045,.26,4,8]}/><meshStandardMaterial color="#9a5928"/></mesh>
 <mesh scale={[.041,h*.39,.018]} position-y={h*.46} rotation-z={k*.25}><sphereGeometry args={[1,9,9]}/><meshStandardMaterial color="#517834"/></mesh>
 </group>})}</>
}
export function Harbor({s,f}){
 const c=palettes[s.light],night=s.light==='night'
 const [sky,vill,map]=useMemo(()=>[backdrop(c,night),village(c,night),river(c,night)],[c])
 map.offset.set(.007*sin(f*.038),.00036*f)
 return <>
 <color attach="background" args={[c.sky[0]]}/>
 <hemisphereLight args={[c.ambient,night?'#57409a':'#bc6a51',night?1.27:1.84]}/>
 <directionalLight position={[-5,6,4]} color={c.key} intensity={night?1.92:2.42}/>
 <mesh position={[0,6,-17]}><planeGeometry args={[48,24]}/><meshBasicMaterial map={sky}/></mesh>
 <mesh position={[0,2.51,-9]}><planeGeometry args={[24,6]}/><meshBasicMaterial transparent map={vill} alphaTest={.2}/></mesh>
 <mesh position={[0,-.285,-4]} rotation-x={-PI/2}><planeGeometry args={[32,26,64,84]}/><meshBasicMaterial map={map}/></mesh>
 </>
}
