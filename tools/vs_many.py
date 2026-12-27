import json,subprocess,sys,os,re
from concurrent.futures import ThreadPoolExecutor
L=sys.argv[1]
def a(t):
    m={'fl':{"c":"fwd","s":"l"},'fr':{"c":"fwd","s":"r"},'bl':{"c":"back","s":"l"},'br':{"c":"back","s":"r"},'B':{"c":"block"},'Y':{"c":"parry"},'T':{"c":"thrust"},'W':{"c":"wait"},'ab':{"c":"about"},'run':{"c":"run","s":"l"},'tl':{"c":"tl"},'tr':{"c":"tr"},'sl':{"c":"stepl"},'sr':{"c":"stepr"},'ul':{"c":"fumi","s":"l"},'ur':{"c":"fumi","s":"r"},'men':{"c":"cut","t":"面"},'kesa':{"c":"cut","t":"袈裟"},'do':{"c":"cut","t":"胴"},'kote':{"c":"cut","t":"小手"},'gk':{"c":"cut","t":"逆袈裟"},'jo':{"c":"stance","s":"上段"},'chu':{"c":"stance","s":"中段"},'ge':{"c":"stance","s":"下段"}}
    return [m[x] for x in t.split()]
def run(c):
    env=dict(os.environ,VS_BOOK='/tmp/vs/book.json'); r=subprocess.run(['node',os.path.join(os.path.dirname(os.path.abspath(__file__)),'vs_try.js'),L]+[json.dumps(x[1],ensure_ascii=False) for x in c],capture_output=True,text=True,env=env).stdout
    out=[]
    for b in re.split(r'\n案(?=\d+：)',r)[1:]:
        k=int(re.match(r'\d+',b)[0])-1; s=re.search(r'良い）(-?[\d.]+)',b)
        if not s: out.append((-99,c[k][0],b[:60])); continue
        n=re.findall(r'(\d+)%',b); out.append((round(float(s[1])*.4+int(n[5])*.1,2),c[k][0],f'傷{n[0]} 倒れ{n[1]} 横{n[2]} 背{n[3]} 当{n[4]} 倒す{n[5]}'))
    return out
C=json.load(sys.stdin); cs=[(' | '.join(f'{k}:{v}' for k,v in c.items()),{k:a(v) for k,v in c.items()}) for c in C]
h=(len(cs)+1)//2
with ThreadPoolExecutor(2) as p: R=sum(p.map(run,[x for x in (cs[:h],cs[h:]) if x]),[])
for r in sorted(R,reverse=True): print(*r)
