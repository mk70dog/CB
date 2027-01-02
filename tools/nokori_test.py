# v976：最初の画面へ戻ったとき、対局の小さな窓が残らないか。python3 tools/nokori_test.py
import asyncio, os
from playwright.async_api import async_playwright
L = "[...document.querySelectorAll('body *')].filter(e=>getComputedStyle(e).position==='fixed'&&e.getBoundingClientRect().width>0&&getComputedStyle(e).visibility!=='hidden'&&+getComputedStyle(e).opacity>0&&e.id!=='title'&&!e.closest('#title')).map(e=>e.id||e.className)"
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(); bad = 0
    for n, js in (('配置・罠の解説', "wnMode(true);wnPick('nezu')"), ('計画・罠の解説', "deployDone();G.wnTip='nezu';render()"), ('計画・メニュー', "deployDone();barMenu()"), ('計画・自分の駒の窓', "deployDone();G.sel=0;G.pick=true;render();ownMenu(0,300,300)"), ('罠の解説（押し借り）', "wnMode(true);wnPick(E.wnUse(G.st.wn)[0])")):
      for back in ('goTitle()', 'showTitle()'):
        g = await b.new_page(viewport={'width': 980, 'height': 616}); er = []; g.on('pageerror', lambda e: er.append(str(e))); g.on('dialog', lambda d: asyncio.ensure_future(d.accept())); await g.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
        await g.goto('file://' + os.path.abspath('index.html')); await g.wait_for_timeout(400); k0 = await g.evaluate(L)
        await g.evaluate(f"document.querySelector('#title').style.display='none';SCLV=0;scAI('ai');scStart('tosa','{'serizawa' if '押し借り' in n else 'sannin'}');0"); await g.wait_for_timeout(300); await g.evaluate(js + ';0'); await g.wait_for_timeout(200); k1 = await g.evaluate(L)
        await g.evaluate(back + ';0'); await g.wait_for_timeout(500); k = [x for x in await g.evaluate(L) if x not in k0]; t = await g.evaluate("getComputedStyle(document.querySelector('#title')).display!=='none'"); ok = t and not k and not er; bad += not ok; print('ok  ' if ok else 'だめ', n, back, '出ていた', k1, '残り', k, t, er); await g.close()
    print('だめ', bad); await b.close()
asyncio.run(main())
