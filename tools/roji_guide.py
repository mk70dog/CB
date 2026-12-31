# 路地の盤：Gemini に渡す下絵2枚（4:5）。python3 tools/roji_guide.py 出力フォルダ
import sys, inspect, asyncio; O = sys.argv[1]; sys.argv = sys.argv[:1]
import nagaya2_plan as N2, roji_plan as q
SRC = '\n'.join(l for l in inspect.getsource(N2.svg).split('\n') if not any(l.strip().startswith(z) for z in ('x0, y0 = hexc(28, 20)', 'for m in (45', "t(X(49)", 'x0, y0 = hexc(20, 42)')))
SRC = SRC.replace("for n, q, r, h in OB:\n    x, y = hexc(q, r)", "for n, q, r, h in OB:\n    x, y = AT[q, r]").replace("('飯台', '床几',", "('飯台', '帳場机', '箪笥', '棚', '俵', '木箱', '腰掛け', '下足棚', '床几',").replace("rr(x - 17, y - 9, x + 17, y + 9, {", "rr(x - 17, y - 11, x + 17, y + 11, {'棚': '#6e4a2c', '箪笥': '#6e4a2c', '帳場机': '#c08a50', '俵': '#e0c071', '木箱': '#a98458', '下足棚': '#6e4a2c', '腰掛け': '#c08a50', ").replace("'#7e8a99' if n == '水がめ'", "'#7e8a99' if n in ('水がめ', '井戸')").replace("'#2b3440' if n == '水がめ'", "'#2b3440' if n in ('水がめ', '井戸', '天水桶')")
assert 'AT[q, r]' in SRC and "'俵': " in SRC
G = dict(vars(q)); G.update(GUIDE=True, DOBU=[]); exec(SRC, G)
P = 2.5; CW, CH = q.W, 928; CUT = {'1_上': 0, '2_下': q.H - CH}
def svg():
  s = G['svg'](P); f = lambda v: f'{v * P:.1f}'; e = ''
  for m, r, a in q.BUSH: e += f'<circle cx="{f(13.5 + 18 * m)}" cy="{f(q.Y(r))}" r="{f(a)}" fill="#5f8f58" stroke="#2f4a2a" stroke-width="5"/>'
  a, b, c, d = q.YASHIRO; e += f'<rect x="{f(q.X(a))}" y="{f(q.Y(b))}" width="{f(q.X(c) - q.X(a))}" height="{f(q.Y(d) - q.Y(b))}" fill="#b3322a" stroke="#1c1712" stroke-width="6"/><path d="M{f(q.X(a))} {f(q.Y(12))}L{f(q.X(c))} {f(q.Y(12))}" stroke="#6b1712" stroke-width="12"/>'
  m, b, d = q.TORII; e += f'<path d="M{f(q.X(m))} {f(q.Y(b))}L{f(q.X(m))} {f(q.Y(d))}" stroke="#c8402f" stroke-width="18"/>' + ''.join(f'<circle cx="{f(q.X(m))}" cy="{f(q.Y(v))}" r="13" fill="#c8402f"/>' for v in (b, d))
  for a, b, r in q.NOREN: e += ''.join(f'<rect x="{f(q.X(a) + 5 + k * (q.X(b) - q.X(a) - 10) / 4)}" y="{f(q.Y(r) - 4)}" width="{f((q.X(b) - q.X(a) - 10) / 4 - 1.5)}" height="{f(9)}" fill="#2c4a86" stroke="#1c1712" stroke-width="2"/>' for k in range(4))
  return s.replace('</svg>', e + '</svg>')
async def main():
  from playwright.async_api import async_playwright
  from PIL import Image
  async with async_playwright() as p:
    b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': round(q.W * P), 'height': round(q.H * P)}); await pg.set_content(f'<body style="margin:0">{svg()}'); await pg.screenshot(path='/tmp/roji_guide.png'); await b.close()
  im = Image.open('/tmp/roji_guide.png').convert('RGB')
  for n, y in CUT.items(): t = min(round(y * P), im.height - 2320); im.crop((0, t, 1855, t + 2320)).resize((1856, 2320)).save(f'{O}/路地下絵{n}.png')
asyncio.run(main())
