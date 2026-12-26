# v740：チャンバラの剣客の一覧が、どの画面の大きさでも見えて押せるか（1人・2台の対戦・協力の3つの窓）　python3 tools/duel_ui_test.py
import asyncio, os
from playwright.async_api import async_playwright
J = """sel=>{const p=document.querySelector(sel+' .pool');if(!p)return 'なし';const r=p.getBoundingClientRect(),f=p.querySelectorAll('.f');let n=0;for(const e of f){const q=e.querySelector('img').getBoundingClientRect(),x=q.left+q.width/2,y=q.top+q.height/2,h=document.elementFromPoint(x,y);if(h&&e.contains(h))n++;}return [Math.round(r.height),n,f.length,document.querySelectorAll(sel+' .dmaps button').length]}"""
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(); bad=0
    for nm,w,h in (('横1180',1180,820),('Safari横944',944,630),('Safari縦630',630,944),('縦820',820,1180),('mini横1024',1024,660)):
      g=await b.new_page(viewport={'width':w,'height':h}); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
      await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
      await g.goto('file://'+os.path.abspath('index.html')); await g.wait_for_timeout(1300)
      out=[]
      for k,js in (('1人',"document.querySelector(\"[onclick*='pk-duel']\").click();0"),('対戦',"$('#pk-duel').style.display='none';openNet();netMode('vs');vsKind('duel');document.querySelector('#net-duel').scrollIntoView();0"),('協力',"netMode('coop');COOP.kind='duel';coopDraw();0")):
        await g.evaluate(js); await g.wait_for_timeout(700); await g.screenshot(path=f'/tmp/du_{w}_{k}.png')
        r=await g.evaluate(J,{'1人':'#pk-duel','対戦':'#net-duel','協力':'#coop-duel'}[k]); out.append((k,r)); bad+=(k=='1人' and (r=='なし' or r[1]<8))
      print(nm,out,er)
    print('だめ' if bad else 'よし'); await b.close()
asyncio.run(m())
