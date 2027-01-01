# v920：路地の盤をチャンバラで動かす（画面のエラーと見た目だけを見る）。python3 tools/roji_ui.py 出す先
import asyncio, os, sys; O = sys.argv[1]
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b = await p.chromium.launch(); g = await b.new_page(viewport={'width': 985, 'height': 619}); er = []; g.on('pageerror', lambda e: er.append(str(e))); await g.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css')); await g.goto('file://' + os.path.abspath('index.html')); await g.wait_for_timeout(900)
    await g.evaluate("document.querySelector(\"[onclick*='pk-duel']\").click();0"); await g.wait_for_timeout(500); await g.screenshot(path=f'{O}/0.png')
    await g.evaluate("Object.assign(DUELC,{map:'roji',ai:'ai',tosa:['daizen','gennai','hijikata'],mima:['ryoma','kijima','miyoshi']});duelStartSolo('tosa');0"); await g.wait_for_timeout(1200)
    print(await g.evaluate("[G.st.kind,G.st.map,G.phase,G.st.units.map(u=>u.name+E.idOf(u.i)).join(' ')]")); await g.evaluate("G.phase==='setup'&&deployDone();0"); await g.wait_for_timeout(700); await g.screenshot(path=f'{O}/1.png')
    await g.evaluate("G.terrOn=true;G.showIds=true;render();0"); await g.screenshot(path=f'{O}/2.png'); await g.evaluate("G.terrOn=false;G.showIds=false;render();0")
    for t in range(6): await g.evaluate("autoAll();commit();0"); await g.wait_for_timeout(1200); await g.evaluate("skipPlay();0"); await g.wait_for_timeout(300)
    await g.screenshot(path=f'{O}/3.png'); print('巡', await g.evaluate('G.st.turn'), 'errors', er); await b.close()
asyncio.run(m())
