# 祇園の盤のマスと壁を図面の表（gion90_plan.py）から作る。python3 tools/gion90_cells.py && node tools/gion90_map.js（確かめるだけ。本体に入れるときは put を付ける）
import json, sys; sys.argv = sys.argv[:1]
from gion90_plan import *
OBJ = {(r, q): (n, h) for n, q, r, h in OB}
def cell(r, q):
  x, y = hexc(q, r); I = lambda a, b, c, d: X(a) < x < X(c) and Y(b) < y < Y(d)
  if any(I(*z) for z in ROOF): return ['neighbor', '町家の屋根', '町家の屋根', 'tall', 0]
  n, ar = next(((n, a) for n, a, *z, _ in RM if I(*z)), None) or next(((n, a) for n, a, *z in OUT if I(*z)), ('路地', 'street'))
  if ar == 'water': ar = 'garden'
  o = OBJ.get((r, q)); return [ar, o[0], o[0], o[1], 0] if o else [ar, n, None, None, 1]
if __name__ == '__main__':
  T = {'d': 'door', 's': 'shoji', 'g': 'window', 'o': 'open'}
  L = [['wall', a, b, c, d, [(T[k], p, q) for k, p, q in ops(o)]] for a, b, c, d, o in WL] + [['window', a, b, c, d, []] for a, b, c, d in RAIL]
  json.dump({'H': [cell(r, q) for r in range(ROWS) for q in range(COLS)], 'L': L, 'W': W, 'HH': H, 'cols': COLS, 'rows': ROWS}, open('/tmp/gion90_cells.json', 'w'), ensure_ascii=False)
