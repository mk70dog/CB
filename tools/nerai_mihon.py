# 攻め札ごとの「ねらい」の見本（ゲーム本体は変えない）：python3 tools/nerai_mihon.py 出す先
import asyncio, os, sys
from playwright.async_api import async_playwright
OUT = sys.argv[1]; css = open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else ''
SET = r"""(()=>{const id=s=>{const m=s.match(/^([A-Z]+)(\d+)$/);let r=0;for(const c of m[1])r=r*26+c.charCodeAt(0)-64;return (r-1)*E.COLS+(+m[2]-1)};deployDone();const U=G.st.units,f=(n,c,d,l)=>{const u=U.find(x=>x.short===n);u.i=id(c);u.dir=d;u.fl=19;if(l)u.life=l};
 const me=U.find(x=>x.short==='母屋木');f('母屋木','Q11',1);const F=[0,1,2,3,4,5].map(d=>[d,E.stepTo(19,me.i,d)]).filter(x=>x[1]);let a=null,b=null;for(let d=0;d<6;d++){const A=E.stepTo(19,me.i,d),B=E.stepTo(19,me.i,(d+1)%6);if(A&&B&&/路地|どぶ/.test(E.HXI[19][A[1]].name)&&/路地|どぶ/.test(E.HXI[19][B[1]].name)){me.dir=d;a=A[1];b=B[1];break}}
 const p=(n,i,l)=>{const u=U.find(x=>x.short===n);u.i=i;u.fl=19;u.dir=(me.dir+3)%6;if(l)u.life=l};p('宇野',a);p('島村',b,2);f('黒岩','W10',4);f('森','AB10',4);f('堀','AB12',4);f('赤松','AC11',4);f('戸面','M11',4);f('お艶','M12',3);
 E.visibleTo=(s)=>new Set(U.map(u=>u.id));G.sel=me.id;G.pick=true;G.showIds=false;me.stance='中段';G.plans[me.id]=[{c:'cut',t:'胴'},{c:'thrust'},{c:'thrust'}];render()})();0"""
VAR = r"""(v)=>{const st=G.st,U=st.units,q=n=>U.find(u=>u.short===n),un=q('宇野'),sm=q('島村'),tl=document.querySelector('.tl'),INK='#15100c',KI='#d9c9a3';
 const face=(u,s)=>`<span style="display:inline-block;width:${s}px;height:${s}px;border-radius:5px;overflow:hidden;flex:none;background:#efe6d2"><span class="ring" style="display:block;width:100%;height:100%">${typeof face0==='function'?face0(u):''}</span></span>`;
 const bt=(sp,t,on)=>`<div style="grid-column:span ${sp};background:${on?KI:INK};color:${on?INK:KI};border:1.5px solid ${KI};border-radius:7px;font-size:12.5px;font-weight:900;text-align:center;padding:5px 1px;line-height:1.15;white-space:nowrap">${t}</div>`;
 const row=document.createElement('div');row.style.cssText='display:grid;grid-template-columns:repeat(4,1fr);gap:5px;margin:4px 0 5px';
 const sv=document.querySelector('#bl')||document.querySelector('#board');
 const mark=(u,t)=>{const g=document.createElementNS('http://www.w3.org/2000/svg','g');g.setAttribute('transform',`translate(${E.cx(u.i)} ${E.cy(u.i)})`);g.innerHTML=`<circle r="19.5" fill="none" stroke="${INK}" stroke-width="4.4"/><circle r="19.5" fill="none" stroke="${KI}" stroke-width="2"/>`+t.map((n,k)=>`<g transform="translate(${15+k*13} -17)"><circle r="7.4" fill="${INK}" stroke="${KI}" stroke-width="1.4"/><text y="3.6" text-anchor="middle" font-size="10" font-weight="900" fill="${KI}">${n}</text></g>`).join('');sv.appendChild(g)};
 if(v==='ア'){row.innerHTML=bt(2,'狙 宇野',1)+bt(1,'島村',1)+bt(1,'島村',1);tl.after(row);mark(un,['一']);mark(sm,['二','三'])}
 if(v==='イ'){row.innerHTML=bt(2,'狙 宇野',1)+bt(1,'島村',1)+bt(1,'選ぶ',0);tl.after(row);mark(un,['一']);mark(sm,['二']);
  const r=row.lastChild.getBoundingClientRect(),d=document.createElement('div');d.style.cssText=`position:fixed;right:${innerWidth-r.right}px;top:${r.bottom+7}px;background:${INK};border:2px solid ${KI};border-radius:12px;padding:9px;z-index:99;color:${KI};font-size:13px;font-weight:800;width:218px;box-shadow:0 6px 20px #000b`;
  d.innerHTML=`<div style="margin-bottom:7px">三枚目「突き」のねらい</div>`+[['宇野','胆6　1マス先'],['島村','胆2　1マス先'],['おまかせ','胆の少ない敵から']].map((x,k)=>`<div style="display:flex;justify-content:space-between;align-items:center;border:1.4px solid ${KI};border-radius:8px;padding:9px 10px;margin-top:6px;background:${k===1?KI:'transparent'};color:${k===1?INK:KI}"><b style="font-size:16px">${x[0]}</b><small style="font-size:12px">${x[1]}</small></div>`).join('');document.body.appendChild(d)}
 if(v==='ウ'){row.innerHTML=bt(2,'狙 宇野',0)+bt(1,'島村',0)+bt(1,'盤で…',1);tl.after(row);mark(un,['一']);mark(sm,['二']);
  const d=document.createElement('div');d.style.cssText=`position:fixed;left:290px;top:14px;background:${INK};border:2px solid ${KI};border-radius:12px;padding:10px 16px;z-index:99;color:${KI};font-size:16px;font-weight:800`;d.textContent='三枚目「突き」でねらう敵を、盤でタップ';document.body.appendChild(d)}}"""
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
