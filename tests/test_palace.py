"""Contract of the palace pack: things on the table stand on it, nobody walks through it, the clue stays shut until its time, and bad scenes are rejected."""
import json,os,re,subprocess,sys,tempfile,unittest
from pathlib import Path
R=Path(__file__).resolve().parents[1]/'skills/claude-animation-skill';sys.path.insert(0,str(R/'scripts'))
import engine
PACK=R/'assets/engine-v2/palace';FILM=R/'assets/examples/the-taster'
def js(code):return json.loads(subprocess.run(['node','--input-type=module','-e',f"import * as r from '{PACK}/rig.mjs';console.log(JSON.stringify({code}))"],capture_output=True,text=True,check=True).stdout)
def film():return json.loads((FILM/'scene.json').read_text())
def actor(**k):
    a=dict(id='a',role='taster',travel=[0,1],gait=10,k=1.0,keys=[dict(at=0,d=8)],seed=1,prop='none',hold=False,back=False,front=[0,0],open=[0,0],crop=False);a['from']=a['to']=[0,.166,-.5];a.update(k);return a
def scene(a,**k):
    s=dict(start=0,set='hall',light='night',actors=[x['id'] for x in a],staging=a,camera=[[0,1.8,4.5,0,1.2,-.3]]*2,move=[0,40],fov=[46,46],aperture=1,focus=[[0,1.2,-.5]]*2,caption=1610,state={});s.update(k)
    return dict(version=2,title='t',environment='palace',frames=60,cast=dict(a=dict(style='taster',coat='#12977f',accent='#fffaf0')),shots=[s])
class Rig(unittest.TestCase):
    def test_box_and_cup_stand_on_the_table(self):
        q=js('({BOX:r.BOX,CUP:r.CUP,TOP:r.TOP,T:r.TABLE})')
        for p,w in ((q['BOX'],.09),(q['CUP'],.055)):
            self.assertEqual(p[1],q['TOP']);self.assertLess(abs(p[0])+w,q['T']['x']);self.assertGreater(p[2]-w,q['T']['z0']);self.assertLess(p[2]+w,q['T']['z1'])
    def test_throne_is_clear_of_table_and_columns(self):
        q=js('({H:r.THRONE,T:r.TABLE,C:r.COLS})');self.assertLess(q['H'][2]-.10+.31,q['T']['z0']);self.assertLess(q['H'][0]+.57,q['C'][0]-.18)
    def test_door_closes_and_crown_lands(self):
        a,b=js('[r.doorAt({state:{door:[0,10]}},0),r.doorAt({state:{door:[0,10]}},10)]');self.assertGreater(a,1);self.assertAlmostEqual(b,0)
        p,q=js('[r.crownAt({state:{crown:[0,10]}},60).p,r.PERCH]')
        for x,y in zip(p,q):self.assertAlmostEqual(x,y)
    def test_shake_ends(self):
        s=json.dumps(dict(start=0,move=[0,1],camera=[[0,1,5,0,1,0]]*2,focus=[[0,1,0]]*2,fov=[46,46],aperture=1,state=dict(shake=[10,.05])));plain=s.replace('"shake": [10, 0.05]','')
        for f in (9,17,30):self.assertEqual(js(f'r.lens({s},{f}).eye'),js(f'r.lens({plain},{f}).eye'))
        self.assertNotEqual(js(f'r.lens({s},11).eye'),js(f'r.lens({plain},11).eye'))
class Scene(unittest.TestCase):
    def test_compiler_rejects_bad_data(self):
        keys=[[0,0,1,0,0],[9,.1,1,0,0]];engine.validate(scene([actor()],state=dict(box=[0,0,9,1],pick=dict(keys=keys,food=[[1,5,'bun']]),drop=keys)),60,[0])
        engine.validate(scene([actor()],set='cell',state=dict(bars=1,door=[1,9],dawn=[1,9])),60,[0])
        for c in (dict(set='pier'),dict(light='dusk'),dict(state=dict(zap=1)),dict(state=dict(box=[9,0,1,1])),dict(state=dict(door=[1,9])),dict(set='cell',state=dict(door=[1,9])),dict(set='cell',state=dict(box=1)),dict(state=dict(drop=keys[::-1])),dict(state=dict(pick=dict(keys=keys,food=[[1,5,'soup']]))),dict(state=dict(crown=[9,1])),dict(state=dict(gone=[1]*10)),dict(state=dict(grab=dict(keys=keys,take=1)))):
            with self.subTest(c),self.assertRaises(SystemExit):engine.validate(scene([actor()],**c),60,[0])
        for c in (dict(prop='map'),dict(role='pilot'),dict(keys=[])):
            with self.subTest(c),self.assertRaises(SystemExit):engine.validate(scene([actor(**c)]),60,[0])
    def test_probe_finds_the_table(self):
        import probe
        with tempfile.TemporaryDirectory() as d:
            job=Path(d);(job/'scene.json').write_text(json.dumps(scene([actor()])));self.assertEqual(probe.faults(job),[])
            (job/'scene.json').write_text(json.dumps(scene([actor(**{'from':[0,.166,.2],'to':[0,.166,.2]})],camera=[[.3,.5,.3,0,1.2,-3]]*2)));text=' '.join(f[0] for f in probe.faults(job))
            self.assertIn('Table cuts',text);self.assertIn('Camera inside the table',text)
