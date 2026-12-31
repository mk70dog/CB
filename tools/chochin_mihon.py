# 豪商の道中：提灯の灯りと夜の暗さの見本（ア・イ・ウ・灯りなし）。python3 tools/chochin_mihon.py 出す先
import asyncio,sys,os
from playwright.async_api import async_playwright
O=sys.argv[1] if len(sys.argv)>1 else '/tmp'; R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
J=r"""((mode,on)=>{const st=G.st,L=E.L2I,P=['AF2','AK3','AG1','AT3','AM5','AN24','AW9'];st.units.forEach((u,k)=>{u.i=L(P[k])});const D=[1,1,1,4,3,3,3];st.units.forEach((u,k)=>u.dir=D[k]);
 const LAMP=[[12.2,8.55],[41.8,8.55],[51.3,13.6],[8.35,24],[8.35,42.5],[24.2,49.5],[32.8,49.5],[46.7,37],[51.3,41],[59.8,8.55]];
 window.__o=window.__o||partsSVG;const W=i=>E.inFl(7,i)&&E.HXI[7][i]&&E.HXI[7][i].walk,out=i=>/縄手|新橋|四条|路地|大和橋|小橋|白川|縁側|稲荷/.test((E.HXI[7][i]||{}).name||''),
 ring=(i,n)=>{const S=new Set([i]),f=Object.assign({},st.units[1],{i,fl:7});for(let d=0;d<6;d++){f.dir=d;for(let j=0;j<E.N;j++)if(j!==i&&W(j)&&E.dist(i,j)<=n&&E.canSee(f,7,j))S.add(j)}return S};
 const cen=LAMP.map(([a,b])=>{let q=-1,m=1e9;for(let i=0;i<E.N;i++)if(W(i)&&out(i)){const d=Math.hypot(E.cx(i)-a*18-13.5+13.5,E.cy(i)-b*31.18);if(d<m){m=d;q=i}}return q});
 const ho=st.units[1],Lit=on?ring(ho.i,6):new Set(),eav=new Set();cen.forEach(i=>ring(i,2).forEach(j=>out(j)&&eav.add(j)));const near=new Set();[0,1,2].forEach(k=>ring(st.units[k].i,2).forEach(j=>near.add(j)));
 const hex=(i,k=1.02)=>{const x=E.cx(i),y=E.cy(i),r=20.8*k;return 'M'+[0,1,2,3,4,5].map(n=>{const a=Math.PI/6+n*Math.PI/3;return (x+r*Math.cos(a)).toFixed(1)+' '+(y+r*Math.sin(a)).toFixed(1)}).join('L')+'Z'},path=(S,k)=>[...S].map(i=>hex(i,k)).join('');
 const all=[];for(let i=0;i<E.N;i++)if(W(i)&&out(i))all.push(i);const dark=all.filter(i=>!Lit.has(i)&&!near.has(i)&&!eav.has(i)),x=E.cx(ho.i),y=E.cy(ho.i),R=36*6.4;
 let h='<defs><filter id="cf" x="-5%" y="-5%" width="110%" height="110%"><feGaussianBlur stdDeviation="9"/></filter><clipPath id="co"><path d="'+path(all,1.0)+'"/></clipPath><radialGradient id="cg" gradientUnits="userSpaceOnUse" cx="'+x+'" cy="'+y+'" r="'+R+'"><stop offset="0" stop-color="#ffcf7a" stop-opacity=".66"/><stop offset=".45" stop-color="#f5b155" stop-opacity=".27"/><stop offset="1" stop-color="#e09a40" stop-opacity="0"/></radialGradient><clipPath id="cc"><path d="'+path(Lit)+'"/></clipPath></defs>';
 if(mode==='ア')h+=(on?'<circle cx="'+x+'" cy="'+y+'" r="'+R+'" fill="url(#cg)" clip-path="url(#cc)"/>':'')+'<g clip-path="url(#co)"><path d="'+path(dark,1.12)+'" fill="#04060c" fill-opacity=".62" filter="url(#cf)"/></g>';
 if(mode==='イ')h+=on?'<circle cx="'+x+'" cy="'+y+'" r="'+R+'" fill="url(#cg)" clip-path="url(#cc)"/>':'';
 if(mode==='ウ')h+='<path d="'+path(Lit,.97)+'" fill="#f0b45a" fill-opacity=".26"/>';
 if(on)h+='<image href="parts/chochin_on.png" x="'+(x+13)+'" y="'+(y-34)+'" width="22" height="30" preserveAspectRatio="xMidYMid meet"/>';
 const seeU=u=>Lit.has(u.i)||eav.has(u.i)||near.has(u.i);window.__v=window.__v||E.visibleTo;E.visibleTo=(s,sd)=>new Set(st.units.filter(u=>u.side!==sd&&seeU(u)).map(u=>u.id));
 window.partsSVG=(s,f)=>__o(s,f)+h;G.sel=1;G.pick=false;G.st.last={};G.zoom=1.45;render();const b=document.querySelector('#boardwrap');b.scrollTop=E.cy(L('AL3'))*1.45-b.clientHeight/2;b.scrollLeft=0;return st.units.filter(u=>u.side!==G.me&&seeU(u)).map(u=>u.short).join()+' 灯'+Lit.size+' 軒'+cen.map(E.idOf)})"""
async def m():
  async with async_playwright() as p:
    b=await p.chromium.launch(); g=await b.new_page(viewport={'width':1180,'height':820},device_scale_factor=1.4); er=[]; g.on('pageerror',lambda e:er.append(str(e)))
    await g.goto(f'file://{R}/index.html'); await g.wait_for_timeout(900); await g.evaluate("scAI('ai');scStart('tosa','dochu');0"); await g.wait_for_timeout(800); await g.evaluate("G.phase==='setup'&&deployDone();0"); await g.wait_for_timeout(500)
    for n,(k,on) in {'a':('ア',1),'i':('イ',1),'u':('ウ',1),'a_kesu':('ア',0)}.items():
      print(k,on,await g.evaluate(J+f"('{k}',{on})")); await g.wait_for_timeout(700); await g.screenshot(path=f'{O}/chochin_{n}.png')
    print(er); await b.close()
asyncio.run(m())
