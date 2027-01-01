# v932：賭場改めの長州の側で、間者が本人の名・絵・数値、ただの客が灰色の駒で出るか。新選組の側には出ないか。python3 tools/ar_na_ui.py 出す先
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1];os.makedirs(O,exist_ok=True)
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();ng=0
    def ok(n,x):
      nonlocal ng
      if not x: print('だめ',n);ng+=1
    css=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else ''
    for side,team,who,nm in [('tosa','big','kogoro','桂小五郎'),('tosa','mid','yoshida','吉田稔麿'),('tosa','sml',None,'間者一'),('mima','mid','yoshida','吉田稔麿')]:
      g=await b.new_page(viewport={'width':985,'height':619},device_scale_factor=1.5);er=[];g.on('pageerror',lambda e:er.append(str(e)));await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=css,content_type='text/css'))
      await g.goto('file://'+os.path.abspath('index.html'));await g.wait_for_timeout(1200);t=f'{side}_{team}'
      await g.evaluate(f"scAI('ai');scStart('{side}','aratame');0");await g.wait_for_timeout(400)
      w='null' if who is None else f"'{who}'";await g.evaluate(f"E.arTeam(G.st,'{team}',{w});render();0");await g.wait_for_timeout(200);await g.screenshot(path=f'{O}/{t}_0.png')
      txt=await g.evaluate("document.querySelector('#panel').innerText+document.querySelector('#board').textContent");ok(t+' 配置 '+nm,(nm in txt)==(side=='tosa'))
      await g.evaluate("deployDone();typeof arGone==='function'&&arGone();0");await g.wait_for_timeout(600)
      if side=='tosa':
        i=await g.evaluate("(()=>{const u=G.st.units.find(u=>u.big)||G.st.units.find(u=>u.spy);pickUnit(u.id);openUnitMenu(u.id,300,200);miniCard(u.id);return u.id})()");await g.wait_for_timeout(300)
        r=await g.evaluate("[document.querySelector('.who b').textContent,document.querySelector('#umenu .uhead').textContent,document.querySelector('#mcard .mnm').textContent,document.querySelector('.who').textContent]");print(t,r);ok(t+' 名',all(nm in x for x in r[:3]));ok(t+' 正体は',('正体' not in r[3]))
        gr=await g.evaluate("[...document.querySelectorAll('#board .unit')].filter(x=>{const u=G.st.units[x.dataset.id];return u.kyaku&&!u.spy&&x.innerHTML.includes('#6b6459')}).length");ok(f'{t} 灰色 {gr}',gr==6-await g.evaluate("G.st.units.filter(u=>u.spy).length"))
      await g.screenshot(path=f'{O}/{t}_1.png');await g.evaluate("closeMini();closeUnitMenu();0")
      for k in range(6):
        if await g.evaluate("!!G.st.over"):break
        t0=await g.evaluate("(()=>{const t=G.st.turn;autoAll();commit();return t})()")
        for _ in range(160):
          await g.wait_for_timeout(250)
          x=await g.evaluate("document.querySelector('#board').textContent+document.querySelector('#panel').innerText")
          if side=='mima': ok(t+' もれ',nm not in x or await g.evaluate("!!(G.peek&&Object.keys(G.peek).length)||G.st.units.some(u=>u.rev&&u.spy)"))
          ph=await g.evaluate("G.phase")
          if ph=='plan' and await g.evaluate(f"G.st.turn>{t0}") or await g.evaluate("!!G.st.over"):break
          if _%3==2: await g.evaluate("typeof skipPlay==='function'&&skipPlay();0")
      await g.screenshot(path=f'{O}/{t}_2.png');ok(t+' エラー'+str(er[:2]),not er);print(t,await g.evaluate("JSON.stringify([G.st.turn,G.st.over,G.st.units.filter(u=>u.spy).map(u=>[u.name,u.life,u.rev])])"));await g.close()
    print('だめ',ng);await b.close()
asyncio.run(m())
