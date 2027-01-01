# 駒の演出のずれを測る（ダルマさん 2027-01-01 11:07）。画面を1コマずつ見て、駒が一瞬で飛ぶ・後ろへ戻る所を数える。python3 tools/enshutsu_test.py 場面:側,… 巡
import asyncio,os,sys,json
from playwright.async_api import async_playwright
Z=(sys.argv[1] if len(sys.argv)>1 else 'keigo:tosa,serizawa:tosa,sannin:mima,duel:tosa').split(','); T=int(sys.argv[2]) if len(sys.argv)>2 else 6
REC="""(()=>{window.PRB={bad:[],n:0,log:[],hit:[]};let last={},lt=0;const P=g=>{const m=/translate\\(([-\\d.]+)[ ,]([-\\d.]+)\\)/.exec(g.getAttribute('transform')||'');return m?[+m[1],+m[2]]:null};
const tk=()=>{const t=performance.now(),dt=Math.min(t-lt,200);lt=t;if(typeof G!=='undefined'&&G&&G.phase==='play'){const now={},fl=G.floor,f=G.playFrame;for(const g of document.querySelectorAll('#bl > g.unit')){const p=P(g);if(!p)continue;now[g.dataset.id]=p}
 if(last.fl===fl)for(const id in now){const a=last.p[id],b=now[id];if(!a)continue;const d=Math.hypot(a[0]-b[0],a[1]-b[1]);if(d>.3*dt+7)PRB.bad.push({t:Math.round(t),turn:G.st.turn,seg:f&&f.seg,sk:f&&f.sk,id:+id,d:Math.round(d),dt:Math.round(t-PRB.lt||0),ask:!!G.asking,judge:!!(G.judge&&G.judge.length),why:PRB.why||''})}
 const mv=Object.keys(now).filter(id=>last.p&&last.p[id]&&last.fl===fl&&Math.hypot(last.p[id][0]-now[id][0],last.p[id][1]-now[id][1])>.05);if(mv.length)for(const q of['rcflip','rsel'])if(document.getElementById(q))PRB.hit.push([G.st.turn,f&&f.seg,q,mv.join()]);
 last={fl,p:now};PRB.n++}else last={};PRB.lt=t;requestAnimationFrame(()=>setTimeout(tk,0))};tk();
 const r0=render;window.render=render=function(){const e=new Error().stack.split('\\n').slice(2,5).map(s=>(/at (?:async )?([\\w.<>]+)/.exec(s)||[])[1]).join('<');PRB.why=e+'@'+Math.round(performance.now());return r0.apply(this,arguments)}})()"""
DRV="""(()=>{window.DRV=setInterval(()=>{if(!G||G.phase!=='play')return;const c=document.getElementById('rcflip');if(c){DRV_.c=(DRV_.c||0)+1;if(DRV_.c>4){DRV_.c=0;c.click()}return}if(document.getElementById('arfx'))return;
 if(G.asking){DRV_.a++;if(DRV_.a>9){DRV_.a=0;fudaSel(0);setTimeout(()=>G.asking&&fudaPut(),250)}return}
 if(G.judge&&G.judge.length&&!G.rolling){const n=nextDie();if(n){if(myU(G.st.units[n.who])){DRV_.r++;if(DRV_.r>6){DRV_.r=0;const e=document.querySelector('#rsel .c');e?e.click():rollDie(n.k,n.s)}}return}DRV_.j++;if(DRV_.j>14){DRV_.j=0;nextJudge()}}},100)})()"""
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(); tot=0
    for z in Z:
      k,sd=z.split(':');g=await b.new_page(viewport={'width':985,'height':619});er=[];g.on('pageerror',lambda e:er.append(str(e)[:200]));await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
      await g.goto('file://'+os.path.abspath('index.html'));await g.wait_for_timeout(500);await g.evaluate("window.DRV_={a:0,r:0,j:0,c:0};SPDI=0;0")
      if k=='duel': await g.evaluate(f"document.querySelector('#title').style.display='none';scAI('ai');duelStartSolo('{sd}');0")
      else: await g.evaluate(f"document.querySelector('#title').style.display='none';scAI('ai');scStart('{sd}','{k}');0")
      await g.wait_for_timeout(300);await g.evaluate("G.phase==='setup'&&deployDone();typeof arGone==='function'&&arGone();0");await g.evaluate(REC+";0");await g.evaluate(DRV+";0")
      # すぐ斬り合いになるよう、敵のそばに寄せる
      await g.evaluate("""(()=>{const st=G.st,live=u=>!u.out&&!u.wt&&!u.hid&&!u.npc&&!u.yt&&!u.bound&&!u.kago,A=st.units.filter(u=>u.side===G.me&&live(u)),F=st.units.filter(u=>u.side!==G.me&&live(u)),c=(F.find(u=>u.armed)||F[0]);const S=[c.i],seen=new Set(S);for(let h=0;h<S.length&&S.length<60;h++)for(let d=0;d<6;d++){const t=E.stepTo(c.fl,S[h],d);if(t&&t[0]===c.fl&&!seen.has(t[1])){seen.add(t[1]);S.push(t[1])}}let n=8;for(const u of [...A,...F.filter(x=>x!==c)]){while(n<S.length&&st.units.some(w=>w!==u&&!w.out&&w.fl===c.fl&&w.i===S[n]))n++;if(n>=S.length)break;u.fl=c.fl;u.i=S[n];n+=2;u.dir=E.angVert(u.i,c.i)}E.markGone(st);G.floor=c.fl;render()})()""")
      for t in range(T):
        if await g.evaluate("!!G.st.over"): break
        t0=await g.evaluate("G.st.turn"); await g.evaluate("autoAll();commit();0")
        for _ in range(900):
          await g.wait_for_timeout(100)
          if await g.evaluate(f"G.phase!=='play'&&(G.st.turn>{t0}||!!G.st.over)"): break
      r=await g.evaluate("({n:PRB.n,bad:PRB.bad,hit:PRB.hit,turn:G.st.turn,ph:G.phase})");tot+=len(r['bad']);print(k,sd,'巡',r['turn'],r['ph'],'見たコマ',r['n'],'飛び',len(r['bad']),'札の間に動いた',len(r['hit']),er[:2])
      for x in r['bad'][:+int(os.environ.get('M','14'))]: print('   ',json.dumps(x,ensure_ascii=False))
      for x in r['hit'][:4]: print('   札',x)
      await g.close()
    print('飛び 合計',tot);await b.close()
asyncio.run(m())
