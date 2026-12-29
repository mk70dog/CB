# 駒の下の予定マークを消す見本（ゲーム本体は変えない）　python3 tools/yotei_mihon.py 出す先
import asyncio, os, sys
from playwright.async_api import async_playwright
OUT=sys.argv[1]; css=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else ''
DOT="""planTag=function(u,plan){const n=plan.reduce((a,_,j)=>a+E.cT(plan,j),0)+(u.delay||0),x=E.cx(u.i),y=E.cy(u.i)+22.5;return `<g class="plantag" pointer-events="none">`+[0,1,2,3].map(k=>`<circle cx="${x-9+k*6}" cy="${y}" r="2" fill="${k<n?'#efe2c2':'#14100b'}" fill-opacity="${k<n?1:.55}" stroke="#14100b" stroke-width=".8"/>`).join('')+'</g>'};0"""
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for nm,js,cl in [('いま','0',0),('ア',"planTag=()=>'';0",0),('イ',DOT,0),('ウ1',"planTag=()=>'';0",0),('ウ2','0',1)]:
      g=await b.new_page(viewport={'width':944,'height':620},device_scale_factor=1.8); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
      await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=css,content_type='text/css'))
      await g.goto('file://'+os.path.abspath('index.html')); await g.wait_for_timeout(800); await g.evaluate(js)
      await g.evaluate("scAI('ai');scStart('tosa','sannin',5);0"); await g.wait_for_timeout(600)
      await g.evaluate("""(()=>{const id=s=>{const m=s.match(/^([A-Z]+)(\\d+)$/);let r=0;for(const c of m[1])r=r*26+c.charCodeAt(0)-64;return (r-1)*E.COLS+(+m[2]-1)};deployDone();const U=G.st.units,s=(k,c,d)=>{U[k].i=id(c);U[k].dir=d};s(1,'N10',0);s(2,'P10',1);s(0,'R9',0);G.wn0;G.sel=2;G.pick=true;G.plans[2]=[{c:'stance',s:'中段'},{c:'fwd',s:'l'},{c:'thrust'}];G.ctab='攻め';render()})();0""")
      if cl: await g.evaluate("G.panelOpen=false;render();0")
      await g.wait_for_timeout(300)
      for _ in range(3): await g.evaluate("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.innerText.trim()==='拡大');b&&b.click()})();0"); await g.wait_for_timeout(120)
      await g.evaluate("(()=>{const m=G.st.units[2].i,bw=document.querySelector('#boardwrap'),sv=document.querySelector('#board'),c=new DOMPoint(E.cx(m),E.cy(m)).matrixTransform(sv.getScreenCTM()),b=bw.getBoundingClientRect();bw.scrollBy(c.x-b.left-b.width*%s,c.y-b.top-b.height*.5)})();0"%('.5' if cl else '.38')); await g.wait_for_timeout(300)
      await g.screenshot(path=f'{OUT}/yo_{nm}.png'); print(nm,er); await g.close()
    await b.close()
asyncio.run(m())
