# v337：攻めの実行札に、届く範囲の小さなマスの図を左上（時の下）に入れた絵を作る → cards/r_*.jpg
# 赤＝そのまま届く、橙＝届くが攻め−1（中段・下段から2マス先＝切っ先）。上が正面、▲が自分
import math, sys
from PIL import Image, ImageDraw
def hexpts(cx, cy, r): return [(cx + r * math.cos(math.radians(a)), cy + r * math.sin(math.radians(a))) for a in range(-90, 270, 60)]
def diagram(hit, r=9):
  W, H = int(r * 7.2), int(r * 6.6); im = Image.new('RGBA', (W * 4, H * 4), (0, 0, 0, 0)); d = ImageDraw.Draw(im); R = r * 4; hw = R * math.sqrt(3)
  cx0, cy0 = W * 2, H * 4 - R * 1.25; pos = lambda q, s: (cx0 + q * hw + s * hw / 2, cy0 - s * R * 1.5)
  cells = {(q, s): 'n' for (q, s) in [(-1, 0), (1, 0), (-2, 1), (-1, 1), (0, 1), (1, 1), (-2, 2), (-1, 2), (0, 2), (1, 2)]}; cells[(0, 0)] = 'me'; cells.update(hit)
  for (q, s), t in cells.items():
    x, y = pos(q, s); d.polygon(hexpts(x, y, R * .93), fill={'me': (70, 60, 50, 255), 'a': (200, 40, 30, 235), 'b': (235, 150, 40, 235), 'c': (60, 140, 70, 235), 'n': (255, 255, 255, 0)}[t], outline=(60, 45, 35, 255), width=5)
  x, y = pos(0, 0); d.polygon([(x, y - R * .55), (x - R * .35, y + R * .25), (x + R * .35, y + R * .25)], fill=(255, 230, 170, 255))
  return im.resize((W, H), Image.LANCZOS)
ADJ = {(-1, 1): 'a', (0, 1): 'a'}
SWORD_UP = {**ADJ, (-1, 2): 'a'}     # 上段・八相から：真正面の2マス先も −1 なし
SWORD_LOW = {**ADJ, (-1, 2): 'b'}    # 中段・下段から：真正面の2マス先は −1
WIDE = {**ADJ, (-2, 2): 'a', (-1, 2): 'a', (0, 2): 'a'}  # 踏み込む・片手打ち：2マス先の3マス
CUT = {(-1, 1): 'b', (0, 1): 'b', (-1, 2): 'a'}    # v521：斬り（v464 から）：1マス先は近すぎで −1（だいだい）、2マス先の真正面がふつう（赤）
PIERCE = {(-1, 1): 'a', (0, 1): 'a', (-1, 2): 'a'} # 突き・三段突き・小太刀：近すぎの −1 はない
NEAR = {(-1, 1): 'c', (0, 1): 'c', (-1, 2): 'a'}   # v524：小手・胴（ふつうの斬る）：1マス先は近間で＋1（緑）
JOBS = {'k03': CUT, 'k04': CUT, 'k05': CUT, 'k06': NEAR, 'k07': NEAR, 'k08': PIERCE,
        's_katate': WIDE, 's_sandan': PIERCE, 's_kabuto': CUT, 's_kodachi': PIERCE, 's_nukiuchi': CUT,
        's_kotengu': CUT, 's_shodachi': CUT, 's_rikioshi': CUT, 's_harite': ADJ, 's_taiatari': ADJ}
for n, hit in JOBS.items():
  c = Image.open(f'cards/{n}.jpg').convert('RGBA').resize((240, 348)); g = diagram(hit); x, y = 18, 96
  c.alpha_composite(Image.new('RGBA', (g.width + 6, g.height + 6), (255, 255, 255, 235)), (x - 3, y - 3)); c.alpha_composite(g, (x, y))
  c.convert('RGB').save(f'cards/r_{n}.jpg', quality=92)
print(len(JOBS))
# v338：受けの実行札には、止める技の小さな札（面・袈・逆・胴・小・突、止めるものを青）を同じ場所に入れる
from PIL import ImageFont
FT = ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', 11)
TCH = ['面', '袈', '逆', '胴', '小', '突']
def chips(stop):
  im = Image.new('RGBA', (64, 40), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
  for k, t in enumerate(TCH):
    x = (k % 3) * 21 + 1; y = (k // 3) * 20 + 1; on = t in stop
    d.rounded_rectangle([x, y, x + 19, y + 18], 3, fill=(40, 90, 150, 240) if on else (255, 255, 255, 0), outline=(60, 45, 35, 255) if on else (170, 160, 150, 255), width=1)
    d.text((x + 4, y + 1), t, font=FT, fill=(255, 255, 255) if on else (170, 160, 150))
  return im
GUARD = {'k09': '面袈胴', 'k10': '逆小突', 's_mikiri': '面袈逆胴小突'}
for n, stop in GUARD.items():
  c = Image.open(f'cards/{n}.jpg').convert('RGBA').resize((240, 348)); g = chips(stop); x, y = 18, 96
  c.alpha_composite(Image.new('RGBA', (g.width + 6, g.height + 6), (255, 255, 255, 235)), (x - 3, y - 3)); c.alpha_composite(g, (x, y))
  c.convert('RGB').save(f'cards/r_{n}.jpg', quality=92)
print('guard', len(GUARD))
