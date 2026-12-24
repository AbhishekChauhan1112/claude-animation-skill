// Distance from the start of the valley line to the tunnel mouth, from the same numbers as Vale.tsx
import {ease} from '../src/rig.mjs'
const PORT=-17,Z1=78,bend=z=>6.4*ease((z-PORT-3)/16)*Math.sin(2*Math.PI*(z-PORT-3)/41);let d=0,p=null
for(let z=Z1;z>=PORT-48;z-=.25){const x=z>PORT?bend(z):0;if(p!==null)d+=Math.hypot(x-p,.25);p=x;if(z<=PORT){console.log(d.toFixed(3));break}}
