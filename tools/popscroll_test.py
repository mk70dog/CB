import asyncio, os
from playwright.async_api import async_playwright
CSS=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else ''
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(); c=await b.new_context(viewport={'width':944,'height':620},has_touch=True); g=await c.new_page(); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=CSS,content_type='text/css'))
    await g.goto('file://'+os.path.abspath('index.html')); await g.wait_for_timeout(1500); cd=await c.new_cdp_session(g)
    async def drag(x,y,dy,back=0):
      await cd.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[{'x':x,'y':y}]})
      ys=[y+dy*i/10 for i in range(1,11)]+([y+dy+back*i/10 for i in range(1,11)] if back else [])
      for q in ys: await cd.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[{'x':x,'y':q}]}); await g.wait_for_timeout(16)
      await cd.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]}); await g.wait_for_timeout(900)
    pos=lambda: g.evaluate("document.querySelector('#pk-shinobi .sbody').scrollTop+' 題'+document.querySelector('#title').scrollTop+' 開'+getComputedStyle(document.querySelector('#pk-shinobi')).display+' '+G?.phase".replace("G?.phase","(G&&G.st?'始まった':'')"))
    await g.evaluate("$('#pk-list').style.display='flex';$('#pk-shinobi').style.display='flex';0"); await g.wait_for_timeout(300); await g.screenshot(path='/tmp/p/s31a.png')
    await drag(470,300,-150); print('本文',await pos())
    await g.evaluate("document.querySelector('#pk-shinobi .sbody').scrollTop=0"); await drag(470,200,80,-250); print('上の端で下へ→上へ',await pos())
    await g.evaluate("document.querySelector('#pk-shinobi .sbody').scrollTop=0"); await drag(600,565,-200); print('ボタンの上から',await pos())
    await drag(40,500,-200); print('窓の外から',await pos())
    await g.evaluate("(()=>{const e=document.querySelector('#pk-shinobi .sbody');e.scrollTop=e.scrollHeight-e.clientHeight*1.95})()"); await g.wait_for_timeout(300); await g.screenshot(path='/tmp/p/s31b.png')
    await g.evaluate("document.querySelector('#pk-shinobi .sbody').scrollTop=99999"); await g.wait_for_timeout(300); await g.screenshot(path='/tmp/p/s31c.png')
    await g.touchscreen.tap(600,565); await g.wait_for_timeout(600); print('押す',await pos(),er); await b.close()
asyncio.run(m())
