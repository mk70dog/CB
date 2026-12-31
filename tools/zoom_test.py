# v911：右の欄・下のバー・窓は2本指でも拡大しない・盤だけ拡大する。python3 tools/zoom_test.py（iPad の Safari そのものではなく、Chromium の指の合図で見る）
import asyncio,os
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();c=await b.new_context(viewport={'width':1180,'height':820},has_touch=True,is_mobile=True);g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));await g.goto('file://'+os.path.abspath('index.html'));await g.wait_for_timeout(900)
    await g.evaluate("scAI('ai');scStart('tosa','dochu');0");await g.wait_for_timeout(500);await g.evaluate("G.phase==='setup'&&deployDone();0");await g.wait_for_timeout(500)
    s=await c.new_cdp_session(g);S=lambda:g.evaluate("[+visualViewport.scale.toFixed(3),+G.zoom.toFixed(3)]")
    async def pin(n,x,y):
      a=await S();P=lambda d:[{'x':x-d,'y':y,'id':1},{'x':x+d,'y':y,'id':2}]
      await s.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':P(20)})
      for d in range(25,95,7): await s.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':P(d)});await g.wait_for_timeout(16)
      await s.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]});await g.wait_for_timeout(300);print(n,a,'→',await S())
    await pin('右の欄',1040,430);await pin('下のバー',600,790);await pin('盤',400,400);await g.evaluate("barMenu();0");await g.wait_for_timeout(200);await pin('メニューの窓',150,650);print(er);await b.close()
asyncio.run(m())
