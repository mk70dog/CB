# 「行動を決定」を続けて押す試し（ダルマさん 2027-01-01 11:30）。決定のあと巡が進まない・エラーがないか。python3 tools/kettei_test.py 場面:側,… 巡 [手ごわい=LV=1]
import asyncio,os,sys
from playwright.async_api import async_playwright
Z=(sys.argv[1] if len(sys.argv)>1 else 'keigo:tosa,keigo:mima').split(',');T=int(sys.argv[2]) if len(sys.argv)>2 else 12
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();ng=0
    for z in Z:
      k,sd=z.split(':');g=await b.new_page(viewport={'width':985,'height':619});er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
      await g.goto('file://'+os.path.abspath('index.html'));await g.wait_for_timeout(400);await g.evaluate(f"document.querySelector('#title').style.display='none';SCLV={os.environ.get('LV','0')};scAI('ai');scStart('{sd}','{k}');SPDI=0;0");await g.wait_for_timeout(200);await g.evaluate("G.phase==='setup'&&deployDone();typeof arGone==='function'&&arGone();0")
      for t in range(T):
        if await g.evaluate("!!G.st.over"): break
        t0=await g.evaluate("autoAll();G.st.turn");B=g.locator('#panel button.go');ok=False
        try: await B.click(timeout=3000)
        except Exception as e: print('押せない',k,sd,t0,await g.evaluate("[G.phase,G.thinking,G.revealing]+''"));ng+=1;break
        for _ in range(80):
          await g.wait_for_timeout(100)
          if await g.evaluate("G.phase==='play'||G.st.over||G.st.turn>%d"%t0): ok=True;break
        if not ok: print('進まない',k,sd,t0,await g.evaluate("[G.phase,G.thinking,G.revealing]+''"),er[:2]);ng+=1;break
        for _ in range(60):
          await g.evaluate("G.phase==='play'&&skipPlay();typeof arGone==='function'&&arGone();0");await g.wait_for_timeout(100)
          if await g.evaluate("G.phase==='plan'||!!G.st.over"): break
      print(k,sd,'巡',await g.evaluate("G.st.turn"),er[:2]);ng+=bool(er);await g.close()
    print('だめ',ng);await b.close()
asyncio.run(m())
