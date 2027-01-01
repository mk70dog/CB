# v930：前の巡に間に合わなかった札を下のバーに出す。python3 tools/latebar_ui.py 出す先
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1];os.makedirs(O,exist_ok=True)
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();css=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else '';ng=0
    def ok(n,x):
      nonlocal ng;print('よし' if x else 'だめ',n);ng+=not x
    for nm,w,h in (('ipad',985,619),('land',1180,820),('port',820,1180)):
      for kind,side in (('keigo','mima'),('ikedaya','mima')):
        g=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=2);er=[];g.on('pageerror',lambda e:er.append(str(e)))
        await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=css,content_type='text/css'))
        await g.goto('file://'+os.path.abspath('index.html'));await g.wait_for_timeout(600)
        await g.evaluate(f"document.querySelector('#title').style.display='none';scAI('ai');scStart('{side}','{kind}');0");await g.wait_for_timeout(400)
        await g.evaluate("G.phase==='setup'&&deployDone();arGone();0");await g.wait_for_timeout(300)
        ok(f'{nm} {kind} ないときは枠なし・拡大縮小なし',await g.evaluate("!document.querySelector('.latebar')&&!document.querySelector('[aria-label=拡大],[aria-label=縮小]')"))
        for n in (1,2,9):
          await g.evaluate("n=>{const W=['面・払う','前へ・前へ・右を向く','鎬で受ける・逆袈裟','振り返る','下段の構え・突き・突き','走る'];G.st.units.filter(u=>myU(u)&&!u.out).forEach((u,k)=>{if(k<n)u.late={w:W[k%6],n:1+k%3};else delete u.late});render()}",n);await g.wait_for_timeout(120)
          t=await g.evaluate("document.querySelector('.latebar p').textContent");ok(f'{n}人 {t}',await g.evaluate("(()=>{const p=document.querySelector('.latebar p'),f=document.querySelector('#floors');return (p.scrollWidth<=p.clientWidth+1||!p.textContent.includes('／'))&&f.scrollWidth<=f.clientWidth+1&&!!document.querySelector('.goalbar')})()"))
          await g.screenshot(path=f'{O}/{nm}_{kind}_{n}.png')
        ok('盤と右の欄には出ない',await g.evaluate("!document.querySelector('#board .note')&&!document.querySelector('#panel').textContent.includes('間に合')"))
        await g.click('.latebar');await g.wait_for_timeout(120);ok('押すと全員',await g.evaluate("document.querySelectorAll('#umenu .hrow').length===lateL().length&&(()=>{const r=document.querySelector('#umenu .ubox').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&r.right<=innerWidth})()"));await g.screenshot(path=f'{O}/{nm}_{kind}_all.png');await g.click('#umenu button.ux')
        print(er[:2]);ng+=len(er);await g.close()
    print('だめ',ng);await b.close()
asyncio.run(m())
