# v946：先斗町の盤の「怪しい夜」（ダルマさん 2027-01-01 20:04〜20:12・見本う）。python3 tools/ponto_yoru.py → b5h.jpg（本間精一郎暗殺）・b5t.jpg（賭場改め）・parts/kiri_m5.png（もやの出る所）
# もとは b5.jpg と art/b5a_src.jpg（yoru_toba.py）。もとの絵を直したら流す。もやは絵に入れず、kiri.js が上に流す。表の数字は、幅1525で見た絵の座標
# 賭場改めの座敷（TB）は、art/b5a_src.jpg で暗さを決めてあるので、ここでは暗くしない
import numpy as np, cv2
from PIL import Image
W = 1147; D = 1525 / W
HS = [(277, 262, 718, 558), (277, 883, 718, 1513), (277, 1585, 718, 2092), (850, 12, 1220, 232), (850, 262, 1172, 472), (850, 468, 1220, 685), (850, 882, 1172, 1182), (850, 1213, 1172, 1422), (850, 1420, 1220, 1720), (850, 1918, 1220, 2175)]
RF = [(281, 0, 713, 262), (281, 558, 713, 850), (281, 2092, 713, 2298), (855, 0, 1215, 14), (855, 685, 1215, 885), (1172, 885, 1215, 1177), (855, 1720, 1215, 1920), (855, 2210, 1215, 2298)]
GD = [(292, 278, 398, 545), (292, 1600, 490, 2080), (488, 1890, 703, 2080), (865, 900, 995, 1168)]; KR = (322, 1668, 455, 1888); TB = (850, 0, 1220, 232)
LP = [(268, 347), (268, 1093), (268, 1877), (268, 2212), (724, 452), (724, 1114), (724, 1611), (724, 2026), (841, 182), (841, 306), (841, 1425), (841, 1963)]
AN = [(1147, 37, 962, 28, 1165, 215), (549, 450, 405, 275, 565, 470), (1147, 658, 962, 483, 1160, 670), (371, 905, 362, 895, 560, 1130), (550, 1486, 362, 1225, 563, 1500), (1146, 1155, 1006, 980, 1160, 1165), (1147, 1694, 960, 1435, 1160, 1708), (1130, 1942, 865, 1930, 1160, 2165), (389, 1722, 338, 1685, 443, 1875), (389, 1848, 338, 1685, 443, 1875), (1058, 50, 962, 28, 1165, 215), (1058, 200, 962, 28, 1165, 215)]
WL = [(126, 208), (148, 578), (127, 995), (146, 1362), (127, 1780), (148, 2145)]; OB = [(837, 702, 20), (732, 1820, 18), (256, 1440, 24), (256, 1485, 24), (256, 1615, 24), (256, 1655, 24), (405, 1538, 24), (440, 1538, 24)]
BX = [(22, 868, 112, 1495), (22, 1965, 112, 2278), (1465, 1065, 1517, 1200), (1458, 1720, 1510, 1858), (1358, 1012, 1525, 1092), (85, 680, 137, 762), (105, 1650, 137, 1732), (0, 2288, 140, 2408), (1378, 2292, 1525, 2408)] # 舟・橋・桟橋・石段
YAMI = ((.60, .65, .78), (.56, .56, .66))
def masks(w, h):
  f = 1525 / w; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); xx *= f; yy *= f; Z = np.zeros((h, w), np.float32)
  bl = lambda a, s: cv2.GaussianBlur(a, (0, 0), s / f); B = lambda r, e=0: (xx > r[0] - e) & (xx < r[2] + e) & (yy > r[1] - e) & (yy < r[3] + e); g = lambda x, y, s: np.exp(-((xx - x) ** 2 + (yy - y) ** 2) / (s * s))
  hs, rf, gd, out, ball, inn, ob = (Z.copy() for _ in range(7))
  for r in HS: hs[B(r)] = 1
  for r in RF: rf[B(r)] = 1
  for r in GD: gd[B(r, -3)] = 1
  gd[B(KR, 2)] = 0; side = lambda x: (xx < 280) if x < 300 else (xx > 715) & (xx < 853)
  for x, y in LP: out = np.maximum(out, g(x, y, 105) * side(x)); ball[np.hypot(xx - x, yy - y) < 13] = 1
  for x, y, *r in AN: inn = np.maximum(inn, g(x, y, 150) * B(r, 3))
  for x, y, r in OB + [(x, y, 48) for x, y in WL]: ob[np.hypot(xx - x, yy - y) < r] = 1
  for r in BX: ob[B(r)] = 1
  out = bl(out, 2); ball = bl(ball, 5); ob = bl(ob, 7); wide = 1 - .42 * bl(((xx < 278) | (xx > 1225) | (yy > 2300)).astype(np.float32), 22)
  M = np.clip((bl((1 - hs) * (1 - rf), 3) + .45 * bl(gd, 14) * gd) * (1 - ball) * (1 - .72 * ob) * wide, 0, 1)
  return M, np.maximum(np.maximum(out, inn), ball)[..., None], bl(hs * (1 - gd), 3)[..., None], bl(B(TB).astype(np.float32), 2)[..., None]
if __name__ == '__main__':
  for src, dst in (('b5.jpg', 'b5h.jpg'), ('art/b5a_src.jpg', 'b5t.jpg')):
    A = np.asarray(Image.open(src).convert('RGB')).astype(np.float32); h, w = A.shape[:2]; M, lit, I, T = masks(w, h)
    C = A * (lit * np.float32((1.06, .97, .84)) + (1 - lit) * (I * np.float32(YAMI[1]) + (1 - I) * np.float32(YAMI[0])))
    if src == 'art/b5a_src.jpg': C = C * (1 - T) + A * T
    Image.fromarray(np.clip(C, 0, 255).astype(np.uint8)).save(dst, quality=86)
  m = cv2.resize(M, (717, 1132), interpolation=cv2.INTER_AREA); Image.merge('LA', (Image.new('L', (717, 1132), 255), Image.fromarray((m * 255).astype(np.uint8)))).save('parts/kiri_m5.png', optimize=True)
  k = lambda v: round(v / D, 1); print('LAMP', [[k(x), k(y), *((0, 209) if x < 300 else (538, 640))] for x, y in LP]); print('ANDON', [[k(v) for v in a] + ([34] if i > 7 else []) for i, a in enumerate(AN)])
