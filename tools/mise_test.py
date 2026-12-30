# v888：シナリオ・チャンバラの窓は、相手も側も未選択で開き、「始める」で始まる。python3 tools/mise_test.py 出す先
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1];os.makedirs(O,exist_ok=True)
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();css=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else ''
    for nm,w,h in (('land',1180,820),('port',820,1180)):
      g=await b.new_page(viewport={'width':w,'height':h});er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('dialog',lambda d:asyncio.ensure_future(d.dismiss()))
      await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=css,content_type='text/css'))
      await g.goto('file://'+os.path.abspath('index.html'));await g.wait_for_timeout(1200)
      S=lambda k:g.evaluate("k=>{const p=document.querySelector('#pk-'+k),c=p.querySelector('.scgo'),r=c.getBoundingClientRect(),q=p.querySelector('.scard').getBoundingClientRect();return [p.querySelectorAll('.dai .on').length,p.querySelectorAll('.sides .on').length,c.textContent,c.disabled,r.bottom<=q.bottom+1&&r.height>0]}",k)
      await g.click('#tmenu .it')
      for k in ('futatsu','duel'):
        await g.evaluate("k=>{document.querySelector('#pk-list').style.display='flex';[...document.querySelectorAll('.sclist button')].find(b=>b.getAttribute('onclick').includes('pk-'+k)).click()}",k);await g.wait_for_timeout(500);print(nm,k,'開いた',await S(k));await g.screenshot(path=f'{O}/{nm}_{k}0.png')
        await g.click(f'#pk-{k} .sides button >> nth=1');print('  側',await S(k));await g.click(f'#pk-{k} .dai button >> nth=2');print('  相手',await S(k));await g.wait_for_timeout(200);await g.screenshot(path=f'{O}/{nm}_{k}1.png')
        await g.click(f'#pk-{k} .xx');await g.evaluate("k=>[...document.querySelectorAll('.sclist button')].find(b=>b.getAttribute('onclick').includes('pk-'+k)).click()",k);print('  開き直し',await S(k))
        if k=='duel':
          await g.click(f'#pk-{k} .dai button >> nth=0');await g.click(f'#pk-{k} .sides button >> nth=1');await g.click(f'#pk-{k} .scgo');await g.wait_for_timeout(700);print('  始めた',await g.evaluate("[G.st.kind,G.me,!!G.vs]"))
        else: await g.click(f'#pk-{k} .xx')
      print(er);await g.close()
    await b.close()
asyncio.run(m())
