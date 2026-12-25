"""Physical checks of the skyline pack."""
import json,os,re,shutil,subprocess,sys,tempfile,unittest
from pathlib import Path
R=Path(__file__).resolve().parents[1]/'skills/claude-animation-skill';sys.path.insert(0,str(R/'scripts'))
import engine
PACK=R/'assets/engine-v2/skyline';LOOK=R/'assets/examples/the-spire'
def scene(set='air',light='day',**state):
    return dict(version=2,title='t',environment='skyline',frames=60,cast=dict(a=dict(style='will',coat='#b9682e',accent='#ffffff')),shots=[dict(start=0,set=set,light=light,actors=[],staging=[],camera=[[0,60,60,0,40,0]]*2,move=[0,40],fov=[46,46],aperture=1,focus=[[0,40,0]]*2,caption=1610,state=state)])
def js(code):
    return json.loads(subprocess.check_output(['node','--input-type=module','-e',f"import * as R from '{PACK.as_uri()}/rig.mjs';console.log(JSON.stringify({code}))"],text=True))
class Skyline(unittest.TestCase):
    def test_needle_clears_the_opening_all_the_way_up(self):
        q=js('({C:R.COLLAR,w:Array.from({length:101},(_,i)=>R.needle(i/100))})')
        self.assertGreater(q['C']-max(q['w']),.3);self.assertEqual(q['w'],sorted(q['w'],reverse=True))
    def test_needle_stays_held_inside_the_crown(self):
        q=js('R.NEEDLE');self.assertGreater(q['L']-q['out'],10)
    def test_heights_match_the_story(self):
        q=js('({G:R.GROUND,L:R.LID,F:R.FLOOR2,P:R.PEAK.pole,N:R.NEEDLE})');foot=925/(q['L']-q['G'])
        self.assertAlmostEqual((q['F']+q['P']-q['G'])*foot,927,delta=1);self.assertAlmostEqual((q['L']+q['N']['out']-q['G'])*foot,1046,delta=4);self.assertAlmostEqual(q['N']['L']*foot,185,delta=4)
    def test_people_have_room_on_the_ledge(self):
        q=js('({L:R.LEDGE,A:R.ARCH})');self.assertGreater(q['L']-.5-q['A'][0][0]/2,1.5)
class Scene(unittest.TestCase):
    def test_good_data_passes(self):
        for c in (dict(rise=[[0,0],[40,31.5]],open=[0,0,9,1],birds=[9,5],party=[[1,2,3]]),dict(set='terrace',banner=[0,1,2],table=[0,0,0],camera=[0,0,0,1],cork=[3,[0,0,0],[1,1,1]],pole=[0,-9,5,0]),dict(set='street',light='night',truck=[[0,1],[9,2]]),dict(set='race',grow=dict(will=[[1,1]])),dict(set='dome',stack=[1,2]),dict(set='paper',land=3)):
            with self.subTest(c):engine.validate(scene(**c),60,[0])
    def test_bad_data_is_rejected(self):
        for c in (dict(set='moon'),dict(set='paper',light='night'),dict(zap=1),dict(rise=[[9,0],[1,1]]),dict(open=[9,0,1,1]),dict(truck=[[0,1]]),dict(set='street',light='day',truck=[1,2]),dict(set='dome',stack=[1]*6),dict(set='race',grow=dict(bob=[[1,1]])),dict(tear=3),dict(set='terrace',cork=[1,2,3]),dict(party=[[1,2]]),dict(pop=[1,2])):
            with self.subTest(c),self.assertRaises(SystemExit):engine.validate(scene(**c),60,[0])
class Example(unittest.TestCase):
    def test_look_pictures_compile(self):
        import episode,probe
        with tempfile.TemporaryDirectory() as d:
            here=Path.cwd();os.chdir(d)
            try:
                episode.init(60,'skyline');shutil.copytree(LOOK,'.',dirs_exist_ok=True);subprocess.run([sys.executable,'tools/look.py'],check=True)
                self.assertEqual(len(engine.compile_scene(1800)['shots']),5);self.assertEqual(probe.faults(Path('.')),[])
            finally:os.chdir(here)
class Pack(unittest.TestCase):
    def test_pack_describes_itself(self):
        k=engine.pack_rules('skyline');text=''.join((PACK/n).read_text() for n in ('Cast.tsx','rig.mjs'))
        for name in k['styles']+['sly']+[p for p in k['props'] if p!='none']:self.assertIn(name,text)
        code=''.join(p.read_text() for p in PACK.glob('*') if p.suffix in ('.tsx','.mjs'));guide=(R/'ENGINE.md').read_text()
        for name in k['state']:self.assertRegex(code,r'\.'+name+r'\b|\''+name+"'",name);self.assertIn(name,guide)
    def test_no_machine_paths(self):
        for p in [*PACK.glob('*'),*LOOK.rglob('*')]:
            if p.is_file():self.assertNotIn('/home/',p.read_text(),p.name)
    def test_guide_links_exist(self):
        for doc in (R/'assets/engine-v2/MATERIALS.md',LOOK/'README.md',R/'ENGINE.md'):
            for link in re.findall(r'\]\((?!http)([^)#]+)\)',doc.read_text()):self.assertTrue((doc.parent/link).exists(),link)
if __name__=='__main__':unittest.main()
