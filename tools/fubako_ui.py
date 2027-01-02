# v981：密書を探せの始まり・候補の「？」・25か所の文箱の絵・見張りの側に出ないこと　python3 tools/fubako_ui.py 出す先
import asyncio, os, sys
from playwright.async_api import async_playwright
from PIL import Image
O = sys.argv[1]; os.makedirs(O, exist_ok=True)
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(); bad = 0
    def ck(n, ok, x=''):
      nonlocal bad; bad += not ok; print('ok  ' if ok else 'だめ', n, x if not ok else '')
    async def go(sd, w=980, h=616):
      g = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1.5); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e))); await g.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
      await g.goto('file://' + os.path.abspath('index.html')); await g.wait_for_timeout(500); await g.evaluate(f"document.querySelector('#title').style.display='none';SCLV=0;scAI('ai');scStart('{sd}','shinobi');0"); await g.wait_for_timeout(600); return g
    Q = "[...document.querySelectorAll('#board text')].filter(t=>t.textContent==='？').length"; BX = "document.querySelectorAll('#board image[href*=fubako]').length"
    for sd in ('tosa', 'mima'):
      g = await go(sd); ck(sd + '：始まりの階', await g.evaluate('G.floor') == (16 if sd == 'tosa' else 9)); ck(sd + '：置ける範囲の線', await g.evaluate("document.querySelectorAll('.dzone').length") == 1); await g.screenshot(path=f'{O}/{sd}_haichi.png')
      n = {}
      for f in (9, 16): await g.evaluate(f"G.floor={f};render();0"); n[f] = [await g.evaluate(Q), await g.evaluate(BX), await g.evaluate("document.querySelectorAll('.dzone').length")]
      ck(sd + '：候補の印', (n[9][0], n[16][0]) == ((1, 1) if sd == 'tosa' else (0, 0)), n); ck(sd + '：文箱はまだ出ない', n[9][1] + n[16][1] == 0, n); ck(sd + '：線は片方の階だけ', n[9][2] + n[16][2] == 1, n)
      await g.evaluate(f"G.floor={16 if sd == 'tosa' else 9};render();0"); await g.evaluate("deployDone();0"); await g.wait_for_timeout(500); await g.screenshot(path=f'{O}/{sd}_plan.png')
      if sd == 'tosa':
        for has in (1, 0): # 二階の候補へ入る
          await g.evaluate(f"(()=>{{const S=G.st.sn,C=E.snCand(S)[0],c=C[{1 - has}];S.box[0]={{fl:c.fl,i:c.i,nm:c.nm}};S.pk=[[1,0]];S.bk=[1];G.boxS=Object.assign(G.boxS||{{}},{{bk:[0],n:0,op:[0],by:null}});G.floor=16;render();scrollToHex(C[0].i)}})()"); await g.wait_for_timeout(300); await g.screenshot(path=f'{O}/haitta_{has}.png')
          a = [await g.evaluate(BX), await g.evaluate("G.floor=9,render(),[...document.querySelectorAll('#board text')].filter(t=>t.textContent==='有').length"), await g.evaluate("document.querySelector('.goalbar').textContent")]; ck('あった' if has else 'なかった', a[0] == has and a[1] == 1 - has and '密書は' in a[2], a)
        # 25か所の文箱の絵
        T = []; 
        for k in range(25):
          await g.evaluate(f"(()=>{{const S=G.st.sn;S.cd=[{k},{k}];const c=E.snCand(S)[0][0];S.box[0]={{fl:c.fl,i:c.i,nm:c.nm}};S.pk=[[1,1]];S.bk=[1];G.floor=c.fl;G.zoom=1.5;render();scrollToHex(c.i)}})()"); await g.wait_for_timeout(120)
          r = await g.evaluate("(()=>{const q=document.querySelector('#board image[href*=fubako]').getBoundingClientRect();return [q.x+q.width/2,q.y+q.height/2]})()"); q = f'{O}/_t.png'; await g.screenshot(path=q); im = Image.open(q).convert('RGB'); x, y = [int(v * 1.5) for v in r]; T.append(im.crop((x - 130, y - 110, x + 130, y + 110)))
        W = Image.new('RGB', (5 * 264, 5 * 224), '#fff'); [W.paste(t, (i % 5 * 264, i // 5 * 224)) for i, t in enumerate(T)]; W.save(f'{O}/hako25.png')
      ck(sd + '：エラーなし', not g.er, g.er); await g.close()
    print('だめ', bad); await b.close()
asyncio.run(main())
