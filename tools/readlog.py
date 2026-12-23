# ダルマさんが「ログを見て」と言ったとき：GitHub の logs 枝から、いちばん新しいシステムログを読む。
# usage（リポジトリ直下で）: python3 tools/readlog.py [件数=1]
#   logs/日時_v版/ の log.txt を表示。save.json（ゲームの状態）と shot*.jpg（スクリーンショット）は /tmp/cb_logs/日時_v版/ に書き出す（画像は Read で見る）。
import subprocess, sys, os
def sh(c, b=False): return subprocess.run(c, shell=True, capture_output=True, text=not b).stdout
sh('git fetch -q --depth=1 origin +logs:refs/remotes/origin/logs 2>/dev/null || git fetch -q origin logs')
dirs = sorted(d.split('/')[-1] for d in sh('git ls-tree --name-only origin/logs logs/').split() if d.split('/')[-1][:2] == '20') # learn・vs は除く
n = int(sys.argv[1]) if len(sys.argv) > 1 and sys.argv[1].isdigit() else 1
for d in dirs[-n:]:
    print('=====', d); files = sh(f'git ls-tree --name-only origin/logs logs/{d}/').split()
    out = f'/tmp/cb_logs/{d}'; os.makedirs(out, exist_ok=True)
    for f in files:
        name = f.split('/')[-1]
        if name == 'log.txt': print(sh(f'git show origin/logs:{f}'))
        else: open(f'{out}/{name}', 'wb').write(sh(f'git show origin/logs:{f}', True)); print('→', f'{out}/{name}')
