# 札「熊の胆」（v732）：art/kuma_src.jpg を札にする。python3 tools/kuma_card.py [出す先]。題字の下・速さの左に収まる大きさで置く
import os, sys
import numpy as np
from PIL import Image, ImageDraw
OUT = sys.argv[1] if len(sys.argv) > 1 else 'cards/k38.jpg'
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')); sys.argv = ['tools/build_cards_ac.py']
src = open('tools/build_cards_ac.py').read(); ns = {'__file__': os.path.abspath('tools/build_cards_ac.py'), '__name__': 'x'}; exec(src[:src.index('def result')], ns)
im = Image.open('art/kuma_src.jpg').convert('RGB').point(lambda v: 255 if v > 243 else v)
a = np.asarray(im.convert('L')) < 225; ys = np.where(a.sum(1) > 3)[0]; xs = np.where(a.sum(0) > 3)[0]; im = im.crop((xs[0] - 10, ys[0] - 10, xs[-1] + 10, ys[-1] + 10))
H = 332; W = round(im.width * H / im.height); im = im.resize((W, H), Image.LANCZOS); cv = Image.new('RGB', (400, 580), 'white'); cv.paste(im, (24, 206))
m = Image.new('L', (400, 580), 0); d = ImageDraw.Draw(m); d.rectangle((18, 150, 381, 561), fill=255); d.rectangle((140, 18, 381, 150), fill=255)
ns['soft'] = lambda art, w, h: (Image.new('RGB', (w, h), 'white'), Image.new('L', (w, h), 255)); ns['paper'] = lambda seed: Image.composite(cv, Image.new('RGB', (400, 580), 'white'), m)
o = ns['action'](Image.new('RGB', (330, 440), 'white'), '熊の胆', '', 3, 5); o.convert('RGB').resize((240, 348), Image.LANCZOS).save(OUT, quality=92)
