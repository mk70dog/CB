# 路地の盤の絵：上（art/roji90_n_src.jpg）と下（art/roji90_s_src.jpg）をつなぎ、夜の暗さと立体の壁をかける。python3 tools/roji90_art.py 出力.jpg [ア・イ・ウ]
import sys; OUT = sys.argv[1]; LV = sys.argv[2] if len(sys.argv) > 2 else 'イ'; sys.argv = sys.argv[:1]
import cv2, numpy as np; from pathlib import Path; from types import SimpleNamespace; from PIL import Image
import nagaya2_art as NA, roji_plan as q, kabe90
RT = Path(__file__).resolve().parent.parent; P = 2.5; BW, BH = 1855, round(q.H * P); u = lambda v: int(round(v * P))
A = cv2.imread(str(RT / 'art/roji90_n_src.jpg')); f = RT / 'art/roji90_s_src.jpg'; B = cv2.resize(cv2.imread(str(f)), (BW, 2320), interpolation=cv2.INTER_CUBIC)
B[1644:1680, 299:491] = B[1644:1680, 491:683] # 満室の宿の障子を壁に（ダルマさん 2027-01-01 09:52）
C = np.zeros((BH, BW, 3), np.float32); T = BH - 2320; C[T:] = B; y1 = 2290; w = np.ones(2320, np.float32); w[y1 - 60:y1] = np.linspace(1, 0, 60); w[y1:] = 0; w = w[:, None, None]; C[:2320] = A * w + C[:2320] * (1 - w); C = cv2.cvtColor(np.clip(C, 0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB)
# 使い込んだ床・瓦・木の道具（furubi）。盤のマスを本体に入れるまでは、図面の表からここで作る
import furubi as FB
def cell(c, r):
  if c >= q.COLS: return None
  x, y = q.hexc(c, r); n = next((n for n, C_, R_, h in q.OB if (C_, R_) == (c, r)), '')
  if any(q.X(a) < x < q.X(e) and q.Y(b) < y < q.Y(d) for a, b, e, d in q.ROOF): return ['roof', '屋根', '']
  z = next((z for z in q.RM if q.X(z[2]) < x < q.X(z[4]) and q.Y(z[3]) < y < q.Y(z[5])), None); return [z[1], z[0], n] if z else ['street', '路地', n]
FB.md('f1'); FB._MD['roji'] = {'H': [cell(c, r) for r in range(q.ROWS) for c in range(31)], 'G': []}
_m = FB.masks
def masks(C, P, f, wall): # 床の見分けは、図面の四角どおりに（マスで見ると、段差のふちに塗り残しが出る）
  T, B, D, no = _m(C, P, f, wall); R = lambda ks: sum((cv2.rectangle(np.zeros(T.shape, np.uint8), (u(q.X(z[2])), u(q.Y(z[3]))), (u(q.X(z[4])) - 1, u(q.Y(z[5])) - 1), 1, -1) for z in q.RM if z[1] in ks), np.zeros(T.shape, np.uint8)).clip(0, 1)
  t = R(('tatami',)); T = T & t; return T, (R(('wood', 'engawa')) | (t & (1 - T))).astype(np.uint8), R(('doma',)), no
FB.masks = masks
C = cv2.cvtColor(C, cv2.COLOR_RGB2BGR); C = FB.age(C, P, 'roji', .8); C = FB.props(FB.roofs(C, P, 'roji'), P, 'roji'); C = cv2.cvtColor(C, cv2.COLOR_BGR2RGB)
yy, xx = np.mgrid[0:BH:4, 0:BW:4].astype(np.float32); xx /= P; yy /= P; ins = np.zeros(xx.shape, np.float32); g = lambda x, y, s: np.exp(-((xx - x) ** 2 + (yy - y) ** 2) / (s * s)); lit = ins.copy(); IN = lambda z, e=0: (xx > q.X(z[2]) - e) & (xx < q.X(z[4]) + e) & (yy > q.Y(z[3]) - e) & (yy < q.Y(z[5]) + e)
for z in q.RM:
  if z[1] != 'garden': ins[IN(z)] = 1
for m, r in q.LAMP: lit = np.maximum(lit, g(13.5 + 18 * m, q.Y(r), 74) * (1 - ins))
for a, b, c, d in q.ROOF: lit[(xx > q.X(a) - 3) & (xx < q.X(c) + 3) & (yy > q.Y(b)) & (yy < q.Y(d))] = 0 # 屋根には届かない
# 行灯：壁でなく段差だけでつながる床まで（HL＝灯りの届く四角。もとの m）
HL = [(10, 0, 22, 3), (22, 0, 31, 3), (27, 13, 35, 18), (23, 23, 35, 26)]
for m, r in q.ANDON: x, y = 13.5 + 18 * m, q.Y(r); h = next((a - q.SH, b, c - q.SH, d) for a, b, c, d in HL if a <= m + q.SH <= c and b <= r <= d); lit = np.maximum(lit, g(x, y, 100) * IN((0, 0, *h), 2))
up = lambda a: cv2.resize(cv2.blur(a, (3, 3)), (BW, BH)); C = NA.dark(C, LV, (up(lit), up(ins)))
ob = []
for n, c, r, h in q.OB:
  x, y = q.AT[c, r]; a, b = (15.5, 15.5) if n == 'かまど' else (17.5, 11.5) if n in q.BOX - {'酒樽'} else (16, 16); ob.append((n if n in q.BOX - {'酒樽'} else '桶', x - a, y - b, x + a, y + b) if n != '箪笥' else (n, 476, 514, 496, 557))
qq = SimpleNamespace(**{k: getattr(q, k) for k in ('X', 'Y', 'WL', 'ops', 'hexc', 'ANDON', 'LAMP')}, OB=[])
kabe90.walls(Image.fromarray(C), qq, P, q.HS, .46, obj=ob).save(OUT, quality=90)
