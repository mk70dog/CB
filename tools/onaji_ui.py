# v962：決定したときの盤の位置・大きさ・階で、次の巡が始まるか。python3 tools/onaji_ui.py 場面:側,… 巡 [出す先]
import asyncio,os,sys
from playwright.async_api import async_playwright
Z=(sys.argv[1] if len(sys.argv)>1 else 'honma:tosa,honma:mima,rikishi:tosa,omiya:tosa').split(',');T=int(sys.argv[2]) if len(sys.argv)>2 else 6;O=sys.argv[3] if len(sys.argv)>3 else ''
V="(()=>{const b=$('#boardwrap'),u=G.st.units[G.sel],u9=0;return {z:G.zoom,x:b.scrollLeft,y:b.scrollTop,fl:G.floor,t:G.st.turn,sel:G.sel,ufl:u.fl,on:!u.out&&u.i>=0&&unitOn(u),c:E.idOf(u.i),p:JSON.stringify((G.plans[u.id]||[]).map(a=>a.c)),out:!!u.out,over:!!G.st.over}})()"
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();ng=0
    for z in Z:
      for W,H in ((1180,820),(820,1180)):
        k,sd=z.split(':');g=await b.new_page(viewport={'width':W,'height':H});er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
        await g.goto('file://'+os.path.abspath('index.html'));await g.wait_for_timeout(400);await g.evaluate(f"document.querySelector('#title').style.display='none';SCLV=0;scAI('ai');scStart('{sd}','{k}');SPDI=0;0");await g.wait_for_timeout(200);await g.evaluate("G.phase==='setup'&&deployDone();arGone();0")
        n=same=near=kai=mv=0
        for t in range(T):
          if await g.evaluate("!!G.st.over"): break
          await g.evaluate("(()=>{autoAll();G.zoom=Math.max(zMin(),[1.5,2.1,1.2][%d]);render();const b=$('#boardwrap'),u=G.st.units[G.sel];scrollToUnit();b.scrollLeft+=%d;b.scrollTop+=%d})()"%(t%3,[0,90,-70][t%3],[60,-80,0][t%3]));a=await g.evaluate(V)
          if O and t==T-1: await g.screenshot(path=f'{O}/{k}_{sd}_{W}_a.png')
          await g.locator('#panel button.go').click(timeout=4000);M=0
          for _ in range(1500):
            await g.wait_for_timeout(40);c=await g.evaluate("[G.phase,$('#boardwrap').scrollLeft,$('#boardwrap').scrollTop,G.st.turn,!!G.st.over]")
            if c[0]=='play': M=max(M,abs(c[1]-a['x'])+abs(c[2]-a['y'])); await g.evaluate("arGone();if(G.fudaPend&&G.asking)fudaMyTurn()?(fudaSel(0),fudaPut()):0;else if(G.judge&&G.judge.length)%s;0"%('skipPlay()' if _>60 else '0'))
            if c[4] or (c[0]=='plan' and c[3]>a['t']): break
          await g.wait_for_timeout(350);d=await g.evaluate(V);mv+=M>3
          if d['over']: break
          n+=1;ok=abs(a['x']-d['x'])<2 and abs(a['y']-d['y'])<2 and abs(a['z']-d['z'])<.001 and a['fl']==d['fl']
          if ok: same+=1
          elif a['ufl']!=d['ufl'] or a['sel']!=d['sel']: kai+=1
          elif abs(a['z']-d['z'])<.001 and a['on'] and d['on']: near+=1
          else: ng+=1;print('だめ',k,sd,W,a,d)
          if O and t==T-1: await g.screenshot(path=f'{O}/{k}_{sd}_{W}_b.png')
        print(k,sd,W,f'巡{n} 同じ{same} 駒が外へ出たので少し動いた{near} 階か駒が変わった{kai}／再生中に動いた巡{mv}',er[:2]);ng+=bool(er);await g.close()
    print('だめ',ng);await b.close()
asyncio.run(m())
