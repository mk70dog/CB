# v969：下のバーの「足音」。python3 tools/oto_ui.py 出す先
import asyncio, os, sys
from playwright.async_api import async_playwright
O = sys.argv[1]; os.makedirs(O, exist_ok=True)
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(); bad = 0
    def ck(n, ok, x=''):
      nonlocal bad; bad += not ok; print('ok  ' if ok else 'だめ', n, x)
    async def go(kd, sd, w=980, h=616):
      g = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=2); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e))); await g.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
      await g.goto('file://' + os.path.abspath('index.html')); await g.wait_for_timeout(500); await g.evaluate(f"document.querySelector('#title').style.display='none';SCLV=0;scAI('ai');scStart('{sd}','{kd}');0"); await g.wait_for_timeout(400); await g.evaluate("G.phase==='setup'&&deployDone();0"); await g.wait_for_timeout(300); return g
    T = "[...document.querySelectorAll('#oto text')].map(e=>e.textContent).join()"; B = '#floors button[aria-label="足音"]'
    g = await go('honma', 'tosa'); await g.evaluate("(()=>{const u=G.st.units[0];u.i=E.L2I('V27');u.dir=1;G.sel=0;G.pick=true;render();scrollToHex(u.i)})()")
    ck('押す前は出ない', await g.evaluate(T) == ''); await g.click(B); ck('札なし＝歩く', await g.evaluate(T) == '足音・場所まで,気配だけ', await g.evaluate(T)); await g.wait_for_timeout(200); await g.screenshot(path=f'{O}/1_fuda_nashi.png')
    await g.evaluate("addCard({c:'fwd',s:'r'});addCard({c:'run',s:'l'});0"); ck('走る', '走る音・場所まで' in await g.evaluate(T), await g.evaluate(T)); await g.evaluate("G.zoom*=.62;render();scrollToHex(G.st.units[0].i);0"); await g.wait_for_timeout(300); await g.screenshot(path=f'{O}/2_hashiru.png')
    await g.evaluate("G.plans[0]=[{c:'block'},{c:'block'}];render();0"); ck('受けだけ', await g.evaluate(T) == '音は出ない'); await g.screenshot(path=f'{O}/3_oto_nashi.png')
    print('1回の時間', await g.evaluate("(()=>{G.plans[0]=[{c:'fwd',s:'r'},{c:'run',s:'l'},{c:'fwd',s:'l'}];const t=performance.now();for(let i=0;i<20;i++)otoSVG(4);return ((performance.now()-t)/20).toFixed(1)+'ms'})()"))
    await g.evaluate("commit();0"); await g.wait_for_function("G.phase==='play'", timeout=12000); await g.wait_for_timeout(200); ck('再生中は隠れる', await g.evaluate(T) == ''); await g.evaluate("(()=>{window.__k=setInterval(()=>{if(G.phase==='play'&&typeof skipPlay==='function')skipPlay()},300)})()")
    try: await g.wait_for_function("G.phase==='plan'&&G.st.turn>1", timeout=40000); await g.evaluate("G.pick=true;render();0"); ck('次の巡も出たまま', await g.evaluate(T) != '', await g.evaluate(T))
    except Exception as e: ck('次の巡へ進む', False, str(e)[:80])
    await g.click(B); ck('もう一度で消える', await g.evaluate(T) == ''); ck('エラーなし', not g.er, g.er); await g.close()
    for kd, sd, w, h in (('shinobi', 'tosa', 980, 616), ('ikedaya', 'mima', 820, 1180), ('sakurada', 'tosa', 1180, 820), ('sannin', 'mima', 980, 616), ('honma', 'mima', 820, 1180)):
      g = await go(kd, sd, w, h); await g.evaluate("(()=>{const u=G.st.units.find(u=>myU(u)&&!u.out&&u.i>=0);G.sel=u.id;G.pick=true;G.floor=u.fl;render();scrollToHex(u.i)})()"); s0 = await g.evaluate("document.querySelectorAll('#boardwrap circle[stroke=\"#8fd0ff\"][stroke-dasharray]').length"); await g.click(B); await g.wait_for_timeout(250)
      over = await g.evaluate("(()=>{const f=document.querySelector('#floors'),R=[...f.querySelectorAll('button')].map(b=>b.getBoundingClientRect());return R.some(r=>r.right>innerWidth+1||r.width<20)||R.some((r,i)=>i&&r.left<R[i-1].right-1&&Math.abs(r.top-R[i-1].top)<5)})()"); ck(f'{kd} {sd} {w}', await g.evaluate(T) != '' and not over and not s0 and not g.er, [await g.evaluate(T), over, s0, g.er]); await g.screenshot(path=f'{O}/{kd}_{w}.png'); await g.close()
    print('だめ', bad); await b.close()
asyncio.run(main())
