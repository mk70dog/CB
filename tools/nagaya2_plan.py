# 長屋の盤の作り直し案（31列×42段・1マス90cm）。ダルマさん 2026-12-31 10:55「入り組んだ構造に」。11:22「実施」。python3 tools/nagaya2_plan.py 出力.png ／ 下絵4枚：python3 tools/nagaya2_plan.py guide 出力フォルダ
import sys, math, asyncio
COLS, ROWS, W, H = 31, 42, 1138, 1314; R3 = 31.1769145; GUIDE = len(sys.argv) > 1 and sys.argv[1] == 'guide'
X = lambda m: W if m >= 62 else 0 if m <= 0 else 13.5 + 18 * m
Y = lambda r: H if r >= 46 else 0 if r <= 0 else 28.5 + R3 * (r - 4.5)
R = 62
def ho(n, a, r, up, w=8): # 長屋の1軒（間口4マス・奥行き5段）。up＝土間が北
  return [(n + 'の土間', 'doma', a, r if up else r + 3, a + w, r + 2 if up else r + 5, ''), (n, 'tatami', a, r + 2 if up else r, a + w, r + 5 if up else r + 3, n)]
RM = ho('空き家', 1, 23, 0) + ho('桶屋', 9, 23, 0) + ho('空き家', 17, 23, 0) + ho('お蝶', 1, 18, 1) + ho('空き家', 9, 18, 1) + ho('婆さん', 17, 18, 1) + ho('大工', 5, 10, 0) + ho('空き家', 13, 10, 0) + ho('戸面・母屋木', 23, 10, 0) + ho('空き家', 31, 10, 0) + [
 ('飯屋の客間', 'doma', 1, 35, 19, 40, '飯屋'), ('飯屋の小上がり', 'tatami', 1, 31, 9, 35, '小上がり'), ('飯屋の板場', 'doma', 9, 31, 19, 35, '板場'),
 ('髪結床の土間', 'doma', 25, 37, 37, 40, '髪結床'), ('髪結床の板の間', 'wood', 25, 33, 37, 37, '板の間'),
 ('銭湯の土間', 'doma', 41, 38, 61, 40, '入口の土間'), ('銭湯の脱衣場', 'wood', 41, 33, 61, 38, '銭　湯'), ('銭湯の洗い場', 'arai', 41, 28, 61, 33, '洗い場'), ('銭湯の釜場', 'doma', 41, 24, 49, 28, '釜場'), ('銭湯の湯船', 'yu', 49, 24, 61, 28, '湯船'),
 ('大家の座敷', 'tatami', 41, 10, 49, 14, '大家'), ('大家の土間', 'doma', 49, 10, 53, 16, ''), ('大家の縁側', 'engawa', 41, 14, 49, 16, '縁側'), ('厠', 'wood', 57, 13, 61, 16, '厠'), ('稲荷社', 'garden', 43, 17, 61, 24, '')]
OUT = [('表の通り', 'street', 0, 40, R, 46), ('裏の通り', 'street', 53, 0, 57, 7), ('裏露地', 'street', 53, 7, 57, 8), ('裏露地', 'street', 1, 8, 61, 10), ('抜け裏', 'street', 21, 10, 23, 16), ('抜け道', 'street', 53, 10, 61, 17), ('奥の路地', 'street', 1, 10, 41, 18), ('井戸端', 'street', 25, 18, 41, 28), ('路地', 'street', 19, 28, 25, 40), ('路地', 'street', 1, 28, 41, 31), ('行き止まり', 'street', 37, 31, 41, 40), ('路地', 'street', 0, 0, R, 46)]
ROOF = [(0, 0, 53, 8), (57, 0, R, 8), (0, 8, 1, 40), (61, 8, R, 40)]
HS = []
WL = [(1, 8, 1, 40, ''), (61, 8, 61, 40, ''), (1, 8, 53, 8, ''), (57, 8, 61, 8, ''), (53, 7, 57, 7, 'd 54 56'), (53, 7, 53, 8, ''), (57, 7, 57, 8, ''),
 (5, 10, 21, 10, 'd 7 9'), (23, 10, 39, 10, 'd 26 28 d 34 36'), (5, 15, 21, 15, 'd 8 12 d 16 20'), (23, 15, 39, 15, 'd 26 30 d 34 38'), (5, 10, 5, 15, ''), (13, 10, 13, 15, ''), (21, 10, 21, 15, ''), (23, 10, 23, 15, ''), (31, 10, 31, 15, 'o 10.6 12.4'), (39, 10, 39, 15, ''),
 (1, 18, 25, 18, 'd 4 8 d 12 16 d 20 24'), (1, 23, 25, 23, 'o 11 14'), (1, 28, 25, 28, 'd 2 6 d 10 14 d 18 22'), (9, 18, 9, 28, 'o 20.6 22.4'), (17, 18, 17, 28, ''), (25, 18, 25, 28, 'd 24 25.6'),
 (1, 31, 19, 31, 'd 12 16'), (19, 31, 19, 40, 'd 36 38'), (1, 35, 19, 35, 's 3 8 o 11 17'), (9, 31, 9, 35, ''), (1, 40, 19, 40, 'd 5 11 g 13 17'), (19, 40, 25, 40, 'd 20 24'),
 (25, 33, 37, 33, 'd 27 30'), (25, 33, 25, 40, ''), (37, 33, 37, 40, ''), (25, 40, 37, 40, 'd 27 32 g 33 36'), (37, 40, 41, 40, ''),
 (41, 24, 61, 24, ''), (41, 24, 41, 40, 'd 25 27'), (41, 28, 61, 28, 'd 43 46 o 51 59'), (49, 24, 49, 28, ''), (41, 33, 61, 33, 's 44 48 s 54 58'), (41, 38, 61, 38, 'o 44 48 o 54 58'), (41, 40, 61, 40, 'd 44 48 d 54 58'), (51, 33, 51, 38, ''),
 (41, 10, 53, 10, 'd 50 52'), (41, 10, 41, 16, ''), (53, 10, 53, 16, ''), (49, 10, 49, 16, 's 11 13'), (41, 14, 49, 14, 's 43 47'), (49, 16, 53, 16, 'd 50 52'), (57, 13, 61, 13, ''), (57, 13, 57, 16, 'd 13.6 15.4'), (57, 16, 61, 16, ''),
 (43, 17, 61, 17, 'o 56 58'), (43, 17, 43, 24, 'o 19 21')]
