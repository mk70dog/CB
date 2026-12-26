# 油小路（七条の辻）の図面（1マス90cm・31列×64段・上が北）。調べ＝docs/abura_shirabe.md。python3 tools/abura90_plan.py 出力.png
import sys, math, asyncio, os
W, H = 1138, 2007; K = .75; A0, A1 = 11.7, 17.1; S0, S1 = 21.6, 28.8 # 盤の大きさ（1マス36）。図面の数字は m（1m＝40）で書き、壁はマスの境（X・Y）に寄せる
R3 = 36 / math.sqrt(3) * 1.5; GUIDE = len(sys.argv) > 1 and sys.argv[1] == 'guide'; BW, BH = W / 40, H / 40
sx = lambda x: 0 if x <= 0 else W / 40 if x >= BW - .3 else (13.5 + 18 * round((x * 40 - 13.5) / 18)) / 40
sy = lambda y: 0 if y <= 0 else H / 40 if y >= BH - .3 else (28.5 + R3 * (round((y * 40 - 28.5) / R3 + .5) - .5)) / 40
hx = lambda x, y: min(((22.5 + 36 * c + 18 * (q & 1), 28.5 + R3 * q) for q in range(64) for c in range(31) if all(abs(22.5 + 36 * c + 18 * (q & 1) - sx(w) * 40) > 20 for w in (A0, A1, 5.4, 18.9, 24.3, 27.9, 99))), key=lambda v: (v[0] - x * 40) ** 2 + (v[1] - y * 40) ** 2) # いちばん近いマスのまん中
s = []; q_ = 40 * K
def rr(x0, y0, x1, y1, f, st='none', w=0): s.append(f'<rect x="{x0*q_:.1f}" y="{y0*q_:.1f}" width="{(x1-x0)*q_:.1f}" height="{(y1-y0)*q_:.1f}" fill="{f}" stroke="{st}" stroke-width="{w}"/>')
def ll(x0, y0, x1, y1, c='#2a211a', w=7): s.append(f'<path d="M{x0*q_:.1f} {y0*q_:.1f}L{x1*q_:.1f} {y1*q_:.1f}" stroke="{c}" stroke-width="{w}" stroke-linecap="square"/>')
r = lambda x0, y0, x1, y1, f, st='none', w=0: rr(sx(x0), sy(y0), sx(x1), sy(y1), f, st, w) or (f == IT and [ll(sx(x0), y, sx(x1), y, '#8f6a40', 1) for y in [sy(y0) + .2 * n for n in range(1, int((sy(y1) - sy(y0)) / .2) + 1)] if y < sy(y1)])
l = lambda x0, y0, x1, y1, c='#2a211a', w=7: ll(sx(x0), sy(y0), sx(x1), sy(y1), c, w)
def t(x, y, v, z=17, c='#1c1712', b=700): GUIDE or s.append(f'<text x="{x*q_:.1f}" y="{y*q_+z*.36:.1f}" text-anchor="middle" font-size="{z}" font-weight="{b}" fill="{c}" stroke="#fff" stroke-width="3.5" stroke-opacity=".8" paint-order="stroke">{v}</text>')
def roof(x0, y0, x1, y1): # 入れない家の瓦屋根
  x0, y0, x1, y1 = sx(x0), sy(y0), sx(x1), sy(y1); rr(x0, y0, x1, y1, '#8792ab', '#4a5268', 3); m = (y0 + y1) / 2; ll(x0, m, x1, m, '#5b6480', 5)
  for k in range(1, int((y1 - y0) / .5) + 1): y0 + k * .5 < y1 and ll(x0, y0 + k * .5, x1, y0 + k * .5, '#75809a', 1)
def mat(x0, y0, x1, y1, n, v): # 畳
  x0, y0, x1, y1 = sx(x0) + .08, sy(y0) + .08, sx(x1) - .08, sy(y1) - .08; rr(x0, y0, x1, y1, '#cfd3a0', '#5b7040', 2); w = x1 - x0
  for i in range(1, n): ll(x0 + w * i / n, y0, x0 + w * i / n, y1, '#5b7040', 2)
  ll(x0, (y0 + y1) / 2, x1, (y0 + y1) / 2, '#5b7040', 2); t((x0 + x1) / 2, (y0 + y1) / 2, v)
