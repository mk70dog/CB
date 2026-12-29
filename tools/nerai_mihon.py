# 攻め札ごとの「ねらい」の見本（ゲーム本体は変えない）：python3 tools/nerai_mihon.py 出す先
import asyncio, os, sys
from playwright.async_api import async_playwright
OUT = sys.argv[1]; css = open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else ''
SET = r"""(()=>{const id=s=>{const m=s.match(/^([A-Z]+)(\d+)$/);let r=0;for(const c of m[1])r=r*26+c.charCodeAt(0)-64;return (r-1)*E.COLS+(+m[2]-1)};deployDone();const U=G.st.units,f=(n,c,d,l)=>{const u=U.find(x=>x.short===n);u.i=id(c);u.dir=d;u.fl=19;if(l)u.life=l};
 const me=U.find(x=>x.short==='母屋木');f('母屋木','Q11',1);const F=[0,1,2,3,4,5].map(d=>[d,E.stepTo(19,me.i,d)]).filter(x=>x[1]);let a=null,b=null;for(let d=0;d<6;d++){const A=E.stepTo(19,me.i,d),B=E.stepTo(19,me.i,(d+1)%6);if(A&&B&&/路地|どぶ/.test(E.HXI[19][A[1]].name)&&/路地|どぶ/.test(E.HXI[19][B[1]].name)){me.dir=d;a=A[1];b=B[1];break}}
 const p=(n,i,l)=>{const u=U.find(x=>x.short===n);u.i=i;u.fl=19;u.dir=(me.dir+3)%6;if(l)u.life=l};p('宇野',a);p('島村',b,2);f('黒岩','W10',4);f('森','AB10',4);f('堀','AB12',4);f('赤松','AC11',4);f('戸面','M11',4);f('お蝶','M12',3);
 E.visibleTo=(s)=>new Set(U.map(u=>u.id));G.sel=me.id;G.pick=true;G.showIds=false;me.stance='中段';G.plans[me.id]=[{c:'cut',t:'胴'},{c:'thrust'},{c:'thrust'}];render()})();0"""
VAR = r"""(v)=>{const U=G.st.units,q=n=>U.find(u=>u.short===n),un=q('宇野'),sm=q('島村'),INK='#15100c',KI='#d9c9a3',S=[...document.querySelectorAll('.tl .cardslot')].filter(x=>!x.classList.contains('cont')),T=[un,sm,null],tl=document.querySelector('.tl');
 if(v==='ア')S.forEach((c,k)=>{const d=document.createElement('div'),t=T[k];d.style.cssText=`position:absolute;left:-2px;right:-2px;bottom:-3px;background:${t?KI:INK};color:${t?INK:KI};border:1.5px solid ${t?INK:KI};border-radius:6px;font-size:13px;font-weight:900;text-align:center;line-height:1;padding:6px 0;z-index:5;white-space:nowrap`;d.textContent=t?t.short:'狙';c.style.overflow='visible';c.appendChild(d)});
 if(v==='イ')S.forEach((c,k)=>{const d=document.createElement('div'),t=T[k];d.style.cssText=`position:absolute;right:-5px;bottom:-5px;width:38px;height:38px;border-radius:8px;overflow:hidden;border:2px solid ${KI};background:${INK};color:${KI};z-index:5;display:flex;align-items:center;justify-content:center;font-size:17px;font-weight:900;box-shadow:0 2px 6px #000a`;if(t){d.innerHTML=face(t);const im=d.querySelector('img,svg');if(im){im.style.cssText='width:100%;height:100%;object-fit:cover;border-radius:0;position:static'}}else d.textContent='狙';c.style.overflow='visible';c.appendChild(d)});
 if(v==='ウ'){const r=document.createElement('div');r.style.cssText='display:flex;gap:6px;align-items:center;margin:5px 0 6px;font-weight:900';r.innerHTML=`<span style="color:${KI};font-size:13px;white-space:nowrap">突き 第一優先</span>`+[['宇野',0],['島村',1]].map(([n,o])=>`<span style="flex:1;text-align:center;padding:8px 0;border-radius:8px;font-size:15px;border:1.5px solid ${KI};background:${o?KI:INK};color:${o?INK:KI}">${n}</span>`).join('');tl.after(r);S[2].style.outline=`3px solid ${KI}`;S[2].style.borderRadius='7px';
  S.slice(0,2).forEach((c,k)=>{const d=document.createElement('div');d.style.cssText=`position:absolute;left:0;right:0;bottom:0;background:${INK}dd;color:${KI};font-size:11.5px;font-weight:900;text-align:center;padding:3px 0;z-index:5;border-radius:0 0 5px 5px`;d.textContent=T[k].short;c.appendChild(d)})}}"""
async def m():
  async with async_playwright() as p:
    b = await p.chromium.launch()
    for v in ['ア', 'イ', 'ウ']:
      g = await b.new_page(viewport={'width': 944, 'height': 620}, device_scale_factor=1.7); er = []; g.on('pageerror', lambda e: er.append(str(e)))
      await g.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body=css, content_type='text/css'))
      await g.goto('file://' + os.path.abspath('index.html')); await g.wait_for_timeout(700)
      await g.evaluate("scAI('ai');scStart('tosa','sannin',5);0"); await g.wait_for_timeout(500); await g.evaluate(SET); await g.wait_for_timeout(300)
      for _ in range(3): await g.evaluate("(()=>{const b=[...document.querySelectorAll('button')].find(x=>x.innerText.trim()==='拡大');b&&b.click()})();0"); await g.wait_for_timeout(120)
      await g.evaluate("(()=>{const m=G.st.units.find(u=>u.short==='母屋木').i,bw=document.querySelector('#boardwrap'),sv=document.querySelector('#board'),c=new DOMPoint(E.cx(m),E.cy(m)).matrixTransform(sv.getScreenCTM()),b=bw.getBoundingClientRect();bw.scrollBy(c.x-b.left-b.width*.6,c.y-b.top-b.height*.42)})();0"); await g.wait_for_timeout(300)
      await g.evaluate(f"({VAR})({v!r})"); await g.wait_for_timeout(250); await g.screenshot(path=f'{OUT}/n_{v}.png', clip={'x': 250, 'y': 0, 'width': 694, 'height': 572}); print(v, er); await g.close()
    await b.close()
asyncio.run(m())
