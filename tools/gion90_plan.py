# 祇園・白川の盤（1マス90cm・31列×58段・上が北・春の夜）の図面。ダルマさん 2026-12-30 23:40「実施」。
# 図面：python3 tools/gion90_plan.py 出力.png ／ Gemini 用の下絵4枚：python3 tools/gion90_plan.py guide 出力フォルダ
# x は m（1＝18＝半マス。壁は必ず境に乗る）、y は段の番号（その段の上の境）。マス・壁・絵の道具（gion90_cells.py）もこの表を使う。
import sys, math, asyncio
COLS, ROWS, W, H = 31, 58, 1138, 1812; R3 = 31.1769145; GUIDE = len(sys.argv) > 1 and sys.argv[1] == 'guide'
X = lambda m: W if m >= 62 else 0 if m <= 0 else 13.5 + 18 * m
Y = lambda r: H if r >= 58 else 0 if r <= 0 else 28.5 + R3 * (r - .5)
A, B, C1, C2, E1 = 9, 30, 32, 46, 52; R, Q = 62, 61 # Q＝東の家の東の壁。その外は隣の家の屋根。 縄手通の東・茶屋一の東・茶屋二の西と東・路地の東・盤の東の端
# 部屋：名・地形・x0,段,x1,段・図面の字
RM = [('茶屋「川端」の玄関', 'doma', A, 9, 18, 14, '玄関の土間'), ('茶屋「川端」の帳場', 'wood', 18, 9, B, 14, '帳場'), ('茶屋「川端」の台所', 'doma', A, 14, 18, 20, '台所の土間'), ('茶屋「川端」の廊下', 'wood', 18, 14, B, 16, '廊下'), ('茶屋「川端」の次の間', 'tatami', 18, 16, B, 20, '次の間'), ('茶屋「川端」の小座敷', 'tatami', A, 20, 18, 25, '小座敷'), ('茶屋「川端」の川の間', 'tatami', 18, 20, B, 25, '川の間'), ('茶屋「川端」の縁側', 'engawa', A, 25, B, 26, '縁側'),
 ('茶屋「柳」の玄関', 'doma', C1, 9, C2, 14, '玄関の土間'), ('茶屋「柳」の控えの間', 'tatami', C1, 14, 39, 20, '控えの間'), ('茶屋「柳」の台所', 'doma', 39, 14, C2, 20, '台所の土間'), ('茶屋「柳」の川の間', 'tatami', C1, 20, C2, 25, '川の間'), ('茶屋「柳」の縁側', 'engawa', C1, 25, C2, 26, '縁側'),
 ('仕出し屋の土間', 'doma', E1, 9, Q, 14, '仕出し屋'), ('仕出し屋の座敷', 'tatami', E1, 14, Q, 19, '座敷'),
 ('大茶屋の縁側', 'engawa', A, 31, C2, 32, '縁側'), ('大茶屋の川の間', 'tatami', A, 32, 21, 38, '川の間'), ('大茶屋の大座敷', 'tatami', 21, 32, C2, 38, '大座敷'), ('大茶屋の廊下', 'wood', A, 38, C2, 40, '廊下'), ('大茶屋の奥の間', 'tatami', A, 40, 19, 45, '奥の間'), ('大茶屋の坪庭', 'garden', 19, 40, 29, 45, '坪庭'), ('大茶屋の控えの間', 'tatami', 29, 40, 38, 45, '控えの間'), ('大茶屋の台所', 'doma', 38, 40, C2, 49, '台所の土間'), ('大茶屋の帳場', 'wood', A, 45, 19, 49, '帳場'), ('大茶屋の玄関', 'doma', 19, 45, 38, 49, '玄関の土間'),
 ('置屋の座敷', 'tatami', E1, 32, Q, 37, '芸妓の間'), ('置屋の土間', 'doma', E1, 37, Q, 42, '置屋の土間')]
