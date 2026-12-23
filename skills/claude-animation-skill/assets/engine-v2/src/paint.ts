import * as T from 'three'
export const ink='#211526'
export function art(w,h,seed=81){
 const el=document.createElement('canvas');el.width=w;el.height=h
 const g=el.getContext('2d')!;g.lineCap='round';g.lineJoin='round'
 const tex=new T.CanvasTexture(el);tex.colorSpace=T.SRGBColorSpace;tex.anisotropy=2
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 function grad(x,y,X,Y,...cs){const v=g.createLinearGradient(x,y,X,Y);cs.forEach((c,i)=>v.addColorStop(i/(cs.length-1),c));return v}
 function fill(p,c,k,l){if(c){g.fillStyle=c;g.fill(p)}if(k){g.lineWidth=k;g.strokeStyle=l;g.stroke(p)}}
 function path(d,c=null,k=6,l=ink){fill(new Path2D(d),c,k,l)}
 function oval(x,y,a,b,c,k=0,l=ink){const p=new Path2D();p.ellipse(x,y,a,b,0,0,2*Math.PI);fill(p,c,k,l)}
 function box(x,y,a,b,c,k=0,l=ink){g.fillStyle=c;g.fillRect(x,y,a,b);if(k){g.strokeStyle=l;g.lineWidth=k;g.strokeRect(x,y,a,b)}}
 function glow(x,y,r,c){const v=g.createRadialGradient(x,y,0,x,y,r);v.addColorStop(0,c);v.addColorStop(1,c.slice(0,7)+'00');box(x-r,y-r,r*2,r*2,v)}
 return {g,tex,rnd,grad,path,oval,box,glow}
}
