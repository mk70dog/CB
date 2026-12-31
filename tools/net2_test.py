import asyncio, json
from playwright.async_api import async_playwright
STORE={}
def get(path):
    cur=STORE
    for k in [p for p in path.split('/') if p]:
        if not isinstance(cur,dict) or k not in cur: return None
        cur=cur[k]
    return cur
def put(path,val):
    ks=[p for p in path.split('/') if p]; cur=STORE
    for k in ks[:-1]: cur=cur.setdefault(k,{})
    if val is None: cur.pop(ks[-1],None)
    else: cur[ks[-1]]=val
MOCK="""window.fbReq=async(m,p,b)=>{const r=await window.pyFb(m,p,JSON.stringify(b===undefined?null:b));return JSON.parse(r)};window.fbRoom=()=>'x'.repeat(24);window.netKeyFromInput=()=>true;"""
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(); pages=[]; errs=[]
    for k in range(2):
        pg=await b.new_page(viewport={'width':1180,'height':820}); pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
        async def fb(m,p,body):
            if m=='GET': return json.dumps(get(p))
            if m=='DELETE': put(p,None); return 'null'
            put(p,json.loads(body)); return 'null'
        await pg.expose_function('pyFb',fb)
        await pg.goto('file://'+__import__('os').path.abspath('index.html')); await pg.wait_for_timeout(1800); await pg.evaluate(MOCK); pages.append(pg)
    A,B=pages
    import sys
    kind=sys.argv[1] if len(sys.argv)>1 else 'honma'; side=sys.argv[2] if len(sys.argv)>2 else 'tosa'; mode=sys.argv[3] if len(sys.argv)>3 else 'vs'
    print('kinds',await A.evaluate("netKinds().map(x=>x[0]).join(',')"))
    import os
    if os.environ.get('DUEL2'):
        for pg in (A,B): await pg.evaluate("DUELC.tosa=Object.keys(E.ROSTER).slice(0,2);DUELC.mima=Object.keys(E.ROSTER).slice(2,4);0")
    if os.environ.get('STRAT'): await A.evaluate("localStorage.setItem('cb_repo_token','x');window.lgPut=async()=>{window.PUTN=(window.PUTN||0)+1};0")
    if mode=='vs': await A.evaluate(f"COOP.mode='vs';COOP.vsKind='{kind}';netCreate('{side}')")
    else: await A.evaluate(f"COOP.mode='coop';COOP.kind='{kind}';COOP.side='{side}';COOP.opp='{'strat' if os.environ.get('STRAT') else 'ai'}';COOP.lv={1 if os.environ.get('LV') else 0};COOP.h=coopUnits().slice(0,1).map(u=>u.id);netCreateCoop()")
    await A.wait_for_timeout(800); room=await A.evaluate("NET.room")
    await B.evaluate(f"$('#roomcode').value='{room}';netJoin()"); await B.wait_for_timeout(3500)
    for n,pg in (('A',A),('B',B)): print(n,await pg.evaluate("G.st.kind+' '+G.me+' '+G.phase+' deploy='+!!(G.st.deploy&&G.st.deploy[G.me])+' mine='+(G.mine||'')"))
    # each: rotate first own unit (and move into zone if deploy) then done
    for pg in (A,B):
        if pg is B and os.environ.get('RELOAD'):  # 1台目が配置を送って待つ間に読み直す
            await A.wait_for_timeout(400); await A.evaluate("saveGame()"); await A.reload(); await A.wait_for_timeout(1800); await A.evaluate(MOCK); await A.evaluate("resumeGame()"); await A.wait_for_timeout(500); print('reloaded',await A.evaluate("G.phase+' '+!!G.setupWait"))
        await pg.evaluate("""(()=>{const st=G.st;if(typeof wnCan==='function'&&wnCan()){const p=E.wnGet(st.wn),Z=E.wnZones();const q=['dobu','nawa','yuka','maki'].find(k=>p.t[k]!=null);p.t[q]=Z[q].find(i=>i!==p.t[q]&&!Object.values(p.t).includes(i));p.c.push(p.c.shift());window.WNOK=E.wnSet(st,p)} /* v835：罠を動かす */ if(typeof kkOwn==='function'&&kkOwn()){if(G.me==='tosa'){kkPick('wt',3);kkPick('am',1)}else{kkPick('dbl',0);kkPick('am',7)}} /* v870：からくり錠の選んだことも送る */ const us=st.units.filter(u=>myU(u)&&!u.kago);const Z=st.deploy&&st.deploy[G.me];
          for(const u of us){G.sel=u.id; if(Z){const c=Z.find(i=>!st.units.some(v=>v.i===i));if(c!=null)setupTap(c);} u.dir=(u.dir+1)%6;}
          deployDone()})()""")
    print('A wait',await A.evaluate("G.phase+' '+!!G.setupWait"))
    for k in range(8): await A.evaluate("NET.check()"); await B.evaluate("NET.check()"); await A.wait_for_timeout(300)
    for n,pg in (('A',A),('B',B)): print(n,'after setup',await pg.evaluate("G.phase+' '+G.st.units.map(u=>E.idOf(u.i)+'/'+u.dir).join(',')+(G.st.kk?JSON.stringify(E.kkGet(G.st,'tosa'))+JSON.stringify(E.kkGet(G.st,'mima')):'')"))
    for t in range(int(os.environ.get('TURNS','2'))):
        await A.evaluate("autoAll();commit()"); await B.evaluate("autoAll();commit()")
        for k in range(10):
            await A.evaluate("NET.check()"); await B.evaluate("NET.check()"); await A.wait_for_timeout(300)
            if os.environ.get('STRAT') and await A.evaluate("G.phase==='vswait'&&!!G.vs.mine"): print('T',t+1,'クロード待ち'); await A.evaluate(os.environ['STRAT'] if t==0 else "VS.got({orders:{}})")
        if os.environ.get('SHOT') and not os.path.exists('/tmp/ws.png'):
            for _ in range(40):
                for x,y in ((A,B),(B,A)):
                    if await x.evaluate('!!(G.asking&&G.fudaPend&&fudaMyTurn())') and await y.evaluate('!!(G.asking&&G.fudaPend&&!fudaMyTurn())'): await x.screenshot(path='/tmp/ps.png'); await y.screenshot(path='/tmp/ws.png')
                    elif not await x.evaluate('!!G.asking'): await x.evaluate("G.phase==='play'&&skipPlay()")
                if os.path.exists('/tmp/ws.png'): break
                await A.wait_for_timeout(300)
        if os.environ.get('NATURAL'):  # v708：飛ばさずに、持ち主が「めくる」を押す
            for _ in range(300):
                fin=True
                for nm,pg,ot in (('A',A,B),('B',B,A)):
                    if os.environ.get('TITLE') and nm=='A' and not pg.__dict__.get('td') and await pg.evaluate("G.phase==='play'&&!!G.asking"):  # v709：札を選ぶ途中で題へ戻り、続きから
                        pg.__dict__['td']=1; await pg.evaluate("window.confirm=()=>true;goTitle()"); await pg.wait_for_timeout(1600); await pg.screenshot(path='/tmp/title.png'); print('題へ T',t+1,await pg.evaluate("[!!document.getElementById('jpop'),document.querySelector('#resume small').textContent,G.phase].join(' ')"),flush=True); await pg.evaluate("resumeGame()"); await pg.wait_for_timeout(600)
                    r=await pg.evaluate("""(t)=>{ if((G.st.turn>t&&G.phase!=='play')||G.st.over&&G.phase!=='play')return 'fin';
                      if(G.asking&&G.fudaPend){if(fudaMyTurn()){G.fSel=0;fudaPut();}return '';}
                      const rs=document.querySelector('#rsel .c');if(rs){if(!document.querySelector('#rsel.go'))rs.click();return '';}
                      const n=G.judge&&nextDie();const b=document.querySelector('.jpw .rollbtn:not(.wait)');
                      if(n&&b){const w=G.st.units[n.who];b.click();return (myU(w)?'自分':'!!ほかの人')+'の「'+b.textContent.trim()+'」 '+w.short;}
                      if(n&&G.waitRoll&&G.st.units[n.who].side===G.me)return '待ち '+G.st.units[n.who].short+' '+[...document.querySelectorAll('.rollwait')].map(x=>x.textContent).join('/')+' '+document.querySelector('.jpw .big.go').textContent;
                      const g=document.querySelector('.jpw .big.go:not([disabled])');if(g)g.click();return '';}""",t+1)
                    if r!='fin': fin=False
                    if r and r!='fin': print('T',t+1,nm,r,flush=True)
                    if _%60==59: print('T',t+1,nm,_,await pg.evaluate("[G.phase,G.st.turn,!!G.asking,G.fudaK,!!G.fudaPend,G.playIdx,(G.frames||[]).length,G.rolling,!!document.getElementById('rcflip'),(document.querySelector('.jpw .big.go')||{}).textContent].join(' ')"),flush=True)
                    if r.startswith('待ち') and not os.path.exists('/tmp/w8.png'): await pg.screenshot(path='/tmp/w8.png'); await ot.screenshot(path='/tmp/o8.png')
                    await pg.evaluate("NET.check()")
                if fin: break
                await A.wait_for_timeout(350)
        for pg in (A,B)*30:
            for _ in range(4):
                if await pg.evaluate(f"(G.st.turn>{t+1}&&G.phase!=='play')||!!G.st.over"): break
                await pg.evaluate("if(G.asking&&G.fudaPend&&fudaMyTurn()){G.fSel=(G.fudaK*7+G.st.turn)%G.fudaPend.hand.length;window.PICKN=(window.PICKN||0)+1;fudaPut()}else if(typeof skipPlay==='function')skipPlay()"); await pg.evaluate("NET.check()"); await pg.wait_for_timeout(200)
    print("見返しの記録",await A.evaluate("(G.hist||[]).map(h=>h.t).join()"),await B.evaluate("(G.hist||[]).map(h=>h.t).join()"),errs[:3])
    a=await A.evaluate("G.st.turn+' '+G.st.units.map(u=>E.idOf(u.i)+'/'+u.dir+(u.out?'x':'')).join(',')"); bb=await B.evaluate("G.st.turn+' '+G.st.units.map(u=>E.idOf(u.i)+'/'+u.dir+(u.out?'x':'')).join(',')")
    if kind=='sannin': w=[await x.evaluate('JSON.stringify(E.wnGet(G.st.wn))+(window.WNOK||"")') for x in (A,B)]; print('罠', w[0].replace('true','')==w[1].replace('true',''), w)
    print('same' if a==bb else 'DIFF', a[:160]); print('判定',await A.evaluate("G.st.judge+' 選んだ札'+(window.PICKN||0)"),await B.evaluate("G.st.judge+' 選んだ札'+(window.PICKN||0)")); print('warn',await A.evaluate("G.netWarn||''"),await B.evaluate("G.netWarn||''"),errs[:3])
    await b.close()
asyncio.run(main())
