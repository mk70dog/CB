# v744：クロードの独り言の窓を、GitHub のまねをして試す　python3 tools/murmur_test.py
import asyncio, json, base64, os
from playwright.async_api import async_playwright
F = {}
def enc(o): return json.dumps({'content': base64.b64encode(json.dumps(o, ensure_ascii=False).encode()).decode()})
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(); g=await b.new_page(viewport={'width':944,'height':630}); er=[]; g.on('pageerror',lambda e:er.append(str(e))); hits=[]
    await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
    async def gh(r):
        u=r.request.url
        if r.request.method=='PUT': return await r.fulfill(status=201,body='{}',content_type='application/json')
        k='m' if '/m.json' in u else 'c' if '_c.json' in u else 'x'; hits.append(k); H={'access-control-allow-origin':'*','access-control-expose-headers':'*','x-ratelimit-limit':'5000','x-ratelimit-remaining':'4900'}
        if k in F: return await r.fulfill(status=200,body=enc(F[k]),content_type='application/json',headers=H)
        await r.fulfill(status=404,body='{}',content_type='application/json',headers=H)
    await g.route('https://api.github.com/**',gh)
    await g.goto('file://'+os.path.abspath('index.html')); await g.wait_for_timeout(1300)
    await g.evaluate("localStorage.setItem('cb_repo_token','x');SCAI='claude';scStart('mima','yagi');0"); await g.wait_for_timeout(900); await g.evaluate("G.phase==='setup'&&deployDone();0"); await g.wait_for_timeout(900)
    print('始め',await g.evaluate("[G.phase,!!document.getElementById('murmur')]"))
    await g.evaluate("autoAll();commit();0"); await g.wait_for_timeout(1800); print('送った',await g.evaluate("[G.phase,(document.getElementById('murmur')||{}).innerText]")); await g.screenshot(path='/tmp/mm1.png')
    F['m']={'items':[{'t':1,'k':'think','x':'まだ寝ています。足音は聞こえていません'},{'t':1,'k':'think','x':'<b>南北どちらから来るか</b>、迷う所です'}]}
    await g.wait_for_timeout(11500); print('独り言',await g.evaluate("document.getElementById('murmur').innerText")); await g.screenshot(path='/tmp/mm2.png')
    F['c']={'plans':{},'say':'x'}; F['m']['items'].append({'t':1,'k':'say','x':'決めました'}); F['m']['ready']=1
    n=0
    while n<26 and await g.evaluate("G.phase")=='vswait': n+=1; await g.wait_for_timeout(500)
    print('札が届くまで',n*.5,'秒',await g.evaluate("G.phase"))
    for _ in range(80):
        if await g.evaluate("G.phase==='plan'&&G.st.turn>1"): break
        await g.evaluate("if(G.phase==='play'){if(G.asking&&G.fudaPend){G.fSel=0;fudaPut()}else skipPlay()}"); await g.wait_for_timeout(200)
    await g.wait_for_timeout(1500); print('次の巡',await g.evaluate("[G.phase,G.st.turn,document.getElementById('murmur').className,document.getElementById('murmur').innerText]")); await g.screenshot(path='/tmp/mm3.png')
    del F['c']; F['m']['ready']=1; F['m']['items'].append({'t':1,'k':'why','x':'物音を立てると居場所が知れるので、向きだけ変えました。'})
    await g.evaluate("autoAll();commit();0"); await g.wait_for_timeout(12500); print('種明かし',await g.evaluate("[G.phase,document.getElementById('murmur').innerText]")); await g.screenshot(path='/tmp/mm4.png')
    await g.evaluate("saveGame();0"); await g.reload(); await g.wait_for_timeout(1200); await g.evaluate("resumeGame();0"); await g.wait_for_timeout(2500); print('続きから',await g.evaluate("[G.phase,MUR.list().length]"),'見に行った回数',{k:hits.count(k) for k in set(hits)}); await g.evaluate("MUR.toggle()"); print('たたむ',await g.evaluate("document.getElementById('murmur').className")); print(er); await b.close()
asyncio.run(m())
