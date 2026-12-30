import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for name,vp in [('land',{'width':1180,'height':820}),('port',{'width':820,'height':1180})]:
      pg=await b.new_page(viewport=vp,device_scale_factor=1)
      await pg.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
      errs=[];pg.on('pageerror',lambda e:errs.append(str(e)+' @ '+(e.stack or '').split('\n')[1].strip() if (e.stack or '').count('\n') else str(e)));pg.on('console',lambda m:errs.append(m.text+' @ '+str(m.location.get('lineNumber'))) if m.type=='error' else None)
      await pg.goto('file://'+__import__('os').path.abspath('index.html')+'');await pg.wait_for_timeout(300)
      await pg.screenshot(path=f'/tmp/ui_title_{name}.png')
      await pg.evaluate("scAI('ai')")  # v763：相手のはじめが Claude になったので、アプリAI で通しを試す
      await pg.click('#tmenu .it')
      await pg.click('#pk-list >> text=近江屋事件')
      await pg.screenshot(path=f'/tmp/ui_scard_{name}.png')
      await pg.click('#pk-omiya .dai button >> nth=0');await pg.click('#pk-omiya .sides button >> text=' + ('龍馬を守る' if name=='land' else '龍馬を討つ'));await pg.click('#pk-omiya .scgo');await pg.wait_for_timeout(500)
      await pg.screenshot(path=f'/tmp/ui_setup_{name}.png')
      await pg.evaluate("G.phase==='setup'&&deployDone()");await pg.wait_for_timeout(300)
      await pg.screenshot(path=f'/tmp/ui_plan_{name}.png')
      # 盤と行動パネルが画面に出ているか（v194 で閉じタグが抜けて真っ暗になった）
      vis=await pg.evaluate("(()=>{const r=$('#game').getBoundingClientRect(), b=$('#boardwrap').getBoundingClientRect();return r.width>100&&r.height>100&&b.width>100})()")
      if not vis: errs.append('盤が見えない（#game の大きさが0）')
      # 手で数枚置いてみる
      await pg.evaluate("addCard({c:'take'});addCard({c:'stance',s:'上段'})");await pg.wait_for_timeout(200)
      await pg.evaluate("G.terrOn=true;G.showIds=true;render();G.terrOn=false;G.showIds=false;render()");await pg.wait_for_timeout(200) # v419：地形・座標の表示も試す
      await pg.screenshot(path=f'/tmp/ui_plan2_{name}.png')
      for t in range(12):
        over=await pg.evaluate("!!G.st.over")
        if over: break
        await pg.evaluate("autoAll();commit()");await pg.wait_for_timeout(1500)
        if t==2: await pg.screenshot(path=f'/tmp/ui_play_{name}.png')
        await pg.evaluate("skipPlay()")
      await pg.screenshot(path=f'/tmp/ui_end_{name}.png')
      print(name,'over',await pg.evaluate("JSON.stringify(G.st.over)"),'turn',await pg.evaluate("G.st.turn"),'errors',errs[:5])
    await b.close()
asyncio.run(main())
