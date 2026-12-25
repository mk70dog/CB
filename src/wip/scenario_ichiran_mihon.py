import asyncio,re
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw,ImageFont
import subprocess
src=open('/home/claude/cb/scen.js').read()
M={m[0]:(m[1],m[2]) for m in re.findall(r"k: '([a-z0-9]*)', t: '[^']*', date: '[^']*', map: '([^']*)', pos: '([^']*)'",src)}
import json
CSS={
'1':"""#pk-list>div{width:min(94vw,640px)!important;max-width:none!important;max-height:96dvh!important;padding:10px 16px!important;overflow:hidden!important}#pk-list h3{font-size:22px!important;margin:0 0 6px!important}.sclist{gap:6px!important;grid-template-columns:1fr 1fr!important}#title .sclist button{height:min(64px,calc((96dvh - 88px)/5))!important;font-size:22px!important;padding:2px!important}.sclist small{font-size:12px!important}#pk-list .xx{top:4px!important;right:6px!important;transform:scale(.8)}""",
'2':"""#pk-list>div{width:min(96vw,1000px)!important;max-width:none!important;max-height:96dvh!important;padding:10px 16px 14px!important;overflow:hidden!important}#pk-list h3{font-size:22px!important;margin:0 0 8px!important}.sclist{gap:8px!important;grid-template-columns:repeat(5,1fr)!important}#title .sclist button{height:min(210px,calc((96dvh - 84px)/2))!important;font-size:19px!important;padding:0 4px 8px!important;background-size:cover!important;background-position:center!important;display:flex;flex-direction:column;justify-content:flex-end;align-items:center;text-shadow:0 1px 4px #000,0 0 8px #000}.sclist small{font-size:11.5px!important;color:#e6dccb!important}#pk-list .xx{top:4px!important;right:6px!important;transform:scale(.8)}""",
'3':"""#pk-list>div{width:min(94vw,860px)!important;max-width:none!important;max-height:96dvh!important;padding:10px 16px 14px!important;overflow:hidden!important}#pk-list h3{font-size:22px!important;margin:0 0 8px!important}.sclist{gap:8px!important;grid-template-columns:repeat(3,1fr)!important}#title .sclist button{height:min(88px,calc((96dvh - 96px)/4))!important;font-size:23px!important;padding:2px!important}.sclist small{font-size:12.5px!important}.sclist button:last-child{grid-column:1/-1}#pk-list .xx{top:4px!important;right:6px!important;transform:scale(.8)}"""}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for v in '123':
     for n,(w,h) in {'s':(944,426),'l':(1180,820),'t':(820,1180)}.items():
      pg=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=1.5)
      await pg.goto('file:///home/claude/cb/index.html');await pg.wait_for_timeout(300);await pg.click('#tmenu .it')
      await pg.evaluate("""([M,v])=>{const L=document.querySelector('.sclist'),k=b=>b.getAttribute('onclick').match(/pk-(\\w+)/)[1];[...L.children].forEach(b=>{if(k(b)==='yagi2')b.remove()});const d=[...L.children].find(b=>k(b)==='duel');L.appendChild(d);if(v==='2')[...L.children].forEach(b=>{const m=M[k(b)]||['b3.jpg',''];b.style.cssText+=`;background-image:linear-gradient(#0000 30%,#000d 85%),url(${m[0]})!important`})}""",[M,v])
      await pg.add_style_tag(content=CSS[v]);await pg.wait_for_timeout(500);await pg.screenshot(path=f'/tmp/sm_{v}{n}.png')
      print(v,n,await pg.evaluate("(()=>{const e=document.querySelector('#pk-list>div'),r=e.getBoundingClientRect();return [e.scrollHeight,e.clientHeight,Math.round(r.top),Math.round(r.bottom),innerHeight]})()"));await pg.close()
    await b.close()
asyncio.run(main())
fp=subprocess.run("fc-match -f '%{file}' 'Noto Sans CJK JP:bold'",shell=True,capture_output=True,text=True).stdout
F=lambda n:ImageFont.truetype(fp,n)
o=Image.new('RGB',(1456,3*715+10),'#f4efe4');d=ImageDraw.Draw(o)
for i,(v,t) in enumerate([('1','ア　2列。いまの形のまま低くする'),('2','イ　5列×2段。盤の絵つき'),('3','ウ　3列。決闘は下に横長で')]):
  y=i*715;d.text((20,y+10),t,font=F(36),fill='#8a1a12');o.paste(Image.open(f'/tmp/sm_{v}s.png').convert('RGB'),(20,y+66))
o.save('/mnt/user-data/outputs/scenario_ichiran_mihon.png')
