# v869：札「こっちを向け」の画面（札・名を選ぶ段・演出・間者が抜いて勝負札を選ぶ所）と、シナリオの説明の3つの頁。出す先は引数
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1] if len(sys.argv)>1 else '/tmp'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(); g=await b.new_page(viewport={'width':980,'height':616}); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    css=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else ''
    await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=css,content_type='text/css'))
    await g.goto(f'file://{R}/index.html'); await g.wait_for_timeout(900); await g.evaluate("document.querySelector('#pk-aratame').style.display='flex'"); await g.wait_for_timeout(300)
    for n in range(3):
      await g.evaluate(f"document.querySelectorAll('#pk-aratame .atb button')[{n}].click()"); await g.evaluate("document.querySelector('#pk-aratame .a3').scrollIntoView({block:'start'})"); await g.wait_for_timeout(200); await g.screenshot(path=f'{O}/mk_g{n}.png')
      print('頁',n,await g.evaluate("[...document.querySelectorAll('#pk-aratame .atp')].map(x=>x.style.display).join('|')+' はみ出し'+(document.querySelector('#pk-aratame .sbody').scrollWidth-document.querySelector('#pk-aratame .sbody').clientWidth)"))
    await g.evaluate("document.querySelector('#pk-aratame').style.display='none';scAI('ai');scStart('mima','aratame');0"); await g.wait_for_timeout(500)
    await g.evaluate("""()=>{const st=G.st;E.arTeam(st,'big','gensai');deployDone();const U=st.units,L=s=>(s.charCodeAt(0)-65)*31+ +s.slice(1)-1,k=U.find(u=>u.spy),o=U.filter(u=>u.kyaku&&u!==k);
      ['C24','B22','B21','A24','A21'].forEach((c,i)=>{o[i].i=L(c)});o[0].dir=3;k.i=L('D23');k.dir=3;U[6].i=L('D24');U[6].dir=3;U[7].i=L('D26');U[7].dir=3;st.ar.al=1;st.open=['4:116:117'];window.KID=k.id;pickUnit(6);render()}"""); await g.wait_for_timeout(300)
    await g.evaluate("[...document.querySelectorAll('button')].find(b=>b.textContent.trim().startsWith('向き・他')).click()"); await g.wait_for_timeout(250)
    print('札', await g.evaluate("(()=>{const x=[...document.querySelectorAll('button')].find(b=>b.innerHTML.includes('r_k45'));if(!x)return 'なし';x.click();return JSON.stringify(G.plans[6])})()")); await g.wait_for_timeout(300)
    print('段', await g.evaluate("(document.querySelector('.aimr')||{}).innerText")); await g.screenshot(path=O+'/mk_1.png')
    await g.evaluate("aimPick(0,KID);0"); await g.wait_for_timeout(200); print('選んだ', await g.evaluate("JSON.stringify(G.plans[6])+(document.querySelector('.aimt')||{}).innerText"))
    await g.evaluate("""()=>{const st=G.st,P={};st.units.forEach(u=>P[u.id]=[{c:'wait'},{c:'wait'},{c:'wait'},{c:'wait'}]);P[6]=[{c:'wait'},{c:'muke',aim:KID},{c:'block'},{c:'block'}];P[KID]=[{c:'kakushi'},{c:'wait'}];revealThen(P,()=>fudaStart(P,()=>null))}""")
    seen=set()
    for t in range(150):
      await g.wait_for_timeout(120); x=await g.evaluate("(document.getElementById('arfx')||{}).innerText")
      if x and x not in seen: seen.add(x); await g.wait_for_timeout(400); print('演出',x.replace('\n','／')); await g.screenshot(path=f'{O}/mk_f{len(seen)}.png')
      if await g.evaluate("!!G.asking"): break
    await g.wait_for_timeout(300); print('選ぶ間', await g.evaluate("G.asking+' '+[...document.querySelectorAll('.jph b')].map(x=>x.textContent).join('・')")); await g.screenshot(path=O+'/mk_2.png'); print('エラー',er); await b.close()
asyncio.run(m())
