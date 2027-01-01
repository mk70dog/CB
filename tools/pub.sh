#!/bin/bash
# 版を公開する：bash tools/pub.sh 'v◯◯ ひとこと' '署名の行（そのチャットの Co-Authored-By と Claude-Session）'
# 一覧（sw.js・files.json）を作り直し、コミットして main に push する。ほかのチャットが先に上げていたら止まる
cd "$(dirname "$0")/.." || exit 1
pyc() { git checkout -q -- tools/__pycache__ 2>/dev/null; git clean -fdq tools/__pycache__; }
git fetch -q origin main; if [ -n "$(git log --oneline HEAD..origin/main)" ]; then echo 'ほかのチャットが先に上げている：'; git log --oneline HEAD..origin/main; exit 1; fi
pyc; git add -A; python3 tools/sw_list.py | tail -1; pyc; git add -A; git status --short
git commit -qm "$1

$2" && git -c push.negotiate=true push -q origin HEAD:main; git rev-parse HEAD origin/main