def op(c, w): return lambda x0, y0, x1, y1: ll(sx(x0), y0, sx(x1), y1, c, w) if x0 == x1 else ll(x0, sy(y0), x1, sy(y1), c, w)
D, SH, KO = op('#e07b1f', 9), op('#3f7fb5', 8), op('#4d9950', 8)
DM, IT, TS, YD = '#d9c7a3', '#b98d5c', '#c9bfae', '#c2b497' # 土間・板の間・通り・前庭（土）
def bx(x0, y0, x1, y1): [l(*q) for q in ((x0, y0, x1, y0), (x1, y0, x1, y1), (x1, y1, x0, y1), (x0, y1, x0, y0))]
def ob(x, y, k, f, rd=.36, sq=0): # 置き物はマスのまん中に
  X, Y = [v / 40 for v in hx(x, y)]
  if f == '#ffd34d': X, Y = x, y; rr(X - .2, Y - .2, X + .2, Y + .2, f, '#1c1712', 2); return
  if k == '井戸': rr(X - .42, Y - .42, X + .42, Y + .42, '#8d98a5', '#1c1712', 2); rr(X - .25, Y - .25, X + .25, Y + .25, '#2b3440'); t(X, Y + .75, k, 13); return
  s.append(f'<circle cx="{X*q_:.1f}" cy="{Y*q_:.1f}" r="{rd*q_:.1f}" fill="{f}" stroke="#1c1712" stroke-width="2"/><circle cx="{X*q_:.1f}" cy="{Y*q_:.1f}" r="{rd*q_*.74:.1f}" fill="none" stroke="#1c1712" stroke-width="1" opacity=".6"/>'); t(X, Y + .75, k, 13) if k else None