OUT = [('大和橋', 'street', 0, 26, A, 31), ('小橋', 'street', C2, 26, E1, 31), ('白川', 'water', A, 26, R, 31), ('稲荷の庭', 'garden', E1, 20, Q, 26), ('新橋通', 'street', A, 5, R, 9), ('四条通', 'street', A, 49, R, 54), ('縄手通', 'street', 0, 0, A, 58), ('路地', 'street', B, 9, C1, 26), ('路地', 'street', C2, 9, E1, 26), ('路地', 'street', C2, 31, E1, 49), ('路地', 'street', E1, 0, R, 58)]
ROOF = [(A, 0, 36, 5), (36, 0, R, 5), (A, 54, 34, 58), (34, 54, R, 58), (E1, 43, R, 49), (Q, 9, R, 26), (Q, 31, R, 42)]
HS = [(A, 9, B, 26), (C1, 9, C2, 26), (E1, 9, Q, 19), (A, 31, C2, 49), (E1, 32, Q, 42)] # 屋根を外した家
# 壁：x0,段,x1,段・開き（d 板戸・s 襖か障子・g 格子窓・o 開いている）
WL = [(A, 9, B, 9, 'd 12 16 g 20 28'), (A, 9, A, 25, 'd 15 17'), (B, 9, B, 25, ''), (18, 9, 18, 25, 's 10 13 o 14 16 s 17 19 s 21 24'), (18, 14, B, 14, 'o 21 25'), (A, 14, 18, 14, 'd 12 16'), (18, 16, B, 16, 's 22 27'), (18, 20, B, 20, 's 21 28'), (A, 20, 18, 20, 'd 12 15'), (A, 25, B, 25, 's 11 16 s 20 28'), (A, 25, A, 26, ''), (B, 25, B, 26, ''),
 (C1, 9, C2, 9, 'd 36 41'), (C1, 9, C1, 25, ''), (C2, 9, C2, 25, 'd 16 18'), (C1, 14, C2, 14, 's 34 37 d 41 44'), (39, 14, 39, 20, 's 16 18'), (C1, 20, C2, 20, 's 34 38 d 42 45'), (C1, 25, C2, 25, 's 35 43'), (C1, 25, C1, 26, ''), (C2, 25, C2, 26, ''),
 (E1, 9, Q, 9, 'd 55 59'), (E1, 9, E1, 19, 'd 11 13'), (E1, 14, Q, 14, 's 55 59'), (E1, 19, Q, 19, 'd 56 59'),
 (A, 31, A, 49, 'd 38 40'), (C2, 31, C2, 49, 'd 42 44'), (A, 32, C2, 32, 's 12 18 s 24 31 s 35 43'), (21, 32, 21, 38, 's 33 37'), (A, 38, C2, 38, 's 12 17 s 24 30 s 35 41'), (A, 40, C2, 40, 's 11 16 s 21 27 s 31 36 d 40 44'), (19, 40, 19, 45, 's 41 44'), (29, 40, 29, 45, ''), (38, 40, 38, 49, 'd 46 48'), (A, 45, 38, 45, 's 12 16 d 23 26 s 31 36'), (19, 45, 19, 49, 's 46 48'), (A, 49, C2, 49, 'g 11 17 d 25 32'),
 (E1, 32, Q, 32, 'g 55 59'), (E1, 32, E1, 42, 'd 38 40'), (E1, 37, Q, 37, 's 55 59'), (E1, 42, Q, 42, ''),
 (Q, 9, Q, 26, ''), (Q, 32, Q, 42, '')]
