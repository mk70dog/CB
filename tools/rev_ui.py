# v867：間者が隠し刀を抜いて、勝負札を選ぶ間の表示を確かめる（顔の札・駒・選ぶ窓の名）。出す先は引数
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1] if len(sys.argv)>1 else '/tmp'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for big in ['gensai','']:
      g=await b.new_page(viewport={'width':980,'height':616}); er=[]; g.on('pageerror',lambda e:er.append(str(e))); n=big or 'sml'
      css=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else ''
      await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=css,content_type='text/css'))
      await g.goto(f'file://{R}/index.html'); await g.wait_for_timeout(900); await g.evaluate("scAI('ai');scStart('mima','aratame');0"); await g.wait_for_timeout(500)
      await g.evaluate("""(big)=>{const st=G.st;E.arTeam(st,big?'big':'sml',big||undefined);deployDone();const U=st.units,L=s=>(s.charCodeAt(0)-65)*31+ +s.slice(1)-1,k=U.find(u=>u.spy),o=U.filter(u=>u.kyaku&&u!==k);
        ['D23','B22','C23','B24','A21'].forEach((c,i)=>{o[i].i=L(c)});k.i=L('E24');k.dir=5;U[6].i=L('D24');U[6].dir=3;U[7].i=L('D26');U[7].dir=3;st.ar.al=1;st.open=['4:116:117'];window.KID=k.id;render();
        const P={};U.forEach(u=>P[u.id]=u.id===6||u.id===7||u.wt?[{c:'wait'},{c:'wait'},{c:'wait'},{c:'wait'}]:u===k?[{c:'wait'},{c:'kakushi'},{c:'thrust'}]:[{c:'wait'}]);revealThen(P,()=>fudaStart(P,()=>null))}""",big)
      fx=0
      for t in range(120):
        await g.wait_for_timeout(150)
        if not fx and await g.evaluate("!!document.querySelector('#arfx .kao')"): fx=1; await g.wait_for_timeout(500); print(n,'顔の札',await g.evaluate("document.querySelector('#arfx').innerText.replace(/\\n+/g,'／')+' '+document.querySelector('#arfx img').getAttribute('src')")); await g.screenshot(path=f'{O}/rev_{n}_1.png')
        if await g.evaluate("!!G.asking"): break
      await g.wait_for_timeout(500); await g.screenshot(path=f'{O}/rev_{n}_2.png')
      print(n,'選ぶ間', await g.evaluate("(()=>{const e=document.querySelector(`#boardwrap .unit[data-id=\"${KID}\"]`);return (e?(e.textContent.trim()||'黒い影'):'なし')+'　窓：'+[...document.querySelectorAll('.jph b,.pt1 b')].map(x=>x.textContent).join('・')})()"))
      print(er); await g.close()
    await b.close()
asyncio.run(m())
