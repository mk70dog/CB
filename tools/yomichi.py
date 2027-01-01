# 路地の盤を「怪しい夜道」にする（v944・ダルマさん 2027-01-01 19:46「怪しい夜道の雰囲気を演出する」→ 19:49「実施」・見本イ＝闇＋夜霧）。roji90_art.py が最後に呼ぶ。
# 灯りの届かない所を暗く青く（YAMI）、路地に霧をためる（KIRI）。提灯の玉・置き物には霧を薄く。霧の形は種で決まるので、作り直しても同じ
import numpy as np, cv2, roji_plan as q
YAMI = ((.60, .65, .78), (.56, .56, .66)) # 外・灯のない部屋の残し方（R,G,B）
KIRI, SEED = .44, (33, 21)
HL = [(10, 0, 22, 3), (22, 0, 31, 3), (27, 13, 35, 18), (23, 23, 35, 26)] # 行灯の光が届く四角（roji90_art.py と同じ）
def yomichi(rgb, P, parts=False): # parts＝True なら、霧のない絵と、霧の出る所の濃さ（0〜1）を返す（動く霧＝kiri.js 用・v945）
  A = rgb.astype(np.float32); BH, BW = A.shape[:2]; yy, xx = np.mgrid[0:BH, 0:BW].astype(np.float32); xx /= P; yy /= P; Z = np.zeros((BH, BW), np.float32); blur = lambda a, s: cv2.GaussianBlur(a, (0, 0), s)
  R = lambda z, e=0: (xx > q.X(z[0]) - e) & (xx < q.X(z[2]) + e) & (yy > q.Y(z[1]) - e) & (yy < q.Y(z[3]) + e); g = lambda x, y, s: np.exp(-((xx - x) ** 2 + (yy - y) ** 2) / (s * s))
  ins, gar, GI, roof, HH = (Z.copy() for _ in range(5))
  for z in q.RM:
    if z[1] == 'garden': gar[R(z[2:6], 4)] = 1; GI[R(z[2:6], -7)] = 1
    else: ins[R(z[2:6], 4)] = 1
  ins[gar > 0] = 0
  for z in q.ROOF: roof[R(z)] = 1
  for z in q.HS[:-1] + [(1, 20, 15, 31), (5, 13, 27, 18), (27, 31, 35, 36), (33, 11, 39, 13)]: HH[R(z, 5)] = 1
  lamp = [(13.5 + 18 * m, q.Y(r)) for m, r in q.LAMP]; out, ball, obj, inn = (Z.copy() for _ in range(4))
  for x, y in lamp: out = np.maximum(out, g(x, y, 66)); ball[np.hypot(xx - x, yy - y) < 11] = 1
  out *= (1 - ins) * (1 - roof); ball = blur(ball, 5)
  for m, r in q.ANDON: h = next((a - q.SH, b, c - q.SH, d) for a, b, c, d in HL if a <= m + q.SH <= c and b <= r <= d); inn = np.maximum(inn, g(13.5 + 18 * m, q.Y(r), 88) * R(h, 3))
  for n, c, r, h in q.OB: x, y = q.AT[c, r]; obj[np.hypot(xx - x, yy - y) < 19] = 1
  obj = blur(obj, 6); lit = np.maximum(np.maximum(out, inn), ball)[..., None]; I = blur(ins, 3)[..., None]
  C = A * (lit * np.float32((1.06, .97, .84)) + (1 - lit) * (I * np.float32(YAMI[1]) + (1 - I) * np.float32(YAMI[0])))
  def fbm(seed, sx, sy): # 雲のような、むら
    rg = np.random.RandomState(seed); s = Z.copy(); a = 1
    for o in range(5): s += a * cv2.resize(rg.rand(max(3, int(BH / sy * 2 ** o)), max(3, int(BW / sx * 2 ** o))).astype(np.float32), (BW, BH), interpolation=cv2.INTER_CUBIC); a *= .52
    return (s - s.min()) / (s.max() - s.min())
  n = np.clip((fbm(SEED[0], 430, 210) - .34) / .36, 0, 1) ** 1.2 * (.45 + .75 * fbm(SEED[1], 520, 90)) + .10
  where = blur((1 - HH) * (1 - roof), 3) + .45 * blur(GI, 14) * (GI > 0) # 路地・通りと、庭に少し
  if parts: return np.clip(C, 0, 255).astype(np.uint8), np.clip(where * (1 - ball) * (1 - .55 * obj), 0, 1)
  a = np.clip(KIRI * n * where * (1 - ball) * (1 - .55 * obj), 0, .8)[..., None]; l = out[..., None]
  return np.clip(C * (1 - a) + ((1 - l) * np.float32((96, 112, 136)) + l * np.float32((226, 160, 92))) * a, 0, 255).astype(np.uint8)
