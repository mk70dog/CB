# 文箱の絵（白い地）を切り抜いて、暗い盤で見えるように明るくし、生成りの細いふちを付けた PNG にする：python3 tools/fubako.py もとの絵 出す先.png
import sys, cv2, numpy as np
a = cv2.imread(sys.argv[1]); h, w = a.shape[:2]; f = (a.min(axis=2) > 236).astype(np.uint8); m = np.zeros((h + 2, w + 2), np.uint8); cv2.floodFill(f, m, (3, 3), 2)
al = np.where(f == 2, 0, 255).astype(np.uint8); n, lb, st, _ = cv2.connectedComponentsWithStats((al > 0).astype(np.uint8)); al = np.where(lb == 1 + st[1:, 4].argmax(), 255, 0).astype(np.uint8); al = cv2.erode(al, np.ones((5, 5), np.uint8))
R = max(3, w // 70); rim = cv2.dilate(al, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2 * R + 1, 2 * R + 1))); rim = cv2.GaussianBlur(rim, (0, 0), 1.5); k = cv2.GaussianBlur(al, (0, 0), 1.2)[..., None] / 255.
c = np.clip((a / 255.) ** .62 * 1.05, 0, 1) * k + np.array([170, 215, 240]) / 255. * (1 - k); y, x = np.where(rim > 9); r = np.dstack([(c * 255).astype(np.uint8), rim])[y.min():y.max() + 1, x.min():x.max() + 1]
cv2.imwrite(sys.argv[2], cv2.resize(r, (240, round(r.shape[0] * 240 / r.shape[1])), interpolation=cv2.INTER_AREA))
