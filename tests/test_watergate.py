"""Contract of the watergate pack: the aircraft, rooms and papers fit physically, bad scenes are rejected, and every sample object can be drawn again."""
import json,os,re,shutil,subprocess,sys,tempfile,unittest
from pathlib import Path
R=Path(__file__).resolve().parents[1]/'skills/claude-animation-skill';sys.path.insert(0,str(R/'scripts'))
import engine
PACK=R/'assets/engine-v2/watergate';TAPE=R/'assets/examples/the-tape'
def js(code):return json.loads(subprocess.check_output(['node','--input-type=module','-e',f"import * as r from '{PACK.as_uri()}/rig.mjs';console.log(JSON.stringify({code}))"],text=True))
def film():return json.loads((TAPE/'scene.json').read_text())
def scene(set='table',light='night',**state):
    return dict(version=2,title='t',environment='watergate',frames=60,cast=dict(a=dict(style='frank',coat='#6f9ac8',accent='#ffffff')),shots=[dict(start=0,set=set,light=light,actors=[],staging=[],camera=[[0,1.4,4,0,1,0]]*2,move=[0,40],fov=[46,46],aperture=1,focus=[[0,1,0]]*2,caption=1610,state=state)])
class Rig(unittest.TestCase):
    def test_door_swings_free_of_frame_and_parked_cars(self):
        q=js('({D:r.DOOR,C:r.CARS,B:r.BODY,e:Array.from({length:81},(_,i)=>r.onDoor(i*.02,r.DOOR.w,1,-r.DOOR.t/2))})')
        for i,e in enumerate(q['e']):
            if i:self.assertLess(e[0],q['D']['x']+q['D']['w']+.03)
            for x,z in q['C']:self.assertTrue(e[0]<x-q['B'][1] or e[2]<z-q['B'][0],(i,x))
    def test_cars_clear_the_columns(self):
        q=js('({C:r.CARS,P:r.COLS,B:r.BODY,k:r.COL})')
        for x,z in q['C']:
            for a,b in q['P']:self.assertTrue(abs(a-x)>q['B'][1]+q['k'] or abs(b-z)>q['B'][0]+q['k'])
    def test_upright_strip_hides_in_the_door(self):
        q=js('({T:r.TAPE,D:r.DOOR})');self.assertLess(q['T']['wide']*.66,q['D']['t']);self.assertGreater(q['T']['face'],.1)
    def test_stairs_of_the_plane_have_human_steps(self):
        q=js('r.JET');self.assertTrue(.17<q['floor']/q['steps']<.24)
    def test_desk_stands_inside_the_oval(self):
        q=js('r.OVAL');self.assertLess((1.21/q['a'])**2+((abs(q['desk'])+.58)/q['b'])**2,.9)
class Scene(unittest.TestCase):
    def test_good_data_passes(self):
        for c in (dict(show=dict(bills=1,deal=[0,3,6,9,12],marks=[20,22,24,26,28])),dict(show=dict(book=1,flip=[3,20],finger=[[0,0,0,0],[9,1,1,1]])),dict(show=dict(log=1,write=[[0,0],[9,1]])),dict(set='field',light='day',fly=[[0,3,4,-4,.2],[9,-9,9,-4,.3]],stage=[0,8,-4,26]),dict(set='lawn',light='day',rotor=.37),dict(set='garage',open=[0,0,9,1],level='6',tape=dict(mode='up',peel=0)),dict(set='office',dark=[[0,.06],[9,1]],lamps=[[[0,1,0],[[0,1,1,1]]]]),dict(set='motel',car=dict(x=[0,9,20,1])),dict(set='lobby',time=[[0,60],[9,104]],show=dict(off=1))):
            with self.subTest(c):engine.validate(scene(**c),60,[0])
    def test_bad_data_is_rejected(self):
        for c in (dict(set='moon'),dict(set='house',light='day'),dict(zap=1),dict(show=dict(coins=1)),dict(show=dict(bills=1,deal=[1,2])),dict(show=dict(deal=[1,2,3,4,5])),dict(show=dict(book=1,flip=[9,3])),dict(show=dict(log=1,write=[[0,0],[9,2]])),dict(fly=[[0,0,0,0,0]]),dict(set='field',light='day',fly=[[9,0,0,0,0],[1,0,0,0,0]]),dict(set='garage',open=[9,0,1,1]),dict(set='garage',tape=dict(mode='diagonal')),dict(set='diner',burger=dict(id='nobody')),dict(set='stairs',lamps=[['nobody',[[0,1,1,1]]]]),dict(set='oval',car=dict(x=1))):
            with self.subTest(c),self.assertRaises(SystemExit):engine.validate(scene(**c),60,[0])
