# v737：協力で、相方だけの斬り合いのとき、相方と同じ画面が出て、相方の「次へ」でいっしょに進むか　DUEL2=1 python3 tools/follow_test.py duel tosa coop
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
        for pg in (A,B): await pg.evaluate("DUELC.tosa=Object.keys(E.ROSTER).slice(+'%s',+'%s'+2);DUELC.mima=Object.keys(E.ROSTER).slice(0,2);0"%(os.environ.get('RO','2'),os.environ.get('RO','2'))+"")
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
    import time
    A.shots=set()
    for t in range(int(os.environ.get('TURNS','6'))):
        for pg in (A,B):
            await pg.evaluate("""(()=>{autoAll();commit();0})()""")
        t0=time.time(); last={}
        while time.time()-t0<int(os.environ.get('LIM','75')):
            done=0
            for nm,pg,ot in (('A',A,B),('B',B,A)):
                x=await pg.evaluate("""()=>{ if(G.phase==='plan'||G.st.over&&G.phase!=='play')return ['fin'];
                  const f=following(), o=document.getElementById('rsel');
                  if(!f){ if(G.asking&&G.fudaPend&&fudaMyTurn()){ if(G.fSel==null){fudaSel(1%G.fudaPend.hand.length);window.SW=Date.now();return ['手札を選んだ']} if(Date.now()-window.SW>1500){fudaPut();return ['手札を出した']} return ['手札']; }
                    if(o&&!o.dataset.ghost){ if(!window.RW){window.RW=Date.now();return ['結果札の窓']} if(Date.now()-window.RW>1500&&!o.classList.contains('go')){o.querySelectorAll('.c')[2].click();window.RW=0;return ['結果札をめくる']} return ['窓']; }
                    const b=document.querySelector('.jpw .rollbtn:not(.wait):not([disabled])'); if(b&&!G.asking){b.click();return ['ボタン '+b.textContent.trim()]}
                    const g=document.querySelector('.jpw .big.go:not([disabled])'); if(g){g.click();return ['次へを押した']} return ['']; }
                  return ['ついて行く', G.asking&&G.fudaPend?'相方の手札 on='+document.querySelectorAll('#jpop .fpick.on').length+'/'+document.querySelectorAll('#jpop .fpick').length:'', o?'結果札の窓 '+(o.classList.contains('go')?[...o.querySelectorAll('.c')].findIndex(c=>c.classList.contains('pick')):''):'', (document.querySelector('.jpw .big.go')||{}).textContent||'']; }""")
                if x[0]=='fin': done+=1
                k=' / '.join(x)
                if k!=last.get(nm) and k not in('','手札','窓'): print(f'T{t+1} {time.time()-t0:5.1f} {nm} {k}',flush=True)
                last[nm]=k
                if x[0]=='ついて行く':
                    key='hand' if 'on=1' in k else 'pick' if '結果札の窓' in k else None
                    if key and key not in A.shots: A.shots.add(key); await pg.screenshot(path=f'/tmp/f_{key}_follow.png'); await ot.screenshot(path=f'/tmp/f_{key}_own.png')
            if done==2: break
            await A.wait_for_timeout(120)
            for pg in (A,B): await pg.evaluate("NET.check();0")
        a=await A.evaluate("G.st.turn+' '+G.st.units.map(u=>u.i+'/'+u.life+(u.out?'x':'')).join()"); bb=await B.evaluate("G.st.turn+' '+G.st.units.map(u=>u.i+'/'+u.life+(u.out?'x':'')).join()"); print('T',t+1,'same' if a==bb else 'DIFF',a,errs[:2],flush=True)
        if await A.evaluate("!!G.st.over"): break
    await b.close()
asyncio.run(main())
