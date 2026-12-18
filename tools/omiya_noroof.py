# 一階・二階の絵から裏門の屋根を外す（塀だけにする）。v296：土蔵は入らないので屋根の絵のまま（--kura を付けたときだけ間取りにする）
# 使い方：python3 tools/omiya_noroof.py 元の絵 出力
import sys, random
from PIL import Image, ImageDraw, ImageFilter
im = Image.open(sys.argv[1]).convert('RGB'); d = ImageDraw.Draw(im)
# 裏門：屋根の代わりに、となりの塀を写して戸を描く
im.paste(im.crop((1115, 55, 1265, 152)), (905, 55)); im.paste(im.crop((1115, 55, 1175, 152)), (1055, 55))
if '--kura' not in sys.argv: im.save(sys.argv[2], quality=92); print('ok（土蔵はそのまま）'); sys.exit()
# 土蔵（--kura のときだけ）：白い漆喰の厚い壁・中は板の間・南に戸
x0, y0, x1, y1 = 503, 100, 838, 528
d.rectangle((x0, y0, x1, y1), fill=(236, 232, 222)); d.rectangle((x0, y0, x1, y1), outline=(60, 45, 32), width=4)
d.rectangle((x0 + 5, y1 - 40, x1 - 5, y1 - 5), fill=(70, 70, 75))   # 腰のなまこ壁（黒っぽく）
ix0, iy0, ix1, iy1 = x0 + 30, y0 + 30, x1 - 30, y1 - 45
random.seed(3)
for y in range(iy0, iy1, 24):
  c = 120 + random.randint(-12, 12); d.rectangle((ix0, y, ix1, min(y + 23, iy1)), fill=(c, int(c * .72), int(c * .48)))
  d.line([(ix0, y), (ix1, y)], fill=(70, 45, 25), width=2)
d.rectangle((ix0, iy0, ix1, iy1), outline=(45, 32, 22), width=4)
for b in [(ix0 + 15, iy0 + 15, ix0 + 95, iy0 + 75), (ix1 - 120, iy0 + 15, ix1 - 15, iy0 + 70), (ix0 + 15, iy1 - 90, ix0 + 110, iy1 - 15)]:   # 長持・箱
  d.rectangle(b, fill=(95, 60, 35), outline=(35, 22, 12), width=3); d.line([(b[0], (b[1] + b[3]) / 2), (b[2], (b[1] + b[3]) / 2)], fill=(35, 22, 12), width=2)
d.rectangle((615, y1 - 45, 730, y1 + 2), fill=(95, 65, 40), outline=(35, 22, 12), width=4)   # 戸
im = im.filter(ImageFilter.SMOOTH) if False else im
im.save(sys.argv[2], quality=92); print('ok')
