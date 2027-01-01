# v921：勝海舟の警護の画面。python3 tools/keigo_ui.py 出す先
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1] if len(sys.argv)>1 else '/tmp'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for sd in ['tosa','mima']:
      g=await b.new_page(viewport={'width':985,'height':619},device_scale_factor=1.3); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
      await g.goto(f'file://{R}/index.html'); await g.wait_for_timeout(900)
      if sd=='tosa':
        await g.evaluate("$('#pk-list').style.display='flex';0"); await g.wait_for_timeout(300); await g.evaluate("$('#pk-keigo').style.display='flex';0"); await g.wait_for_timeout(500); await g.screenshot(path=f'{O}/kg_setu.png')
      await g.evaluate(f"scAI('ai');scStart('{sd}','keigo');0"); await g.wait_for_timeout(700); await g.screenshot(path=f'{O}/kg_{sd}_0.png')
      await g.evaluate("deployDone();0"); await g.wait_for_timeout(500); await g.screenshot(path=f'{O}/kg_{sd}_1.png')
      print(sd,await g.evaluate("""((my)=>{const st=G.st,L=E.L2I,P=['T8','T6','S10','T9'];st.units.forEach((u,k)=>{if(P[k])u.i=L(P[k])});const M=st.units.filter(u=>u.side=='mima'&&!u.wt);M[0].i=L('T5');M[0].dir=0;M[1].i=L('S8');M[1].dir=1;st.units.slice(0,4).forEach(u=>u.dir=3);G.sel=my?0:M[1].id;G.pick=true;G.zoom=1.45;G.floor=20;G.ctab='受け';render();const b=document.querySelector('#boardwrap');b.scrollTop=E.cy(L('T8'))*1.45-b.clientHeight/2;b.scrollLeft=0;return [...E.visibleTo(st,G.me)].map(i=>st.units[i].name).join()})(%s)"""%('true' if sd=='tosa' else 'false'))); await g.wait_for_timeout(500); await g.screenshot(path=f'{O}/kg_{sd}_2.png')
      print('エラー',er)
    await b.close()
asyncio.run(m())
