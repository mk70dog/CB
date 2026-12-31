# 長屋の新しい盤：Gemini の絵のずれを下絵に合わせ、畳を下絵の並びに引き直す道具。python3 tools/nagaya2_fix.py nw 出力.jpg
# warp＝壁の位置の対応（下絵→届いた絵。どちらも幅1568で見た座標）で、縦横に伸び縮みさせる。tatami＝RM の畳の部屋を、同じ大きさの畳で描き直す（灯りと影は、もとの絵から取る）
import sys, cv2, numpy as np
from pathlib import Path
_a = sys.argv; sys.argv = sys.argv[:1]
from nagaya2_plan import *
sys.argv = _a; RT = Path(__file__).resolve().parent.parent; P = 2.6; Z = 1664 / 1568
def warp(im, kx, ky): # 縦横べつべつに、つなぎ目だけで伸び縮みさせる（壁がまっすぐのまま）
  mx = np.interp(np.arange(1664) / Z, *zip(*kx)).astype(np.float32) * Z; my = np.interp(np.arange(2496) / Z, *zip(*ky)).astype(np.float32) * Z
  return cv2.remap(im, np.tile(mx, (2496, 1)).astype(np.float32), np.tile(my[:, None], (1, 1664)).astype(np.float32), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REFLECT)
def light(c, k=41): # 線と目を消した、部屋の明るさと色
  p = k; q = cv2.copyMakeBorder(c, p, p, p, p, cv2.BORDER_REPLICATE); q = cv2.medianBlur(q, k); q = cv2.GaussianBlur(q, (0, 0), 9); return q[p:-p, p:-p].astype(np.float32)
