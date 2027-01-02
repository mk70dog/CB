# v883：引きずるの画面。python3 tools/hikizu_ui.py 出す先
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1];os.makedirs(O,exist_ok=True)
SET="""side=>{scAI('ai');scStart(side,'shinobi');deployDone();const st=G.st,I=t=>{for(let i=0;i<E.N;i++)if(E.idOf(i)===t)return i};st.units.forEach((w,k)=>{if(w.side==='mima'){w.fl=16;w.delay=9}});const u=st.units[0],h=st.units[6],o=st.units[1];o.fl=u.fl=9;G.floor=9;o.i=I('AC14');u.i=I('AI19');h.fl=9;h.out=true;h.life=0;h.delay=0;let ok=0;for(let d=0;d<6&&!ok;d++){u.dir=d;const t=E.stepTo(9,u.i,d);if(!t||t[0]!==9||E.HXI[9][t[1]].name!=='廊下')continue;h.i=t[1];for(const s of ['l','r']){const p=[{c:'hikizu',s,q:1}],e=E.canAdd(st,u,[],p[0])&&E.applyPlan(st,u,p);if(e&&E.HXI[9][e.i].name==='客室')ok=1}}G.sel=0;G.floor=9;G.pick=side==='tosa';G.scrollTo=true;render();return [ok,E.idOf(u.i),E.idOf(h.i)]}"""
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();css=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else ''
    for sd in ('tosa','mima'):
      g=await b.new_page(viewport={'width':1180,'height':820});er=[];g.on('pageerror',lambda e:er.append(str(e)))
      await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=css,content_type='text/css'))
      await g.goto('file://'+os.path.abspath('index.html'));await g.wait_for_timeout(600);print(sd,await g.evaluate(SET,sd));await g.wait_for_timeout(3500)
      if sd=='tosa':
        await g.evaluate("()=>{for(const b of document.querySelectorAll('#panel button'))if(/^向き/.test(b.textContent.trim())&&b.textContent.length<8)b.click();const c=[...document.querySelectorAll('.hcard')].find(c=>(c.dataset.a||'').includes('hikizu'));c.click()}");await g.wait_for_timeout(900);await g.mouse.move(5,5);await g.wait_for_timeout(600);await g.screenshot(path=O+'/hk1.png')
        pt=await g.evaluate("""()=>{const q=stnAt(0,0),f=q.L.find(j=>j!==q.at)??q.L[0],s=document.querySelector('#boardwrap svg'),P=s.createSVGPoint();P.x=E.cx(f);P.y=E.cy(f);const r=P.matrixTransform(s.getScreenCTM());return [r.x,r.y,q.L.map(E.idOf),E.idOf(f)]}""");print('光る',pt)
        await g.mouse.click(pt[0],pt[1]);await g.wait_for_timeout(500);print('選んだ',await g.evaluate("[JSON.stringify(G.plans[0]),!stnOn(),document.querySelector('.cardslot .aimt').textContent]"))
        await g.evaluate("()=>{const c=()=>[...document.querySelectorAll('.hcard:not(.off)')].find(c=>(c.dataset.a||'').includes('hikizu'));if(c())c().click()}");await g.wait_for_timeout(700);await g.screenshot(path=O+'/hk2.png')
        await g.evaluate("commit()");await g.wait_for_timeout(9000);print('結果',await g.evaluate("[E.idOf(G.st.units[0].i),E.idOf(G.st.units[6].i),G.st.log.filter(e=>/引きず/.test(e.t)).map(e=>e.t),G.phase]"));await g.screenshot(path=O+'/hk3.png')
      else:
        print('倒れた駒が出ているか',await g.evaluate("[document.querySelectorAll('.unit.fallen').length,(G.st.sn.fd={6:[9,G.st.units[6].i]},render(),document.querySelectorAll('.unit.fallen').length)]"))
        print('クロードへの盤',await g.evaluate("(()=>{const f=G.st.sn.fd;delete G.st.sn.fd;const a=VS.mask(G.st,'mima','mima').units[6].i;G.st.sn.fd=f;return [a,VS.mask(G.st,'mima','mima').units[6].i,VS.mask(G.st,'tosa','tosa').sn.fd===undefined]})()"))
      print(er);await g.close()
    await b.close()
asyncio.run(m())
