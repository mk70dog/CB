# v757：クロードを待つ間の「届いた・考え中・札を置く」を、GitHub のまねをして確かめる　python3 tools/wait_stat_test.py
import asyncio, json, base64, os, time
from playwright.async_api import async_playwright
F = {}
def enc(o): return json.dumps({'content': base64.b64encode(json.dumps(o, ensure_ascii=False).encode()).decode()})
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(); g=await b.new_page(viewport={'width':944,'height':630},device_scale_factor=1.5); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
    async def gh(r):
        if r.request.method=='PUT': return await r.fulfill(status=201,body='{}',content_type='application/json')
        k='m' if '/m.json' in r.request.url else 'c' if '_c.json' in r.request.url else 'x'; H={'access-control-allow-origin':'*'}
        await r.fulfill(status=200 if k in F else 404,body=enc(F[k]) if k in F else '{}',content_type='application/json',headers=H)
    await g.route('https://api.github.com/**',gh); await g.goto('file://'+os.path.abspath('index.html')); await g.wait_for_timeout(1000)
    await g.evaluate("localStorage.setItem('cb_repo_token','x');SCAI='claude';scStart('tosa','ikedaya');0"); await g.wait_for_timeout(900); await g.evaluate("G.phase==='setup'&&deployDone();0"); await g.wait_for_timeout(600)
    await g.evaluate("autoAll();commit();0"); await g.wait_for_timeout(1500); T=lambda: g.evaluate("document.getElementById('vsst').innerText.replace(/\\s+/g,' ')+' ｜段 '+document.querySelectorAll('.vst3 .ok').length+' 棒 '+document.querySelector('.vbar i').style.width")
    async def shot(n): await g.wait_for_timeout(1200); print(n,await T()); await g.screenshot(path=f'/tmp/ws_{n}.png')
    await shot('0届く前'); await g.evaluate("G.vs.t0-=95000;0"); await shot('1届かない')
    n=lambda: int(time.time()*1000)
    F['m']={'items':[],'st':{'t':1,'s':n()-60000,'at':n(),'eta':n()+120000}}; await g.evaluate("VS.mnext=0;0"); await g.wait_for_timeout(1500); await shot('2考え中')
    F['m']['st'].update(eta=n()-60000); await g.evaluate("VS.mnext=0;0"); await g.wait_for_timeout(1500); await shot('3長引く')
    F['m']['st'].update(eta=n()-200000,at=n()-300000); await g.evaluate("VS.mnext=0;0"); await g.wait_for_timeout(1500); await shot('4止まった')
    F['m']['st'].update(eta=n()+180000,at=n()); await g.evaluate("VS.mnext=0;0"); await g.wait_for_timeout(1500); await shot('5見込みを出し直す')
    await g.click('.vsw summary'); await g.click('.vsw .wre'); await g.wait_for_timeout(1500); await shot('6再確認のあと')
    F['c']={'plans':{},'say':'x'}; F['m']['ready']=1; await g.evaluate("VS.mnext=0;0"); await g.wait_for_timeout(3000); print('札が届いたあと',await g.evaluate("G.phase"),er); await b.close()
asyncio.run(m())
