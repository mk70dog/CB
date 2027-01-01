# v951：どの盤でも灯りがゆらぐかの確かめ。python3 tools/yuragi_ui.py 出す先
import asyncio, io, os, sys; O = sys.argv[1]; os.makedirs(O, exist_ok=True)
import numpy as np
from PIL import Image
from playwright.async_api import async_playwright
GAP = "(()=>{const a=document.querySelector('#kiri'),b=document.querySelector('#board');if(!a)return 99;const p=a.getBoundingClientRect(),q=b.getBoundingClientRect();return Math.max(Math.abs(p.left-q.left),Math.abs(p.top-q.top),Math.abs(p.width-q.width),Math.abs(p.height-q.height))})()"
SRC = "document.querySelector('image.mapimg').getAttribute('href').replace(/\\?.*/,'')"
async def m():
  async with async_playwright() as p:
    b = await p.chromium.launch(); g = await b.new_page(viewport={'width': 985, 'height': 640}); er = []; bad = 0; seen = set(); g.on('pageerror', lambda e: er.append(str(e))); await g.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css')); await g.goto('file://' + os.path.abspath('index.html')); await g.wait_for_timeout(900); ev = g.evaluate
    def ck(n, ok, x=''):
      nonlocal bad; bad += not ok; print('ok  ' if ok else 'だめ', n, x)
    async def see(k):
      for f in await ev("[...new Set(G.st.units.map(u=>u.fl))]"):
        await ev(f"G.floor={f};render();0"); await g.wait_for_timeout(900); n = await ev(SRC)
        if n in seen: continue
        seen.add(n); dark = n in ('b15n.jpg', 'b11n.jpg', 'b3.jpg'); live = await ev('KIRI.live'); gap = await ev(GAP)
        I = []
        for _ in range(5): I.append(np.asarray(Image.open(io.BytesIO(await g.screenshot(path=f'{O}/{n[:-4]}.png'))).convert('L')).astype(float)[:560, :750]); await g.wait_for_timeout(330)
        d = np.ptp(np.array(I), 0).max(); ck(f'{k} {n}', (not live and d < 3) if dark else (live and gap < .6 and d > 6), f'ずれ {gap} 明るさの変わり {d:.0f}')
    for k in await ev("netKinds().map(k=>Array.isArray(k)?k[0]:k)"): await ev(f"scAI('ai');scStart('tosa','{k}');0"); await g.wait_for_timeout(700); await see(k)
    await ev("scAI('ai');scStart('tosa','shinobi');0"); await ev("G.phase==='setup'&&deployDone();G.st.sn.al=2;0"); await see('騒ぎの角屋')
    await ev("KIRI.set(0);render();0"); await g.wait_for_timeout(300); ck('止めると元の絵', not await ev('KIRI.live') and await ev("document.querySelector('image.mapimg').style.display") == ''); await ev("KIRI.set(1);render();0"); await g.wait_for_timeout(300); ck('また動かす', await ev('KIRI.live'))
    t = await ev("new Promise(r=>{const c=CanvasRenderingContext2D.prototype,o=c.clearRect;let n=0;c.clearRect=function(){n++;return o.apply(this,arguments)};setTimeout(()=>{c.clearRect=o;r(n)},2000)})"); print('コマ/2秒', t); print('だめ', bad, 'エラー', er); await b.close()
asyncio.run(m())
