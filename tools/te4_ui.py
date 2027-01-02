# v966：右の欄の4手の丸が、下の札の並びと同じ数になるか。python3 tools/te4_ui.py 出す先
import asyncio, sys
from playwright.async_api import async_playwright
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp/te4'
CHK = """()=>{const bad=[];let n=0;for(const u of G.st.units){if(!myU(u)||u.out)continue;G.sel=u.id;render();const T=[...document.querySelectorAll('#panel .tl .slot')],a=T.map(x=>x.classList.contains('empty')?'':x.classList.contains('cardslot')?'c':'d').slice(0,4).join('|'),s=document.querySelector('#panel .seal.on .te4'),b=s?[...s.children].map(x=>x.className).join('|'):'なし';n++;if(a!==b)bad.push([u.short,a,b])}return [n,bad]}"""
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(); ng = 0
    for w, h in ((1133, 744), (820, 1180)):
      for kd, sd in (('honma', 'mima'), ('ikedaya', 'mima'), ('keigo', 'tosa'), ('rikishi', 'mima')):
        g = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=2); er = []; g.on('pageerror', lambda e: er.append(str(e))); await g.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
        await g.goto('file:///home/claude/cb/index.html'); await g.wait_for_timeout(400); await g.evaluate(f"document.querySelector('#title').style.display='none';SCLV=0;scAI('ai');scStart('{sd}','{kd}');0"); await g.wait_for_timeout(300)
        s0 = await g.evaluate("document.querySelectorAll('.te4').length"); await g.evaluate("G.phase==='setup'&&deployDone();G.pick=true;0"); await g.wait_for_timeout(300); R = []
        for k in range(4):
          await g.evaluate("(k)=>{let j=0;for(const u of G.st.units)if(myU(u)&&!u.out){u.delay=(j+k)%3===2?1+(k>2):0;G.plans[u.id]=[];const A=E.aiSmart(G.st,u,E.rng(7+k*13+j))||[];if(k)for(const a of A.slice(0,(j+k)%5))if(E.canAdd(G.st,u,G.plans[u.id],a))G.plans[u.id].push(a);if(k===3&&j%2===0){G.plans[u.id]=[];for(const a of [{c:'kuma'},{c:'cut',t:'胴'}])if(E.canAdd(G.st,u,G.plans[u.id],a))G.plans[u.id].push(a)}j++}}", k)
          R.append(await g.evaluate(CHK))
        bad = [x for r in R for x in r[1]]; ng += len(bad) + len(er) + (s0 > 0); print('よし' if not bad and not er and not s0 else 'だめ', kd, sd, w, '見た数', sum(r[0] for r in R), bad[:3], er[:2], '配置中', s0); await g.screenshot(path=f'{OUT}_{kd}_{w}.png'); await g.close()
    await b.close(); print('だめ', ng)
asyncio.run(main())
