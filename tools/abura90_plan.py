# 油小路（七条の辻）の図面（1マス90cm・31列×64段・上が北）。調べ＝docs/abura_shirabe.md。python3 tools/abura90_plan.py 出力.png
import sys, math, asyncio, os
BW, BH = 28.35, 50.14; K = 30; A0, A1 = 11.7, 17.1; S0, S1 = 21.6, 28.8 # 油小路の左右、七条通の上下（m）
s = []; r = lambda x0, y0, x1, y1, f, st='none', w=0: s.append(f'<rect x="{x0*K:.1f}" y="{y0*K:.1f}" width="{(x1-x0)*K:.1f}" height="{(y1-y0)*K:.1f}" fill="{f}" stroke="{st}" stroke-width="{w}"/>')
l = lambda x0, y0, x1, y1, c='#2a211a', w=7: s.append(f'<path d="M{x0*K:.1f} {y0*K:.1f}L{x1*K:.1f} {y1*K:.1f}" stroke="{c}" stroke-width="{w}"/>')
def t(x, y, v, z=17, c='#1c1712', b=700): s.append(f'<text x="{x*K:.1f}" y="{y*K+z*.36:.1f}" text-anchor="middle" font-size="{z}" font-weight="{b}" fill="{c}" stroke="#fff" stroke-width="3.5" stroke-opacity=".8" paint-order="stroke">{v}</text>')
def roof(x0, y0, x1, y1): # 入れない家の瓦屋根
  r(x0, y0, x1, y1, '#8792ab', '#4a5268', 3); m = (y0 + y1) / 2; l(x0, m, x1, m, '#5b6480', 5)
  for k in range(1, int((y1 - y0) / .5)): l(x0, y0 + k * .5, x1, y0 + k * .5, '#75809a', 1)
def mat(x0, y0, x1, y1, n, v): # 畳
  r(x0, y0, x1, y1, '#cfd3a0', '#5b7040', 2); w, h = x1 - x0, y1 - y0
  for i in range(1, n): l(x0 + w * i / n, y0, x0 + w * i / n, y1, '#5b7040', 2)
  l(x0, (y0 + y1) / 2, x1, (y0 + y1) / 2, '#5b7040', 2); t((x0 + x1) / 2, (y0 + y1) / 2, v)
