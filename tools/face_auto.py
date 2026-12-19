# v381：顔のアイコンを絵から自動で切り出す（髪の上端と頭の左右のまん中を墨の濃さで探す）。
#   python3 tools/face_auto.py 絵.jpg pt/xx.jpg
import sys
import numpy as np
from PIL import Image
def face(src, out, size=.36, cyr=.115, ymin=.03):
  im = Image.open(src).convert('RGB'); W, H = im.size; g = np.asarray(im.convert('L'), float)
  dark = g < 110; m = int(W * .12)
  rows = dark[:, m:W - m].sum(1)
  y0 = next(y for y in range(int(H * ymin), H) if rows[y:y + 6].min() >= W * .05)  # 髪の上端（槍の穂先など細いものは飛ばす）
  band = dark[y0 + int(H * .03):y0 + int(H * .16), m:W - m]
  xs = np.where(band.any(0))[0] + m
  cols = band.sum(0); w = np.where(cols > 0)[0] + m
  lo, hi = np.percentile(w, 8), np.percentile(w, 92); cx = (lo + hi) / 2
  S = int(W * size); top = int(min(max(0, y0 + H * cyr - S / 2), H - S)); left = int(min(max(0, cx - S / 2), W - S))
  im.crop((left, top, left + S, top + S)).resize((150, 150), Image.LANCZOS).save(out, quality=88)
if __name__ == '__main__': face(sys.argv[1], sys.argv[2], ymin=float(sys.argv[3]) if len(sys.argv) > 3 else .03)  # 3つ目：髪を探しはじめる高さ（上に槍などがある絵）
