# v941：予定で開け閉めする戸の印。python3 tools/plandoor_ui.py 出す先
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1];os.makedirs(O,exist_ok=True)
SET="""([P,open])=>{const S=G.st,n=s=>S.units.find(u=>u.short===s),I=(r,c)=>(r-1)*31+c-1;for(const u of S.units)if(u.side!=='tosa'){u.i=I(3,4);u.dir=3}
 for(const [s,r,c] of [['以蔵',20,14],['母屋木',20,15],['勝',20,16],['戸面',20,P['戸面']?11:17]]){const u=n(s);u.i=I(r,c);u.dir=3}
 S.open=[];S.kd=null;if(open){for(const d of E.sideDoors(S,20,I(20,11)))S.open.push(dkey(20,I(20,11),E.NB[I(20,11)*6+d]))}
 for(const u of S.units)G.plans[u.id]=[];if(P['以蔵']&&P['戸面']){const a=n('以蔵'),b=n('戸面');[a.i,b.i]=[b.i,a.i]}for(const k in P)G.plans[n(k).id]=P[k];G.sel=n('以蔵').id;G.pick=true;G.scrollTo=true;render();
 return [...document.querySelectorAll('#board .pdtag')].map(t=>(t.classList.contains('totag')?'駒':'戸')+(t.closest('[opacity]')?'薄':'金')+t.textContent).join(' ')}"""
F={'c':'fwd','s':'l'}
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch();css=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else '';ng=0;er=[]
    def ok(n,x):
      nonlocal ng;print('よし' if x else 'だめ',n);ng+=not x
    g=await b.new_page(viewport={'width':985,'height':619},device_scale_factor=3);g.on('pageerror',lambda e:er.append(str(e)))
    await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=css,content_type='text/css'))
    await g.goto('file://'+os.path.abspath('index.html'));await g.wait_for_timeout(600)
    await g.evaluate("document.querySelector('#title').style.display='none';scAI('ai');scStart('tosa','keigo');0");await g.wait_for_timeout(500)
    await g.evaluate("G.phase==='setup'&&deployDone();arGone();0");await g.wait_for_timeout(400)
    for nm,P,op,want in (('予定なし',{},0,''),('進んで開ける',{'以蔵':[F,F,F,{'c':'open'}]},0,'戸金開'),('その場で開ける（ほかの味方）',{'戸面':[{'c':'open'}]},0,'駒薄開'),('開けて閉じる',{'戸面':[{'c':'open'},{'c':'close'}]},0,'駒薄閉'),('開いた戸を閉じる',{'戸面':[{'c':'close'}]},1,'駒薄閉'),('選んだ人が戸口で開ける',{'以蔵':[{'c':'open'}],'戸面':[{'c':'wait'}]},0,'駒金開'),('開いた戸には予定なし',{'戸面':[{'c':'wait'}]},1,'')):
      r=await g.evaluate(SET,[P,op]);await g.wait_for_timeout(350);ok(f'{nm}：{r}',r==want)
      c=await g.evaluate("(()=>{const m=document.querySelector('#board').getScreenCTM(),i=19*31+11,c=new DOMPoint(E.cx(i),E.cy(i)).matrixTransform(m);return [c.x,c.y,m.a]})()");k=c[2]
      await g.screenshot(path=f'{O}/{nm}.png',clip={'x':max(0,c[0]-80*k),'y':max(0,c[1]-45*k),'width':160*k,'height':95*k})
    r=await g.evaluate("""(()=>{const S=G.st,u=S.units.find(u=>u.short==='戸面');for(const w of S.units)G.plans[w.id]=[];S.open=[];G.sel=u.id;let n=0,bad=0;for(let i=0;i<E.N;i++){if(!E.HXI[20][i]||!E.HXI[20][i].walk)continue;u.i=i;const D=E.sideDoors(S,20,i);if(!D.length)continue;n++;G.plans[u.id]=[{c:'open'}];const M=planDoorMap(20);if(!D.every(d=>M[dkey(20,i,E.NB[i*6+d])]))bad++}return [n,bad]})()""");ok(f'戸に接する全部のマスで、開く所がそろう {r}',r[0]>20 and r[1]==0)
    await b.close();print('エラー',er[:2],'だめ',ng+len(er))
asyncio.run(m())
