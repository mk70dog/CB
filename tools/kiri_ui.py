# v945：路地の盤の、流れる霧とゆらぐ灯りの確かめ。python3 tools/kiri_ui.py 出す先
import asyncio, os, sys; O = sys.argv[1]; os.makedirs(O, exist_ok=True)
from playwright.async_api import async_playwright
GAP = "(()=>{const a=document.querySelector('#kiri'),b=document.querySelector('#board');if(!a)return 'なし';const p=a.getBoundingClientRect(),q=b.getBoundingClientRect();return Math.max(Math.abs(p.left-q.left),Math.abs(p.top-q.top),Math.abs(p.width-q.width),Math.abs(p.height-q.height))})()"
async def m():
  async with async_playwright() as p:
    b = await p.chromium.launch(); g = await b.new_page(viewport={'width': 985, 'height': 640}); er = []; bad = 0; g.on('pageerror', lambda e: er.append(str(e))); await g.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css')); await g.goto('file://' + os.path.abspath('index.html')); await g.wait_for_timeout(900)
    ev = g.evaluate; raf = "new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))"
    def ck(n, ok, x=''):
      nonlocal bad; bad += not ok; print('ok  ' if ok else 'だめ', n, x)
    await ev("scAI('ai');scStart('tosa','keigo');0"); await g.wait_for_timeout(2500); ck('始まり', await ev('KIRI.live') and await ev(GAP) < .6, await ev(GAP)); await g.screenshot(path=f'{O}/a.png')
    W0 = await ev("[boardwrap.scrollWidth,boardwrap.scrollHeight,Math.ceil(board.getBoundingClientRect().height)]")
    await ev("G.phase==='setup'&&deployDone();0"); await g.wait_for_timeout(500)
    for z in (1.3, 3, .1): await ev(f"zoomAt({z},400,800,400,300);0"); await ev(raf); ck(f'拡大 {z}', await ev(GAP) < .6, await ev(GAP)); await g.screenshot(path=f'{O}/z{z}.png')
    await ev("zoomAt(1.5,600,900,400,300);0"); await ev(raf); await ev("document.body.classList.add('jon');0"); await ev(raf); ck('斬り合いの窓', await ev(GAP) < .6, await ev(GAP)); await ev("document.body.classList.remove('jon');0"); await ev(raf)
    c = []
    for i in range(6): await g.screenshot(path=f'{O}/m{i}.png'); await g.wait_for_timeout(700)
    print('1コマを描く時間', await ev("new Promise(r=>{const c=CanvasRenderingContext2D.prototype,o=c.clearRect;let n=0,t=performance.now();c.clearRect=function(){n++;return o.apply(this,arguments)};setTimeout(()=>{c.clearRect=o;r(n+'コマ/2秒')},2000)})"))
    for t in range(3): await ev("autoAll();commit();0"); await g.wait_for_timeout(1500); ck(f'再生 {t+1}', await ev(GAP) < .6, await ev(GAP)); await ev("skipPlay();0"); await g.wait_for_timeout(600)
    await ev("showSettings();0"); await g.wait_for_timeout(300); await g.screenshot(path=f'{O}/set.png'); await g.click('[data-ugoki="0"]'); await g.wait_for_timeout(300)
    ck('止める', not await ev('KIRI.live') and await ev(GAP) == 'なし' and await ev("document.querySelector('image.mapimg').style.display") == ''); await ev("document.querySelector('#pk-set').style.display='none';0"); await g.screenshot(path=f'{O}/off.png')
    await ev("KIRI.set(1);0"); await ev(raf); ck('また動かす', await ev('KIRI.live')); await ev("G.floor=2;render();0"); await g.wait_for_timeout(200); ck('灯りのない盤では出ない', not await ev('KIRI.live') and await ev(GAP) == 'なし'); await ev("G.floor=20;render();0")
    for k, sd in (('honma', 'tosa'), ('honma', 'mima'), ('aratame', 'tosa'), ('aratame', 'mima'), ('futatsu', 'tosa')): # v946
      await ev(f"scAI('ai');scStart('{sd}','{k}');0"); await g.wait_for_timeout(2500); live = True; ck(f'{k} {sd}', await ev('KIRI.live') == live and (not live or await ev(GAP) < .6), await ev("document.querySelector('image.mapimg').getAttribute('href')")); await g.screenshot(path=f'{O}/{k}_{sd}.png')
      await ev("zoomAt(1.2,800,500,400,300);0"); await ev(raf); await g.screenshot(path=f'{O}/{k}_{sd}2.png'); await ev("typeof arPick;G.phase==='setup'&&deployDone();0"); await g.wait_for_timeout(400)
      await ev("autoAll();commit();0"); await g.wait_for_timeout(1500); await ev("skipPlay();0"); await g.wait_for_timeout(400)
      if k != 'futatsu': await ev("KIRI.set(0);0"); await ev(raf); ck('  動きなしでも、もやは残る', await ev(GAP) != 'なし' and not await ev('KIRI.on')); await g.screenshot(path=f'{O}/{k}_{sd}_off.png'); await ev("KIRI.set(1);0")
    print('はみ出し', W0); print('だめ', bad, 'エラー', er); await b.close()
asyncio.run(m())
