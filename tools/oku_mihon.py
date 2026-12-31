# 見本：遅れの知らせ（ア・イ）と、替え玉の効き目・札「呼びこむ」。python3 tools/oku_mihon.py 出す先（本体は変えない）
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1]; SV=open('/tmp/cb_logs/20261231-182053_v912/save.json').read() if os.path.exists('/tmp/cb_logs/20261231-182053_v912/save.json') else None
FX="""window.mhFx=(a,b,c,col)=>{const o=document.createElement('div'),w=document.querySelector('#boardwrap').getBoundingClientRect();o.id='arfx';o.style.cssText=`left:${w.left}px;top:${w.top}px;width:${visW()}px;height:${w.height}px`;o.innerHTML=`<div class="koe"><small>${a}</small><b style="font-size:min(60px,9vw)${col?';color:'+col:''}">${b}</b><small>${c}</small></div>`;document.body.appendChild(o)};
window.mhTag=(i,t,bg,dy=-27,dx=0)=>{const g=document.createElementNS('http://www.w3.org/2000/svg','g'),W=[...t].length*8.6+10;g.setAttribute('transform',`translate(${E.cx(i)+dx} ${E.cy(i)+dy})`);g.innerHTML=`<rect x="${-W/2}" y="-8" width="${W}" height="16" rx="4" fill="${bg}" stroke="#d9c9a3" stroke-width="1"/><text y="3.6" text-anchor="middle" font-size="9.4" font-weight="900" fill="#d9c9a3">${t}</text>`;document.querySelector('#board #bl').appendChild(g)};0"""
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    async def pg():
      g=await b.new_page(viewport={'width':985,'height':619},device_scale_factor=1.6);await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'));await g.goto('file://'+os.path.abspath('index.html'));await g.wait_for_timeout(900);await g.evaluate(FX);return g
    g=await pg();await g.evaluate("(s=>{localStorage.setItem(SAVEK,JSON.stringify(Object.assign(JSON.parse(s),{v:SAVEV,ver:APPV,at:Date.now(),sel:1})));resumeGame()})",SV);await g.wait_for_timeout(500)
    at="G.zoom=1.55;G.sel=1;G.pick=true;G.plans[1]=[{c:'fwd',s:'r'},{c:'fwd',s:'r'},{c:'about'}];render();const w=document.querySelector('#boardwrap');w.scrollTop=E.cy(G.st.units[1].i)*1.55-300;w.scrollLeft=E.cx(G.st.units[1].i)*1.55-340;"
    slot="const S=[...document.querySelectorAll('.cardslot')].filter(e=>e.offsetWidth>30);const c=S[S.length-1];if(c){c.style.position='relative';c.insertAdjacentHTML('beforeend','<div style=\"position:absolute;inset:0;background:#0b0b0fb0;display:flex;align-items:center;justify-content:center;z-index:5\"><b style=\"color:#d9c9a3;background:#15100c;border:1px solid #d9c9a3;border-radius:5px;padding:2px 1px;font-size:10px;white-space:nowrap\">間に合わず</b></div>')}"
    await g.evaluate("(()=>{"+at+"mhTag(G.st.units[1].i,'背を見せた　1手遅れ','#15100c');"+slot+"})()");await g.screenshot(path=O+'/l_a.png')
    await g.evaluate("(()=>{render();mhFx('戸面は、堀に背を見せて動いた','1手遅れ','「振り返る」は間に合わなかった');})()");await g.screenshot(path=O+'/l_i.png');await g.close()
    g=await pg();await g.evaluate("scAI('ai');scStart('tosa','dochu');0");await g.wait_for_timeout(500);await g.evaluate("E.dcSet(G.st,{dec:1,by:1});deployDone();0");await g.wait_for_timeout(400)
    await g.evaluate("(()=>{const L=E.L2I,U=G.st.units;[['Q14',1],['X4',1],['P12',1],['AW3',4],['AC4',4],['AB6',4],['AQ20',4]].forEach(([q,d],k)=>{U[k].i=L(q);U[k].dir=d});G.sel=1;G.pick=true;G.zoom=1.15;render();const w=document.querySelector('#boardwrap');w.scrollTop=E.cy(L('X4'))*1.15-370;w.scrollLeft=0;mhFx('浪士が、戸面を見つけた','替え玉にかかった！','豪商だと思っている')})()");await g.wait_for_timeout(500);await g.screenshot(path=O+'/k_a.png')
    await g.evaluate("(()=>{document.querySelector('#arfx').remove();const U=G.st.units;mhTag(U[1].i,'おとり中','#15100c',-33);mhTag(U[0].i,'まだ見られていない','#15100c',29);const c=document.createElement('div');c.style.cssText='position:fixed;left:505px;top:250px;width:176px;height:250px;background:#fdfbf5;border-radius:9px;border:2px solid #7a1a14;box-shadow:0 8px 24px #000a;z-index:60;color:#17130f;font-family:serif';c.innerHTML='<div style=\"position:absolute;left:8px;top:8px;background:#a3201a;color:#fff;border-radius:4px;padding:2px 8px;text-align:center;line-height:1.1\"><small style=\"font-size:10px\">時</small><br><b style=\"font-size:20px\">1</b></div><div style=\"position:absolute;right:10px;top:10px;writing-mode:vertical-rl;font-weight:900;font-size:29px;letter-spacing:2px\">呼びこむ</div><div style=\"position:absolute;left:10px;top:92px;font-size:12px;color:#8b8274\">（絵はあとで）</div><div style=\"position:absolute;left:8px;right:8px;bottom:9px;background:#2b2b2b;color:#fff;border-radius:5px;padding:5px 7px;font:11.5px/1.45 sans-serif\">12マス先まで声が届く<br>浪士を2人まで引きよせる</div><div style=\"position:absolute;left:0;right:0;bottom:-24px;text-align:center;color:#f0c75e;font-size:15px\">●●</div>';document.body.appendChild(c)})()");await g.screenshot(path=O+'/k_b.png');await b.close()
asyncio.run(m())
from PIL import Image,ImageDraw,ImageFont
import glob
F=glob.glob('/usr/share/fonts/**/*CJK*',recursive=True)[0];ft=ImageFont.truetype(F,34)
for out,a,b,ta,tb in (('okure.png','l_a','l_i','ア　駒と札に小さく','イ　盤の上に大きく'),('kaedama.png','k_a','k_b','かかったとき','追われている間の印と、新しい札')):
  L=[Image.open(f'{O}/{x}.png').convert('RGB') for x in (a,b)];w,h=L[0].size;o=Image.new('RGB',(w,h*2+110),'#15100c');d=ImageDraw.Draw(o)
  for n,(i,t) in enumerate(zip(L,(ta,tb))): y=n*(h+55);d.text((16,y+5),t,fill='#f0c75e',font=ft);o.paste(i,(0,y+55))
  o.save(f'{O}/{out}')
