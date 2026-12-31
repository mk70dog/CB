# 祇園・白川の盤の絵。Gemini の4枚（art/gion90_{nw,ne,sw,se}_src.jpg）をつなぎ、使い込んだ床・屋根（furubi）と桜（sakura）を足す。
# 先に python3 tools/gion90_cells.py && node tools/gion90_map.js put。そのあと python3 tools/gion90_art.py [出力フォルダ] → b13.jpg
import sys; from pathlib import Path; OUTD = sys.argv[1] if len(sys.argv) > 1 else '.'; sys.argv = sys.argv[:1]
import cv2, numpy as np; from PIL import Image
import furubi as FB, sakura; from gion90_plan import *
RT = Path(__file__).resolve().parent.parent; P = 2.6; BW, BH = round(W * P), round(H * P)
u = lambda v: int(round(v * P))
def lay(n, x0, y0):
  im = cv2.imread(str(RT / f'art/gion90_{n}_src.jpg')); a, b = min(u(x0), BW - 1664), min(u(y0), BH - 2496); C = np.zeros((BH, BW, 3), np.float32); C[b:b + 2496, a:a + 1664] = im; return C
def join():
  nw, ne, sw, se = lay('nw', 0, 0), lay('ne', W - 640, 0), lay('sw', 0, H - 960), lay('se', W - 640, H - 960)
  # 南東の瓦は明るいので、ほかの3枚にそろえる
  ref = np.median(ne[u(60):u(140), u(700):u(1100)].reshape(-1, 3), 0)
  for x0, y0, x1, y1 in ((498, H - 124, W, H), (X(E1) - 5, Y(43) - 4, W, Y(49) + 6), (X(Q) + 5, Y(31) - 4, W, Y(42) + 4)):
    r = se[u(y0):u(y1), u(x0):u(x1)]; hsvm = (r[..., 0] > r[..., 2] * 1.12) & (r[..., 0] > r[..., 1] * 1.04); m = cv2.GaussianBlur(cv2.morphologyEx(hsvm.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((25, 25), np.uint8)).astype(np.float32), (0, 0), 3)[..., None]
    k = ref / np.maximum(np.median(r[hsvm], 0), 1); r[:] = r * (1 - m) + r * k * m
  # 南の岸の石垣：南西の絵には描かれていないので、南東の絵の石垣を裏返して続ける（柱はよける）
  a, b, c = u(944), u(973), u(977.4); s = se[a:b, u(512):u(826)][:, ::-1]; s = cv2.resize(s, (s.shape[1], c - a)); x0 = u(X(A) + 5); al = np.clip((np.arange(c - a) / P) / 7, 0, 1)[:, None, None]; full = np.concatenate([s, s[:, ::-1]], 1)[:, :u(640) - x0]; e = x0 + full.shape[1]; keep = sw.copy(); sw[a:c, x0:e] = sw[a:c, x0:e] * (1 - al) + full * al
  for k in range(1, 4): # 縁側の柱は、もとの絵を上に戻す
    x = X(A + 37 / 5 * k); q = (slice(u(973.6), u(986)), slice(u(x - 6), u(x + 6))); sw[q] = keep[q]
  y0, y1 = u(Y(38) + 8), u(Y(40) - 9); k = sw[y0:y1, u(520):u(630)].mean((0, 1)) / se[y0:y1, u(520):u(630)].mean((0, 1)); f = 1 + (k - 1) * np.clip(1 - (np.arange(BW) / P - 632) / 180, 0, 1)[:, None]; se[y0:y1] *= f[None].astype(np.float32) # 廊下の明るさを、継ぎ目でそろえる
  # どの絵を使うか：継ぎ目は壁・畳のへり・細い路地に置く
  L = np.zeros((BH, BW), np.uint8); mid = 905 # 0 nw・1 ne・2 sw・3 se
  L[:u(mid), u(571):] = 1; L[u(mid):] = 2
  for y0, y1, x in ((mid, 979, 575), (979, Y(38) - 1, 617), (Y(38) - 1, Y(40) - 6, 632), (Y(40) - 6, Y(45) - 6, X(29)), (Y(45) - 6, H - 98, 640 - 14), (H - 98, H, 626)): L[u(y0):u(y1), u(x):] = 3
  src = [nw, ne, sw, se]
  def mix(sig):
    wt = [cv2.GaussianBlur((L == k).astype(np.float32), (0, 0), sig * P) for k in range(4)]; ok = [(c.sum(2) > 0) for c in src]; wt = [a * b for a, b in zip(wt, ok)]; t = sum(wt) + 1e-6; return sum(c * (a / t)[..., None] for c, a in zip(src, wt))
  hard, soft = mix(.7), mix(9); m = np.zeros((BH, BW), np.float32) # 道・川はなめらかに、家と橋はくっきり
  for x0, y0, x1, y1 in ((0, Y(5) + 6, W, Y(9) - 8), (X(A) + 6, 835, X(C2) - 6, 972), (X(E1) + 6, 835, W, 972), (0, Y(49) + 16, W, Y(54) - 10), (X(E1), Y(49) + 10, W, Y(54) - 10), (X(29), Y(45) + 10, X(38) - 8, Y(49) - 10)): m[u(y0):u(y1), u(x0):u(x1)] = 1
  m = cv2.GaussianBlur(m, (0, 0), 5)[..., None]; return np.clip(hard * (1 - m) + soft * m, 0, 255).astype(np.uint8)
def base():
  C = join(); C = FB.fin(FB.age(C, P, 'f8', .8), P, 'f8'); return cv2.cvtColor(C, cv2.COLOR_BGR2RGB)
def night(B, k): # k＝夜の濃さ（yoru_gion.LV）。桜は暗くしたあとに植えて、花の明るさを残す
  import yoru_gion as YG; import kabe90, gion90_plan as G9; im = Image.fromarray(YG.dark(B, P, k, YG.light(BW, BH, P))); im = kabe90.walls(im, G9, P, G9.HS + [(Q, 9, Q + 1, 26), (Q, 31, Q + 1, 42)], .34); im = sakura.plant(im, YG.OLD, 0, 0, P, YG.tree(k), 8, 138); return sakura.plant(im, SAKURA2, 0, 0, P, YG.tree(k))
if __name__ == '__main__': night(base(), 'ウ').save(f'{OUTD}/b13.jpg', quality=86)
