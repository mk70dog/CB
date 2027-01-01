# v912：1手目から斬り合いになる巡で、画面が止まらないか（どの場面・両方の側）。python3 tools/ichite_test.py　（相手は「ふつう」＝考える時間を待たない。身をかわす勝は的にしない）
import asyncio,os
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();ng=0;g=await b.new_page();await g.goto('file://'+os.path.abspath('index.html'));await g.wait_for_timeout(900);K=await g.evaluate("(KS=>E.TEAMK.filter(k=>k!=='duel'&&(!KS||KS.split(',').includes(k))))('%s')"%os.environ.get('KINDS',''));await g.close()
    for k in K:
     for sd in ('tosa','mima'):
      g=await b.new_page(viewport={'width':985,'height':619});er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
      await g.goto('file://'+os.path.abspath('index.html'));await g.wait_for_timeout(500);await g.evaluate(f"document.querySelector('#title').style.display='none';SCLV=0;scAI('ai');scStart('{sd}','{k}');0");await g.wait_for_timeout(250);await g.evaluate("G.phase==='setup'&&deployDone();0");await g.wait_for_timeout(200)
      # 自分の1人を敵の正面1マス先に置いて、1手目に突く
      ok=await g.evaluate("""(()=>{typeof arGone==='function'&&arGone();const st=G.st;if(st.kk){st.kk.al=1;for(const u of st.units){u.saya=false;if(!u.yt)u.armed=true}}if(st.sn)st.sn.al=2;const live=u=>!u.out&&!u.wt&&!u.hid&&!u.npc&&!u.yt&&!u.bound&&!u.kago;for(const u of st.units)if(live(u)){u.delay=0;u.sleep=false;if(!u.fist&&!u.merchant&&!u.kyaku)u.armed=true}
        const me=st.units.filter(u=>u.side===G.me&&live(u)&&u.armed&&!u.fist&&!u.stay&&!u.kt)[0]||st.units.find(u=>u.side===G.me&&live(u)),fo=st.units.filter(u=>u.side!==G.me&&live(u)&&!u.kt&&!(u.kyaku&&!u.spy))[0];if(!me||!fo)return 'なし';if(fo.kyaku){fo.rev=true;fo.armed=true}E.useOpen(st);let put=0;
        for(let d=0;d<6&&!put;d++){const t=E.stepTo(fo.fl,fo.i,d);if(!t||t[0]!==fo.fl||!E.cutOK(fo.fl,fo.i,t[1])||st.units.some(w=>w!==me&&!w.out&&w.fl===t[0]&&w.i===t[1]))continue;me.fl=t[0];me.i=t[1];me.dir=E.angVert(t[1],fo.i);put=1}if(!put)return '置けない';me.stance='中段';E.markGone(st);st.units.forEach(u=>{if(u.side===G.me)G.plans[u.id]=[]});const a=me.bou?{c:'bou',aim:fo.id}:{c:'thrust',aim:fo.id};if(!E.canAdd(st,me,[],a))return '突けない';G.plans[me.id]=[a];G.sel=me.id;render();commit();return 1})()""")
      ask=False
      for _ in range(60):
        await g.wait_for_timeout(100);s=await g.evaluate("[!!G.asking,G.playFrame?G.playFrame.seg:null]")
        if s[0]: ask=True;await g.wait_for_timeout(150);break
      if er or (ok==1 and not ask): ng+=1
      print(k,sd,ok,'札を選ぶ画面' if ask else '出ない',er[:1]);await g.close()
    print('だめ',ng);await b.close()
asyncio.run(m())
