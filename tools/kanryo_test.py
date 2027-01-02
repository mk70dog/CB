# v968：「殺陣札完了」が、描き直し・指のずれ・長押しでも必ず1回だけ効くか。python3 tools/kanryo_test.py
import asyncio,json,sys
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();c=await b.new_context(viewport={'width':980,'height':616},device_scale_factor=2,has_touch=True);g=await c.new_page();er=[];g.on('pageerror',lambda e:er.append(str(e)));await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
    await g.goto('file:///home/claude/cb/index.html');await g.wait_for_timeout(500);await g.evaluate("document.querySelector('#title').style.display='none';SCLV=0;scAI('ai');scStart('tosa','honma');0");await g.wait_for_timeout(400);await g.evaluate("G.phase==='setup'&&deployDone();0");await g.wait_for_timeout(400)
    Q="""()=>{const b=document.querySelector('#panel button.go');if(!b)return 'なし';const r=b.getBoundingClientRect(),o=[];for(let i=1;i<8;i++)for(let j=1;j<4;j++){const e=document.elementFromPoint(r.left+r.width*i/8,r.top+r.height*j/4);o.push(e===b||b.contains(e)?1:(e?e.tagName+'#'+e.id+'.'+(e.getAttribute('class')||''):0))}return JSON.stringify([r.left,r.top,r.width,r.height,b.disabled,o.filter(x=>x!==1)])}"""
    print(await g.evaluate(Q))
    bx=await g.evaluate("(()=>{const r=document.querySelector('#panel button.go').getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]})()")
    import os
    cdp=await c.new_cdp_session(g);bad=0
    async def T(k,x=0,y=0): await cdp.send('Input.dispatchTouchEvent',{'type':k,'touchPoints':[] if k=='touchEnd' else [{'x':x,'y':y}]})
    async def one(nm,kind,mv,hold,ren,want=True):
      nonlocal bad
      await g.evaluate("render();0");await g.wait_for_timeout(600)
      await g.evaluate("window.__n=0;window.__c=window.__c||commit;window.commit=function(){window.__n++};0")
      x,y=bx
      if kind=='m': await g.mouse.move(x,y);await g.mouse.down()
      else: await T('touchStart',x,y)
      await g.wait_for_timeout(hold/2)
      if ren: await g.evaluate('render();0')
      for q in range(1,5):
        if mv!=(0,0):
          if kind=='m': await g.mouse.move(x+mv[0]*q/4,y+mv[1]*q/4)
          else: await T('touchMove',x+mv[0]*q/4,y+mv[1]*q/4)
      await g.wait_for_timeout(hold/2)
      if kind=='m': await g.mouse.up()
      else: await T('touchEnd')
      await g.wait_for_timeout(400);n=await g.evaluate('__n');ok=n==(1 if want else 0);bad+=not ok;print('ok  ' if ok else 'だめ',nm,'押した回数',n)
    for kd,nm in (('m','トラックパッド'),('t','指')):
      await one(nm+' ふつう',kd,(0,0),60,0);await one(nm+' 押す間に描き直し',kd,(0,0),120,1);await one(nm+' 縦に12ずれ',kd,(0,-12),80,0);await one(nm+' 横に16ずれ',kd,(16,2),80,0);await one(nm+' 横に16ずれ＋描き直し',kd,(16,2),80,1);await one(nm+' 長押し',kd,(0,0),900,0);await one(nm+' 長押し＋描き直し',kd,(0,0),900,1);await one(nm+' 外へ引いて離す',kd,(-20,-150),200,0,False)
    print('だめ',bad,er);await b.close()
asyncio.run(main())