class Film(unittest.TestCase):
    def test_example_film_compiles_and_rebuilds(self):
        import episode,hires,probe,shutil
        with tempfile.TemporaryDirectory() as d:
            here=Path.cwd();os.chdir(d)
            try:
                episode.init(60,'palace');shutil.copytree(FILM,'.',dirs_exist_ok=True);engine.compile_scene(1800);plan=engine.compile_scene(1800,True)
                self.assertEqual(len(plan['shots']),40);self.assertEqual(hires.length(Path('.')),1800);self.assertEqual(probe.faults(Path('.')),[])
                before=json.loads(Path('scene.json').read_text());subprocess.run([sys.executable,'tools/scene.py'],check=True);self.assertEqual(json.loads(Path('scene.json').read_text()),before)
            finally:os.chdir(here)
    def test_box_stays_shut_and_silver_unseen_until_told(self):
        for s in film()['shots']:
            q=s['state']
            if s['start']<882:self.assertNotIn('box',q)
            if s['start']<1105:self.assertFalse({'drop','pill'}&set(q),s['start'])
        self.assertEqual(next(s['state']['box'][0] for s in film()['shots'] if 'box' in s['state']),892)
    def test_lens_keeps_the_rolling_drop_in_view(self):
        s=next(s for s in film()['shots'] if s['start']==1189);d=json.dumps(s)
        for x in js(f"[...Array(75)].map((_,i)=>{{const s={d},f=1189+i,d=r.dropAt(s,f);return r.screen([d.x,.77,d.z],r.lens(s,f))[0]}})"):self.assertTrue(.3<x<.7,x)
    def test_captions_match_the_script(self):
        plain=lambda t:''.join(c for c in t.casefold() if c.isalnum());w=json.loads((FILM/'src/words.json').read_text())
        self.assertEqual(plain(' '.join(c[0] for c in w)),plain((FILM/'script.txt').read_text()));self.assertTrue(all(a[2]<=b[1] for a,b in zip(w,w[1:])));self.assertLess(w[-1][2],1800)
class Pack(unittest.TestCase):
    def test_pack_describes_itself(self):
        self.assertIn('palace',engine.PACKS);k=engine.pack_rules('palace');text=''.join((PACK/n).read_text() for n in ('Cast.tsx','rig.mjs'))
        for name in k['styles']+k['moods'][-3:]+[p for p in k['props'] if p!='none']:self.assertIn(name,text)
        code=''.join(p.read_text() for p in PACK.glob('*') if p.suffix in ('.tsx','.mjs'))
        for name in k['state']:self.assertRegex(code,r'\.'+name+r'\b',name)
        self.assertNotIn('pack.json',engine.protected(60,'palace'))
    def test_no_shape_name_is_used_for_two_shapes(self):
        names=re.findall(r'share="(\w+)"',''.join(p.read_text() for p in PACK.glob('*.tsx')));self.assertEqual(len(names),len(set(names)))
    def test_no_machine_paths(self):
        for p in [*PACK.glob('*'),*FILM.rglob('*')]:
            if p.is_file():self.assertNotIn('/home/',p.read_text(),p.name)
    def test_guide_links_exist(self):
        for doc in (R/'assets/engine-v2/MATERIALS.md',FILM/'NOTES.md',R/'ENGINE.md'):
            for link in re.findall(r'\]\((?!http)([^)#]+)\)',doc.read_text()):self.assertTrue((doc.parent/link).exists(),link)
if __name__=='__main__':unittest.main()
