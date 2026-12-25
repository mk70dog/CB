import asyncio,subprocess
from playwright.async_api import async_playwright
from PIL import Image,ImageDraw,ImageFont
CSS=""".wt{font-size:17px;color:#e8c46a;margin:8px 4px 4px}.ws{font-size:12.5px;color:#aab2c0;margin:0 4px 10px;line-height:1.5}
.wcan{width:100%;border:0;border-radius:12px;background:#a3201a;color:#fff;font:700 17px 'Noto Serif JP',serif;padding:13px 6px}
.wre{width:100%;border:1px solid #444b57;border-radius:12px;background:#1b1e25;color:#cfd6e2;font:500 14px 'Noto Serif JP',serif;padding:11px 6px;margin-top:8px}
.w2{display:grid;grid-template-columns:1fr 1fr;gap:8px}.w2 button{margin:0;padding:12px 2px;font-size:14px}
.wp{background:#12151b;border-radius:10px;padding:7px 8px;margin:0 0 7px;display:flex;align-items:center;gap:3px}.wp b{width:34px;font-size:13px;color:#e8eef8;flex:none}.wp img{width:33px;border-radius:4px}.wp i{width:33px;height:48px;border:1px dashed #444b57;border-radius:4px;box-sizing:border-box}
#panel.wbot{display:flex;flex-direction:column}.wfoot{margin-top:auto;padding-bottom:6px}"""
A="""<div class="wt">相方の決定を待っています…</div><div class="ws">部屋 115</div>"""
V={1:A+'<button class="wcan">決定を中止して、直す</button><button class="wre">⟳ もう一度確かめる</button>',
2:A+'%P%<div class="ws">相方が決めるまでは、中止して直せます</div><div class="wfoot"><button class="wcan">決定を中止</button><button class="wre">⟳ もう一度確かめる</button></div>',
3:A+'<div class="w2"><button class="wcan">決定を中止</button><button class="wre">⟳ 確かめる</button></div>'}
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':944,'height':592},device_scale_factor=2)
    await pg.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
    await pg.goto('file:///home/claude/cb/index.html');await pg.wait_for_timeout(300)
    await pg.evaluate("""document.querySelectorAll('.tpop').forEach(x=>x.style.display='none');newGame('mima',5,'omiya');G.phase==='setup'&&deployDone();G.coop={h:[5,6],g:[3,4]};G.mine=[5,6];const id=(f,s)=>{for(let i=0;i<E.N;i++)if(E.idOf(i)===s)return i};G.st.units[5].i=id(0,'P17');G.st.units[5].dir=1;G.st.units[6].i=id(0,'P16');G.st.units[6].dir=1;G.sel=5;G.floor=0;
      G.plans[5]=[{c:'fwd',s:'l'},{c:'fwd',s:'r'}];G.plans[6]=[{c:'misue',v:0},{c:'block'},{c:'block'},{c:'stance',s:'上段'}];G.panelOpen=true;G.netMsg='部屋 115：相方の決定を待っています';G.phase='wait';G.zoom=1.5;render();scrollToUnit()""")
    await pg.add_style_tag(content=CSS)
    P=await pg.evaluate("[5,6].map(k=>`<div class=\"wp\"><b>${G.st.units[k].short}</b>${[0,1,2,3].map(q=>G.plans[k][q]?`<img src=\"${cardImg(G.plans[k][q])}\">`:'<i></i>').join('')}</div>`).join('')")
    for k,h in V.items():
      await pg.evaluate("([h,k])=>{const p=document.querySelector('#panel');p.innerHTML=h;p.classList.toggle('wbot',k===2)}",[h.replace('%P%',P),k]);await pg.wait_for_timeout(400);await pg.screenshot(path=f'/tmp/cc{k}.png')
    await b.close()
  fp=subprocess.run("fc-match -f '%{file}' 'Noto Sans CJK JP:bold'",shell=True,capture_output=True,text=True).stdout;F=lambda n:ImageFont.truetype(fp,n)
  W,H=720,1184;o=Image.new('RGB',(3*W+80,H+120),'#f4efe4');d=ImageDraw.Draw(o)
  for k,(a,t) in enumerate([('ア　上に大きく','「確かめる」の上に置く'),('イ　出した札を見せて、下に','待つあいだ、自分の札が見える'),('ウ　横に並べる','2つのボタンを1段に')]):
    X=20+k*(W+20);im=Image.open(f'/tmp/cc{k+1}.png').convert('RGB');d.text((X,10),a,font=F(38),fill='#8a1a12');d.text((X,62),t,font=F(24),fill='#222');o.paste(im.crop((1888-W,0,1888,H)),(X,105))
  o.save('/mnt/user-data/outputs/kettei_chushi_mihon.png')
asyncio.run(main())
