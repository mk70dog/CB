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
        await pg.goto('file:///home/claude/cb/index.html'); await pg.wait_for_timeout(1800); await pg.evaluate(MOCK); pages.append(pg)
    A,B=pages
    await A.evaluate("COOP.mode='coop';COOP.kind='yagi';COOP.side='mima';COOP.opp='ai';COOP.h=[3,4];netCreateCoop()"); await A.wait_for_timeout(800)
    room=await A.evaluate("NET.room"); print('room',room)
    await B.evaluate(f"$('#roomcode').value='{room}';netJoin()"); await B.wait_for_timeout(3500)
    print('A',await A.evaluate("G.phase+' mine '+G.mine"),'B',await B.evaluate("G.phase+' mine '+G.mine"))
    cell=lambda c:f"(()=>{{for(let k=0;k<E.N;k++)if(E.idOf(k)==='{c}')return k}})()"
    await A.evaluate(f"G.sel=3;setupTap({cell('AJ17')});G.sel=4;setupTap({cell('AJ18')});deployDone()")
    await B.evaluate(f"G.sel=5;setupTap({cell('AJ10')});G.sel=6;setupTap({cell('K12')});G.sel=3;setupTap({cell('AJ5')});deployDone()")
    print('A local',await A.evaluate("G.st.units.slice(3).map(u=>u.short+E.idOf(u.i)).join(',')"))
    print('B local',await B.evaluate("G.st.units.slice(3).map(u=>u.short+E.idOf(u.i)).join(',')"))
    await A.evaluate("autoAll();commit()"); await B.evaluate("autoAll();commit()")
    for k in range(10): await A.evaluate("NET.check()"); await B.evaluate("NET.check()"); await A.wait_for_timeout(300)
    for pg in (A,B):
        for _ in range(100):
            if await pg.evaluate("G.st.turn>1&&G.phase!=='play'"): break
            await pg.evaluate("typeof skipPlay==='function'&&skipPlay()"); await pg.evaluate("NET.check()"); await pg.wait_for_timeout(200)
    print('A after',await A.evaluate("G.st.turn+' '+G.st.units.map(u=>u.short+E.idOf(u.i)).join(',')"))
    print('B after',await B.evaluate("G.st.turn+' '+G.st.units.map(u=>u.short+E.idOf(u.i)).join(',')"))
    print('warn',await A.evaluate("G.netWarn||''"),await B.evaluate("G.netWarn||''"),errs[:3])
    await b.close()
asyncio.run(main())
