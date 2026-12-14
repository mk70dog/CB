# 芹沢鴨暗殺の駒（桜田門外と同じ、ゲームの丸い駒）を画像にする。リポジトリ直下で python3 src/chars/shot_yagi_counters.py
import asyncio, os
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':500},device_scale_factor=2)
    await pg.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body="@font-face{font-family:'Reggae One';src:url(file:///tmp/smp60/font/ReggaeOne.ttf)}@font-face{font-family:'Yuji Syuku';src:url(file:///tmp/smp60/font/YujiSyuku.ttf)}",content_type='text/css'))
    await pg.goto('file://'+os.path.abspath('index.html')); await pg.wait_for_timeout(400)
    await pg.evaluate("newGame('mima',1,'yagi')"); await pg.wait_for_timeout(300)
    html=await pg.evaluate("""(()=>{const i=E.COLS*10+5, x=E.cx(i), y=E.cy(i);
      return G.st.units.map(u=>{const v={i, dir:1, armed:true, stance:'中段', ki:0, out:false, broken:false, wounds:0};
        return `<svg class="c" xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="${x-22} ${y-22} 44 44">${counterSVG(u,v)}</svg>`}).join('')})()""")
    await pg.set_content(f"<html><head><link rel='stylesheet' href='https://fonts.googleapis.com/x'></head><body style='margin:0;background:transparent'>{html}</body></html>")
    await pg.wait_for_timeout(500)
    els=await pg.query_selector_all('svg.c')
    for k,e in enumerate(els): await e.screenshot(path=f'src/chars/yagi/cnt_yg{k:02d}.png',omit_background=True)
    await b.close()
asyncio.run(main())
