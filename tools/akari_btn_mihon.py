# 見本：下のバーの「灯り」ボタンと、灯りの届くマス（ゲームは変えない）。python3 tools/akari_btn_mihon.py 出す先
import asyncio, os, sys
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw, ImageFont
O = sys.argv[1]; os.makedirs(O, exist_ok=True)
JS = r'''(v)=>{const C=[...(G.st.kind==='keigo'?E.kgFixed():E.hmFixed())],fl=G.floor;document.querySelectorAll('.mh').forEach(e=>e.remove());const ns='http://www.w3.org/2000/svg',g=document.createElementNS(ns,'g');g.setAttribute('class','mh');g.setAttribute('pointer-events','none');const o=outline(C),cs=C.map(i=>hexPath(i)).join('');
let h='';if(v==='a')h=`<path d="${cs}" fill="#f3b45c" fill-opacity=".2"/><path d="${o}" fill="none" stroke="#f3c37c" stroke-width="1.2"/>`;
if(v==='i')h=`<path d="${o}" fill="none" stroke="#15100c" stroke-width="2.6" stroke-opacity=".7"/><path d="${o}" fill="none" stroke="#f3c37c" stroke-width="1.5" stroke-dasharray="4 3"/>`;
if(v==='u'){let all='';const S=new Set(C);for(let i=0;i<E.N;i++)if(E.inFl(fl,i)&&!S.has(i))all+=hexPath(i);h=`<path d="${all}" fill="#05070c" fill-opacity=".5"/><path d="${o}" fill="none" stroke="#f3c37c" stroke-width="1"/>`}
g.innerHTML=h;const b=document.querySelector('#board'),u=b.querySelector('[data-u],.unit');const ref=[...b.children].find(e=>e.querySelector&&/本間/.test(e.textContent));b.insertBefore(g,ref&&ref.parentNode===b?ref:null);
const q=[...document.querySelectorAll('#floors button')].find(b=>/足音/.test(b.textContent)),n=q.cloneNode(true),L=document.querySelector('.goalbar');n.className='on mh';n.removeAttribute('onclick');n.querySelector('small').textContent='灯り';const s=n.querySelector('svg');s.setAttribute('viewBox','0 0 24 24');s.innerHTML='<g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="M9 4.5h6M12 2.2v2.3M9 19.5h6M12 19.5v2.3"/><path d="M9 4.5C5.6 6.5 4.8 9 4.8 12s.8 5.5 4.2 7.5h6c3.4-2 4.2-4.5 4.2-7.5S18.400 6.500 15 4.500"/><path d="M5.600 9h12.800M5.600 15h12.800"/></g>';q.after(n);if(L){L.style.width=(L.getBoundingClientRect().width-62)+'px';fitGoal(L,16,11)}return C.length}'''
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(); g = await b.new_page(viewport={'width': 980, 'height': 616}, device_scale_factor=2); await g.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
    await g.goto('file://' + os.path.abspath('index.html')); await g.wait_for_timeout(500); await g.evaluate("document.querySelector('#title').style.display='none';SCLV=0;scAI('ai');scStart('tosa','honma');0"); await g.wait_for_timeout(500)
    await g.evaluate("G.st.units[0].i=E.L2I('J14');deployDone();render();0"); await g.wait_for_timeout(300); await g.evaluate("G.zoom*=.95;G.pick=false;render();scrollToHex(E.L2I('M15'));0"); await g.wait_for_timeout(500); F = next(f for f in os.popen('fc-list :lang=ja file').read().replace(':', '').split('\n') if f).strip()
    for v, t in (('a', 'あ　うすく塗って囲む'), ('i', 'い　点線で囲むだけ'), ('u', 'う　灯りの外を暗く')):
      await g.evaluate('render();0'); await g.wait_for_timeout(150); print(v, await g.evaluate(JS, v)); q = f'{O}/akari_{v}.png'; await g.screenshot(path=q); im = Image.open(q).convert('RGB'); d = ImageDraw.Draw(im); d.rectangle((0, 0, 30 + 42 * len(t), 64), fill='#efe2c2'); d.text((16, 6), t, font=ImageFont.truetype(F, 40), fill='#15100c'); im.save(q)
    await b.close()
asyncio.run(main())
