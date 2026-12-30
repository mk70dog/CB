# v891：押し借り（芹沢鴨）の画面を撮る。python3 tools/serizawa_ui.py 出す先
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1];os.makedirs(O,exist_ok=True)
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();css=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else ''
    for nm,w,h in [x for x in (('land',1180,820),('port',820,1180)) if x[0] in os.environ.get('W','land,port')]:
      for side in ('tosa','mima'):
        g=await b.new_page(viewport={'width':w,'height':h});er=[];g.on('pageerror',lambda e:er.append(str(e)))
        await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=css,content_type='text/css'))
        await g.goto('file://'+os.path.abspath('index.html'));await g.wait_for_timeout(900)
        S=lambda n:g.screenshot(path=f'{O}/{nm}_{side}_{n}.png')
        if side=='tosa': await g.evaluate("$('#pk-serizawa').style.display='flex'");await g.wait_for_timeout(700);await S('0setsumei')
        await g.evaluate(f"document.querySelectorAll('.tpop').forEach(x=>x.style.display='none');scAI('ai');scStart('{side}','serizawa');0");await g.wait_for_timeout(900)
        await S('1haichi')
        if side=='tosa':
          for k in ('maki','to'): await g.evaluate(f"wnMode(true);wnPick('{k}')");await g.wait_for_timeout(400);await S('2'+k)
          await g.evaluate("(()=>{const Z=E.wnZones(),a=G.st.wn.tr.nawa.i,n=Z.nawa.find(i=>i!==a);wnPick('nawa');wnTap(n);window.OK2=G.st.wn.tr.nawa.i===n})()");print('縄を移した',await g.evaluate("OK2"))
        await g.evaluate("deployDone();0");await g.wait_for_timeout(500);await S('3hajime')
        if side=='tosa': print('番頭',await g.evaluate("!!document.querySelector('.banto')"));await g.evaluate("arGone()")
        else: print('番頭は出ない',await g.evaluate("!document.querySelector('.banto')"),'罠',await g.evaluate("document.querySelectorAll('#board image[href*=wana]').length"),'顔の並びに以蔵',await g.evaluate("/以蔵/.test(document.body.innerText)"))
        # 金箱を持たせる・以蔵を出す
        await g.evaluate("(()=>{const U=G.st.units;U[5].i=E.L2I('O10');U[4].i=E.L2I('Q9');U[0].i=E.L2I('H3');U[1].i=E.L2I('H5');U[0].out=true;U[0].life=0;G.st.wn.tr.nawa.dn=1;G.st.wn.tr.yuka.dn=1;for(const u of U)G.plans[u.id]=[];if(G.me==='mima')G.plans[5]=[{c:'kane'}];G.floor=0;render();commit()})()")
        seen=set()
        for k in range(140):
          await g.wait_for_timeout(250);t=await g.evaluate("[G.phase,(document.querySelector('#arfx')||{innerText:''}).innerText.replace(/\\s+/g,' '),(document.querySelector('#wnsplash')||{innerText:''}).innerText.replace(/\\s+/g,' ')]")
          for x in t[1:]:
            if x and x not in seen: seen.add(x);print('  ',x[:90]);await g.wait_for_timeout(250);await S('4fx%d'%len(seen))
          if os.environ.get('V'): print(k,t[0],await g.evaluate('[G.playIdx,(G.frames||[]).length]'))
          await g.evaluate("(()=>{const b=[...document.querySelectorAll('button')].find(b=>/^次へ/.test(b.textContent)&&b.offsetParent);if(b)b.click()})()")
          if t[0]=='plan' and await g.evaluate('!G.revealing&&G.st.turn>1'): break
        await g.wait_for_timeout(500);await S('5ato');print(nm,side,await g.evaluate("JSON.stringify([G.st.turn,G.st.kane,G.st.units[6].out,E.idOf(G.st.units[6].i),myU(G.st.units[6])])"),er[:3]);await g.close()
    await b.close()
asyncio.run(m())
