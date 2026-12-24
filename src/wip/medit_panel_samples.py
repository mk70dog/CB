import asyncio,base64
from playwright.async_api import async_playwright
b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
F="".join(f"@font-face{{font-family:'{n}';src:url(data:font/woff2;base64,{b64(p)})}}" for n,p in(('Reggae One','/tmp/fnt/x_fontsource-reggae-one/package/files/reggae-one-japanese-400-normal.woff2'),('Yuji Syuku','/tmp/fnt/x_fontsource-yuji-syuku/package/files/yuji-syuku-japanese-400-normal.woff2')))
W=[('#fff','壁'),('#46aaff','襖・障子'),('#c8ccd4','窓'),('#ff8c1e','戸'),('#d0261a','消す')]
def btn(t,on=0,c='',cls=''):return f"<button class='{'on ' if on else ''}{cls}'>"+(f"<i style='background:{c}'></i>" if c else '')+f"<span>{t}</span></button>"
modes=lambda:btn('重ねて見る')+btn('マス')+btn('壁・襖',1)+btn('絵のつぎはぎ')
tools=lambda:''.join(btn(t,k==0,c) for k,(c,t) in enumerate(W))
how=lambda:btn('さかい目',1)+btn('なぞる')
acts=lambda:btn('元に戻す')+btn('最初に戻す')
fin=lambda:btn('この盤で遊ぶ')+btn('書き出す')+btn('Claude に送る',0,'','go')
B='''#mepn{background:#121212!important;border-left:1px solid #333!important;overflow:hidden!important}#mepn button,.mefl button{background:#1e1e1e!important;border:1px solid #333!important;border-radius:12px!important;color:#cfd6e2!important;font-size:14px!important;white-space:nowrap;display:flex;align-items:center;justify-content:center;gap:6px}
#mepn button.on,.mefl button.on{border-color:#e8c46a!important;color:#e8c46a!important;background:#2a2417!important}#mepn button.go{background:#a3201a!important;border-color:#a3201a!important;color:#fff!important}#mepn i{width:16px;height:4px;border-radius:2px;box-shadow:0 0 0 1px #000;flex:none}#mepn small{display:block;color:#8d95a3;font-size:11.5px;margin:9px 2px 4px}
.mefl{background:rgba(17,17,17,.55)!important}'''

AREA=[('#a9cf5e','畳'),('#c98a45','板の間'),('#b8a98a','土間'),('#3f9e8a','庭'),('#9c4f2a','階段'),('#777','入れない'),('#e8c440','脱出')]
areas=lambda:''.join(btn(t,k==0,c) for k,(c,t) in enumerate(AREA))
def modes2(t):return btn('重ねて見る')+btn('マス',t=='hex')+btn('壁・襖',t=='wall')+btn('絵のつぎはぎ')
INP="<input placeholder='部屋の名前'>"
B2=B+""".mefl{display:none!important}#mepn button{letter-spacing:0!important;font-size:13px!important}#mepn input{background:#1e1e1e;border:1px solid #333;border-radius:12px;color:#cfd6e2;font:13px var(--f);padding:0 9px;min-width:0;box-sizing:border-box}"""
def right(t):
  tool=f"<small>置くもの</small><div class='g'>{tools()}</div><small>置き方</small><div class='g'>{how()}</div>" if t=='wall' else f"<small>マスの種類</small><div class='g'>{areas()}</div><div class='g g1' style='margin-top:4px'>{INP}</div>"
  return ('全部を右',B2+"""#mepn{width:188px!important;padding:6px 8px!important}#mepn .g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:4px}#mepn .g1{grid-template-columns:minmax(0,1fr)}#mepn button,#mepn input{height:34px;padding:0 2px!important}#mepn small{margin:5px 2px 2px;font-size:11px}#mepn .f{display:grid;grid-template-columns:30px minmax(0,1fr) 30px 30px;gap:4px;margin-bottom:4px}#mepn .z{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:4px;margin-bottom:4px}""",
   f"<div class='f'>{btn('◀')}{btn('先斗町 ▼',1)}{btn('▶')}{btn('✕')}</div><div class='z'>{btn('＋')}{btn('−')}{btn('全体')}{btn('動かす')}</div><div class='g g1'>{btn('絵だけ')}</div><small>すること</small><div class='g'>{modes2(t)}</div>{tool}<small>もどす・残す</small><div class='g'>{btn('元に戻す')}{btn('最初に戻す')}{btn('この盤で遊ぶ')}{btn('書き出す')}</div><div class='g g1' style='margin-top:4px'>{btn('Claude に送る',0,'','go')}</div>")
def bottom(t):
  tool=tools()+"<s></s>"+how() if t=='wall' else areas()+INP
  return ('全部を下',B2+"""#medit{flex-direction:column}#mepn{width:auto!important;border-left:0!important;border-top:1px solid #333!important;padding:6px 8px!important;display:grid;gap:5px}#mepn .r{display:flex;gap:4px}#mepn button,#mepn input{height:36px;padding:0 9px!important;flex:0 1 auto}#mepn input{width:104px}#mepn .sp{flex:1}#mepn s{width:1px;background:#444;margin:5px 4px}""",
   f"<div class='r'>{btn('◀')}{btn('先斗町 ▼',1)}{btn('▶')}<s></s>{btn('＋')}{btn('−')}{btn('全体')}{btn('動かす')}{btn('絵だけ')}<b class='sp'></b>{btn('元に戻す')}{btn('最初に戻す')}<s></s>{btn('この盤で遊ぶ')}{btn('書き出す')}{btn('Claude に送る',0,'','go')}<s></s>{btn('✕')}</div><div class='r'>{modes2(t)}<s></s>{tool}</div>")
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':1002,'height':630},device_scale_factor=2.26);pg.on('pageerror',lambda e:print('ERR',e))
    await pg.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=F,content_type='text/css'))
    await pg.goto('file:///home/claude/cb/index.html');await pg.wait_for_timeout(500)
    for t in('wall','hex'):
      for k,(n,css,h) in enumerate((right(t),bottom(t))):
        await pg.evaluate("t=>{ME.fl='f5';ME.tab=t;ME.wm='tap';ME.wall='wall';ME.zm=1;showMapEdit()}",t)
        await pg.evaluate("""([c,h])=>{let s=document.getElementById('mst')||document.head.appendChild(Object.assign(document.createElement('style'),{id:'mst'}));s.textContent=c;document.querySelector('#mepn').innerHTML=h;document.querySelector('#mebd').scrollTop=420}""",[css,h])
        await pg.wait_for_timeout(500);await pg.screenshot(path=f'/tmp/mf_{t}{k}.png')
        print(t,n,await pg.evaluate("(()=>{const m=document.querySelector('#mepn'),b=document.querySelector('#mebd');return [m.scrollWidth,m.clientWidth,m.scrollHeight,m.clientHeight,b.clientWidth,b.clientHeight,[...m.querySelectorAll('button')].filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>x.innerText)]})()"))
    await b.close()
asyncio.run(main())