D = lambda x0, y0, x1, y1: l(x0, y0, x1, y1, '#e07b1f', 9); SH = lambda x0, y0, x1, y1: l(x0, y0, x1, y1, '#3f7fb5', 8); KO = lambda x0, y0, x1, y1: l(x0, y0, x1, y1, '#4d9950', 8)
DM, IT, TS, YD = '#d9c7a3', '#b98d5c', '#c9bfae', '#a9bd8a' # 土間・板の間・通り・庭
def bx(x0, y0, x1, y1): [l(*q) for q in ((x0, y0, x1, y0), (x1, y0, x1, y1), (x1, y1, x0, y1), (x0, y1, x0, y0))]
def ob(x, y, k, f, rr=.36): s.append(f'<circle cx="{x*K:.1f}" cy="{y*K:.1f}" r="{rr*K:.1f}" fill="{f}" stroke="#1c1712" stroke-width="2"/>'); t(x, y + .75, k, 13) if k else None
r(0, 0, BW, BH, TS)
# 北西
roof(0, 0, A0, 5.6); roof(0, 5.6, A0, 11.2); r(0, 11.2, A0, 13, '#b8ab94'); roof(0, 13, 5.4, S0)
r(5.4, 13, A0, S0, DM); r(5.4, 13, 9, 16.2, IT); mat(5.4, 16.2, 8.1, 19.6, 2, '小上がり'); bx(5.4, 13, A0, S0); D(7.2, S0, 9.4, S0); KO(5.7, S0, 7, S0); KO(9.7, S0, 11.4, S0); D(A0, 17.6, A0, 19.2); D(9.6, 13, 10.8, 13); l(5.4, 16.2, 9, 16.2, w=5); SH(6.4, 16.2, 7.9, 16.2); t(7.2, 14.6, '板の間'); t(9.9, 20.4, 'そば屋', 22); ob(10.6, 14.6, 'かまど', '#8d5b33', .5); ob(1.4, 12.1, '井戸', '#7e8a99')
# 北東：門のある民家
roof(A1, 0, BW, 4.8); roof(A1, 4.8, BW, 9.6); r(A1, 9.6, BW, S0, YD); r(18.9, 10.4, 27.9, 17.2, IT); mat(18.9, 10.4, 22.5, 13.8, 2, '奥の間'); mat(22.5, 10.4, 26.1, 13.8, 2, '仏間'); r(22.5, 13.8, 27.9, 17.2, DM); mat(18.9, 13.8, 22.5, 17.2, 2, '表の間'); bx(18.9, 10.4, 27.9, 17.2); l(18.9, 13.8, 26.1, 13.8, w=5); l(22.5, 10.4, 22.5, 17.2, w=5); SH(19.7, 13.8, 21.7, 13.8); SH(23, 13.8, 25, 13.8); SH(22.5, 11.2, 22.5, 13); SH(22.5, 14.6, 22.5, 16.4); SH(19.4, 17.2, 22, 17.2); D(24, 17.2, 26, 17.2); D(18.9, 11, 18.9, 12.6); t(26, 15.4, '土間')
bx(A1, 9.6, BW, S0); D(20.4, S0, 22.6, S0); r(20.1, S0 - .35, 20.5, S0 + .35, '#5a3a22'); r(22.5, S0 - .35, 22.9, S0 + .35, '#5a3a22'); t(21.5, S0 - .8, '門', 22); t(25.4, 19.4, '前庭', 20); ob(18.3, 20.3, '植え込み', '#4f7d4a', .5); ob(26.9, 18.7, '', '#4f7d4a', .5); t(24.6, 9.95 + .05, '', 10); D(A1, 9.9 + 1.2, A1, 12.4)
# 南西
r(5.4, S1, A0, 38, DM); mat(7.4, S1 + .1, A0 - .1, 32.2, 3, '店の間'); r(7.4, 32.2, A0, 34.4, IT); mat(7.4, 34.4, A0 - .1, 37.9, 3, '奥の間'); roof(0, S1, 5.4, 38); bx(5.4, S1, A0, 38); l(7.4, 32.2, A0, 32.2, w=5); l(7.4, 34.4, A0, 34.4, w=5); D(5.8, S1, 7.1, S1); KO(7.7, S1, 11.2, S1); SH(8.2, 32.2, 10.8, 32.2); SH(8.2, 34.4, 10.8, 34.4); D(A0, 32.6, A0, 34); D(5.8, 38, 7.1, 38); t(6.4, 34.6, '通り', 15); t(6.4, 35.3, '土間', 15); t(9.5, 33.3, '板の間')
r(0, 38, A0, 39.8, '#b8ab94'); roof(0, 39.8, A0, 45); roof(0, 45, A0, BH); ob(1.4, 38.9, '井戸', '#7e8a99')
# 南東
r(A1, S1, 24.3, 37.2, DM); mat(A1 + .1, S1 + .1, 22.3, 32, 3, '店の間'); mat(A1 + .1, 32, 22.3, 35.2, 3, '次の間'); r(A1, 35.2, 22.3, 37.2, IT); roof(24.3, S1, BW, 37.2); bx(A1, S1, 24.3, 37.2); l(A1, 32, 22.3, 32, w=5); l(A1, 35.2, 22.3, 35.2, w=5); D(22.7, S1, 24, S1); KO(17.6, S1, 21.9, S1); SH(18.4, 32, 21, 32); SH(18.4, 35.2, 21, 35.2); D(A1, 35.6, A1, 36.9); D(22.7, 37.2, 24, 37.2); t(23.3, 32.6, '通り', 15); t(23.3, 33.3, '土間', 15); t(19.8, 36.2, '板の間')
r(A1, 37.2, BW, 39, '#b8ab94'); roof(A1, 39, BW, 44.4); roof(A1, 44.4, BW, BH); ob(26.9, 38.1, '井戸', '#7e8a99')
# 通りの物
for x, y, k, f in ((12.2, 20.9, '天水桶', '#9b6b3d'), (16.6, 29.6, '天水桶', '#9b6b3d'), (12.2, 7.6, '樽', '#9b6b3d'), (16.6, 42.4, '樽', '#9b6b3d'), (16.6, 3.2, '樽', '#9b6b3d'), (12.2, 46.4, '樽', '#9b6b3d'), (2.6, 22.2, '樽', '#9b6b3d'), (25.6, 28.1, '荷車', '#8d6a45')): ob(x, y, k, f, .42)
for x, y in ((11.95, 14.4), (9.55, 21.95), (17.45, S1 - .35), (11.95, 36), (16.85, 6.4), (16.85, 41)): ob(x, y, '', '#ffd34d', .24)
r(13.3, 24.5, 14.5, 25.6, '#6b4a2c', '#1c1712', 2); t(13.9, 26.1, '駕籠', 17); s.append(f'<ellipse cx="{15.3*K}" cy="{25.1*K}" rx="{.8*K}" ry="{.32*K}" fill="#eee7d8" stroke="#1c1712" stroke-width="2"/>'); t(15.4, 24.4, '伊東の亡骸', 15)
for x, y, v in ((14.4, 1, '北へ（油小路通）▲'), (14.4, BH - 1, '南へ（油小路通）▼'), (2.3, 25.2, '◀ 西へ'), (26.2, 25.2, '東へ ▶')): t(x, y, v, 21, '#a3201a')
t(6.6, 24.3, '七条通', 24); t(14.4, 9.4, '油小路通', 24); t(9.2, 12.1, '路地', 19); t(8, 38.9, '路地', 19); t(21, 38.1, '路地', 19)
for x, y, v in ((10.4, 27.6, '藤堂'), (18.6, 22.5, '服部'), (16, 17.4, '毛内')): s.append(f'<path d="M{(x-.3)*K} {(y-.3)*K}l{.6*K} {.6*K}m0 {-.6*K}l{-.6*K} {.6*K}" stroke="#c0271a" stroke-width="5"/>'); t(x, y + .85, v, 16, '#c0271a')
HW, SZ = .9, .9 / math.sqrt(3); g = []
for q in range(64):
  for c in range(31):
    x = HW * (c + .5 + (q & 1) * .5); y = SZ + q * SZ * 1.5; g.append('M' + 'L'.join(f'{(x+SZ*math.sin(math.radians(60*k)))*K:.1f} {(y-SZ*math.cos(math.radians(60*k)))*K:.1f}' for k in range(6)) + 'Z')
s.append(f'<path d="{"".join(g)}" fill="none" stroke="#000" stroke-opacity=".17" stroke-width="1"/>')
svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{BW*K:.0f}" height="{BH*K:.0f}" font-family="Noto Sans CJK JP">{"".join(s)}</svg>'
async def main():
  from playwright.async_api import async_playwright
  async with async_playwright() as p:
    b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': round(BW * K), 'height': round(BH * K)}, device_scale_factor=1.4); await pg.set_content(f'<body style="margin:0">{svg}'); await pg.screenshot(path=sys.argv[1]); await b.close()
if __name__ == '__main__': asyncio.run(main())
