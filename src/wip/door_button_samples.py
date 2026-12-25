import asyncio
exec(open('/tmp/me1.py').read().split("W=[(")[0])
JS="""(mode)=>{const fl=3,L=edgeList(fl).filter(e=>e.t==='shoji'||e.t==='door'),S=E.S,C={shoji:'#7fc4ff',door:'#ff9a3c'};const seg=e=>{const x=E.cx(e.i),y=E.cy(e.i);return[-30,30].map(t=>{const r=(e.d*60+t)*Math.PI/180;return[x+S*Math.cos(r),y+S*Math.sin(r)]})};
 let g='';const line=(a,b,c,w)=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="#000" stroke-opacity=".55" stroke-width="${w+4}"/><line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="${c}" stroke-width="${w}"/>`;
 // つながった戸をまとめる
 const comp=[],seen=new Set();const near=(e,f)=>e.t===f.t&&seg(e).some(p=>seg(f).some(q=>Math.hypot(p[0]-q[0],p[1]-q[1])<2));L.forEach((e,i)=>{if(seen.has(i))return;const c=[],q=[i];seen.add(i);while(q.length){const k=q.pop();c.push(L[k]);L.forEach((f,j)=>{if(!seen.has(j)&&near(L[k],f)){seen.add(j);q.push(j)}})}comp.push(c)});
 if(mode==='a')for(const e of L){const p=seg(e);g+=line(p[0],p[1],C[e.t],3.6)}
 else {const md=MAPDATA['f'+(fl+1)];let G2=md.G.filter(q=>q[0]==='shoji'||q[0]==='door').map(q=>q.slice(0,5));
  // 同じ向きで続いている線は1本に
  let ch=true;while(ch){ch=false;for(let a=0;a<G2.length&&!ch;a++)for(let b=a+1;b<G2.length&&!ch;b++){const A=G2[a],B=G2[b];if(A[0]!==B[0])continue;const h=Math.abs(A[2]-A[4])<1,h2=Math.abs(B[2]-B[4])<1;if(h!==h2)continue;const k=h?2:1,m=h?1:2;if(Math.abs(A[k]-B[k])>4)continue;const a0=Math.min(A[m],A[m+2]),a1=Math.max(A[m],A[m+2]),b0=Math.min(B[m],B[m+2]),b1=Math.max(B[m],B[m+2]);if(b0>a1+3||a0>b1+3)continue;const N=[A[0],0,0,0,0];N[k]=N[k+2]=A[k];N[m]=Math.min(a0,b0);N[m+2]=Math.max(a1,b1);G2.splice(b,1);G2[a]=N;ch=true}}
  for(const q of G2){const t=q[0];g+=line([q[1],q[2]],[q[3],q[4]],C[t],4.6)}
  if(mode==='c')for(const q of G2){const t=q[0],mx=(q[1]+q[3])/2,my=(q[2]+q[4])/2,s=t==='shoji'?'襖':'戸';g+=`<g transform="translate(${mx} ${my})"><rect x="-10" y="-10" width="20" height="20" rx="4" fill="#14110d" stroke="${C[t]}" stroke-width="1.8"/><text y="5" text-anchor="middle" font-size="13" font-weight="700" fill="${C[t]}">${s}</text></g>`}}
 const v=document.querySelector('#board'),bl=v.querySelector('#bl')||v,n=document.createElementNS('http://www.w3.org/2000/svg','g');n.setAttribute('stroke-linecap','round');n.setAttribute('pointer-events','none');n.innerHTML=g;bl.insertBefore(n,bl.querySelector('.unit'));
 const T=[...document.querySelectorAll('#floors button')].find(b=>b.title==='地形'),N=T.cloneNode(true);N.className='on';N.title='戸';N.querySelector('small').textContent='襖・戸';N.querySelector('svg').innerHTML='<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M12 4v16M7.5 4v16M16.5 4v16M3 12h9"/>';T.after(N);return [L.length,comp.length]}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for m in 'abc':
      pg=await b.new_page(viewport={'width':1002,'height':630},device_scale_factor=2);pg.on('pageerror',lambda e:print('ERR',e))
      await pg.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=F,content_type='text/css'))
      await pg.goto('file:///home/claude/cb/index.html');await pg.wait_for_timeout(500)
      await pg.evaluate("newGame('tosa',5,'yagi');document.querySelector('#title').style.display='none';deployDone()");await pg.wait_for_timeout(300)
      await pg.evaluate("(()=>{const w=document.querySelector('#boardwrap'),s=document.querySelector('#board').getScreenCTM(),B=w.getBoundingClientRect();let i=0;for(;i<E.N;i++)if(E.idOf(i)==='N10')break;w.scrollLeft+=E.cx(i)*s.a+s.e-(B.left+400);w.scrollTop+=E.cy(i)*s.d+s.f-(B.top+290)})()");await pg.wait_for_timeout(200)
      print(m,await pg.evaluate(JS,m));await pg.wait_for_timeout(200);await pg.screenshot(path=f'/tmp/omiya/dr_{m}.jpg',type='jpeg',quality=88);await pg.close()
    await b.close()
asyncio.run(main())
