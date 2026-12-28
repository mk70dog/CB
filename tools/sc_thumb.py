# v804：シナリオの絵（正方形）を、一覧の札（縦長・まん中の6割だけ見える）用と、大きい絵に切る。
#   python3 tools/sc_thumb.py 場面 絵 人の左端 人の右端 [明るさγ]　（端は幅を1とした割合。人が6割より広がっているときは、上と下を暗く延ばして全員入れる）
import sys, os
from PIL import Image, ImageOps, ImageFilter
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
k, f = sys.argv[1:3]; l, r = float(sys.argv[3]), float(sys.argv[4]); g = float(sys.argv[5]) if len(sys.argv) > 5 else 1
i = ImageOps.exif_transpose(Image.open(f)).convert('RGB').resize((1600, 1600), Image.LANCZOS); s = i.copy(); s.thumbnail((1400, 1400), Image.LANCZOS); s.save(f'art/sc_{k}_src.jpg', quality=92)
i = i.point(lambda v: round(255 * (v / 255) ** g)); i.resize((1000, 1000), Image.LANCZOS).save(f'sc/big/{k}.jpg', quality=86)
S = max(1600, round((r - l) * 1600 / .58)); x = round(S / 2 - (l + r) * 800); y = round((S - 1600) * .12)
c = i.resize((S, S)).filter(ImageFilter.GaussianBlur(60)).point(lambda v: v // 4); m = Image.new('L', (1600, 1600), 255); F = 160
for j in range(F):
  v = round(255 * j / F)
  if S > 1600: m.paste(v, (0, 1599 - j, 1600, 1600 - j))
  if y > 0 and j < 60: m.paste(min(255, v * 3), (0, j, 1600, j + 1))
c.paste(i, (x, y), m); c.resize((420, 420), Image.LANCZOS).save(f'sc/{k}.jpg', quality=88)
