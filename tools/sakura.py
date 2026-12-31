# 祇園の盤に桜を植える。もと：art/sakura4_src.jpg（緑の背景に4本）
# python3 tools/sakura.py 絵 出力 左上x 左上y 倍率（図面の座標から絵の画素へ。1枚目＝0 0 2.6） ／ ほかからは plant(im, trees, ox, oy, P)
import sys, os, numpy as np
from PIL import Image, ImageFilter, ImageOps
R3 = 31.1769145; HERE = os.path.dirname(os.path.abspath(__file__)); D = 92 # 花のさしわたし（図面の単位。36＝90cm。1枚目の絵の桜と同じくらい）
def tint(t, h, sa, va): # 葉の色だけを変える（h＝色あいを黄色の方へ何度、sa＝あざやかさ、va＝明るさ）。幹や線の暗い所はそのまま
  a = np.asarray(t).astype(np.float32); al = a[..., 3:]; import cv2; v = cv2.cvtColor(a[..., :3] / 255, cv2.COLOR_RGB2HSV); hue = (v[..., 0] + 180) % 360 - 180; k = np.clip((v[..., 1] - .35) / .15, 0, 1) * np.clip((v[..., 2] - .25) / .15, 0, 1)
  hue = hue * (1 - k) + (hue * .6 + h) * k; w = np.dstack([hue % 360, v[..., 1] * (1 + (sa - 1) * k), np.clip(v[..., 2] * (1 + (va - 1) * k), 0, 1)]).astype(np.float32); return Image.fromarray(np.dstack([cv2.cvtColor(w, cv2.COLOR_HSV2RGB) * 255, al]).clip(0, 255).astype('uint8'), 'RGBA')
def cut(src='sakura4'):
  im = ImageOps.exif_transpose(Image.open(HERE + f'/../art/{src}_src.jpg')).convert('RGB'); w, h = im.width // 2, im.height // 2; o = []
  for k in range(4):
    a = np.asarray(im.crop((k % 2 * w, k // 2 * h, k % 2 * w + w, k // 2 * h + h))).astype(float); g = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
    al = np.clip(1 - (g - 6) / 70, 0, 1); a[..., 1] = np.minimum(a[..., 1], (a[..., 0] + a[..., 2]) / 2 + 2 if src == 'sakura4' else np.maximum(a[..., 0], a[..., 2])) # ふちの緑を消す
    al[al < .12] = 0; m = al > .5
    from scipy import ndimage as nd
    l, n = nd.label(m); z = nd.sum(m, l, range(1, n + 1)); al = np.where(nd.binary_dilation(l == 1 + int(np.argmax(z)), iterations=3), al, 0)
    t = Image.fromarray(np.dstack([a, al * 255]).clip(0, 255).astype('uint8'), 'RGBA'); o.append(t.crop(t.getbbox()))
  return o
def plant(im, trees, ox=0, oy=0, P=2.6, dim=(.93, .90, .97), seed=5, D=D, src='sakura4', leaf=((226, 198, 210),), n_leaf=46, lamps=(), iro=None): # lamps＝灯り(x, y, 届く長さ)。近い葉だけ明るくする
  T = [tint(t, *iro) for t in cut(src)] if iro else cut(src); res = im.convert('RGBA'); rng = np.random.default_rng(seed)
  for n, z in enumerate(trees): # (列, 段) か ('xy', x, y)
    x, y = ((z[1] - ox) * P, (z[2] - oy) * P) if z[0] == 'xy' else ((22.5 + 36 * z[0] + 18 * (z[1] & 1) - ox) * P, (28.5 + R3 * z[1] - oy) * P); t = T[(n * 3 + 1) % 4]; c = t.width // 2, t.height // 2
    s = D * P * (.94 + .12 * rng.random()) / max(t.size); t = t.resize((round(t.width * s), round(t.height * s)), Image.LANCZOS); t = t.rotate(int(rng.integers(0, 360)), expand=True, resample=Image.BICUBIC)
    b = np.asarray(t).astype(float).copy(); b[..., :3] *= dim; px, py = x - t.width / 2, y - t.height / 2; yy, xx = np.mgrid[0:t.height, 0:t.width]
    for lx, ly, lr in lamps: g = np.exp(-(((xx + px) / P - lx + ox) ** 2 + ((yy + py) / P - ly + oy) ** 2) / (lr * lr))[..., None]; b[..., :3] = b[..., :3] * (1 + g * np.float32((1.15, .85, .45)))
    b = b.clip(0, 255); t = Image.fromarray(b.astype('uint8'), 'RGBA'); px, py = round(x - t.width / 2), round(y - t.height / 2)
    pad = round(12 * P); sa = Image.new('L', (t.width + 2 * pad, t.height + 2 * pad)); sa.paste(t.getchannel('A'), (pad, pad)); sa = sa.filter(ImageFilter.GaussianBlur(3.2 * P)).point(lambda v: int(v * .5)); sh = Image.new('RGBA', sa.size, (12, 16, 28, 0)); sh.putalpha(sa)
    for z, u, v in ((sh, px - pad + round(3 * P), py - pad + round(6 * P)), (None, 0, 0), (t, px, py)):
      L = Image.new('RGBA', res.size)
      if z: L.paste(z, (u, v))
      else: # 散った花びら
        from PIL import ImageDraw; d = ImageDraw.Draw(L)
        for _ in range(n_leaf):
          an, e = rng.random() * 6.283, D * P * (.42 + .42 * rng.random() ** 1.6); cx, cy, w = x + e * np.cos(an), y + e * np.sin(an) + 4 * P, (.7 + .6 * rng.random()) * P * .75; d.ellipse((cx - w, cy - w * .7, cx + w, cy + w * .7), fill=leaf[int(rng.integers(len(leaf)))] + (int(150 + 80 * rng.random()),))
      res = Image.alpha_composite(res, L)
  return res.convert('RGB')
if __name__ == '__main__':
  a = sys.argv[1:]; sys.argv = sys.argv[:1]; sys.path.insert(0, HERE); from gion90_plan import SAKURA2
  plant(Image.open(a[0]), SAKURA2, *map(float, a[2:5])).save(a[1], quality=95)
