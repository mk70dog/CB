# v926：駒の窓は、×か別の駒を選ぶまで開いたまま。python3 tools/pinmenu_ui.py 出す先
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1];os.makedirs(O,exist_ok=True)
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();css=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else '';ng=0
    def ok(n,x):
      nonlocal ng;print('よし' if x else 'だめ',n);ng+=not x
    for nm,w,h in (('ipad',985,619),('port',820,1180)):
      g=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=2);er=[];g.on('pageerror',lambda e:er.append(str(e)))
      await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=css,content_type='text/css'))
      await g.goto('file://'+os.path.abspath('index.html'));await g.wait_for_timeout(700)
      await g.evaluate("document.querySelector('#title').style.display='none';scAI('ai');scStart('mima','keigo');0");await g.wait_for_timeout(500)
      await g.evaluate("G.phase==='setup'&&deployDone();arGone();0");await g.wait_for_timeout(500)
      await g.evaluate("""(()=>{const L=E.L2I,P={黒岩:'AE11',堀:'AI10',勝:'AD11',以蔵:'AF9'};for(const u of G.st.units)if(P[u.short]){u.i=L(P[u.short]);u.out=u.esc=false;delete u.wt}const k=G.st.units.find(u=>u.short==='黒岩');k.dir=5;G.sel=k.id;G.pick=true;G.floor=20;G.zoom=1.3;G.scrollTo=true;render();arGone()})()""");await g.wait_for_timeout(600)
      on=lambda:g.evaluate("(document.querySelector('#umenu.pin .uhead span')||{}).textContent||''")
      pt=lambda n:g.evaluate("n=>{const u=G.st.units.find(u=>u.short===n),r=document.querySelector(`#boardwrap .unit[data-id='${u.id}']`).getBoundingClientRect();return [r.x+r.width/2,r.y+r.height/2]}",n)
      async def press(n):
        q=await pt(n);await g.mouse.move(*q);await g.mouse.down();await g.wait_for_timeout(650);await g.mouse.up();await g.wait_for_timeout(150)
      async def drag(x,y):
        r=await g.evaluate("(()=>{const r=document.querySelector('#umenu .uhead').getBoundingClientRect();return [r.x+50,r.y+12]})()");await g.mouse.move(*r);await g.mouse.down();await g.mouse.move(x+50,y+12,steps=4);await g.mouse.up();await g.wait_for_timeout(120)
      await press('黒岩');ok(nm+' 長押しで開く','黒岩' in await on());await drag(6,6)
      bx=lambda:g.evaluate("(()=>{const r=document.querySelector('#umenu.pin .ubox').getBoundingClientRect();return [r.x,r.y]})()");a=await bx()
      await g.click('#umenu [aria-label=この人の視界]');ok('視界を押しても残る','黒岩' in await on() and await g.evaluate("G.losMode==='one'&&!!document.querySelector('#umenu [aria-label=視界を全員に戻す]')"));await g.click('#umenu [aria-label=視界を全員に戻す]')
      z=await g.evaluate("(()=>{const c=new DOMPoint(E.cx(E.L2I('AE10')),E.cy(E.L2I('AE10'))).matrixTransform(document.querySelector('#board').getScreenCTM());return [c.x,c.y]})()")
      await g.mouse.click(*z);await g.wait_for_timeout(200);ok('盤のマスを押しても残り、並びが変わる','黒岩' in await on() and await g.evaluate("G.plans[G.sel].length>0&&document.querySelectorAll('#umenu .oslot i.on').length>0"))
      n0=await g.evaluate("G.plans[G.sel].length");await g.evaluate("undoCard()");ok('右の欄で戻すと窓も変わる',await g.evaluate("document.querySelectorAll('#umenu .oslot i.on').length")<=n0-1);await g.evaluate("G.plans[G.sel]=[];render()")
      await g.click('#floors [aria-label="襖・戸"]');ok('下のバーが1回で押せて、窓は残る','黒岩' in await on() and await g.evaluate("!!G.doorOn"));await g.evaluate("G.doorOn=false;render()")
      await g.evaluate("flashMsg('試し')");await g.wait_for_timeout(1700);ok('知らせのあとも残る','黒岩' in await on());ok('場所は同じ',await bx()==a)
      await press('黒岩');ok('同じ駒の長押しでも同じ所',await bx()==a)
      await g.click('#floors [aria-label="メニュー"]');await g.wait_for_timeout(150);await g.screenshot(path=f'{O}/{nm}_menu.png');ok('メニューは窓より上',await g.evaluate("(()=>{const r=document.querySelector('#barmenu button').getBoundingClientRect();return !!document.elementFromPoint(r.x+r.width/2,r.y+r.height/2).closest('#barmenu')})()"));await g.evaluate("G.bm=false;render()")
      q=await pt('勝');await g.mouse.click(*q);await g.wait_for_timeout(150);t=await g.evaluate("(document.querySelector('#umenu:not(.pin)')||{}).textContent||''");ok('敵を押すと選ぶ窓 '+t[:14],'ねらう' in t);await g.click('#umenu button.ux');ok('閉じると駒の窓へ戻る','黒岩' in await on() and await bx()==a)
      await g.screenshot(path=f'{O}/{nm}_pin.png')
      await press('勝');ok('敵の長押しで入れかわる','勝' in await on());await g.click('#umenu >> text=この人の視界');ok('敵の窓も残る','勝' in await on());await g.evaluate("G.losMode=null;G.losWho=null;render()");await g.click('#umenu button.ux');ok('×で閉じる',not await on());await g.evaluate('render()');ok('描き直しても戻らない',not await on())
      await press('黒岩');q=await pt('堀');await g.mouse.click(*q);await g.wait_for_timeout(150)
      if await g.evaluate("!!document.querySelector('#umenu:not(.pin)')"): await g.click('#umenu >> text=を選択')
      ok('別の駒を選ぶと閉じる',not await on() and await g.evaluate("G.st.units[G.sel].short==='堀'"))
      await press('黒岩');ok('ほかの駒の長押し','黒岩' in await on());await g.evaluate('commit()');await g.wait_for_timeout(300);ok('決定で閉じる',not await on());print(er[:3]);ng+=len(er);await g.close()
    print('だめ',ng);await b.close()
asyncio.run(m())
