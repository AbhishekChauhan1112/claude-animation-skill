// Half cycle = 14 frames. Two extra frames of shared support at transfer.
export const pathAt=f=>[-.18+.0028*f,-.65+.014*f]
export function shoe(f,s){
 const start=f-((f+(s===1?14:0))%28)
 const u=Math.max(0,(f-start-16)/12)
 const t=u*u*(3-2*u)
 const [x,z]=pathAt(start+8+28*t)
 const h=Math.sin(Math.PI*u)**2
 return {x:x+.119*s+.023*s*h,z,y:.105*h,pitch:.32*Math.sin(2*Math.PI*u)*h,planted:u===0,start}
}
