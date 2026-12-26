# Claude との対戦（v449）。ダルマさんが「手番」と言ったら：
#   python3 tools/vs.py                 いちばん新しい対局の、まだ答えていない巡の盤を書き出す
#   python3 tools/vs.py put '<札JSON>' ['ひとこと']   札を確かめて logs 枝の vs/<対局>/tNN_c.json に置く（アプリが取りに来る）
#   python3 tools/vs.py check '<札JSON>'            決まりに合うかだけ見る（置かない）。確かめに put を使わない（2026-12-26、池田屋の8巡目で未完成の札を置いてしまった）
#   python3 tools/vs.py try '<案1>' ['<案2>' ...]    札を出す前に、相手のいろいろな手とぶつけて試す（tools/vs_try.js。v482）
#   python3 tools/vs.py try auto                     プログラムが案を作って試し、上位5つを出す（v483）
#   python3 tools/vs.py order '<作戦JSON>' ['ひとこと']  v549「アプリAI＋クロード」の作戦を置く（{"本間":{"go":"BE12"}}。命令は orders.js）
#   python3 tools/vs.py draw ['<札の案>']            盤を絵にする（/tmp/vs/board.png。見える所・相手から見える所・案で動いたあと）
#   python3 tools/vs.py say 'ひとこと'  /  why '種明かし' [巡]   v744：アプリの「クロードの独り言」に出す
#   python3 tools/vs.py eta <分>                       v757：アプリの「あと約◯分」を出し直す（考えが延びるとき）
#   python3 tools/vs.py wait [秒]                      v744「対局」：まだ答えていない盤が届くまで待つ（既定 560 秒）。終わりの記録（logs/learn）が増えたら「終わった」と出す
import subprocess, sys, os, json, re, time
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
def sh(c, b=False): return subprocess.run(c, shell=True, capture_output=True, text=not b, cwd=R).stdout
GK = lambda g: (re.search(r'\d{8}-\d{6}', g) or re.search(r'.*', g)).group(0) # 対局の名の「日付-時刻」で並べる（r956-20261227-… と 20261226-… をまぜても正しく）
sh('git fetch -q --depth=1 origin +logs:refs/remotes/origin/logs 2>/dev/null || git fetch -q --depth=1 origin logs')
if len(sys.argv) > 1 and sys.argv[1] == 'wait':
    came = False; lim = time.time() + float(sys.argv[2] if len(sys.argv) > 2 else 560); key = lambda f: GK(f.split('/')[2]); L0 = None
    while True:
        F = sh('git ls-tree -r --name-only origin/logs logs/vs/ logs/learn/').split(); L = {f for f in F if f.startswith('logs/learn/')}; V = [f for f in F if f.startswith('logs/vs/') and f.endswith('_s.json')]; new = max(V, key=lambda f: (key(f), f)) if V else ''
        if new and new.replace('_s.json', '_c.json') not in F: print('届いた ' + new, flush=True); came = True; break
        if L0 is not None and L - L0: print('対局が終わった ' + ' '.join(sorted(L - L0))); break
        L0 = L if L0 is None else L0
        if time.time() > lim: print('まだ届かない（いちばん新しい盤 ' + new + ' には答えずみ）'); break
        time.sleep(5); sh('git fetch -q --depth=1 origin +logs:refs/remotes/origin/logs')
    if not came: sys.exit() # 届いたときは、下で「届いた・考え中」の印を置いてから終わる
files = [f for f in sh('git ls-tree -r --name-only origin/logs logs/vs/').split() if f.endswith('.json')]
if not files: sys.exit('対局がまだありません')
gid = sorted({f.split('/')[2] for f in files}, key=GK)[-1]; mine = sorted(f for f in files if f.split('/')[2] == gid)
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
# v744：logs 枝へ、いくつかのファイルをまとめて置く（ほかの人が先に置いていたら、取り直してもう一度）
def push(fs, msg):
    env = 'GIT_INDEX_FILE=/tmp/vs/idx'
    for k in range(4):
        sh('git fetch -q --depth=1 origin +logs:refs/remotes/origin/logs'); sh(f'{env} git read-tree origin/logs')
        for n, (path, body) in enumerate(fs.items()):
            open(f'/tmp/vs/up{n}', 'w').write(body); blob = sh(f'git hash-object -w /tmp/vs/up{n}').strip(); sh(f'{env} git update-index --add --cacheinfo 100644,{blob},{path}')
        tree = sh(f'{env} git write-tree').strip(); cm = subprocess.run(['git', 'commit-tree', tree, '-p', 'origin/logs', '-m', msg], capture_output=True, text=True, cwd=R).stdout.strip()
        out = subprocess.run(f'git -c push.negotiate=true push origin {cm}:refs/heads/logs', shell=True, capture_output=True, text=True, cwd=R)
        if out.returncode == 0: return True
    print(out.stderr[-300:]); return False
mfile = f'logs/vs/{gid}/m.json'
def mur():
    try: return json.loads(sh(f'git show origin/logs:{mfile}'))
    except Exception: return {'items': []}
