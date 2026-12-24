"""Contract of the railway pack: wheels on the rails, wheels that roll without slipping, planted feet, a camera and cast clear of the train, and rejection of bad scenes."""
import json,os,re,subprocess,sys,tempfile,unittest
from pathlib import Path
R=Path(__file__).resolve().parents[1]/'skills/claude-animation-skill';sys.path.insert(0,str(R/'scripts'))
import engine
PACK=R/'assets/engine-v2/railway'
def actor(**k):
    a=dict(id='a',role='tec',travel=[0,40],gait=10,k=1.0,keys=[dict(at=0,d=8)],seed=1,prop='none',hold=False,back=False,front=[0,0],open=[0,0],crop=False);a['from']=[1.5,0,-1];a['to']=[1.5,0,-1];a.update(k);return a
def scene(a,**k):
    s=dict(start=0,set='bore',light='dark',actors=[x['id'] for x in a],staging=a,camera=[[1.5,1.3,3.2,1.5,1,-2]]*2,move=[0,40],fov=[46,46],aperture=2,focus=[[0,1,0]]*2,caption=1450,state={});s.update(k)
    return dict(version=2,title='t',environment='railway',frames=60,cast=dict(a=dict(style='tec',coat='#74358f',accent='#ffc24a')),shots=[s])
def run(cmd,doc):
    with tempfile.NamedTemporaryFile('w',suffix='.json') as f:
        json.dump(doc,f);f.flush();return subprocess.run([c.replace('FILE',f.name) for c in cmd],capture_output=True,text=True)
def probe(doc):return run(['node',str(PACK/'probes.mjs'),'FILE'],doc)
def js(code,doc):return json.loads(run(['node','--input-type=module','-e',f"import * as r from '{PACK}/rig.mjs';import {{readFileSync}} from 'node:fs';const s=JSON.parse(readFileSync('FILE','utf8')).shots[0];console.log(JSON.stringify({code}))"],doc).stdout)
class Railway(unittest.TestCase):
    def test_track_and_wheels_share_one_gauge(self):
        eng,mat,tun=((PACK/n).read_text() for n in ('Engine.tsx','matter.tsx','Tunnel.tsx'))
        self.assertIn('x=RAIL,',eng);self.assertIn('gauge=RAIL,',mat);self.assertIn('GAUGE=RAIL',tun)
        for call in re.findall(r'<Axle [^>]*>',eng):self.assertNotRegex(call,r'\bx=\{')
        for call in re.findall(r'<Rails [^>]*>',tun+(PACK/'Mouth.tsx').read_text()):self.assertNotIn('gauge',call)
    def test_wheels_stand_on_the_rail_head(self):
        # train origin .20 above the ground, rail foot at .05, head .153 above the foot
        eng=(PACK/'Engine.tsx').read_text();self.assertIn('position={[0,.20,z]}',eng)
        for n in ('Tunnel.tsx','Mouth.tsx'):self.assertRegex((PACK/n).read_text(),r'y=\{\.05\}')
        self.assertLess(abs(.20-(.05+.1532)),.006)
    def test_train_clears_every_tunnel(self):
        g=js("[r.gap(r.MOUTH),r.gap(r.BORE),r.gap([1.28,1.45])]",scene([]))
        self.assertGreater(g[0],.25);self.assertGreater(g[1],.05);self.assertLess(g[2],0) # the first mouth was too small
        for n in ('Mouth.tsx','Vale.tsx'):self.assertNotRegex((PACK/n).read_text(),r'arc\(0,1\.')
    def test_the_gold_is_under_armour(self):
        eng=(PACK/'Engine.tsx').read_text();n=int(re.search(r'COACHES=(\d+)',eng).group(1));self.assertGreaterEqual(n,12)
        coach=eng[eng.index('export function Coach('):eng.index('// Engine and 13 coaches')];self.assertNotIn('Bars',coach);self.assertIn('<Bars',(PACK/'Car.tsx').read_text())
        rig=(PACK/'rig.mjs').read_text();self.assertAlmostEqual(float(re.search(r'TRAIN=([\d.]+)',rig).group(1)),4.55+3.95*n,1)
    def test_train_speed_is_steady(self):
        z=js("Array.from({length:60},(_,f)=>r.trainAt(s,f))",scene([],state=dict(train=[0,-9,59,1])));d=[b-a for a,b in zip(z,z[1:])];self.assertLess(max(d)-min(d),1e-9)
    def test_feet_never_slide(self):
        q=probe(scene([actor(**{'from':[1.5,0,-2],'to':[1.4,0,-.8]})]));self.assertEqual(q.returncode,0,q.stderr);self.assertLess(max(r['slip'] for r in json.loads(q.stdout)),1e-8)
    def test_water_only_runs_forward(self):
        q=[v for v in js("Array.from({length:60},(_,f)=>r.flow(s,f))",scene([],set='fork',state=dict(wet=[5,50,.7,1]))) if v]
        self.assertEqual(len(q),55);self.assertTrue(all(b[1]>=a[1] for a,b in zip(q,q[1:])));self.assertAlmostEqual(q[-1][1],1)
    def test_probe_keeps_people_and_camera_off_the_line(self):
        t=dict(train=[0,-4,59,2]);self.assertIn('runs over',probe(scene([actor(crop=True,**{'from':[.4,0,-1],'to':[.4,0,-1]})],state=t)).stderr)
        self.assertIn('Camera inside',probe(scene([],camera=[[.2,1.3,-1,0,1,-5]]*2,state=t)).stderr);self.assertIn('too fast',probe(scene([],state=dict(train=[0,-60,59,2]))).stderr)
    def test_compiler_rejects_bad_data(self):
        engine.validate(scene([actor()]),60,[0])
        for c in (dict(set='parlour'),dict(light='day'),dict(state=dict(zap=1)),dict(state=dict(train=[5,0,5,1])),dict(state=dict(soot=3)),dict(state=dict(ribbon=4)),dict(state=dict(wet=[0,1,.7,1])),dict(set='fork',state=dict(wet=[5,1,.7,1])),dict(set='fork',state=dict(cloth=dict(zap=1))),dict(move=[0,99])):
            with self.subTest(c),self.assertRaises(SystemExit):engine.validate(scene([actor()],**c),60,[0])
        for c in (dict(prop='gun'),dict(keys=[]),dict(keys=[dict(at=0,d=8,mood='x')]),dict(role='guard')):
            with self.subTest(c),self.assertRaises(SystemExit):engine.validate(scene([actor(**c)]),60,[0])
