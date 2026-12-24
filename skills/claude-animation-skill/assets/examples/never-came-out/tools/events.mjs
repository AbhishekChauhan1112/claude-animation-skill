// Foot plants for the sound script, from the same motion code as the picture
import {readFileSync} from 'node:fs'
import {plants} from '../src/rig.mjs'
const d=JSON.parse(readFileSync('scene.json','utf8')),ends=[...d.shots.slice(1).map(s=>s.start),d.frames],out=[]
d.shots.forEach((s,i)=>s.staging.forEach(a=>plants(a).forEach(p=>{if(p.f>=s.start&&p.f<ends[i])out.push([p.f,a.role,s.set])})))
console.log(JSON.stringify(out.sort((a,b)=>a[0]-b[0])))
