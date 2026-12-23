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
    def test_receipt(self):
        qa=Path('passes/demo/qa')
        qa.mkdir(parents=True)
        movie=qa.parent/'movie.mp4'
        movie.write_bytes(b'fixture')
        e.save('sample.json',dict(folder=str(qa.parent),frames=1350,sample=30,script=e.digest('script.txt')))
        e.save(qa/'check.json',dict(sha256=e.digest(movie),missing=0,frames=30,reference_pairs=600))
        (qa/'review.md').write_text('BLOCK')
        with self.assertRaises(SystemExit):e.inspect_sample(1350)
        (qa/'review.md').write_text('Fixture only\nPASS')
        e.save('approval.json',e.inspect_sample(1350))
        e.approved(1350)
        Path('script.txt').write_text('Revision')
        with self.assertRaises(SystemExit):e.approved(1350)
    def test_caption_mismatch(self):
        e.save('src/voice.json',[0]*1350)
        for cues in [[['Wrong',0,7]],[['A clue',0,0]]]:
            e.save('src/words.json',cues)
            with self.assertRaises(SystemExit):e.verify_cues(1350)
        e.save('src/words.json',[['A',0,2],['clue.',2,7]])
        e.verify_cues(1350)
