# v513：札の地（和紙・生成り）を真っ白にする。墨や赤など色の濃い所はそのまま。リポジトリ直下で
#   python3 tools/whiten.py 画像…（上書き）
import sys
import numpy as np
from PIL import Image
def whiten(im, lo=200, hi=244):
  a = np.asarray(im.convert('RGB')).astype(np.float32); ch = a.max(2) - a.min(2); L = a.mean(2)
  t = np.clip((L - lo) / (hi - lo), 0, 1) * np.clip(1 - (ch - 12) / 20, 0, 1)  # 明るく色の薄い所だけ白へ
  return Image.fromarray(np.clip(a + (255 - a) * t[..., None], 0, 255).astype(np.uint8))
if __name__ == '__main__':
  for p in sys.argv[1:]: whiten(Image.open(p)).save(p, quality=90)
  print(len(sys.argv) - 1, 'whitened')
