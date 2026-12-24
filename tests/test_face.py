import subprocess
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1] / 'skills/claude-animation-skill'


class FaceTests(unittest.TestCase):
    def test_contour_and_shading_share_boundary(self):
        subprocess.run(['node', '--input-type=module', '-e', """
          import assert from 'node:assert/strict'
          import {faceRadius as r, faceDistance as d} from './src/face.mjs'
          assert.equal(r, .9)
          assert.equal(d(0,0), 0)
          for (const sx of [-1,1]) for (const sy of [-1,1]) {
            for (let j=0;j<=100;j++) {
              const y=j/100
              const x=1-r+Math.sqrt(r*r-Math.max(0,y-1+r)**2)
              assert.ok(Math.abs(d(sx*x,sy*y)-1)<1e-10)
            }
          }
          for (const [y,w] of [[.65,.80],[.75,.72],[.85,.596],[.90,.50769231]]) {
            const x=1-r+Math.sqrt(r*r-(y-1+r)**2)
            assert.ok(Math.abs(x-w)<Math.abs(Math.sqrt(1-y*y)-w))
          }
        """], cwd=ROOT/'assets/engine-v2', check=True)
