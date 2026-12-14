# 近江屋の人物カードの駒を、桜田門外と同じ丸い駒にする。リポジトリ直下で python3 src/chars/shot_omiya_counters.py
import asyncio, os, json
from playwright.async_api import async_playwright
U = [('龍馬','tosa',5,4,8,0,0),('中岡','tosa',4,4,8,0,0),('藤吉','tosa',2,3,7,0,1),('佐々木','mima',6,5,9,1,0),('今井','mima',6,4,8,0,0),('桂','mima',6,4,8,0,0),('渡辺','mima',5,4,8,0,0),
     ('高橋','mima',4,4,7,0,0),('土肥','mima',3,3,7,0,0),('桜井','mima',3,3,7,0,0),('井口','omi',1,1,6,0,1),('峰吉','omi',1,1,6,0,1)]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1400,'height':500},device_scale_factor=2)
    await pg.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body="@font-face{font-family:'Reggae One';src:url(file:///tmp/smp60/font/ReggaeOne.ttf)}",content_type='text/css'))
    await pg.goto('file://'+os.path.abspath('index.html')); await pg.wait_for_timeout(400)
    await pg.evaluate("newGame('mima',1,'omiya')"); await pg.wait_for_timeout(300)
    html=await pg.evaluate("""(U=>{COLOR.omi='#7a5232'; const i=E.COLS*10+5, x=E.cx(i), y=E.cy(i);
      return U.map(([short,side,atk,def,mor,lead,fist],k)=>{const u={id:k,short,side,atk,def,mor,lead,fist:!!fist,mods:{atk:0,def:0},stance:'中段'};
        const v={i, dir:1, armed:true, stance:'中段', ki:0, out:false, broken:false, wounds:0};
        return `<svg class="c" xmlns="http://www.w3.org/2000/svg" width="200" height="200" viewBox="${x-22} ${y-22} 44 44">${counterSVG(u,v)}</svg>`}).join('')})("""+json.dumps(U)+")")
    await pg.set_content(f"<html><head><link rel='stylesheet' href='https://fonts.googleapis.com/x'></head><body style='margin:0;background:transparent'>{html}</body></html>")
    await pg.wait_for_timeout(500)
    for k,e in enumerate(await pg.query_selector_all('svg.c')): await e.screenshot(path=f'src/chars/omiya_cnt/cnt_om{k:02d}.png',omit_background=True)
    await b.close()
os.makedirs('src/chars/omiya_cnt',exist_ok=True); asyncio.run(main())
# カードの右下の四角い駒を消して、丸い駒を置く
from PIL import Image, ImageDraw
import ast
src=open('src/chars/build.py').read(); a=src.index('[',src.index('P = [' if 'P = [' in src else 'P=[')); dep=0
for j in range(a,len(src)):
  dep+=src[j]=='['; dep-=src[j]==']'
  if dep==0: OM=ast.literal_eval(src[a:j+1]); break
for k in range(12):
  im=Image.open(f'pc/om{k:02d}.jpg').convert('RGB'); d=ImageDraw.Draw(im); W=630; yw=512+76+(4 if OM[k][12] else 3)*40+8
  d.rectangle((470,yw-72,596,yw+30),fill=(239,226,194))
  cn=Image.open(f'src/chars/omiya_cnt/cnt_om{k:02d}.png').convert('RGBA').resize((97,97),Image.LANCZOS); im.paste(cn,(W-90-48,yw+10-48),cn)
  im.save(f'pc/om{k:02d}.jpg',quality=88)
print('ok')