def tatami(im, ox, oy, keep): # keep＝残す物 [(x0,y0,x1,y1) か (cx,cy,r)]（絵の座標）
  R = np.random.default_rng(7); H0, W0 = im.shape[:2]; o = im.astype(np.float32).copy(); K = np.zeros((H0, W0), np.uint8)
  for k in keep: cv2.circle(K, (int(k[0]), int(k[1])), int(k[2]), 255, -1) if len(k) == 3 else cv2.rectangle(K, (int(k[0]), int(k[1])), (int(k[2]), int(k[3])), 255, -1)
  for n, ar, a, b, c, d, lab in RM:
    if ar != 'tatami': continue
    x0, y0, x1, y1 = X(a), Y(b), X(c), Y(d); w, h = x1 - x0, y1 - y0; nx, half, ny = int(w // 72), w % 72 >= 36, int(h // 36); tx, ty = x0 + (w - nx * 72 - half * 36) / 2, y0 + (h - ny * 36) / 2
    wl = lambda s: any((v[1] <= b and d <= v[3] and v[0] == v[2] == s) for v in WL); hl = lambda s: any((v[0] <= a and c <= v[2] and v[1] == v[3] == s) for v in WL)
    e = 3.9; X0, X1, Y0, Y1 = x0 + (1.2 if a == 1 else e - .4), x1 - e + .4, y0 + (e if hl(b) else 0), y1 - (e if hl(d) else 0); px = lambda v, o_: int(round((v - o_) * P))
    q = [px(X0, ox), px(Y0, oy), px(X1, ox), px(Y1, oy)]; r = [max(q[0], 0), max(q[1], 0), min(q[2], W0), min(q[3], H0)]
    if r[2] - r[0] < 20 or r[3] - r[1] < 20: continue
    crop = im[r[1]:r[3], r[0]:r[2]].copy(); mk = K[r[1]:r[3], r[0]:r[2]]
    if mk.any(): crop = cv2.inpaint(crop, mk, 9, cv2.INPAINT_TELEA)
    L = light(crop); hh, ww = L.shape[:2]; yy, xx = np.mgrid[0:hh, 0:ww]; bx, by = (xx + r[0]) / P + ox, (yy + r[1]) / P + oy
    T = np.zeros((hh, ww), np.float32); wood = L.mean(2, keepdims=True) * np.array([.62, .82, 1.02], np.float32) * .82 # ふちの板
    wood *= (1 + .05 * np.sin(by * 5.2 + np.sin(bx * .13) * 1.5))[..., None]; out = wood.copy(); line = np.zeros((hh, ww), np.float32); heri = np.zeros((hh, ww), np.float32)
    def mat(mx, my, mw, mh):
      m = (bx >= mx) & (bx < mx + mw) & (by >= my) & (by < my + mh); v = mw >= mh; u = bx - mx if v else by - my; s = by - my if v else bx - mx; S = mh if v else mw; U = mw if v else mh
      g = 1 + .035 * np.sin(u * 3.9) + .02 * np.sin(u * 1.13 + s * .02); t = L * (R.uniform(.965, 1.035) * g)[..., None]; out[m] = t[m]
      ed = np.minimum(s, S - s); eu = np.minimum(u, U - u); heri[m & (ed < 1.5)] = 1; line[m & (eu < .35)] = 1
    for j in range(ny):
      for i in range(nx): mat(tx + 72 * i, ty + 36 * j, 72, 36)
    if half:
      for j in range(0, ny, 2): mat(tx + 72 * nx, ty + 36 * j, 36, 72 if j + 1 < ny else 36)
    for yv in (ty, ty + ny * 36): line[np.abs(by - yv) < .45] = 1
    heri = cv2.GaussianBlur(heri, (0, 0), .7)[..., None]; line = cv2.GaussianBlur(line, (0, 0), .7)[..., None]; hc = L.mean(2, keepdims=True) * np.array([.42, .60, .42], np.float32); out = out * (1 - heri) + hc * heri; out = out * (1 - line * .6)
    if hl(b): out *= (1 - .33 * np.exp(-(by - Y0) / 4.5))[..., None] # 壁ぎわの影
    out *= (1 - .3 * np.exp(-(bx - X0) / 3.5))[..., None]; al = cv2.GaussianBlur((mk == 0).astype(np.float32), (0, 0), 1.5)[..., None]; o[r[1]:r[3], r[0]:r[2]] = out * al + o[r[1]:r[3], r[0]:r[2]] * (1 - al)
  return np.clip(o, 0, 255).astype(np.uint8)
def openings(im, ox, oy, only=None): # 壁のない通り口は、平らな敷居板にする
  o = im.copy()
  for a, b, c, d, s in WL:
    if only and (a, b) not in only: continue
    for k, p, q in ops(s):
      if k != 'o': continue
      v = a == c; x0, y0, x1, y1 = (X(a) - 4.6, Y(p) + 1, X(a) + 4.6, Y(q) - 1) if v else (X(p) + 1, Y(b) - 4.6, X(q) - 1, Y(b) + 4.6); r = [int(round((t - f) * P)) for t, f in ((x0, ox), (y0, oy), (x1, ox), (y1, oy))]
      if r[0] < 0 or r[1] < 0 or r[2] > im.shape[1] or r[3] > im.shape[0]: continue
      z = 14; e = im[r[1]:r[3], [max(r[0] - z, 0), min(r[2] + z, im.shape[1] - 1)]] if v else im[[max(r[1] - z, 0), min(r[3] + z, im.shape[0] - 1)], r[0]:r[2]]; g = cv2.GaussianBlur(e.astype(np.float32).mean(1 if v else 0), (0, 0), 1).reshape(-1, 3).mean(1); g = np.convolve(np.pad(g, 20, 'edge'), np.ones(41) / 41, 'valid')
      h, w = r[3] - r[1], r[2] - r[0]; L = np.repeat(g[:, None], w, 1) if v else np.repeat(g[None], h, 0); yy, xx = np.mgrid[0:h, 0:w]; t = xx if v else yy; pl = L[..., None] * np.array([.66, .84, 1.02]) * .9 * (1 + .05 * np.sin(t * 1.3))[..., None]
      E = np.minimum(xx, w - 1 - xx) if v else np.minimum(yy, h - 1 - yy); pl[E < 2] *= .45; o[r[1]:r[3], r[0]:r[2]] = np.clip(pl, 0, 255)
  return o
NW = [(0, 99), (77, 169), (253, 322), (430, 482), (606, 637), (783, 797), (959, 952), (1047, 1029), (1135, 1114), (1400, 1344), (1568, 1492)], [(0, 0), (337, 240), (490, 427), (872, 770), (1100, 969), (1483, 1311), (1865, 1652), (1980, 1739), (2093, 1850), (2246, 1974), (2352, 2068)]
def nw():
  im = warp(cv2.imread(str(RT / 'art/nagaya2_nw_raw.jpg')), *NW)
  u = lambda m, r: (int(round(X(m) * P)), int(round(Y(r) * P))); x, y0 = u(9, 31); y1 = 2496; w = 17; s = im[u(9, 23.4)[1]:u(9, 27.6)[1], x - w:x + w + 1].copy(); n = y1 - (y0 + 14); s = np.concatenate([s, s[::-1]])[:n]; f = im[y0 + 14:y1, x + 26:x + 40].mean((1, 2)) / 118; im[y0 + 14:y1, x - w:x + w + 1] = np.clip(s * np.clip(cv2.GaussianBlur(f[:, None], (1, 101), 0), .8, 1.2)[..., None], 0, 255) # 飯屋：下絵にない戸を壁に戻す
  im[y0 + 14:y1, x + 17:x + 26] = im[y0 + 14:y1, x + 26:x + 35][:, ::-1]
  return im
KEEP = {'nw': [(1080, 517, 1120, 558), (107, 1286, 149, 1328), (812, 1286, 854, 1328), (103, 2126, 147, 2172), (1074, 1369, 37), (728, 1532, 38), (683, 1606, 38), (452, 503, 543, 551)]} # 畳の上に残す物（幅1568で見た座標）
def sw(): # 南西：飯屋の東の壁を8ほど右へ・板場への通り口を下絵の幅に・髪結床の裏の戸（描かれていない）を北西の絵から写す・表の通りを夜の明るさに
  im = cv2.imread(str(RT / 'art/nagaya2_sw_raw.jpg')); im = warp(im, [(0, 0), (783, 783), (870, 862), (900, 895), (959, 959), (1568, 1568)], [(0, 0), (2352, 2352)]); z = lambda v: int(round(v * Z))
  im = openings(im, 0, H - 960, [(1, 35)]); nw_ = cv2.imread(str(RT / 'art/nagaya2_nw_src.jpg')); w, h = z(142), z(36); im[z(1361):z(1361) + h, z(1220):z(1220) + w] = nw_[z(2227):z(2227) + h, z(1231):z(1231) + w]
  return street(im, z(1934), [(z(186), z(1960)), (z(1554), z(1960))], im[z(1040):z(1200), z(150):z(700)])
def street(im, y0, lamps, ref): # 表の通りの明るさを、路地にそろえる（提灯のまわりは残す）
  o = im.astype(np.float32); hh, ww = im.shape[:2]; yy, xx = np.mgrid[0:hh, 0:ww].astype(np.float32); k = np.median(ref.reshape(-1, 3), 0) / np.median(o[y0 + 200:].reshape(-1, 3), 0); gl = np.zeros((hh, ww), np.float32)
  for x, y in lamps: gl = np.maximum(gl, np.clip(1 - np.hypot(xx - x, yy - y) / 330, 0, 1) ** 1.3)
  m = np.clip((yy - y0) / 40, 0, 1) * (1 - gl); f = 1 + (k - 1) * m[..., None]; return np.clip(o * f, 0, 255).astype(np.uint8)
def se(): # 南東：脱衣場の2つの入り口の戸を敷居板に・行き止まりの奥の木戸を壁に・絵の端の白い線をなくす
  im = openings(cv2.imread(str(RT / 'art/nagaya2_se_raw.jpg')), W - 640, H - 960, [(41, 38)]); z = lambda v: int(round(v * Z))
  x0, x1, y0, y1 = z(454), z(610), z(1904), z(1926); t = im[z(1370):z(1370) + y1 - y0, z(160):z(160) + x1 - x0]; im[y0:y1, x0:x1] = t; im[-5:] = im[-6:-5]; im[:, -4:] = im[:, -5:-4]; return im
def done(n):
  if n == 'se': return se()
  if n == 'sw': return sw()
  if n == 'ne': return openings(cv2.imread(str(RT / 'art/nagaya2_ne_raw.jpg')), W - 640, 0, [(43, 17)]) # ずれなし。稲荷社の2つの入り口の、下絵にない戸だけを敷居板に
  return openings(tatami({'nw': nw}[n](), 0, 0, [[v * Z for v in k] for k in KEEP[n]]), 0, 0)
if __name__ == '__main__': cv2.imwrite(sys.argv[2], done(sys.argv[1]), [1, 95])
