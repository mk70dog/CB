# v961：本間精一郎暗殺の暗さ・小石の画面。python3 tools/honma_ui.py 出す先
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1] if len(sys.argv)>1 else '/tmp'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.makedirs(O,exist_ok=True)
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for sd in ['tosa','mima']:
      g=await b.new_page(viewport={'width':1180,'height':820},device_scale_factor=1.2); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
      await g.goto(f'file://{R}/index.html'); await g.wait_for_timeout(900)
      if sd=='tosa': await g.evaluate("$('#pk-list').style.display='flex';$('#pk-honma').style.display='flex';0"); await g.wait_for_timeout(600); await g.screenshot(path=f'{O}/hm_setu.png')
      await g.evaluate(f"document.querySelectorAll('#title,.pick').forEach(e=>e.style.display='none');scAI('ai');scStart('{sd}','honma');0"); await g.wait_for_timeout(600); await g.evaluate("G.phase==='setup'&&deployDone();arGone();0"); await g.wait_for_timeout(600); await g.screenshot(path=f'{O}/hm_{sd}_0.png')
      if sd=='tosa':
        print(await g.evaluate("""(()=>{const u=G.st.units[0];u.i=E.L2I('O18');u.dir=1;u.drunk=0;G.sel=0;G.pick=true;G.plans[0]=[];G.tab&&0;render();[...document.querySelectorAll('#panel button')].filter(b=>/^向き/.test(b.textContent.trim())&&b.textContent.length<8).forEach(b=>b.click());const c=[...document.querySelectorAll('.hcard')].find(b=>b.getAttribute('aria-label')==='小石');if(!c)return 'なし';const n=c.querySelectorAll('.upips svg').length;c.click();return '丸 '+n})()""")); await g.wait_for_timeout(500); await g.screenshot(path=f'{O}/hm_ishi.png')
        print(await g.evaluate("JSON.stringify(G.plans[0])"))
      else:
        await g.evaluate("G.st.last.mima0={fl:4,i:E.L2I('P17'),heard:true,vague:1,k:'足音',t:G.st.turn-1};G.scrollTo=true;render()"); await g.wait_for_timeout(300); await g.screenshot(path=f'{O}/hm_kehai.png')
      print(sd,'エラー',er)
    await b.close()
asyncio.run(m())