RAIL = []
DOBU = [(21, 29, 23, 40), (22, 29, 33, 30), (31, 20, 33, 30)] # どぶ
hexc = lambda q, r: (22.5 + 36 * q + 18 * (r & 1), 28.5 + R3 * (r - 4)) # 表の段の番号は、上の4段を切る前のまま（盤の段＝r−4）
kama = lambda q, r: ('かまど', q, r, 'low')
OB = [kama(3, 27), kama(7, 27), kama(11, 27), kama(1, 18), kama(5, 18), kama(9, 18), kama(3, 14), kama(7, 14), kama(12, 14), kama(16, 14), kama(8, 32), kama(7, 33), kama(25, 11),
 ('桶', 7, 23, 'low'), ('桶', 7, 24, 'low'), ('井戸', 16, 21, 'low'), ('物干し', 17, 25, 'low'), ('物干し', 18, 25, 'low'), ('飯台', 2, 36, 'low'), ('飯台', 7, 36, 'low'), ('飯台', 3, 38, 'low'), ('水がめ', 8, 31, 'low'), ('鏡台', 15, 33, 'low'), ('鏡台', 16, 33, 'low'), ('番台', 25, 38, 'low'), ('釜', 23, 25, 'low'), ('薪', 21, 24, 'low'), ('薪', 22, 24, 'low'), ('薪', 16, 32, 'low'), ('薪', 17, 32, 'low'),
 ('松', 23, 22, 'tall'), ('石灯籠', 26, 22, 'low'), ('天水桶', 9, 40, 'low'), ('天水桶', 13, 40, 'low'), ('ごみ溜め', 19, 39, 'low'), ('ごみ溜め', 1, 14, 'low'), ('床几', 18, 43, 'low'), ('床几', 23, 43, 'low'), ('長持', 5, 10, 'low'), ('火鉢', 11, 21, 'low')]
