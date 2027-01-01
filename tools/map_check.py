# v404：盤の点検。盤の絵に、通れないマス（赤）・壁の辺（赤い太線）・戸（緑）・襖障子（黄）を重ねる。
#   node tools/map_dump.js > /tmp/mc/dump.json && python3 tools/map_check.py 階(0〜8) [出す所 /tmp/mc]
import json, sys, math
from PIL import Image, ImageDraw
IMG = ['b1.jpg', 'b2.jpg', 'b3.jpg', 'b4.jpg', 'b5.jpg', 'b6.jpg', 'b12.jpg', 'b13.jpg', 'b14.jpg', 'b15.jpg', 'b9.jpg', 'b16.jpg', 'b10.jpg', 'b17.jpg', 'b18.jpg', 'b19.jpg', 'b11.jpg', 'b20.jpg', 'b21.jpg', 'b22.jpg', 'b23.jpg']
D = json.load(open('/tmp/mc/dump.json')); cx, cy = D['cx'], D['cy']; COLS = D.get('cols', 20); S = 20.784609690826528; K = 1.5
def side(i, j):
  mx, my = (cx[i] + cx[j]) / 2, (cy[i] + cy[j]) / 2; dx, dy = cx[j] - cx[i], cy[j] - cy[i]; L = math.hypot(dx, dy); nx, ny = -dy / L * S / 2, dx / L * S / 2
  return [(K * (mx + nx), K * (my + ny)), (K * (mx - nx), K * (my - ny))]
def hexpoly(i): return [(K * (cx[i] + S * math.cos(math.radians(60 * k + 30))), K * (cy[i] + S * math.sin(math.radians(60 * k + 30)))) for k in range(6)]
def render(fl, out):
  global K; f = D['floors'][fl]; im = Image.open(IMG[fl]).convert('RGB'); K = im.width / f.get('W', 764); ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
  for i in range(len(cx)):
    d.polygon(hexpoly(i), outline=(255, 255, 255, 60), fill=(230, 30, 30, 90) if not f['walk'][i] else None)
  for g in f['G']:
    col = {'wall': (0, 255, 255, 200), 'window': (80, 120, 255, 220), 'door': (0, 255, 0, 220), 'shoji': (255, 230, 0, 220)}.get(g[0], (255, 0, 255, 200))
    d.line([(K * g[1], K * g[2]), (K * g[3], K * g[4])], fill=col, width=2)
  for i, j in f['wall']: d.line(side(i, j), fill=(255, 20, 20, 255), width=5)
  for i, j in f['door']: d.line(side(i, j), fill=(20, 230, 20, 255), width=5)
  for i, j in f['sho']: d.line(side(i, j), fill=(255, 220, 0, 255), width=5)
  im = Image.alpha_composite(im.convert('RGBA'), ov).convert('RGB'); dd = ImageDraw.Draw(im)
  for i in range(0, len(cx)):
    r, c = divmod(i, COLS)
    if c % 2 == 0 and r % 2 == 0: dd.text((K * cx[i] - 8, K * cy[i] - 5), idof(i), fill=(255, 255, 255))
  im.save(f'{out}/f{fl}_full.jpg', quality=85)
  W, H = im.size
  for ty in range(3):
    for tx in range(2):
      im.crop((tx * W // 2 - (40 if tx else 0), ty * H // 3 - (40 if ty else 0), (tx + 1) * W // 2 + (0 if tx else 40), (ty + 1) * H // 3 + (0 if ty == 2 else 40))).save(f'{out}/f{fl}_{ty}{tx}.jpg', quality=88)
def idof(i):
  r = i // COLS + 1; s = ''
  while r: m = (r - 1) % 26; s = chr(65 + m) + s; r = (r - 1) // 26
  return s + str(i % COLS + 1)
if __name__ == '__main__':
  out = sys.argv[2] if len(sys.argv) > 2 else '/tmp/mc'
  for a in sys.argv[1].split(','): render(int(a), out)

# 目盛りつきの拡大（盤の座標 x0..x1, y0..y1 を拡大して出す）。python3 -c "import tools.map_check as m; m.zoom(6,250,100,764,500,'/tmp/z.jpg')"
def zoom(fl, x0, y0, x1, y1, out, sc=2.0, marks=True):
  f = D['floors'][fl]; im = Image.open(IMG[fl]).convert('RGBA'); K = im.width / f.get('W', 764)
  box = (int(x0 * K), int(y0 * K), int(x1 * K), int(y1 * K)); im = im.crop(box); im = im.resize((int(im.width * sc / K), int(im.height * sc / K)), Image.LANCZOS)
  ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
  P = lambda x, y: ((x - x0) * sc, (y - y0) * sc)
  for i in range(len(cx)):
    if x0 - 30 < cx[i] < x1 + 30 and y0 - 30 < cy[i] < y1 + 30:
      d.polygon([P(cx[i] + S * math.cos(math.radians(60 * k + 30)), cy[i] + S * math.sin(math.radians(60 * k + 30))) for k in range(6)], outline=(255, 255, 255, 70), fill=(230, 30, 30, 50) if not f['walk'][i] else None)
  if marks:
    def sd(i, j):
      mx, my = (cx[i] + cx[j]) / 2, (cy[i] + cy[j]) / 2; dx, dy = cx[j] - cx[i], cy[j] - cy[i]; L = math.hypot(dx, dy); nx, ny = -dy / L * S / 2, dx / L * S / 2
      return [P(mx + nx, my + ny), P(mx - nx, my - ny)]
    for i, j in f['wall']: d.line(sd(i, j), fill=(255, 20, 20, 200), width=4)
    for i, j in f['door']: d.line(sd(i, j), fill=(20, 230, 20, 220), width=4)
    for i, j in f['sho']: d.line(sd(i, j), fill=(255, 220, 0, 220), width=4)
    for g in f['G']:
      col = {'wall': (0, 255, 255, 255), 'window': (80, 120, 255, 255), 'door': (0, 255, 0, 255), 'shoji': (255, 230, 0, 255)}.get(g[0], (255, 0, 255, 255))
      d.line([P(g[1], g[2]), P(g[3], g[4])], fill=col, width=1)
  im = Image.alpha_composite(im, ov).convert('RGB'); dd = ImageDraw.Draw(im)
  for i in range(len(cx)):
    if x0 < cx[i] < x1 and y0 < cy[i] < y1:
      p = P(cx[i], cy[i]); t = idof(i); dd.text((p[0] - 3 * len(t), p[1] - 5), t, fill=(255, 255, 0))
  for x in range(int(x0 // 20 * 20), int(x1), 20):
    if x >= x0: dd.line([P(x, y0), (P(x, y0)[0], 8)], fill=(255, 0, 255)); dd.text((P(x, y0)[0] + 1, 9), str(x), fill=(255, 0, 255))
  for y in range(int(y0 // 20 * 20), int(y1), 20):
    if y >= y0: dd.line([P(x0, y), (8, P(x0, y)[1])], fill=(255, 0, 255)); dd.text((10, P(x0, y)[1] - 4), str(y), fill=(255, 0, 255))
  im.save(out, quality=90)
