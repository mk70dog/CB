# v233：人物カードの駒を新しい形に描き直す（名前の下の駒を消して、同じ場所に描き直す）。リポジトリ直下で
#   python3 tools/render_counters.py tools/card_units.json /tmp/cnt 1   （駒の絵。向き1＝矢印が下。v233 から絵は46×46の範囲）
#   python3 tools/card_recounter.py [出力先（省略で pc/）] [カード名…]
# 駒の場所（上・大きさ）は tools/card_cnt_place.json（card_layout.py で置いたときの値）
import sys, os, json
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
b = open(R + '/tools/build_cards.py').read(); g = {'__file__': R + '/tools/build_cards.py'}; exec(b[:b.index('def card(')], g)
PAPER = g['PAPER']; place = json.load(open(R + '/tools/card_cnt_place.json'))
out = sys.argv[1] if len(sys.argv) > 1 else R + '/pc'; only = sys.argv[2:]; cdir = '/tmp/cnt'
for name, (top, size) in sorted(place.items()):
  if only and name not in only: continue
  im = Image.open(f'{R}/pc/{name}.jpg').convert('RGB')
  x0 = 592 - size; e = (round(size * 46 / 38) - size) // 2 + 2; im.paste(PAPER.crop((x0 - 6, top - 6, 598, top + size + e)), (x0 - 6, top - 6))  # v244：前の駒の矢印の先まで消す  # 前の駒を消す
  big = round(size * 46 / 38); c = Image.open(f'{cdir}/{name}.png').convert('RGBA').resize((big, big), Image.LANCZOS)
  im.paste(c, (x0 - (big - size) // 2, top - (big - size) // 2), c)
  im.save(f'{out}/{name}.jpg', quality=88); print(name, top, size)
