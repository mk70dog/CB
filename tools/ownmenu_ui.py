# v891：自分の駒の窓（続けて並べる・一枚戻す・その他の札）。python3 tools/ownmenu_ui.py 出す先
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1];os.makedirs(O,exist_ok=True)
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();css=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else '';ng=0
    def ok(n,x):
      nonlocal ng;print('よし' if x else 'だめ',n);ng+=not x
    for nm,w,h in (('land',1180,820),('port',820,1180)):
      for kind in ('futatsu','shinobi','serizawa'):
        g=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=2);er=[];g.on('pageerror',lambda e:er.append(str(e)))
        await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=css,content_type='text/css'))
        await g.goto('file://'+os.path.abspath('index.html'));await g.wait_for_timeout(700)
        await g.evaluate(f"document.querySelector('#title').style.display='none';scAI('ai');scStart('{"mima" if kind=="futatsu" else "tosa"}','{kind}');0");await g.wait_for_timeout(500)
        await g.evaluate("G.phase==='setup'&&deployDone();arGone();0");await g.wait_for_timeout(500)
        k=await g.evaluate("G.st.units.findIndex(u=>u.short==='戸面')")
        await g.evaluate(f"G.sel={k};G.floor=G.st.units[{k}].fl;G.scrollTo=true;render();arGone();0");await g.wait_for_timeout(500)
        q=await g.evaluate(f"(()=>{{const r=document.querySelector('#boardwrap .unit[data-id=\"{k}\"]').getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}})()")
        await g.mouse.move(*q);await g.mouse.down();await g.wait_for_timeout(650);await g.mouse.up();await g.wait_for_timeout(200)
        ok(f'{nm} {kind} 長押しで開く',await g.evaluate("!!document.querySelector('#umenu.own')"))
        pl=lambda:g.evaluate(f"G.plans[{k}].map(a=>a.c+(a.s||'')).join()")
        P0=await pl()
        await g.click('#umenu >> text=右を向く');await g.click('#umenu >> text=下段');ok('続けて2枚',await pl()=='tr,stance下段' and await g.evaluate("!!document.querySelector('#umenu.own')"))
        await g.screenshot(path=f'{O}/{nm}_{kind}.png');box=await g.evaluate("(()=>{const r=document.querySelector('#umenu .ubox').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth})()");ok('画面に収まる',box)
        await g.click('#umenu >> text=一枚戻す');ok('一枚戻す',await pl()=='tr')
        for _ in range(4): await g.click('#umenu .ogrid >> text=待つ',force=True)
        print(await pl());ok('4手をこえない',await pl()=='tr,wait,wait,wait')
        if kind=='shinobi':
          for _ in range(6): await g.click('#umenu >> text=一枚戻す',force=True)
          await g.click('#umenu >> text=小石');ok('小石は盤で選ぶ',await g.evaluate("!document.querySelector('#umenu')&&!!stnOn()"))
        else: await g.click('#umenu button.ux')
        ok('閉じる',await g.evaluate("!document.querySelector('#umenu')"));print(er[:2]);ng+=len(er);await g.close()
    print('だめ',ng);await b.close()
asyncio.run(m())
