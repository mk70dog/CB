# 提灯の絵（art/chochin_src.jpg・Gemini 2026-12-29）から、ともった（chochin_on）・消えた（chochin_off）・赤くともった（chochin_red）PNG を作る：python3 tools/chochin.py 出す先
import sys, cv2, numpy as np
o = sys.argv[1]; a = cv2.imread('art/chochin_src.jpg'); h, w = a.shape[:2]
g = (a.min(axis=2) > 236).astype(np.uint8); m = np.zeros((h + 2, w + 2), np.uint8); f = g.copy()
for p in ((3, 3), (w - 4, 3), (3, h - 4), (w - 4, h - 4), (w // 2, int(h * .2))): cv2.floodFill(f, m, p, 2)
al = np.where(f == 2, 0, 255).astype(np.uint8); n, lb, st, _ = cv2.connectedComponentsWithStats((al > 0).astype(np.uint8)); al = np.where(lb == 1 + st[1:, 4].argmax(), 255, 0).astype(np.uint8)
al = cv2.GaussianBlur(cv2.erode(al, np.ones((5, 5), np.uint8)), (0, 0), 1.5); y, x = np.where(al > 9); B = (slice(y.min(), y.max() + 1), slice(x.min(), x.max() + 1))
a = a[B].astype(np.float32) / 255; al = al[B]; H, W = al.shape
L = a.mean(axis=2, keepdims=True); sat = a.max(axis=2) - a.min(axis=2); paper = cv2.GaussianBlur(((sat > .05) & (L[..., 0] > .45)).astype(np.float32), (0, 0), 2)[..., None]
paper[:int(H * .246)] = 0; paper[int(H * .925):] = 0 # 上と下の黒い輪には色を付けない
yy, xx = np.mgrid[0:H, 0:W]; d = np.exp(-(((xx - W / 2) / (W * .42)) ** 2 + ((yy - H * .58) / (H * .36)) ** 2))[..., None]
def out(n, c): c = np.clip(c, 0, 1); r = np.dstack([(c * 255).astype(np.uint8), al]); s = 300 / H; cv2.imwrite(f'{o}/{n}.png', cv2.resize(r, (round(W * s), 300), interpolation=cv2.INTER_AREA))
bgr = lambda r, g, b: np.array([b, g, r], np.float32)
out('chochin_on', a * (1 - paper) + paper * (a ** .8) * (bgr(1, .74, .36) * (1 - d) + bgr(1.08, .98, .72) * d))
out('chochin_off', a * (1 - paper) * .8 + paper * (L * bgr(.44, .44, .46)))
out('chochin_red', a * (1 - paper) + paper * (a ** .8) * (bgr(.78, .16, .1) * (1 - d) + bgr(1.05, .42, .24) * d))
