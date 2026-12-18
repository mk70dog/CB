# 昼の絵を夜の色にする（近江屋の二階の昼と夜の絵から求めた色の写しかた）。python3 tools/night_grade.py 入力 出力 [暗さ 0.85]
import sys, numpy as np
from PIL import Image
C = np.array([[0.111, -0.313, -0.194], [0.193, 0.761, 0.054], [0.209, 0.143, 0.876], [3.497, 0.956, 0.631]])
k = float(sys.argv[3]) if len(sys.argv) > 3 else .85
s = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(float)
o = np.clip((np.c_[s.reshape(-1, 3), np.ones(s.shape[0] * s.shape[1])] @ C) * k, 0, 255).reshape(s.shape).astype(np.uint8)
Image.fromarray(o).save(sys.argv[2], quality=92); print('ok')
