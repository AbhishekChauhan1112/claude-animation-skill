"""Contract of the island pack: things touch what they should and clear what they pass, the ship stays hidden by day, the chart agrees with the sea, and bad scenes are rejected.
The geometry tests need three and esbuild. Set NODE_MODULES to a job's node_modules to run them, otherwise they are skipped."""
import json,os,re,subprocess,sys,tempfile,unittest
from pathlib import Path
R=Path(__file__).resolve().parents[1]/'skills/claude-animation-skill';sys.path.insert(0,str(R/'scripts'))
import engine
PACK=R/'assets/engine-v2/island';FILM=R/'assets/examples/the-island'
NM=Path(os.getenv('NODE_MODULES','')).resolve() if os.getenv('NODE_MODULES') else None
ESBUILD=next(iter([*NM.glob('@esbuild/*/bin/esbuild'),*NM.glob('esbuild/bin/esbuild')]),None) if NM else None
def js(code):return json.loads(subprocess.run(['node','--input-type=module','-e',f"import * as r from '{PACK}/rig.mjs';console.log(JSON.stringify({code}))"],capture_output=True,text=True,check=True).stdout)
def actor(**k):
    a=dict(id='a',role='pilot',travel=[0,1],gait=10,k=.95,keys=[dict(at=0,d=8)],seed=1,prop='none',hold=False,back=False,front=[0,0],open=[0,0],crop=False);a['from']=[0,1.15,0];a['to']=[0,1.15,0];a.update(k);return a
def scene(a,**k):
    s=dict(start=0,set='pier',light='day',actors=[x['id'] for x in a],staging=a,camera=[[0,2.4,5,0,2,0]]*2,move=[0,40],fov=[46,46],aperture=1,focus=[[0,2,0]]*2,caption=1610,state={});s.update(k)
    return dict(version=2,title='t',environment='island',frames=60,cast=dict(a=dict(style='pilot',coat='#8a4f2b',accent='#e0202c')),shots=[s])
class Rig(unittest.TestCase):
    def test_water_and_hull_share_one_outline(self):
        sea=(PACK/'Sea.tsx').read_text()
        for k in ('HULL.L','HULL.B','HULL.stern','HULL.sw','HULL.bow','HULL.bp'):self.assertIn(k,sea)
    def test_paths_pass_through_their_keys(self):
        for f,x in ((0,1),(10,4),(30,2)):self.assertAlmostEqual(js(f"r.path([[0,1],[10,4],[30,2]],{f})")[0],x)
    def test_aircraft_clears_the_island(self):
        near=js("r.room({state:{plane:[[0,6.7,11,10.6,-.8,.03,-.42]],ship:[[0,0,0,0]]}},0)");hit=js("r.room({state:{plane:[[0,1,9,0,0,0,0]],ship:[[0,0,0,0]]}},0)")
        self.assertGreater(near,.25);self.assertLess(hit,0)
    def test_eleven_islands_fit_the_chart(self):
        q=js("[...r.ISLES,r.EXTRA].map(i=>r.CHART(i[0],i[1]))");self.assertEqual(len(q),12)
        for x,y,_ in q:self.assertTrue(110<x<1290 and 110<y<1330,(x,y))
        gap=min(((a[0]-b[0])**2+(a[1]-b[1])**2)**.5 for i,a in enumerate(q) for b in q[:i]);self.assertGreater(gap,150)
