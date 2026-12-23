# 結果札の絵を当たり具合ごとに作る（v625・ダルマさん 2026-12-23「ウ」）。いまの絵 rcard/rN.jpg の赤を消し、切り傷を描き足して rcard/rN_0〜2.jpg にする。
# Gemini の絵が届いたら、その絵を rcard/rN_L.jpg に置き、ここの GEM に足す（作り直しで上書きしない）。
import numpy as np, random, os, sys
from PIL import Image, ImageDraw, ImageFilter
GEM = {'r0_0', 'r0_1', 'r0_2', 'r1_0', 'r1_1', 'r1_2', 'r2_0', 'r2_1', 'r2_2', 'r3_0', 'r3_1', 'r3_2', 'r4_0', 'r4_1', 'r4_2', 'r5_0', 'r5_1', 'r5_2', 'r6_0', 'r6_1', 'r6_2', 'r7_0', 'r7_1', 'r7_2'}  # 例 {'r0_2'}：Gemini の絵を入れた札
def red_line(a):
  r, g, b = a[..., 0], a[..., 1], a[..., 2]; m = (r - np.maximum(g, b)) > 40
  ys, xs = np.nonzero(m); P = np.stack([xs, ys], 1).astype(float); c = P.mean(0); u, s, vt = np.linalg.svd(P - c); v = vt[0]
  t = (P - c) @ v; return m, tuple(c + v * np.percentile(t, 3)), tuple(c + v * np.percentile(t, 97))
def make(i):
  im = Image.open(f'rcard/r{i}.jpg').convert('RGB'); a = np.array(im).astype(int); m, p0, p1 = red_line(a)
  l = (a[..., 0] * .3 + a[..., 1] * .59 + a[..., 2] * .11).astype(int); mm = np.array(Image.fromarray((m * 255).astype('uint8')).filter(ImageFilter.MaxFilter(5))) > 0
  a[mm] = np.stack([l, l, l], -1)[mm]; g = Image.fromarray(a.clip(0, 255).astype('uint8')); W, H = g.size
  for lv in range(3):
    if f'r{i}_{lv}' in GEM: continue
    random.seed(i * 10 + lv); L = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(L)
    x0, y0 = p0; x1, y1 = p1; dx, dy = x1 - x0, y1 - y0; n = (dx * dx + dy * dy) ** .5; nx, ny = -dy / n, dx / n
    k = [0.55, 0.85, 1.12][lv]; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2; x0, y0, x1, y1 = cx - dx / 2 * k, cy - dy / 2 * k, cx + dx / 2 * k, cy + dy / 2 * k
    w = [2.2, 6, 12][lv]; col = [(205, 70, 70, 235), (185, 18, 18, 245), (120, 0, 0, 255)][lv]
    pts = []
    for s in range(21):
      t = s / 20; ww = w * (1 - (2 * t - 1) ** 2) + .6; pts.append((x0 + (x1 - x0) * t + nx * ww, y0 + (y1 - y0) * t + ny * ww))
    for s in range(20, -1, -1):
      t = s / 20; ww = w * (1 - (2 * t - 1) ** 2) * .5 + .6; pts.append((x0 + (x1 - x0) * t - nx * ww, y0 + (y1 - y0) * t - ny * ww))
    if lv: d.polygon(pts, fill=(80, 0, 0, 120)) if lv == 2 else None
    d.polygon(pts, fill=col)
    for _ in range([0, 4, 9][lv]):  # しずく（下へたれる）
      t = random.uniform(.2, .8); x = x0 + (x1 - x0) * t; y = y0 + (y1 - y0) * t; ln = random.uniform(10, [0, 30, 70][lv]); ww = random.uniform(1.5, [0, 3, 5][lv])
      d.line([(x, y), (x, y + ln)], fill=col, width=int(ww) + 1); d.ellipse([x - ww, y + ln - ww, x + ww, y + ln + ww * 1.4], fill=col)
    for _ in range([0, 6, 26][lv]):  # 飛び散る血
      t = random.uniform(0, 1); x = x0 + (x1 - x0) * t + nx * random.gauss(0, [0, 12, 30][lv]); y = y0 + (y1 - y0) * t + ny * random.gauss(0, [0, 12, 30][lv]); s = random.uniform(1, [0, 3, 6][lv])
      d.ellipse([x - s, y - s, x + s, y + s], fill=col)
    out = Image.alpha_composite(g.convert('RGBA'), L.filter(ImageFilter.GaussianBlur(.6)))
    if lv == 2:
      v = Image.new('L', (W, H), 0); ImageDraw.Draw(v).rectangle([0, 0, W, H], outline=255, width=46); v = v.filter(ImageFilter.GaussianBlur(28)).point(lambda q: q * .55)
      out = Image.alpha_composite(out, Image.merge('RGBA', [Image.new('L', (W, H), 140), Image.new('L', (W, H), 10), Image.new('L', (W, H), 10), v]))
    out.convert('RGB').save(f'rcard/r{i}_{lv}.jpg', quality=90)
if __name__ == '__main__':
  for i in range(6): make(i)
  S = Image.new('RGB', (360 * 3, 400 * 6), 'white')
  for i in range(6):
    for lv in range(3): S.paste(Image.open(f'rcard/r{i}_{lv}.jpg').resize((360, 400)), (lv * 360, i * 400))
  S.thumbnail((900, 2000)); S.save('/tmp/rcg/all.jpg', quality=85); print('ok')
