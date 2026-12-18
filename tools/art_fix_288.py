# v290：ダルマさんの盤（16:51）に合わせて、近江屋の盤の絵を直す。何度かけても同じ結果になるよう、元の絵は git の v287 版（art/b1_v287.jpg・b2_v287.jpg）から作る
#  一階：奥の間の東（板の間になった所）を板の絵に、北の裏庭の土間を土間の絵に、坪庭の西の表の階段に階段の絵
#  二階：表の階段の所に階段の絵
import json, math, os
from PIL import Image, ImageDraw, ImageFilter
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
s = 1146 / 764; HWv = 36; S = HWv / math.sqrt(3); OX, OY = 22.5, 28.5
def cxy(r, c): return OX + (c + .5 * (r % 2)) * HWv + HWv / 2 if False else None
def center(r, c):  # engine の cx・cy と同じ（odd-r）
  return OX + c * HWv + (HWv / 2 if r % 2 else 0), OY + r * 1.5 * S
def hexpoly(x, y, k=1.0): return [((x + S * k * math.cos(math.radians(60 * i + 30))) * s, (y + S * k * math.sin(math.radians(60 * i + 30))) * s) for i in range(6)]
def mask_of(cells, size, clip=None, k=1.04):
  m = Image.new('L', size, 0); d = ImageDraw.Draw(m)
  for r, c in cells: d.polygon(hexpoly(*center(r, c), k), fill=255)
  if clip: cm = Image.new('L', size, 0); ImageDraw.Draw(cm).rectangle([v * s for v in clip], fill=255); m = Image.composite(m, Image.new('L', size, 0), cm)
  return m.filter(ImageFilter.GaussianBlur(1.5))
def tile(src, box, size):
  t = src.crop([int(v * s) for v in box]); out = Image.new('RGB', size)
  for y in range(0, size[1], t.height):
    for x in range(0, size[0], t.width): out.paste(t, (x, y))
  return out
STAIRS = [(20, 8), (20, 9), (20, 10), (21, 7), (21, 8), (21, 9)]  # v291：16:33 の形（横長）
def stairs_art(im, src_box):
  xs = [center(*rc)[0] for rc in STAIRS]; ys = [center(*rc)[1] for rc in STAIRS]
  bx = (min(xs) - S, min(ys) - S, max(xs) + S, max(ys) + S)
  bx = (min(xs) - S * .75, min(ys) - S * .95, max(xs) + S * .8, max(ys) + S * .95)  # 階段のマスにかかる長方形（段の絵は長方形で描く）
  art = im.crop([int(v * s) for v in src_box]).rotate(90, expand=True).resize((int((bx[2] - bx[0]) * s), int((bx[3] - bx[1]) * s)))
  im = im.copy(); im.paste(art, (int(bx[0] * s), int(bx[1] * s)))
  d = ImageDraw.Draw(im); d.rectangle([v * s for v in bx], outline=(28, 22, 16), width=7)
  return im
b1 = Image.open(R + 'art/b1_v287.jpg').convert('RGB')
wood = [(11, 12), (11, 13), (12, 13), (12, 14), (13, 12), (13, 13), (13, 14), (14, 13), (14, 14), (14, 15), (15, 12), (15, 13), (15, 14), (12, 12), (14, 12), (12, 15), (13, 15), (15, 15), (11, 14), (11, 15)]
b1 = Image.composite(tile(b1, (474, 530, 514, 622), b1.size), b1, mask_of(wood, b1.size, clip=(467, 359, 566, 508)))
doma = [(8, 13), (8, 14), (8, 15), (9, 12), (9, 13), (9, 14), (9, 15), (10, 13), (10, 14), (10, 15), (8, 12), (10, 12)]
b1 = Image.composite(tile(b1, (228, 652, 262, 735), b1.size), b1, mask_of(doma, b1.size, clip=(466, 262, 566, 352)))
d = ImageDraw.Draw(b1)  # 土間の壁（盤の線に合わせて墨で）
for x1, y1, x2, y2 in [(463.5, 259.4, 506.7, 259.4), (463.6, 259.4, 463.9, 356)]: d.line([(x1 * s, y1 * s), (x2 * s, y2 * s)], fill=(24, 19, 14), width=9)
b1 = stairs_art(b1, (520, 505, 568, 633)); b1.save(R + 'b1.jpg', quality=90)
b2 = Image.open(R + 'art/b2_v287.jpg').convert('RGB')
b2 = stairs_art(b2, (520, 505, 568, 633)); b2.save(R + 'b2.jpg', quality=90)
print('ok')
