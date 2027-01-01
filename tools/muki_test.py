# v933：向きのふち（.muki）がどの駒にも1つあり、角の印が向きのふちの角・ほかの印と重ならないか（6つの向き×印の組）。python3 tools/muki_test.py
import asyncio,os
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();ng=0
    for side,kind in [('tosa','aratame'),('mima','aratame'),('tosa','keigo'),('tosa','karakuri'),('mima','karakuri'),('tosa','dochu'),('mima','dochu'),('tosa','serizawa'),('tosa','shinobi')]:
      g=await b.new_page(viewport={'width':985,'height':619});er=[];g.on('pageerror',lambda e:er.append(str(e)));await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
      await g.goto('file://'+os.path.abspath('index.html'));await g.wait_for_timeout(700);await g.evaluate(f"scAI('ai');scStart('{side}','{kind}');0");await g.wait_for_timeout(300);await g.evaluate("G.phase==='setup'&&deployDone();0");await g.wait_for_timeout(300)
      r=await g.evaluate("[...document.querySelectorAll('#board .unit:not(.fallen)')].filter(x=>x.querySelectorAll('.muki').length!==1&&!/>帰</.test(x.innerHTML)).length");n=await g.evaluate("document.querySelectorAll('#board .muki').length")
      if r or not n or er: ng+=1
      print(side,kind,'駒',n,'ふちなし',r,er[:2]);last=g
    bad=await last.evaluate("""(()=>{const C=[[-12.2,10.2],[12.2,10.2],[12.2,-10.2],[-12.2,-10.2],[-15.5,12.5]],no={30:[1,1],150:[-1,1],210:[-1,-1],330:[1,-1]};let b=0;for(let d=0;d<6;d++)for(let m=1;m<32;m++){const L=C.filter((_,k)=>m>>k&1);if(L.length>(no[d*60+30]?3:4))continue;const t=markSlots(L.map(c=>`translate(${c[0]} ${c[1]})`).join('|'),d*60+30).split('|').map(x=>x.match(/-?[\\d.]+/g).map(Math.sign)+'');if(new Set(t).size<t.length||no[d*60+30]&&t.includes(no[d*60+30]+''))b++}return b})()""");print('重なり',bad);print('だめ',ng+(1 if bad else 0));await b.close()
asyncio.run(m())
