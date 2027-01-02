# v973：置ける範囲の線（灰色・長屋は建物の中だけ）。python3 tools/haichi_ui.py 出す先
import asyncio, os, sys
from playwright.async_api import async_playwright
O = sys.argv[1]; os.makedirs(O, exist_ok=True)
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(); bad = 0
    def ck(n, ok, x=''):
      nonlocal bad; bad += not ok; print('ok  ' if ok else 'だめ', n, x)
    async def go(kd, sd, w=980, h=616):
      g = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=2); g.er = []; g.on('pageerror', lambda e: g.er.append(str(e))); await g.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
      await g.goto('file://' + os.path.abspath('index.html')); await g.wait_for_timeout(500); await g.evaluate(f"document.querySelector('#title').style.display='none';SCLV=0;scAI('ai');scStart('{sd}','{kd}');0"); await g.wait_for_timeout(500); return g
    g = await go('sannin', 'tosa'); await g.evaluate("wnMode(false);G.zoom*=.8;render();scrollToHex(E.L2I('X9'))"); await g.wait_for_timeout(300); await g.screenshot(path=f'{O}/nagaya.png')
    put = lambda c: g.evaluate("c=>{G.sel=0;G.pick=true;G.msg='';setupTap(E.L2I(c));return [E.idOf(G.st.units[0].i),document.body.innerText.includes('灰色の枠の中に置いて')]}", c)
    for c, n in (('X13', '路地'), ('V14', '路地'), ('Z12', '井戸端・どぶ板')): ck(n + 'には置けない ' + c, (await put(c)) == ['V7', True], await put(c))
    ck('畳には置ける', (await put('S6'))[0] == 'S6'); ck('土間には置ける', (await put('X10'))[0] == 'X10', await put('X10'))
    ck('線は灰色', await g.evaluate("document.querySelector('.dzone').getAttribute('stroke')") == '#b4b5ba'); ck('家具は囲まない', await g.evaluate("(()=>{const d=document.querySelector('.dzone').getAttribute('d');const q=document.createElementNS('http://www.w3.org/2000/svg','path');q.setAttribute('d',d);return ['U8','R12'].every(c=>{const i=E.L2I(c),x=E.cx(i),y=E.cy(i);const P=(d.match(/-?[\\d.]+/g)||[]).map(Number);let n=0;for(let k=0;k<P.length;k+=2)if(Math.hypot(P[k]-x,P[k+1]-y)<24)n++;return n<1||c==='R12'&&n<9})})()"))
    await g.evaluate("G.zoom*=2;render();scrollToHex(E.L2I('G12'));0"); await g.wait_for_timeout(200); await g.screenshot(path=f'{O}/zoom.png'); await g.evaluate("G.zoom/=2;G.sel=0;G.pick=true;render();0"); N = "document.querySelectorAll('#boardwrap path[stroke=\"#c9bfa6\"]').length+[...document.querySelectorAll('#boardwrap text')].filter(e=>/^[A-Z]{1,2}[0-9]+$/.test(e.textContent)).length"; ck('配置の間は番号も行けるマスも出ない', await g.evaluate(N) == 0, await g.evaluate(N)); await g.screenshot(path=f'{O}/nagaya_sel.png')
    ck('建物の中は点線のマス', await g.evaluate("(()=>{const d=document.querySelector('.dmasu path').getAttribute('d'),P=d.match(/-?[\\d.]+/g).map(Number),near=c=>{const i=E.L2I(c);let n=0;for(let k=0;k<P.length;k+=2)if(Math.hypot(P[k]-E.cx(i),P[k+1]-E.cy(i))<24)n++;return n};return near('S6')>=10&&near('X13')<5&&near('V14')<5})()"))
    await g.evaluate("(()=>{const s=G.st;s.deploy.tosa=s.deploy.tosa.concat(E.L2I('X14'));s.units[1].i=E.L2I('X14');saveGame();resumeGame()})()"); await g.wait_for_timeout(300); ck('前の版の続きも建物の中だけ', await g.evaluate("G.phase==='setup'&&!G.st.deploy.tosa.includes(E.L2I('X14'))&&E.idOf(G.st.units[1].i)==='Q11'"))
    await g.evaluate("deployDone();0"); await g.wait_for_timeout(300); ck('始まったら点線は消える', await g.evaluate("!document.querySelector('.dmasu')")); ck('始められる', await g.evaluate("G.phase") == 'plan' and not g.er, g.er); await g.evaluate("G.sel=0;G.pick=true;render();0"); ck('計画中の行けるマスは出る', await g.evaluate(N) > 0); await g.close()
    n = 0
    for s in range(6):
      g = await go('sannin', 'mima'); n += await g.evaluate("G.st.units.filter(u=>u.side==='tosa'&&!/^(tatami|doma|wood|engawa)$/.test(E.HXI[u.fl][u.i].area)).length"); await g.close()
    ck('アプリの用心棒も建物の中から', n == 0, n)
    for kd, sd in (('omiya', 'mima'), ('yagi', 'tosa'), ('abura', 'mima'), ('karakuri', 'tosa'), ('serizawa', 'tosa'), ('rikishi', 'tosa'), ('honma', 'tosa'), ('honma', 'mima'), ('sannin', 'mima')):
      g = await go(kd, sd); await g.evaluate("typeof wnMode==='function'&&G.wnMode&&wnMode(false);render();0"); print('   点線', await g.evaluate("!!document.querySelector('.dmasu')")); c = await g.evaluate("(()=>{const e=document.querySelector('.dzone');return e?e.getAttribute('stroke'):'なし'})()"); ck(f'{kd} {sd}', c in ('#b4b5ba', 'なし') and '緑の枠' not in await g.evaluate("document.body.innerText") and not g.er, [c, g.er]); await g.screenshot(path=f'{O}/{kd}_{sd}.png'); await g.close()
    print('だめ', bad); await b.close()
asyncio.run(main())
