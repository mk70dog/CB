# Claude との対戦（v449）。ダルマさんが「手番」と言ったら：
#   python3 tools/vs.py                 いちばん新しい対局の、まだ答えていない巡の盤を書き出す
#   python3 tools/vs.py put '<札JSON>' ['ひとこと']   札を確かめて logs 枝の vs/<対局>/tNN_c.json に置く（アプリが取りに来る）
#   python3 tools/vs.py try '<案1>' ['<案2>' ...]    札を出す前に、相手のいろいろな手とぶつけて試す（tools/vs_try.js。v482）
#   python3 tools/vs.py try auto                     プログラムが案を作って試し、上位5つを出す（v483）
#   python3 tools/vs.py order '<作戦JSON>' ['ひとこと']  v549「アプリAI＋クロード」の作戦を置く（{"本間":{"go":"BE12"}}。命令は orders.js）
#   python3 tools/vs.py draw ['<札の案>']            盤を絵にする（/tmp/vs/board.png。見える所・相手から見える所・案で動いたあと）
import subprocess, sys, os, json, re
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def sh(c, b=False): return subprocess.run(c, shell=True, capture_output=True, text=not b, cwd=R).stdout
sh('git fetch -q --depth=1 origin +logs:refs/remotes/origin/logs 2>/dev/null || git fetch -q --depth=1 origin logs')
files = [f for f in sh('git ls-tree -r --name-only origin/logs logs/vs/').split() if f.endswith('.json')]
if not files: sys.exit('対局がまだありません')
gid = sorted({f.split('/')[2] for f in files}, key=lambda g: g[g.find('-2') + 1:] if '-2' in g else g)[-1]; mine = sorted(f for f in files if f.split('/')[2] == gid)
ss = [f for f in mine if f.endswith('_s.json')]; last = ss[-1]; t = re.search(r't(\d+)_s', last).group(1)
cfile = last.replace('_s.json', '_c.json'); os.makedirs('/tmp/vs', exist_ok=True); loc = f'/tmp/vs/{gid}_t{t}_s.json'
def opened(txt): # v721：相手の手札と山は送られてこない。まだ出していない札を混ぜて、仮の手札・山にする（試しの計算用）。前の版のデータは、見てはいけない欄を消す
    import random
    try: b = json.loads(txt)
    except Exception: return txt
    s = b['st']; [s.pop(k, None) for k in ('repSig', 'lastPl', 'rep', 'srch', 'found')]; me = b['claude']; F = s.get('fudaOpen')
    if F is None and s.get('fuda'): F = {k: dict(u=f['u'], log=f['log'], **({'h': f['h']} if k == me else {})) for k, f in s['fuda'].items()}
    if F:
        s['fuda'] = {}
        for k, f in F.items():
            R = [1, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 6]
            for c in f['u'] + f.get('h', []): R.remove(c)
            random.Random(b['gid'] + str(b['turn']) + k).shuffle(R); h = f.get('h'); 
            if h is None: h, R = R[:3], R[3:]
            s['fuda'][k] = dict(d=R, h=h, u=f['u'], log=f['log'], n=1)
        s['fudaGuess'] = 'tosa' if me == 'mima' else 'mima'
    return json.dumps(b, ensure_ascii=False)
open(loc, 'w').write(opened(sh(f'git show origin/logs:{last}')))
if len(sys.argv) > 1 and sys.argv[1] == 'draw':
    print(sh(f"python3 tools/vs_draw.py {loc} '{sys.argv[2] if len(sys.argv) > 2 else ''}' /tmp/vs/board.png"))
