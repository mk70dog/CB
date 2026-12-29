# 罠の汚しの見本（ゲーム本体は変えない）　python3 tools/yogore_mihon.py 出す先 名=絵の場所 …
import asyncio, os, sys
from playwright.async_api import async_playwright
OUT=sys.argv[1]; css=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else ''
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for a in sys.argv[2:]:
      nm,d=a.split('='); g=await b.new_page(viewport={'width':944,'height':620},device_scale_factor=2.4)
      await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=css,content_type='text/css'))
      D=[d]
      if d!='今':
        async def f(r): await r.fulfill(path=D[0]+'/'+r.request.url.split('/')[-1].split('?')[0])
        await g.route('**/parts/wana_*.png',f); await g.route('**/parts/komebitsu*.png',f)
      await g.goto('file://'+os.path.abspath('index.html')); await g.wait_for_timeout(800)
      await g.evaluate("scAI('ai');scStart('tosa','sannin',5);0"); await g.wait_for_timeout(800)
      await g.evaluate("""(()=>{const id=s=>{const m=s.match(/^([A-Z]+)(\\d+)$/);let r=0;for(const c of m[1])r=r*26+c.charCodeAt(0)-64;return (r-1)*E.COLS+(+m[2]-1)};const p=E.wnGet(G.st.wn);p.t.maki=E.wnZones().maki.find(i=>E.idOf(i)==='S10');p.t.dobu=id('P11');p.t.nawa=id('M12');p.t.yuka=id('U8');p.t.to=E.wnDoors().findIndex(d=>E.idOf(d.i)==='R13');p.c=['nezu','kin','kara'];window.ok=E.wnSet(G.st,p);wnMode(false)})();0""")
      if d!='今': await g.evaluate("""(()=>{const f=document.querySelector('#wnt');f.innerHTML='<feColorMatrix values=".95 0 0 0 0 0 .94 0 0 0 0 0 .93 0 0 0 0 0 1 0"/><feMorphology in="SourceAlpha" operator="dilate" radius=".5" result="a"/><feGaussianBlur in="a" stdDeviation="1.1" result="s"/><feFlood flood-color="#0b0703" flood-opacity=".6"/><feComposite in2="s" operator="in" result="k"/><feColorMatrix in="SourceGraphic" values=".95 0 0 0 0 0 .94 0 0 0 0 0 .93 0 0 0 0 0 1 0" result="g"/><feMerge><feMergeNode in="k"/><feMergeNode in="g"/></feMerge>';
 for(const e of document.querySelectorAll('#bl image[href*="wana_dobu"],#bl image[href*="wana_yuka"]')){e.setAttribute('filter','');const g=e.parentNode;if(/dobu/.test(e.getAttribute('href'))){const y=g.getAttribute('transform').match(/\\(([\\d.]+)[ ,]+([\\d.]+)/)[2];g.setAttribute('transform',`translate(391.5 ${y})`);e.setAttribute('width',33.5);e.setAttribute('height',50);e.setAttribute('x',-16.75);e.setAttribute('y',-25)}}})();0""")
      await g.evaluate("(()=>{const m=G.st.wn.tr.maki.i,bw=document.querySelector('#boardwrap'),sv=document.querySelector('#board'),c=new DOMPoint(E.cx(m),E.cy(m)).matrixTransform(sv.getScreenCTM()),b=bw.getBoundingClientRect();bw.scrollBy(0,c.y-b.top-b.height*.55)})();0"); await g.wait_for_timeout(400)
      await g.screenshot(path=f'{OUT}/y_{nm}.png'); print(nm,await g.evaluate('window.ok'))
    await b.close()
asyncio.run(m())
