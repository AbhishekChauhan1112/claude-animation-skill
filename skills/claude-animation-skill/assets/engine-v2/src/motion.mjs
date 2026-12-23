// World coordinates, +Y up. All channels are functions of absolute frame.
const {sin,cos,PI,hypot}=Math
export const mix=(a,b,k)=>a+(b-a)*k
export function ease(f,a,b){const t=Math.min(1,Math.max(0,(f-a)/(b-a)));return t*t*(3-2*t)}
export function lens(s,f){
 const u=ease(f,...s.move),p=s.camera[0].map((v,i)=>mix(v,s.camera[1][i],u))
 const [x,y,z,tx,ty,tz]=p
 const target=s.focus==='bit'?[.4,.18,.6]:s.focus==='reveal'?[.36,1.77,mix(.2,-3.8,ease(f,s.move[1]-4,s.move[1]+14))]:[tx,1.76,.23]
 const d=[tx-x,ty-y,tz-z],range=hypot(...d)
 const focus=d.reduce((a,v,i)=>a+v*(target[i]-p[i])/range,0)
 const aperture={portrait:5.3,wide:3.1,insert:4.7}[s.lens]
 return {eye:p.slice(0,3),aim:p.slice(3),focus,aperture,fov:s.lens==='wide'?50:46}
}
export function tool(s,f){
 const lead=s.action==='leak'?s.start:0
 const t=f-lead,k=s.action==='smile'?1:ease(t,0,s.action==='leak'?38:140)
 const angle=2*PI*(s.action==='leak'?2:5)*k
 const tip=.008-.14*k
 const center=[.4,1.045+tip,.67]
 const point=(u)=>[center[0]+u*cos(angle),center[1],center[2]-u*sin(angle)]
 return {tip,angle,center,point,depth:k,water:s.action==='smile'?1:s.action==='leak'?ease(t,37,49):0}
}
export function stride(frame,side,speed,period=14){
 const phase=((frame+(side>0?period:0))%(2*period)+2*period)%(2*period)
 const start=frame-phase,u=ease(phase,period,2*period)
 return {x:(start+period/2+2*period*u)*speed,y:.115*sin(PI*u),stance:phase<=period,start}
}
export function pose(s,f,i=0){
 const t=f-s.start,work=['leak','drill'].includes(s.action)
 const reaction=ease(t,6+9*i,21+9*i),grin=s.expression==='smile'?ease(t,5,21):0
 const stroke=work?sin(tool(s,f).angle):0
 const blinkAt=s.action==='smile'?5:s.action==='hide'?34:24+i*14
 const blink=Math.max(0,1-Math.abs(t-blinkAt)/3)
 const surprised=s.expression==='surprise'||(s.expression==='doubt'&&i===0&&reaction>.5)
 const look=work?.044:s.action==='react'?(i?-1:1)*(.02+.046*reaction):s.action==='hide'?.066:.057-.06*grin
 const nod=.013*sin(f*.15)+stroke*.031+(s.action==='react'?.042*sin(reaction*PI):.06*grin)
 const lean=work?.071+stroke*.06:s.action==='react'?(i?-.16:.14)*reaction:s.action==='hide'?.14*reaction:-.085*grin
 const walk=s.action==='walk'||s.action==='run',speed=s.action==='run'?.028:.014
 const step=walk?(s.action==='run'?8:14):14
 const hips=[0,walk?.95+.045*Math.abs(sin(t*PI/step)):1.00,0]
 const head=[lean,hips[1]+.83+nod,.105]
 const shoulder=side=>[lean*.5+side*.39,hips[1]+.17,.11]
 const wrist=side=>{
  if(work||s.action==='smile')return tool(s,f).point(.30*side)
  if(s.action==='react'&&i&&side<0)return [-.22,1.03+.36*reaction,.45]
  if(s.action==='hide')return [side*.55,1.17+.065*sin(t*.14),.48]
  if(s.action==='lift')return [side*.36,.81+reaction*.62,.45]
  return [side*.6+(walk?side*.18*cos(t*PI/step):0),.65+.024*sin(f*.13+i),.18]
 }
 return {head,hips,shoulder,wrist,lean,stroke,look,blink,grin,surprised,reaction,walk,speed,step,
  tilt:-lean*.94+.038*sin(.071*f),down:work?.023:.012-.025*grin}
}
// One transform maps both the painted center and curvature apex.
export function shellFrame(p,head){
 const center=head?p.head:p.hips
 return {center,rotation:head?p.tilt:-p.lean*.5,rx:head?.604:.505,ry:head?.608:.55,depth:head?.215:.13}
}
export function inspect(spec,f){
 const s=spec.shots.filter(s=>s.start<=f).at(-1),p=pose(s,f),c=lens(s,f),bit=tool(s,f)
 const grip=['drill','leak','smile'].includes(s.action)
 const gaps=[-1,1].map(d=>grip?hypot(...p.wrist(d).map((x,i)=>x-bit.point(d*.30)[i])):null)
 const shell=shellFrame(p,true)
 return {frame:f,shot:s.start,focus:c.focus,aperture:c.aperture,tip:grip?bit.tip:null,
  headGap:hypot(...shell.center.map((x,i)=>x-p.head[i])),left:gaps[0],right:gaps[1]}
}
