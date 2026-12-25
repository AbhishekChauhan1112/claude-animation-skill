// A full-size American sedan of 1971: long hood, slab sides, chrome bumpers, vinyl roof. It points along +x, wheels stand on y = 0.
import React from 'react'
import * as T from 'three'
import {Part} from './matter'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {Glow} from './kit'
const {PI,sin,cos}=Math
export const R=.30,AX=[1.38,-1.30],TRACK=.72
function side(){const s=new T.Shape();s.moveTo(-2.30,.42);s.lineTo(-2.34,.72);s.quadraticCurveTo(-2.30,.86,-2.10,.87);s.lineTo(-.95,.90);s.lineTo(.72,.89);s.lineTo(2.10,.84);s.quadraticCurveTo(2.32,.82,2.33,.68);s.lineTo(2.30,.36);s.lineTo(AX[0]+.38,.26);for(let i=0;i<=14;i++){const a=PI*i/14;s.lineTo(AX[0]+.37*cos(a),.28+.37*sin(a))}s.lineTo(AX[1]+.38,.24);for(let i=0;i<=14;i++){const a=PI*i/14;s.lineTo(AX[1]+.37*cos(a),.28+.37*sin(a)*.92)}s.closePath();return s}
// A box whose top is smaller than its foot, for glass and roof
const cabin=(x0,x1,X0,X1,y0,y1,w0,w1,r=.05)=>{const g:any=new RoundedBoxGeometry(1,1,1,4,r).toNonIndexed(),p=g.attributes.position;for(let i=0;i<p.count;i++){const t=p.getY(i)+.5,u=p.getX(i)+.5,a=x0+(X0-x0)*t,b=x1+(X1-x1)*t;p.setXYZ(i,a+(b-a)*u,y0+(y1-y0)*t,p.getZ(i)*(w0+(w1-w0)*t))}g.computeVertexNormals();return g}
export function Car({c='#6f9ac8',roof='#e8e2d2',lit=0,back=0,roll=0}:any){
 return <group>
  <Part m="enamel" share={'body'+c} make={k=>{const g=new T.ExtrudeGeometry(side(),{depth:1.46,bevelEnabled:true,bevelSize:.055,bevelThickness:.075,bevelSegments:5,curveSegments:10});k.add(g,[0,0,-.73],c);k.soft([1.30,.885,0],[1.72,.045,1.30],c,.02);k.soft([1.30,.90,0],[1.60,.03,.34],c,.014);k.soft([-1.70,.885,0],[1.05,.045,1.34],c,.02);k.add(cabin(-1.12,.62,-.72,.18,.885,1.265,1.40,1.12),[0,0,0],c)}}/>
  <Part m="leather" share={'roof'+roof} make={k=>k.add(cabin(-.80,.24,-.70,.14,1.225,1.285,1.18,1.08,.2),[0,0,0],roof)}/>
  <Part m="lacquer" share="carglass" make={k=>{const g='#141a2a';k.add(cabin(-1.05,.66,-.70,.235,.90,1.235,1.20,1.00,.02),[0,0,0],g);for(const [a,b,A,B] of [[-.93,-.27,-.68,-.27],[-.21,.50,-.21,.16]])k.add(cabin(a,b,A,B,.915,1.215,1.425,1.17,.02),[0,0,0],g)}}/>
  <Part m="chrome" share="carchrome" make={k=>{const w='#f2f5fa';for(const e of [-1,1])k.soft([e*2.38,.45,0],[.12,.16,1.66],w,.05);for(const e of [-1,1])for(const q of [-1,1]){k.soft([e*2.30,.45,q*.80],[.30,.15,.07],w,.03);k.soft([e*2.45,.45,q*.42],[.04,.22,.06],w,.015)}
   k.soft([2.355,.66,0],[.05,.22,1.44],'#dfe5ee',.02);for(let i=0;i<9;i++)k.box([2.385,.575+i*.021,0],[.012,.006,.86],w);for(const q of [-1,1]){for(const z of [.52,.665])k.hoop([2.385,.66,q*z],.066,.012,w,[0,PI/2,0]);k.box([.0,.60,q*.818],[4.1,.026,.022],w);k.box([.0,.60,q*.826],[4.1,.008,.012],'#8a93a6');k.box([-.1,.255,q*.80],[2.0,.03,.03],w);for(const x of [-.24,-.86])k.soft([x+.10,.78,q*.822],[.15,.022,.03],w,.008);k.tube([[.62,.905,q*.70],[.22,1.225,q*.575],[-.68,1.225,q*.56],[-1.06,.905,q*.66]],.010,w,30);k.soft([.52,1.0,q*.86],[.10,.075,.12],w,.025)}
   k.box([2.34,.86,0],[.05,.02,.03],w)}}/>
  <Part m="rubber" share="carseams" make={k=>{for(const q of [-1,1]){for(const x of [.62,-.22,-1.02])k.box([x,.60,q*.8075],[.010,.56,.006],'#1a2232');for(const y of [.325])k.box([-.20,y,q*.8075],[1.64,.010,.006],'#1a2232')}for(const x of [.44])k.box([x,.906,0],[.010,.012,1.32],'#1a2232');k.box([-1.18,.904,0],[.010,.012,1.32],'#1a2232')}}/><Part m="enamel" share="carmark" make={k=>{for(const q of [-1,1]){k.soft([2.06,.55,q*.815],[.14,.045,.02],'#f08a1c',.006);k.soft([-2.10,.60,q*.812],[.14,.045,.02],'#d8231c',.006)}}}/><Part m="chrome" share="caraerial" make={k=>{k.cyl([-2.02,1.16,-.62],.004,.006,.54,'#eef2f8',[0,0,.16],8);k.ball([-2.063,1.427,-.62],.009,'#ffffff')}}/>
  <Part m="enamel" share="carred" make={k=>{for(const q of [-1,1])k.soft([-2.36,.66,q*.52],[.04,.14,.46],'#c81e1a',.015)}}/>
  <Part m="gloss" share="carplate" make={k=>{k.soft([-2.40,.60,0],[.02,.13,.28],'#f4efe2',.004);k.soft([2.46,.44,.0],[.02,.13,.28],'#f4efe2',.004)}}/>
  {AX.flatMap(x=>[-1,1].map(e=><group key={x+'/'+e} position={[x,R,e*TRACK]} rotation-y={e>0?0:PI}><group rotation-z={-e*roll/R}><Part m="rubber" share="tyre" make={k=>k.add(new T.LatheGeometry([[.19,-.085],[.27,-.10],[.295,-.085],[.30,-.05],[.30,.05],[.295,.085],[.27,.10],[.19,.085]].map(a=>new T.Vector2(a[0],a[1])),44),[0,0,0],'#23202b',[PI/2,0,0])}/><Part m="gloss" share="whitewall" make={k=>k.hoop([0,0,.098],.232,.013,'#f6f2e8')}/><Part m="chrome" share="hubcap" make={k=>{k.turn([[0,.055],[.05,.052],[.07,.030],[.15,.028],[.19,.010],[.20,-.02]],[0,0,.06],'#eef2f8',[PI/2,0,0],40);for(let i=0;i<14;i++)k.box([.125*cos(i*PI/7),.125*sin(i*PI/7),.092],[.05,.010,.008],'#b8c0ce',[0,0,i*PI/7])}}/></group></group>))}
  {[-.665,-.52,.52,.665].map(z=><mesh key={z} position={[2.392,.66,z]} rotation-y={PI/2}><circleGeometry args={[.058,24]}/><meshBasicMaterial color={(lit?[4,3.6,2.6]:[.80,.84,.90]) as any} toneMapped={false}/></mesh>)}
  {lit>0&&[-1,1].map(e=><Glow key={e} p={[2.46,.66,e*.59]} w={1.1} c="#ffe9b0" o={.8}/>)}
 </group>}
