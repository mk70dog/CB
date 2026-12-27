# 札の案の組み合わせを vs_flee.js に全部かけて、どの相手の手にも強い案を上から出す：python3 tools/vs_sweep.py 盤.json 相手の手.json '{"5":["…","…"],…}' [回数]
import json,sys,itertools,subprocess,re
from concurrent.futures import ThreadPoolExecutor
F,FO,C=sys.argv[1],open(sys.argv[2]).read(),json.loads(sys.argv[3]);n=sys.argv[4] if len(sys.argv)>4 else '16'
P=[dict(zip(C,x)) for x in itertools.product(*C.values())];h=(len(P)+1)//2
def run(L): return subprocess.run(['node','tools/vs_flee.js',F,FO,json.dumps(L),n],capture_output=True,text=True).stdout.strip().split('\n') if L else []
with ThreadPoolExecutor(2) as e: R=[y for x in e.map(run,(P[:h],P[h:])) for y in x if '勝' in y]
def sc(r):
  w=[int(x) for x in re.findall(r'勝(\d+)%',r)];g=[float(x) for x in re.findall(r'与([\d.]+)',r)];d=[float(x) for x in re.findall(r'受([\d.]+)',r)];return sum(w)/len(w)+3*sum(g)/len(g)-6*sum(d)/len(d)
for s,p,r in sorted(((sc(r),json.dumps(p,ensure_ascii=False),r) for p,r in zip(P,R)),reverse=True)[:8]:print(round(s,1),p,re.sub(r'^\d+ ','',r))
