# 罠の解説の小さなポップアップの見本（ゲーム本体は変えない）　python3 tools/wanatip_mihon.py 出す先
import asyncio, os, sys
from playwright.async_api import async_playwright
OUT=sys.argv[1]; css=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else ''
CSS="""<style id="wtcss">.wt{position:fixed;z-index:50;box-sizing:border-box;background:#f3e7cb;color:#2a1c10;border:2px solid #3a2614;border-radius:12px;box-shadow:0 5px 16px #000a;font-size:13.5px;line-height:1.5}
.wt b.n{font-size:16px;margin-right:6px}.wt .r{display:flex;gap:7px;margin-top:3px}.wt .r i{flex:none;font-style:normal;font-size:11.5px;font-weight:800;color:#fff4e0;background:#8a2a1c;border-radius:5px;padding:0 6px;height:19px;line-height:19px;margin-top:1px}.wt .x{position:absolute;right:7px;top:3px;font-size:18px;font-weight:800;color:#7a5a3a}
.wt .t{position:absolute;width:15px;height:15px;background:#f3e7cb;transform:rotate(45deg)}</style>"""
JS=r"""(o)=>{document.body.insertAdjacentHTML('beforeend',o.css);const T=o.T,d=document.createElement('div');d.className='wt';
 const rows=`<div class="r"><i>働く</i><span>${T[1]}</span></div><div class="r"><i>効き目</i><span>${T[2]}</span></div>`;
 const pt=(x,y)=>new DOMPoint(x,y).matrixTransform(document.querySelector('#board').getScreenCTM());
 const S=G.st.wn,i=S.tr[o.k].i,p=pt(o.k==='dobu'?391.5:E.cx(i),E.cy(i)),bw=document.querySelector('#boardwrap').getBoundingClientRect(),P=document.querySelector('#panel').getBoundingClientRect(),B=[...document.querySelectorAll('.wntr')].find(b=>b.classList.contains('on')).getBoundingClientRect();
 if(o.v==='ア'){d.innerHTML=`<b class="n">${T[0]}</b>${rows}<span class="x">×</span><div class="t" style="left:-9px;top:26px;border-left:2px solid #3a2614;border-bottom:2px solid #3a2614"></div>`;Object.assign(d.style,{width:'218px',padding:'7px 11px 9px',left:p.x+34+'px',top:p.y-36+'px'});if(p.x+34+218>P.left-6){d.style.left=p.x-30-218+'px';Object.assign(d.querySelector('.t').style,{left:'auto',right:'-9px',border:'0',borderRight:'2px solid #3a2614',borderTop:'2px solid #3a2614'})}}
 if(o.v==='イ'){d.innerHTML=`<b class="n">${T[0]}</b>${rows}<span class="x">×</span><div class="t" style="right:-9px;top:22px;border-right:2px solid #3a2614;border-top:2px solid #3a2614"></div>`;Object.assign(d.style,{width:'218px',padding:'7px 11px 9px',left:P.left-230+'px',top:B.top+B.height/2-32+'px'})}
 if(o.v==='ウ'){d.innerHTML=`<div style="display:flex;gap:10px;align-items:center"><svg viewBox="-23 -23 46 46" width="58" height="58" style="flex:none;background:#cdb88c;border-radius:8px">${wnImg('wana_'+o.k,WN_UI[o.k][2]*.85,WN_UI[o.k][3]*.85,0)}</svg><div><b class="n">${T[0]}</b>${rows}</div></div><span class="x">×</span>`;const w=330;Object.assign(d.style,{width:w+'px',padding:'8px 12px',left:(bw.left+P.left)/2-w/2+'px',top:bw.bottom-(innerHeight>innerWidth?165:108)+'px'})}
 document.body.appendChild(d)}"""
T={'nawa':['井戸の縄','踏んだとき','宙づり。仲間がすぐそばに来るか、4手たつまで動けない'],'yuka':['落とし床','踏んだとき','遅れ2']}
async def m():
  import json
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for v in 'アイウ':
      for nm,w,h in [('横',944,620),('縦',620,900)]:
        g=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=1.6); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
        await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=css,content_type='text/css'))
        await g.goto('file://'+os.path.abspath('index.html')); await g.wait_for_timeout(800)
        await g.evaluate("scAI('ai');scStart('tosa','sannin',5);0"); await g.wait_for_timeout(700)
        await g.evaluate("""(()=>{const id=s=>{const m=s.match(/^([A-Z]+)(\\d+)$/);let r=0;for(const c of m[1])r=r*26+c.charCodeAt(0)-64;return (r-1)*E.COLS+(+m[2]-1)};const p=E.wnGet(G.st.wn);p.t.maki=E.wnZones().maki.find(i=>E.idOf(i)==='S10');p.t.dobu=id('V11');p.t.nawa=id('P12');p.t.yuka=id('U8');p.t.to=E.wnDoors().findIndex(d=>E.idOf(d.i)==='M13');p.c=['nezu','kin','kara'];E.wnSet(G.st,p);wnPick('nawa')})();0""")
        await g.evaluate("(()=>{const m=G.st.wn.tr.maki.i,bw=document.querySelector('#boardwrap'),sv=document.querySelector('#board'),c=new DOMPoint(E.cx(m),E.cy(m)).matrixTransform(sv.getScreenCTM()),b=bw.getBoundingClientRect();bw.scrollBy(0,c.y-b.top-b.height*.62)})();0"); await g.wait_for_timeout(300)
        await g.evaluate(f"({JS})({json.dumps({'css':CSS,'v':v,'k':'nawa','T':T['nawa']})})"); await g.wait_for_timeout(200); await g.screenshot(path=f'{OUT}/tip_{v}_{nm}.png'); print(v,nm,er); await g.close()
    await b.close()
asyncio.run(m())
