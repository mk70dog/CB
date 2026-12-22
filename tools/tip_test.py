# v582：どの実行札も、カーソルを合わせると詳細が出るか（「なし」や盤の外、エラーがないこと）。python3 tools/tip_test.py
import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(); pg=await b.new_page(viewport={'width':1180,'height':790}); errs=[]; pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
        await pg.goto('file://'+__import__('os').path.abspath('index.html')); await pg.wait_for_timeout(800)
        await pg.evaluate("scAI('ai');scStart('tosa','honma')"); await pg.wait_for_timeout(600)
        await pg.evaluate("G.phase==='setup'&&deployDone()"); await pg.wait_for_timeout(400)
        async def t(tag):
            n=await pg.locator('#panel .hcard:not(.hgap)').count()
            for i in range(n):
                await pg.mouse.move(300,300); await pg.wait_for_timeout(600)
                el=pg.locator('#panel .hcard:not(.hgap)').nth(i); await el.scroll_into_view_if_needed(); bb=await el.bounding_box(); await pg.mouse.move(bb['x']+bb['width']/2,bb['y']+bb['height']/2); await pg.wait_for_timeout(700)
                print(tag,await el.get_attribute('data-l'),await el.get_attribute('class'),await pg.evaluate("(()=>{const e=document.getElementById('ctip');if(!e)return 'なし';const r=e.getBoundingClientRect();return [r.x,r.y,r.width,r.height].map(Math.round).join(',')})()"))
        await t('はじめ')
        await pg.evaluate("addCard({c:'fwd',s:'l'});addCard({c:'fwd',s:'l'})"); await pg.wait_for_timeout(300); await t('前へ2枚')
        # 札を置いた直後、カーソルが動かないまま
        for c in ('構え','受け','移動','向き','攻め'):
            await pg.evaluate(f"while(G.plans&&0);G.ctab='{c}';render()"); await t(c)
        print(errs); await b.close()
asyncio.run(main())
