# v929：駒のあるマスの戸の開け閉めの印（ふちの線と「開」「閉」の札）。python3 tools/komato_ui.py 出す先
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1];os.makedirs(O,exist_ok=True)
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();css=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else '';ng=0
    def ok(n,x):
      nonlocal ng;print('よし' if x else 'だめ',n);ng+=not x
    g=await b.new_page(viewport={'width':985,'height':619},device_scale_factor=2);er=[];g.on('pageerror',lambda e:er.append(str(e)))
    await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=css,content_type='text/css'))
    async def go(kind,side):
      await g.goto('file://'+os.path.abspath('index.html'));await g.wait_for_timeout(600)
      await g.evaluate(f"document.querySelector('#title').style.display='none';scAI('ai');scStart('{side}','{kind}');0");await g.wait_for_timeout(400)
      await g.evaluate("G.phase==='setup'&&deployDone();arGone();0");await g.wait_for_timeout(400)
    await go('keigo','mima')
    await g.evaluate("""(()=>{const L=E.L2I,P={黒岩:['AE11',4],森:['AC12',4],赤松:['AE8',1],宇野:['AI10',5],堀:['AH8',0],勝:['AD11',3]};for(const u of G.st.units){if(P[u.short]){u.i=L(P[u.short][0]);u.dir=P[u.short][1];u.out=u.esc=false;delete u.wt}}
      const op=(h,v)=>{const i=L(h);for(const e of edgeList(20).filter(e=>DOOR_COL[e.t]&&(e.i===i||e.j===i))){const k=dkey(20,e.i,e.j);(G.st.open=G.st.open||[]).push(k);if(G.st.kd)(G.st.kd.mima=G.st.kd.mima||{})[k]=v}};op('AC12',1);op('AH8',1);
      const k=G.st.units.find(u=>u.short==='黒岩');G.sel=k.id;G.pick=false;G.floor=20;G.zoom=1.5;G.scrollTo=true;render();arGone();closeMini()})()""");await g.wait_for_timeout(500)
    T=lambda:g.evaluate("[...document.querySelectorAll('#board .totag text')].map(t=>t.textContent).sort().join('')")
    t=await T();ok('開と閉の札 '+t,t.count('開')>=2 and t.count('閉')>=3);await g.screenshot(path=f'{O}/keigo.png')
    ok('札がほかの駒の字にかからない',await g.evaluate("(()=>{const U=toUnits(20);return [...document.querySelectorAll('#board .totag')].every(e=>{const [x,y]=e.getAttribute('transform').match(/[-\\d.]+/g).map(Number);return U.every(u=>Math.hypot(E.cx(u.i)-x,E.cy(u.i)-y)>17)})})()"))
    await g.evaluate("(()=>{const k=Object.keys(G.st.kd.mima)[0];delete G.st.kd.mima[k];render()})()");ok('知らない開け閉めは「閉」',(await T()).count('閉')>t.count('閉') or (await T())!=t)
    await g.evaluate("for(const k in G.st.kd.mima)G.st.kd.mima[k]=2;render()");ok('聞こえただけは「音」','音' in await T())
    ok('再生の間は出ない',await g.evaluate("(()=>{const p=G.phase;G.phase='play';const r=toMarks(20).tag;G.phase=p;return r===''})()"))
    for kind,side in (('serizawa','tosa'),('yagi','mima'),('ikedaya','mima'),('sannin','tosa'),('shinobi','tosa'),('teradaya','mima')):
      await go(kind,side);await g.evaluate("G.zoom=1.2;G.scrollTo=true;render();closeMini();arGone()");await g.wait_for_timeout(200);print(kind,await T());await g.screenshot(path=f'{O}/{kind}.png')
    print(er[:3]);ng+=len(er);print('だめ',ng);await b.close()
asyncio.run(m())
