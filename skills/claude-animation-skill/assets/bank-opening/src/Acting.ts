export function ease(a:number,b:number,f:number){const t=Math.max(0,Math.min(1,(f-a)/(b-a)));return t*t*(3-2*t)}
export function pose(f:number,who:string,act:string){
 const q=(a:number,b:number)=>ease(a,b,f),t=f*Math.PI/14,glance=q(12,21)-q(32,43),down=q(58,76)-q(116,128)
 return {lean:.019*Math.sin(t)+.021, bob:6*Math.cos(2*t), tilt:-.15*glance+.14*down+.03*Math.cos(t),turn:-43*glance+25*down+9,look:-26*(q(7,11)-q(29,33))+19*down,lift:20*glance-4*down,squint:q(41,43)-q(43,46)+q(109,111)-q(111,114)}
}
