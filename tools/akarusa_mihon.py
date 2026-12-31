# 豪商の道中：明暗をやわらげる見本（今・ア・イ・ウ）。python3 tools/akarusa_mihon.py 出す先
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1]; S={'0':(.6,2,1),'a':(.42,5,.8),'i':(.26,8,.62),'u':(.12,10,.45)} # 暗さ・境目のぼかし・提灯の強さ
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(); g=await b.new_page(viewport={'width':1180,'height':776},device_scale_factor=1.5); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    await g.goto('file://'+os.path.abspath('index.html')); await g.wait_for_timeout(900); await g.evaluate("scAI('ai');scStart('tosa','dochu');0"); await g.wait_for_timeout(800); await g.evaluate("G.phase==='setup'&&deployDone();0"); await g.wait_for_timeout(500)
    print(await g.evaluate("(()=>{const o=[];for(let i=0;i<E.N;i++)if(E.inFl(7,i)&&E.HXI[7][i].walk&&/川端/.test(E.HXI[7][i].name))o.push(E.idOf(i)+E.HXI[7][i].name);return o.join(' ')})()"))
    await g.evaluate("(()=>{const L=E.L2I,st=G.st;[['Q9',4],['S5',3],['P8',4]].forEach(([p,d],k)=>{st.units[k].i=L(p);st.units[k].dir=d});st.dc.by=1;st.dc.on=1;closeUnitMenu();G.sel=0;G.pick=false;G.zoom=1.5;window.__src=dcImg.toString();render();const w=document.querySelector('#boardwrap');w.scrollTop=E.cy(L('Q6'))*1.5-350;w.scrollLeft=0})()")
    for k,(d,n,l) in S.items():
      await g.evaluate(f"(()=>{{let s=__src.replace('.26 * A[k]','{d} * A[k]').replace('A = blur(A, 8); B = blur(B, 8)','A = blur(A, {n}); B = blur(B, {n})').replace('ga = .62 * B[k] * (','ga = {l} * B[k] * (');window.dcImg=(0,eval)('('+s+')');DCKEY='';const w=document.querySelector('#boardwrap'),t=[w.scrollTop,w.scrollLeft];render();w.scrollTop=t[0];w.scrollLeft=t[1]}})()"); await g.wait_for_timeout(500); await g.screenshot(path=f'{O}/{k}.png',clip={'x':0,'y':0,'width':925,'height':705})
    print(er); await b.close()
asyncio.run(m())
from PIL import Image,ImageDraw,ImageFont
import glob
F=next((f for f in glob.glob('/usr/share/fonts/**/*CJK*',recursive=True)),None); L=[(k,Image.open(f'{O}/{k}.png').convert('RGB').resize((925,705))) for k in S]; o=Image.new('RGB',(1858,1418),'#111'); dr=ImageDraw.Draw(o); ft=ImageFont.truetype(F,40) if F else None
for n,((k,i),t) in enumerate(zip(L,['今','ア','イ','ウ'])): x,y=n%2*933,n//2*713; o.paste(i,(x,y)); dr.rectangle((x,y,x+64,y+60),fill='#15100c'); dr.text((x+12,y+4),t,fill='#f0c75e',font=ft)
o.save(f'{O}/akarusa.png')
