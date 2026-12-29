# 長屋の罠の大きさの見本（ゲーム本体は変えない）：python3 tools/wana_size_mihon.py 出す先
import asyncio, os, sys
from playwright.async_api import async_playwright
OUT = sys.argv[1]; css = open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else ''; SRC = open('app.js').read()
A = "wnImg('wana_' + k, u[2], u[3], wnFlat(k))"; B = "wnImg(n, 34, big ? 33 : 26.3)"; C = """${d ? '' : `<circle r="19.5" fill="#1a120a" opacity=".32" stroke="#ffd34d" stroke-width="${sel ? 3.2 : 1.7}"${sel ? '' : ' stroke-dasharray="5 3"'}/>`}"""
for x in (A, B, C): assert SRC.count(x) == 1, x
def js(z): return SRC if z is None else SRC.replace(A, f"wnImg('wana_' + k, u[2] * (k === 'dobu' ? 1 : {z}), u[3] * (k === 'dobu' ? 1 : {z}), wnFlat(k))").replace(B, f"wnImg(n, big ? 34 * {z} : 34, big ? 33 * {z} : 26.3)").replace(C, '')
async def m():
  async with async_playwright() as p:
    b = await p.chromium.launch()
    for v, z in [('いま', None), ('ア', .85), ('イ', .75), ('ウ', .65)]:
      g = await b.new_page(viewport={'width': 980, 'height': 616}, device_scale_factor=1.6); er = []; g.on('pageerror', lambda e: er.append(str(e)))
      await g.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body=css, content_type='text/css'))
      async def h(r): await r.fulfill(body=js(z), content_type='text/javascript')
      await g.route('**/app.js*', h)
      await g.goto('file://' + os.path.abspath('index.html')); await g.wait_for_timeout(700)
      await g.evaluate("scAI('ai');scStart('tosa','sannin',5);0"); await g.wait_for_timeout(500)
      await g.evaluate("""(()=>{const id=s=>{const m=s.match(/^([A-Z]+)(\\d+)$/);let r=0;for(const c of m[1])r=r*26+c.charCodeAt(0)-64;return (r-1)*E.COLS+(+m[2]-1)};const Q=E.wnGet(G.st.wn),Z=E.wnZones(),D=E.wnDoors(),near=(L,s,f)=>L.slice().sort((a,b)=>E.dist(f(a),id(s))-E.dist(f(b),id(s)))[0],I=x=>x;Q.t={dobu:near(Z.dobu,'Y11',I),nawa:near(Z.nawa,'W10',I),yuka:near(Z.yuka,'Z14',I),maki:near(Z.maki,'X12',I),to:D.findIndex(d=>d.i===near(D,'Z9',d=>d.i).i)};Q.c=['kin','kara','nezu'];E.wnSet(G.st,Q);deployDone();G.st.units[0].i=id('T11');G.sel=0;G.showIds=false;render()})();0"""); await g.wait_for_timeout(300)
      for _ in range(3): await g.evaluate("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.innerText.trim()==='拡大');b&&b.click()})();0"); await g.wait_for_timeout(120)
      await g.evaluate("(()=>{const m=E.COLS*23+10,bw=document.querySelector('#boardwrap'),sv=document.querySelector('#board'),c=new DOMPoint(E.cx(m),E.cy(m)).matrixTransform(sv.getScreenCTM()),b=bw.getBoundingClientRect();bw.scrollBy(c.x-b.left-b.width*.5,c.y-b.top-b.height*.5)})();0"); await g.wait_for_timeout(300)
      await g.screenshot(path=f'{OUT}/w_{v}.png', clip={'x': 90, 'y': 0, 'width': 650, 'height': 566}); print(v, er); await g.close()
    await b.close()
asyncio.run(m())