elif len(sys.argv) > 1 and sys.argv[1] == 'try':
    # v482：ダルマさんの手の帳面（いままでの対局で出した札）を作って、試すときに混ぜる
    os.makedirs('/tmp/vs/all', exist_ok=True)
    for f in files:
        if f.endswith('_s.json'):
            g, tt = f.split('/')[2], re.search(r't(\d+)_s', f).group(1); p = f'/tmp/vs/all/{g}_t{tt}_s.json'
            if not os.path.exists(p) or p.endswith(f'_t{t}_s.json'): open(p, 'w').write(sh(f'git show origin/logs:{f}'))
    open('/tmp/vs/book.json', 'w').write(sh('node tools/vs_book.js /tmp/vs/all'))
    r = subprocess.run(['node', R + '/tools/vs_try.js', loc] + sys.argv[2:], capture_output=True, text=True, env=dict(os.environ, VS_BOOK='/tmp/vs/book.json')); print(r.stdout, r.stderr[-800:])
elif len(sys.argv) > 1 and sys.argv[1] in ('put', 'order'):
    # v549：order＝「アプリAI＋クロード」の作戦（{"駒の名": 命令}）。書かない駒は前の命令のまま
    isord = sys.argv[1] == 'order'; plans = json.loads(sys.argv[2]); say = sys.argv[3] if len(sys.argv) > 3 else ''
    if isord:
        chk = "global.MAPDATA=require('./mapdata_node.js');const E=require('./engine.js');const O=require('./orders.js')(E);const b=JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'));const bad=O.check(b.st,b.claude,JSON.parse(process.argv[2]));if(bad.length){console.log(bad.join('\\n'));process.exit(1)}console.log('作戦は正しい')"
        r = subprocess.run(['node', '-e', chk, loc, json.dumps(plans)], capture_output=True, text=True, cwd=R); print(r.stdout, r.stderr[-500:])
        if r.returncode: sys.exit('作戦にまちがいがあるので、置きませんでした')
    else:
        r = subprocess.run(['node', R + '/tools/vs_show.js', loc, json.dumps(plans)], capture_output=True, text=True); print(r.stdout, r.stderr)
        if r.returncode: sys.exit('札がルールに合わないので、置きませんでした')
    if cfile in files: sys.exit('この巡の札はもう置いてあります')
    body = json.dumps({'gid': gid, 'turn': int(t), ('orders' if isord else 'plans'): plans, 'say': say}, ensure_ascii=False); open('/tmp/vs/c.json', 'w').write(body)
    blob = sh('git hash-object -w /tmp/vs/c.json').strip(); env = 'GIT_INDEX_FILE=/tmp/vs/idx'
    sh(f'{env} git read-tree origin/logs && {env} git update-index --add --cacheinfo 100644,{blob},{cfile}')
    tree = sh(f'{env} git write-tree').strip(); cm = sh(f'git commit-tree {tree} -p origin/logs -m "Claude の札 {gid} {t}巡目"').strip()
    out = subprocess.run(f'git -c push.negotiate=true push origin {cm}:refs/heads/logs', shell=True, capture_output=True, text=True, cwd=R)
    print(out.stdout[-300:], out.stderr[-300:]); print('置きました' if out.returncode == 0 else '置けませんでした')
else:
    print(f'{last}' + ('（この巡はもう答えた）' if cfile in files else ''))
    print(sh(f'node tools/vs_show.js {loc}'))
    try:
        sj = json.load(open(loc)).get('strat')
        B = json.load(open(loc)); dz = (B['st'].get('deploy') or {}).get(B['claude'])
        if sj and B['turn'] == 1 and dz: print('== はじめの巡：作戦に "配置":{"駒の名":"マス"} を入れると置き直せる。置ける所 ' + str(len(dz)) + 'マス（python3 tools/vs.py draw で見る）')
        if sj: print('== アプリAI＋クロード：作戦を決める巡（' + sj.get('why', '') + '）。いまの作戦：' + json.dumps(sj.get('orders', {}), ensure_ascii=False) + '\n   出すのは python3 tools/vs.py order \'{"駒の名":命令}\' \'ひとこと\'（書かない駒は前の命令のまま）')
    except Exception as e: pass
