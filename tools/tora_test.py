# v741：目録の6ページを写して、横にはみ出さないか・見出しが全部開くかを見る　python3 tools/tora_test.py
import asyncio, os
from playwright.async_api import async_playwright
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(); er=[]
    for w,h in ((944,630),(820,1180),(630,944)):
      g=await b.new_page(viewport={'width':w,'height':h}); g.on('pageerror',lambda e:er.append(str(e)))
      await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
      await g.goto('file://'+os.path.abspath('index.html')); await g.wait_for_timeout(1300)
      for t in ['judge','mods','tech','move','wound','rcard']:
        await g.evaluate(f"showTora('{t}');0"); await g.wait_for_timeout(350); await g.screenshot(path=f'/tmp/to_{w}_{t}.png')
        r=await g.evaluate("""()=>{const B=document.querySelector('#book .torab'),o=[B.scrollHeight,B.clientHeight,document.querySelector('.tdt').offsetTop-B.offsetTop];const d=[...B.querySelectorAll('.tdt')];d.forEach(x=>x.open=true);const over=[...B.querySelectorAll('*')].filter(e=>e.getBoundingClientRect().right>B.getBoundingClientRect().right+1).length;const br=[...B.querySelectorAll('img')].filter(i=>i.complete&&!i.naturalWidth).length;return [...o,'見出し'+d.length,'はみ出し'+over,'絵なし'+br,B.innerText.includes('undefined')||B.innerText.includes('@@')]}""")
        await g.wait_for_timeout(150); await g.evaluate("TORA_OPEN.clear();0"); print(w,t,r)
    print(er); await b.close()
asyncio.run(m())
