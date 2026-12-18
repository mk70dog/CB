# 池田屋の盤の絵（一階 b7.jpg・二階 b8.jpg、1146×1997）。Gemini の絵（3:4）をゆがめずに盤の幅に合わせ、上と下の足りない所を絵の端を折り返して足す
import math
from PIL import Image, ImageOps
TOP = 400
for src, out in [('art/ikedaya1f_gemini2_src.jpg', 'b7.jpg'), ('art/ikedaya2f_gemini_src.jpg', 'b8.jpg')]:
  g = Image.open(src).convert('RGB'); g = g.resize((1146, round(g.height * 1146 / g.width)), Image.LANCZOS)
  b = Image.new('RGB', (1146, 1997)); b.paste(g, (0, TOP))
  b.paste(g.crop((0, 0, 1146, 30)).resize((1146, TOP)), (0, 0))   # 上：絵のいちばん上（暗い地面と屋根の端）を伸ばす
  rest = 1997 - TOP - g.height; band = g.crop((0, 1320, 1146, 1490))   # 下：通りの石だたみ（灯籠のない帯）を並べる
  y = TOP + g.height - 90; b.paste(g.crop((0, 1160, 1146, 1250)), (0, y - 90)) if False else None
  y = TOP + 1490
  while y < 1997: b.paste(band, (0, y)); y += band.height
  b.save(out, quality=90); print(out, g.size, rest)
