# v948：攻めの届くマスの表示。python3 tools/hani_ui.py 出す先
import asyncio, os, sys; O = sys.argv[1]; os.makedirs(O, exist_ok=True)
from playwright.async_api import async_playwright
SET = """()=>{const st=G.st,U=st.units,f=n=>U.find(u=>u.short===n),P=(n,c,d)=>{const u=f(n);u.i=E.L2I(c);u.dir=d;u.fl=4;u.stance='中段';u.delay=0};P('留吉','I27',4);P('源太','G27',0);P('辰五郎','D28',2);P('猪之助','D26',1);P('与七','C27',2);st.turn=6;G.sel=f('留吉').id;G.pick=true;G.plans[G.sel]=[];G.zoom=1.9;render();scrollToHex(E.L2I('H27'));0}"""
async def m():
  async with async_playwright() as p:
    b = await p.chromium.launch(); c = await b.new_context(viewport={'width': 985, 'height': 619}, device_scale_factor=2); g = await c.new_page(); er = []; bad = 0; g.on('pageerror', lambda e: er.append(str(e))); css = open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else ''; await g.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body=css, content_type='text/css')); await g.goto('file://' + os.path.abspath('index.html')); await g.wait_for_timeout(900)
    ev = g.evaluate; C = "(()=>{const h=haniOf();if(!h)return '';const V=E.visibleTo(G.st,G.me);return E.atkCells(G.st,h[0],h[1],h[2],w=>w.side!==G.me&&!V.has(w.id)).map(c=>E.idOf(c[1])).sort().join(' ')})()"; foe = "[...document.querySelectorAll('#hani .hanifoe')].map(e=>G.st.units[+e.dataset.id].short).join()"; shown = "document.querySelector('#hani').innerHTML.length>0"
    def ck(n, ok, x=''):
      nonlocal bad; bad += not ok; print('ok  ' if ok else 'だめ', n, x)
    await ev("scAI('ai');scStart('tosa','hikeshi');0"); await g.wait_for_timeout(1000); await ev("G.phase==='setup'&&deployDone();0"); await g.wait_for_timeout(400); await ev(SET); ck('札なしでは出ない', not await ev(shown))
    await ev("G.tab='攻め';render();0"); cards = await ev("[...document.querySelectorAll('#panel .hcard')].map(e=>e.dataset.l)"); print(cards)
    await ev("addCard({c:'thrust'});0"); await g.wait_for_timeout(300); ck('槍突き', await ev(C) == 'F26 F27 G26 G27 G28 H26 H27' and await ev(foe) == '源太', await ev(C)); await g.screenshot(path=f'{O}/yari.png')
    await ev("G.plans[G.sel]=[{c:'cut',t:'胴'}];render();0"); ck('胴', await ev(C) == 'G27 H26 H27', await ev(C)); await g.screenshot(path=f'{O}/do.png')
    await ev("G.plans[G.sel]=[{c:'tr'},{c:'thrust'}];render();0"); ck('右を向いてから突く', await ev(foe) == '' and await ev(shown), await ev(C)); await g.screenshot(path=f'{O}/tr.png')
    await ev("G.plans[G.sel]=[];render();0"); ck('消すと消える', not await ev(shown))
    h = g.locator('#panel .hcard:not(.off)').filter(has=g.locator('img[alt*="斬る"],img[alt*="突き"]')); n = await h.count(); ck('攻め札がある', n > 0, n)
    if n: await h.first.hover(); await g.wait_for_timeout(200); ck('重ねると出る', await ev(shown), await ev(C)); await g.screenshot(path=f'{O}/hover.png'); await g.mouse.move(300, 300); await g.wait_for_timeout(700); ck('離すと消える', not await ev(shown))
    print('1回の時間', await ev("(()=>{G.plans[G.sel]=[{c:'thrust'}];const t=performance.now();for(let i=0;i<30;i++)haniSVG(4);return ((performance.now()-t)/30).toFixed(1)+'ms'})()"))
    await ev("G.losMode='one';render();0"); ck('視界を見ている間は出さない', not await ev(shown)); await ev("G.losMode=null;render();0"); await ev("autoAll();commit();0"); await g.wait_for_function("G.phase==='play'", timeout=12000); await g.wait_for_timeout(200); ck('再生中は出さない', not await ev(shown))
    print('だめ', bad, 'エラー', er); await b.close()
asyncio.run(m())
