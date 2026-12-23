import csv, gzip, json, os, subprocess, sys, tempfile, unittest, zlib
from pathlib import Path
from unittest.mock import patch
import cv2

ROOT=Path(__file__).resolve().parents[1]
M=ROOT/'skills/claude-animation-skill'
C=ROOT/'skills/claude-animation-check/references'
S=ROOT/'skills/claude-animation-script/references'
sys.path.insert(0,str(M/'scripts'))
import episode as e

def rows(path):
    with path.open() as f:return list(csv.DictReader(f))

class Evidence(unittest.TestCase):
    def test_portable(self):
        self.assertFalse([p for p in (ROOT/"skills").rglob("*") if p.is_symlink()])
    def test_references(self):
        manifest=rows(C/'verified.csv')
        anchors=M/'assets/reference_frames'
        pics={r['id']:r for r in rows(anchors/'index.csv')}
        scripts={r['id'] for r in rows(S/'stories.csv')}
        self.assertEqual(len(pics),20)
        self.assertEqual(set(pics),scripts)
        self.assertEqual({r['id'] for r in manifest},scripts)
        total=words=0
        for item in manifest:
            key=item['id']
            pic=pics[key]
            data=rows(C/'data/frames'/(key+'_every_frame.csv'))
            total+=len(data)
            self.assertEqual([int(r['frame']) for r in data],list(range(int(item['target_N']))))
            a=cv2.imread(str(anchors/pic['file']))
            self.assertEqual(a.shape,(1920,1080,3))
            self.assertEqual(zlib.crc32(a),int(pic['bgr_crc32']))
            self.assertEqual(int(data[int(pic['frame'])]['bgr_crc32']),zlib.crc32(a))
            self.assertTrue((C/'data/ledgers'/(key+'_ledger.md')).exists())
            words+=len(e.load(S/'transcripts'/(key+'.json'))['words'])
        self.assertEqual((total,words),(38110,4557))

    def test_calibrations(self):
        for i in range(1,13):
            folder=C/'history'/f'pass{i}'
            self.assertTrue((folder/'src/index.tsx').is_file())
            self.assertTrue((folder/'render.csv').is_file())
            if i>=10:
                for name,n in [('all20',12300),('full-timeline',38110)]:
                    with gzip.open(folder/(name+'.csv.gz'),'rt') as f:
                        self.assertEqual(sum(1 for _ in f),n+1)

