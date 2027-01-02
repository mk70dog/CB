# 下のバーに巡を出す見本・盤の外を黒にする見本（ゲームは変えない）。python3 tools/jun_mihon.py 出す先
import asyncio, os, sys
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw, ImageFont
O = sys.argv[1]; os.makedirs(O, exist_ok=True)
CSS = ".junb{flex:none;box-sizing:border-box;height:50px;margin:auto 0;border:1px solid #333;border-radius:12px;background:#1e1e1e;color:#cfd6e2;display:flex;align-items:center;justify-content:center;font-family:inherit}.junb b{font-family:'Reggae One',serif;font-weight:400;color:#e8c46a;line-height:1}"
V = [('あ', '勝ち負けの帯の左', "(()=>{const g=document.querySelector('.goalbar'),d=document.createElement('div');d.className='junb mh';d.style.cssText='width:86px;gap:3px;align-items:baseline;padding-top:11px;margin-right:6px';d.innerHTML='<b style=\"font-size:25px\">12</b><i style=\"font-style:normal;font-size:12px;opacity:.75\">/30巡</i>';g.style.width=(g.getBoundingClientRect().width-98)+'px';g.before(d);fitGoal(g,16,11)})()"),
     ('い', 'ボタンと同じ形', "(()=>{const q=[...document.querySelectorAll('#floors button')].find(b=>/足音/.test(b.textContent)),g=document.querySelector('.goalbar'),d=document.createElement('div');d.className='junb mh';d.style.cssText='width:56px;flex-direction:column;gap:4px;margin-right:0';d.innerHTML='<b style=\"font-size:22px\">12</b><i style=\"font-style:normal;font-size:11px;opacity:.8\">巡／30</i>';g.style.width=(g.getBoundingClientRect().width-62)+'px';q.after(d);fitGoal(g,16,11)})()"),
     ('う', '細い目盛り', "(()=>{const g=document.querySelector('.goalbar'),d=document.createElement('div');d.className='junb mh';d.style.cssText='width:128px;flex-direction:column;gap:6px;margin-right:6px';d.innerHTML='<div style=\"display:flex;align-items:baseline;gap:3px\"><b style=\"font-size:19px\">12</b><i style=\"font-style:normal;font-size:12px;opacity:.8\">巡目　あと18</i></div><div style=\"display:flex;gap:1.3px\">'+Array.from({length:30},(_,i)=>`<u style=\"width:2.4px;height:${(i+1)%5?6:9}px;align-self:flex-end;background:${i<12?'#e8c46a':'#4a4a4a'}\"></u>`).join('')+'</div>';g.style.width=(g.getBoundingClientRect().width-140)+'px';g.before(d);fitGoal(g,16,11)})()")]
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(); g = await b.new_page(viewport={'width': 980, 'height': 616}, device_scale_factor=2); await g.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
    await g.goto('file://' + os.path.abspath('index.html')); await g.wait_for_timeout(500); await g.evaluate("document.querySelector('#title').style.display='none';SCLV=0;scAI('ai');scStart('mima','honma');0"); await g.wait_for_timeout(500)
    await g.evaluate("deployDone();G.st.turn=12;G.zoom*=.62;render();scrollToHex(E.L2I('AK16'));0"); await g.wait_for_timeout(500); await g.add_style_tag(content=CSS)
    F = next(f for f in os.popen("fc-list :lang=ja file").read().replace(':', '').split('\n') if f).strip(); S = []; fn = lambda n: ImageFont.truetype(F, n)
    def lab(im, t): d = ImageDraw.Draw(im); d.rectangle((0, 0, 30 + 42 * len(t), 64), fill='#efe2c2'); d.text((16, 6), t, font=fn(40), fill='#15100c'); return im
    async def shot(n, clip=None): await g.screenshot(path=f'{O}/{n}.png', **({'clip': clip} if clip else {})); return Image.open(f'{O}/{n}.png').convert('RGB')
    lab(await shot('kuro_ima'), 'いま').save(f'{O}/kuro_ima.png')
    await g.add_style_tag(content='html,body,#boardwrap{background:#000!important}'); await g.wait_for_timeout(200); lab(await shot('kuro'), '盤の外を黒').save(f'{O}/kuro.png')
    for k, n, js in V:
      await g.evaluate("document.querySelectorAll('.mh').forEach(e=>e.remove());render();0"); await g.wait_for_timeout(150); await g.evaluate(js + ';0'); await g.wait_for_timeout(150); S.append((f'{k}　{n}', await shot('j', dict(x=0, y=556, width=980, height=60))))
    im = Image.new('RGB', (1960, 3 * 200), '#15100c'); d = ImageDraw.Draw(im)
    for i, (t, x) in enumerate(S): d.text((20, i * 200 + 10), t, font=fn(44), fill='#efe2c2'); im.paste(x, (0, i * 200 + 74))
    im.save(f'{O}/jun.png'); await b.close()
asyncio.run(main())
