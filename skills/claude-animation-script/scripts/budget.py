import csv,statistics,sys
from pathlib import Path

seconds=float(sys.argv[1])
if not 0<seconds<float('inf'):raise SystemExit('Supply positive spoken seconds')
rows=list(csv.DictReader((Path(__file__).resolve().parents[1]/'references/stories.csv').open()))
rates=[float(row['tokens_min']) for row in rows]
print('Planning estimates in ASR tokens for',seconds,'spoken seconds')
for name,fn in [('minimum',min),('median',statistics.median),('maximum',max)]:
    print(name,round(fn(rates)*seconds/60))
