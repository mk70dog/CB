# v759：「2台で遊ぶ」の画面が、どの場面・対戦・協力でも1画面に入り、「部屋を作る」が見えるか　python3 tools/net_ui_test.py
import asyncio, os
from playwright.async_api import async_playwright
J="""()=>{const D=document.querySelector('#pk-net>div'),d=D.getBoundingClientRect(),g=document.querySelector('#net-make .go').getBoundingClientRect(),r=document.querySelector('.nrs'),h=document.elementFromPoint(g.left+g.width/2,g.top+g.height/2);
const L=[...document.querySelectorAll('#net-kind button,#net-mode button,#vs-side button,#coop-side button,#coop-opp button')].filter(b=>b.offsetParent&&b.scrollWidth>b.clientWidth+1).map(b=>b.textContent);
return {ok:!!(h&&h.closest('.go'))&&g.bottom<=d.bottom+1&&D.scrollHeight-D.clientHeight<=1,はみ出し:D.scrollHeight-D.clientHeight,右の中:r.scrollHeight-r.clientHeight,切れた字:L}}"""
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(); bad=0
    for n,w,h in(('横',944,593),('縦',620,900),('大横',1180,800),('大縦',820,1140)):
      g=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=1.5); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
      await g.goto('file://'+os.path.abspath('index.html')); await g.wait_for_timeout(900)
      if os.path.exists('/tmp/rg.css'): await g.add_style_tag(content=open('/tmp/rg.css').read())
      await g.evaluate("openNet();0"); await g.wait_for_timeout(900); K=await g.evaluate("netKinds().map(x=>x[0])")
      for md in('vs','coop'):
        await g.evaluate(f"netMode('{md}');0")
        for k in K:
          for sd in('tosa','mima'):
            await g.evaluate(f"vsKind('{k}');vsSide('{sd}');COOP.mode==='coop'&&coopSide('{sd}');0"); await g.wait_for_timeout(60); r=await g.evaluate(J)
            if not r['ok'] or r['切れた字'] or r['右の中']>0: print(n,md,k,sd,r); bad+=not r['ok']
          if k in('ikedaya','duel'): await g.wait_for_timeout(300); await g.screenshot(path=f'/tmp/nu_{n}_{md}_{k}.png')
      await g.evaluate("vsKind('duel');0"); await g.click('.nback'); v=await g.evaluate("[document.querySelectorAll('#net-kind button').length,document.querySelector('#net-kind').offsetHeight>0]")
      await g.click('#net-kind button:nth-child(2)'); v.append(await g.evaluate("[COOP.vsKind,COOP.kind]"))
      await g.evaluate("netTab('join');0"); await g.wait_for_timeout(200); await g.screenshot(path=f'/tmp/nu_{n}_join.png'); print(n,'戻る',v,'エラー',er); bad+=len(er); await g.close()
    print('ng',bad); await b.close()
asyncio.run(m())
