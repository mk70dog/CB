# v945：流れる霧の絵（つなぎ目のない、むら）を作る。python3 tools/kiri.py → parts/kiri1.png・kiri2.png。使うのは kiri.js
import numpy as np
from PIL import Image
W, H = 416, 292
def tile(seed, ax, ay, col, out):
  r = np.random.RandomState(seed).randn(H, W); fy = np.fft.fftfreq(H)[:, None] * H / ay; fx = np.fft.fftfreq(W)[None] * W / ax
  a = np.real(np.fft.ifft2(np.fft.fft2(r) / (1 + (fx ** 2 + fy ** 2)) ** 1.25)); a = (a - a.mean()) / a.std(); im = np.zeros((H, W, 4), np.uint8); im[..., :3] = col; im[..., 3] = np.clip(.42 + .34 * a, 0, 1) ** 1.35 * 255
  Image.fromarray(im, 'RGBA').save(out, optimize=True)
tile(5, 3.2, 5.5, (104, 121, 146), 'parts/kiri1.png'); tile(9, 2.4, 3.6, (92, 108, 134), 'parts/kiri2.png')
