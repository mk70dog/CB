# vs.py try を何十通りもまとめて試し、1人ずつ札を替えて良い案を探す（2026-12-26 の r234 で使った）。先に python3 tools/vs.py try '{}' で /tmp/vs/ を作る。例：python3 tools/vs_climb.py '{"0":"ul do do","1":"ur gk","2":"bl men"}' 012,0 /tmp/vs/…_s.json
import json,subprocess,sys,itertools
F=sys.argv[3]
A0=['ul do T','ul do do','ul kote kote','ul T T T','fl T T T','fl do B','ur T T T','jo ul kesa','jo fl men','sl T T T','ge ul gk B','ge ul T T','sl do B','ul do B','ul kote B','ul T T B','ul do Y','tl T T T','fl kote B','ul kote T','fl do T','ul do kote','ul T do','ab men','ab kesa','ab B B','ab Y B','ab ul B','ab W B','ab fl B','ab jo B','tr tr ur','fl fl men','fr fl men','fl ul men','fr ur men','fl ul kesa B','fr ur kesa B','fl ur kesa','fl ul kote B','fr ur kote B','fl kesa W','fr kote B','fl kote B','ur ul kesa','ul B B','bl ab','tr B B B','tl B B B','ul men','ur men','fl men B','fr men B','ur kesa B','ul kesa B','ur men B','ul men B','ur men men','ul men men','ur kesa kesa','men men','kesa kesa','W W kesa','B B B B','Y B Y B','bl B B','fl B Y B','fr B Y B','fl kesa B','fr kesa B','jo ur men','ur kote B','fr men bl','W ur men B','W ul men B','B ur men B','W W W W','fr T T T','chu fr do','tr ur kesa','tl ul kesa','br tr W W','fr tr kesa','fr tr men','ur tr kesa B','ur tr men B']
A1=['fl T T T','fl fl T T','ul gk B','sl T T T','ul ul T','tl ul gk','fl ul gk','ab B B','ab Y B','ab T T','ab gk','ab chu do','fl gk B','fr gk B','fl ul gk','fr ur gk','fr ur gk B','fl T T T','fr T T T','bl ab','ur ur gk','ur gk gk','tl tl B B','fr fr T','B B B B','Y B Y B','bl B B B','Y B B','Y Y B','B Y B','B B Y','B B B','T T T','T T B','T B B','gk B','ul gk','ur gk','ur gk B','fl T T','fr T T','W T T','bl B B','br B B','bl br','ul T T','fl gk','fr gk','jo B Y','W W W','B T T','Y T T','Y gk','B gk','bl T T','ur T B','ul T B']
A2=['kesa','kesa B','men','bl kesa','br kesa','sr kesa','sl kesa','tl kesa','bl bl','B kesa','Y kesa','ab men','ab kesa','ab B B','ab B Y','ab Y B','ab ul men','ab chu do','ab W B','ab ge T','ab ge T','ab ul kesa','ab fl B','B ab B','W ab B','tl tl tl men','tl tl tl B','fr tr W B','ab sl B','ab T T','Y B B','Y Y B','B Y B','B B Y','B B B','men B','men Y','kesa B','kesa Y','kesa bl','men bl','bl B B','br B B','ul men','ur men','ul kesa','ul men B','ur men B','fl men','fr men','fl kesa','B men','Y men','Y kesa','B kesa','bl men','W men','W W W','ge T T','ge T B','sr B B','chu T T','chu B Y']
O={'0':A0,'1':A1,'2':A2}
def ev(L):
    r=subprocess.run(['python3','tools/vs_many.py',F],input=json.dumps(L),capture_output=True,text=True).stdout.strip().split('\n'); return [x for x in r if x and not x.startswith('-99')]
cur=json.loads(sys.argv[1])
for rd,ks in enumerate(sys.argv[2].split(',')):
    for k in ks:
        if k not in cur: continue
        R=ev([{**cur,k:o} for o in O[k]])
        if not R: print(k,'なし'); continue
        b=R[0]; print(k,*R[:3],sep='\n  ',flush=True)
        for p in b.split(' 傷')[0].split(' ',1)[1].split(' | '): cur[p[0]]=p[2:]
