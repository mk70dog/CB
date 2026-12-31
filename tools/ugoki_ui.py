# v918：同じ手で「前へ」と「斬る」が重なったとき、勝負札を選ぶ画面の駒が、動いたあとの所にいるか。python3 tools/ugoki_ui.py 出す先
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1] if len(sys.argv)>1 else '/tmp'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(); ng=0
    for first in [0,1]: # 0＝2手目に重なる／1＝1手目から
      g=await b.new_page(viewport={'width':985,'height':619},device_scale_factor=1.4); er=[]; g.on('pageerror',lambda e:er.append(str(e)[:200]))
      await g.goto(f'file://{R}/index.html'); await g.wait_for_timeout(900); await g.evaluate("scAI('ai');scStart('tosa','serizawa');0"); await g.wait_for_timeout(600); await g.evaluate("deployDone();0"); await g.wait_for_timeout(600)
      await g.evaluate("""((one)=>{const st=G.st,L=E.L2I,by=n=>st.units.find(u=>u.short===n),T=by('戸面'),H=by('平山'),o=[];for(const k in st.wn.tr)st.wn.tr[k].dn=1;st.units.forEach((u,k)=>{if(u!==T&&u!==H&&!u.out)u.i=L('A'+'M'+(6+k))});
        Object.assign(T,{i:L('U9'),dir:5,stance:'中段',delay:0});Object.assign(H,{i:L('W10'),dir:4,stance:'下段',delay:0});for(const[a,b]of[['U10','V10'],['U11','V10'],['U11','V11'],['U12','V11']]){const x=L(a),y=L(b);o.push('0:'+Math.min(x,y)+':'+Math.max(x,y))}st.open=o;st.kd&&(st.kd.tosa=Object.fromEntries(o.map(k=>[k,1])));
        const P={[H.id]:one?[{c:'thrust'}]:[{c:'cut',t:'逆袈裟'}]};E.aiTeam=()=>P;E.aiSmart=(s,u)=>P[u.id]||[{c:'wait'}];G.plans[T.id]=one?[{c:'fwd',s:'r'}]:[{c:'wait'},{c:'fwd',s:'r'}];G.zoom=2;render();commit()})(%d)"""%first)
      for _ in range(60):
        await g.wait_for_timeout(200)
        if await g.evaluate("!!G.asking"): break
      await g.wait_for_timeout(900); r=await g.evaluate("(()=>{const f=G.playFrame,T=G.st.units.find(u=>u.short==='戸面');return [!!G.asking,G.fudaPend&&G.fudaPend.seg,E.idOf(f.units[T.id].i),G.judgeLine&&E.idOf(G.judgeLine.b)]})()"); await g.screenshot(path=f'{O}/ugoki{first}.png')
      ok=r[0] and r[2]=='U10' and r[3]=='U10' and not er; ng+=not ok; print('○' if ok else '×',r,er)
      if r[0]:
        await g.evaluate("G.fSel=0;fudaPut()")
        for _ in range(80):
          await g.wait_for_timeout(200); s=await g.evaluate("[G.phase,!!G.asking]")
          if s[1]: await g.evaluate("G.fudaPend&&fudaMyTurn()&&(G.fSel=0,fudaPut())")
          else: await g.evaluate("G.phase==='play'&&skipPlay()")
          if s[0]!='play': break
        ok=s[0]!='play' and not er; ng+=not ok; print('○' if ok else '×','巡の終わりまで',s,er)
      await g.close()
    print('だめ',ng); await b.close()
asyncio.run(m())
