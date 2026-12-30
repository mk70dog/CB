# v880：小石の投げ先を盤で選ぶ。python3 tools/koishi_ui.py 出す先
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1];os.makedirs(O,exist_ok=True)
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();g=await b.new_page(viewport={'width':1180,'height':820});er=[];g.on('pageerror',lambda e:er.append(str(e)))
    css=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else ''
    await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=css,content_type='text/css'))
    await g.goto('file://'+os.path.abspath('index.html'));await g.wait_for_timeout(600)
    await g.evaluate("""()=>{scAI('ai');scStart('tosa','shinobi');deployDone();const I=t=>{for(let i=0;i<E.N;i++)if(E.idOf(i)===t)return i};const u=G.st.units[0];u.i=I('AH18');let b=0;for(let d=0;d<6;d++){const n=E.snStones(G.st,u,{fl:9,i:u.i,dir:d}).length;if(n>b){b=n;u.dir=d}}for(const w of G.st.units)if(w.side==='mima')w.fl=16;G.sel=0;G.floor=9;G.pick=true;G.scrollTo=true;render()}""");await g.wait_for_timeout(3500)
    await g.evaluate("()=>{for(const b of document.querySelectorAll('#panel button'))if(/^向き/.test(b.textContent.trim())&&b.textContent.length<8)b.click();[...document.querySelectorAll('.hcard')].find(c=>(c.dataset.a||'').includes('koishi')).click()}");await g.wait_for_timeout(900);await g.mouse.move(5,5);await g.wait_for_timeout(700)
    await g.screenshot(path=O+'/koishi1.png')
    pt=await g.evaluate("""()=>{const q=stnAt(0,0),f=q.L.filter(j=>j!==q.at&&E.dist(G.st.units[0].i,j)>=4)[0],s=document.querySelector('#boardwrap svg'),P=s.createSVGPoint();window.__f=f;for(const j of [f]){P.x=E.cx(j);P.y=E.cy(j)}const r=P.matrixTransform(s.getScreenCTM());return [r.x,r.y,E.idOf(f)]}""");print('押す',pt)
    await g.mouse.click(pt[0],pt[1]);await g.wait_for_timeout(700);r=await g.evaluate("[G.plans[0][0].at===__f,!stnOn(),G.plans[0].length,(document.querySelector('.cardslot .aimt')||{}).textContent]");print('決まった',r)
    await g.screenshot(path=O+'/koishi2.png')
    await g.evaluate("document.querySelector('.cardslot .aimt').click()");print('選び直し',await g.evaluate("!!stnOn()"))
    await g.evaluate("commit()");await g.wait_for_timeout(9000);print('音の印',await g.evaluate("[G.st.sn.nz&&E.idOf(G.st.sn.nz.i),G.st.turn,G.phase]"),er);await b.close()
asyncio.run(m())