class Scene(unittest.TestCase):
    def test_compiler_rejects_bad_data(self):
        engine.validate(scene([actor()]),60,[0]);fly=[[0,0,20,0,0,0,0],[60,0,20,9,0,0,0]]
        engine.validate(scene([actor()],state=dict(plane=fly,ride=['a'],mount=True)),60,[0])
        for c in (dict(set='bore'),dict(light='night'),dict(state=dict(zap=1)),dict(state=dict(plane=[[0,1,2]])),dict(state=dict(plane=fly[::-1])),dict(state=dict(ship=[])),dict(state=dict(ride=['a'])),dict(state=dict(plane=fly,ride=['nobody'])),dict(state=dict(shake=[5,0,5,1])),dict(state=dict(isles=[[0,0,0,1]])),dict(state=dict(lap={}))):
            with self.subTest(c),self.assertRaises(SystemExit):engine.validate(scene([actor()],**c),60,[0])
        for c in (dict(prop='gun'),dict(role='tec'),dict(keys=[])):
            with self.subTest(c),self.assertRaises(SystemExit):engine.validate(scene([actor(**c)]),60,[0])
    def test_probe_lists_every_fault_at_once(self):
        import probe
        with tempfile.TemporaryDirectory() as d:
            job=Path(d);(job/'scene.json').write_text(json.dumps(scene([actor()])));self.assertEqual(probe.faults(job),[])
            bad=scene([actor(**{'from':[.75,1.15,3.2],'to':[.75,1.15,3.2]})],camera=[[0,.05,5,0,2,0]]*2);(job/'scene.json').write_text(json.dumps(bad))
            text=' '.join(f[0] for f in probe.faults(job));self.assertIn('Head',text);self.assertIn('under water',text)
class Film(unittest.TestCase):
    def test_example_film_compiles(self):
        import episode,hires,probe,shutil
        with tempfile.TemporaryDirectory() as d:
            here=Path.cwd();os.chdir(d)
            try:
                episode.init(60,'island');shutil.copytree(FILM,'.',dirs_exist_ok=True);engine.compile_scene(1800);plan=engine.compile_scene(1800,True)
                self.assertEqual(len(plan['shots']),45);self.assertEqual(hires.length(Path('.')),1800);self.assertEqual(probe.faults(Path('.')),[])
                before=json.loads(Path('scene.json').read_text());subprocess.run([sys.executable,'tools/scene.py'],check=True);self.assertEqual(json.loads(Path('scene.json').read_text()),before)
            finally:os.chdir(here)
    def test_everyone_stands_on_something(self):
        pier,quay=js('[r.PIER.y,r.QUAY.y]');n=0
        for s in json.loads((FILM/'scene.json').read_text())['shots']:
            for a in s['staging']:
                x,y,z=a['from']
                if a['id'] in s['state'].get('ride',[]):continue
                n+=1
                if s['set'] in ('pier','harbour'):self.assertAlmostEqual(y,pier if s['set']=='pier' else quay);continue
                if 'plank' in s['state'] and y<1:self.assertAlmostEqual(y,s['state']['plank'][1]);self.assertLess(abs(x-js(f"r.side({z},{y})")-.46),.3);continue
                top,edge=js(f'[r.sheer({z}),r.half({z})]');self.assertLess(abs(y-top),.01,(s['start'],a['id']));self.assertLess(abs(x)+.1,edge,(s['start'],a['id']))
        self.assertGreater(n,12)
    def test_captions_match_the_script(self):
        plain=lambda t:''.join(c for c in t.casefold() if c.isalnum());w=json.loads((FILM/'src/words.json').read_text())
        self.assertEqual(plain(' '.join(c[0] for c in w)),plain((FILM/'script.txt').read_text()));self.assertTrue(all(a[2]<=b[1] for a,b in zip(w,w[1:])));self.assertLess(w[-1][2],1800)
    def test_nobody_else_wears_the_scarf_early(self):
        for s in json.loads((FILM/'scene.json').read_text())['shots']:
            if s['start']<1705:self.assertIn(s['state'].get('scarf','pilot'),('pilot',))
