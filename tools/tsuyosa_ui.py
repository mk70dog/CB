# v909：強さ（ふつう／手ごわい）がどの場面でも選べて動くか・選んでいる駒をもう一度押すと窓が開くか。python3 tools/tsuyosa_ui.py 出す先
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1];os.makedirs(O,exist_ok=True)
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();ng=0
    def ok(n,x):
      nonlocal ng
      if not x: print('だめ',n);ng+=1
    g=await b.new_page(viewport={'width':1180,'height':820});K=await (g.goto('file://'+os.path.abspath('index.html')));await g.wait_for_timeout(900);K=await g.evaluate("netKinds().map(x=>x[0])");await g.close();print(len(K),K)
    for n,k in enumerate(K):
      w,h=((1180,820),(820,1180))[n%2];g=await b.new_page(viewport={'width':w,'height':h});er=[];g.on('pageerror',lambda e:er.append(str(e)));await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
      await g.goto('file://'+os.path.abspath('index.html'));await g.wait_for_timeout(700)
      if k=='duel': await g.evaluate("DUELC.tosa=Object.keys(E.ROSTER).slice(0,2);DUELC.mima=Object.keys(E.ROSTER).slice(2,4);duelDraw();0")
      await g.evaluate(f"document.querySelector('#pk-{k}').style.display='flex';document.querySelector('#title').style.display='';0")
      await g.click(f"#pk-{k} .duelai button >> nth=0");await g.click(f"#pk-{k} .duelai button:has-text('手ごわい')");await g.click(f'#pk-{k} .sides button >> nth={n//2%2}');await g.wait_for_timeout(150)
      ok(k+' 印',await g.evaluate(f"/手ごわい/.test((document.querySelectorAll('#pk-{k} .duelai .on')[1]||{{}}).textContent)"));vis=await g.evaluate(f"(()=>{{const r=document.querySelector('#pk-{k} .scgo').getBoundingClientRect();return r.bottom<=innerHeight&&r.width>0}})()");ok(k+' 始めるが見える',vis)
      await g.screenshot(path=f'{O}/{k}.png');await g.click(f'#pk-{k} .scgo');await g.wait_for_timeout(700);await g.evaluate("G.phase==='setup'&&deployDone();0");await g.wait_for_timeout(300);await g.evaluate("typeof arGone==='function'&&arGone();0")
      ok(k+' aiLv',await g.evaluate("G.st.aiLv===1"))
      # 選んでいる駒をもう一度押す
      u=await g.evaluate("(()=>{const u=G.st.units.find(u=>myU(u)&&!u.out&&!u.kago&&!u.stay&&!u.npc&&!u.hid);G.sel=u.id;G.pick=true;G.floor=u.fl;G.plans[u.id]=[];G.scrollTo=true;render();const r=document.querySelector(`#boardwrap .unit[data-id='${u.id}']`).getBoundingClientRect();return [u.id,r.x+r.width/2,r.y+r.height/2]})()")
      await g.wait_for_timeout(150);await g.mouse.click(u[1],u[2]);await g.wait_for_timeout(150);ok(k+' もう一度で窓',await g.evaluate(f"!!document.querySelector('#umenu.own')&&G.plans[{u[0]}].length===0"))
      if n<2: await g.screenshot(path=f'{O}/mado_{k}.png')
      await g.evaluate("closeUnitMenu();0")
      z=await g.evaluate("(()=>{const u=G.st.units[G.sel],T=[[],[{c:'tr'}],[{c:'tr'},{c:'tr'}],[{c:'about'}],[{c:'tl'}]];for(const q of T)for(const s of ['l','r']){const p=q.concat([{c:'fwd',s}]);if(!p.every((a,j)=>E.canAdd(G.st,u,p.slice(0,j),a)))continue;const e=E.applyPlan(G.st,u,p);if(e.i!==u.i&&e.fl===u.fl&&!G.st.units.some(w=>w.i===e.i&&w.fl===e.fl)){G.plans[u.id]=p;render();const c=new DOMPoint(E.cx(e.i),E.cy(e.i)).matrixTransform(document.querySelector('#board').getScreenCTM());return [c.x,c.y,p.length]}}return null})()")
      if z: await g.mouse.click(z[0],z[1]);await g.wait_for_timeout(150);ok(k+' 行き先をもう一度',await g.evaluate(f"!!document.querySelector('#umenu.own')&&G.plans[G.sel].length==={z[2]}"));await g.evaluate("closeUnitMenu();0")
      # 1巡進める（自分は待つ）
      await g.evaluate("for(const u of G.st.units)if(myU(u))G.plans[u.id]=[{c:'wait'}];commit();0");await g.wait_for_timeout(50);th=await g.evaluate("!!document.getElementById('aithink')")
      for _ in range(80):
        await g.wait_for_timeout(100)
        if not await g.evaluate("!!document.getElementById('aithink')"):break
      ok(k+' 考える表示が消える',await g.evaluate("!document.getElementById('aithink')&&G.phase!=='x'"));ok(k+' 考える表示',th);ok(k+' エラー '+str(er),not er);print(k,await g.evaluate("JSON.stringify(E.teamInfo()||'いつもの動き')"));await g.close()
    print('だめ',ng);await b.close()
asyncio.run(m())
