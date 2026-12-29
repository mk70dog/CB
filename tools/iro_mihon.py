# 薪の崩れる所・縄の届く所の色の見本（ゲーム本体は変えない）　python3 tools/iro_mihon.py 出す先
import asyncio, os, sys, json
from playwright.async_api import async_playwright
OUT=sys.argv[1]; css=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else ''
# 塗り, 濃さ, 縁, 縁の太さ, 範囲の線, 太さ, 札の地, 札の縁
P={'今':None,'ア':['#7d2a1c',.40,'#a04a36',2.2,'#b98f68',1.6,'#6e2a1e','#c9a98c'],'イ':['#6b431c',.42,'#b98242',2.2,'#c9ad7a',1.6,'#4a3018','#c9ad7a'],'ウ':['#15100c',.42,'#d9c9a3',2,'#d9c9a3',1.4,'#1f1813','#d9c9a3']}
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for nm,c in P.items():
      g=await b.new_page(viewport={'width':944,'height':620},device_scale_factor=1.8); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
      await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=css,content_type='text/css'))
      await g.goto('file://'+os.path.abspath('index.html')); await g.wait_for_timeout(800)
      if c: await g.evaluate("""(c)=>{const S=s=>s.replaceAll('#e02a1c',c[0]).replaceAll('fill-opacity=".42"',`fill-opacity="${c[1]}"`).replaceAll('#ff3a22',c[2]).replaceAll('stroke-width="3.2"',`stroke-width="${c[3]}"`).replaceAll('stroke="#ff8a5c" stroke-width="2.2"',`stroke="${c[4]}" stroke-width="${c[5]}"`).replaceAll('stroke-width="5" opacity=".5"','stroke-width="3.6" opacity=".45"').replaceAll('#a3201a',c[6]).replaceAll('#ffd9c8',c[7]).replaceAll('fill="#fff"','fill="#f1e6cd"');const d=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML'),q=document.querySelector('#board')||document.body;window.__S=S;const r=render;render=function(){r();const e=document.querySelector('#bl');e.querySelectorAll('g').forEach(x=>{if(/ここに崩れる/.test(x.textContent)&&!x.querySelector('g'))x.innerHTML=S(x.innerHTML)});e.querySelectorAll('path').forEach(x=>{if(/#e02a1c|#ff8a5c/.test(x.outerHTML)||x.getAttribute('stroke')==='#1a0f06'){const t=document.createElementNS('http://www.w3.org/2000/svg','g');t.innerHTML=S(x.outerHTML);x.replaceWith(t.firstChild)}})}}""",c)
      await g.evaluate("scAI('ai');scStart('tosa','sannin',5);0"); await g.wait_for_timeout(700)
      await g.evaluate("""(()=>{const id=s=>{const m=s.match(/^([A-Z]+)(\\d+)$/);let r=0;for(const c of m[1])r=r*26+c.charCodeAt(0)-64;return (r-1)*E.COLS+(+m[2]-1)};const p=E.wnGet(G.st.wn);p.t.maki=E.wnZones().maki.find(i=>E.idOf(i)==='S10');p.t.dobu=id('V11');p.t.nawa=id('M12');p.t.yuka=id('U8');p.t.to=E.wnDoors().findIndex(d=>E.idOf(d.i)==='M13');p.c=['nezu','kin','kara'];E.wnSet(G.st,p);wnPick('maki');G.wnTip=null;render()})();0""")
      await g.evaluate("(()=>{const m=G.st.wn.tr.maki.i,bw=document.querySelector('#boardwrap'),sv=document.querySelector('#board'),c=new DOMPoint(E.cx(m),E.cy(m)).matrixTransform(sv.getScreenCTM()),b=bw.getBoundingClientRect();bw.scrollBy(0,c.y-b.top-b.height*.5)})();0"); await g.wait_for_timeout(300)
      await g.screenshot(path=f'{OUT}/iro_{nm}.png',clip={'x':130,'y':95,'width':520,'height':395}); print(nm,er); await g.close()
    await b.close()
asyncio.run(m())
