# 一階の夜の絵（仮：昼の絵を夜の色にしたもの）に、行灯の明かりを足す。
# 明かりの場所は、Gemini の小さな夜の絵（art/omiya1f_night_small.jpg、341×512）の明るい点から読んだもの
# 使い方：python3 tools/omiya_lamps.py 入力 出力
import sys, json, numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage
s = np.asarray(Image.open('art/omiya1f_night_small.jpg').convert('RGB')).astype(float)
m = (s[..., 0] > 200) & (s[..., 1] > 160) & (s[..., 2] < 160); lab, n = ndimage.label(m)
cs = ndimage.center_of_mass(m, lab, range(1, n + 1)); sz = ndimage.sum(m, lab, range(1, n + 1))
pts = [(c[1] * 1664 / 341, c[0] * 2496 / 512) for c, z in zip(cs, sz) if z >= 2]
im = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float); H, W, _ = im.shape
yy, xx = np.mgrid[0:H, 0:W]
glow = np.zeros((H, W))
for x, y in pts: glow += np.exp(-((xx - x) ** 2 + (yy - y) ** 2) / (2 * 85 ** 2))
glow = np.clip(glow, 0, 1)[..., None]
warm = np.array([255, 196, 110.])
out = im * (1 + glow * np.array([.55, .35, .05])) + glow * warm * .12
o = Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(o)
for x, y in pts:   # 行灯そのもの（小さな明かり）
  d.ellipse((x - 15, y - 15, x + 15, y + 15), fill=(255, 225, 150), outline=(70, 45, 20), width=3); d.ellipse((x - 7, y - 7, x + 7, y + 7), fill=(255, 250, 220))
o.save(sys.argv[2], quality=92); print('ok', len(pts))
