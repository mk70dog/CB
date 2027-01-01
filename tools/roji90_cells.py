# 路地の盤のマスと壁を図面の表（roji_plan.py）から作る。python3 tools/roji90_cells.py && node tools/roji90_map.js（確かめるだけ。本体に入れるときは put を付ける）。絵は python3 tools/roji90_art.py b23.jpg
import json, sys; sys.argv = sys.argv[:1]
from roji_plan import *
OBJ = {(r, c): (n, h) for n, c, r, h in OB}; BU = set()
for m, r, a in BUSH: # 植え込みは、いちばん近い1マス
  x, y = 13.5 + 18 * m, Y(r); BU.add(min(((rr, c) for rr in range(ROWS) for c in range(COLS)), key=lambda z: (hexc(z[1], z[0])[0] - x) ** 2 + (hexc(z[1], z[0])[1] - y) ** 2))
def cell(r, c):
  x, y = hexc(c, r); I = lambda a, b, C, d: X(a) < x < X(C) and Y(b) < y < Y(d)
  if any(I(*z) for z in ROOF): return ['neighbor', '町家の屋根', '町家の屋根', 'tall', 0]
  if I(*YASHIRO): return ['garden', 'おいなりさんの社', 'おいなりさんの社', 'tall', 0]
  if (r, c) == (24, 17): return ['doma', '薪', '薪', 'low', 0] # 薪と木箱にかこまれて入れない角
  if (r, c) in BU: return ['garden', '植え込み', '植え込み', 'low', 0]
  n, ar = next(((n, a) for n, a, *z, _ in RM if I(*z)), None) or ('表の通り' if r >= 40 else '宿の前の通り' if 3 <= r < 6 else '辻' if 17 <= r < 22 and x > X(27) else '路地', 'street')
  n = {'宿': '宿の玄関', '店': '閉まった店', '店の上がり': '閉まった店', '酒屋': '酒屋の土間'}.get(n, n); o = OBJ.get((r, c)); return [ar, o[0], o[0], o[1], 0] if o else [ar, n, None, None, 1]
if __name__ == '__main__':
  T = {'d': 'door', 's': 'shoji', 'g': 'window', 'o': 'open'}
  L = [['wall', a, b, c, d, [(T[k], p, e) for k, p, e in ops(o)]] for a, b, c, d, o in WL]
  json.dump({'H': [cell(r, c) if c < COLS else ['void', '盤の外', None, None, 0] for r in range(ROWS) for c in range(31)], 'L': L, 'W': W, 'HH': H, 'cols': COLS, 'rows': ROWS}, open('/tmp/roji_cells.json', 'w'), ensure_ascii=False)
