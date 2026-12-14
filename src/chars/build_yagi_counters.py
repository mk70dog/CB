# 芹沢鴨暗殺のカウンター（表・裏）。近江屋のカウンター（omiya_counters_sumi.png）と同じ作り
# 影絵は src/chars/yagi/sil_yg00〜06.png（なければ近江屋の影絵で仮に作る）
import os, sys
from PIL import Image, ImageDraw, ImageFont
os.chdir(os.path.dirname(os.path.abspath(__file__)))
FB = '/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc'
f = lambda s: ImageFont.truetype(FB, int(s))
kan = '〇一二三四五六七八九十'
CREAM = (239, 226, 194); BACK = (233, 208, 184); BRN = (122, 82, 50); RED = (176, 36, 28)
SIDE = {'tosa': (47, 93, 116), 'mima': (34, 37, 43)}
# 名前, 陣営, 攻, 守, 胆, 反応, 隊長, 仮の影絵
P = [('芹沢鴨', 'tosa', 7, 5, 10, 2, 0, 'sil03'), ('平山五郎', 'tosa', 5, 4, 8, 2, 0, 'sil09'), ('平間重助', 'tosa', 5, 4, 7, 2, 0, 'sil07'),
     ('土方歳三', 'mima', 6, 5, 9, 1, 1, 'sil06'), ('沖田総司', 'mima', 7, 5, 9, 1, 0, 'sil05'), ('山南敬助', 'mima', 5, 4, 8, 2, 0, 'sil08'), ('原田左之助', 'mima', 6, 4, 8, 1, 0, 'sil04')]
S = 2  # 2倍で描く（1枚 330×330）
def sil(k, fb):
  p = f'yagi/sil_yg{k:02d}.png'; return Image.open(p if os.path.exists(p) else fb + '.png').convert('RGBA')
def counter(k, p, back=False):
  n, sd, a, d, m, rx, ld, fb = p; c = SIDE[sd]; W = 172 * S
  im = Image.new('RGBA', (W, 165 * S), (0, 0, 0, 0)); dr = ImageDraw.Draw(im)
  dr.rounded_rectangle((0, 0, 165 * S - 1, 165 * S - 1), 9 * S, fill=BRN)
  dr.rounded_rectangle((4 * S, 4 * S, 161 * S, 161 * S), 6 * S, fill=BACK if back else CREAM)
  dr.rectangle((9 * S, 9 * S, 156 * S, 156 * S), outline=RED, width=int(1.5 * S))
  # 影絵
  s = sil(k, fb); bw, bh = 110 * S, 110 * S; s.thumbnail((bw, bh), Image.LANCZOS)
  if back: s.putalpha(s.getchannel('A').point(lambda v: v * 0.28))
  im.alpha_composite(s, (int(44 * S + (bw - s.width) / 2), int(14 * S + bh - s.height)))
  # 名前の帯（縦書き）
  dr.rectangle((10 * S, 10 * S, 38 * S, 124 * S), fill=c)
  fs = 21 if len(n) <= 4 else 17; y = 13 * S
  for ch in n: dr.text((24 * S, y), ch, font=f(fs * S), fill=(246, 236, 214), anchor='ma'); y += fs * S * 1.04
  # 下の帯
  dr.rectangle((10 * S, 125 * S, 155 * S, 155 * S), fill=BACK if back else CREAM); dr.line((10 * S, 125 * S, 155 * S, 125 * S), fill=RED, width=S)
  if back:
    dr.text((82 * S, 128 * S), f'胆力 {kan[max(m - 2, 0)]}', font=f(19 * S), fill=RED, anchor='ma')
    dr.rounded_rectangle((60 * S, 40 * S, 116 * S, 96 * S), 6 * S, fill=RED); dr.text((88 * S, 44 * S), '崩', font=f(40 * S), fill=(246, 236, 214), anchor='ma')
  else:
    dr.text((82 * S, 126 * S), f'{kan[a]}・{kan[d]}・{kan[m]}', font=f(22 * S), fill=(26, 20, 12), anchor='ma')
    dr.ellipse((122 * S, 15 * S, 150 * S, 43 * S), fill=CREAM, outline=RED, width=2 * S); dr.text((136 * S, 16 * S), kan[rx], font=f(18 * S), fill=RED, anchor='ma')
    if ld: dr.rounded_rectangle((42 * S, 13 * S, 64 * S, 31 * S), 3 * S, fill=RED); dr.text((53 * S, 13 * S), '指', font=f(13 * S), fill=(246, 236, 214), anchor='ma')
  # 向きの印（右）
  dr.polygon([(165 * S, 73 * S), (172 * S, 82 * S), (165 * S, 91 * S)], fill=RED)
  return im
os.makedirs('../../pc/cnt', exist_ok=True)
sh = Image.new('RGB', (2440, 640), (233, 225, 211)); d = ImageDraw.Draw(sh); d.text((40, 14), '芹沢鴨暗殺 カウンター（表・裏）', font=f(36), fill=(26, 20, 12))
for k, p in enumerate(P):
  fr, bk = counter(k, p), counter(k, p, True)
  fr.save(f'../../pc/cnt/yg{k:02d}.png'); bk.save(f'../../pc/cnt/yg{k:02d}b.png')
  x, y = 40 + (k % 6) * 400, 80 + (k // 6) * 270
  sh.paste(fr.resize((172, 165)), (x, y), fr.resize((172, 165))); sh.paste(bk.resize((172, 165)), (x + 180, y), bk.resize((172, 165)))
sh.save('yagi_counters.png'); print('ok')
