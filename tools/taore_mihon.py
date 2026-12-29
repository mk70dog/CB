# 倒れた人の見せ方の見本（ゲーム本体は変えない）　python3 tools/taore_mihon.py 出す先
import asyncio, os, sys
from playwright.async_api import async_playwright
OUT=sys.argv[1]; css=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else ''
JS=r"""(v)=>{if(!v)return;const st=G.st;document.querySelectorAll('#bl .unit').forEach(g=>{const u=st.units[+g.dataset.id];if(!u.out)return;const n=u.short||u.name,col=u.side==='tosa'?'#2d566c':'#26262c',x=E.cx(u.i),y=E.cy(u.i);
 const nm=(yy,f=6.6)=>`<text y="${yy}" text-anchor="middle" font-size="${f}" font-weight="800" fill="#e9dfc6" stroke="#14100b" stroke-width="1.8" paint-order="stroke" stroke-linejoin="round" opacity=".85">${n}</text>`;
 if(v==='ア')g.innerHTML=`<g opacity=".88"><circle r="7.6" cy="-3" fill="${col}" stroke="#d9c9a3" stroke-width=".9"/><text y=".4" text-anchor="middle" font-size="9.4" font-weight="900" fill="#d9c9a3" font-family="'Reggae One',serif">倒</text></g>${nm(12.6)}`;
 if(v==='イ'){const h=g.innerHTML;const t=document.createElementNS('http://www.w3.org/2000/svg','g');t.innerHTML=h;t.querySelectorAll('path').forEach(p=>{if(p.getAttribute('stroke')==='#a3201a')p.remove()});g.innerHTML=`<g transform="scale(.62)" opacity=".62">${t.innerHTML}</g>`}
 if(v==='ウ')g.innerHTML=`<g transform="translate(0 -3) rotate(-24)" opacity=".9"><path d="M-3.2 -1.1C4 -2.2 10 -1.8 14.5 1.2C9 .9 3 .8 -3.2 1.2Z" fill="#aab0b2" stroke="#14100b" stroke-width=".9" stroke-linejoin="round"/><rect x="-4.6" y="-3" width="1.8" height="6" rx=".7" fill="#7a6232" stroke="#14100b" stroke-width=".7"/><rect x="-14" y="-1.5" width="9.6" height="3.1" rx="1.2" fill="${col}" stroke="#14100b" stroke-width=".9"/><path d="M-12 -1.4L-10 1.5M-9.4 -1.4L-7.4 1.5" stroke="#d9c9a3" stroke-width=".6"/></g>${nm(12.6)}`;
 // 倒れた人は、立っている駒の下へ
 g.parentNode.insertBefore(g,g.parentNode.querySelector('.unit'))})}"""
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for v in ['','ア','イ','ウ']:
      g=await b.new_page(viewport={'width':944,'height':620},device_scale_factor=1.8); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
      await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=css,content_type='text/css'))
      await g.goto('file://'+os.path.abspath('index.html')); await g.wait_for_timeout(800)
      await g.evaluate("scAI('ai');scStart('tosa','sannin',5);0"); await g.wait_for_timeout(600)
      await g.evaluate("""(()=>{const id=s=>{const m=s.match(/^([A-Z]+)(\\d+)$/);let r=0;for(const c of m[1])r=r*26+c.charCodeAt(0)-64;return (r-1)*E.COLS+(+m[2]-1)};const Q=E.wnGet(G.st.wn);Q.t={dobu:id('Q11'),nawa:id('S10'),yuka:id('M6'),maki:E.wnZones().maki.find(i=>E.idOf(i)==='P12')??Q.t.maki,to:E.wnDoors().findIndex(d=>E.idOf(d.i)==='R13')};Q.c=['kin','nezu','kara'];E.wnSet(G.st,Q);deployDone();const U=G.st.units,f=(n,c,d,o,l)=>{const u=U.find(x=>x.short===n);u.i=id(c);u.dir=d;u.fl=19;if(o){u.out=true;u.life=0}else if(l)u.life=l};f('お蝶','N10',0);f('母屋木','N12',1,0,4);f('戸面','O12',4,0,3);f('森','P12',4,1);f('赤松','Q10',4,1);f('堀','R10',4,1);f('宇野','R11',4);f('島村','S11',3,0,2);f('黒岩','U10',4);const vt=E.visibleTo;E.visibleTo=(s,d,...r)=>new Set(U.map(u=>u.id));G.sel=2;G.pick=false;render()})();0"""); await g.wait_for_timeout(300)
      for _ in range(3): await g.evaluate("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.innerText.trim()==='拡大');b&&b.click()})();0"); await g.wait_for_timeout(120)
      await g.evaluate("(()=>{const m=G.st.units.find(u=>u.short==='赤松').i,bw=document.querySelector('#boardwrap'),sv=document.querySelector('#board'),c=new DOMPoint(E.cx(m),E.cy(m)).matrixTransform(sv.getScreenCTM()),b=bw.getBoundingClientRect();bw.scrollBy(c.x-b.left-b.width*.36,c.y-b.top-b.height*.55)})();0"); await g.wait_for_timeout(300)
      await g.evaluate(f"({JS})({v!r})"); await g.wait_for_timeout(200); await g.screenshot(path=f'{OUT}/ta_{v or "今"}.png',clip={'x':0,'y':0,'width':610,'height':560}); print(v,er,await g.evaluate("document.querySelectorAll('#bl .unit').length")); await g.close()
    await b.close()
asyncio.run(m())
