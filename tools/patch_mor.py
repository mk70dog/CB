# v223：胆をライフに（全員−2、最大8）・反応をなくした。人物カードの絵を直す（リポジトリ直下で）
#   python3 tools/patch_mor.py [出力先フォルダ（省略で pc/ を上書き）] [カード名…]
# 1) 胆力の箱の数字を新しい胆に 2) 「崩れると〇」と反応の丸を消す 3) 下の「傷 軽軽重瀕」を「胆 1〜胆」の欄に
import sys, os, json, re, ast
from PIL import Image, ImageDraw, ImageFont
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
src = open(R + '/tools/build_cards.py').read(); cut = src.index('def card(')
g = {'__file__': R + '/tools/build_cards.py'}; exec(src[:cut], g)  # 和紙（PAPER）と字
src2 = src[src.index('def plist('):src.index('for p in OM:')]; exec(src2, g)
PAPER, f, fy, kan = g['PAPER'], g['f'], g['fy'], g['kan']
RED, CRM = (163, 32, 26), (246, 233, 208)
mor = json.load(open('/tmp/mor.json'))
for k, p in enumerate(g['OM']): mor.setdefault(f'om{k:02d}', [p[5] - 2, p[0]])
for k, p in enumerate(g['SK']): mor.setdefault(f'sk{k:02d}', [p[5] - 2, p[0]])
out = sys.argv[1] if len(sys.argv) > 1 else R + '/pc'; only = sys.argv[2:]
for name, (m, who) in sorted(mor.items()):
  if only and name not in only: continue
  im = Image.open(f'{R}/pc/{name}.jpg').convert('RGB'); dr = ImageDraw.Draw(im)
  x0, y0 = 330, 110 + 2 * 92; dr.rounded_rectangle((x0, y0, x0 + 84, y0 + 84), 6, fill=(179, 38, 30))
  dr.text((x0 + 42, y0 + 10), '胆力', font=f(19), fill=CRM, anchor='ma'); dr.text((x0 + 42, y0 + 34), kan[m], font=f(38), fill=CRM, anchor='ma')
  im.paste(PAPER.crop((328, 386, 418, 500)), (328, 386))  # 崩れると・反応
  # 下の傷の欄：赤い枠を探して高さを決める
  a = im.load(); yw = None
  for y in range(640, 840):
    if sum(1 for x in range(108, 152) if a[x, y][0] > 100 and a[x, y][0] - a[x, y][1] > 45) > 28: yw = y; break
  if yw is None: print('欄が見つからない', name); continue
  im.paste(PAPER.crop((44, yw - 4, 470, yw + 38)), (44, yw - 4))
  dr.text((50, yw + 4), '胆', font=f(19), fill=RED)
  for j in range(m): dr.rounded_rectangle((104 + j * 40, yw, 138 + j * 40, yw + 32), 4, outline=RED, width=2); dr.text((121 + j * 40, yw + 7), str(j + 1), font=f(16), fill=RED, anchor='ma')
  im.save(f'{out}/{name}.jpg', quality=88); print(name, who, m, yw)
