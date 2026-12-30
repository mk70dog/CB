# v870：からくり錠の画面の写真とエラー　python3 tools/karakuri_ui.py 出す先
import asyncio, os, sys
from playwright.async_api import async_playwright
O=sys.argv[1] if len(sys.argv)>1 else '/tmp/kkui'; os.makedirs(O,exist_ok=True)
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(); bad=0
    for side in ('tosa','mima'):
      g=await b.new_page(viewport={'width':980,'height':616},device_scale_factor=1.5); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:300]))
      css=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else ''
      await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=css,content_type='text/css'))
      await g.goto('file://'+os.path.abspath('index.html')); await g.wait_for_timeout(800)
      n=[0]
      async def shot(t): n[0]+=1; await g.screenshot(path=f'{O}/{side}{n[0]}_{t}.png')
      if side=='tosa': await g.evaluate("$('#pk-karakuri').style.display='flex';0"); await g.wait_for_timeout(400); await shot('setsumei'); await g.evaluate("$('#pk-karakuri').style.display='none';0")
      await g.evaluate(f"scAI('ai');scStart('{side}','karakuri');0"); await g.wait_for_timeout(800); await shot('haichi')
      if side=='tosa': await g.evaluate("kkPick('wt',3);kkPick('am',1);kkPick('am',1);kkPick('fake',0);0"); r=await g.evaluate("JSON.stringify(E.kkGet(G.st,'tosa'))"); print(r); await g.wait_for_timeout(200); await shot('erabi'); await g.evaluate("resetSetup();0"); print(await g.evaluate("JSON.stringify(E.kkGet(G.st,'tosa'))"))
      else: await g.evaluate("kkPick('dbl',0);0"); print(await g.evaluate("JSON.stringify(E.kkGet(G.st,'mima'))+G.st.units.map(u=>u.short)")); await shot('erabi'); await g.evaluate("resetSetup();0")
      await g.evaluate("deployDone();0"); await g.wait_for_timeout(500)
      # 出会う所へ置いて、約束の札を見る
      await g.evaluate("""(()=>{const U=G.st.units,I=(r,c)=>r*E.COLS+c;for(const u of U)if(u.i===I(31,15)||u.i===I(32,15))u.i=I(25+u.id,17);U[1].i=I(31,15);U[8].i=I(32,15);U[1].dir=E.angVert(U[1].i,U[8].i);U[8].dir=E.angVert(U[8].i,U[1].i);U[4].i=I(34,15);U[0].i=I(29,15);U[4].dir=4;G.st.kk.wt=1;pickUnit(G.me==='tosa'?1:8);G.scrollTo=true;render()})()"""); await g.wait_for_timeout(500); await shot('yakusoku')
      await g.evaluate("""(()=>{const me=G.me==='tosa'?1:8,op=me===1?8:1,o=E.aiSmart;G.plans[me]=[{c:'kae'}];window.__ai=o;E.aiSmart=(st,u,R)=>u.id===op?[{c:'kae'}]:[{c:'wait'}];commit()})()""")
      for k in range(40):
        if await g.evaluate("!!document.getElementById('arfx')"): await g.wait_for_timeout(250); await shot('torikae'); break
        await g.wait_for_timeout(80)
      for k in range(60):
        if await g.evaluate("G.phase")=='plan': break
        await g.wait_for_timeout(250)
      print('kk',await g.evaluate("JSON.stringify(G.st.kk)")); await shot('ato')
      await g.evaluate("""(()=>{const st=G.st,k=[0,4][+(G.me==='mima')];G.sel=k;G.plans[k]=[{c:'nuku'},{c:'wait'}];commit()})()""")
      for k in range(40):
        if await g.evaluate("!!document.getElementById('arfx')"): await g.wait_for_timeout(250); await shot('yabure'); break
        await g.wait_for_timeout(80)
      for k in range(60):
        if await g.evaluate("G.phase")=='plan': break
        await g.evaluate("typeof skipPlay==='function'&&skipPlay()"); await g.wait_for_timeout(250)
      await g.evaluate("G.pick=true;render();0"); await shot('kiriai'); print(side,'err',er); bad+=len(er); await g.close()
    await b.close(); print('だめ',bad)
asyncio.run(m())
