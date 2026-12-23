# 数札（手本引きふう・見本ア）の絵を作る：python3 tools/fuda_cards.py 出す所（fuda/f1〜f6.png・back.png）
import sys, os, random
from PIL import Image, ImageDraw, ImageFont
Rg = os.path.join(os.path.dirname(__file__), '..', 'fonts', 'ReggaeOne-Regular.ttf')
K = '〇一二三四五六'; W, H = 120, 170; S = 4; RED = (192, 30, 26); INK = (16, 12, 10); PAPER = (250, 246, 236)
def slash(d, x, y, h, w, tilt):  # 朱の筆：上が太く、下へ細くなる
  for t in range(30):
    a = t / 30; b = (t + 1) / 30; ww = w * (1 - a) ** .7 + S
    d.line([(x + tilt * a * h, y + a * h), (x + tilt * b * h, y + b * h)], fill=RED, width=int(ww))
def card(n):
  c = Image.new('RGB', (W * S, H * S), PAPER); d = ImageDraw.Draw(c); random.seed(n)
  for _ in range(400): x, y = random.randrange(W * S), random.randrange(H * S); d.point((x, y), fill=(232, 226, 212))
  d.rectangle([0, 0, W * S - 1, H * S - 1], outline=INK, width=8 * S)
  # 数：太く大きく、少し傾ける
  t = Image.new('RGBA', (W * S, H * S), (0, 0, 0, 0)); td = ImageDraw.Draw(t); col = RED if n == 1 else INK
  td.text((W * S / 2, H * S / 2 + 4 * S), K[n], font=ImageFont.truetype(Rg, 80 * S), fill=col, anchor='mm', stroke_width=2 * S, stroke_fill=col)
  t = t.rotate(-4, resample=Image.BICUBIC, center=(W * S / 2, H * S / 2)); c.paste(t, (0, 0), t); d = ImageDraw.Draw(c)
  # 朱の筆あと：左上に3本まで、右下に残り（数と同じ本数）
  top = min(n, 3); bot = n - top
  for k in range(top): slash(d, (16 + k * 8) * S, 14 * S, 20 * S, 5 * S, .3)
  for k in range(bot): slash(d, (W - 24 - k * 8) * S, (H - 36) * S, 20 * S, 5 * S, .3)
  return c.resize((W * 2, H * 2), Image.LANCZOS)
def back():
  c = Image.new('RGB', (W * S, H * S), INK); d = ImageDraw.Draw(c); d.rectangle([7 * S, 7 * S, (W - 8) * S, (H - 8) * S], outline=RED, width=3 * S)
  d.text((W * S / 2, H * S / 2), '斬', font=ImageFont.truetype(Rg, 60 * S), fill=(240, 228, 206), anchor='mm'); return c.resize((W * 2, H * 2), Image.LANCZOS)
if __name__ == '__main__':
  out = sys.argv[1] if len(sys.argv) > 1 else 'fuda'; os.makedirs(out, exist_ok=True)
  for n in range(1, 7): card(n).save(f'{out}/f{n}.png')
  back().save(f'{out}/back.png')
  S2 = Image.new('RGB', (40 + 7 * (W + 12), H + 20), (64, 58, 52))
  for i in range(6): S2.paste(Image.open(f'{out}/f{i + 1}.png').resize((W, H)), (40 + i * (W + 12), 10))
  S2.paste(Image.open(f'{out}/back.png').resize((W, H)), (40 + 6 * (W + 12), 10)); S2.save('/tmp/rcg/tehon3.jpg', quality=90)
