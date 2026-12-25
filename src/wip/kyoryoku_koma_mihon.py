import asyncio,subprocess
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw,ImageFont
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':980,'height':616},device_scale_factor=2)
    await pg.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
    await pg.route('**/app.js*',lambda r:r.fulfill(body=open('/tmp/app_c.js').read(),content_type='text/javascript'))
    await pg.goto('file:///home/claude/cb/index.html');await pg.wait_for_timeout(300);await pg.click('#tmenu .it');await pg.click('#pk-list >> text=近江屋事件');await pg.wait_for_timeout(200)
    await pg.locator('#pk-omiya .sides button').last.click();await pg.wait_for_timeout(500)
    await pg.evaluate("G.phase==='setup'&&deployDone()");await pg.wait_for_timeout(300)
    print(await pg.evaluate("G.me+' '+G.phase+' '+G.st.units.map(u=>u.short+u.fl+E.idOf(u.i)).join()"))
    await pg.evaluate("G.coop={kind:'omiya',h:[3,5],g:[4,6]};G.mine=[3,5];G.st.units[6].i=G.st.units[3].i-E.COLS*2;G.sel=3;G.pick=true;G.floor=0;G.panelOpen=true;G.zoom=1.9;render();scrollToUnit()")
    for k in(1,2,3):
      await pg.evaluate(f"window.CV={k};render()");await pg.wait_for_timeout(300);await pg.screenshot(path=f'/tmp/cv{k}.png')
    r=await pg.evaluate("[...document.querySelectorAll('g.unit')].map(g=>{const q=g.getBoundingClientRect();return[+g.dataset.id,q.x+q.width/2,q.y+q.height/2]})");print(r);await b.close()
  fp=subprocess.run("fc-match -f '%{file}' 'Noto Sans CJK JP:bold'",shell=True,capture_output=True,text=True).stdout;F=lambda n:ImageFont.truetype(fp,n)
  R={i:(x*2,y*2) for i,x,y in r};xs=[R[i][0] for i in(3,4,5,6)];ys=[R[i][1] for i in(3,4,5,6)];cx=sum(xs)/4;cy=(min(ys)+max(ys))/2;W,H=700,460
  o=Image.new('RGB',(3*W+80,H+130),'#f4efe4');d=ImageDraw.Draw(o)
  for k,(a,t) in enumerate([('ア　自分の駒に金の輪','輪のある駒が、自分の受け持ち'),('イ　相方の駒を灰色に','色のある駒が、自分の受け持ち'),('ウ　小さな札をつける','「あなた」「相方」と字で出す')]):
    X=20+k*(W+20);im=Image.open(f'/tmp/cv{k+1}.png').convert('RGB');x0=int(min(max(0,cx-W/2),im.width-W));y0=int(max(0,cy-H/2));d.text((X,12),a,font=F(38),fill='#8a1a12');d.text((X,66),t,font=F(24),fill='#222');o.paste(im.crop((x0,y0,x0+W,y0+H)),(X,110))
  o.save('/mnt/user-data/outputs/kyoryoku_koma_mihon.png')
asyncio.run(main())
