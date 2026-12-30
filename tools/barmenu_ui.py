# v892：下のバーとメニューの窓。python3 tools/barmenu_ui.py 出す先
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1];os.makedirs(O,exist_ok=True)
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();css=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else '';ng=0
    def ok(n,x):
      nonlocal ng;print('よし' if x else 'だめ',n);ng+=not x
    for nm,w,h in (('land',1180,742),('port',820,1100)):
      g=await b.new_page(viewport={'width':w,'height':h});er=[];g.on('pageerror',lambda e:er.append(str(e)))
      await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=css,content_type='text/css'))
      await g.goto('file://'+os.path.abspath('index.html'));await g.wait_for_timeout(800)
      ok('題では取っ手を出さない',await g.evaluate("!document.querySelector('#phandle')||!document.querySelector('#phandle').offsetParent"))
      for kind in ('omiya','dochu','shinobi'):
        await g.evaluate(f"document.querySelector('#title').style.display='none';scAI('ai');scStart('tosa','{kind}');0");await g.wait_for_timeout(500);ok('配置の間は取っ手なし・始めるボタンが見える',await g.evaluate("G.phase!=='setup'||(!document.querySelector('#phandle').offsetParent&&(()=>{const P=document.querySelector('#panel'),b=P.querySelector('.go').getBoundingClientRect(),r=P.getBoundingClientRect();return P.scrollHeight<=P.clientHeight+2&&b.bottom<=r.bottom&&!/記録|システムログ/.test(P.innerText)})())"));await g.screenshot(path=f'{O}/{nm}_{kind}_h.png');await g.evaluate("G.phase==='setup'&&deployDone();0");await g.wait_for_timeout(500);await g.screenshot(path=f'{O}/{nm}_{kind}.png')
        ok(f'{nm} {kind} バーからはみ出さない',await g.evaluate("document.querySelector('#floors').scrollWidth<=document.querySelector('#floors').clientWidth+1"))
      await g.click('.tbmenu');await g.evaluate("NEWV=999;render()");await g.wait_for_timeout(200);await g.screenshot(path=f'{O}/{nm}_menu.png');v=await g.evaluate("G.showIds")
      await g.click('#barmenu >> text=座標');ok('座標は閉じない',await g.evaluate("!!document.querySelector('#barmenu')&&G.showIds")!=v)
      await g.mouse.click(w*.45,60);ok('外を押すと閉じる',await g.evaluate("!document.querySelector('#barmenu')"))
      for t in ('シナリオ','札','目録','記録','設定','ログ'):
        await g.evaluate("(()=>{const b=document.querySelector('#book');if(b)b.remove()})()");await g.click('.tbmenu');await g.click(f'#barmenu button:has(small:text-is("{t}"))');await g.wait_for_timeout(250);ok(t+'が開く',await g.evaluate("!document.querySelector('#barmenu')&&[...document.querySelectorAll('body>div,body div[id]')].some(e=>getComputedStyle(e).position==='fixed'&&e.offsetHeight>innerHeight*.5&&!['title','game','panel'].includes(e.id)&&getComputedStyle(e).display!=='none')"));await g.screenshot(path=f'{O}/{nm}_{t}.png');await g.evaluate("document.querySelectorAll('.tpop,#help,#book,#tora,#settings,#report').forEach(e=>e.style.display='none')")
        await g.evaluate("[...document.querySelectorAll('body>div,body div[id]')].filter(e=>getComputedStyle(e).position==='fixed'&&e.offsetHeight>innerHeight*.5&&!['title','game','panel'].includes(e.id)).forEach(e=>e.remove())")
      await g.evaluate("G.phase='plan';render()");ok('閉じる矢印は出ない',await g.evaluate("document.querySelector('#phandle').offsetParent===null&&getComputedStyle(document.querySelector('#phandle')).display==='none'"));await g.evaluate("G.panelOpen=false;render()");await g.wait_for_timeout(150);await g.screenshot(path=f'{O}/{nm}_shut.png');await g.click('#phandle');ok('欄が開く',await g.evaluate("G.panelOpen"));ok('新しい版で赤くなる',await g.evaluate("document.querySelector('.barup').classList.contains('new')"));await g.click('#floors >> text=最初へ');await g.wait_for_timeout(500);await g.screenshot(path=f'{O}/{nm}_dai.png');ok('題へ戻ると、取っ手とメニューは隠れる',await g.evaluate("(()=>{const h=document.querySelector('#phandle'),r=h.getBoundingClientRect(),t=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2);return !document.querySelector('#barmenu')&&t!==h&&!h.contains(t)})()"));print(er[:2]);ng+=len(er);await g.close()
    print('だめ',ng);await b.close()
asyncio.run(m())
