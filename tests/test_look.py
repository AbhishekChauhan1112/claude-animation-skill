"""The look helper finds thin, broken and unreviewed pictures, and its guide names only things that exist."""
import contextlib,io,json,os,re,shutil,sys,tempfile,unittest
from pathlib import Path
import cv2,numpy as np
R=Path(__file__).resolve().parents[1]/'skills/claude-animation-skill';sys.path.insert(0,str(R/'scripts'))
import look
V=R/'assets/engine-v2'
def panels(name):
    m=cv2.imread(str(V/name));c,r=look.PANELS[name];h,w=m.shape[0]//r,m.shape[1]/c
    return [m[j*h:j*h+h,int(i*w)+2:int((i+1)*w)-2] for j in range(r) for i in range(c)]
def quiet(f,*a):
    with contextlib.redirect_stdout(io.StringIO()) as o:v=f(*a)
    return v,o.getvalue()
class Numbers(unittest.TestCase):
    def test_flat_picture_is_thin_and_empty(self):
        m=np.full((1920,1080,3),120,np.uint8);self.assertEqual(len(look.judge(look.measure(m))),2)
    def test_missing_backdrop_is_found(self):
        m=panels('materials.jpg')[0].copy();self.assertFalse([t for t in look.judge(look.measure(m)) if 'black' in t]);m[:200,:150]=0;self.assertTrue([t for t in look.judge(look.measure(m)) if 'black' in t])
    def test_approved_look_pictures_pass(self):
        for i,m in enumerate(panels('skyline.jpg')):self.assertEqual(look.judge(look.measure(m)),[],i)
    def test_output_size_does_not_matter(self):
        m=cv2.imread(str(next((R/'assets/reference_frames').glob('*.png'))));a,b=look.measure(m),look.measure(cv2.resize(m,(1440,2560),interpolation=cv2.INTER_CUBIC));self.assertLess(abs(a['detail']-b['detail']),.6)
    def test_boards_cut_whole_panels(self):
        for name in look.BOARDS.values():
            for m in panels(name):self.assertAlmostEqual(m.shape[0]/m.shape[1],16/9,delta=.05)
class Gate(unittest.TestCase):
    def job(self,d):
        job=Path(d);(job/'scene.json').write_text(json.dumps(dict(environment='skyline',shots=[dict(start=0,set='air')])));return job
    def draw(self,job,name,n):
        o=job/name;(o/'frames').mkdir(parents=True);(o/'stills.json').write_text('{"preview":[5]}');m=cv2.resize(panels('skyline.jpg')[n],(1080,1920));cv2.imwrite(str(o/'frames/element-0.jpeg'),m);return o
    def fill(self,job):
        p=job/'look/plan.json';q=json.loads(p.read_text())
        for f in q['pictures'].values():f.update(shows='a',hero='b',backdrop='sky',near='c',middle='d',far='e',real_parts=[str(i) for i in range(12)],known_by=['1','2','3'],reused=['City'])
        p.write_text(json.dumps(q))
    def answer(self,o):
        p=o/'review.json';q=json.loads(p.read_text())
        for a in q['answers'].values():a.update({k:'one two three four five six' for k in look.ASK},fix=['a','b','c'])
        q['verdict']='SHOW';p.write_text(json.dumps(q))
    def test_only_a_planned_answered_third_round_is_ready(self):
        with tempfile.TemporaryDirectory() as d:
            job=self.job(d);quiet(look.plan,job)
            for i in range(3):
                o=self.draw(job,f'r{i}',i);left,_=quiet(look.check,job,o)
                if not i:self.assertIn('plan field hero',' '.join(left));self.fill(job)
                self.assertTrue(left);self.answer(o);left,text=quiet(look.check,job,o);self.assertEqual(not left,i==2,left)
            self.assertIn('READY TO SHOW',text);self.assertTrue((o/'board0.jpg').is_file())
    def test_new_pictures_need_a_new_review(self):
        with tempfile.TemporaryDirectory() as d:
            job=self.job(d);quiet(look.plan,job);self.fill(job);o=self.draw(job,'r',0);quiet(look.check,job,o);self.answer(o)
            cv2.imwrite(str(o/'frames/element-0.jpeg'),np.zeros((1920,1080,3),np.uint8));left,_=quiet(look.check,job,o);self.assertIn('answer hero',' '.join(left))
    def test_same_pictures_do_not_count_twice(self):
        with tempfile.TemporaryDirectory() as d:
            job=self.job(d);quiet(look.plan,job);self.fill(job)
            for n in ('a','b','c'):o=self.draw(job,n,0);quiet(look.check,job,o);self.answer(o);left,_=quiet(look.check,job,o)
            self.assertIn('1 of at least 3 rounds',' '.join(left))
    def test_round_without_review_does_not_count_and_wishes_carry_over(self):
        with tempfile.TemporaryDirectory() as d:
            job=self.job(d);quiet(look.plan,job);self.fill(job);left,_=quiet(look.check,job,self.draw(job,'a',0));self.assertIn('0 of at least 3',' '.join(left))
            o=self.draw(job,'b',1);quiet(look.check,job,o);self.answer(o);quiet(look.check,job,o);o=self.draw(job,'c',2);quiet(look.check,job,o)
            self.assertEqual(json.loads((o/'review.json').read_text())['answers']['5']['asked'],['a','b','c'])
    def test_same_backdrop_three_times_is_refused(self):
        with tempfile.TemporaryDirectory() as d:
            job=Path(d);(job/'scene.json').write_text(json.dumps(dict(environment='skyline',shots=[dict(start=i,set='air') for i in (0,10,20)])));quiet(look.plan,job);self.fill(job)
            self.assertEqual(len(look.plan_faults(job,[0,10,20])),1);self.assertEqual(look.plan_faults(job,[0,10]),[])