class Workflow(unittest.TestCase):
    def setUp(self):
        self.temp=tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.addCleanup(os.chdir,Path.cwd())
        os.chdir(self.temp.name)
        e.init(45)
        Path('script.txt').write_text('A clue.')
    def test_init(self):
        self.assertEqual(e.load('episode.json')['frames'],1350)
        self.assertFalse(Path('public/voice.wav').exists())
        self.assertIn('1350',Path('src/index.tsx').read_text())
    def test_consent(self):
        with patch.object(e,'cloud') as api,patch.object(e,'run') as run:
            for command in [['voice','.','--elevenlabs'],['voice','.','--elevenlabs','--cloud-consent'],['full','.'],['approve','.']]:
                with patch.object(sys,'argv',['episode.py',*command]),self.assertRaises(SystemExit):
                    e.main()
            api.assert_not_called()
            run.assert_not_called()
    def test_legacy_pass_is_insufficient(self):
        e.save('sample.json',dict(folder='passes/demo',frames=1350,sample=30))
        with self.assertRaises(SystemExit):e.inspect_sample(1350)

    def test_incomplete_review(self):
        g=e.gates
        form=g.template(30,[0])
        form['verdict']='PASS'
        with self.assertRaises(SystemExit):g.validate(form,30,[0],[],False)
        for name in ('sheets','audio'):
            for k in form[name]:form[name][k]='fixture observation '+k
        for k,v in form['anchors'].items():v.update(render_frame=5,observation='fixture '+k)
        for k in g.SHOT:form['shots'][0][k]='fixture '+k
        form['edit']='fixture change'
        with self.assertRaises(SystemExit):g.validate(form,30,[0],[{'note':''}],False)
        g.validate(form,30,[0],[{'note':'fixture decision'}],False)
        with self.assertRaises(SystemExit):g.validate(form,30,[0],[],True)
        form['remaining_blockers']=['slip']
        with self.assertRaises(SystemExit):g.validate(form,30,[0],[],False)

    def test_chain_and_stale_evidence(self):
        g=e.gates
        for name in ['one','two','three','copy']:
            p=g.folder(name)
            (p/'qa').mkdir(parents=True)
            (p/'movie.mp4').write_bytes(b'fixture')
            g.write(p/'manifest.json',dict(kind='sample',count=30,locked={}))
            g.write(p/'receipt.json',dict(verdict='PASS',pictures='one' if name=='copy' else name,
                                        design=name,evidence=g.snapshot(p)))
        with self.assertRaises(SystemExit):g.series(['one','two'],30,{})
        with self.assertRaises(SystemExit):g.series(['one','two','copy'],30,{})
        labels=['one','two','three']
        g.series(labels,30,{})
        with self.assertRaises(SystemExit):g.series(labels,30,{'voice':'changed'})
        (g.folder('two')/'movie.mp4').write_bytes(b'changed')
        with self.assertRaises(SystemExit):g.series(labels,30,{})

    def test_no_canvas_switch(self):
        g=e.gates
        for f in g.LOCK:
            if not Path(f).exists():Path(f).write_text('fixture')
        Path('public/foley.wav').write_bytes(b'fixture')
        entry=Path('src/Episode.tsx')
        entry.write_text((M/'assets/Episode.tsx').read_text())
        with self.assertRaises(SystemExit):g.preflight(1350)
        source=(M/'assets/bank-opening/src/Episode.tsx').read_text()
        entry.write_text(source)
        g.preflight(1350)
        entry.write_text(source.replace('<ThreeCanvas','{f<150?<ThreeCanvas'))
        with self.assertRaises(SystemExit):g.preflight(1350)
    def test_caption_mismatch(self):
        e.save('src/voice.json',[0]*1350)
        for cues in [[['Wrong',0,7]],[['A clue',0,0]]]:
            e.save('src/words.json',cues)
            with self.assertRaises(SystemExit):e.verify_cues(1350)
        e.save('src/words.json',[['A',0,2],['clue.',2,7]])
        e.verify_cues(1350)

    def test_presentation_and_delivery(self):
        g=e.gates
        for name in g.LOCK:
            if not Path(name).exists():Path(name).write_text('fixture')
        files=g.inputs()
        locked={k:files[k] for k in g.LOCK}
        def fixture(label,kind,count):
            p=g.folder(label)
            (p/'qa').mkdir(parents=True)
            (p/'movie.mp4').write_bytes(label.encode())
            g.write(p/'manifest.json',dict(kind=kind,count=count,locked=locked,inputs=g.inputs()))
            if kind=='full':g.write(p/'approval.json',g.read('approval.json'))
            g.write(p/'receipt.json',dict(verdict='PASS',pictures=label,design=label,evidence=g.snapshot(p)))
        labels=['a','b','c']
        for k in labels:fixture(k,'sample',30)
        g.write('sample.json',dict(calibrations=labels,folder='passes/c',sample=30,frames=1350))
        with patch.object(sys,'argv',['episode.py','approve','.','--sample-approved']):
            with self.assertRaises(SystemExit):e.main()
            e.present(1350)
            e.main()
        e.approved(1350)
        Path('src/Episode.tsx').write_text('fixture with more scenes')
        with self.assertRaises(SystemExit):e.present(1350)
        e.approved(1350)
        fixture('final','full',1350)
        e.deliver('final',1350)
        self.assertEqual(g.read('delivery.json')['movie'],'passes/final/movie.mp4')
        Path('passes/c/qa/review.md').write_text('changed after approval')
        with self.assertRaises(SystemExit):e.deliver('final',1350)
