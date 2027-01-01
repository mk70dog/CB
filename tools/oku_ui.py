# v913：遅れの知らせ・替え玉の効き目・呼びこむの画面。python3 tools/oku_ui.py 出す先
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1];os.makedirs(O,exist_ok=True)
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();ng=0
    def ok(n,x):
      nonlocal ng;print('よし' if x else 'だめ',n);ng+=not x
    for w,h in ((985,619),(820,1180)):
     for side in ('tosa','mima'):
      g=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=1.5);er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
      await g.goto('file://'+os.path.abspath('index.html'));await g.wait_for_timeout(800);await g.evaluate(f"document.querySelector('#title').style.display='none';scAI('ai');scStart('{side}','dochu');0");await g.wait_for_timeout(400)
      if side=='tosa': await g.evaluate("E.dcSet(G.st,{dec:1,by:1});0")
      await g.evaluate("deployDone();0");await g.wait_for_timeout(300)
      await g.evaluate("(()=>{const st=G.st,L=E.L2I;if(!st.units[1].hd||st.dc.by!==1){for(const u of st.units)if(u.tru){Object.assign(u,u.tru);u.hd=0;delete u.tru}st.dc.go=0;E.dcSet(st,{dec:1,by:1});E.dcStart(st)};const P=[['P12',1],['AI2',1],['T22',1],['AW3',4],['AN2',4],['AI20',4],['AQ20',4]];P.forEach(([q,d],k)=>{st.units[k].i=L(q);st.units[k].dir=d;st.units[k].stance=st.units[k].armed?'中段':'なし'});st.dc.on=0;st.dc.see={};st.last={};G.sel=st.units.findIndex(u=>myU(u)&&!u.merchant);if(G.me==='tosa')G.sel=1;G.pick=true;G.zoom=1.1;G.scrollTo=true;render()})()")
      T=lambda:g.evaluate("[...document.querySelectorAll('#board .note text')].map(e=>e.textContent)")
      await g.wait_for_timeout(200)
      if side=='tosa': ok('まだ見られていない','まだ見られていない' in await T());ok('札が出る',await g.evaluate("!!OWN_ETC.includes('yobu')&&E.canAdd(G.st,G.st.units[1],[],{c:'yobu'})"))
      else: ok('相手の側には印なし',not await T())
      await g.evaluate("(()=>{const me=G.me;for(const u of G.st.units)G.plans[u.id]=[{c:'wait'}];G.plans[1]=[{c:'yobu'},{c:'akari'}];const pl={};G.st.units.forEach(u=>pl[u.id]=G.plans[u.id]);E.setView(null);revealThen(pl,()=>fudaStart(pl,()=>null))})()")
      seen=[]
      for _ in range(160):
        await g.wait_for_timeout(100);t=await g.evaluate("(document.querySelector('#arfx .koe b')||{}).textContent||''")
        if t and t not in seen: seen.append(t);await g.wait_for_timeout(500);await g.screenshot(path=f'{O}/{w}_{side}_fx{len(seen)}.png')
        if await g.evaluate("G.phase==='plan'&&!G.revealing"):break
      print(seen);ok('声',any('こっちだ' in x for x in seen));ok('かかった',any('かかった' in x for x in seen)==(side=='tosa'))
      if side=='tosa': ok('おとり中','おとり中' in await T())
      # 背を見せて遅れる
      if side=='tosa':
        await g.evaluate("(()=>{const st=G.st,L=E.L2I;st.units[2].i=L('AF24');st.units[2].dir=1;st.units[5].i=L('AD24');st.units[5].dir=1;st.dc.by=2;st.dc.on=1;G.sel=2;G.scrollTo=true;for(const u of st.units)G.plans[u.id]=[{c:'wait'}];G.plans[2]=[{c:'fwd',s:'l'},{c:'fwd',s:'r'},{c:'about'}];render();const pl={};st.units.forEach(u=>pl[u.id]=G.plans[u.id]);revealThen(pl,()=>fudaStart(pl,()=>null))})()")
        S=set()
        for _ in range(160):
          await g.wait_for_timeout(100)
          for t in await T():
            if t not in S: S.add(t);await g.screenshot(path=f'{O}/{w}_bk{len(S)}.png')
          if not os.path.exists(f'{O}/{w}_lane.png') and await g.evaluate("G.phase==='play'&&!!G.playFrame&&G.playFrame.ev.some(e=>e.kind==='late')"): await g.evaluate("G.panelOpen=true;render()");await g.wait_for_timeout(300);ok('間に合わずの札',await g.evaluate("document.querySelectorAll('[data-lt]').length")==2);await g.screenshot(path=f'{O}/{w}_lane.png')
          if await g.evaluate("G.phase==='plan'&&!G.revealing"):break
        print(S);ok('背を見せた',any('背を見せた' in x for x in S));await g.wait_for_timeout(200);t=await T();ok('次の巡は盤に出さない（v930：下のバー）',not any('間に合わず' in x for x in t));await g.screenshot(path=f'{O}/{w}_plan.png')
        await g.evaluate("G.sel=2;G.plans[2]=[{c:'wait'}];render()");ok('札を置くと消える',not any('間に合わず' in x for x in await T()))
      ok('エラーなし '+str(er),not er);await g.close()
    print('だめ',ng);await b.close()
asyncio.run(m())
