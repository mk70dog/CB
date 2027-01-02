# v971：「殺陣札完了」の上に、浮いた札などがかぶらないか（札の種類×スクロール×カーソルの場所）。python3 tools/kasanari_test.py
import asyncio,os
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();g=await b.new_page(viewport={'width':980,'height':616},device_scale_factor=2);await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
    await g.goto('file://'+os.path.abspath('index.html'));await g.wait_for_timeout(500);await g.evaluate("document.querySelector('#title').style.display='none';SCLV=0;scAI('ai');scStart('tosa','honma');0");await g.wait_for_timeout(400);await g.evaluate("G.phase==='setup'&&deployDone();0");await g.wait_for_timeout(300)
    Q="""()=>{const b=document.querySelector('#panel button.go'),r=b.getBoundingClientRect(),o={};for(let i=1;i<40;i++)for(let j=0;j<12;j++){const e=document.elementFromPoint(r.left+r.width*i/40,r.top+r.height*(j+.5)/12);if(!(e&&e.closest('#panel button.go'))){const k=e?e.tagName+'#'+e.id+'.'+(e.getAttribute('class')||'')+'<'+(e.parentElement.getAttribute('class')||e.parentElement.id):'0';o[k]=(o[k]||0)+1}}return [Math.round(r.top),Math.round(r.bottom),document.querySelector('#panel').scrollTop,document.querySelector('#panel').scrollHeight,JSON.stringify(o)]}"""
    bad=n=0
    await g.evaluate("G.plans[0]=[];G.sel=0;G.pick=true;G.ctab='攻め';render()");await g.wait_for_timeout(200)
    R=await g.evaluate("(()=>{const r=document.querySelector('#panel button.go').getBoundingClientRect();return [r.left,r.top,r.width,r.height]})()")
    for t in ('構え','攻め','受け','移動','向き'):
      for s in (0,40,80,140,400):
        for dy in (-90,-60,-40,-20,-8,2):
          for fx in (.2,.5,.8):
            await g.mouse.move(100,100);await g.evaluate(f"G.ctab='{t}';G.plans[0]=[{{c:'fwd',s:'l'}}];render();[document.querySelector('#panel'),...document.querySelectorAll('#panel *')].forEach(e=>{{if(e.scrollHeight>e.clientHeight+4)e.scrollTop={s}}})")
            await g.mouse.move(R[0]+R[2]*fx,R[1]+dy,steps=2);await g.wait_for_timeout(450 if dy==-20 else 60)
            q=await g.evaluate(Q)
            n+=1
            if q[4]!='{}': bad+=1;print('だめ',t,s,dy,fx,q[4])
    print('見た数',n,'だめ',bad);await b.close()
asyncio.run(main())