r(0, 0, BW, BH, TS)
# 北西
roof(0, 0, A0, 5.6); roof(0, 5.6, A0, 11.2); r(0, 11.2, A0, 13, '#b8ab94'); roof(0, 13, 5.4, S0)
r(5.4, 13, A0, S0, DM); r(5.4, 13, 9, 16.2, IT); mat(5.4, 16.2, 8.1, 19.6, 2, '小上がり'); bx(5.4, 13, A0, S0); D(7.2, S0, 9.4, S0); KO(5.7, S0, 7, S0); KO(9.7, S0, 11.4, S0); D(A0, 17.6, A0, 19.2); D(9.6, 13, 10.8, 13); l(5.4, 16.2, 9, 16.2, w=5); SH(6.4, 16.2, 7.9, 16.2); t(7.2, 14.6, '板の間'); t(9.9, 20.2, 'そば屋', 24); ob(10.6, 14.6, 'かまど', '#8d5b33', .5); ob(1.4, 12.1, '井戸', '#7e8a99')
# 北東：造り酒屋（門と、樽の並ぶ前庭。服部が背にした門柱）
def bo(x0, y0, x1, y1, k, f, z=13): x0, y0, x1, y1 = sx(x0) + .06, sy(y0) + .06, sx(x1) - .06, sy(y1) - .06; rr(x0, y0, x1, y1, f, '#1c1712', 2); t((x0 + x1) / 2, (y0 + y1) / 2, k, z) if k else None
roof(A1, 0, BW, 4.8); roof(A1, 4.8, BW, 9.6); r(A1, 9.6, BW, S0, YD); r(18.9, 10.4, 27.9, 17.2, DM); mat(18.9, 10.4, 22.5, 13.8, 2, '奥の間'); r(18.9, 13.8, 22.5, 17.2, IT); bx(18.9, 10.4, 27.9, 17.2); l(18.9, 13.8, 22.5, 13.8, w=5); l(22.5, 10.4, 22.5, 13.8, w=5); SH(19.7, 13.8, 21.7, 13.8); SH(22.5, 11.2, 22.5, 13); KO(19.4, 17.2, 22, 17.2); D(24, 17.2, 26, 17.2); D(18.9, 11, 18.9, 12.6)
t(20.4, 14.8, '帳場', 16); bo(20.1, 15.4, 21.5, 16.1, '机', '#8d5b33', 12); bo(23.2, 10.7, 24.9, 12.4, '大桶', '#a9793f'); bo(25.5, 10.7, 27.2, 12.4, '大桶', '#a9793f'); ob(27.1, 14, '', '#9b6b3d', .42); ob(27.1, 15.1, '', '#9b6b3d', .42); ob(27.1, 16.2, '', '#9b6b3d', .42); t(24.8, 14.6, '酒蔵の土間', 17)
bx(A1, 9.6, BW, S0); D(20.4, S0, 22.6, S0); [rr(x, sy(S0) - .33, x + .42, sy(S0) + .33, '#5a3a22', '#1c1712', 2) for x in (20.05, 22.55)]; t(21.5, S0 - .8, '門', 20); D(A1, 11.1, A1, 12.4); t(21.4, 18.7, '造り酒屋', 24); [ob(x, y, '', '#9b6b3d', .42) for x, y in ((25.2, 19), (26.1, 19), (27, 19), (25.65, 19.8), (26.55, 19.8), (18, 20.6), (18, 19.7))]; t(26.1, 20.9, '積んだ樽', 14)
# 南西：仏具屋
r(5.4, S1, A0, 38, DM); mat(7.4, S1 + .1, A0 - .1, 32.2, 3, ''); r(7.4, 32.2, A0, 34.9, IT); mat(7.4, 34.9, A0 - .1, 37.9, 3, '奥の間'); roof(0, S1, 5.4, 38); bx(5.4, S1, A0, 38); l(7.4, 32.2, A0, 32.2, w=5); l(7.4, 34.9, A0, 34.9, w=5); D(5.8, S1, 7.1, S1); KO(7.7, S1, 11.2, S1); SH(8.2, 32.2, 10.8, 32.2); SH(9.4, 34.9, 11.2, 34.9); D(A0, 33, A0, 34.4); D(5.8, 38, 7.1, 38); t(6.4, 34.6, '通り', 15); t(6.4, 35.3, '土間', 15)
t(9.5, 29.7, '仏具屋', 24); bo(10.7, 30.3, 11.5, 32, '仏壇', '#3a2a20', 12); bo(7.4, 29.6, 8.7, 30.4, '机', '#8d5b33', 12); t(9.4, 33, '仕事場', 16); bo(7.4, 34.1, 9.1, 34.9, '材木', '#c99a62', 12)
r(0, 38, A0, 39.8, '#b8ab94'); roof(0, 39.8, A0, 45); roof(0, 45, A0, BH); ob(1.4, 38.9, '井戸', '#7e8a99')
# 南東：油屋
r(A1, S1, 24.3, 37.2, DM); mat(A1 + .1, 32.2, 21, 35.2, 2, '次の間'); r(A1, 35.2, 21, 37.2, IT); r(A1, S1, 21, 32.2, IT); roof(24.3, S1, BW, 37.2); bx(A1, S1, 24.3, 37.2); l(A1, 32.2, 21, 32.2, w=5); l(A1, 35.2, 21, 35.2, w=5); l(21, 32.2, 21, 37.2, w=5); D(21.6, S1, 23.6, S1); KO(17.6, S1, 20.9, S1); SH(18, 32.2, 20.4, 32.2); SH(18, 35.2, 20.4, 35.2); SH(21, 32.8, 21, 34.6); D(21, 35.7, 21, 36.8); D(A1, 35.6, A1, 36.9); D(22.4, 37.2, 23.8, 37.2)
t(20.2, 29.7, '油屋', 24); bo(17.5, 30.7, 19.1, 31.5, '帳場', '#8d5b33', 12); [ob(x, y, '', '#6d4b34', .42) for x, y in ((23.7, 30.4), (23.7, 31.4), (23.7, 32.4), (23.7, 33.4), (22.8, 30.9), (22.8, 31.9))]; t(22.9, 34.3, '油の甕', 14); t(19.2, 36.2, '板の間')
r(A1, 37.2, BW, 39, '#b8ab94'); roof(A1, 39, BW, 44.4); roof(A1, 44.4, BW, BH); ob(26.9, 38.1, '井戸', '#7e8a99')
# 通りの物
rr(24.6, 27.2, 26.6, 28.2, '#8d6a45', '#1c1712', 2); ll(23.6, 27.4, 24.6, 27.4, '#6b4a2c', 4); ll(23.6, 28, 24.6, 28, '#6b4a2c', 4); [rr(25, y, 26.2, y + .16, '#3a2a20') for y in (26.98, 28.26)]; t(25.6, 27.7, '荷車', 13)
for x, y, k, f in ((12.2, 20.9, '天水桶', '#9b6b3d'), (16.6, 30.2, '天水桶', '#9b6b3d'), (12.2, 7.6, '樽', '#9b6b3d'), (16.6, 42.4, '樽', '#9b6b3d'), (16.6, 3.2, '樽', '#9b6b3d'), (12.2, 46.4, '樽', '#9b6b3d'), (2.6, 22.2, '樽', '#9b6b3d')): ob(x, y, k, f, .42)
for x, y in ((11.95, 14.4), (9.55, 21.95), (17.45, S1 - .35), (11.95, 36), (16.85, 6.4), (16.85, 41)): ob(x, y, '', '#ffd34d', .24)
for x, y in ((8.6, 14), (19.4, 15.9), (8, 33.4), (17.7, 31.7)): ob(x, y, '', '#ffd34d') # 店の中の行灯
if not GUIDE:
  rr(13.3, 24.5, 14.5, 25.6, '#6b4a2c', '#1c1712', 2); t(13.9, 26.1, '駕籠', 17); s.append(f'<ellipse cx="{15.3*q_}" cy="{25.1*q_}" rx="{.8*q_}" ry="{.32*q_}" fill="#eee7d8" stroke="#1c1712" stroke-width="2"/>'); t(15.4, 24.4, '伊東の亡骸', 15)
  for x, y, v in ((14.4, 1, '北へ（油小路通）▲'), (14.4, BH - 1, '南へ（油小路通）▼'), (2.3, 25.2, '◀ 西へ'), (26.2, 25.2, '東へ ▶')): t(x, y, v, 21, '#a3201a')
  t(6.6, 24.3, '七条通', 24); t(14.4, 9.4, '油小路通', 24); t(9.2, 12.1, '路地', 19); t(8, 38.9, '路地', 19); t(21, 38.1, '路地', 19)
  g = []
  for q in range(64):
    for c in range(31):
      x, y = 22.5 + 36 * c + 18 * (q & 1), 28.5 + R3 * q; g.append('M' + 'L'.join(f'{(x+R3/1.5*math.sin(math.radians(60*k)))*K:.1f} {(y-R3/1.5*math.cos(math.radians(60*k)))*K:.1f}' for k in range(6)) + 'Z')
  s.append(f'<path d="{"".join(g)}" fill="none" stroke="#000" stroke-opacity=".17" stroke-width="1"/>')
svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{W*K:.0f}" height="{H*K:.0f}" viewBox="0 0 {W*K:.1f} {H*K:.1f}" font-family="Noto Sans CJK JP">{"".join(s)}</svg>'
CUT = {'1_北西': (0, 0), '2_北東': (W - 696, 0), '3_南西': (0, H - 1044), '4_南東': (W - 696, H - 1044)} # 下絵の切り出し（左上。大きさ 696×1044＝2:3）
async def main():
  from playwright.async_api import async_playwright
  async with async_playwright() as p:
    z = 1664 / (696 * K) if GUIDE else 1.4; b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': round(W * K), 'height': round(H * K)}, device_scale_factor=z); await pg.set_content(f'<body style="margin:0">{svg}'); await pg.screenshot(path='/tmp/abura_plan.png' if GUIDE else sys.argv[1]); await b.close()
  if GUIDE:
    from PIL import Image
    im = Image.open('/tmp/abura_plan.png').convert('RGB'); u = 1664 / 696
    for n, (x, y) in CUT.items(): im.crop((round(x * u), round(y * u), round(x * u) + 1664, round(y * u) + 2496)).save(f'{sys.argv[2]}/油小路下絵{n}.png')
if __name__ == '__main__': asyncio.run(main())
