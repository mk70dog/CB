# v763：巡の始めに盤を送る（ダルマさんが札を考えている間に、Claude も考える）を確かめる　python3 tools/pre_send_test.py
import asyncio, json, base64, os
from playwright.async_api import async_playwright
F = {}; PUT = []
def enc(o): return json.dumps({'content': base64.b64encode(json.dumps(o, ensure_ascii=False).encode()).decode()})
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(); g=await b.new_page(viewport={'width':944,'height':630}); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
    async def gh(r):
        if r.request.method=='PUT': PUT.append(r.request.url.split('/contents/')[1]); return await r.fulfill(status=201,body='{}',content_type='application/json')
        k='m' if '/m.json' in r.request.url else 'c' if '_c.json' in r.request.url else 'x'
        await r.fulfill(status=200 if k in F else 404,body=enc(F[k]) if k in F else '{}',content_type='application/json',headers={'access-control-allow-origin':'*'})
    await g.route('https://api.github.com/**',gh); await g.goto('file://'+os.path.abspath('index.html')); await g.wait_for_timeout(1000)
    print('はじめの相手', await g.evaluate("SCAI"))
    await g.evaluate("localStorage.setItem('cb_repo_token','x');scAI('claude');scStart('tosa','ikedaya');0"); await g.wait_for_timeout(900); await g.evaluate("G.phase==='setup'&&deployDone();0")
    await g.wait_for_timeout(4500); print('決定の前に送った', [x for x in PUT if '_s.json' in x], await g.evaluate("G.phase"))
    F['c']={'plans':{},'say':'先に置いた'}
    await g.evaluate("autoAll();commit();0"); await g.wait_for_timeout(2500)
    print('決定のあと', await g.evaluate("G.phase"), '送った数', len([x for x in PUT if '_s.json' in x]), er); await b.close()
asyncio.run(m())
