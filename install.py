"""Install the three sibling skills without overwriting any existing directory."""
from pathlib import Path
import argparse, shutil
p=argparse.ArgumentParser()
p.add_argument('host',choices=['claude','codex'])
p.add_argument('--root',type=Path,default=Path.home(),help='Home or project directory')
a=p.parse_args()
parent=a.root.expanduser().resolve()/('.claude' if a.host=='claude' else '.agents')/'skills'
sources=[Path(__file__).resolve().parent/'skills'/('claude-animation-'+s) for s in ('skill','script','check')]
for src in sources:
    dst=parent/src.name
    if dst.exists() or dst.is_symlink():raise SystemExit(f'Already exists: {dst}')
    if not (src/'SKILL.md').is_file():raise SystemExit(f'Incomplete source: {src}')
for src in sources:
    shutil.copytree(src,parent/src.name,ignore=shutil.ignore_patterns('__pycache__','*.pyc'))
    print(parent/src.name)
