# 人物カードに入れる駒の絵を、ゲームと同じ描き方（app.js の counterSVG）で描き出す（v225）
#   python3 tools/render_counters.py 人物.json 出力フォルダ [向き]
# 人物.json は {カード名: {name, short, side, atk, def, mor, lead, armed, fist, sp, kago}}
import asyncio, http.server, threading, functools, json, sys, os
from playwright.async_api import async_playwright
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
units = json.load(open(sys.argv[1])); outd = sys.argv[2]; DIR = int(sys.argv[3]) if len(sys.argv) > 3 else 0
os.makedirs(outd, exist_ok=True)
http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None
srv = http.server.ThreadingHTTPServer(('127.0.0.1', 8791), functools.partial(http.server.SimpleHTTPRequestHandler, directory=R))
threading.Thread(target=srv.serve_forever, daemon=True).start()
CSS = "@font-face{font-family:'Reggae One';src:url(/fonts/ReggaeOne-Regular.ttf)}@font-face{font-family:'Yuji Syuku';src:url(/fonts/YujiSyuku-Regular.ttf)}"
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(); pg = await b.new_page(viewport={'width': 600, 'height': 600}, device_scale_factor=1)
    await pg.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body=CSS, content_type='text/css'))
    await pg.goto('http://127.0.0.1:8791/index.html'); await pg.wait_for_timeout(800)
    await pg.evaluate("newGame('tosa', 1, 'omiya')"); await pg.wait_for_timeout(500)
    svgs = await pg.evaluate("""([U, dir]) => { COLOR.omi = '#7a5232'; COLOR.bk = '#5a3c28'; COLOR.kk = '#4e4e4a'; COLOR.gr = '#4a3e5c'; const base = G.st.units[3], out = {};
      for (const [k, d] of Object.entries(U)) { const u = Object.assign({}, base, d, { id: 99, life: d.mor, mods: { atk: 0, def: 0 }, ki: 0, stance: d.armed ? '中段' : 'なし', delay: 0, out: false, wounds: 0, sp: d.sp });
        const v = Object.assign({}, u, { i: 0, dir }), x = E.cx(0), y = E.cy(0);
        out[k] = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x - 23} ${y - 23} 46 46" width="400" height="400"><defs><clipPath id="cntclip" clipPathUnits="userSpaceOnUse"><circle r="14.6"/></clipPath></defs>${counterSVG(u, v).replace(/<path d="M15.2 -5 L21.5 0 L15.2 5 Z"[^>]*><line x1="15.6"[^>]*>/, '')}</svg>`; } return out; }""", [units, DIR])
    for k, svg in svgs.items():
      await pg.set_content(f"<html><head><style>{CSS}body{{margin:0;background:transparent}}</style></head><body>{svg}</body></html>")
      await pg.wait_for_timeout(250)
      el = await pg.query_selector('svg'); await el.screenshot(path=f'{outd}/{k}.png', omit_background=True)
    print(len(units), 'counters')
asyncio.run(main())
