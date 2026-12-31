# 祇園の盤を夜の暗さにする（gion90_art.py が呼ぶ）。灯りは図面の LAMP（軒の提灯）と ANDON（部屋の行灯）。行灯は部屋の外へ、提灯は家の中へ光を出さない
import numpy as np, cv2
from gion90_plan import *
# 外（道・川・屋根）・灯のない部屋・桜の残し方（1＝もとのまま）。R,G,B
LV = {'ア': ((.40, .47, .68), (.36, .39, .50), .72), 'イ': ((.52, .60, .82), (.47, .50, .60), .84), 'ウ': ((.20, .25, .41), (.20, .23, .32), .54)}
def light(bw, bh, P, q=4):
  yy, xx = np.mgrid[0:bh:q, 0:bw:q].astype(np.float32); xx /= P; yy /= P; ins = np.zeros(xx.shape, np.float32)
  for a, b, c, d in HS: ins[(xx > X(a)) & (xx < X(c)) & (yy > Y(b)) & (yy < Y(d))] = 1
  lit = np.zeros(xx.shape, np.float32); xy = lambda m, r: (13.5 + 18 * m, Y(r))
  for m, r in LAMP: x, y = xy(m, r); lit = np.maximum(lit, np.exp(-((xx - x) ** 2 + (yy - y) ** 2) / (72 * 72)) * (1 - ins))
  for m, r in ANDON:
    x, y = xy(m, r); z = next(((X(a), Y(b), X(c), Y(d)) for n, ar, a, b, c, d, l in RM if X(a) < x < X(c) and Y(b) < y < Y(d)), None)
    if z: lit = np.maximum(lit, np.exp(-((xx - x) ** 2 + (yy - y) ** 2) / (92 * 92)) * ((xx > z[0] - 3) & (xx < z[2] + 3) & (yy > z[1] - 3) & (yy < z[3] + 3)))
  x, y = hexc(10, 43); z = (X(19), Y(40), X(29), Y(45)); lit = np.maximum(lit, .85 * np.exp(-((xx - x) ** 2 + (yy - y) ** 2) / (55 * 55)) * ((xx > z[0]) & (xx < z[2]) & (yy > z[1]) & (yy < z[3]))) # 坪庭の石灯籠
  up = lambda a: cv2.resize(cv2.blur(a, (3, 3)), (bw, bh), interpolation=cv2.INTER_LINEAR)
  return up(lit), up(ins)
def dark(rgb, P, k, lt): # rgb＝桜を植える前の絵
  o, n, s = LV[k]; lit, ins = lt; a = rgb.astype(np.float32)
  for y in range(0, a.shape[0], 512):
    c = slice(y, y + 512); l, i = lit[c][..., None], ins[c][..., None]; a[c] *= l * np.float32((1.10, 1.03, .92)) + (1 - l) * (i * np.float32(n) + (1 - i) * np.float32(o))
  return np.clip(a, 0, 255).astype(np.uint8)
OLD = [('xy', 1001, 747), ('xy', 33, 745), ('xy', 34, 1077), ('xy', 1050, 1674)] # 絵にもとからある桜。上に大きめの桜を植えてかくす
def tree(k): s = LV[k][2]; return (s * .93, s * .89, s * 1.02)
