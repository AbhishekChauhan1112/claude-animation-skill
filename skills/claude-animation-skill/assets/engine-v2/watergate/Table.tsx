// Evidence on a police table, by lamplight: hundred-dollar bills with their numbers in a row, and the address book.
import React,{useMemo} from 'react'
import * as T from 'three'
import {Part,stoneMat,timber,plane,Air,random} from './matter'
import {addressBook,addressPage,logbook,logWriting} from './Paper'
import {Arm,Glove} from './Effects'
import {note} from './Seal'
import {field,once,fbm,noise} from './matter'
import {Book,Phone} from './Lobby'
import {over,track} from './rig.mjs'
const {PI,sin,cos}=Math
export const NOTE=[.40,.17]                      // size of a note on the table
// crumpled rag paper
const crisp=()=>once('crisp',()=>field(512,(u,v,o)=>{const a=fbm(u,v,4,4,3),r=Math.abs(fbm(u,v,5,3,17)-.5);o[0]=a*.6+Math.min(.12,r)*1.6+.05*noise(u*200,v*200,200,5);o[1]=o[2]=o[3]=255;o[4]=.8},7))
function Bill({n,p,r,t=1,mark=0}:any){const e=1-Math.pow(1-t,3);p=[p[0]+(1-e)*(.75-.1*n),p[1]+(1-e)*.16,p[2]+(1-e)*.55];r=r+(1-e)*(1.3-.3*n);const g=useMemo(()=>{const q=new T.PlaneGeometry(NOTE[0],NOTE[1],30,6),a=q.attributes.position;for(let i=0;i<a.count;i++)a.setZ(i,.002+.0032*Math.pow(Math.abs(a.getX(i))/(NOTE[0]/2),2)+.0005*sin(a.getX(i)*22+n*2));q.computeVertexNormals();return q},[]);if(t<=0)return null;return <group position={p} rotation-y={r}><mesh geometry={g} rotation-x={-PI/2} castShadow receiveShadow><meshStandardMaterial color="#e9eef0" map={note(n)} bumpMap={note(n)} bumpScale={.55} normalMap={crisp().normalMap} normalScale={new T.Vector2(.35,.35)} roughness={.72} envMapIntensity={.55} side={T.DoubleSide}/></mesh>{mark>0&&<mesh position={[.1084,.0125,-.0170]} rotation-x={-PI/2} rotation-z={.3}><ringGeometry args={[.0105,.0135,40,1,0,2*PI*mark]}/><meshBasicMaterial color="#d8201c" side={T.DoubleSide} toneMapped={false}/></mesh>}</group>}
// Frank's hand writes the line. The nib is where the ink ends
function Log({f,u,live}:any){const q=live?logWriting(u):null;if(!q)return <group rotation-y={-.05}><Book map={logbook()} w={.88} h={.645} cover="#1f4a3a" swell={.022}/></group>
 const x=q.x*.88,z=q.y*.645,a=Math.abs(x)/.44,y=.024+.022*(Math.pow(sin(PI*Math.min(1,a*1.02+.02)*.62),.8)-.25*a)+q.up*.012,d=[.32,.80,.42],l=Math.hypot(...d),n=d.map(v=>v/l),at=k=>[x+n[0]*k,y+n[1]*k,z+n[2]*k],Q=new T.Quaternion().setFromUnitVectors(new T.Vector3(0,1,0),new T.Vector3(...n as [number,number,number]))
 return <group rotation-y={-.05}><Book map={q.tex} w={.88} h={.645} cover="#1f4a3a" swell={.022}/><group position={[x,y,z]} quaternion={Q}><Part m="lacquer" share="biro" make={k=>{k.turn([[0,0],[.0022,.004],[.006,.030],[.0075,.040],[.0075,.20],[.006,.205],[0,.206]],[0,0,0],'#1c2f8a',[0,0,0],22);k.soft([.009,.165,0],[.004,.055,.006],'#eef2f8',.002)}}/><Part m="chrome" share="birotip" make={k=>k.turn([[0,0],[.0022,.004],[.0062,.030],[0,.031]],[0,0,0],'#eef2f8',[0,0,0],18)}/></group><Arm from={[.74,.22,.86]} to={at(.062) as any} bow={[.03,.03,.05]} r={.0105}/></group>}
