"""The five approved look pictures of The Hidden Spire, ten frames each. Writes scene.json, cuts.json and src/words.json of the job."""
import json,os
J=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','')
cast={k:k for k in ('will','craig','photo','worker','worker2')}
shots=[]
def A(id,p,k=1.0,seed=1,prop='none',front=[0,0],back=False,crop=False,**v):
    s=len(shots)*10
    return {'id':id,'role':cast[id],'from':p,'to':p,'travel':[s,s+1],'gait':10,'k':k,'keys':[dict(at=s,d=8,**v)],'seed':seed,'prop':prop,'hold':prop!='none','back':back,'front':front,'open':[0,0],'crop':crop}
def shot(cam,staging,light='dawn',set='ledge',fov=44,focus=None,ap=1.2,caption=1610,**state):
    s=len(shots)*10
    shots.append(dict(start=s,set=set,light=light,actors=[a['id'] for a in staging],staging=staging,camera=[cam,cam],move=[s,s+9],fov=[fov,fov],aperture=ap,focus=[focus or cam[3:]]*2,caption=caption,state=state))
# 1 William on his ledge beside the eagle, the rival's tower across the city
shot([8.3,1.70,-15.5,18.0,2.05,-15.55],[A('will',[12.45,0,-15.0],seed=3,prop='plan',mood='smug',look=-.6,h0=[-170,-30],h1=[150,-60],e=[.24,-.3])],fov=54,focus=[12.4,1.2,-14.9],ap=.7,stage=[14,3,-15,9])
# 2 The needle over New York
shot([-70,72,80,3,35,0],[],light='day',set='air',fov=54,focus=[0,40,0],ap=.5,rise=31.5,open=1)
# 3 The picture on the rival's roof
shot([-.5,1.50,-4.9,.12,2.12,-11],[A('craig',[-.62,0,-9.2],seed=5,prop='coupe',mood='smug',look=.1,h0=[-190,-120],h1=[196,-190],e=[.5,-.4])],set='terrace',fov=54,focus=[-.5,1.2,-9.2],ap=.6,rise=31.5,open=1,table=[.72,0,-9.5],banner=[.1,.62,-11.3])
# 4 The secret inside
shot([.9,1.65,7.0,-.1,3.0,-2.6],[A('will',[-.95,0,1.6],seed=3,prop='plan',mood='sly',look=.5,h0=[-160,-60],h1=[150,-60]),A('worker',[1.05,0,1.2],seed=7,prop='wrench',mood='happy',look=-.4,h0=[-150,-40],h1=[180,-150],e=[.3,-.4])],set='dome',light='day',fov=60,focus=[0,1.2,1.4],ap=.7)
# 5 The cast
shot([0,1.35,-4.2,0,1.25,-10],[A('will',[-.88,0,-9.4],seed=3,mood='doubt',look=.7,h0=[-150,-40],h1=[150,-40]),A('craig',[-.0,0,-9.4],seed=5,mood='stern',look=-.6,h0=[-190,-60],h1=[190,-60]),A('photo',[.88,0,-9.4],seed=9,prop='flash',mood='happy',look=-.2,h0=[-150,-40],h1=[170,-180],e=[.3,-.4])],light='day',set='terrace',fov=48,focus=[0,1.2,-9.4],nobanner=1)
doc=dict(version=2,title='Look',environment='skyline',frames=len(shots)*10,cast={k:dict(style=v,coat='#1fa08a',accent='#ffffff') for k,v in cast.items()},shots=shots)
json.dump([[w,i*10,i*10+10] for i,w in enumerate('purpose. needle picture. secret, partners'.split())],open(J+'src/words.json','w'));json.dump(doc,open(J+'scene.json','w'));json.dump([s['start'] for s in shots],open(J+'cuts.json','w'))
