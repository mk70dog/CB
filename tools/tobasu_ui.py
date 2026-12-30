# v874：残り回数の丸・突き飛ばす・なぎ払いの画面　python3 tools/tobasu_ui.py 出す先
import asyncio, os, sys
from playwright.async_api import async_playwright
O=sys.argv[1] if len(sys.argv)>1 else '/tmp/tbui'; os.makedirs(O,exist_ok=True)
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(); bad=0
    async def op(kind,side='tosa'):
      g=await b.new_page(viewport={'width':980,'height':616},device_scale_factor=1.4); g.er=[]; g.on('pageerror',lambda e:g.er.append(str(e)[:300])); css=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else ''
      await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=css,content_type='text/css')); await g.goto('file://'+os.path.abspath('index.html')); await g.wait_for_timeout(700); await g.evaluate(f"scAI('ai');scStart('{side}','{kind}');0"); await g.wait_for_timeout(500); await g.evaluate("deployDone();0"); await g.wait_for_timeout(400); return g
    async def fight(g,name,n=60):
      seen=0
      for k in range(30):
        if await g.evaluate("G.phase")!='plan': break
        await g.wait_for_timeout(120)
      for k in range(n):
        ph=await g.evaluate("G.phase"); 
        if ph=='plan': break
        if await g.evaluate("!!document.getElementById('arfx')") and not seen&1: await g.wait_for_timeout(200); await g.screenshot(path=f'{O}/{name}_fx.png'); seen|=1
        if await g.evaluate("!!(G.asking&&G.fudaPend)"):
          r=await g.evaluate("G.fudaPend.role+(G.fudaK||0)"); print(name,'勝負札を選ぶ',r); await g.wait_for_timeout(300); await g.screenshot(path=f'{O}/{name}_pick{r}.png'); await g.evaluate("G.fSel=0;fudaPut();0")
        elif await g.evaluate("!!(G.judge&&G.judge.length)"): await g.wait_for_timeout(700); await g.evaluate("nextJudge&&nextJudge();0")
        await g.wait_for_timeout(300)
      print(name,await g.evaluate("G.phase+' '+G.st.log.filter(e=>e.turn===G.st.turn-1&&/なぎ払|の胴|突き飛ば/.test(e.t)).map(e=>e.t).join(' / ')"))
    g=await op('dochu')
    await g.evaluate("""(()=>{const st=G.st,u=st.units[1],nb=(i,d)=>E.NB[i*6+d];pickUnit(1);const v=st.units[3];let C=-1;const d=0,ok=x=>x>=0&&E.HXI[7][x].walk&&!st.units.some(w=>w.i===x);for(let i=E.COLS*8;i<E.N;i++)if([i,nb(i,0),nb(nb(i,0),0),nb(nb(nb(i,0),0),0)].every(ok)&&E.HXI[7][i].area==='street'){C=i;break}u.i=C;u.dir=0;v.i=nb(C,0);v.dir=3;u.spUsed={tobasu:1};G.scrollTo=true;render();document.querySelector('.upips').scrollIntoView({block:'center'})})()"""); await g.wait_for_timeout(400); await g.screenshot(path=f'{O}/a1.png')
    await g.evaluate("addCard({c:'tobasu'});document.querySelector('.upips').scrollIntoView({block:'center'});0"); await g.wait_for_timeout(500); await g.screenshot(path=f'{O}/a2.png'); await g.evaluate("E.aiSmart=()=>[{c:'wait'}];commit()"); await fight(g,'tobasu'); bad+=len(g.er); print(g.er); await g.close()
    for side in ('tosa','mima'):
      g=await op('rikishi',side)
      await g.evaluate("""(()=>{const st=G.st,U=st.units,u=U[0],nb=(i,d)=>E.NB[i*6+d];let d=0;const free=x=>x>=0&&E.HXI[4][x].walk&&E.inFl(4,x)&&!U.some(w=>w.i===x);let C=u.i;for(let i=0;i<E.N;i++){if(E.HXI[4][i]&&E.HXI[4][i].name==='先斗町通'&&free(i)&&free(nb(i,0))&&free(nb(i,1))){C=i;break}}u.i=C;u.dir=0;[5,6].forEach((k,n)=>{U[k].i=nb(C,n);U[k].dir=E.angVert(U[k].i,C)});pickUnit(G.me==='tosa'?0:5);G.scrollTo=true;render();if(G.me==='tosa')G.plans[0]=[{c:'nagi'}];const me=G.me;E.aiSmart=(st,w)=>w.id===0&&me!=='tosa'?[{c:'nagi'}]:[{c:'wait'}];render()})()"""); await g.wait_for_timeout(400); await g.screenshot(path=f'{O}/nagi_{side}.png'); await g.evaluate("commit()"); await fight(g,'nagi_'+side); bad+=len(g.er); print(g.er); await g.close()
    await b.close(); print('だめ',bad)
asyncio.run(m())
