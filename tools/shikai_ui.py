# v927：1人の視界（長押しの窓・下のバー・視界1〜4・敵）の見た目。python3 tools/shikai_ui.py 出す先
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1];os.makedirs(O,exist_ok=True)
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();css=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else '';ng=0
    def ok(n,x):
      nonlocal ng;print('よし' if x else 'だめ',n);ng+=not x
    for kind,side in (('keigo','mima'),('yagi','mima'),('serizawa','tosa'),('abura','tosa')):
      g=await b.new_page(viewport={'width':985,'height':619},device_scale_factor=2);er=[];g.on('pageerror',lambda e:er.append(str(e)))
      await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=css,content_type='text/css'))
      await g.goto('file://'+os.path.abspath('index.html'));await g.wait_for_timeout(600)
      await g.evaluate(f"document.querySelector('#title').style.display='none';scAI('ai');scStart('{side}','{kind}');0");await g.wait_for_timeout(400)
      await g.evaluate("G.phase==='setup'&&deployDone();arGone();0");await g.wait_for_timeout(400)
      await g.evaluate("(()=>{const u=G.st.units.find(u=>myU(u)&&!u.out);G.sel=u.id;G.pick=false;G.floor=u.fl;G.scrollTo=true;render();closeMini();arGone()})()")
      n=lambda:g.evaluate("(()=>{const e=document.querySelectorAll('#board .sight');return [e.length,e[0]?(e[0].firstChild.getAttribute('d').match(/Z/g)||[]).length:0]})()")
      want=lambda w:g.evaluate("w=>{const u=w==='sel'?G.st.units[G.sel]:w==='foe'?G.st.units[G.losWho]:segState(G.st.units[G.sel],G.plans[G.sel],1);let n=0;for(let i=0;i<E.N;i++)if(E.inFl(G.floor,i)&&E.canSee(u,G.floor,i))n++;return n}",w)
      ok(kind+' 始めは出ない',(await n())[0]==0)
      await g.click('#floors [aria-label="視界"]');a=await n();ok(f'下のバーの視界 {a}',a==[1,await want('sel')]);ok('暗い幕がない',await g.evaluate("!document.querySelector('#board [fill=\"#2e2e2e\"]')"));await g.wait_for_timeout(150);await g.screenshot(path=f'{O}/{kind}_one.png')
      f=await g.evaluate("(()=>{const f=G.st.units.find(u=>!myU(u)&&!u.out&&u.fl===G.floor);if(!f)return null;G.losWho=f.id;render();return f.id})()")
      if f is not None: a=await n();ok(f'敵の視界 {a}',a==[1,await want('foe')] or await want('foe')==0)
      await g.evaluate("G.losMode=null;G.losWho=null;G.pick=true;G.plans[G.sel]=[{c:'tr'}];G.losSeg=1;render()");a=await n();ok(f'視界1 {a}',a==[1,await want('seg')]);await g.screenshot(path=f'{O}/{kind}_seg.png')
      await g.evaluate("G.losSeg=0;render()");ok('消える',(await n())[0]==0);print(er[:2]);ng+=len(er);await g.close()
    print('だめ',ng);await b.close()
asyncio.run(m())
