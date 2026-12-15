# 襖・障子の部品を絵の線に合わせるため、mapdata の襖の線（G の shoji）ごとに、絵の上の本当の線までのずれ（線に直角の向き、盤の座標）を測って GO に入れる
# python3 tools/door_align.py
import json, math
import numpy as np
from PIL import Image
P = 'mapdata_node.js'; M = json.loads(open(P).read()[len('module.exports='):])
IMG = {'f1': 'b1.jpg', 'f2': 'b2.jpg', 'f4': 'b4.jpg'}
for f, img in IMG.items():
  if f not in M: continue
  a = np.asarray(Image.open(img).convert('L')).astype(np.float32); H, W = a.shape; s = W / 764
  GO = []
  for g in M[f]['G']:
    if g[0] != 'shoji': GO.append(0); continue
    x1, y1, x2, y2 = g[1:5]; L = math.hypot(x2 - x1, y2 - y1); nx, ny = -(y2 - y1) / L, (x2 - x1) / L
    best = (1e9, 0)
    for d in np.arange(-15, 15.1, 1):
      v = []
      for t in np.linspace(.1, .9, 24):
        px, py = (x1 + (x2 - x1) * t + nx * d) * s, (y1 + (y2 - y1) * t + ny * d) * s
        if 0 <= px < W and 0 <= py < H: v.append(a[int(py), int(px)])
      if v:
        m = float(np.mean(v)) + abs(d) * .6   # 近い方を少しだけ優先
        if m < best[0]: best = (m, float(d))
    GO.append(best[1])
  # 自動で合わない線を手で直す：八木邸の式台の北の線（y=761.5 → 絵は 757.6）
  if f == 'f4':
    for gi, g in enumerate(M[f]['G']):
      if g[0] == 'shoji' and g[2] == g[4] and abs(g[2] - 761.54) < 1: GO[gi] = -4
  M[f]['GO'] = GO; print(f, [round(x) for x in GO if x])
js = json.dumps(M, ensure_ascii=False, separators=(',', ':'))
open(P, 'w').write('module.exports=' + js); open('mapdata.js', 'w').write('const MAPDATA=' + js + ';')
