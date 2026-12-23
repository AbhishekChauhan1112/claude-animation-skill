"""Compare a UTF-8 draft with measured spoken rates. Input duration excludes silence outside speech."""
import sys,re,csv,statistics as st,json
from pathlib import Path
s=Path(sys.argv[1]).read_text().strip()
seconds=float(sys.argv[2])
if not s or not 0<seconds<float('inf'):raise ValueError('Need text and a positive finite duration')
r=list(csv.DictReader(open(Path(__file__).resolve().parents[1]/'references/stories.csv')))
a=re.split(r'(?<=[.!?])\s+',s)
for field,v in [('tokens_min',len(s.split())*60/seconds),('first_tokens',len(a[0].split())),('last_tokens',len(a[-1].split())),('questions',s.count('?'))]:
 u=[float(row[field]) for row in r]
 print(json.dumps(dict(test=field,draft=v,min=min(u),median=st.median(u),max=max(u),outside=not min(u)<=v<=max(u))))
print('Check opening action:',a[0]);print('Check visible payoff:',a[-1])