RAIL = [(A, 26, A, 31), (C2, 26, C2, 31), (E1, 26, E1, 31)] # 橋の欄干（低い。見通せるが、通れない）
hexc = lambda q, r: (22.5 + 36 * q + 18 * (r & 1), 28.5 + R3 * r)
# 置き物：種類・列・段（マスのまん中）・高さ（low＝机ごし、tall＝見えない）
OB = [('かまど', 5, 15, 'low'), ('かまど', 5, 16, 'low'), ('水がめ', 8, 14, 'low'), ('帳場机', 14, 10, 'low'), ('かまど', 21, 18, 'low'), ('水がめ', 22, 14, 'low'), ('かまど', 28, 10, 'low'), ('かまど', 28, 11, 'low'), ('桶', 29, 9, 'low'), ('桶', 29, 12, 'low'),
 ('三味線の台', 21, 33, 'low'), ('かまど', 21, 46, 'low'), ('かまど', 21, 47, 'low'), ('水がめ', 21, 41, 'low'), ('帳場机', 6, 47, 'low'), ('石灯籠', 10, 43, 'low'), ('つくばい', 13, 41, 'low'), ('鏡台', 28, 32, 'low'), ('長持', 29, 41, 'low'),
 ('祠', 28, 21, 'tall'), ('祠', 29, 21, 'tall'), ('桜', 27, 23, 'tall'), ('桜', 0, 23, 'tall'), ('桜', 0, 33, 'tall'), ('桜', 28, 53, 'tall'),
 ('天水桶', 23, 9, 'low'), ('天水桶', 9, 49, 'low'), ('床几', 18, 5, 'low'), ('柳', 0, 11, 'tall')]
