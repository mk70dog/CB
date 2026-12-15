# 特技の札（cards/s_<名>.jpg）を作る。絵は src/gemini/special_cards.jpg（4×2、左上から下の SP の順）があればそれを使い、
# なければ今ある札の絵で仮に作る。使い方：python3 tools/build_cards_sp.py [出力先]
import sys, os
sys.argv = [sys.argv[0], sys.argv[1] if len(sys.argv) > 1 else os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])), '..')) + '/.sp_tmp']
src = open(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])), 'build_cards_ac.py')).read().split('# 札：')[0]
exec(src)
OUT2 = OUT if not OUT.endswith('.sp_tmp') else R
SP = [('tanzutsu', '短筒', '', 1, 1, None), ('nukiuchi', '抜き打ち', '', 1, 1, (4, 7)), ('sandan', '三段突き', '', 2, 3, (2, 0)), ('katate', '片手打ち', '', 1, 2, (2, 1)),
      ('kodachi', '小太刀', '', 2, 2, (1, 7)), ('mikiri', '見切り', '', 1, 1, (2, 5)), ('kabuto', '兜割り', '', 2, 3, (1, 3))]
GS = G + 'special_cards.jpg'; GSI = Image.open(GS).convert('RGB') if os.path.exists(GS) else None
def scell(i):  # 枠線のない絵なので、人物を中心に 3:4 で切り出す
  w, h = GSI.size; c, r = i % 4, i // 4; cw = w / 4; ch = cw * 4 / 3; cy = h * (.27 if r == 0 else .745)
  return lift(GSI.crop((int(cw * c), int(cy - ch / 2), int(cw * (c + 1)), int(cy + ch / 2))))
os.makedirs(OUT2 + '/cards', exist_ok=True); allc = []
for j, (key, n, sub, t, sp, alt) in enumerate(SP):
  one = G + f'special_{key}.jpg'  # 1枚ずつ描き直した絵があればそれを使う
  art = lift(Image.open(one).convert('RGB')) if os.path.exists(one) else scell(j) if GSI else (acell(*alt) if alt else Image.new('RGB', (330, 440), (250, 249, 244)))
  c = action(art, n, sub, t, sp); d = ImageDraw.Draw(c)
  d.rounded_rectangle((30, 470, 110, 550), 10, fill=INK); d.text((70, 478), '特', font=f(56), fill=CRM, anchor='ma')
  c.resize((240, 348), Image.LANCZOS).save(f'{OUT2}/cards/s_{key}.jpg', quality=88); allc.append(c)
cw, ch = W2 // 2, H2 // 2
sh = Image.new('RGB', (len(allc) * (cw + 6) + 6, ch + 12), (42, 36, 28))
for i, c in enumerate(allc): sh.paste(c.resize((cw, ch)), (6 + i * (cw + 6), 6))
sh.save('/tmp/cards_sp.jpg', quality=85); print(len(allc), 'gemini' if GSI else 'stand-in')
