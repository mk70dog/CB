# 長屋の新しい盤のマスと壁を図面の表（nagaya2_plan.py）から作る。python3 tools/nagaya2_cells.py && node tools/nagaya2_map.js（確かめるだけ。本体に入れるときは put を付ける）
import json, sys; sys.argv = sys.argv[:1]
from nagaya2_plan import *
OBJ = {(r, q): (n, h) for n, q, r, h in OB}
def cell(r, q):
  x, y = hexc(q, r); I = lambda a, b, c, d: X(a) < x < X(c) and Y(b) < y < Y(d)
  if any(I(*z) for z in ROOF): return ['neighbor', '長屋の屋根', '長屋の屋根', 'tall', 0]
  n, ar = next(((n, a) for n, a, *z, _ in RM if I(*z)), None) or next(((n, a) for n, a, *z in OUT if I(*z)), ('路地', 'street'))
  ar = {'yu': 'garden', 'arai': 'wood'}.get(ar, ar) # 湯船（走れない・水音）・洗い場
  if n in ('路地', '井戸端') and any(X(a) + 8 < x < X(c) - 8 and Y(b) < y < Y(d) for a, b, c, d in DOBU): n = 'どぶ板'
  o = OBJ.get((r, q)); return [ar, o[0], o[0], o[1], 0] if o else [ar, n, None, None, 1]
if __name__ == '__main__':
  T = {'d': 'door', 's': 'shoji', 'g': 'window', 'o': 'open'} # 段は図面の番号（盤の段＝r−4）
  L = [['wall', a, b, c, d, [(T[k], p, q) for k, p, q in ops(o)]] for a, b, c, d, o in WL] + [['window', a, b, c, d, []] for a, b, c, d in RAIL]
  json.dump({'H': [cell(r, q) for r in range(4, ROWS + 4) for q in range(COLS)], 'L': L, 'W': W, 'HH': H, 'cols': COLS, 'rows': ROWS}, open('/tmp/nagaya2_cells.json', 'w'), ensure_ascii=False)