class Tools(unittest.TestCase):
    def test_example_film_compiles(self):
        import episode,shutil
        with tempfile.TemporaryDirectory() as d:
            here=Path.cwd();os.chdir(d)
            try:
                n=engine.json.loads((R/'assets/examples/never-came-out/scene.json').read_text())['frames'];episode.init(n/30,'railway')
                shutil.copytree(R/'assets/examples/never-came-out','.',dirs_exist_ok=True)
                engine.compile_scene(n);plan=engine.compile_scene(n,True)
                self.assertEqual(engine.verify_core(n).keys()&{'pack.json','probes.mjs'},set())
                import hires;self.assertEqual(hires.length(Path('.')),1580);self.assertEqual(len(plan['shots']),45)
            finally:os.chdir(here)
    def test_pack_describes_itself(self):
        self.assertIn('railway',engine.PACKS);k=engine.pack_rules('railway')
        text=(PACK/'Cast.tsx').read_text()+(PACK/'rig.mjs').read_text()
        for name in k['styles']+[p for p in k['props'] if p!='none']:self.assertIn(name,text)
        self.assertNotIn('pack.json',engine.protected(60,'railway'))
    def test_retime_keeps_order_and_length(self):
        import numpy as np,retime
        old,out,tempo=retime.knots([(2.,.4),(5.,3.),(9.,.3)],14.,12.,11.)
        self.assertAlmostEqual(out[-1],11.);self.assertGreater(tempo,1);self.assertTrue((np.diff(out)>0).all())
        s=retime.smooth(old,out);self.assertEqual(len(s),330);self.assertEqual(s[0],0);self.assertTrue((np.diff(s)>=0).all());self.assertLess(s[-1],14*30)
        w=retime.move_words([['a',0,10],['b',10,60],['c',250,260]],old,out);self.assertTrue(all(a[2]<=b[1] for a,b in zip(w,w[1:])))
        with self.assertRaises(SystemExit):retime.knots([(2.,.4)],14.,12.,1.)
    def test_guide_links_exist(self):
        for doc in (R/'assets/engine-v2/MATERIALS.md',R/'assets/examples/never-came-out/README.md',R/'ENGINE.md'):
            for link in re.findall(r'\]\((?!http)([^)#]+)\)',doc.read_text()):self.assertTrue((doc.parent/link).exists(),link)
if __name__=='__main__':unittest.main()
