# v906：豪商の道中（替え玉・提灯・暗さ）の画面。python3 tools/dochu_ui.py 出す先
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1] if len(sys.argv)>1 else '/tmp'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for sd in ['tosa','mima']:
      g=await b.new_page(viewport={'width':1180,'height':820},device_scale_factor=1.2); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
      await g.goto(f'file://{R}/index.html'); await g.wait_for_timeout(900); await g.evaluate(f"scAI('ai');scStart('{sd}','dochu');0"); await g.wait_for_timeout(700)
      if sd=='tosa': await g.evaluate("dcPick('dec',1);0")
      else: await g.evaluate("E.dcSet(G.st,{dec:1,by:1});0")
      await g.wait_for_timeout(300); await g.screenshot(path=f'{O}/dc_{sd}_0.png'); await g.evaluate("deployDone();0"); await g.wait_for_timeout(500); await g.screenshot(path=f'{O}/dc_{sd}_1.png')
      print(sd,await g.evaluate("""((my)=>{const st=G.st,L=E.L2I,P=['AF2','AK3','AG1','AT3','AM5','AN24','AW9'];st.units.forEach((u,k)=>{u.i=L(P[k])});[1,1,1,4,3,3,3].forEach((d,k)=>st.units[k].dir=d);G.sel=my?1:4;G.pick=true;G.zoom=1.45;G.floor=7;render();const b=document.querySelector('#boardwrap');b.scrollTop=E.cy(L('AL3'))*1.45-b.clientHeight/2;b.scrollLeft=0;const tb=[...document.querySelectorAll('button')].find(b=>/^向き・他/.test(b.textContent.trim()));if(tb)tb.click();return [...E.visibleTo(st,G.me)].map(i=>st.units[i].name).join()})(%s)"""%('true' if sd=='tosa' else 'false'))); await g.wait_for_timeout(500); await g.screenshot(path=f'{O}/dc_{sd}_2.png')
      await g.evaluate("""(()=>{G.zoom=.5;const st=G.st;st.units[1].i=E.L2I('AM3');render();goTurn=0})()""") if 0 else None
      print('エラー',er)
    await b.close()
asyncio.run(m())
