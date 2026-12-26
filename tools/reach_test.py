# 色の付いたマスを全部押して、届くか数える（v735）。python3 tools/reach_test.py yagi omiya …（届かない 0 が正しい）
import asyncio,sys
from playwright.async_api import async_playwright
JS="""(kind)=>{const st=G.st,res=[];const mine=st.units.filter(u=>u.side===G.me&&!u.out);let tot=0;const bad=[];
 for(const u of mine){const save=u.delay;u.delay=0;G.sel=u.id;G.pick=true;G.plans[u.id]=[];
  for(const dir of [0,1,2,3,4,5]){u.dir=dir;G.plans[u.id]=[];RCH.k='';const R=[...reachCells(u)];
   for(const k of R){const fl=Math.floor(k/E.N),i=k%E.N;if(fl===u.fl&&i===u.i)continue;tot++;G.plans[u.id]=[];G.plans[u.id]=[];const _r=render;render=()=>{};G.floor=fl;moveTo(fl,i);render=_r;const e=E.applyPlan(st,u,G.plans[u.id]);let why=(e.fl===fl&&e.i===i)?'':'届かない '+G.plans[u.id].map(a=>a.c+(a.s||'')).join(',');if(why)bad.push(u.short+' 向き'+dir+' '+E.idOf(u.i)+'→'+E.idOf(i)+'('+fl+') '+why)}}
  u.delay=save;G.plans[u.id]=[]}
 return [tot,bad.length,bad.slice(0,8)]}"""
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();e=[]
    for k in sys.argv[1:]:
      for sd in ('tosa','mima'):
        g=await b.new_page(viewport={'width':1180,'height':820});g.on('pageerror',lambda x:e.append(str(x)))
        await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
        await g.goto('file://'+__import__("os").path.abspath("index.html")+'');await g.wait_for_timeout(300);await g.evaluate(f"scStart('{sd}','{k}')");await g.wait_for_timeout(700);await g.evaluate("G.phase==='setup'&&deployDone()");await g.wait_for_timeout(300)
        r=await g.evaluate(JS,k);print(k,sd,r[0],'届かない',r[1]);[print('   ',x) for x in r[2]];await g.close()
    print(e);await b.close()
asyncio.run(m())
