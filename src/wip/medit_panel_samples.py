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
A=('ア',B+'''#mepn{width:188px!important;padding:8px 9px!important}#mepn .g{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:5px}#mepn button{padding:0 2px!important;height:38px;font-size:13px!important;letter-spacing:0!important}#mepn .g1{grid-template-columns:minmax(0,1fr)}#mepn .t{display:flex;justify-content:space-between;align-items:center;color:#e8c46a;font-size:16px}#mepn .t button{width:34px;height:34px;border-radius:50%!important}''',
 f"<div class='t'>盤の編集<button>✕</button></div><small>すること</small><div class='g'>{modes()}</div><small>置くもの</small><div class='g'>{tools()}</div><small>置き方</small><div class='g'>{how()}</div><small>もどす・残す</small><div class='g'>{acts()}{btn('この盤で遊ぶ')}{btn('書き出す')}</div><div class='g g1' style='margin-top:5px'>{btn('Claude に送る',0,'','go')}</div>")
C=('イ',B+'''#mepn{width:142px!important;padding:6px!important;display:grid;grid-template-columns:1fr 1fr;gap:6px;align-content:start}#mepn .c{display:grid;gap:5px;align-content:start}#mepn button{height:52px;padding:0!important;flex-direction:column;gap:5px;font-size:12px!important}#mepn .c span{white-space:normal;line-height:1.15;text-align:center}''',
 f"<div class='c'>{btn('✕ 閉じる')}{modes()}{acts()}{btn('この盤で<br>遊ぶ')}{btn('書き出す')}{btn('Claude<br>に送る',0,'','go')}</div><div class='c'>{tools()}{how()}</div>")
D=('ウ',B+'''#medit{flex-direction:column}#mepn{width:auto!important;border-left:0!important;border-top:1px solid #333!important;padding:6px 8px!important;display:grid;gap:6px}#mepn .r{display:flex;gap:5px}#mepn button{height:36px;padding:0 11px!important;font-size:13px!important}#mepn .sp{flex:1}''',
 f"<div class='r'>{tools()}<b class='sp'></b>{how()}</div><div class='r'>{modes()}<b class='sp'></b>{btn('元に戻す')}{btn('最初に戻す')}{fin()}{btn('✕')}</div>")
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':1133,'height':712},device_scale_factor=2);pg.on('pageerror',lambda e:print('ERR',e))
    await pg.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=F,content_type='text/css'))
    await pg.goto('file:///home/claude/cb/index.html');await pg.wait_for_timeout(500)
    async def op():await pg.evaluate("ME.fl='f5';ME.tab='wall';ME.wm='tap';ME.wall='wall';ME.zm=1;showMapEdit();document.querySelector('#mebd').scrollTop=420")
    await op();await pg.wait_for_timeout(700);await pg.screenshot(path='/tmp/me_0.png')
    for k,(n,css,h) in enumerate((A,C,D)):
      await op();await pg.evaluate("""([c,h,all])=>{let s=document.getElementById('mst')||document.head.appendChild(Object.assign(document.createElement('style'),{id:'mst'}));s.textContent=c;document.querySelector('#mepn').innerHTML=h;const f=document.querySelector('.mefl');f.insertAdjacentHTML('beforeend',"<button>絵だけ</button>");document.querySelector('#mebd').scrollTop=420}""",[css,h,1])
      await pg.wait_for_timeout(500);await pg.screenshot(path=f'/tmp/me_{k+1}.png');print(n,await pg.evaluate("(()=>{const m=document.querySelector('#mepn'),b=document.querySelector('#mebd');return [m.scrollWidth,m.clientWidth,m.scrollHeight,m.clientHeight,b.clientWidth,b.clientHeight,[...m.querySelectorAll('button')].filter(x=>x.scrollWidth>x.clientWidth+1).map(x=>x.innerText)]})()"))
    await op();await pg.evaluate("""([c,h])=>{document.getElementById('mst').textContent=c;document.querySelector('#mepn').innerHTML=h;document.querySelector('.mefl').insertAdjacentHTML('beforeend',"<button class='on'>絵だけ</button>");document.querySelectorAll('#mesvg polygon,#mesvg g').forEach(x=>x.style.display='none');document.querySelector('#mebd').scrollTop=420}""",[A[1],A[2]])
    await pg.wait_for_timeout(400);await pg.screenshot(path='/tmp/me_4.png');await b.close()
asyncio.run(main())
