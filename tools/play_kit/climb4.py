import json,subprocess,sys,re,time
from concurrent.futures import ThreadPoolExecutor
F=sys.argv[1];cur=json.loads(sys.argv[2]);ORD=sys.argv[3].split(',');T0=time.time()
m={'fl':("fwd","s","l"),'fr':("fwd","s","r"),'bl':("back","s","l"),'br':("back","s","r"),'B':("block",),'Y':("parry",),'T':("thrust",),'W':("wait",),'ab':("about",),'run':("run",),'tl':("tl",),'tr':("tr",),'sl':("stepl",),'sr':("stepr",),'ul':("fumi","s","l"),'ur':("fumi","s","r"),'men':("cut","t","面"),'kesa':("cut","t","袈裟"),'do':("cut","t","胴"),'kote':("cut","t","小手"),'gk':("cut","t","逆袈裟"),'jo':("stance","s","上段"),'chu':("stance","s","中段"),'ge':("stance","s","下段"),'san':("sandan",),'sho':("shodachi",)}
def a(t):
  o=[]
  for x in t.split():
    y=m[x];d={"c":y[0]}
    if len(y)>1:d[y[1]]=y[2]
    o.append(d)
  return o

import os
def ev(L):
  h=(len(L)+1)//2
  def f(X):
    r=subprocess.run(['node','/home/claude/cb/tools/play_kit/chase3.js',F]+(['1'] if os.environ.get('V') else []),input=json.dumps([[json.dumps(c),{k:a(v) for k,v in c.items()}] for c in X]),capture_output=True,text=True)
    if os.environ.get('V'):print(r.stderr[-1500:]);os.environ.pop('V')
    o=[]
    for l in r.stdout.strip().split('\n'):
      if l:q=l.split(' ',1);j=json.loads(q[1][:q[1].index('}')+1]);o.append((float(q[0]),j,q[1][q[1].index('}')+1:]))
    return o
  with ThreadPoolExecutor(2) as p:R=sum(p.map(f,[x for x in(L[:h],L[h:]) if x]),[])
  return sorted(R,key=lambda x:-x[0])
MV=['fl','fr','sl','sr','tl','tr','ab','ul','ur','bl','br','run'];AT=['T','do','kote','kesa','men','gk']
S=set(['W','B B B B','T T T T','do do','kote kote','do T T','T do T','T T do','kesa','men','kote T T','gk T','jo kesa','ge T T T','ge do T','B do T','B T T T','Y do T','Y T T','B B do','san','T san','sho','sho T','fl sho','fr sho','san T'])
for x in MV:
  for y in ['T T T','do','do T','kote T','kesa','men','gk','B B B','B do','T do','T T B','san','ge T T','Y T']:S.add(x+' '+y)
  for z in MV:
    if {x,z} in({'tl','tr'},{'sl','sr'}):continue
    for y in ['T T','do','kote','T','B B']:S.add(f'{x} {z} {y}')
for l in open('/home/claude/cb/tools/play_kit/extra.txt') if len(sys.argv)>4 else []:S.add(l.strip())
M5=["fl","fr","run","tl","tr","ul"]
S={f"{x} {y} {z} {w}" for x in M5 for y in M5 for z in M5+["T","ul"] for w in("T","run","fl")}|{"tl run run run","run run do","run do T","run T T T","run ul do","fl ul do"}
S=sorted(S)
best=ev([cur]);print('はじめ',best[0] if best else 'なし',flush=True)
for k in ORD:
  R=ev([{**cur,k:s} for s in S])
  if not R:print(k,'なし');continue
  if not best or R[0][0]>=best[0][0]:cur=R[0][1];best=R
  print(k,len(R),f'{time.time()-T0:.0f}s',*[(r[0],r[1][k],r[2]) for r in R[:4]],sep='\n   ',flush=True)
print(json.dumps(cur));print(json.dumps({k:a(v) for k,v in cur.items()},ensure_ascii=False))
