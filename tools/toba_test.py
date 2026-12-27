# v771：賭場の2つの場面（賭場改め・江戸の火消し）を、両方の側で数巡ずつ通して、画面にエラーが出ないか見る　python3 tools/toba_test.py
# v777：KINDS=oshigari T=10 で、ほかの場面も見る
import asyncio, os
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for kind in os.environ.get('KINDS','aratame,hikeshi').split(','):
      for side in ['tosa','mima']:
        g=await b.new_page(viewport={'width':1180,'height':820}); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
        await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
        await g.goto('file://'+os.path.abspath('index.html')); await g.wait_for_timeout(800)
        await g.evaluate(f"scAI('ai');scStart('{side}','{kind}');0"); await g.wait_for_timeout(700); await g.evaluate("G.phase==='setup'&&deployDone();0"); await g.wait_for_timeout(400)
        for t in range(int(os.environ.get('T','6'))):
          if await g.evaluate("!!G.st.over"): break
          await g.evaluate("autoAll();commit()"); await g.wait_for_timeout(1200)
          for k in range(20):
            ph=await g.evaluate("G.phase")
            if ph=='plan' or await g.evaluate("!!G.st.over"): break
            await g.evaluate("typeof skipPlay==='function'&&skipPlay()"); await g.wait_for_timeout(400)
        info=await g.evaluate("JSON.stringify({t:G.st.turn,over:G.st.over,np:G.st.units.filter(u=>u.npc).map(u=>u.i),kane:G.st.kane,log:(G.st.log||[]).filter(l=>/金包み|押し出|灰を/.test(l.t||l.m||JSON.stringify(l))).length,badge:document.querySelectorAll('#board text').length})")
        await g.screenshot(path=f'/tmp/toba_{kind}_{side}.png'); print(kind,side,info[:160],er[:3]); await g.close()
    await b.close()
asyncio.run(m())
