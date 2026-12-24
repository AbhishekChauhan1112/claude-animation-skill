import json
from pathlib import Path
import subprocess
import unittest

ROOT = Path(__file__).resolve().parents[1] / 'skills/claude-animation-skill/assets/engine-v2'


class FramingTests(unittest.TestCase):
    def test_quay_and_closeup(self):
        rows = json.loads(subprocess.check_output(
            ['node', 'probes.mjs', 'ferryman.json'], cwd=ROOT))
        self.assertEqual(len(rows), 470)
        self.assertLess(rows[225]['coatWidth'], .20)
        self.assertLess(rows[225]['headWidth'], .2624)
        self.assertEqual(rows[449]['reviewFraming'], 1)
        for row in rows:
            self.assertEqual(row['pullback'], rows[row['shot']]['pullback'])

    def test_projection_and_scaled_stance(self):
        subprocess.run(['node', '--input-type=module', '-e', """
import {pose, leg, stride, actorScale, pullback, lens} from './src/motion.mjs'
import assert from 'node:assert/strict'
const shot={set:'quay',start:0,action:'walk',lens:'portrait',move:[0,59],
 camera:[[-1,1.4,3,0,1.4,0],[1,1.4,3,0,1.4,0]]}
assert.equal(pullback({...shot,lens:'insert'}),0)
for(const action of ['walk','run']) for(const i of [0,1]){
 const scale=actorScale(shot,i), planted=new Map()
 for(let f=0;f<60;f++){
  const c=lens(shot,f)
  assert(Math.hypot(...c.eye.map((v,j)=>v-c.aim[j]))>=4.85-1e-9)
  const p=pose({...shot,action},f,i)
  for(const side of [-1,1]){
   const k=stride(f,side,p.speed,p.step)
   if(!k.stance)continue
   const key=side+'/'+k.start
   const foot=leg(p,f,side,scale).foot
   const x=f*p.speed+scale*foot[0]
   assert.equal(foot[1],.052)
   if(planted.has(key))assert(Math.abs(planted.get(key)-x)<1e-9)
   planted.set(key,x)
  }
 }
}
"""], cwd=ROOT, check=True)
