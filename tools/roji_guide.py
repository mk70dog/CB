# 路地の盤：Gemini に渡す下絵2枚（4:5）。python3 tools/roji_guide.py 出力フォルダ
import sys, inspect, asyncio; O = sys.argv[1]; sys.argv = sys.argv[:1]
import nagaya2_plan as N2, roji_plan as q
SRC = '\n'.join(l for l in inspect.getsource(N2.svg).split('\n') if not any(l.strip().startswith(z) for z in ('x0, y0 = hexc(28, 20)', 'for m in (45', "t(X(49)", 'x0, y0 = hexc(20, 42)')))
G = dict(vars(q)); G.update(GUIDE=True, DOBU=[]); exec(SRC, G)
P = 2.5; CW, CH = q.W, 928; CUT = {'1_上': 0, '2_下': q.H - CH}
def svg():
  s = G['svg'](P); f = lambda v: f'{v * P:.1f}'; e = ''
  for m, r, a in q.BUSH: e += f'<circle cx="{f(13.5 + 18 * m)}" cy="{f(q.Y(r))}" r="{f(a)}" fill="#5f8f58" stroke="#2f4a2a" stroke-width="5"/>'
  a, b, c, d = q.YASHIRO; e += f'<rect x="{f(q.X(a))}" y="{f(q.Y(b))}" width="{f(q.X(c) - q.X(a))}" height="{f(q.Y(d) - q.Y(b))}" fill="#b3322a" stroke="#1c1712" stroke-width="6"/><path d="M{f(q.X(a))} {f(q.Y(12))}L{f(q.X(c))} {f(q.Y(12))}" stroke="#6b1712" stroke-width="12"/>'
  m, b, d = q.TORII; e += f'<path d="M{f(q.X(m))} {f(q.Y(b))}L{f(q.X(m))} {f(q.Y(d))}" stroke="#c8402f" stroke-width="18"/>' + ''.join(f'<circle cx="{f(q.X(m))}" cy="{f(q.Y(v))}" r="13" fill="#c8402f"/>' for v in (b, d))
  return s.replace('</svg>', e + '</svg>')
async def main():
  from playwright.async_api import async_playwright
  from PIL import Image
  async with async_playwright() as p:
    b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': round(q.W * P), 'height': round(q.H * P)}); await pg.set_content(f'<body style="margin:0">{svg()}'); await pg.screenshot(path='/tmp/roji_guide.png'); await b.close()
  im = Image.open('/tmp/roji_guide.png').convert('RGB')
  for n, y in CUT.items(): t = min(round(y * P), im.height - 2320); im.crop((0, t, 1855, t + 2320)).resize((1856, 2320)).save(f'{O}/路地下絵{n}.png')
asyncio.run(main())
