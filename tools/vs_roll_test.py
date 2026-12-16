# 2台の対戦：相手が「振る」を押すまで、相手のサイコロを転がさないか（v210）。Firebase はまね
import asyncio, json, sys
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
    cur[ks[-1]]=val
MOCK="""window.fbReq=async(m,p,b)=>{const r=await window.pyFb(m,p,JSON.stringify(b===undefined?null:b));return JSON.parse(r)};window.fbRoom=()=>'x'.repeat(24);window.netKeyFromInput=()=>true;"""
async def main():
  async with async_playwright() as pw:
    b=await pw.chromium.launch(); pages=[]; errs=[]
    for k in range(2):
        pg=await b.new_page(viewport={'width':1180,'height':820}); pg.on('pageerror',lambda e:errs.append(str(e)))
        await pg.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body='',content_type='text/css'))
        async def fb(m,p,body):
            if m=='GET': return json.dumps(get(p))
            if m=='DELETE': return 'null'
            put(p,json.loads(body)); return 'null'
        await pg.expose_function('pyFb',fb)
        await pg.goto('file:///home/claude/cb/index.html'); await pg.wait_for_timeout(300); await pg.evaluate(MOCK); pages.append(pg)
    A,B=pages
    if 'coop' in sys.argv: await A.evaluate("openNet();netMode('coop');DUELC.map='yagi';DUELC.tosa=['okita','kondo','saito'];DUELC.mima=['izo','gensai'];coopKind('duel');coopSide('tosa');netMake()")
    elif 'duel' in sys.argv: await A.evaluate("openNet();netMode('vs');vsKind('duel');DUELC.map='sakura';DUELC.tosa=['okita','kondo'];DUELC.mima=['izo','gensai'];duelDraw();vsSide('mima');netMake()")
    else: await A.evaluate("openNet();netMode('vs');vsKind('omiya');vsSide('mima');netMake()"); await A.wait_for_timeout(600)
    room=await A.evaluate("NET.room"); await B.evaluate(f"$('#roomcode').value='{room}';netJoin()"); await B.wait_for_timeout(3500)
    print('sides',await A.evaluate("G&&G.me"),await B.evaluate("G&&G.me"))
    print('kind',await A.evaluate('G.st.kind+" "+(G.st.map||"")'),await B.evaluate('G.st.kind+" "+G.st.units.map(u=>u.short+u.side).join(",")'))
    # 斬り合いが起きるように、見廻組を龍馬のまわりに置く（2台とも同じに）
    pos=await A.evaluate("""(()=>{const st=G.st,r=st.units.find(u=>u.side==='tosa');const ms=st.units.filter(u=>u.side==='mima');let k=0;
      for(let d=0;d<6&&k<ms.length;d++){const j=E.NB[r.i*6+d];if(j<0||!E.HXI[r.fl][j].walk||st.units.some(u=>u.fl===r.fl&&u.i===j))continue;const m=ms[k++];m.fl=r.fl;m.i=j;m.dir=(d+3)%6;m.delay=0;m.armed=true;}
      return JSON.stringify(st.units.map(u=>[u.fl,u.i,u.dir,u.delay,u.armed]))})()""")
    await B.evaluate(f"(()=>{{const p={pos};G.st.units.forEach((u,k)=>{{[u.fl,u.i,u.dir,u.delay,u.armed]=p[k];}});render()}})()")
    waited=0; judged=0
    for t in range(6):
        for P in (A,B): await P.evaluate("autoAll();commit()")
        if t==0: print('coop',await A.evaluate("JSON.stringify([G.coop&&G.coop.kind,G.mine])"),await B.evaluate("JSON.stringify([G.coop&&G.coop.kind,G.mine,G.me])"))
        for k in range(4): await A.evaluate("NET.check()"); await B.evaluate("NET.check()"); await A.wait_for_timeout(200)
        for step in range(400):
            ph=[await P.evaluate("G.phase") for P in (A,B)]
            ov=[await P.evaluate("!!G.st.over") for P in (A,B)]
            if ph==["plan","plan"] or (all(ov) and "wait" not in ph and "play" not in ph):
                print(" break",step,ph,ov); break
            if step%5==0:
                for P in (A,B): await P.evaluate("NET.check()")
            for i,P in enumerate((A,B)):
                w=await P.evaluate("!!G.waitRoll")
                if w: waited+=1
                # 1台目は振るのを少し遅らせる（相手の画面が待つのを確かめる）
                if i==0 and step%4: continue
                c=await P.evaluate("(()=>{const b=[...document.querySelectorAll('#jpop button.rollbtn:not(.wait)')][0]; if(b){b.click();return 1} const n=[...document.querySelectorAll('#jpop button')].find(x=>/次へ/.test(x.textContent)&&!x.disabled); if(n){n.click();return 2} const d=document.getElementById('duel'); if(d){d.click();return 3} return 0})()")
                if c==1: judged+=1
            await A.wait_for_timeout(120)
        sa=await A.evaluate("JSON.stringify(G.st.units.map(u=>[u.i,u.wounds,!!u.out]))"); sb=await B.evaluate("JSON.stringify(G.st.units.map(u=>[u.i,u.wounds,!!u.out]))")
        if ph!=['plan','plan']:
            for P in (A,B): print(await P.evaluate("JSON.stringify({ph:G.phase,msg:G.netMsg,turn:G.st.turn,wr:G.waitRoll,ap:G.autoPend,rr:G.rollRemote,pi:G.playIdx,nd:typeof nextDie==='function'&&G.judge?nextDie():null,log:(LS&&LS.log||[]).slice(-6)})"))
        print('T',t, ph, 'same',sa==sb, 'rolls',judged,'waitseen',waited)
        if await A.evaluate("!!G.st.over"): break
    print('errors',errs); await b.close()
asyncio.run(main())
