# 札「閉じる」「開ける」：Gemini の絵の足もとの矢印を消し、障子の上に赤い矢印を描いて札にする（ダルマさん 2026-12-25）
import math, os, subprocess
from PIL import Image, ImageDraw
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
def one(k, name, src, p, q, w=64, sc=None):
  im = Image.open(src).convert('RGB').resize((1728, 2304), Image.LANCZOS); d = ImageDraw.Draw(im)
  d.polygon([(560, 2130), (700, 2092), (760, 2085), (930, 2060), (950, 2090), (950, 2200), (600, 2240)], fill='white')
  dx, dy = q[0] - p[0], q[1] - p[1]; L = math.hypot(dx, dy); ux, uy = dx / L, dy / L; P = lambda a, b: (p[0] + ux * a - uy * b, p[1] + uy * a + ux * b); h = w * 2.5
  pts = [P(0, -w * .12), P(L * .4, -w * .38), P(L - h * .85, -w * .5), P(L - h * 1.15, -w * 1.45), P(L, 0), P(L - h * 1.05, w * 1.5), P(L - h * .85, w * .5), P(L * .4, w * .42), P(0, w * .14)]
  d.line(pts + pts[:2], fill='white', width=28, joint='curve'); d.polygon(pts, fill=(168, 32, 26))
  t = '/tmp/door_ya_%s.png' % k; im.resize((1200, 1600), Image.LANCZOS).save(t); subprocess.run(['python3', 'tools/card_door.py', k, name, t] + ([str(sc)] if sc else []), check=True)
one('36', '閉じる', 'art/close_src.jpg', (1190, 1560), (850, 1530))
one('37', '開ける', 'art/open_src.jpg', (985, 1530), (1290, 1560), sc=.84) # v715：字と速さに重ならないよう少し小さく（ダルマさん 2026-12-26 08:05）
