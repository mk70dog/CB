# v667 ねらう相手の試し：2人が届くとき、ねらった方を斬るか。届かなければほかを斬るか。画面から選んで決定まで。python3 tools/aim_test.py
import asyncio
from playwright.async_api import async_playwright
ENG='''(()=>{const c=s=>{for(let i=0;i<E.N;i++)if(E.idOf(i)===s)return i};const run=(aim,far)=>{let n={};for(let k=0;k<30;k++){const st=E.scenario('omiya');st.seed=k*7919+13;const U=st.units,r=U[0];
r.fl=1;r.i=c('AC11');r.dir=0;r.armed=true;r.stance='中段';r.life=30;const a=E.stepTo(1,r.i,E.fdir(0,'l'))[1],b=E.stepTo(1,r.i,E.fdir(0,'r'))[1];
U[3].fl=1;U[3].i=a;U[3].life=30;U[4].fl=1;U[4].i=far?c('W12'):b;U[4].life=40;U[1].i=c('Y9');for(const u of U){u.delay=0}
const p={};U.forEach(u=>p[u.id]=[]);p[0]=[Object.assign({c:'cut',t:'小手'},aim==null?{}:{aim})];const R=E.resolveTurn(st,p,{react:()=>null});
for(const e of R.ev)if(e.d&&e.d.type==='atk'&&e.d.att===0){n[e.d.tgt]=(n[e.d.tgt]||0)+1}}return n};
return JSON.stringify({自動:run(null),佐々木3:run(3),今井4:run(4),今井は遠い:run(4,1)})})()'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':944,'height':630},device_scale_factor=2);er=[];pg.on('pageerror',lambda e:er.append(str(e)))
    await pg.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
    await pg.goto('file:///home/claude/cb/index.html');await pg.wait_for_timeout(300)
    print('解決',await pg.evaluate(ENG))
    await pg.evaluate("setJudge(0);document.querySelector('#pk-set').style.display='none'")
    await pg.click('#tmenu .it');await pg.click('#pk-list >> text=近江屋事件');await pg.click('#pk-omiya .sides button >> text=龍馬を守る');await pg.wait_for_timeout(500)
    await pg.evaluate("G.phase==='setup'&&deployDone()");await pg.wait_for_timeout(300)
    await pg.evaluate('''(()=>{const c=s=>{for(let i=0;i<E.N;i++)if(E.idOf(i)===s)return i};const U=G.st.units,r=U[0];r.fl=1;r.i=c('AC11');r.dir=0;r.armed=true;r.stance='中段';U[1].i=c('Y9');
[[3,'l'],[4,'r']].forEach(([k,s])=>{U[k].fl=1;U[k].i=E.stepTo(1,r.i,E.fdir(0,s))[1];U[k].dir=3});G.floor=1;G.sel=0;G.plans[0]=[];G.scrollTo=true;render()})()''')
    await pg.wait_for_timeout(300)
    tap=lambda:pg.locator('#boardwrap .unit[data-id="4"]').click(force=True)
    await tap();await pg.wait_for_timeout(250);await pg.screenshot(path='/tmp/aim_a.png')
    await pg.click('#umenu button.aim');await pg.wait_for_timeout(250);print('輪',await pg.evaluate("document.querySelectorAll('.aimring').length+' '+(aimOf(0)||{}).short"))
    await pg.evaluate("addCard({c:'cut',t:'小手'})");await pg.wait_for_timeout(250);await pg.screenshot(path='/tmp/aim_b.png')
    await tap();await pg.wait_for_timeout(200);print('もう一度',await pg.inner_text('#umenu button.aim'));await pg.click('#umenu button.aim');print('やめる',await pg.evaluate("String(aimOf(0))"))
    await tap();await pg.click('#umenu button.aim')
    await pg.evaluate("commit()");await pg.wait_for_timeout(300);print('札',await pg.evaluate("JSON.stringify(G.plans[0])"));await pg.wait_for_timeout(1500);await pg.evaluate("skipPlay()");await pg.wait_for_timeout(500)
    print('次の巡',await pg.evaluate("G.st.turn+' '+G.phase+' '+aimOf(0)+' 印'+document.querySelectorAll('.aimring').length"),'errors',er);await b.close()
asyncio.run(main())
