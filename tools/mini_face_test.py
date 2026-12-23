# 駒の小窓（剣客の数値）の顔が、どの場面のどの人でも出るか：python3 tools/mini_face_test.py
import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':1180,'height':820})
    await pg.route('https://**',lambda r:r.fulfill(body='',content_type='text/css'))
    await pg.goto('file://'+__import__('os').path.abspath('index.html'));await pg.wait_for_timeout(300)
    await pg.click('#tmenu .it');await pg.click('#pk-list >> text=近江屋事件');await pg.click('#pk-omiya .sides button >> nth=0');await pg.wait_for_timeout(400);await pg.evaluate("G.phase==='setup'&&deployDone()")
    r=await pg.evaluate("""async()=>{const bad=[];let n=0;const old=G.st;for(const k of ['omiya','sakurada','yagi','yagi2','honma','sumiya','ikedaya','sanjo','hanaya','brawl']){let st;try{st=E.scenario(k)}catch(e){bad.push(k+':'+e.message);continue}G.st=st;
      for(const u of st.units){const c=cardOf(u);if(!c)continue;if(!MINI){MINI={el:document.createElement('div')};document.body.appendChild(MINI.el)}MINI.src=c;fillMini();const i=MINI.el.querySelector('.mfc img');n++;if(!i){if(u.pic!==null)bad.push(k+' '+u.name+' 絵なし');continue}
        try{await i.decode()}catch(e){bad.push(k+' '+u.name+' '+i.getAttribute('src'))}}}G.st=old;return [n,bad]}""");print('人数',r[0],'出ない人',r[1])
    await pg.evaluate("G.st=E.scenario('omiya');MINI.src=cardOf(G.st.units[1]);fillMini()");await pg.wait_for_timeout(200)
    try:await pg.locator('.mfc').first.screenshot(path='/tmp/mini.png')
    except Exception as e:print('写真なし')
    await b.close()
asyncio.run(main())
