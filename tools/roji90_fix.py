# 路地の盤：Gemini の上の絵（art/roji90_n_raw.jpg・2027-01-01 02:01）を下絵に合わせて直す → art/roji90_n_src.jpg（1855×2320、1単位＝2.5）
# 座標は、横1725で見たときの値
import cv2, numpy as np; from pathlib import Path
RT = Path(__file__).resolve().parent.parent; im = cv2.resize(cv2.imread(str(RT / 'art/roji90_n_raw.jpg')), (1855, 2320), interpolation=cv2.INTER_LANCZOS4); K = 1855 / 1725; u = lambda v: int(round(v * K)); O = im.copy()
def cp(x0, y0, x1, y1, X, Y, flip=False, f=0, src=None): # (x0,y0)-(x1,y1) を (X,Y) へ写す。f＝ぼかす幅
  g = (im if src is None else src)[u(y0):u(y1), u(x0):u(x1)].copy(); g = g[:, ::-1] if flip else g; h, w = g.shape[:2]; z = im[u(Y):u(Y) + h, u(X):u(X) + w]
  if f: m = np.zeros((h, w), np.float32); e = u(f); m[e:-e, e:-e] = 1; m = cv2.GaussianBlur(m, (0, 0), e / 2)[..., None]; z[:] = (z * (1 - m) + g * m).astype(np.uint8)
  else: z[:] = g
def disc(cx, cy, r, X, Y, src=None, f=2): # 丸く写す
  a = u(r) + 6; g = (O if src is None else src)[u(cy) - a:u(cy) + a, u(cx) - a:u(cx) + a].copy(); m = np.zeros((2 * a, 2 * a), np.float32); cv2.circle(m, (a, a), u(r), 1, -1); m = cv2.GaussianBlur(m, (0, 0), f)[..., None]; z = im[u(Y) - a:u(Y) + a, u(X) - a:u(X) + a]; z[:] = (z * (1 - m) + g * m).astype(np.uint8)
# 足された戸を消す：上がりがまちの3つ、仏具屋と裏庭のあいだ、畳の部屋と台所のあいだ
cp(84, 653, 178, 676, 180, 653); cp(302, 653, 330, 676, 273, 653)
cp(419, 653, 513, 676, 515, 653); cp(637, 653, 665, 676, 608, 653)
cp(841, 1124, 931, 1147, 932, 1124); cp(1054, 1124, 1088, 1147, 1021, 1124)
cp(562, 1192, 588, 1310, 562, 1075); cp(880, 1898, 972, 1926, 991, 1898)
g = im[u(986):u(1126), u(837):u(897)][:, ::-1].astype(np.float32); z = im[u(986):u(986) + g.shape[0], u(1151) - g.shape[1]:u(1151)]; a = np.clip(np.arange(g.shape[1]) / u(20), 0, 1)[None, :, None]; z[:] = (z * (1 - a) + g * a).astype(np.uint8) # 扇屋の土間の板
# 裏庭：障子を下へ、植え込みを左へ、縁側
cp(700, 1122, 746, 1222, 700, 1008, f=7); sh = im.copy(); cp(813, 1078, 839, 1228, 813, 1078)
cp(562, 990, 588, 1318, 813, 990); cp(813, 1078, 839, 1228, 813, 1143, src=sh)
disc(697, 1185, 40, 629, 1172, src=O, f=5); disc(750, 1058, 43, 636, 1058, f=1.5)
for y, h in ((982, 195), (1177, 146)): cp(1500, 1046, 1573, 1046 + h, 742, y, src=O)
cv2.line(im, (u(742), u(982)), (u(742), u(1323)), (22, 24, 28), 3); s = im[u(982):u(1323), u(728):u(742) - 1].astype(np.float32); s *= np.linspace(1, .55, s.shape[1])[None, :, None]; im[u(982):u(1323), u(728):u(742) - 1] = s.astype(np.uint8)
# 抜けた戸を足す：酒屋の表、物置の下
cp(906, 958, 1038, 986, 1493, 450, src=O); cp(906, 958, 1038, 986, 1242, 2117, src=O)
# 宿のいちばん左の、多い提灯と明かり
m = np.zeros(im.shape[:2], np.uint8); cv2.circle(m, (u(174), u(277)), u(28), 255, -1); m[:u(257)] = 0; im = cv2.inpaint(im, m, 5, cv2.INPAINT_TELEA)
disc(110, 340, 26, 174, 285, src=im, f=6)
y0, y1, x1 = u(258), u(452), u(300); z = im[y0:y1, :x1].astype(np.float32); low = cv2.GaussianBlur(cv2.copyMakeBorder(z, 80, 80, 80, 80, cv2.BORDER_REPLICATE), (0, 0), 22)[80:-80, 80:-80]; t = im[u(330):u(440), u(700):u(900)].reshape(-1, 3).mean(0) * .93
yy, xx = np.mgrid[y0:y1, 0:x1] / K; w = np.exp(-((xx - 165) / 80) ** 4 - ((yy - 258) / 150) ** 4)[..., None]; im[y0:y1, :x1] = np.clip(z / low * (low * (1 - w) + t * w), 0, 255).astype(np.uint8)
im[u(236):u(258), u(150):u(200)] = np.where(im[u(236):u(258), u(150):u(200)] > 0, O[u(236):u(258), u(150):u(200)], 0)
cp(640, 258, 740, 330, 124, 258, src=np.clip(O * .95, 0, 255).astype(np.uint8), f=10); cp(662, 257, 712, 275, 149, 257, src=np.clip(O * .95, 0, 255).astype(np.uint8))
# 閉まった店の格子は木の色に
z = im[u(236):u(258), u(1496):u(1621)]; g = z.max(2).astype(np.float32)[..., None]; z[:] = np.clip(g * np.float32((.45, .62, .85)), 0, 255).astype(np.uint8)
cv2.imwrite(str(RT / 'art/roji90_n_src.jpg'), im, [cv2.IMWRITE_JPEG_QUALITY, 93])
