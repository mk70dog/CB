# v936：「開」の印が、ひと続きに開いた所に1つだけか（全部の盤・全部の戸を開けた形と、1辺だけ開けた形）。python3 tools/kai_test.py
import asyncio,os
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();g=await b.new_page(viewport={'width':985,'height':619});er=[];g.on('pageerror',lambda e:er.append(str(e)));await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
    await g.goto('file://'+os.path.abspath('index.html'));await g.wait_for_timeout(1000)
    r=await g.evaluate("""()=>{const out=[];for(let fl=0;fl<E.F.length;fl++){if(!MAPDATA['f'+(fl+1)])continue;let L;try{L=doorList(fl)}catch(e){out.push([fl,'x'+e]);continue}const KD={};for(const d of L)for(const e of d.es)KD[dkey(fl,e.i,e.j)]=1;
      const all=edgeList(fl).filter(e=>DOOR_COL[e.t]),un=all.filter(e=>!KD[dkey(fl,e.i,e.j)]).length;let bad=0;for(const d of L){const c=openRuns(d,fl,KD);if(c.length!==1){const z=d.es.map(e=>e.c).sort((a,b)=>a-b);if(!z.some((v,k)=>k&&v-z[k-1]>30))bad++;else out.push([fl,'間に通れない所のある戸（2つ出てよい）',E.idOf(d.es[0].i),0])}for(const e of d.es){const o=openRuns(d,fl,{[dkey(fl,e.i,e.j)]:1});if(o.length!==1)bad++}}if(L.length)out.push([fl,'戸',L.length,'辺',all.length,'線に乗らない辺',un,'1つでない',bad])}return out}""")
    for x in r: print(*x)
    print('エラー',er,'だめ',sum(x[-1] for x in r if isinstance(x[-1],int))+len(er));await b.close()
asyncio.run(m())
