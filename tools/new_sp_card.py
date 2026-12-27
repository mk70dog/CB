# v516：特別札を1枚だけ作る（白い地・ほかの特別札と同じ作り）。リポジトリ直下で
#   python3 tools/new_sp_card.py nito 二刀受け 2 1 絵.jpg [面袈胴] [大きさ0.85]
# → cards/s_<key>.jpg と、受けの技の印（chips）を付けた cards/r_s_<key>.jpg
# PLAIN=1 で「特」の印なし、OUT=cards/k35.jpg で出す先を変える（ふつうの札）。絵に K20 などと書くと build_cards_ac の K の札の人物を使う
# 絵がまだないときは 絵 に block を書くと、受け止めるの札の人物を仮に使う
import sys, os
key, name, t, sp, art = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
chip = sys.argv[6] if len(sys.argv) > 6 else ''; S = float(sys.argv[7]) if len(sys.argv) > 7 else .85
sys.argv = ['tools/build_cards_ac.py', '/tmp/men/out']
os.chdir(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
src = open('tools/build_cards_ac.py', encoding='utf-8').read(); exec(src[:src.index('RS_ = [')])
from PIL import Image, ImageDraw as D_, ImageFilter as F_
rs = open('tools/reach_cards.py', encoding='utf-8').read(); exec(rs.split('for n, hit in JOBS.items():')[0])
exec(rs[rs.index('from PIL import ImageFont'):rs.index('GUARD =')])
def place(a, S, XO, YB):
  w, h = a.size; W_, H_ = int(w / S), int(h / S); mk = Image.new('L', (w, h), 0); D_.Draw(mk).rectangle((int(w * .06), int(h * .06), int(w * .94), h), fill=255); mk = mk.filter(F_.GaussianBlur(w * .03))
  cv = Image.new('RGB', (W_, H_), (255, 255, 255)); cv.paste(a, (int((W_ - w) * XO), int(H_ - h - H_ * YB)), mk); return cv
if art == 'block': s_, i_ = K[9][0], K[9][1]; a = acell(s_, i_)
elif art.startswith('K') and art[1:].isdigit(): a = acell(K[int(art[1:])][0], K[int(art[1:])][1])
else: a = lift(Image.open(art).convert('RGB'))
c = action(place(a, S, float(os.environ.get('XO', .5)), float(os.environ.get('YB', 0))), name, os.environ.get('SUB', ''), t, sp); d = ImageDraw.Draw(c)
if not os.environ.get('PLAIN'): d.rounded_rectangle((30, 470, 110, 550), 10, fill=INK); d.text((70, 478), '特', font=f(56), fill=CRM, anchor='ma')
c = c.resize((240, 348), Image.LANCZOS); c.save(os.environ.get('OUT') or f'cards/s_{key}.jpg', quality=88)
if chip:
  g = chips(chip); c = c.convert('RGBA'); x, y = 18, 96
  c.alpha_composite(Image.new('RGBA', (g.width + 6, g.height + 6), (255, 255, 255, 235)), (x - 3, y - 3)); c.alpha_composite(g, (x, y)); c.convert('RGB').save(f'cards/r_s_{key}.jpg', quality=92)
print('ok', key)
