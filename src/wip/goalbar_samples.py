import asyncio,base64
from playwright.async_api import async_playwright
S=open('/tmp/cb_logs/20261224-201149_v665/save.json').read()
b64=lambda p:base64.b64encode(open(p,'rb').read()).decode()
F="".join(f"@font-face{{font-family:'{n}';src:url(data:font/woff2;base64,{b64(p)})}}" for n,p in(('Reggae One','/tmp/fnt/x_fontsource-reggae-one/package/files/reggae-one-japanese-400-normal.woff2'),('Yuji Syuku','/tmp/fnt/x_fontsource-yuji-syuku/package/files/yuji-syuku-japanese-400-normal.woff2')))
B='''#goalbar{position:fixed;z-index:6;pointer-events:none;box-sizing:border-box;font-family:'Yuji Syuku',serif}.gr{display:flex;align-items:center;white-space:nowrap}.gr em{font-style:normal;font-family:'Reggae One',serif;flex:none}.gr u{text-decoration:none;opacity:.55;margin:0 .35em}.gc{display:inline-flex;align-items:center}.gc b{font-family:'Reggae One',serif;font-weight:400;font-size:1.45em;line-height:1;margin:0 .1em}.gp{display:inline-flex;gap:4px;margin-left:.5em}.gp i{width:9px;height:9px;transform:rotate(45deg);border:1.5px solid currentColor;box-sizing:border-box}'''
V=[B+'''#goalbar{display:flex;gap:26px;align-items:center;padding:26px 16px 7px;color:#f3e7cc;background:linear-gradient(to top,rgba(8,6,5,.94) 45%,rgba(8,6,5,0))}
.gr em{width:34px;height:34px;line-height:33px;text-align:center;font-size:21px;margin-right:9px;transform:rotate(-5deg);border-radius:5px}.gw em{background:#c9a24a;color:#1a1208}.gl em{background:#a3201a;color:#fff3dc}.gw .gp i.on{background:#c9a24a;border-color:#c9a24a}.gl .gp i.on{background:#d8362c;border-color:#d8362c}.gw b{color:#e9c46a}.gl b{color:#ff6a5c}.hot b{text-shadow:0 0 8px currentColor}''',
B+'''#goalbar{display:flex;gap:0;padding:0 10px 10px}.gr{height:40px;padding:0 22px 0 0;clip-path:polygon(0 0,100% 0,calc(100% - 14px) 100%,0 100%)}.gr+.gr{clip-path:polygon(14px 0,100% 0,calc(100% - 14px) 100%,0 100%);margin-left:-8px;padding-left:14px}
.gw{background:#efe3c6;color:#1d150c}.gl{background:#8e1a14;color:#fff1d8}.gr em{font-size:27px;margin:0 12px 0 12px}.gw em{color:#a3201a}.gl em{color:#f3cf7a}.gw b{color:#a3201a}.gl b{color:#ffd77a}.gw .gp i.on{background:#a3201a;border-color:#a3201a}.gl .gp i.on{background:#ffd77a;border-color:#ffd77a}''',
B+'''#goalbar{padding:0 0 0;color:#efe6d2;display:flex;background:#0b0b0d;border-top:2px solid #c9a24a}.gr{flex:1 1 auto;height:42px;padding-right:12px;overflow:hidden}.gr em{font-size:30px;line-height:42px;width:56px;text-align:center;margin-right:12px;clip-path:polygon(0 0,100% 0,calc(100% - 12px) 100%,0 100%)}.gw em{background:#c9a24a;color:#120d06}.gl em{background:#b3231b;color:#fff}.gl{border-left:1px solid #3a3022}.gw b{color:#e9c46a}.gl b{color:#ff5a4c}.gw .gp i.on{background:#e9c46a;border-color:#e9c46a}.gl .gp i.on{background:#ff5a4c;border-color:#ff5a4c}''']
J=open('/home/claude/cb/goal.js').read()
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':944,'height':630},device_scale_factor=2);pg.on('pageerror',lambda e:print('ERR',e))
    await pg.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=F,content_type='text/css'))
    await pg.goto('file:///home/claude/cb/index.html');await pg.wait_for_timeout(500);await pg.add_script_tag(content=J)
    await pg.evaluate("s=>{const d=JSON.parse(s);newGame(d.me,d.st.seed,d.st.kind);G.st=d.st;G.phase='plan';E.markGone(G.st);G.sel=5;G.floor=4;for(const u of d.st.units)G.plans[u.id]=[];syncTemax();G.scrollTo=true;render();const T=document.querySelector('#title');if(T)T.style.display='none'}",S)
    for i,c in enumerate(V):
      await pg.evaluate("c=>{let s=document.getElementById('gst');if(!s){s=document.createElement('style');s.id='gst';document.head.appendChild(s)}s.textContent=c}",c);await pg.evaluate('drawGoal()');await pg.wait_for_timeout(700);await pg.screenshot(path=f'/tmp/gb{i+1}.png')
    print(await pg.evaluate("[...document.querySelectorAll('.gr')].map(x=>x.innerText+' '+x.scrollWidth+'/'+x.clientWidth).join(' | ')+document.querySelector('#goalbar').style.width"))
    await b.close()
asyncio.run(main())
