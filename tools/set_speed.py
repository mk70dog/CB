# v518：札の「速」の丸だけを描き直す（絵や地はそのまま）。リポジトリ直下で
#   python3 tools/set_speed.py 4 cards/k14.jpg [cards/....jpg ...]
# 札は 400×580 で作って 240×348 に縮めている。build_cards_ac.py の action() と同じ線・字体で速の丸を描き、その所だけ貼る。
import sys, os
from PIL import Image, ImageDraw
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sp = sys.argv[1]; files = sys.argv[2:]
g = {'__file__': R + '/tools/build_cards.py'}
exec(open(R + '/tools/build_cards.py', encoding='utf-8').read().split('def plist(fn):')[0], g)
f, BG, RED = g['f'], g['BG'], g['RED']
cv = Image.new('RGB', (400, 580), (255, 255, 255)); d = ImageDraw.Draw(cv)
d.rounded_rectangle((266, 426, 370, 550), 52, fill=BG, outline=RED, width=7); d.text((318, 436), '速', font=f(30), fill=RED, anchor='ma'); d.text((318, 466), sp, font=f(60), fill=RED, anchor='ma')
small = cv.resize((240, 348), Image.LANCZOS); box = (158, 254, 224, 332)
for p in files:
  im = Image.open(p).convert('RGB'); im.paste(small.crop(box), box[:2]); im.save(p, quality=92); print('ok', p)
