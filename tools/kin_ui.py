# v904：金を持った用心棒の画面（用心棒の側・浪人の側で見える・見えない）。python3 tools/kin_ui.py 出す先
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1] if len(sys.argv)>1 else '/tmp'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for sd in ['tosa','mima']:
      g=await b.new_page(viewport={'width':1180,'height':820},device_scale_factor=1.2); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
      await g.goto(f'file://{R}/index.html'); await g.wait_for_timeout(900); await g.evaluate(f"scAI('ai');scStart('{sd}','sannin');0"); await g.wait_for_timeout(600); await g.evaluate("deployDone();0"); await g.wait_for_timeout(500)
      print(sd,await g.evaluate("""(()=>{const st=G.st,L=E.L2I,P=['T6','Q11','R3','AP20','Y12','AP2','AP4','AP6','AP8'];st.units.forEach((u,k)=>{u.i=L(P[k])});st.units[0].dir=1;st.wn.box.forEach(b=>b.op=1);st.wn.got=1;st.wn.tr={};st.wn.at=G.me==='tosa'?L('T6'):null;if(G.me==='mima'){st.wn.by=0;st.units[0].norun=true;st.wn.kn={by:null,at:null}}else st.wn.kn={by:null,at:L('T6')};G.sel=G.me==='tosa'?0:4;G.pick=true;render();const tb=[...document.querySelectorAll('button')].find(b=>/^向き・他/.test(b.textContent.trim()));if(tb)tb.click();return [wnGoal(st),document.body.innerHTML.includes('r_k41')].join(' / ')})()"""))
      if sd=='tosa':
        await g.evaluate("""(()=>{const st=G.st,P={};st.units.forEach(u=>P[u.id]=[{c:u.id?'wait':'saga'}]);E.resolveTurn(st,P,{react:()=>null});st.units.forEach(u=>G.plans[u.id]=[]);render()})()"""); await g.wait_for_timeout(400); print(await g.evaluate("wnGoal(G.st)+' '+G.st.units[0].stance+' 構え札 '+[...document.querySelectorAll('.card,.cbtn,button')].filter(b=>/構える/.test(b.textContent)&&b.offsetParent&&!b.disabled).length"))
      else: # 見えるとき
        await g.screenshot(path=f'{O}/kin_mima0.png'); await g.evaluate("(()=>{const st=G.st;st.units[0].i=E.L2I('Y9');for(let d=0;d<6;d++){st.units[4].dir=d;if(E.visibleTo(st,'mima').has(0))break}st.wn.kn={by:0,at:null};render()})()"); await g.wait_for_timeout(300); print(await g.evaluate("wnGoal(G.st)"))
      await g.screenshot(path=f'{O}/kin_{sd}.png'); print('エラー',er)
    await b.close()
asyncio.run(m())
