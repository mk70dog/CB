# v864：罠の入れ替えを画面で確かめる。出す先は引数
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1] if len(sys.argv)>1 else '/tmp'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(); g=await b.new_page(viewport={'width':980,'height':616},device_scale_factor=1.5); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    css=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else ''
    await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=css,content_type='text/css'))
    await g.goto(f'file://{R}/index.html'); await g.wait_for_timeout(900); await g.evaluate("scAI('ai');scStart('tosa','sannin');0"); await g.wait_for_timeout(700); await g.screenshot(path=O+'/w5_0.png')
    st="JSON.stringify([E.wnUse(G.st.wn),G.wnSel,G.st.wn.box.map(b=>b.c),E.wnGet(G.st.wn).t])"; print(await g.evaluate(st))
    for n in range(12):
      await g.locator('.wntr.off').nth(n%2).click(); await g.wait_for_timeout(120); U=await g.evaluate("E.wnUse(G.st.wn).length"); assert U==4,U
      if n<4: print(await g.evaluate(st)); await g.screenshot(path=f'{O}/w5_{n+1}.png')
    # 大鼠取りなしで、米びつを押すと金が動く
    r=await g.evaluate("""(()=>{if(E.wnUse(G.st.wn).includes('nezu')){G.wnSel='nezu';wnPick(['dobu','nawa','yuka','maki','to'].find(k=>!E.wnUse(G.st.wn).includes(k)))}const o=[];for(let k=0;k<3;k++){wnTurnBox(k);o.push(G.st.wn.box.map(b=>b.c).join())}return o})()"""); print('米びつ',r)
    # 薪の山なしでも、始めて数巡動く
    await g.evaluate("(()=>{if(E.wnUse(G.st.wn).includes('maki')){G.wnSel='maki';wnPick(['dobu','nawa','yuka','to','nezu'].find(k=>!E.wnUse(G.st.wn).includes(k)))}})()"); await g.wait_for_timeout(200)
    await g.evaluate("deployDone();0"); await g.wait_for_timeout(500); await g.evaluate("pickUnit(0);0"); await g.wait_for_timeout(300); print('縄を引く',await g.evaluate("document.body.innerHTML.includes('r_k43')")); await g.screenshot(path=O+'/w5_p.png')
    print('エラー',er); await b.close()
asyncio.run(m())