class Setup(unittest.TestCase):
    def test_started_job_compiles(self):
        import engine
        with tempfile.TemporaryDirectory() as d:
            job=Path(d)/'j';quiet(look.start,job,'skyline');self.assertEqual((job/'src/words.json').read_text(),'[]')
            for n in ('voice','foley'):self.assertTrue((job/f'public/{n}.wav').is_file())
            shutil.copytree(R/'assets/examples/the-spire/tools',job/'tools');here=Path.cwd();os.chdir(job)
            try:quiet(lambda:__import__('runpy').run_path('tools/look.py'));self.assertEqual(len(engine.compile_scene(1800)['shots']),5)
            finally:os.chdir(here)
            with self.assertRaises(SystemExit):look.start(job,'skyline')
    def test_new_pack_is_registered_and_installed_skill_is_safe(self):
        import hashlib
        with tempfile.TemporaryDirectory() as d:
            for home,ok in ((Path(d)/'work',True),(Path(d)/'.claude/skills',False)):
                home.mkdir(parents=True)
                for n in ('skyline',):shutil.copytree(V/n,home/n)
                for n in ('skyline.json','core.json'):shutil.copy(V/n,home)
                if not ok:
                    with self.assertRaises(SystemExit):look.new_pack('heist','skyline',home)
                    continue
                quiet(look.new_pack,'heist','skyline',home);core=json.loads((home/'core.json').read_text());self.assertEqual(json.loads((home/'heist.json').read_text())['environment'],'heist')
                for p in (home/'heist').iterdir():self.assertEqual(core['heist/'+p.name],hashlib.sha256(p.read_bytes()).hexdigest())
class Guide(unittest.TestCase):
    def test_named_files_exist(self):
        text=(R/'SONNET.md').read_text()
        for n in re.findall(r'(?:railway|island|palace|skyline)/\w+\.tsx',text):self.assertTrue((V/n).is_file(),n)
        for n in re.findall(r'assets/[\w./-]+\w',text):self.assertTrue((R/n).exists(),n)
    def test_named_parts_exist(self):
        code=''.join(p.read_text() for p in V.glob('*/*.ts*'));text=(R/'SONNET.md').read_text();table=text.split('### Parts to take')[1].split('## 3.')[0]
        for n in re.findall(r'`([A-Za-z]\w+)`',table):
            if n!='clear':self.assertRegex(code,r'(const|function|,) ?'+n+r'\b',n)
    def test_main_skill_sends_sonnet_here(self):
        self.assertIn('SONNET.md',(R/'SKILL.md').read_text()[:1500])
if __name__=='__main__':unittest.main()
