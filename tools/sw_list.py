# sw.js の ALL（はじめに iPad に保存しておく絵の一覧）を作り直す。絵を足したり消したりしたら実行する
import glob, os, re, json
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R)
fs = sorted(set(sum([glob.glob(p) for p in ['b?.jpg', 'b1?.jpg', 'title.jpg', 'icon*.png', 'cards/*.jpg', 'rcard/*.jpg', 'pc/*.jpg', 'pt/*.jpg', 'parts/*.png', 'parts/*.jpg']], [])))
s = open('sw.js').read(); s = re.sub(r"const ALL = \[.*?\];", 'const ALL = ' + json.dumps(fs, ensure_ascii=False) + ';', s, flags=re.S)
open('sw.js', 'w').write(s); print(len(fs), 'files', sum(os.path.getsize(f) for f in fs) // 1024, 'KB')
