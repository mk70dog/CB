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
            put(p,json.loads(body)); return 'null'
        await pg.expose_function('pyFb',fb)
        await pg.goto('file://'+__import__('os').path.abspath('index.html')); await pg.wait_for_timeout(300); await pg.evaluate(MOCK); pages.append(pg)
    A,B=pages
    await A.click("#tmenu button >> text=2台で遊ぶ"); await A.click("#net-mode >> text=協力（"); await A.wait_for_timeout(300)
    await A.screenshot(path='/tmp/smp60/ct_room.png')
    await A.click("#net-make button.go"); await A.wait_for_timeout(500)
    room=await A.evaluate("NET.room"); print('room',room, 'code shown',await A.evaluate("$('#net-code').textContent"))
    await B.evaluate(f"$('#roomcode').value='{room}';netJoin()"); await B.wait_for_timeout(3500)
    print('A mine',await A.evaluate("G && G.mine"))
    print('B mine',await B.evaluate("G.mine"),'side',await B.evaluate("G.me"))
    for t in range(3):
        await A.evaluate("autoAll();commit()"); await A.wait_for_timeout(300)
        await B.wait_for_timeout(4500); await B.screenshot(path=f'/tmp/smp60/ct_b{t}.png')
        await B.evaluate("autoAll();commit()")
        for k in range(6): await A.evaluate("NET.check()"); await B.evaluate("NET.check()"); await A.wait_for_timeout(250)  # 確かめを何度も（2度解かないか）
        if t==1:  # 決定して待っている間に1台目を読みこみ直す
            await A.wait_for_timeout(300); await A.evaluate("saveGame()"); await A.reload(); await A.wait_for_timeout(400); await A.evaluate(MOCK); await A.evaluate("resumeGame()"); await A.wait_for_timeout(300)
            print('A after reload: phase',await A.evaluate("G.phase"))
        for _ in range(30):
            await A.wait_for_timeout(500)
            pa=await A.evaluate("G.phase"); pb=await B.evaluate("G.phase")
            if pa in('play','plan') and pb in('play','plan') and await A.evaluate("G.st.turn")==t+2: break
        await A.evaluate("G.phase==='play'&&skipPlay()"); await B.evaluate("G.phase==='play'&&skipPlay()"); await A.wait_for_timeout(500)
        sa=await A.evaluate("JSON.stringify(G.st.units.map(u=>[u.fl,u.i,u.wounds,u.out]))"); sb=await B.evaluate("JSON.stringify(G.st.units.map(u=>[u.fl,u.i,u.wounds,u.out]))")
        print('turn',await A.evaluate("G.st.turn"),await B.evaluate("G.st.turn"),'same',sa==sb)
        if t==0:  # 2台目を読みこみ直して、続きから（v199）
            await B.evaluate("saveGame()"); await B.reload(); await B.wait_for_timeout(400); await B.evaluate(MOCK); await B.evaluate("resumeGame()"); await B.wait_for_timeout(500)
            print('B after reload: turn',await B.evaluate("G.st.turn"),'phase',await B.evaluate("G.phase"),'net',await B.evaluate("G.net"),'mine',await B.evaluate("G.mine"),'room',await B.evaluate("NET.room"))
    print('warn A',await A.evaluate('G.netWarn||""'),'B',await B.evaluate('G.netWarn||""'))
    await A.screenshot(path='/tmp/smp60/ct_a.png')
    print(errs); await b.close()
asyncio.run(main())
