const ease=(f:number,a:number,b:number)=>{let t=Math.max(0,Math.min(1,(f-a)/(b-a)));return t*t*(3-2*t)};
export function pose(f:number,who:string,act:string){
 const q=(a:number,b:number)=>ease(f,a,b);
 const pulse=(a:number,b:number,c:number)=>q(a,b)-q(b,c);
 const worker=who==='worker',boss=who==='boss';
 let lean=.009*Math.sin(f*.099),bob=2*Math.sin(f*.145),tilt=0,turn=0,lift=0,squint=0,look=0;
 if(worker){
  if(act==='walk'){lean=.093+.022*Math.sin((f-99)*Math.PI/13);bob=-Math.abs(Math.sin((f-99)*Math.PI/13))*16;tilt=-.11+.18*q(111,126)-.22*q(133,140);turn=28-55*q(110,116)+48*q(132,137);look=8;squint=.8*pulse(106,119,132)}
  else if(f<99){lean=.09-.13*q(60,72);tilt=.07-.19*q(64,74);turn=32;lift=12*pulse(58,66,83)}
  else if(f<557){const dip=pulse(389,400,414),pull=q(400,424)-q(443,461);lean=.185*dip+.22*pull;bob=37*dip-19*pull;tilt=-.17*pull+.12*dip;turn=25;look=15}
  else {turn=28-59*q(575,581)+26*q(590,600);lean=-.072*q(579,591);tilt=-.1+.25*q(584,596);lift=18*q(581,588);bob=13*pulse(579,584,592)-12*pulse(584,592,605);squint=.6*q(586,593)}
 }else if(boss){
  if(f<500){let t=(f-462)*Math.PI/8;lean=-.18+.08*Math.sin(t);bob=-Math.abs(Math.sin(t))*34+27*q(495,499);tilt=.08*Math.cos(t);turn=-16;lift=18;look=8}
  else {const attack=pulse(502,509,518)+pulse(514,521,531),ask=q(531,542);lean=-.14*attack+.11*ask;bob=17*pulse(500,504,511)-25*attack+14*ask;tilt=.12*attack-.17*ask;turn=-20+46*q(528,535)-39*q(545,550);lift=-8*attack+18*ask;look=11-18*ask;squint=.87*attack}
 }else if(f<99||f>=383){
  lean=-.07+.16*q(11,28)-.14*q(34,46)+.08*q(386,406);tilt=-.14+.22*q(25,41)-.23*q(70,80);turn=30-47*q(12,17)+51*q(28,32);look=14-15*q(26,37);squint=pulse(3,20,36);lift=18*q(32,41)-15*q(53,84);bob=16*pulse(19,26,35)
  if(f>=383){const order=pulse(386,394,407);turn=31;lean=.087+.14*order;tilt=-.09+.21*order;lift=-12*order;look=13;bob=22*order;squint=order}
 }else if(act==='sift'||act==='magnet'){
  const sift=act==='sift',v=sift?Math.sin(f*.55):Math.sin((f-302)*.09);
  lean=sift?.11+.036*v:.08-.15*q(308,338);tilt=sift?.13+.045*v:.1-.23*q(307,340);turn=sift?20-11*v:32-64*q(299,337);look=17;squint=sift?.4+.45*v:.9*pulse(295,317,343);bob=sift?7*v:19*pulse(301,325,347)
 }else{
  const start=f<284?250:353,t=f-start;
  const recoil=pulse(start+3,start+9,start+19),settle=q(start+12,start+24);
  lean=-.14*recoil+.055*settle;bob=24-56*recoil-10*settle;tilt=(start===250?1:-1)*(.16*recoil-.12*settle);
  turn=9-36*q(start+8,start+11)+53*q(start+19,start+23);look=18-23*recoil;lift=21*recoil-6*settle;squint=start===353?.84*settle:0
 }
 return {lean,bob,tilt,turn,look,lift,squint}
}
