# 近江屋二階の見本の図（Gemini に頼むときに添える）。一階の絵（art/omiya1f_gemini2.jpg）と同じ大きさ・同じ位置で描く
# 使い方：python3 src/sample/omiya_2f_plan.py 出力.png
import sys
from PIL import Image, ImageDraw, ImageFont, ImageEnhance
R = '/home/claude/cb/'
g = Image.open(R + 'art/omiya1f_gemini2.jpg').convert('RGB')
base = Image.blend(g, Image.new('RGB', g.size, (255, 255, 255)), .55)   # 一階は薄く下に敷く（二階のない所はこれが見える）
d = ImageDraw.Draw(base, 'RGBA')
F = lambda n: ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', n)
TAT, WOOD, ATTIC, DECK, VOID = (196, 214, 150), (205, 160, 110), (170, 135, 100), (190, 170, 130), (90, 80, 70)
def room(b, col, name, sub=None, fs=44):
  d.rectangle(b, fill=col + (255,))
  cx, cy = (b[0] + b[2]) / 2, (b[1] + b[3]) / 2
  d.text((cx, cy - (14 if sub else 0)), name, font=F(fs), fill=(20, 16, 11), anchor='mm')
  if sub: d.text((cx, cy + 34), sub, font=F(26), fill=(60, 40, 20), anchor='mm')
def tatami(b):
  x0, y0, x1, y1 = b
  for k in range(1, 4): d.line([(x0 + (x1 - x0) * k / 4, y0), (x0 + (x1 - x0) * k / 4, y1)], fill=(110, 130, 80), width=3)
  d.line([(x0, (y0 + y1) / 2), (x1, (y0 + y1) / 2)], fill=(110, 130, 80), width=3)
def stairs(b, up, label):   # up：上り口から見て上る向き（'E' か 'S'）
  x0, y0, x1, y1 = b; d.rectangle(b, fill=(150, 100, 60, 255))
  if up == 'E':
    for x in range(int(x0), int(x1), 26): d.line([(x, y0), (x, y1)], fill=(80, 50, 25), width=3)
  else:
    for y in range(int(y0), int(y1), 26): d.line([(x0, y), (x1, y)], fill=(80, 50, 25), width=3)
  d.rectangle(b, outline=(40, 25, 10), width=6)
  d.text(((x0 + x1) / 2, (y0 + y1) / 2), label, font=F(30), fill=(255, 245, 220), anchor='mm', stroke_width=3, stroke_fill=(60, 35, 15))
def W(a, b, w=12): d.line([a, b], fill=(45, 30, 20), width=w)
def SH(a, b): d.line([a, b], fill=(245, 245, 235), width=12); d.line([a, b], fill=(60, 90, 160), width=4)
# 二階の床（一階の母屋の上）
room((305, 717, 528, 2140), VOID, '', fs=40)   # 通り庭の上は吹き抜け（火袋）
for y in range(740, 2140, 120): d.line([(305, y), (528, y)], fill=(140, 100, 60), width=14)   # 梁
d.text((416, 1420), '吹き抜け', font=F(40), fill=(255, 245, 220), anchor='mm', stroke_width=4, stroke_fill=(30, 20, 10))
d.text((416, 1475), '（通り庭の上・床なし）', font=F(22), fill=(255, 245, 220), anchor='mm', stroke_width=3, stroke_fill=(30, 20, 10))
room((640, 717, 1037, 1108), TAT, ''); tatami((640, 717, 1037, 1108)); d.text((838, 900), '奥の八畳', font=F(48), fill=(20, 16, 11), anchor='mm'); d.text((838, 955), '（龍馬・中岡）', font=F(28), fill=(60, 40, 20), anchor='mm')
room((528, 717, 640, 900), (150, 110, 70), '床の間', fs=30); room((528, 900, 640, 1108), (165, 125, 85), '押入', fs=30)
room((528, 1108, 1037, 1500), TAT, ''); tatami((528, 1108, 1037, 1500)); d.text((782, 1305), '六畳', font=F(48), fill=(20, 16, 11), anchor='mm'); d.text((782, 1360), '（藤吉の控え）', font=F(28), fill=(60, 40, 20), anchor='mm')
room((1037, 717, 1352, 1748), WOOD, ''); d.text((1110, 1000), '縁（板の間）', font=F(36), fill=(20, 16, 11), anchor='mm')
room((528, 1500, 1037, 1748), WOOD, ''); d.text((620, 1700), '廊下', font=F(36), fill=(20, 16, 11), anchor='mm')
room((528, 1748, 1352, 1998), TAT, ''); tatami((640, 1748, 1352, 1998)); d.text((990, 1873), '表の八畳', font=F(48), fill=(20, 16, 11), anchor='mm')
room((528, 1748, 640, 1998), (150, 110, 70), '床の間', fs=30)
room((528, 1998, 1352, 2140), ATTIC, '厨子二階（天井が低い物置）', fs=32)
# 階段（一階と同じ場所に穴）
stairs((735, 1505, 1035, 1660), 'E', '階段\n（東へ出る）')
stairs((1180, 1220, 1345, 1520), 'S', '階段\n（南へ出る）')
# 物干し（北東の土間の屋根の上）
d.rectangle((1030, 385, 1352, 717), fill=DECK + (255,))
for x in range(1040, 1352, 22): d.line([(x, 395), (x, 707)], fill=(120, 95, 60), width=4)
for y in (470, 630): d.line([(1050, y), (1330, y)], fill=(70, 50, 30), width=6)
d.text((1191, 551), '物干し台', font=F(44), fill=(20, 16, 11), anchor='mm', stroke_width=3, stroke_fill=(240, 225, 190))
d.text((1191, 605), '（土間の屋根の上）', font=F(24), fill=(20, 16, 11), anchor='mm', stroke_width=3, stroke_fill=(240, 225, 190))
# 壁と仕切り
W((305, 717), (1352, 717)); W((305, 2140), (1352, 2140)); W((305, 717), (305, 2140)); W((1352, 385), (1352, 2140))
W((528, 717), (528, 2140), 8); W((1030, 385), (1030, 717), 8); W((1030, 385), (1352, 385), 6)
SH((640, 717), (1037, 717)); W((640, 717), (640, 1108), 8)
SH((528, 1108), (1037, 1108)); SH((1037, 760), (1037, 1080)); SH((1037, 1140), (1037, 1460)); W((1037, 1460), (1037, 1505), 8)
SH((528, 1500), (1037, 1500)); W((1037, 1660), (1037, 1748), 8)
SH((640, 1748), (1352, 1748)); W((528, 1748), (640, 1748), 8); W((640, 1748), (640, 1998), 8)
W((528, 1998), (1352, 1998), 8); d.rectangle((560, 1990, 1320, 2006), fill=(70, 50, 30))
SH((1130, 717), (1230, 717))   # 縁から物干しへの戸
for x in range(560, 1320, 40): d.line([(x, 2125), (x, 2155)], fill=(30, 20, 10), width=8)   # 虫籠窓
d.text((940, 2185), '表通り側（虫籠窓）', font=F(30), fill=(30, 20, 10), anchor='mm')
d.text((832, 2410), '近江屋 二階 見本（一階の絵と同じ位置・同じ大きさ）', font=F(40), fill=(30, 20, 10), anchor='mm')
base.save(sys.argv[1]); print('ok')
