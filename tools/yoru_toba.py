# 賭場改めの盤 art/b5a_src.jpg：python3 tools/yoru_toba.py　北の座敷を暗くする（v858・見本イ＝ろうそく2本だけ。ダルマさん 2026-12-30 00:05）。b5.jpg を直したら流す　そのあと tools/ponto_yoru.py も流す（ゲームで使うのは b5t.jpg・v946）
# 江戸の火消し・二つの一家は、もとの b5.jpg のまま
import cv2, numpy as np
i = cv2.imread('b5.jpg').astype(np.float32); h, w = i.shape[:2]
import json, subprocess
hx = json.loads(subprocess.run(['node', '-e', "global.MAPDATA=require('./mapdata_node.js');const h=require('./engine.js').F[4].hex;console.log(JSON.stringify([h.W,h.origin]))"], capture_output=True, text=True).stdout)
k = w / hx[0]; ox, oy = hx[1]; P = lambda r, n: (ox + (n - 1) * 36 + (18 if r % 2 else 0), oy + r * 31.177)
Y, X = np.mgrid[0:h, 0:w].astype(np.float32) / k
x0, x1, y0, y1 = P(1, 18)[0] - 11, P(1, 25)[0] + 11, 4, P(4, 20)[1] + 17   # 座敷（土間・賭場・縁側）の内側
m = np.zeros((h, w), np.float32); m[int(y0 * k):int(y1 * k), int(x0 * k):int(x1 * k)] = 1; m = cv2.GaussianBlur(m, (0, 0), 2 * k)[..., None]
C = [(P(0, 22)[0] + 19, P(0, 22)[1] + 4), (P(4, 22)[0] + 19, P(4, 22)[1] - 2)]   # ろうそく2本
side = np.clip(np.maximum((P(1, 20)[0] + 26 - X) / 14, (X - P(1, 25)[0] + 18 + 14) / 14), 0, 1)   # 土間（西）と縁側（東）。v862：床板や戸が分かるくらいに
g = .24 + .62 * side + sum(.62 * np.exp(-((X - x) ** 2 + (Y - y) ** 2) / (2 * 36 ** 2)) for x, y in C); g = np.clip(g, 0, 1)[..., None]
gray = i.mean(axis=2, keepdims=True) * .75 + i * .25; cold = gray * np.array([1.0, .74, .62], np.float32); a = np.clip(g * 1.3, 0, 1)
o = (cold * (1 - a) + i * np.array([.76, .92, 1.0], np.float32) * a) * g
o = i * (1 - m) + o * m; cv2.imwrite('art/b5a_src.jpg', np.clip(o, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 86])
