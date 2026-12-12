# ダルマさんが「ログを見て」と言ったとき：GitHub の reports 枝から、いちばん新しい不具合の報告を読む。
# usage（リポジトリ直下で）: python3 tools/readlog.py [件数=1]
#   報告を表示し、ゲームの状態（_save.json）があれば /tmp/cb_report_save.json に書き出す。
# Gist に送られたとき（鍵に CB への書き込みの許可がないとき）: python3 tools/readlog.py gist 番号
import subprocess, sys, json
def sh(c): return subprocess.run(c, shell=True, capture_output=True, text=True).stdout
if len(sys.argv) > 2 and sys.argv[1] == 'gist':
    j = json.loads(sh('gh api gists/' + sys.argv[2])); files = {k: v['content'] for k, v in j['files'].items()}; names = sorted(files)
    get = lambda n: files[n]
else:
    sh('git fetch -q origin reports:refs/remotes/origin/reports 2>/dev/null || git fetch -q origin reports')
    names = sorted(n.split('/')[-1] for n in sh('git ls-tree --name-only origin/reports reports/').split())
    get = lambda n: sh('git show origin/reports:reports/' + n)
n = int(sys.argv[1]) if len(sys.argv) > 1 and sys.argv[1].isdigit() else 1
for k in [x for x in names if x.endswith('.txt')][-n:]:
    print('=====', k); print(get(k))
    sk = k[:-4] + '_save.json'
    if sk in names: open('/tmp/cb_report_save.json', 'w').write(get(sk)); print('ゲームの状態 →', '/tmp/cb_report_save.json')
