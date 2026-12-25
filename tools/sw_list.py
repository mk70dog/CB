# sw.js の ALL（はじめに iPad に保存しておく物の一覧）と、files.json（全部のファイルの指紋）を作り直す。版を作るたびに実行する
# v525：アプリ更新は files.json の指紋を見て、変わった物だけ取り直す（log.js の appUpdate）
import glob, os, re, json, hashlib
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R)
IMG = ['b?.jpg', 'b1?.jpg', 'title.jpg', 'icon*.png', 'cards/*.jpg', 'rcard/*.jpg', 'fuda/*.png', 'pc/*.jpg', 'pt/*.jpg', 'sc/*.jpg', 'parts/*.png', 'parts/*.jpg']
CODE = ['index.html', 'mapdata.js', 'medit.js', 'engine.js', 'app.js', 'goal.js', 'net.js', 'log.js', 'vs.js', 'scen.js', 'bio.js', 'orders.js', 'learn.js', 'review.js', 'learn.json']
for f in re.findall(r"'([a-z]+\.js)'", re.search(r"\[('mapdata\.js'.*?)\]", open('index.html').read()).group(1)): assert f in CODE, 'CODE に足す：' + f # index.html で読む JS の入れ忘れを止める
fs = sorted(set(sum([glob.glob(p) for p in IMG], [])))
s = open('sw.js').read(); s = re.sub(r"const ALL = \[.*?\];", 'const ALL = ' + json.dumps(fs, ensure_ascii=False) + ';', s, flags=re.S)
open('sw.js', 'w').write(s)
man = {}
for f in CODE + fs:
  if os.path.exists(f): b = open(f, 'rb').read(); man[f] = [hashlib.sha256(b).hexdigest()[:12], len(b)]
json.dump(man, open('files.json', 'w'), ensure_ascii=False, separators=(',', ':'))
print(len(fs), 'files', sum(os.path.getsize(f) for f in fs) // 1024, 'KB', '/ files.json', len(man))
