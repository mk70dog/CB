# v736：協力で、取り消し・先に決めた端末が眠った場合・片方が全員倒れた場合を試す　python3 tools/sleep_test.py yagi tosa coop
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
    else: await A.evaluate(f"COOP.mode='coop';COOP.kind='{kind}';COOP.side='{side}';COOP.opp='{'strat' if os.environ.get('STRAT') else 'ai'}';COOP.h=coopUnits().slice(0,1).map(u=>u.id);netCreateCoop()")
    await A.wait_for_timeout(800); room=await A.evaluate("NET.room")
    await B.evaluate(f"$('#roomcode').value='{room}';netJoin()"); await B.wait_for_timeout(3500)
    for n,pg in (('A',A),('B',B)): print(n,await pg.evaluate("G.st.kind+' '+G.me+' '+G.phase+' deploy='+!!(G.st.deploy&&G.st.deploy[G.me])+' mine='+(G.mine||'')"))
    # each: rotate first own unit (and move into zone if deploy) then done
    for pg in (A,B):
        if pg is B and os.environ.get('RELOAD'):  # 1台目が配置を送って待つ間に読み直す
            await A.wait_for_timeout(400); await A.evaluate("saveGame()"); await A.reload(); await A.wait_for_timeout(1800); await A.evaluate(MOCK); await A.evaluate("resumeGame()"); await A.wait_for_timeout(500); print('reloaded',await A.evaluate("G.phase+' '+!!G.setupWait"))
        await pg.evaluate("""(()=>{const st=G.st;const us=st.units.filter(u=>myU(u)&&!u.kago);const Z=st.deploy&&st.deploy[G.me];
          for(const u of us){G.sel=u.id; if(Z){const c=Z.find(i=>!st.units.some(v=>v.i===i));if(c!=null)setupTap(c);} u.dir=(u.dir+1)%6;}
          deployDone()})()""")
    print('A wait',await A.evaluate("G.phase+' '+!!G.setupWait"))
    for k in range(8): await A.evaluate("NET.check()"); await B.evaluate("NET.check()"); await A.wait_for_timeout(300)
    for n,pg in (('A',A),('B',B)): print(n,'after setup',await pg.evaluate("G.phase+' '+G.st.units.map(u=>E.idOf(u.i)+'/'+u.dir).join(',')"))
    st=lambda pg: pg.evaluate("[G.phase,G.st.turn,!!G.mateDone,(document.querySelector('.wt')||{}).textContent||'',[...document.querySelectorAll('.ws')].map(x=>x.textContent).join('/')].join(' | ')")
    # 1) 取り消し
    await B.evaluate("autoAll();commit()"); await B.wait_for_timeout(500); print('B 決定', await st(B)); await A.evaluate("NET.check()"); await A.wait_for_timeout(300); print('A から見た相方', await A.evaluate("!!G.mateDone"))
    await B.evaluate("NET.cancel()"); await B.wait_for_timeout(600); print('B 取り消し', await st(B), '部屋', {k:list(v) for k,v in (get('/g/'+room+'/turns/1') or {}).items()})
    # 2) 先に決定した B が眠る（もう check しない）→ A が決定して進めるか
    await B.evaluate("autoAll();commit()"); await B.wait_for_timeout(600); await B.evaluate("window.__fb=window.fbReq;window.fbReq=()=>Promise.reject(new Error('x'));0")
    await A.evaluate("autoAll();commit()"); await A.wait_for_timeout(300)
    for k in range(8): await A.evaluate("NET.check()"); await A.wait_for_timeout(300)
    print('B が眠ったまま、A は', await st(A)); print('B の画面', await st(B)); print(errs)
    # 3) B の剣客が全員いない → 次の巡で自動で決定するか
    await B.evaluate("window.fbReq=window.__fb;NET.check()")
    for pg in (A,B): await pg.evaluate("window.OV=1")
    for _ in range(80):
        for pg in (A,B): await pg.evaluate("NET.check();if(G.asking&&G.fudaPend&&fudaMyTurn()){G.fSel=0;fudaPut()}else if(G.phase==='play')skipPlay()")
        await A.wait_for_timeout(300)
        if await A.evaluate("G.phase==='plan'&&G.st.turn===2") and await B.evaluate("G.st.turn===2&&G.phase==='plan'"): break
    print('2巡目', await st(A), await st(B))
    ids=await B.evaluate("G.mine.slice()")
    for pg in (A,B): await pg.evaluate("ids=>{ids.forEach(i=>{G.st.units[i].out=true;G.st.units[i].life=0});render()}",ids)
    await B.wait_for_timeout(4500); print('B 自動', await st(B), '取り消し可', await B.evaluate("NET.canCancel")); await B.screenshot(path='/tmp/none.png')
    print('部屋', list((get('/g/'+room+'/turns/2') or {}).get('commit',{})), errs); await b.close()
asyncio.run(main())
