# 押し借りの蔵の金箱（真上からの絵・白い地）を切り抜いて parts/kinbako.png に。取っ手の中の白も抜く。python3 tools/kinbako.py 出す先.png [明るさγ]
import sys, cv2, numpy as np
a = cv2.imread('art/kinbako_src.jpg'); g = float(sys.argv[2]) if len(sys.argv) > 2 else 1.5
w = (a.min(axis=2) > 238).astype(np.uint8); n, lb, st, _ = cv2.connectedComponentsWithStats(w); al = np.full(w.shape, 255, np.uint8)
for k in range(1, n):
  if st[k, 4] > 9000: al[lb == k] = 0
al = cv2.GaussianBlur(cv2.erode(al, np.ones((5, 5), np.uint8)), (0, 0), 1.2); y, x = np.where(al > 127); B = (slice(y.min(), y.max() + 1), slice(x.min(), x.max() + 1))
r = np.dstack([(np.clip((a / 255.) ** g, 0, 1) * 255).astype(np.uint8), al])[B]; cv2.imwrite(sys.argv[1], cv2.resize(r, (240, round(r.shape[0] * 240 / r.shape[1])), interpolation=cv2.INTER_AREA)); print(r.shape)