class Pack(unittest.TestCase):
    def test_pack_describes_itself(self):
        self.assertIn('island',engine.PACKS);k=engine.pack_rules('island');text=''.join((PACK/n).read_text() for n in ('Cast.tsx','rig.mjs'))
        for name in k['styles']+[p for p in k['props'] if p!='none']:self.assertIn(name,text)
        episode=(PACK/'Episode.tsx').read_text()+(PACK/'rig.mjs').read_text()
        for name in k['state']:self.assertRegex(episode,r'\.'+name+r'\b',name)
        self.assertNotIn('pack.json',engine.protected(60,'island'))
    def test_no_shape_name_is_used_for_two_shapes(self):
        names=re.findall(r'share="(\w+)"',''.join(p.read_text() for p in PACK.glob('*.tsx')));self.assertEqual(len(names),len(set(names)))
    def test_no_machine_paths(self):
        for p in [*PACK.glob('*'),*FILM.rglob('*')]:
            if p.is_file():self.assertNotIn('/home/',p.read_text(),p.name)
    def test_guide_links_exist(self):
        for doc in (R/'assets/engine-v2/MATERIALS.md',FILM/'README.md',R/'ENGINE.md',R.parents[1]/'README.md'):
            for link in re.findall(r'\]\((?!http)([^)#]+)\)',doc.read_text()):self.assertTrue((doc.parent/link).exists(),link)
CODE='''import * as T from 'three';import {fronds,mound,works} from 'PACK/Island.tsx';import {tools} from 'PACK/matter.tsx';import {FLOATS} from 'PACK/Plane.tsx';import * as r from 'PACK/rig.mjs'
const out:any={}
{const [x,z,h,l,t]=r.PALMS[0],g=fronds(1),p=g.attributes.position,q=[r.SNAG[0],r.SNAG[1]+.03,r.SNAG[2]],c=Math.cos(t),s=Math.sin(t),L=[q[0]*c+q[2]*s,q[1],-q[0]*s+q[2]*c];let d=9;for(let i=0;i<p.count;i++)d=Math.min(d,Math.hypot(p.getX(i)-L[0],p.getY(i)-L[1],p.getZ(i)-L[2]));out.scarf=d}
{const k=tools();works(k);const p=k.done().attributes.position;let n=0,bad=0;for(let i=0;i<p.count;i++){const X=Math.abs(p.getX(i)),Y=p.getY(i),Z=p.getZ(i);if(Y<r.sheer(Z)+.3)continue;n++;let best=0;for(let j=1;j<120;j++){const m=mound(Z,Math.PI*j/120),q=mound(Z,Math.PI*(1-j/120));if(Math.abs(m[0])>=X&&Math.abs(q[0])>=X)best=Math.max(best,Math.min(m[1],q[1]))}if(Y>best)bad++}out.count=n;out.steel=bad/n}
{const mid=r.FLOAT+.30;out.keel=mid-Math.max(...FLOATS.map(f=>f[2]-f[3]));out.top=mid+.28}
console.log(JSON.stringify(out))'''
@unittest.skipUnless(ESBUILD,'set NODE_MODULES to check the drawn geometry')
class Geometry(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        with tempfile.TemporaryDirectory(dir=NM.parent) as d:
            d=Path(d);src=d/'pack';src.mkdir()
            for f in PACK.glob('*'):(src/f.name).write_bytes(f.read_bytes())
            (src/'paint.ts').write_bytes((R/'assets/engine-v2/src/paint.ts').read_bytes());(d/'a.tsx').write_text(CODE.replace('PACK',str(src)))
            subprocess.run([str(ESBUILD),str(d/'a.tsx'),'--bundle','--platform=node','--format=cjs','--jsx=automatic','--log-level=error','--outfile='+str(d/'a.cjs')],check=True)
            cls.o=json.loads(subprocess.run(['node',str(d/'a.cjs')],capture_output=True,text=True,check=True).stdout)
    def test_scarf_hangs_on_a_frond(self):self.assertLess(self.o['scarf'],.05)
    def test_no_steel_shows_by_day(self):self.assertGreater(self.o['count'],1000);self.assertLess(self.o['steel'],.01)
    def test_floats_ride_at_the_waterline(self):self.assertLess(1.32+self.o['keel'],-.15);self.assertGreater(1.32+self.o['top'],.08)
if __name__=='__main__':unittest.main()
