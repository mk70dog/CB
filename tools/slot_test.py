# 手の欄が、1巡の手数（4手・5手）より多く並ばないか（襖・雪・階段の遅れが、次の巡へはみ出すとき）：python3 tools/slot_test.py
import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':1180,'height':820})
    await pg.route('https://**',lambda r:r.fulfill(body='',content_type='text/css'))
    await pg.goto('file://'+__import__('os').path.abspath('index.html'));await pg.wait_for_timeout(300)
    await pg.click('#tmenu .it');await pg.click('#pk-list >> text=近江屋事件');await pg.click('#pk-omiya .dai button >> nth=0');await pg.click('#pk-omiya .sides button >> nth=0');await pg.click('#pk-omiya .scgo');await pg.wait_for_timeout(400);await pg.evaluate("G.phase==='setup'&&deployDone()");await pg.wait_for_timeout(300)
    print(await pg.evaluate("""()=>{const o=[];for(const T of [4,5]){G.st.temax=T;E.setTemax(T);let n=0,mx=0,over=0;
      for(const u of G.st.units.filter(u=>u.side===G.me))for(let i=0;i<E.N;i++){if(!E.HXI[1][i].walk||!E.inFl(1,i))continue;for(let d=0;d<6;d++){u.fl=1;u.i=i;u.dir=d;u.delay=0;u.opened=false;
        for(const base of [['fwd','fwd','fwd','fwd','fwd'],['fwd','fwd','run','run'],['fwd','run','run'],['tl','fwd','run','run']]){const pl=[];for(const c of base)for(const s of ['l','r'])if(E.canAdd(G.st,u,pl,{c,s})){pl.push({c,s});break}
        const lag=E.applyPlan(G.st,u,pl).lag||0;if(!lag)continue;if(E.planTime(pl)+lag>T)over++;G.sel=u.id;G.plans[u.id]=pl;if((n++%25))continue;render();mx=Math.max(mx,document.querySelectorAll('#panel .slot').length)}}}
      o.push(T+'手：遅れのある計画 '+n+'・次の巡へはみ出す '+over+'・欄の最大 '+mx)}return o}"""))
    await b.close()
asyncio.run(main())
