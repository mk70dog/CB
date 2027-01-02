# v979：下のバーの「灯り」と、本間精一郎暗殺の灯りの場所。python3 tools/akari_ui.py 出す先
import asyncio, os, sys
from playwright.async_api import async_playwright
O = sys.argv[1]; os.makedirs(O, exist_ok=True); B = '#floors button[aria-label="灯り"]'; N = "document.querySelectorAll('#board .aka').length"
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(); bad = 0
    def ck(n, ok, x=''):
      nonlocal bad; bad += not ok; print('ok  ' if ok else 'だめ', n, x if not ok else '')
    async def go(kd, sd, w, h):
      g = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=2); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e))); await g.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
      await g.goto('file://' + os.path.abspath('index.html')); await g.wait_for_timeout(500); await g.evaluate(f"document.querySelector('#title').style.display='none';SCLV=0;scAI('ai');scStart('{sd}','{kd}');0"); await g.wait_for_timeout(500); return g
    for kd, sd, w, h in (('honma', 'tosa', 980, 616), ('honma', 'mima', 820, 1180), ('keigo', 'tosa', 980, 616), ('keigo', 'mima', 1180, 820)):
      g = await go(kd, sd, w, h); t = f'{kd} {sd} {w}'; ck(t + '：押す前は出ない', await g.evaluate(N) == 0); await g.click(B); ck(t + '：配置の間も出る', await g.evaluate(N) == 1); await g.wait_for_timeout(200); await g.screenshot(path=f'{O}/{kd}_{w}_haichi.png')
      await g.evaluate("G.phase==='setup'&&deployDone();0"); await g.wait_for_timeout(300); ck(t + '：計画中', await g.evaluate(N) == 1)
      over = await g.evaluate("(()=>{const R=[...document.querySelectorAll('#floors button,#floors .barjun')].map(b=>b.getBoundingClientRect());return R.some(r=>r.right>innerWidth+1||r.width<20)||R.some((r,i)=>i&&r.left<R[i-1].right-1&&Math.abs(r.top-R[i-1].top)<5)})()"); ck(t + '：バーに収まる', not over); await g.screenshot(path=f'{O}/{kd}_{w}.png')
      if kd == 'honma' and sd == 'tosa':
        for n, c in (('okiya', 'K11'), ('funatsuki', 'Y25'), ('ishidan', 'BB25')): await g.evaluate(f"scrollToHex(E.L2I('{c}'));0"); await g.wait_for_timeout(300); await g.screenshot(path=f'{O}/{n}.png')
      if w == 980:
        await g.evaluate("commit();0"); await g.wait_for_function("G.phase==='play'", timeout=12000); ck(t + '：再生中は隠れる', await g.evaluate(N) == 0); await g.evaluate("(()=>{setInterval(()=>{if(G.phase==='play'&&typeof skipPlay==='function')skipPlay()},300)})()"); await g.wait_for_function("G.phase==='plan'&&G.st.turn>1", timeout=40000); ck(t + '：次の巡もつけたまま', await g.evaluate(N) == 1)
      await g.click(B); ck(t + '：もう一度で消える', await g.evaluate(N) == 0); ck(t + '：エラーなし', not g.er, g.er); await g.close()
    for kd in ('omiya', 'dochu', 'abura'): g = await go(kd, 'tosa', 980, 616); ck(kd + '：ボタンは出ない', await g.locator(B).count() == 0 and not g.er, g.er); await g.close()
    print('だめ', bad); await b.close()
asyncio.run(main())
