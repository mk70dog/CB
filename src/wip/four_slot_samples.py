import asyncio
exec(open('/tmp/me1.py').read().split("W=[(")[0])
from PIL import Image
CSS={'now':'','a':"#panel .tl{grid-template-columns:repeat(4,37px)!important;justify-content:center!important;gap:7px!important;margin:4px 0!important}",
'b':"#panel .tl{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:4px!important;margin:4px 0 4px 30px!important}",
'c':"#panel .tl{grid-template-columns:repeat(4,minmax(0,1fr))!important;gap:6px!important;margin:4px 4px 3px!important}#panel .lseg>span{display:none!important}#panel .lseg{display:grid!important;grid-template-columns:repeat(4,1fr);gap:6px!important;margin:0 4px 4px!important;padding:0!important}#panel .lseg button{height:20px!important;min-height:0!important;padding:0!important;font-size:11px!important}#panel .lseg button::before{content:'視界 ';font-size:8.5px;opacity:.75}"}
JS="""(m)=>{newGame('tosa',5,'yagi');document.querySelector('#title').style.display='none';deployDone();const st=G.st,u=st.units[1];st.units.forEach(x=>{x.delay=0;x.drunk=0});u.delay=1;u.armed=true;u.stance='中段';u.sleep=false;st.items=[];G.sel=1;G.pick=true;G.plans[1]=[{c:'fwd',s:'l'},{c:'cut',t:'胴'}];render()}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for m,c in CSS.items():
      pg=await b.new_page(viewport={'width':1002,'height':630},device_scale_factor=2);pg.on('pageerror',lambda e:print('ERR',e))
      await pg.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=F,content_type='text/css'))
      await pg.goto('file:///home/claude/cb/index.html');await pg.wait_for_timeout(500);await pg.add_style_tag(content=c or 'a{}');await pg.evaluate(JS,m);await pg.wait_for_timeout(900)
      print(m,await pg.evaluate("(()=>{const r=e=>{const b=document.querySelector(e).getBoundingClientRect();return [b.left,b.top,b.width,b.height].map(Math.round)};const P=document.querySelector('#panel');return JSON.stringify({tl:r('.tl'),slot:r('.tl .slot'),lseg:r('.lseg'),btn:r('.lseg button'),over:P.scrollHeight-P.clientHeight})})()"))
      await pg.screenshot(path=f'/tmp/omiya/tl_{m}.jpg',type='jpeg',quality=90);await pg.close()
    await b.close()
asyncio.run(main())
a=[Image.open(f'/tmp/omiya/tl_{n}.jpg').crop((1570,0,2004,1260)) for n in CSS];o=Image.new('RGB',(434*4+60,1260),'white');[o.paste(x,(i*454,0)) for i,x in enumerate(a)];o.save('/tmp/omiya/tl_all.png')
