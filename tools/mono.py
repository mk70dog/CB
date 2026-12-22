# v579：色ありの人物の絵を、いまの札に合う白黒にする（肌は白に近く、墨の線はそのまま）。場面の全員の色がそろうまでの、つなぎに使う
#   python3 tools/mono.py art/名前_color_src.jpg art/名前_mono_src.jpg
import sys
import numpy as np
from PIL import Image
a = np.asarray(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32)
g = a[..., 0] * .55 + a[..., 1] * .35 + a[..., 2] * .10  # 赤を強めに見て、肌を明るくする
g = np.clip(g * 255 / 228, 0, 255)
Image.fromarray(g.astype(np.uint8)).convert('RGB').save(sys.argv[2], quality=92); print('ok', sys.argv[2])
