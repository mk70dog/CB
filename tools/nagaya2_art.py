# 長屋の新しい盤の絵。直した4枚（art/nagaya2_{nw,ne,sw,se}_src.jpg＝nagaya2_fix.py の出力）をつなぎ、使い込んだ床・屋根（furubi）と夜の暗さを足す。
# 先に python3 tools/nagaya2_cells.py && node tools/nagaya2_map.js put。そのあと python3 tools/nagaya2_art.py [出力フォルダ] → b22.jpg
import sys; from pathlib import Path; OUTD = sys.argv[1] if len(sys.argv) > 1 else '.'; sys.argv = sys.argv[:1]
import cv2, numpy as np
from nagaya2_plan import *
RT = Path(__file__).resolve().parent.parent; P = 2.6; BW, BH = round(W * P), round(H * P); u = lambda v: int(round(v * P))
def lay(n, x0, y0):
  im = cv2.imread(str(RT / f'art/nagaya2_{n}_src.jpg')); a, b = min(u(x0), BW - 1664), min(u(y0), BH - 2496); C = np.zeros((BH, BW, 3), np.float32); C[b:b + 2496, a:a + 1664] = im; return C
def join(): # 継ぎ目：横は長屋の南の壁（段28）、縦は長屋の壁（上）と、髪結床の戸と鏡台のあいだ（下）
  src = [lay('nw', 0, 0), lay('ne', W - 640, 0), lay('sw', 0, H - 960), lay('se', W - 640, H - 960)]; L = np.zeros((BH, BW), np.uint8); my = Y(28); L[:u(my), u(X(31)):] = 1; L[u(my):] = 2; L[u(my):, u(558):] = 3
  def mix(sig):
    wt = [cv2.GaussianBlur((L == k).astype(np.float32), (0, 0), sig * P) * (c.sum(2) > 0) for k, c in enumerate(src)]; t = sum(wt) + 1e-6; return sum(c * (a / t)[..., None] for c, a in zip(src, wt))
  hard, soft = mix(.7), mix(8); m = np.zeros((BH, BW), np.float32)
  for x0, y0, x1, y1 in ((X(25) + 8, Y(15) + 14, X(31) - 14, H), (X(31) - 14, Y(15) + 14, X(31) + 4, Y(28) + 30), (X(31), Y(18), X(41) - 8, Y(24)), (0, Y(28) + 10, X(25) + 8, Y(31) - 8), (480, Y(40) + 40, 640, H), (500, Y(8) + 8, 640, Y(10) - 8)): m[u(y0):u(y1), u(x0):u(x1)] = 1
  m[u(Y(32) - 6):u(Y(40) + 40), u(X(25) - 6):u(X(37) + 6)] = 0; m = cv2.GaussianBlur(m, (0, 0), 5)[..., None]; return np.clip(hard * (1 - m) + soft * m, 0, 255).astype(np.uint8)
# 夜の暗さ：外・灯のない部屋（R,G,B）
LV = {'ア': ((.62, .68, .86), (.60, .63, .74)), 'イ': ((.42, .48, .68), (.42, .45, .57)), 'ウ': ((.26, .31, .47), (.27, .30, .41))}
def light(q=4):
  yy, xx = np.mgrid[0:BH:q, 0:BW:q].astype(np.float32); xx /= P; yy /= P; ins = np.zeros(xx.shape, np.float32); lit = ins.copy(); RI = [z for z in RM if z[1] != 'garden']
  for n, ar, a, b, c, d, l in RI: ins[(xx > X(a)) & (xx < X(c)) & (yy > Y(b)) & (yy < Y(d))] = 1
  g = lambda x, y, s: np.exp(-((xx - x) ** 2 + (yy - y) ** 2) / (s * s))
  for m, r in LAMP: lit = np.maximum(lit, g(13.5 + 18 * m, Y(r), 74) * (1 - ins))
  # 行灯：同じ家の畳と土間まで。壁の向こうへは出さない
  HSE = [(z[2], min(w[3] for w in RI if w[2] == z[2] and w[4] == z[4] and (w[3] == z[5] or w[5] == z[3] or w is z)), z[4], max(w[5] for w in RI if w[2] == z[2] and w[4] == z[4] and (w[3] == z[5] or w[5] == z[3] or w is z)), z) for z in RI]
  for m, r in ANDON:
    x, y = 13.5 + 18 * m, Y(r); h = next(h for h in HSE if X(h[4][2]) < x < X(h[4][4]) and Y(h[4][3]) < y < Y(h[4][5])); z = h[:4] if 'の土間' in ''.join(w[0] for w in RI if w[2] == h[0] and w[4] == h[2] and (w[3] == h[4][5] or w[5] == h[4][3])) and h[4][1] == 'tatami' and h[4][0] != '飯屋の小上がり' else h[4][2:6]
    lit = np.maximum(lit, g(x, y, 96) * ((xx > X(z[0]) - 2) & (xx < X(z[2]) + 2) & (yy > Y(z[1]) - 2) & (yy < Y(z[3]) + 2)))
  x, y = hexc(26, 22); lit = np.maximum(lit, .85 * g(x, y, 52) * ((xx > X(43)) & (yy < Y(24)))) # 石灯籠
  up = lambda a: cv2.resize(cv2.blur(a, (3, 3)), (BW, BH), interpolation=cv2.INTER_LINEAR); return up(lit), up(ins)
def dark(rgb, k, lt):
  o, n = LV[k]; lit, ins = lt[0][..., None], lt[1][..., None]; return np.clip(rgb.astype(np.float32) * (lit * np.float32((1.12, 1.04, .93)) + (1 - lit) * (ins * np.float32(n) + (1 - ins) * np.float32(o))), 0, 255).astype(np.uint8)
def base():
  import furubi as FB; C = join(); C = FB.fin(FB.age(C, P, 'f20', .8), P, 'f20'); return cv2.cvtColor(C, cv2.COLOR_BGR2RGB)
LEVEL = 'イ'
if __name__ == '__main__':
  from PIL import Image; im = Image.fromarray(dark(base(), LEVEL, light())); im.resize((2496, round(BH * 2496 / BW)), Image.LANCZOS).save(f'{OUTD}/b22.jpg', quality=86)