# v744：クロードの独り言（アプリの小さな窓に出る）。say＝考えている間のひとこと（自分の手はばらさない）、why＝札が開いた巡の種明かし（番号を省くとひとつ前の巡）
def murmur(k, text, tt=None):
    M = mur(); M['items'].append({'t': tt if tt else (int(t) - 1 if k == 'why' else int(t)), 'k': 'why' if k == 'why' else 'think', 'x': text}); M['items'] = M['items'][-40:]
    if cfile not in files: mark(M)
    print('独り言を置きました' if push({mfile: json.dumps(M, ensure_ascii=False)}, f'Claude の独り言 {gid} {t}巡目') else '置けませんでした')
# v757（ダルマさん 2026-12-27 00:55「今考え中！やあと何分ぐらい」→見本イ）：アプリに「届いた・考え中・あと何分」を出す。m.json の st＝{t:巡, s:考え始め, at:最後に動いた時, eta:できる見込み}（ミリ秒）
ETA0 = 3 # はじめの見込み（分）
def now_ms(): return int(time.time() * 1000)
def mark(M, minutes=None): # 盤を受け取った・見込みを変えた・ひとことを置いた
    st = M.get('st') or {}
    if st.get('t') != int(t): st = {'t': int(t), 's': now_ms(), 'eta': now_ms() + ETA0 * 60000}
    st['at'] = now_ms()
    if minutes is not None: st['eta'] = now_ms() + int(float(minutes) * 60000)
    M['st'] = st; return M
def seen():
    if cfile in files: return
    M = mur()
    if (M.get('st') or {}).get('t') != int(t): push({mfile: json.dumps(mark(M), ensure_ascii=False)}, f'Claude 受け取り {gid} {t}巡目'); print(f'（アプリに「考え中・あと約{ETA0}分」と出しました。延びるときは vs.py eta 分）')
if len(sys.argv) > 1 and sys.argv[1] == 'wait': seen(); sys.exit()
if len(sys.argv) > 1 and sys.argv[1] == 'eta':
    if cfile in files: sys.exit('この巡の札はもう置いてあります')
    print('見込みを出しました' if push({mfile: json.dumps(mark(mur(), sys.argv[2]), ensure_ascii=False)}, f'Claude の見込み {gid} {t}巡目') else '置けませんでした'); sys.exit()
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
elif len(sys.argv) > 1 and sys.argv[1] in ('say', 'why'): murmur(sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else None)
elif len(sys.argv) > 1 and sys.argv[1] in ('put', 'order', 'check'):
    # v549：order＝「アプリAI＋クロード」の作戦（{"駒の名": 命令}）。書かない駒は前の命令のまま
    isord = sys.argv[1] == 'order'; plans = json.loads(sys.argv[2]); say = sys.argv[3] if len(sys.argv) > 3 else ''
    if isord:
        chk = "global.MAPDATA=require('./mapdata_node.js');const E=require('./engine.js');const O=require('./orders.js')(E);const b=JSON.parse(require('fs').readFileSync(process.argv[1],'utf8'));const bad=O.check(b.st,b.claude,JSON.parse(process.argv[2]));if(bad.length){console.log(bad.join('\\n'));process.exit(1)}console.log('作戦は正しい')"
        r = subprocess.run(['node', '-e', chk, loc, json.dumps(plans)], capture_output=True, text=True, cwd=R); print(r.stdout, r.stderr[-500:])
        if r.returncode: sys.exit('作戦にまちがいがあるので、置きませんでした')
    else:
        r = subprocess.run(['node', R + '/tools/vs_show.js', loc, json.dumps(plans)], capture_output=True, text=True); print(r.stdout, r.stderr)
        if r.returncode: sys.exit('札がルールに合わないので、置きませんでした')
    if sys.argv[1] == 'check': sys.exit('決まりに合っています（まだ置いていません）')
    if cfile in files: sys.exit('この巡の札はもう置いてあります')
    body = json.dumps({'gid': gid, 'turn': int(t), ('orders' if isord else 'plans'): plans, 'say': say}, ensure_ascii=False); open('/tmp/vs/c.json', 'w').write(body)
    M = mur(); M['ready'] = int(t)
    if say: M['items'] = (M['items'] + [{'t': int(t), 'k': 'say', 'x': say}])[-40:]
    print('置きました' if push({cfile: body, mfile: json.dumps(M, ensure_ascii=False)}, f'Claude の札 {gid} {t}巡目') else '置けませんでした')
else:
    seen()
    print(f'{last}' + ('（この巡はもう答えた）' if cfile in files else ''))
    print(sh(f'node tools/vs_show.js {loc}'))
    try:
        sj = json.load(open(loc)).get('strat')
        B = json.load(open(loc)); dz = (B['st'].get('deploy') or {}).get(B['claude'])
        if sj and B['turn'] == 1 and dz: print('== はじめの巡：作戦に "配置":{"駒の名":"マス"} を入れると置き直せる。置ける所 ' + str(len(dz)) + 'マス（python3 tools/vs.py draw で見る）')
        if sj: print('== アプリAI＋クロード：作戦を決める巡（' + sj.get('why', '') + '）。いまの作戦：' + json.dumps(sj.get('orders', {}), ensure_ascii=False) + '\n   出すのは python3 tools/vs.py order \'{"駒の名":命令}\' \'ひとこと\'（書かない駒は前の命令のまま）')
    except Exception as e: pass
