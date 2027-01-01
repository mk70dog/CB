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
        await g.click('#umenu [aria-label=右を向く]');await g.click('#umenu [aria-label=下段]');ok('続けて2枚',await pl()=='tr,stance下段' and await g.evaluate("!!document.querySelector('#umenu.own')"))
        await g.screenshot(path=f'{O}/{nm}_{kind}.png');box=await g.evaluate("(()=>{const r=document.querySelector('#umenu .ubox').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth})()");ok('画面に収まる',box)
        bx=lambda:g.evaluate("(()=>{const r=document.querySelector('#umenu .ubox').getBoundingClientRect(),q=document.querySelector(`#boardwrap .unit[data-id='${G.sel}']`).getBoundingClientRect(),c=q.x+q.width/2;return [r.x,r.y,r.width,r.height,c>r.right||c<r.left]})()")
        a=await bx();print('大きさ',a);ok('駒をかくさない',a[4])
        dx=-120 if a[0]>200 else 120
        await g.mouse.move(a[0]+60,a[1]+15);await g.mouse.down();await g.mouse.move(a[0]+60+dx/2,a[1]+40);await g.mouse.move(a[0]+60+dx,a[1]+65);await g.mouse.up();c=await bx();ok('つまんで動く',abs(c[0]-a[0]-dx)<2 and abs(c[1]-a[1]-50)<2);await g.wait_for_timeout(120)
        await g.click('#umenu [data-k="901"]');e=await bx();ok('押しても同じ所',abs(e[0]-c[0])<2 and abs(e[1]-c[1])<2);ok('一枚戻す',await pl()=='tr')
        for _ in range(4): await g.click('#umenu [aria-label=待つ]',force=True)
        print(await pl());ok('4手をこえない',await pl()=='tr,wait,wait,wait')
        if kind=='shinobi':
          for _ in range(6): await g.click('#umenu [data-k="901"]',force=True)
          await g.click('#umenu >> text=小石');ok('小石は盤で選ぶ（窓は開いたまま）',await g.evaluate("!!document.querySelector('#umenu.pin')&&!!stnOn()"));await g.click('#umenu button.ux')
        else: await g.click('#umenu button.ux')
        ok('閉じる',await g.evaluate("!document.querySelector('#umenu')"))
        z=await g.evaluate("(()=>{const u=G.st.units[G.sel];for(let d=0;d<6;d++){u.dir=d;for(const s of ['l','r']){const p=[{c:'fwd',s}],e=E.applyPlan(G.st,u,p);if(e.ok!==false&&e.i!==u.i&&!G.st.units.some(w=>w.i===e.i&&w.fl===e.fl)&&E.canAdd(G.st,u,[],p[0])){G.stn=null;G.plans[u.id]=p;render();const c=new DOMPoint(E.cx(e.i),E.cy(e.i)).matrixTransform(document.querySelector('#board').getScreenCTM());return [c.x,c.y,E.idOf(e.i)]}}}return null})()")
        await g.mouse.move(z[0],z[1]);await g.mouse.down();await g.wait_for_timeout(650);await g.mouse.up();await g.wait_for_timeout(150);await g.screenshot(path=f'{O}/{nm}_{kind}_yotei.png')
        ok('予定のマスでも同じ窓 '+z[2],await g.evaluate("(document.querySelector('#umenu.own .hid')||{textContent:''}).textContent.includes('予定')&&document.querySelector('#umenu.own .hid').textContent.includes('"+z[2]+"')"))
        await g.click('#umenu [aria-label=右を向く]');ok('そこから札が足せる',await g.evaluate("G.plans[G.sel].length===2&&document.querySelector('#umenu.own .hid').textContent.includes('予定')"));await g.click('#umenu button.ux');print(er[:2]);ng+=len(er);await g.close()
    print('だめ',ng);await b.close()
asyncio.run(m())
