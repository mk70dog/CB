# 配置の間、建物の中のマスを薄く見せる見本（ゲームは変えない）。python3 tools/masu_mihon.py 出す先
import asyncio, os, sys
from playwright.async_api import async_playwright
from PIL import Image, ImageDraw, ImageFont
O = sys.argv[1]; os.makedirs(O, exist_ok=True)
JS = r'''(v)=>{document.querySelectorAll('.mihon').forEach(e=>e.remove());const z=document.querySelector('.dzone');
const C=new Set(G.st.deploy.tosa.filter(i=>/^(tatami|doma|wood|engawa)$/.test(E.HXI[G.st.units[0].fl][i].area)));
const out=outline([...C]);const seg=new Map();
for(const i of C){const d=outline([i]);const P=(d.match(/-?[\d.]+/g)||[]).map(Number);const pts=[];for(let k=0;k<P.length;k+=2)pts.push([P[k],P[k+1]]);
 const u=[];for(const p of pts)if(!u.some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<1))u.push(p);
 const x=E.cx(i),y=E.cy(i);u.sort((a,b)=>Math.atan2(a[1]-y,a[0]-x)-Math.atan2(b[1]-y,b[0]-x));
 for(let k=0;k<u.length;k++){const a=u[k],b=u[(k+1)%u.length];const key=Math.round((a[0]+b[0])/2)+','+Math.round((a[1]+b[1])/2);const o=seg.get(key);if(o)o.n++;else seg.set(key,{a,b,n:1})}}
let d='';for(const {a,b,n} of seg.values()){if(n<2)continue;if(v.t){for(const [p,q] of [[a,b],[b,a]])d+=`M${p[0]} ${p[1]}L${p[0]+(q[0]-p[0])*v.t} ${p[1]+(q[1]-p[1])*v.t}`}else d+=`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`}
const e=document.createElementNS('http://www.w3.org/2000/svg','path');e.setAttribute('class','mihon');e.setAttribute('d',d);e.setAttribute('fill','none');e.setAttribute('stroke','#b4b5ba');e.setAttribute('stroke-width',v.w);e.setAttribute('stroke-opacity',v.o);e.setAttribute('stroke-linecap','round');if(v.da)e.setAttribute('stroke-dasharray',v.da);e.setAttribute('pointer-events','none');z.after(e);
return [C.size,[...seg.values()].filter(s=>s.n>1).length]}'''
V = [('ア', '細い実線', dict(w=.5, o=.6)), ('イ', '細い点線', dict(w=.8, o=.75, da='.1 2.9')), ('ウ', '角だけ', dict(w=.8, o=.75, t=.18))]
async def main():
  async with async_playwright() as p:
    b = await p.chromium.launch(); g = await b.new_page(viewport={'width': 980, 'height': 616}, device_scale_factor=2); await g.route('https://fonts.googleapis.com/**', lambda r: r.fulfill(body='', content_type='text/css'))
    await g.goto('file://' + os.path.abspath('index.html')); await g.wait_for_timeout(500); await g.evaluate("document.querySelector('#title').style.display='none';SCLV=0;scAI('ai');scStart('tosa','sannin');0"); await g.wait_for_timeout(500)
    await g.evaluate("wnMode(false);render();scrollToHex(E.L2I('T9'))"); await g.wait_for_timeout(400)
    F = next(f for f in os.popen("fc-list :lang=ja file").read().replace(':', '').split('\n') if f).strip()
    for k, n, v in V:
      print(k, await g.evaluate(JS, v)); q = f'{O}/mihon_{k}.png'; await g.screenshot(path=q); im = Image.open(q).convert('RGB'); d = ImageDraw.Draw(im); d.rectangle((16, 16, 420, 96), fill='#15100c'); d.text((36, 30), f'{k}　{n}', font=ImageFont.truetype(F, 46), fill='#efe2c2'); im.save(q)
    await g.evaluate("G.zoom*=2.1;render();scrollToHex(E.L2I('G12'))"); await g.wait_for_timeout(400); S = []
    for k, n, v in V:
      await g.evaluate(JS, v); q = f'{O}/z.png'; await g.screenshot(path=q, clip=dict(x=40, y=60, width=700, height=300)); im = Image.open(q).convert('RGB'); d = ImageDraw.Draw(im); d.rectangle((0, 0, 400, 76), fill='#15100c'); d.text((20, 10), f'{k}　{n}', font=ImageFont.truetype(F, 46), fill='#efe2c2'); S.append(im)
    im = Image.new('RGB', (1400, 1824), '#efe2c2'); [im.paste(x, (0, i * 612)) for i, x in enumerate(S)]; im.save(f'{O}/mihon_kakudai.png')
    await b.close()
asyncio.run(main())
