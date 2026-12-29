# v845：攻め札ごとの第一優先の画面を確かめる：python3 tools/nerai_test.py 出す先
import asyncio, os, sys
from playwright.async_api import async_playwright
OUT = sys.argv[1]; css = open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else ''
src = open('tools/nerai_mihon.py').read(); SET = src.split('SET = r"""')[1].split('"""')[0].replace("G.plans[me.id]=[{c:'cut',t:'胴'},{c:'thrust'},{c:'thrust'}];", "G.plans[me.id]=[];")
async def m():
  async with async_playwright() as p:
    b = await p.chromium.launch(); ng = 0
    for w, h in [(980, 616), (620, 900)]:
      g = await b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1.6); er = []; g.on('pageerror', lambda e: er.append(str(e)))
      await g.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body=css, content_type='text/css'))
      await g.goto('file://' + os.path.abspath('index.html')); await g.wait_for_timeout(700)
      await g.evaluate("scAI('ai');scStart('tosa','sannin',5);0"); await g.wait_for_timeout(500); await g.evaluate(SET); await g.wait_for_timeout(300)
      A = lambda: g.evaluate("G.plans[G.sel].map(a=>a.c+':'+(a.aim==null?'-':G.st.units[a.aim].short)).join(' ')"); R = lambda: g.evaluate("[...document.querySelectorAll('.aimr button')].map(x=>x.innerText).join('|')"); T = lambda: g.evaluate("[...document.querySelectorAll('.aimt')].map(x=>x.innerText).join('|')")
      def ck(n, a, c):
        nonlocal ng; ok = a == c; ng += not ok; print('○' if ok else '×', n, a)
      await g.evaluate("addCard({c:'cut',t:'胴'});0"); L = await R(); print(w, '並び', L); ck('2人以上並ぶ', '宇野' in L and '島村' in L, True); await g.screenshot(path=f'{OUT}/t{w}a.png')
      await g.click('.aimr button:has-text("宇野")'); ck('決めると段は消える', await R(), ''); ck('札に名', await T(), '宇野')
      await g.evaluate("addCard({c:'thrust'});0"); await g.click('.aimr button:has-text("島村")'); await g.evaluate("addCard({c:'thrust'});0"); ck('選ばず残す', await A(), 'cut:宇野 thrust:島村 thrust:-'); await g.screenshot(path=f'{OUT}/t{w}b.png')
      await g.click('.aimt >> nth=0'); ck('名を押すと選び直し', (await R()) == L, True); await g.click('.aimr button:has-text("島村")'); ck('替わる', await A(), 'cut:島村 thrust:島村 thrust:-')
      await g.evaluate("setAim(G.sel,G.st.units.find(u=>u.short==='宇野').id);0"); ck('まとめてねらう', await T(), '宇野|宇野|宇野')
      await g.click('.aimt >> nth=1'); await g.click('.aimr button:has-text("島村")'); await g.evaluate("stampAim();0"); ck('決定で書く', await A(), 'cut:宇野 thrust:島村 thrust:宇野')
      await g.evaluate("setAim(G.sel,null);render();0"); await g.evaluate("document.querySelectorAll('.cardslot:not(.cont) img')[2].click();0"); ck('札の絵で外す', (await g.evaluate("G.plans[G.sel].length")), 2)
      print('エラー', er); ng += len(er); await g.close()
    print('すべてよし' if not ng else f'×{ng}'); await b.close()
asyncio.run(m())
