# 勝負札（一〜六）と裏：ダルマさんの絵（art/fuda_src.jpg、左から 六五四三二一）から切り出す（v647）。python3 tools/fuda_cards.py
import os
from pathlib import Path
import numpy as np
from PIL import Image, ImageDraw, ImageFont
RT = Path(__file__).resolve().parent.parent; W, H = 282, 480; RED = (200, 31, 38)
im = Image.open(RT / 'art/fuda_src.jpg').convert('RGB'); X = [49, 468, 886, 1305, 1723, 2142]
for k, x in enumerate(X):
  a = np.asarray(im.crop((x, 397, x + 386, 1054)).resize((W, H), Image.LANCZOS)).astype(float)
  a = np.clip((a - 22) / (236 - 22), 0, 1) * 255 # 紙のうすい影を消し、黒をしめる
  Image.fromarray(a.astype('uint8')).save(RT / f'fuda/f{6 - k}.png', optimize=True)
S = 3; c = Image.new('RGB', (W * S, H * S), (8, 7, 7)); d = ImageDraw.Draw(c); b = 19 * S
d.rectangle([b, b, W * S - b, H * S - b], outline=RED, width=5 * S)
d.text((W * S / 2, H * S / 2), '斬', font=ImageFont.truetype(str(RT / 'fonts/ReggaeOne-Regular.ttf'), 150 * S), fill=(245, 240, 228), anchor='mm')
c.resize((W, H), Image.LANCZOS).save(RT / 'fuda/back.png', optimize=True)
