# v238：人物カードの「得意」の欄だけを書きかえる（前のルールのままの文を直す）。リポジトリ直下で
import os
from PIL import Image, ImageDraw
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
b = open(R + '/tools/build_cards.py').read(); g = {'__file__': R + '/tools/build_cards.py'}; exec(b[:b.index('def card(')], g)
PAPER, fy, INK = g['PAPER'], g['fy'], g['INK']
NEW = {'om00': '短筒：決闘でだけ撃てる', 'om01': '—', 'om02': '—（素手）', 'om03': '小太刀：受け止めでは止まらない', 'om04': '片手打ち：2マス先まで届く',
       'om05': '小太刀：鴨居にかからない', 'om10': '—', 'om11': '—', 'sk00': '指揮：離れすぎた味方は動き出しが遅れる', 'yg03': '—'}
for k, v in NEW.items():
  im = Image.open(f'{R}/pc/{k}.jpg').convert('RGB'); a = im.load()
  rows = [y for y in range(540, 760) if sum(1 for x in range(50, 92) if a[x, y][0] > 130 and a[x, y][0] - a[x, y][1] > 60) > 3]
  starts = [y for i, y in enumerate(rows) if i == 0 or y - rows[i - 1] > 6]
  y = starts[1] - 3  # 2つめの赤い見出し＝得意
  x1 = 592
  im.paste(PAPER.crop((108, y - 4, x1, y + 30)), (108, y - 4)); dr = ImageDraw.Draw(im)
  fs = 24
  while fs > 15 and dr.textlength(v, font=fy(fs)) > x1 - 116: fs -= 1
  dr.text((112, y + (24 - fs) / 2 - 2), v, font=fy(fs), fill=INK)
  im.save(f'{R}/pc/{k}.jpg', quality=88); print(k, y, v)
