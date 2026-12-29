# v483：Claude との対戦の盤を絵にする（Claude が Read で見る）。python3 tools/vs_draw.py <tNN_s.json> ['<札の案>'] [出力.png]
#   明るいマス＝自分（Claude）の駒から見えている所。暗いマス＝見えていない所（相手がいても分からない）。赤い点のマス＝相手から見えている所。
#   駒：青＝自分、赤＝相手。白い矢印＝正面の向き（前の180°が見える）。点線の青い丸と矢印＝札の案で動いたあと。灰色の？＝見えない相手の最後に見た・聞いた所。
import json, sys, math, subprocess, os
from PIL import Image, ImageDraw, ImageFont
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = ['b1.jpg', 'b2.jpg', 'b3.jpg', 'b4.jpg', 'b5.jpg', 'b6.jpg', 'b12.jpg', 'b13.jpg', 'b14.jpg', 'b15.jpg', 'b9.jpg', 'b16.jpg', 'b10.jpg', 'b17.jpg', 'b18.jpg', 'b19.jpg', 'b11.jpg', 'b20.jpg', 'b21.jpg', 'b22.jpg']
f, plan = sys.argv[1], (sys.argv[2] if len(sys.argv) > 2 and sys.argv[2].strip().startswith('{') else '')
out = sys.argv[3] if len(sys.argv) > 3 else (sys.argv[2] if len(sys.argv) > 2 and not plan else '/tmp/vs/board.png')
D = json.loads(subprocess.run(['node', R + '/tools/vs_draw.js', f] + ([plan] if plan else []), capture_output=True, text=True, cwd=R).stdout)
art = Image.open(os.path.join(R, IMG[D['fl']])).convert('RGB'); K = 2.0
im = art.resize((int(D['W'] * K), int(D['H'] * K))); S = D['S'] * K
ov = Image.new('RGBA', im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
def hexp(x, y, r): return [(x * K + r * math.cos(math.radians(60 * k + 30)), y * K + r * math.sin(math.radians(60 * k + 30))) for k in range(6)]
for i, x, y, w, v, fv, lab in D['cells']:
    d.polygon(hexp(x, y, S), fill=(0, 0, 0, 0) if v else (0, 0, 10, 150), outline=(255, 255, 255, 50))
    if not w: d.polygon(hexp(x, y, S * .5), fill=(120, 0, 0, 90))
    if fv: d.ellipse((x * K - 4, y * K - 4, x * K + 4, y * K + 4), fill=(255, 60, 60, 200))
for g in D['G']:
    col = {'wall': (0, 230, 255, 230), 'window': (90, 140, 255, 230), 'door': (60, 255, 60, 230), 'shoji': (255, 220, 0, 230)}[g[0]]
    d.line([(g[1] * K, g[2] * K), (g[3] * K, g[4] * K)], fill=col, width=4)
im = Image.alpha_composite(im.convert('RGBA'), ov).convert('RGB'); d = ImageDraw.Draw(im)
try: fnt = ImageFont.truetype(os.path.join(R, 'fonts/YujiSyuku-Regular.ttf'), 26); fs = ImageFont.truetype(os.path.join(R, 'fonts/YujiSyuku-Regular.ttf'), 16)
except Exception: fnt = fs = ImageFont.load_default()
def arrow(x0, y0, x1, y1, col, w=5, dash=False):
    L = math.hypot(x1 - x0, y1 - y0) or 1; ux, uy = (x1 - x0) / L, (y1 - y0) / L; ex, ey = x0 + ux * S * 1.5, y0 + uy * S * 1.5
    d.line([(x0, y0), (ex, ey)], fill=col, width=w); d.polygon([(ex + ux * 14, ey + uy * 14), (ex - uy * 9, ey + ux * 9), (ex + uy * 9, ey - ux * 9)], fill=col)
for c in D['cells']:
    if c[0] % 2 == 0 and (c[0] // 31) % 2 == 0: d.text((c[1] * K - 14, c[2] * K + S * .35), c[6], font=fs, fill=(230, 230, 230))
for l in D['last']:
    x, y = l['x'] * K, l['y'] * K; d.ellipse((x - S * .7, y - S * .7, x + S * .7, y + S * .7), outline=(200, 200, 200), width=3); d.text((x, y), '？' + l['name'], font=fnt, fill=(230, 230, 230), anchor='mm')
for u in D['units']:
    x, y = u['x'] * K, u['y'] * K; col = (40, 120, 255) if u['side'] == 'me' else (230, 40, 40)
    if 'ax' in u:
        ax, ay = u['ax'] * K, u['ay'] * K; d.line([(x, y), (ax, ay)], fill=(120, 180, 255), width=3)
        d.ellipse((ax - S * .7, ay - S * .7, ax + S * .7, ay + S * .7), outline=(120, 180, 255), width=4); arrow(ax, ay, u['afx'] * K, u['afy'] * K, (120, 180, 255), 4)
    d.ellipse((x - S * .75, y - S * .75, x + S * .75, y + S * .75), fill=col, outline=(255, 255, 255), width=3)
    arrow(x, y, u['fx'] * K, u['fy'] * K, (255, 255, 255))
    d.text((x, y - S * 1.15), f"{u['name']} {u['stance']} 胆{u['life']}" + ('' if u['armed'] else ' 刀なし') + ('（推定）' if u['guess'] else ''), font=fnt, fill=(255, 255, 255), anchor='mm', stroke_width=3, stroke_fill=(0, 0, 0))
xs = [u['x'] for u in D['units']] + [l['x'] for l in D['last']]; ys = [u['y'] for u in D['units']] + [l['y'] for l in D['last']]
m = 36 * 6; x0, x1, y0, y1 = max(0, min(xs) - m), min(D['W'], max(xs) + m), max(0, min(ys) - m), min(D['H'], max(ys) + m)
im = im.crop((int(x0 * K), int(y0 * K), int(x1 * K), int(y1 * K)))
if im.width > 1400: im = im.resize((1400, int(im.height * 1400 / im.width)))
im.save(out); print(out)
