"""Install the three sibling skills with optional backup of existing copies."""
from pathlib import Path
import argparse, shutil, tempfile
p=argparse.ArgumentParser()
p.add_argument('host',choices=['claude','codex'])
p.add_argument('--root',type=Path,default=Path.home(),help='Home or project directory')
p.add_argument('--update',action='store_true',help='Back up and replace an existing complete installation')
a=p.parse_args()
parent=a.root.expanduser().resolve()/('.claude' if a.host=='claude' else '.agents')/'skills'
sources=[Path(__file__).resolve().parent/'skills'/('claude-animation-'+s) for s in ('skill','script','check')]
for src in sources:
    dst=parent/src.name
    if not (src/'SKILL.md').is_file():raise SystemExit(f'Incomplete source: {src}')
    if dst.is_symlink() or dst.resolve()==src.resolve():
        raise SystemExit(f'Refusing to replace a linked or source directory: {dst}')
    if a.update:
        if not (dst/'SKILL.md').is_file():raise SystemExit(f'No existing skill: {dst}')
    elif dst.exists():
        raise SystemExit(f'Already exists: {dst}. Use --update to preserve a backup and replace all three.')
parent.mkdir(parents=True,exist_ok=True)
with tempfile.TemporaryDirectory(dir=parent.parent) as staging:
    for src in sources:
        shutil.copytree(src,Path(staging)/src.name,ignore=shutil.ignore_patterns('__pycache__','*.pyc'))
    backup=None
    if a.update:
        backup=Path(tempfile.mkdtemp(prefix='animation-backup-',dir=parent.parent))
        print('Previous copies saved in',backup)
    moved=[]
    installed=[]
    try:
        for src in sources:
            dst=parent/src.name
            if backup:
                dst.rename(backup/src.name)
                moved.append(dst)
            (Path(staging)/src.name).rename(dst)
            installed.append(dst)
            print(dst)
    except BaseException:
        for dst in reversed(installed):
            dst.rename(Path(staging)/dst.name)
        for dst in reversed(moved):
            (backup/dst.name).rename(dst)
        raise
