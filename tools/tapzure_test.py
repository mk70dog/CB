# v947：ボタンを押した指が少しずれても効くか（江戸の火消し＝右の欄が画面より長い場面）。python3 tools/tapzure_test.py
import asyncio, os
from playwright.async_api import async_playwright
J = """([sel,d])=>{const b=[...document.querySelectorAll(sel)].pop(),r=b.getBoundingClientRect(),x=r.left+r.width/2,y=r.top+r.height/2,t=(X,Y)=>new Touch({identifier:1,target:b,clientX:X,clientY:Y});let n=0;const f=e=>{if(e.target===b||b.contains(e.target)){n++;e.stopPropagation();e.preventDefault()}};document.addEventListener('click',f,true);
const go=(k,Y,z)=>{const e=new TouchEvent(k,{bubbles:true,cancelable:true,touches:z?[]:[t(x,Y)],changedTouches:[t(x,Y)]});b.dispatchEvent(e);return e.defaultPrevented};go('touchstart',y);let pv=false;for(let i=1;i<=4;i++)pv=go('touchmove',y+d*i/4)||pv;go('touchend',y+d,1);document.removeEventListener('click',f,true);return [pv,n]}"""
async def m():
  async with async_playwright() as p:
    b = await p.chromium.launch(); c = await b.new_context(viewport={'width': 980, 'height': 616}, has_touch=True); g = await c.new_page(); er = []; bad = 0; g.on('pageerror', lambda e: er.append(str(e))); await g.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css')); await g.goto('file://' + os.path.abspath('index.html')); await g.wait_for_timeout(900)
    await g.evaluate("scAI('ai');scStart('tosa','hikeshi');0"); await g.wait_for_timeout(1200); await g.evaluate("G.phase==='setup'&&deployDone();0"); await g.wait_for_timeout(600)
    for sel in ('#panel button.go', '#panel .hcard'):
      for d in (2, 5, 8, 12, -5, -8, 30):
        pv, n = await g.evaluate(J, [sel, d]); ok = (n == 1 if pv and abs(d) < 14 else n == 0); bad += not ok; print('ok  ' if ok else 'だめ', sel, 'ずれ', d, '／止めた' if pv else '／iPad に任せる', '押した' if n else '') # 任せたときは iPad がふつうにタップを出す
    await g.evaluate("autoAll();0"); b0 = await g.evaluate('G.st.turn'); await g.evaluate(J.replace("n++;e.stopPropagation();e.preventDefault()", "n++"), ['#panel button.go', 8]); await g.wait_for_timeout(3500); t = await g.evaluate('[G.phase,G.st.turn]'); ok = t[0] == 'play' or t[1] > b0; bad += not ok; print('ok  ' if ok else 'だめ', '8ずれで決定が進む', t)
    print('だめ', bad, 'エラー', er); await b.close()
asyncio.run(m())
