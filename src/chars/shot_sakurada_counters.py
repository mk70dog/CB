# 桜田門外の人物カードの駒を、いまのゲームの駒の絵で作り直す。リポジトリ直下で python3 src/chars/shot_sakurada_counters.py
import asyncio, os, json
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw
U = [('関','tosa',5,4,8,1,0,0),('森','tosa',6,4,8,0,0,0),('黒沢','tosa',5,4,7,0,0,0),('有村','tosa',6,4,8,0,0,0),('稲田','tosa',5,4,7,0,0,0),('広岡','tosa',5,3,7,0,0,0),
     ('井伊','mima',0,4,9,0,1,0),('河西','mima',6,5,9,1,0,0),('永田','mima',5,5,8,0,0,0),('日下部','mima',5,4,8,0,0,1),('小河原','mima',4,4,8,0,0,1),('加田','mima',4,4,7,0,0,1),('沢村','mima',4,4,7,0,0,1),('越石','mima',4,4,7,0,0,1)]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':500},device_scale_factor=2)
    await pg.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body="@font-face{font-family:'Reggae One';src:url(file:///tmp/smp60/font/ReggaeOne.ttf)}",content_type='text/css'))
    await pg.goto('file://'+os.path.abspath('index.html')); await pg.wait_for_timeout(400)
    await pg.evaluate("newGame('tosa',1,'sakurada')"); await pg.wait_for_timeout(300)
    html=await pg.evaluate("""(U=>{G.st.command=true; const i=E.COLS*10+5, x=E.cx(i), y=E.cy(i);
      return U.map(([short,side,atk,def,mor,lead,kago,fuk],k)=>{const u={id:k,short,side,atk,def,mor,lead,kago:!!kago,mods:{atk:0,def:0},stance:kago||fuk?'なし':'中段'};
        const v={i, dir:1, armed:!(kago||fuk), stance:u.stance, ki:0, out:false, broken:false, wounds:0};
        return `<svg class="c" xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="${x-22} ${y-22} 44 44">${counterSVG(u,v)}</svg>`}).join('')})("""+json.dumps(U)+")")
    await pg.set_content(f"<html><head><link rel='stylesheet' href='https://fonts.googleapis.com/x'></head><body style='margin:0;background:transparent'>{html}</body></html>")
    await pg.wait_for_timeout(500)
    for k,e in enumerate(await pg.query_selector_all('svg.c')): await e.screenshot(path=f'src/chars/sakurada/cnt_sk{k:02d}.png',omit_background=True)
    await b.close()
asyncio.run(main())
for k in range(len(U)):
  im=Image.open(f'pc/sk{k:02d}.jpg').convert('RGB'); d=ImageDraw.Draw(im)
  d.rectangle((492,710,594,814),fill=(239,226,194))
  cn=Image.open(f'src/chars/sakurada/cnt_sk{k:02d}.png').convert('RGBA').resize((97,97),Image.LANCZOS); im.paste(cn,(540-48,762-48),cn)
  im.save(f'pc/sk{k:02d}.jpg',quality=88)
print('ok')
