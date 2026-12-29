# 「縄を引く」の見本：崩れる3マスと、引ける範囲を見せる（ゲーム本体は変えない）　python3 tools/hiku_mihon.py 出す先
import asyncio, os, sys
from playwright.async_api import async_playwright
OUT=sys.argv[1]; css=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else ''
JS=r"""(o)=>{const st=G.st,m=st.wn.tr.maki.i,F=E.wnFall(m),NS='http://www.w3.org/2000/svg';
 const bl=document.querySelector('#bl'),g=document.createElementNS(NS,'g');g.setAttribute('pointer-events','none');let h='';
 if(o.range){const R=[...Array(E.N).keys()].filter(i=>E.inFl(19,i)&&E.dist(i,m)<=4);const O=outline(R);if(o.range===1)h+=`<path d="${O}" fill="none" stroke="#1a0f06" stroke-width="5" opacity=".5"/><path d="${O}" fill="none" stroke="#ff8a5c" stroke-width="2.2"/>`;
 if(o.range===2)h+=R.map(i=>`<path d="${hexPath(i,1)}" fill="#ff9a2e" fill-opacity=".34"/>`).join('');
 if(o.range===3)h+=[...Array(E.N).keys()].filter(i=>E.inFl(19,i)&&!R.includes(i)).map(i=>`<path d="${hexPath(i,1)}" fill="#05070c" fill-opacity=".5"/>`).join('');}
 for(const i of F)h+=`<path d="${hexPath(i,.94)}" fill="#e02a1c" fill-opacity=".42" stroke="#ff6a4d" stroke-width="2.6"/>`;
 g.innerHTML=h;const u=bl.querySelector('.unit');u.parentNode.insertBefore(g,u);
 const t=document.createElementNS(NS,'g');const x=E.cx(m),y=Math.min(...F.map(i=>E.cy(i)))-31;t.setAttribute('pointer-events','none');t.innerHTML=`<rect x="${x-46}" y="${y-13}" width="92" height="23" rx="11" fill="#a3201a" stroke="#ffd9c8" stroke-width="1.4"/><text x="${x}" y="${y+4}" text-anchor="middle" font-size="13.5" font-weight="900" fill="#fff">ここに崩れる</text>`;t.innerHTML=F.map(i=>`<path d="${hexPath(i,.98)}" fill="none" stroke="#ff3a22" stroke-width="3.4"/>`).join('')+t.innerHTML;bl.appendChild(t);const c=[...document.querySelectorAll('#panel img')].find(x=>/k43/.test(x.src)&&!x.closest('.cardslot'));if(c){let e=c;while(e.parentNode&&e.parentNode.children.length<5)e=e.parentNode;const P=e.parentNode;P.insertBefore(e,P.children[3]);}}"""
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for nm,rng in [('1',1),('2',2),('3',3)]:
      g=await b.new_page(viewport={'width':944,'height':620},device_scale_factor=1.6); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
      await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=css,content_type='text/css'))
      await g.goto('file://'+os.path.abspath('index.html')); await g.wait_for_timeout(800)
      await g.evaluate("scAI('ai');scStart('tosa','sannin');0"); await g.wait_for_timeout(800)
      await g.evaluate("""(()=>{const id=s=>{const m=s.match(/^([A-Z]+)(\\d+)$/);let r=0;for(const c of m[1])r=r*26+c.charCodeAt(0)-64;return (r-1)*E.COLS+(+m[2]-1)};const p=E.wnGet(G.st.wn),Z=E.wnZones(),W=['R10','S10','Q10','T10','Q12'].map(id).find(i=>Z.maki.includes(i));p.t.maki=W;p.t.dobu=id('V11');p.t.nawa=id('M12');p.t.yuka=id('U8');window.__ok=E.wnSet(G.st,p);wnPick('maki')})();0""")
      await g.evaluate("(()=>{const m=G.st.wn.tr.maki.i,bw=document.querySelector('#boardwrap'),sv=document.querySelector('#board'),c=new DOMPoint(E.cx(m),E.cy(m)).matrixTransform(sv.getScreenCTM()),b=bw.getBoundingClientRect();bw.scrollBy(0,c.y-b.top-b.height*.5)})();0"); await g.wait_for_timeout(300)
      await g.evaluate(f"({JS})({{range:{rng}}})"); await g.wait_for_timeout(200); await g.screenshot(path=f'{OUT}/{nm}_始める前.png')
      # 対局中：浪人が戸口に来た所
      await g.evaluate("deployDone();0"); await g.wait_for_timeout(500)
      await g.evaluate("""(()=>{const st=G.st,F=E.wnFall(st.wn.tr.maki.i);[['島村',F[1],3],['赤松',F[2],3]].forEach(([n,i,d])=>{const u=st.units.find(x=>x.short===n);u.i=i;u.dir=d});const id=s=>{const m=s.match(/^([A-Z]+)(\\d+)$/);let r=0;for(const c of m[1])r=r*26+c.charCodeAt(0)-64;return (r-1)*E.COLS+(+m[2]-1)};st.units[0].i=id('R8');st.units[0].dir=0;for(const d of E.wnDoors())if(E.idOf(d.i)==='R9')for(const k of d.k)st.open=(st.open||[]).concat([k]);for(const s of ['tosa','mima'])if(st.kd&&st.kd[s])st.open.forEach(k=>st.kd[s][k]=1);E.useOpen&&E.useOpen(null);G.sel=0;G.pick=true;G.floor=19;G.ctab='向き';G.plans[0]=[{c:'hiku'}];render()})();0""")
      await g.wait_for_timeout(300)
      await g.evaluate("(()=>{const m=G.st.wn.tr.maki.i,bw=document.querySelector('#boardwrap'),sv=document.querySelector('#board'),c=new DOMPoint(E.cx(m),E.cy(m)).matrixTransform(sv.getScreenCTM()),b=bw.getBoundingClientRect();bw.scrollBy(0,c.y-b.top-b.height*.5)})();0"); await g.wait_for_timeout(300)
      await g.evaluate(f"({JS})({{range:{rng}}})"); await g.wait_for_timeout(200); await g.screenshot(path=f'{OUT}/{nm}_対局中.png'); print(nm,er,await g.evaluate("[window.__ok,E.idOf(G.st.wn.tr.maki.i),E.wnFall(G.st.wn.tr.maki.i).map(E.idOf)]")); await g.close()
    await b.close()
asyncio.run(m())
