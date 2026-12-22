#!/usr/bin/env python3
# v617：iPad から logs 枝の logs/learn/ に送られた対局の記録を、learn.json（main）にまとめる。
#   python3 tools/learn.py        … まとめて learn.json を書く（場面ごとに新しい 40 局まで）
#   python3 tools/learn.py list   … 場面ごとの局数と勝ち負けを見る
# アプリは始めるときに learn.json と iPad の記録を読み、ゲームの AI が学ぶ（engine.js の learnPlan）。
import json, subprocess, sys, collections
def sh(*a): return subprocess.run(a, capture_output=True, text=True).stdout
subprocess.run(['git', 'fetch', '-q', 'origin', 'logs:refs/remotes/origin/logs'])
names = [n for n in sh('git', 'ls-tree', '-r', '--name-only', 'origin/logs', 'logs/learn/').split('\n') if n.endswith('.json')]
recs = {}
try:
    for r in json.load(open('learn.json')): recs[r.get('id')] = r
except Exception: pass
for n in names:
    try:
        r = json.loads(sh('git', 'show', 'origin/logs:' + n)); recs[r.get('id') or n] = r
    except Exception as e: print('読めない', n, e)
by = collections.defaultdict(list)
for r in recs.values():
    if r.get('kind') and r.get('tr'): by[r['kind']].append(r)
out = []
for k, a in by.items(): a.sort(key=lambda r: r.get('at', 0)); out += a[-40:]
if len(sys.argv) > 1 and sys.argv[1] == 'list':
    for k, a in sorted(by.items()): print(k, len(a), dict(collections.Counter(r.get('win') for r in a)))
else:
    json.dump(out, open('learn.json', 'w'), ensure_ascii=False, separators=(',', ':')); print('learn.json', len(out), '局', {k: len(a) for k, a in by.items()})
