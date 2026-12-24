import json
import os
import sys
import unittest
import tempfile
from pathlib import Path
from copy import deepcopy

M=Path(__file__).resolve().parents[1]/'skills/claude-animation-skill'
sys.path.insert(0,str(M/'scripts'))
import engine,episode,gates


class EngineTests(unittest.TestCase):
    def setUp(self):
        temp=tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.addCleanup(os.chdir,Path.cwd())
        os.chdir(temp.name)
        episode.init(60)
        self.doc=json.loads((engine.ROOT/'ferryman.json').read_text())
        self.cuts=[s['start'] for s in self.doc['shots']]+[470]
        gates.write('scene.json',self.doc)
        gates.write('cuts.json',self.cuts)

    def test_real_fixture(self):
        engine.compile_scene(1800)
        self.assertEqual(engine.compile_scene(1800,True),self.doc)
        data=list(gates.rows('physics.csv'))
        self.assertEqual([int(r['frame']) for r in data],list(range(470)))
        self.assertLess(max(float(r['axialError'] or 0) for r in data),1e-12)
        self.assertLess(float(data[384]['tip']),float(data[347]['tip']))
        self.assertEqual(float(data[384]['aperture']),float(data[108]['aperture']))
        self.assertNotEqual(float(data[105]['focus']),float(data[168]['focus']))

    def test_district(self):
        Path("district").mkdir()
        os.chdir("district")
        episode.init(60, "district")
        plan = json.loads((engine.ROOT / "district.json").read_text())
        gates.write("scene.json", plan)
        gates.write("cuts.json", [shot["start"] for shot in plan["shots"]])
        engine.compile_scene(1800)
        self.assertEqual(engine.compile_scene(1800, True), plan)
        self.assertEqual(len(list(gates.rows("physics.csv"))), plan["frames"])

    def test_changed_code(self):
        engine.compile_scene(1800)
        for key in ('Actor.tsx','face.mjs','Lens.tsx','motion.mjs','index.tsx'):
            path=Path('src')/key
            saved=path.read_bytes()
            path.write_bytes(saved+b'// changed')
            with self.assertRaises(SystemExit):engine.compile_scene(1800)
            path.write_bytes(saved)
        Path('src/bypass.ts').touch()
        with self.assertRaises(SystemExit):engine.compile_scene(1800)

    def test_changed_plan_and_probes(self):
        for name in gates.LOCK:
            if not Path(name).exists():Path(name).write_text("fixture")
        engine.compile_scene(1800)
        old=gates.identity(gates.inputs(),[])
        self.doc['shots'][0]['caption']=1600
        gates.write('scene.json',self.doc)
        with self.assertRaises(SystemExit):engine.compile_scene(1800,True)
        engine.compile_scene(1800)
        self.assertNotEqual(old['design'],gates.identity(gates.inputs(),[])['design'])
        Path('physics.csv').write_text('')
        with self.assertRaises(SystemExit):engine.compile_scene(1800,True)

    def test_invalid_data(self):
        for k,v in [('start',2),('light','random'),('actors',['unknown']),('lens','cycle'),
                    ('move',[0,102]),('caption',1900),('action','swim'),('camera',[[1]*6]*2),
                    ('focus','reveal'),('source','injected')]:
            d=deepcopy(self.doc)
            d['shots'][0][k]=v
            with self.subTest(k=k),self.assertRaises(SystemExit):engine.validate(d,1800,self.cuts)

    def test_contact(self):
        d=deepcopy(self.doc)
        d['shots'][2]['action']='walk'
        gates.write('scene.json',d)
        engine.compile_scene(1800)
        slips=[float(r['slip']) for r in gates.rows('physics.csv') if r['slip']]
        self.assertEqual(len(slips),70)
        self.assertLess(max(slips),1e-12)

    def test_approved_prefix(self):
        p=Path('passes/test')
        p.mkdir(parents=True)
        gates.write(p/'scene.json',self.doc)
        sample={'sample':470,'folder':str(p)}
        engine.verify_opening(self.doc,sample)
        self.doc['cast']['captain']['coat']='#aabbcc'
        with self.assertRaises(SystemExit):engine.verify_opening(self.doc,sample)
