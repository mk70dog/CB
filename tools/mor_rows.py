# v403：剣客札の「胆力」の升の上端を絵から測って、app.js の MORY を作り直す（札を作り直したら流す）。
#   python3 tools/mor_rows.py  → app.js の const MORY = {...} を書き換える
import glob, json, re
import numpy as np
from PIL import Image
out = {}
for f in sorted(glob.glob('pc/*.jpg')):
  k = f.split('/')[-1][:-4]
  if not re.fullmatch(r'[a-z]{2}\d{2}', k): continue
  a = np.asarray(Image.open(f).convert('RGB')).astype(int)
  red = (a[..., 0] - a[..., 1] > 50) & (a[..., 0] - a[..., 2] > 50)
  ys = np.where(red[650:850, 166:176].any(1))[0] + 650   # 2つ目の升の左の縁
  runs, s, p = [], ys[0], ys[0]
  for y in ys[1:]:
    if y != p + 1: runs.append((s, p)); s = y
    p = y
  runs.append((s, p)); runs = [r for r in runs if 28 <= r[1] - r[0] <= 46]
  if runs: out[k] = int(runs[-1][0])
m = {k: v for k, v in out.items() if v != 752}
p = 'app.js'; s = open(p).read()
s = re.sub(r'const MORY = \{[^}]*\};', 'const MORY = ' + json.dumps(m, separators=(',', ':')) + ';', s)
open(p, 'w').write(s); print(out)