class Samples(unittest.TestCase):
    def job(self,run):
        import look
        with tempfile.TemporaryDirectory() as d:
            job=Path(d)/'job';look.start(job,'watergate');here=Path.cwd();os.chdir(job)
            try:run(job)
            finally:os.chdir(here)
    def test_a_new_job_brings_the_photograph(self):
        def run(job):
            for p in (PACK/'public').iterdir():self.assertEqual((job/'public'/p.name).read_bytes(),p.read_bytes())
            self.assertTrue((job/'public/Lato-Black.ttf').is_file())
        self.job(run)
    def test_film_scene_compiles(self):
        def run(job):
            import probe
            for n in ('scene.json','cuts.json'):shutil.copy(TAPE/n,n)
            self.assertEqual(len(engine.compile_scene(1800)['shots']),len(film()['shots']));self.assertEqual(probe.faults(job),[])
        self.job(run)
    def test_every_sample_can_be_drawn_again(self):
        def run(job):
            out=subprocess.check_output([sys.executable,str(TAPE/'tools/samples.py'),str(job)],text=True);engine.compile_scene(1800)
            names=json.loads((job/'samples.json').read_text());self.assertEqual([int(f) for f in out.split(',')],sorted(int(f) for f in names))
            self.assertEqual(set(names.values()),{p.stem for p in (TAPE/'samples').glob('*.jpg')})
        self.job(run)
    def test_drawing_never_overwrites_the_example(self):
        self.assertNotEqual(subprocess.run([sys.executable,str(TAPE/'tools/samples.py'),str(TAPE)],capture_output=True).returncode,0)
    def test_notes_name_every_picture_and_real_code(self):
        text=(TAPE/'NOTES.md').read_text();code=''.join(p.read_text() for p in PACK.glob('*') if p.suffix in ('.ts','.tsx','.mjs'))
        for p in (TAPE/'samples').glob('*.jpg'):self.assertIn(f'(samples/{p.name})',text)
        for name in ('note','Bill','Television','news','Jet','Helicopter','House','Fountain','Oval','Desk','Standard','seal','eagle','flagArt','president','Burger','Crumbs','Phone','Handset','Coil','Bug','Book','Page','addressBook','logWriting','write','Car','Office','Leaf','Tape','Clock'):
            self.assertIn(name,text);self.assertRegex(code,r'(const|function) '+name+r'\b')
    def test_notes_stay_props(self):
        self.assertIn('FOR MOTION PICTURE USE ONLY',(PACK/'Seal.ts').read_text())
class Pack(unittest.TestCase):
    def test_pack_describes_itself(self):
        k=engine.pack_rules('watergate');code=''.join(p.read_text() for p in PACK.glob('*') if p.suffix in ('.tsx','.mjs'));guide=(R/'ENGINE.md').read_text()
        for name in k['styles']+[p for p in k['props'] if p!='none']:self.assertIn(name,code)
        for name in k['state']:self.assertRegex(code,r'\.'+name+r'\b',name);self.assertRegex(guide,r'\b'+name+r'\b',name)
        for name in k['sets']:self.assertIn(name,guide)
    def test_no_machine_paths(self):
        for p in [*PACK.rglob('*'),*TAPE.rglob('*')]:
            if p.is_file() and p.suffix!='.jpg':self.assertNotIn('/home/',p.read_text(),p.name)
    def test_guide_links_exist(self):
        for doc in (R/'assets/engine-v2/MATERIALS.md',TAPE/'NOTES.md',R/'ENGINE.md'):
            for link in re.findall(r'\]\((?!http)([^)#]+)\)',doc.read_text()):self.assertTrue((doc.parent/link).exists(),link)
if __name__=='__main__':unittest.main()
