import asyncio,json
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw,ImageFont
KU=['胆を5まで戻す（もとが5より低い人は、もとまで）','3手かかる。1ゲームに1回','途中で斬られると、なくなる']
NEW=''.join(f'<div class="{"red" if n==2 else ""}">{t}</div>' for n,t in enumerate(KU))+'<div class="red">今は置けません</div>'
A="""body #ctip.big{width:206px;min-height:0;padding:7px 9px 7px 58px}body #ctip.big .ctface{width:43px;height:63px;left:7px;top:7px}body #ctip.big .ctband{line-height:1.4;font-size:11px;min-height:63px}
#mcard.cmp{width:216px;min-height:0;padding:7px 9px 7px 56px}#mcard.cmp .mfc{width:42px;left:7px;top:7px;font-size:10.5px}#mcard.cmp .mfc img{width:40px;height:40px}#mcard.cmp .mnm{font-size:13px;margin-bottom:2px}#mcard.cmp .mst b{font-size:10.5px;padding:0 5px}#mcard.cmp .mst i{font-size:10.5px}#mcard.cmp .mab,#mcard.cmp .mab em{font-size:11px;line-height:1.4}#mcard.cmp .mlf{margin-top:3px}#mcard.cmp .mlf span{width:14px;height:14px;font-size:8.5px}
"""
X="body #ctip.big .ctband div:first-child{padding-right:12px}body #ctip.big .mgrip,body #mcard.cmp .mgrip{width:36px;height:14px;line-height:11px;font-size:11px;top:-8px}body #ctip.big .mx,body #mcard.cmp .mx{width:26px;height:26px;line-height:22px;font-size:12px;right:-9px;top:-10px}"
I="""body #ctip.big{width:176px;min-height:0;padding:9px 11px}body #ctip.big .ctface{display:none}body #ctip.big .ctband{font-size:11px;line-height:1.4}
#mcard.cmp{width:196px;min-height:0;padding:9px 11px}#mcard.cmp .mfc{display:none}#mcard.cmp .mnm{font-size:13px;margin-bottom:2px}#mcard.cmp .mst b{font-size:10.5px;padding:0 5px}#mcard.cmp .mst i{font-size:10.5px}#mcard.cmp .mab,#mcard.cmp .mab em{font-size:11px;line-height:1.4}#mcard.cmp .mlf{margin-top:3px}#mcard.cmp .mlf span{width:14px;height:14px;font-size:8.5px}
"""
U="""body #ctip.big{width:420px;min-height:0;padding:7px 14px 7px 46px}body #ctip.big .ctface{width:32px;height:47px;left:7px;top:6px}body #ctip.big .ctband{font-size:11px;line-height:1.45;min-height:46px}body #ctip.big .ctband div{display:inline;margin-right:9px}
#mcard.cmp{width:420px;min-height:0;padding:7px 14px 7px 56px}#mcard.cmp .mfc{width:42px;left:7px;top:7px;font-size:10px}#mcard.cmp .mfc img{width:36px;height:36px}#mcard.cmp .mnm{font-size:13px;margin:0 8px 2px 0;float:left}#mcard.cmp .mst b{font-size:10.5px;padding:0 5px}#mcard.cmp .mst i{font-size:10.5px}#mcard.cmp .mab,#mcard.cmp .mab em{font-size:11px;line-height:1.4}#mcard.cmp .mab{clear:both}#mcard.cmp .mlf{margin-top:2px}#mcard.cmp .mlf span{width:14px;height:14px;font-size:8.5px}
"""
F=lambda s:ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',s)
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();ims=[]
    for nm,css in [('now',''),('a',A+X),('i',I+X),('u',U+X)]:
      g=await b.new_page(viewport={'width':944,'height':630},device_scale_factor=2)
      css0=open('/tmp/rg.css').read()
      await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=css0,content_type='text/css'))
      await g.goto('file:///home/claude/cb/index.html');await g.wait_for_timeout(600)
      save=open('/tmp/cb_logs/20261230-140312_v874/save.json').read()
      await g.evaluate("s=>{const o=JSON.parse(s);scAI('ai');scStart('tosa','shinobi');deployDone();saveGame();const d=JSON.parse(localStorage.getItem('cb_game'));d.st=o.st;d.floor=o.floor;d.sel=0;localStorage.setItem('cb_game',JSON.stringify(d));resumeGame();G.sel=0;render()}",save)
      await g.wait_for_timeout(3500)
      await g.evaluate("()=>{for(const b of document.querySelectorAll('#panel button'))if(/向き/.test(b.textContent)&&b.textContent.length<8)b.click()}")
      if css: await g.add_style_tag(content=css)
      r=await g.evaluate("""async([nw,k])=>{const c=[...document.querySelectorAll('.hcard')].find(b=>(b.dataset.a||'').includes('kuma'));showCardTip(c);if(nw)TIPC.querySelector('.ctband').innerHTML=nw;miniCard(1);await new Promise(r=>setTimeout(r,700));
        const P=document.querySelector('#panel').getBoundingClientRect(),T=TIPC,M=document.querySelector('#mcard');T.style.left=(P.left-T.offsetWidth-14)+'px';T.style.top=(570-T.offsetHeight)+'px';M.style.left='20px';M.style.top='70px';return [T.offsetWidth,T.offsetHeight,M.offsetWidth,M.offsetHeight]}""",[NEW if css else '',nm])
      print(nm,r);await g.wait_for_timeout(5500);await g.screenshot(path=f'/tmp/ps_{nm}.png');await g.close()
    await b.close()
  o=Image.new('RGB',(1888,1740),(20,18,16));d=ImageDraw.Draw(o)
  for n,(k,t) in enumerate([('now','いま'),('a','ア　同じ形で小さく'),('i','イ　絵なし・文だけ'),('u','ウ　横に長く低く')]):
    im=Image.open(f'/tmp/ps_{k}.png').convert('RGB').crop((0,0,1450,1260)).resize((936,813));x=(n%2)*944+4;y=(n//2)*870
    d.text((x+8,y+6),t,font=F(30),fill=(240,205,110));o.paste(im,(x,y+50))
  o.save('/tmp/mado_mihon.png')
asyncio.run(m())