// One page on its way from right to left, bent by the air
function Page({u}:any){const g=useMemo(()=>[0,1].map(()=>new T.PlaneGeometry(.42,.59,40,2)),[]),a=PI*(.5-.5*cos(PI*u));g.forEach((q,k)=>{const P=q.attributes.position,U=q.attributes.uv;for(let i=0;i<P.count;i++){const x=U.getX(i),r=x*.42,b=a+.55*sin(PI*u)*(x-.3)*(u<.5?-1:-1),flat=.0245+.022*(Math.pow(Math.max(0,sin(PI*Math.min(1,x*1.02+.02)*.62)),.8)-.25*x),y=flat+r*Math.max(0,sin(b));P.setXYZ(i,r*cos(b),y+(k?-.0006:.0006),(.5-Math.floor(i/41)/2)*-.59)}P.needsUpdate=true;q.computeVertexNormals()});return <><mesh geometry={g[0]} castShadow><meshStandardMaterial map={addressPage(0)} side={T.FrontSide} roughness={.85} envMapIntensity={.5}/></mesh><mesh geometry={g[0]}><meshStandardMaterial map={addressPage(1)} side={T.BackSide} roughness={.85} envMapIntensity={.5}/></mesh></>}
// Light of a torch on the paper
function Lamp({x,z,o}:any){const target=useMemo(()=>new T.Object3D(),[]);target.position.set(x,0,z);return <><primitive object={target}/><spotLight target={target} position={[x+.25,1.5,z+.5]} angle={.105} penumbra={.5} intensity={1.5*o} distance={4} decay={1.2} color="#fff2d0"/></>}
// A telephone with its mouthpiece open. The glove lowers a microphone the size of a coin into it, then the cap goes back on
function Bug({f,q}:any){const p=track(q.at,f),c=track(q.cap,f),g=q.glove&&track(q.glove,f);return <group>
 <Phone p={[-.24,.0,-.20]} ry={.5} off c="#22242e"/>
 <group position={[.13,.045,.02]} rotation-y={-.5}><Part m="plastic" share="opened" make={k=>{const c='#2a2d38';k.tube([[-.34,.012,0],[-.24,.048,0],[-.10,.048,0],[-.02,.010,0]],.030,c,40);k.turn([[0,-.045],[.062,-.042],[.070,-.02],[.070,.020],[.062,.022],[.060,-.012],[0,-.014]],[.045,.004,0],c,[0,0,0],50);k.turn([[0,-.045],[.060,-.040],[.066,-.01],[.05,.02],[0,.024]],[-.38,-.004,0],c,[0,0,0],44)}}/><Part m="copper" share="openedcoil" make={k=>{for(let i=0;i<4;i++)k.hoop([.045,-.006,0],.018+i*.010,.0028,'#e88a4a',[PI/2,0,0]);k.cyl([.045,-.006,0],.012,.012,.008,'#ffcf62')}}/></group>
 <group position={p.slice(0,3) as any} rotation-y={p[3]||0}><Part m="nirosta" share="bugbody" make={k=>{k.cyl([0,0,0],.030,.030,.016,'#dfe5ee',[0,0,0],44);k.cyl([0,.009,0],.022,.022,.006,'#2a2d38',[0,0,0],36);for(let i=0;i<9;i++){const a=i*2.4,r=.0055*Math.sqrt(i);k.cyl([r*cos(a),.0125,r*sin(a)],.0018,.0018,.002,'#8a93a6',[0,0,0],8)}}}/><Part m="brass" share="bugcase" make={k=>{k.hoop([0,.004,0],.0295,.0022,'#ffcf62',[PI/2,0,0]);k.soft([.030,.0,0],[.016,.010,.020],'#ffcf62',.002)}}/><Part m="lacquer" share="bugwire" make={k=>{k.tube([[.034,0,.005],[.042,.007,.012],[.040,.004,.024],[.030,-.004,.034]],.0022,'#d8231c',30);k.tube([[.034,0,-.005],[.043,.006,-.012],[.041,.003,-.024],[.030,-.004,-.036]],.0022,'#2f7ad0',30)}}/></group>
 <group position={c.slice(0,3) as any} rotation={[c[3]||0,c[4]||0,0]}><Part m="plastic" share="bugcap" make={k=>{k.turn([[.070,-.010],[.073,.004],[.058,.016],[0,.021],[0,.016],[.056,.011],[.066,-.010]],[0,0,0],'#2a2d38',[0,0,0],54)}}/><Part m="rubber" share="bugholes" make={k=>{for(let i=0;i<19;i++){const a=i*2.4,r=.0095*Math.sqrt(i);k.cyl([r*cos(a),.0205-r*.06,r*sin(a)],.0032,.0032,.0016,'#05060a',[0,0,0],10)}}}/></group>
 {g&&<Glove at={g.slice(0,3)} from={[.75,.40,.55]} turn={g[3]} size={.21}/>}</group>}
