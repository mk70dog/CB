# v939：計画中の知らせを下のバーに出す。python3 tools/barhint_ui.py 出す先
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1];os.makedirs(O,exist_ok=True)
B='黒岩に背を見せて動きます。3マス以内で見られていると、動く札1枚ごとに1手遅れ、つぎの「走る」は1マスになります（前の3マス以内に見えている敵がいれば遅れません）。'
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();css=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else '';ng=0
    def ok(n,x):
      nonlocal ng;print('よし' if x else 'だめ',n);ng+=not x
    for nm,w,h in (('ipad',985,619),('land',1180,820),('port',820,1180)):
      g=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=2);er=[];g.on('pageerror',lambda e:er.append(str(e)))
      await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=css,content_type='text/css'))
      await g.goto('file://'+os.path.abspath('index.html'));await g.wait_for_timeout(600)
      await g.evaluate("document.querySelector('#title').style.display='none';scAI('ai');scStart('tosa','keigo');0");await g.wait_for_timeout(400)
      await g.evaluate("G.phase==='setup'&&deployDone();arGone();0");await g.wait_for_timeout(400)
      await g.evaluate("(()=>{const S=G.st,n=s=>S.units.find(u=>u.short===s),I=(r,c)=>r*31+c;for(const u of S.units)if(u.side!=='tosa'){u.i=I(2,3);u.dir=3}for(const [s,r,c] of [['勝',28,10],['母屋木',28,11],['以蔵',28,12],['戸面',29,10]]){const u=n(s);u.i=I(r,c);u.dir=0}G.sel=n('母屋木').id;G.pick=true;G.plans[G.sel]=[];G.scrollTo=true;render()})()");await g.wait_for_timeout(300)
      vis="(()=>{const d=document.querySelector('.goalbar.bhint');if(!d)return null;const p=d.firstChild,r=d.getBoundingClientRect(),q=p.getBoundingClientRect();return [q.top>=r.top-1&&q.bottom<=r.bottom+1&&q.right<=r.right+1&&r.bottom<=innerHeight&&r.right<=innerWidth,p.style.fontSize,p.textContent,document.querySelectorAll('.goalbar').length===1,!document.querySelector('#panel .hint:not(.tip)')]})()"
      ok(nm+' 知らせなしは勝ち負け',await g.evaluate("!!document.querySelector('.goalbar .gr')&&!document.querySelector('.bhint')"))
      y0=await g.evaluate("document.querySelector('#panel .hcard').getBoundingClientRect().top")
      c=await g.evaluate("(()=>{const n=s=>G.st.units.find(u=>u.short===s),a=n('母屋木'),b=n('以蔵');for(const d of [0,1,2,3,4,5])for(const e of [0,1,2,3,4,5]){a.dir=d;b.dir=e;for(const s of ['l','r'])for(const t of ['l','r']){G.plans[a.id]=[{c:'fwd',s}];G.plans[b.id]=[{c:'fwd',s:t}];if(allyClash().length){render();return true}}}return false})()")
      await g.wait_for_timeout(200);r=await g.evaluate(vis);ok(f'{nm} 同じマス {r}',bool(c and r and r[0] and '同じマス' in r[2] and r[3] and r[4]));await g.screenshot(path=f'{O}/{nm}_clash.png')
      y1=await g.evaluate("document.querySelector('#panel .hcard').getBoundingClientRect().top");print('札の位置',y0,y1)
      await g.click('.goalbar.bhint');ok(nm+' 押すと勝ち負け',await g.evaluate("!!document.querySelector('.goalbar .gr')&&!document.querySelector('.bhint')"))
      for n,L in (('long',0),('late',1)):
        await g.evaluate("([t,L])=>{G.st.units.filter(u=>myU(u)).forEach((u,k)=>{if(L&&k<4)u.late={w:'前へ・前へ・右を向く',n:2};else delete u.late});G.hintOff=null;G.msg=t;render()}",[B,L]);await g.wait_for_timeout(150)
        r=await g.evaluate(vis);ok(f'{nm} 長い文{n} {r and r[:2]}',bool(r and r[0] and r[3]));await g.screenshot(path=f'{O}/{nm}_{n}.png')
      await g.evaluate("G.msg='<b>選ぶ</b><button class=\"mispick\">あ</button>';render()");ok(nm+' ボタン入りは右の欄',await g.evaluate("!!document.querySelector('#panel .mispick')&&!document.querySelector('.bhint')"))
      print(er[:2]);ng+=len(er);await g.close()
    print('だめ',ng);await b.close()
asyncio.run(m())
