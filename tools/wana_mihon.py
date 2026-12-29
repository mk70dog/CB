import asyncio, os
from playwright.async_api import async_playwright
CSS=open('/tmp/rg.css').read() if os.path.exists('/tmp/rg.css') else ''
JS=r"""(o)=>{const st=G.st,X=k=>13.5+36*k,Y=r=>28.5+31.1769*(r-.5);const near=(k,r)=>{let b=0,d=1e9;for(let i=0;i<E.N;i++){const h=E.HXI[19][i];if(!h.walk)continue;const q=Math.hypot(E.cx(i)-X(k),E.cy(i)-Y(r));if(q<d){d=q;b=i}}return b};
const P=[[6.6,17.6,0],[7.6,13.6,1],[14.6,13.6,3],[10.5,31,4],[9.5,30,4],[11.6,30,4],[8.6,31.6,4],[12.6,31.6,4],[10.4,32.6,4]];if(o.pos)Object.assign(P,o.pos);st.units.forEach((u,k)=>{u.fl=19;u.i=near(P[k][0],P[k][1]);u.dir=P[k][2]});
st.deploy={tosa:[],mima:[]};for(let i=0;i<E.N;i++){const h=E.HXI[19][i];if(!h.walk)continue;(h.name==='表の通り'?st.deploy.mima:st.deploy.tosa).push(i)}
G.floor=19;G.sel=o.play?1:0;G.pick=false;if(!o.play)st.deploy.tosa=[];G.zoom=o.z||G.zoom;render();
const I={ // 絵（まん中が 0,0・およそ 34×30）
dobu:'<g transform="rotate(-16)"><rect x="-15" y="-5" width="30" height="10" rx="1" fill="#a9763f" stroke="#2a1a0c" stroke-width="1.6"/><path d="M-11 -1h20M-9 2h17" stroke="#6b4520" stroke-width="1"/></g><path d="M8 -13q7 1 6 8M14 -5l-4 -1M14 -5l2 -4" fill="none" stroke="#ffd34d" stroke-width="2"/>',
nawa:'<path d="M0 -15V-6" stroke="#d9b777" stroke-width="3.4"/><ellipse cx="0" cy="3" rx="12" ry="9" fill="none" stroke="#2a1a0c" stroke-width="5.6"/><ellipse cx="0" cy="3" rx="12" ry="9" fill="none" stroke="#d9b777" stroke-width="3.2" stroke-dasharray="4 1.4"/><rect x="-4" y="-9" width="8" height="6" rx="2" fill="#d9b777" stroke="#2a1a0c" stroke-width="1.2"/>',
yuka:'<path d="M-15 -11L15 -12L14 11L-14 12Z" fill="#17110b" stroke="#2a1a0c" stroke-width="1.6"/><path d="M-15 -11L-4 -11L-7 -2L-2 3L-9 12L-14 12ZM15 -12L6 -12L4 -5L9 1L5 11L14 11Z" fill="#9b7a4b" stroke="#2a1a0c" stroke-width="1.2"/>',
nezu:'<rect x="-14" y="-11" width="28" height="22" rx="2" fill="#b98a50" stroke="#2a1a0c" stroke-width="1.8"/><rect x="-10" y="-7" width="20" height="14" fill="#221a12"/><path d="M-10 -7l3.3 6l3.3 -6l3.4 6l3.4 -6l3.3 6l3.3 -6M-10 7l3.3 -6l3.3 6l3.4 -6l3.4 6l3.3 -6l3.3 6" fill="#dfe3e8" stroke="#555" stroke-width=".7"/>',
maki:[[-9,6],[0,6],[9,6],[-4.5,-2],[4.5,-2],[0,-10]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4.9" fill="#d2a468" stroke="#2a1a0c" stroke-width="1.4"/><circle cx="${x}" cy="${y}" r="2" fill="none" stroke="#8a5a2a" stroke-width="1"/>`).join('')+'<path d="M12 -2q6 -6 2 -12" fill="none" stroke="#d9b777" stroke-width="2.2"/>',
to:'<g transform="rotate(14)"><rect x="-9" y="-14" width="18" height="27" fill="#c0783a" stroke="#2a1a0c" stroke-width="1.8"/><path d="M-9 -5H9M-9 4H9M0 -14V13" stroke="#6b3d16" stroke-width="1.2"/></g><path d="M-14 -7l-3 -3M-15 1h-4" stroke="#ffd34d" stroke-width="2"/>'};
const T=[['dobu','どぶ板','どぶ',10.5,17.6,'板'],['nawa','井戸の縄','路地・井戸端',11.5,9,'縄'],['yuka','落とし床','家の中',7.5,17.2,'床'],['nezu','大鼠取り','米びつ',6.2,14.2,'鼠'],['maki','薪の山','路地の壁',11.5,20.5,'薪'],['to','倒れる戸','家の戸',9,25.1,'戸']];
const sv=document.querySelector('#board svg')||document.querySelector('image.mapimg').closest('svg'),g=document.createElementNS('http://www.w3.org/2000/svg','g');let h='';
const bin=(k,r,lab,c)=>{const i=near(k,r),x=E.cx(i),y=E.cy(i);return `<g transform="translate(${x} ${y})"><rect x="-14" y="-12" width="28" height="22" rx="2" fill="#05080f" opacity=".5" transform="translate(2 3)"/><rect x="-14" y="-12" width="28" height="22" rx="2" fill="#b98a50" stroke="#2a1a0c" stroke-width="1.8"/><path d="M-14 -5H14M-14 3H14" stroke="#7d5528" stroke-width="1"/><rect x="-5" y="-12" width="10" height="4" fill="#7d5528"/>${lab?`<circle cx="13" cy="-13" r="9" fill="${c}" stroke="#1a120a" stroke-width="1.4"/><text x="13" y="-9" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1a120a">${lab}</text>`:''}</g>`};
const own=o.own!==false;h+=bin(14.9,14.4,own?'金':'','#ffd34d')+bin(6.2,22.5,own?'空':'','#cfc8ba');if(!own||o.style!=='a')h+=bin(6.2,14.2,'','');
if(own)for(const [k,n,w,a,b,c] of T){if(o.play&&k==='nezu')continue;const i=near(a,b),x=k==='to'?X(9):E.cx(i),y=E.cy(i),on=o.hot===k;
 if(o.style==='a')h+=`<g transform="translate(${x} ${y})">${on?'<circle r="24" fill="#ffd34d" opacity=".35"/>':''}<circle r="19.5" fill="#1a120a" opacity=".38" stroke="#ffd34d" stroke-width="${on?3.4:1.8}" stroke-dasharray="${on?'':'5 3'}"/>${I[k]}</g>`;
 else h+=`<g transform="translate(${x} ${y})"><circle r="16" fill="${on?'#a3201a':'#241a12'}" stroke="#ffd34d" stroke-width="2.6"/><text y="7" text-anchor="middle" font-size="20" font-weight="900" fill="#ffe6ae" style="font-family:'Reggae One'">${c}</text></g>`;}
if(o.zone){for(let i=0;i<E.N;i++){const z=E.HXI[19][i];if(z.walk&&z.name==='どぶ板')h=`<circle cx="${E.cx(i)}" cy="${E.cy(i)}" r="13" fill="#ffd34d" opacity=".30"/>`+h}}
if(o.extra)h+=o.extra.replace(/@(\w+)@/g,(m,k)=>I[k]).replace(/\{([\d.]+),([\d.]+)\}/g,(m,a,b)=>{const i=near(+a,+b);return `translate(${E.cx(i)} ${E.cy(i)})`});
g.innerHTML=h;const pc=[...sv.children].find(c=>c.querySelector&&c.querySelector('[data-u],.unit'));sv.appendChild(g);
if(own&&!o.play){const hint=document.querySelector('#panel .hint');hint.innerHTML='罠を選んで、<b>光っているマス</b>をタップすると、そこへ移ります。6つとも、始めるまで何度でも動かせます。';const d=document.createElement('div');
 d.innerHTML='<div style="display:flex;gap:6px;margin:8px 0"><button class="tb">駒</button><button class="tb on">罠</button></div><div class="tg">'+T.map(([k,n,w])=>`<button class="tr ${o.hot===k?'on':''}"><svg viewBox="-20 -18 40 34" width="30" height="27" style="flex:none">${I[k]}</svg><span><b>${n}</b><small>${w}</small></span></button>`).join('')+'</div><div class="tb2"><b>米びつの中身</b><div><span>桶屋<i style="background:#d8dde3">鼠</i></span><span>お艶<i style="background:#ffd34d">金</i></span><span>婆さん<i style="background:#cfc8ba">空</i></span></div><small>米びつをタップすると、中身が入れ替わる</small></div>';hint.after(d);[...document.querySelectorAll('#panel .inkbtns button')].slice(0,2).forEach(b=>b.remove());document.querySelector('#panel .inkbtns button').innerHTML='罠を最初の場所に戻す';
 const s=document.createElement('style');s.textContent=`.tb{flex:1;padding:9px 0;border-radius:10px;border:1px solid #4a4234;background:#1c1a18;color:#e9dfc8;font-weight:800;font-size:16px}.tb.on{border:2px solid #ffd34d!important;color:#1a120a!important;background:#ffd34d!important}.tg{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:6px}.tr{display:flex;align-items:center;gap:3px;padding:8px 3px;border-radius:10px;border:1px solid #4a4234;background:#241f1a;color:#f2e8d2;text-align:left}.tr.on{border:2px solid #ffd34d;background:#3a2d14}.tr b{display:block;font-size:13.5px;white-space:nowrap}.tr small{display:block;font-size:11.5px;line-height:1.3;color:#c9bea6;white-space:nowrap}.tb2{margin-top:8px;padding:8px;border-radius:10px;background:#1a1714;color:#f2e8d2;font-size:14px}.tb2 div{display:flex;justify-content:space-between;margin:6px 0 4px}.tb2 i{font-style:normal;display:inline-block;margin-left:4px;width:22px;height:22px;line-height:22px;border-radius:50%;text-align:center;color:#1a120a;font-weight:900}.tb2 small{color:#c9bea6}`;document.head.appendChild(s)}
document.querySelector('#floors').querySelectorAll('button').forEach(b=>{if(/一階|二階/.test(b.textContent))b.remove()});
if(o.band){const r=(document.querySelector('#boardwrap')||sv).getBoundingClientRect(),q=document.createElement('div'),pn=document.querySelector('#panel').getBoundingClientRect();q.id='boxsplash';q.className=o.band[2]||'hit';q.innerHTML=`<b>${o.band[0]}</b><p>${o.band[1]}</p>`;Object.assign(q.style,{left:r.left+'px',width:(pn.left>r.left+100?Math.min(r.right,pn.left):r.right)-r.left+'px',top:r.top+r.height*.12+'px'});document.body.appendChild(q)}
const f=o.see||[10.5,17],i=near(f[0],f[1]);const w=[...document.querySelectorAll('*')].find(e=>e.scrollHeight>e.clientHeight+30&&e.contains(sv)&&/auto|scroll/.test(getComputedStyle(e).overflowY));if(w){const m=sv.getScreenCTM(),pt=m.a*E.cy(i)+m.f,c=w.getBoundingClientRect();w.scrollTop+=pt-(c.top+c.height*.5);w.scrollLeft+=m.a*E.cx(i)+m.e-(c.left+c.width*.36)}
return G.zoom}"""
async def shot(b,nm,w,h,o,side='tosa',pre=''):
  g=await b.new_page(viewport={'width':w,'height':h},device_scale_factor=2); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
  await g.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=CSS,content_type='text/css'))
  await g.goto('file://'+os.path.abspath('index.html')); await g.wait_for_timeout(800)
  await g.evaluate(f"scAI('ai');scStart('{side}','sannin');0"); await g.wait_for_timeout(600)
  if o.get('play'): await g.evaluate("deployDone();0"); await g.wait_for_timeout(400)
  z=await g.evaluate(JS,o); await g.wait_for_timeout(500); await g.screenshot(path=f'/tmp/p/{nm}.png'); print(nm,z,er); await g.close()
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    import json,sys
    for a in json.load(open('/tmp/p/shots.json')): await shot(b,*a)
    await b.close()
if __name__=='__main__': asyncio.run(m())
