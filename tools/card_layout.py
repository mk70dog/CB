# v225：人物カードの駒を名前の下へ大きく移し、右下（もとの駒の場所）に特技の札を置く（案1）。リポジトリ直下で
#   python3 tools/render_counters.py tools/card_units.json /tmp/cnt 1   （駒の絵。向き1＝名前が上）
# 注意：元のカード（駒が右下にあるもの）に一度だけかける。二度かけると駒が二重になる
#   python3 tools/card_layout.py 人物.json /tmp/cnt [出力先（省略で pc/）] [カード名…]
import sys, os, json
from PIL import Image, ImageDraw, ImageFilter
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
b = open(R + '/tools/build_cards.py').read(); g = {'__file__': R + '/tools/build_cards.py'}
exec(b[:b.index('def card(')], g); exec(b[b.index('def plist('):b.index('for p in OM:')], g); exec(b[b.index('RS = ['):b.index('SIDE_RS')], g)
PAPER = g['PAPER']
info = {}
for tag, L in (('om', g['OM']), ('sk', g['SK']), ('yg', g['YG']), ('rs', g['RS'])):
  for k, p in enumerate(L): info[f'{tag}{k:02d}'] = (p[0], p[1], p[7] if tag != 'om' else (p[7] if isinstance(p[7], int) and p[7] > 0 else 0))
units = json.load(open(sys.argv[1])); cdir = sys.argv[2]; out = sys.argv[3] if len(sys.argv) > 3 else R + '/pc'; only = sys.argv[4:]
for name, u in sorted(units.items()):
  if only and name not in only: continue
  n, yomi, ld = info[name]
  im = Image.open(f'{R}/pc/{name}.jpg').convert('RGB')
  # もとの駒（右下）を消す：駒の黒い丸があるときだけ
  a = im.load(); dark = sum(1 for x in range(500, 580, 4) for y in range(730, 810, 4) if sum(a[x, y]) < 200)
  if dark > 30: im.paste(PAPER.crop((484, 706, 600, 826)), (484, 706))
  # 名前と読みの墨の下の端を、絵から探す（字の大きさがカードごとにちがうため）
  def inkend(x0, x1, y0=55):
    last, gap = y0, 0
    for y in range(y0, 520):
      if any(sum(a[x, y]) < 330 for x in range(x0, x1, 2)): last, gap = y, 0
      else:
        gap += 1
        if gap > 34: break
    return last
  top = max(inkend(532, 596), inkend(492, 514)) + 14; size = max(80, min(124, 506 - top))
  ld = sum(1 for x in range(432, 496, 2) for y in range(432, 486, 2) if a[x, y][0] > 120 and a[x, y][0] - a[x, y][1] > 50) > 20  # 指揮の札がある
  if ld and top + size > 424: size = max(min(size, 424 - top), min(size, 92))  # 指揮の札にかからない（上に収まらなければ右に）
  if u.get('kago'): top += 12; size = min(size, 506 - top)
  c = Image.open(f'{cdir}/{name}.png').convert('RGBA').resize((size, size), Image.LANCZOS)
  im.paste(c, (592 - size, top), c)
  for sp in (u.get('sp') or [])[:1]:
    cd = Image.open(f'{R}/cards/s_{sp}.jpg').convert('RGB'); w, h = 100, 145; cd = cd.resize((w, h), Image.LANCZOS); x, y = 486, 686
    sh = Image.new('L', (w + 16, h + 16), 0); ImageDraw.Draw(sh).rounded_rectangle((8, 8, w + 8, h + 8), 6, fill=110); sh = sh.filter(ImageFilter.GaussianBlur(4))
    im.paste((60, 40, 20), (x - 5, y - 3), sh); mk = Image.new('L', (w, h), 0); ImageDraw.Draw(mk).rounded_rectangle((0, 0, w - 1, h - 1), 6, fill=255); im.paste(cd, (x, y), mk)
  im.save(f'{out}/{name}.jpg', quality=88); print(name, n, top, size, u.get('sp'))
