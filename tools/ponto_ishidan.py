# v963（ダルマさん 2027-01-02 15:07「あ」・15:12「ok」）：先斗町の河原から四条通への石段。上の竹の戸を消し、段を通りまで続ける。python3 tools/ponto_ishidan.py 絵…（1枚に1回だけ。b5.jpg は furubi.py が作ったあと、art/b5a_src.jpg は b5.jpg から）
# 雪の b5y.jpg には、もともと戸がない。このあと tools/ponto_yoru.py を流す
import sys, cv2, numpy as np
K = 3189 / 1147; X0, Y0 = int(930 * K), int(1680 * K); q = lambda v: round(v / 4)
def run(n):
  im = cv2.imread(n); w, h = q(1224), q(890); a = im[Y0:Y0 + h, X0:X0 + w].copy(); s = a.copy(); l, r = q(326), q(918)
  t = a[q(520):q(560), q(400):q(860)].astype(int).mean((0, 1))
  if not t[1] > t[0] + 2: print(n, '戸の緑がない。何もしない', t); return
  d, top = q(75), q(447); a[top:top + d, l:r] = s[q(297):q(297) + d, l:r]; e = q(566); a[top + d:e - 1, l:r] = s[q(222):q(222) + e - 1 - top - d, l:r]; a[e - 1:e + 1, l:r] = s[q(566) - 1:q(566) + 1, l:r].min(0) * 0 + 12 # 2段足して、通りとの境に線
  y = np.arange(e + 1, q(640)); R = s[2 * q(640) - y, :].astype(np.float32); m = np.zeros(w, np.float32); m[l + 3:r - 3] = 1; m = cv2.GaussianBlur(m[None], (0, 0), 3)[0][None, :, None]; g = np.ones(len(y), np.float32); g[-6:] = np.linspace(1, 0, 6); m = m * g[:, None, None]
  a[y] = (a[y] * (1 - m) + R * m).astype(np.uint8); im[Y0:Y0 + h, X0:X0 + w] = a; cv2.imwrite(n, im, [cv2.IMWRITE_JPEG_QUALITY, 88]); print(n, 'よし')
if __name__ == '__main__':
  for n in sys.argv[1:]: run(n)
