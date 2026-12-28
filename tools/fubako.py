# 文箱の絵（白い地）を、余白もふちもなしで切り抜く（ダルマさん 2026-12-29 07:27「周りに余白なしにする」）：python3 tools/fubako.py もとの絵 出す先.png [明るさγ 0.72]
import sys, cv2, numpy as np
a = cv2.imread(sys.argv[1]); g = float(sys.argv[3]) if len(sys.argv) > 3 else .72; h, w = a.shape[:2]
f = (a.min(axis=2) > 225).astype(np.uint8); m = np.zeros((h + 2, w + 2), np.uint8); cv2.floodFill(f, m, (3, 3), 2)
al = np.where(f == 2, 0, 255).astype(np.uint8); n, lb, st, _ = cv2.connectedComponentsWithStats((al > 0).astype(np.uint8)); al = np.where(lb == 1 + st[1:, 4].argmax(), 255, 0).astype(np.uint8)
al = cv2.GaussianBlur(cv2.erode(al, np.ones((7, 7), np.uint8)), (0, 0), 1.2); y, x = np.where(al > 127); B = (slice(y.min(), y.max() + 1), slice(x.min(), x.max() + 1))
r = np.dstack([(np.clip((a / 255.) ** g, 0, 1) * 255).astype(np.uint8), al])[B]; cv2.imwrite(sys.argv[2], cv2.resize(r, (240, round(r.shape[0] * 240 / r.shape[1])), interpolation=cv2.INTER_AREA)); print(r.shape)
