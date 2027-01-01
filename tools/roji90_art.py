# 路地の盤の絵：上（art/roji90_n_src.jpg）と下（art/roji90_s_src.jpg）をつなぎ、夜の暗さと立体の壁をかける。python3 tools/roji90_art.py 出力.jpg [ア・イ・ウ]
import sys; OUT = sys.argv[1]; LV = sys.argv[2] if len(sys.argv) > 2 else 'イ'; sys.argv = sys.argv[:1]
import cv2, numpy as np; from pathlib import Path; from types import SimpleNamespace; from PIL import Image
import nagaya2_art as NA, roji_plan as q, kabe90
RT = Path(__file__).resolve().parent.parent; P = 2.5; BW, BH = 1855, round(q.H * P); u = lambda v: int(round(v * P))
A = cv2.imread(str(RT / 'art/roji90_n_src.jpg')); f = RT / 'art/roji90_s_src.jpg'; B = cv2.resize(cv2.imread(str(f)), (BW, 2320), interpolation=cv2.INTER_CUBIC)
B[1644:1680, 299:491] = B[1644:1680, 491:683] # 満室の宿の障子を壁に（ダルマさん 2027-01-01 09:52）
C = np.zeros((BH, BW, 3), np.float32); T = BH - 2320; C[T:] = B; y1 = 2290; w = np.ones(2320, np.float32); w[y1 - 60:y1] = np.linspace(1, 0, 60); w[y1:] = 0; w = w[:, None, None]; C[:2320] = A * w + C[:2320] * (1 - w); C = cv2.cvtColor(np.clip(C, 0, 255).astype(np.uint8), cv2.COLOR_BGR2RGB)
# 入れないマスと絵がずれていた物を、マスのまん中へ動かす（ダルマさん 2027-01-01 16:40「樽のマスがズレている」）。(絵の左上・右下, 動かす量, あとを埋める床の場所までのずれ, 丸いか)
def move(x0, y0, x1, y1, dx, dy, fx, fy, rd, keep=0):
  S = C.copy(); h, w = y1 - y0, x1 - x0; m = np.zeros((h, w), np.float32)
  if rd: cv2.ellipse(m, (w // 2, h // 2), (w // 2 - 5, h // 2 - 5), 0, 0, 360, 1, -1)
  else: m[4:-4, 4:-4] = 1
  m = cv2.GaussianBlur(m, (0, 0), 2)[..., None]
  if not keep: # あとは、影のぶんまで広めに床で埋める
    e = 20; X0, Y0, X1, Y1 = x0 - e * (x0 > 200 and rd), y0 - e, x1 + e, y1 + e; M = np.zeros((Y1 - Y0, X1 - X0), np.float32)
    if rd: cv2.ellipse(M, (M.shape[1] // 2, M.shape[0] // 2), (M.shape[1] // 2 - 6, M.shape[0] // 2 - 6), 0, 0, 360, 1, -1)
    else: M[e - 2:-e + 8, 0:-6] = 1
    M = cv2.GaussianBlur(M, (0, 0), 3)[..., None]; C[Y0:Y1, X0:X1] = (S[Y0 + fy:Y1 + fy, X0 + fx:X1 + fx] * M + C[Y0:Y1, X0:X1] * (1 - M)).astype(np.uint8)
  C[y0 + dy:y1 + dy, x0 + dx:x1 + dx] = (S[y0:y1, x0:x1] * m + C[y0 + dy:y1 + dy, x0 + dx:x1 + dx] * (1 - m)).astype(np.uint8)
q.AT[8, 35] = q.hexc(8, 35); q.AT[3, 15] = q.hexc(3, 15)
move(717, 2756, 803, 2844, 61, 0, 0, -140, 1) # 天水桶 AJ9
move(268, 1208, 362, 1274, 57, 0, 102, 0, 0) # 長持 P4
move(1479, 1911, 1543, 1968, 60, 0, 0, 0, 0, 1) # 薪 Y18（束を壁ぎわまで足す）
move(213, 2325, 305, 2420, 20, -39, -104, -6, 1) # 植え込み AD3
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
import os
from yomichi import yomichi # v944：怪しい夜道（闇と夜霧）
C = np.asarray(kabe90.walls(Image.fromarray(C), qq, P, q.HS, .46, obj=ob).convert('RGB')); Image.fromarray(yomichi(C, P)).save(OUT, quality=90)
# v945：動く霧（kiri.js）のための、霧のない絵 b23k.jpg と、霧の出る所 parts/kiri_m.png（4分の1の大きさ）
if os.path.basename(OUT) == 'b23.jpg':
  K, W = yomichi(C, P, parts=True); Image.fromarray(K).save(OUT[:-7] + 'b23k.jpg', quality=88); w = cv2.resize(W, (round(BW / 4), round(BH / 4)), interpolation=cv2.INTER_AREA)
  Image.merge('LA', (Image.new('L', w.shape[::-1], 255), Image.fromarray((w * 255).astype(np.uint8)))).save(OUT[:-7] + 'parts/kiri_m.png', optimize=True)