SAKURA2 = [(0, 3), (0, 17), (0, 41), (0, 47), (8, 5), (23, 5), (28, 5), (7, 53), (14, 53), (21, 53), (28, 31), (12, 42)] # 足す桜（列・段。ダルマさん 2026-12-31 09:07「桜をたくさん増やしたい」）。Gemini の下絵には描かず、桜だけの絵を道具で植える
if not GUIDE: OB += [('桜', q, r, 'tall') for q, r in SAKURA2]
LAMP = [(12.2, 8.55), (41.8, 8.55), (52.9 - 1.6, 13.6), (8.35, 24), (8.35, 42.5), (24.2, 49.5), (32.8, 49.5), (46.7, 37), (51.3, 41), (59.8, 8.55)] # 軒の提灯
ANDON = [(20.2, 12.7), (28.6, 24), (10.2, 24), (33.3, 24), (33.2, 18.6), (53.5, 18.4), (10.2, 32.9), (22.6, 36.9), (33, 32.9), (10.2, 41), (36.8, 41), (10.2, 45.9), (59.9, 36.4)] # 部屋の行灯
def ops(s): v = s.split(); return [(v[i], int(v[i + 1]), int(v[i + 2])) for i in range(0, len(v), 3)]
def svg(K):
  s = []; f = lambda v: f'{v*K:.1f}'
  def rr(x0, y0, x1, y1, c, st='none', w=0): s.append(f'<rect x="{f(x0)}" y="{f(y0)}" width="{f(x1-x0)}" height="{f(y1-y0)}" fill="{c}" stroke="{st}" stroke-width="{w}"/>')
  def ll(x0, y0, x1, y1, c, w, cap='butt'): s.append(f'<path d="M{f(x0)} {f(y0)}L{f(x1)} {f(y1)}" stroke="{c}" stroke-width="{w*K:.1f}" stroke-linecap="{cap}"/>')
  def ci(x, y, r, c, st='#1c1712', w=2): s.append(f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(r)}" fill="{c}" stroke="{st}" stroke-width="{w}"/>')
  def t(x, y, v, z=20, c='#1c1712'): GUIDE or s.append(f'<text x="{f(x)}" y="{(y+z*.36)*K:.1f}" text-anchor="middle" font-size="{f(z)}" font-weight="700" fill="{c}" stroke="#fff" stroke-width="4" stroke-opacity=".85" paint-order="stroke">{v}</text>')
  rr(0, 0, W, H, '#c9bfae'); rr(X(E1), Y(20), X(Q), Y(26), '#a3b98a')
  rr(X(A), Y(26), W, Y(31), '#4f7f9e')
  for y in (Y(26), Y(31)): ll(X(A), y, W, y, '#8b8f94', 11)
  for x0, x1 in ((0, X(A)), (X(C2), X(E1))):
    rr(x0, Y(26) - 8, x1, Y(31) + 8, '#a9793f')
    for k in range(1, 12): ll(x0, Y(26) + k * 13, x1, Y(26) + k * 13, '#7d5628', 1.5)
  for a, b, c, d in RAIL: ll(X(a), Y(b) - 8, X(c), Y(d) + 8, '#a3201a', 8)
  ll(3, Y(26) - 8, 3, Y(31) + 8, '#a3201a', 6)
  for a, b, c, d in ROOF:
    x0, y0, x1, y1 = X(a), Y(b), X(c), Y(d); rr(x0, y0, x1, y1, '#8792ab', '#4a5268', 3); n = (y0 + y1) / 2 if b and d < 58 else (y0 if not b else y1)
    k = y0
    while k < y1: ll(x0, k, x1, k, '#75809a', 1.2); k += 20
    a == Q or ll(x0, n, x1, n, '#4a5268', 8)
  for n, ar, a, b, c, d, lab in RM:
    x0, y0, x1, y1 = X(a), Y(b), X(c), Y(d); w, h = x1 - x0, y1 - y0; rr(x0, y0, x1, y1, {'tatami': '#cfd3a0', 'wood': '#b98d5c', 'engawa': '#c79b68', 'doma': '#d9c7a3', 'garden': '#a3b98a'}[ar])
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
    elif ar in ('wood', 'engawa'):
      for i in range(1, round(h / 9)): ll(x0, y0 + h * i / round(h / 9), x1, y0 + h * i / round(h / 9), '#8f6a40', 1.2)
    t((x0 + x1) / 2, (y0 + y1) / 2, lab, 17 if w < 170 else 21)
  for a, b, c, d, o in WL:
    ll(X(a), Y(b), X(c), Y(d), '#2a211a', 9, 'square'); vert = a == c
    for k, p, q in ops(o):
      z = {'d': '#e07b1f', 's': '#3f7fb5', 'g': '#4d9950', 'o': '#b98d5c'}[k]
      ll(*((X(a), Y(p), X(a), Y(q)) if vert else (X(p), Y(b), X(q), Y(b))), z, 11)
  for a, b, c, d in ((A, 26, B, 26), (C1, 26, C2, 26), (A, 31, C2, 31)): # 川に面した縁側のふちと柱
    ll(X(a), Y(b), X(c), Y(d), '#6b4a2c', 4); m = a
    while m <= c: rr(X(m) - 5, Y(b) - 5, X(m) + 5, Y(b) + 5, '#2a211a'); m += (c - a) / round((c - a) / 7)
  for n, q, r, h in OB:
    x, y = hexc(q, r)
    if n in ('桜', '柳'): ci(x, y, 34, '#f0b9cc' if n == '桜' else '#7fa05a', '#8a3f5a' if n == '桜' else '#3f5a2a', 3); ci(x, y, 8, '#5a3a22')
    elif n == 'かまど': rr(x - 15, y - 15, x + 15, y + 15, '#8d5b33', '#1c1712', 2); ci(x, y, 9, '#1c1712')
    elif n in ('帳場机', '床几', '鏡台', '長持', '三味線の台'): rr(x - 17, y - 9, x + 17, y + 9, {'鏡台': '#7a2f2a', '長持': '#5a3a22'}.get(n, '#8d5b33'), '#1c1712', 2)
    elif n == '石灯籠': rr(x - 11, y - 11, x + 11, y + 11, '#8d98a5', '#1c1712', 2); rr(x - 5, y - 5, x + 5, y + 5, '#ffd34d')
    elif n == 'つくばい': ci(x, y, 14, '#8d98a5'); ci(x, y, 7, '#2b3440')
    elif n != '祠': ci(x, y, 15, '#7e8a99' if n == '水がめ' else '#9b6b3d'); ci(x, y, 10, '#2b3440' if n == '水がめ' else '#b98452')
    t(x, y + (0 if n in ('桜', '柳') else 24), n, 13) if n not in ('祠', 'かまど') else None
  x0, y0 = hexc(28, 21); x1, _ = hexc(29, 21); rr(x0 - 16, y0 - 22, x1 + 16, y0 + 20, '#b3322a', '#1c1712', 3); ll(x0 - 16, y0 - 1, x1 + 16, y0 - 1, '#6b1712', 5); t((x0 + x1) / 2, y0 + 34, '稲荷の祠', 14)
  xx = X(59); ll(xx - 24, Y(24.6), xx + 24, Y(24.6), '#c8402f', 7); [ci(xx + k, Y(24.6), 5, '#c8402f') for k in (-20, 20)]
  for m, r in LAMP: ci(13.5 + 18 * m, Y(r), 9, '#ff9a2e', '#7a3b08', 3)
  for m, r in ANDON: x, y = 13.5 + 18 * m, Y(r); rr(x - 8, y - 8, x + 8, y + 8, '#ffd34d', '#1c1712', 2)
  if not GUIDE:
    for x, y, v, z in ((88, Y(20), '縄手通', 26), (88, Y(28.5), '大和橋', 24), (88, Y(45), '縄手通', 26), (88, 20, '▲ 三条へ', 20), (88, H - 22, '伏見へ ▼', 22), (560, Y(6.8), '新橋通', 30), (560, Y(28.5), '白　川（浅い・歩いて渡れる）', 28), (X(49), Y(28.5), '小橋', 22), (X(49), Y(19), '路地', 22), (X(49), Y(44), '路地', 22), (640, Y(51.7), '四条通', 32), (X(20), Y(7.9), '茶屋「川端」', 22), (X(39), Y(7.9), '茶屋「柳」', 22), (X(28), Y(50.2), '大きな茶屋', 24)): t(x, y, v, z, '#1d3557')
    g = ''.join('M' + 'L'.join(f'{(hexc(q,r)[0]+20.78*math.sin(math.radians(60*k)))*K:.1f} {(hexc(q,r)[1]-20.78*math.cos(math.radians(60*k)))*K:.1f}' for k in range(6)) + 'Z' for r in range(ROWS) for q in range(COLS)); s.append(f'<path d="{g}" fill="none" stroke="#000" stroke-opacity=".17" stroke-width="1"/>')
  return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W*K:.0f}" height="{H*K:.0f}" font-family="Noto Sans CJK JP">{"".join(s)}</svg>'
CW, CH = 640, 960; P = 1664 / CW # 下絵の切り出し（2:3）
CUT = {'1_北西': (0, 0), '2_北東': (W - CW, 0), '3_南西': (0, H - CH), '4_南東': (W - CW, H - CH)}
async def main():
  from playwright.async_api import async_playwright
  K = P if GUIDE else 1; z = 1 if GUIDE else 1.5; out = '/tmp/gion_plan.png' if GUIDE else sys.argv[1]
  async with async_playwright() as p:
    b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': round(W * K), 'height': round(H * K)}, device_scale_factor=z); await pg.set_content(f'<body style="margin:0">{svg(K)}'); await pg.screenshot(path=out); await b.close()
  if GUIDE:
    from PIL import Image
    im = Image.open(out).convert('RGB')
    for n, (x, y) in CUT.items():
      a, b = min(round(x * P), im.width - 1664), min(round(y * P), im.height - 2496); im.crop((a, b, a + 1664, b + 2496)).save(f'{sys.argv[2]}/祇園下絵{n}.png')
if __name__ == '__main__': asyncio.run(main())