export function Table({f,s}:any){const q=s.state,wood=useMemo(()=>{const m=stoneMat(timber(),{n:.6,envMapIntensity:.8});m.color.set('#c98a5c').multiplyScalar(1.7);return m},[]),t=q.show||{}
 return <group><Air kind="lobby" power={.38}/><hemisphereLight args={['#ffe6c4','#5a3428',.42]}/>
  <directionalLight position={[-1.4,2.6,.9]} intensity={2.1} color="#fff0d2" castShadow shadow-mapSize={[4096,4096]} shadow-bias={-.0002} shadow-normalBias={.004} shadow-radius={4} shadow-camera-left={-1.2} shadow-camera-right={1.2} shadow-camera-top={1.2} shadow-camera-bottom={-1.2} shadow-camera-near={.1} shadow-camera-far={6}/><pointLight position={[.7,.8,-.5]} color="#8fb0ff" intensity={.7} distance={3} decay={1.4}/>
  <mesh rotation-x={-PI/2} geometry={plane(5,5,.9)} material={wood} receiveShadow/>
  {t.bills&&[0,1,2,3,4].map(i=><Bill key={i} n={i} p={[.0+.012*(i%2),.004+(4-i)*.0062,-.34+i*.155]} r={[.05,-.035,.02,-.05,.03][i]} t={t.deal?Math.min(1,Math.max(0,(f-t.deal[i])/9)):1} mark={t.marks?Math.min(1,Math.max(0,(f-t.marks[i])/5)):0}/>)}
  {t.book&&<group position={[0,.0,0]} rotation-y={t.turn??.06}><Book map={addressBook()} w={.84} h={.59} cover="#241c2c" swell={.022}/>{t.flip&&f<t.flip[1]&&<Page u={Math.min(1,Math.max(0,(f-t.flip[0])/(t.flip[1]-t.flip[0])))}/>}</group>}
  {t.finger&&(()=>{const p=track(t.finger,f);return <Arm from={[.60,.40,.95]} to={p as any} bow={[.03,.10,.06]} r={.0125}/>})()}
  {t.spot&&(()=>{const [x,z,o]=track(t.spot,f);return <Lamp x={x} z={z} o={o}/>})()}
  {t.bug&&<Bug f={f} q={t.bug}/>}
  {t.log&&<Log f={f} u={t.write?over(t.write,f,0):1} live={!!t.write}/>}
  {t.bills&&<><Part m="paint" share="walkie" make={k=>{k.soft([.44,.035,-.36],[.13,.07,.34],'#3a4256',.02,[0,-.5,0]);k.cyl([.60,.04,-.66],.006,.006,.36,'#dfe5ee',[PI/2,0,.5],10)}}/><Part m="lacquer" share="glove" make={k=>{k.soft([-.46,.02,.36],[.16,.03,.20],'#e8f4f2',.014,[0,.4,0]);for(let i=0;i<4;i++)k.add(new T.CapsuleGeometry(.018,.10,5,12),[-.50+i*.038,.02,.22+.01*(i%2)],'#e8f4f2',[PI/2,0,-.35+.06*i]);k.add(new T.CapsuleGeometry(.018,.07,5,12),[-.36,.02,.30],'#e8f4f2',[PI/2,0,.8])}}/></>}
  {(t.book||t.log&&!t.write)&&<Part m="lacquer" share="pen2" make={k=>{k.cyl([.56,.014,.05],.012,.012,.36,'#1c2a6a',[PI/2,0,-.25],16);k.cyl([.605,.014,-.13],.004,.010,.03,'#ffcf62',[PI/2,0,-.25],12)}}/>}
 </group>}