OB = [o for o in OB if o[3] != 'none']
SHA, SOBA = (28, 20), (20, 42) # 稲荷の社・蕎麦の屋台（2マスずつ）
OB += [('社', 28, 20, 'tall'), ('社', 29, 20, 'tall'), ('社', 28, 19, 'tall'), ('屋台', 20, 42, 'tall'), ('屋台', 21, 42, 'tall')]
LAMP = [(3.5, 40.6), (34.5, 40.6), (51, 40.6), (19.8, 34.4), (44.2, 42.5), (25.9, 22), (24, 28.45), (42.2, 21.8), (51.6, 8.45), (24.6, 15.45)]
ANDON = [(24.4, 10.8), (2.2, 20.8), (2, 32), (45, 33.8), (57, 33.8), (42, 10.8), (18, 20.8)]
def ops(s): v = s.split(); return [(v[i], float(v[i + 1]), float(v[i + 2])) for i in range(0, len(v), 3)]
def svg(K):
  s = []; f = lambda v: f'{v*K:.1f}'
  def rr(x0, y0, x1, y1, c, st='none', w=0): s.append(f'<rect x="{f(x0)}" y="{f(y0)}" width="{f(x1-x0)}" height="{f(y1-y0)}" fill="{c}" stroke="{st}" stroke-width="{w}"/>')
  def ll(x0, y0, x1, y1, c, w, cap='butt'): s.append(f'<path d="M{f(x0)} {f(y0)}L{f(x1)} {f(y1)}" stroke="{c}" stroke-width="{w*K:.1f}" stroke-linecap="{cap}"/>')
  def ci(x, y, r, c, st='#1c1712', w=2): s.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="{c}" stroke="{st}" stroke-width="{w}"/>')
  def t(x, y, v, z=20, c='#1c1712'): GUIDE or s.append(f'<text x="{f(x)}" y="{(y+z*.36)*K:.1f}" text-anchor="middle" font-size="{f(z)}" font-weight="700" fill="{c}" stroke="#fff" stroke-width="4" stroke-opacity=".85" paint-order="stroke">{v}</text>')
  rr(0, 0, W, H, '#c9bfae'); rr(0, Y(40), W, H, '#d8cdb8')
  for a, b, c, d in DOBU:
    rr(X(a) + 9, Y(b) + 2, X(c) - 9, Y(d) - 2, '#6f5236'); v = d - b > 2
    for k in range(0, int(((Y(d) - Y(b) - 10) if v else (X(c) - X(a) - 20)) / 11)): ll(*((X(a) + 9, Y(b) + 6 + 11 * k, X(c) - 9, Y(b) + 6 + 11 * k) if v else (X(a) + 9 + 11 * k, Y(b) + 6, X(a) + 9 + 11 * k, Y(d) - 6)), '#3a2a1a', 2)
  for a, b, c, d in ROOF:
    x0, y0, x1, y1 = X(a), Y(b), X(c), Y(d); rr(x0, y0, x1, y1, '#8792ab', '#4a5268', 3); n = (y0 + y1) / 2 if b and d < 58 else (y0 if not b else y1); n = None if c - a < 2 or not b else n
    k = y0
    while k < y1: ll(x0, k, x1, k, '#75809a', 1.2); k += 20
    n is None or ll(x0, n, x1, n, '#4a5268', 8)
  for n, ar, a, b, c, d, lab in RM:
    x0, y0, x1, y1 = X(a), Y(b), X(c), Y(d); w, h = x1 - x0, y1 - y0; rr(x0, y0, x1, y1, {'tatami': '#cfd3a0', 'wood': '#b98d5c', 'engawa': '#c79b68', 'doma': '#d9c7a3', 'garden': '#a3b98a', 'arai': '#b8a98c', 'yu': '#6fa3b8'}[ar])
    if ar == 'tatami':
      # 畳はどの部屋も同じ大きさ（72×36＝1.8m×0.9m）。はんぱは縦の畳・半畳と、まわりの細い板で埋める
      rr(x0, y0, x1, y1, '#b98d5c'); nx, half, ny = int(w // 72), w % 72 >= 36, int(h // 36); ox, oy = x0 + (w - nx * 72 - half * 36) / 2, y0 + (h - ny * 36) / 2; n_ = 0
      tm = lambda a, b, c, d: rr(a, b, a + c, b + d, '#cfd3a0', '#5b7040', 3 * K / 1.5)
      for j_ in range(ny):
        for i_ in range(nx): tm(ox + 72 * i_, oy + 36 * j_, 72, 36)
      if half:
        for j_ in range(0, ny, 2): tm(ox + 72 * nx, oy + 36 * j_, 36, 72 if j_ + 1 < ny else 36)
      n_ = nx * ny + half * ny / 2
      lab += f'　{n_:g}畳'
    elif ar in ('wood', 'engawa', 'arai'):
      for i in range(1, round(h / 9)): ll(x0, y0 + h * i / round(h / 9), x1, y0 + h * i / round(h / 9), '#8f6a40', 1.2)
    t((x0 + x1) / 2, (y0 + y1) / 2, lab, 14 if len(n) > 5 and w < 170 else 17 if w < 170 else 21)
  for a, b, c, d, o in WL:
    ll(X(a), Y(b), X(c), Y(d), '#2a211a', 9, 'square'); vert = a == c
    for k, p, q in ops(o):
      z = {'d': '#e07b1f', 's': '#3f7fb5', 'g': '#4d9950', 'o': '#b98d5c'}[k]
      ll(*((X(a), Y(p), X(a), Y(q)) if vert else (X(p), Y(b), X(q), Y(b))), z, 11)
  for n, q, r, h in OB:
    x, y = hexc(q, r)
    if n in ('社', '屋台'): continue
    if n == '松': ci(x, y, 34, '#5f8f58', '#2f4a2a', 3); ci(x, y, 8, '#5a3a22')
    elif n == 'かまど': rr(x - 15, y - 15, x + 15, y + 15, '#8d5b33', '#1c1712', 2); ci(x, y, 9, '#1c1712')
    elif n in ('飯台', '床几', '鏡台', '長持', '番台', '薪', '物干し', 'ごみ溜め'): rr(x - 17, y - 9, x + 17, y + 9, {'鏡台': '#7a2f2a', '長持': '#5a3a22', 'ごみ溜め': '#5f5a48', '薪': '#a9793f', '物干し': '#c8d4dc'}.get(n, '#8d5b33'), '#1c1712', 2)
    elif n == '石灯籠': rr(x - 11, y - 11, x + 11, y + 11, '#8d98a5', '#1c1712', 2); rr(x - 5, y - 5, x + 5, y + 5, '#ffd34d')
    elif n == 'つくばい': ci(x, y, 14, '#8d98a5'); ci(x, y, 7, '#2b3440')
    else: ci(x, y, 15, '#7e8a99' if n == '水がめ' else '#9b6b3d'); ci(x, y, 10, '#2b3440' if n == '水がめ' else '#b98452')
    t(x, y + (0 if n == '松' else 24), n, 13) if n not in ('かまど', '薪', '長持', '火鉢', '桶') else None
  x0, y0 = hexc(28, 20); rr(x0 - 14, y0 - 42, x0 + 50, y0 + 16, '#b3322a', '#1c1712', 3); ll(x0 - 14, y0 - 13, x0 + 50, y0 - 13, '#6b1712', 5); t(x0 + 18, y0 + 30, '稲荷の社', 16)
  for m in (45, 47.5, 50, 52.5): ll(X(m), Y(18.7), X(m), Y(21.3), '#c8402f', 7); [ci(X(m), Y(v), 5, '#c8402f') for v in (18.7, 21.3)] # 鳥居の列
  t(X(49), Y(22.6), '鳥居', 15)
  x0, y0 = hexc(20, 42); rr(x0 - 17, y0 - 14, x0 + 53, y0 + 14, '#8d5b33', '#1c1712', 3); [ll(x0 - 17 + 14 * k, y0 - 14, x0 - 17 + 14 * k, y0 + 14, '#c9a36b', 5) for k in range(1, 5)]; t(x0 + 18, y0 + 28, '蕎麦の屋台', 18)
  for m, r in LAMP: ci(13.5 + 18 * m, Y(r), 9, '#ff9a2e', '#7a3b08', 3)
  for m, r in ANDON: x, y = 13.5 + 18 * m, Y(r); rr(x - 8, y - 8, x + 8, y + 8, '#ffd34d', '#1c1712', 2)
  if not GUIDE:
    for x, y, v, z in ((560, Y(44.6), '表の通り', 30), (X(22), Y(38.6), '木戸', 20), (X(9), Y(29.6), '表の路地', 22), (X(36), Y(23), '井戸端', 24), (X(12), Y(16.6), '奥の路地', 22), (X(28), Y(9.1), '裏露地', 20), (X(50), Y(7.4), '裏木戸', 20), (X(55), Y(5), '▲ 裏の通りへ', 16), (X(39), Y(36), '行き止まり', 15), (X(22), Y(12.4), '抜け裏', 14), (X(57), Y(11.2), '抜け道', 16)): t(x, y, v, z, '#1d3557')
    g = ''.join('M' + 'L'.join(f'{(hexc(q,r)[0]+20.78*math.sin(math.radians(60*k)))*K:.1f} {(hexc(q,r)[1]-20.78*math.cos(math.radians(60*k)))*K:.1f}' for k in range(6)) + 'Z' for r in range(4, ROWS + 4) for q in range(COLS)); s.append(f'<path d="{g}" fill="none" stroke="#000" stroke-opacity=".17" stroke-width="1"/>')
  return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W*K:.0f}" height="{H*K:.0f}" font-family="Noto Sans CJK JP">{"".join(s)}</svg>'
CW, CH = 640, 960; P = 1664 / CW # 下絵の切り出し（2:3）
CUT = {'1_北西': (0, 0), '2_北東': (W - CW, 0), '3_南西': (0, H - CH), '4_南東': (W - CW, H - CH)}
async def main():
  from playwright.async_api import async_playwright
  K = P if GUIDE else 1; z = 1 if GUIDE else 1.5; out = '/tmp/nagaya2_guide.png' if GUIDE else sys.argv[1]
  async with async_playwright() as p:
    b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': round(W * K), 'height': round(H * K)}, device_scale_factor=z); await pg.set_content(f'<body style="margin:0">{svg(K)}'); await pg.screenshot(path=out); await b.close()
  if GUIDE:
    from PIL import Image
    im = Image.open(out).convert('RGB')
    for n, (x, y) in CUT.items():
      a, b = min(round(x * P), im.width - 1664), min(round(y * P), im.height - 2496); im.crop((a, b, a + 1664, b + 2496)).save(f'{sys.argv[2]}/長屋下絵{n}.png')
if __name__ == '__main__': asyncio.run(main())
