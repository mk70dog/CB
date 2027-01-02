# v978：下のバーの巡・盤の外は黒・画面ごとずれない。python3 tools/jun_ui.py 出す先
import asyncio, os, sys
from playwright.async_api import async_playwright
O = sys.argv[1]; os.makedirs(O, exist_ok=True)
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(); bad = 0
    def ck(n, ok, x=''):
      nonlocal bad; bad += not ok; print('ok  ' if ok else 'だめ', n, x)
    for w, h in ((980, 616), (1180, 820), (820, 1180), (1024, 700)):
      for kd, sd in (('honma', 'tosa'), ('omiya', 'mima'), ('keigo', 'tosa'), ('futatsu', 'tosa')):
        g = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1); er = []; g.on('pageerror', lambda e: er.append(str(e))); await g.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
        await g.goto('file://' + os.path.abspath('index.html')); await g.wait_for_timeout(400); await g.evaluate(f"document.querySelector('#title').style.display='none';SCLV=0;scAI('ai');scStart('{sd}','{kd}');0"); await g.wait_for_timeout(300)
        J = "(()=>{const e=document.querySelector('.barjun');return e?e.textContent:''})()"; dep = await g.evaluate("G.phase==='setup'"); a = await g.evaluate(J); await g.evaluate("if(G.phase==='setup')deployDone();0"); await g.wait_for_timeout(300)
        await g.evaluate("G.st.turn=12;render();0"); await g.wait_for_timeout(100); t = await g.evaluate(J)
        L = await g.evaluate("(()=>{const fb=document.querySelector('#floors'),R=[...fb.children].filter(e=>e.getBoundingClientRect().width>1).map(e=>{const r=e.getBoundingClientRect();return [r.left,r.right]});let o=0;for(let k=1;k<R.length;k++)if(R[k][0]<R[k-1][1]-1)o++;return [o,Math.round(Math.max(...R.map(r=>r[1]))),innerWidth,!!document.querySelector('.goalbar')]})()")
        bg = await g.evaluate("['html','body','#boardwrap'].map(q=>getComputedStyle(document.querySelector(q)).backgroundColor+getComputedStyle(document.querySelector(q)).backgroundImage).join()"); sc = await g.evaluate("[document.documentElement.scrollHeight-innerHeight,getComputedStyle(document.documentElement).overscrollBehaviorY]")
        ck(f'{kd} {w}x{h}', (not dep or a == '') and t == ('12巡／36' if kd == 'keigo' else '12巡／30') and L[0] == 0 and L[1] <= L[2] and L[3] and bg.count('rgb(0, 0, 0)none') == 3 and sc[0] <= 0 and not er, [a, t, L, bg if bg.count('rgb(0, 0, 0)none') != 3 else '', sc, er]); await g.screenshot(path=f'{O}/{kd}_{w}.png'); await g.close()
    g = await b.new_page(viewport={'width': 980, 'height': 616}); await g.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css')); await g.goto('file://' + os.path.abspath('index.html')); await g.wait_for_timeout(400); await g.evaluate("document.querySelector('#title').style.display='none';SCLV=0;scAI('ai');scStart('tosa','honma');deployDone();0"); await g.wait_for_timeout(300)
    S = []; await g.evaluate("document.querySelector('.gorow .go').click()")
    for _ in range(60):
      await g.wait_for_timeout(150); S.append(await g.evaluate("[G.phase,G.st.turn,(document.querySelector('.barjun')||{}).textContent].join()"))
    S = list(dict.fromkeys(S)); ck('再生中は、再生している巡', not any(x.startswith('play') and not x.endswith('1巡／30') for x in S) and any(x.startswith('plan,2') and x.endswith('2巡／30') for x in S), S); print('だめ', bad); await b.close()
asyncio.run(main())
