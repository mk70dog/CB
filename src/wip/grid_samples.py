import asyncio
exec(open('/tmp/me1.py').read().split("W=[(")[0])
JS="""m=>{const bl=document.querySelector('#board #bl'),p=bl.querySelector('path'),st=G.st,u=st.units[G.sel],fl=G.floor;
 const ids=[...bl.children].find(x=>x.tagName==='g'&&x.textContent.includes('AO11')&&x.querySelectorAll('text').length>100)||[...bl.children].find(x=>x.querySelectorAll&&x.querySelectorAll('text').length>100);
 if(m==='none'){p.remove();ids&&ids.remove();const g=bl.querySelector('.unit[data-id="'+G.sel+'"]');g.outerHTML=counterSVG(u,u,{sel:false});document.querySelectorAll('.roster .seal.on').forEach(x=>x.classList.remove('on'));return}
 if(m==='reach'){const D=new Map([[u.i,0]]),q=[u.i];for(let h=0;h<q.length;h++){const d0=D.get(q[h]);if(d0>=4)continue;for(let d=0;d<6;d++){const t=E.stepTo(fl,q[h],d);if(!t||t[0]!==fl||D.has(t[1]))continue;D.set(t[1],d0+1);q.push(t[1])}}
  const c=[...D.keys()];p.setAttribute('d',c.map(i=>hexPath(i)).join(''));p.setAttribute('stroke','#c9bfa6');p.setAttribute('stroke-opacity','.75');p.setAttribute('fill','#e8c46a');p.setAttribute('fill-opacity','.07');
  if(ids)for(const t of [...ids.querySelectorAll('text')])if(!c.some(i=>E.idOf(i)===t.textContent))t.remove();return c.length}}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':1002,'height':630},device_scale_factor=2);pg.on('pageerror',lambda e:print('ERR',e))
    await pg.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=F,content_type='text/css'))
    await pg.goto('file:///home/claude/cb/index.html');await pg.wait_for_timeout(500)
    await pg.evaluate("newGame('mima',5,'teradaya');G.phase==='setup'&&deployDone();document.querySelector('#title').style.display='none';for(const [k,t] of [[3,'AJ8'],[4,'AI13'],[5,'AL8'],[6,'AK9'],[7,'AJ14'],[8,'AK13'],[9,'AM10']])for(let i=0;i<E.N;i++)if(E.idOf(i)===t)G.st.units[k].i=i;G.sel=4;G.floor=10")
    for n in('none','all','reach'):
      await pg.evaluate("G.scrollTo=true;render()");await pg.wait_for_timeout(500);
      r=await pg.evaluate(JS,n);
      if n=='none':await pg.evaluate("document.querySelectorAll('#board .unit').forEach(g=>0)")
      print(n,r);await pg.wait_for_timeout(200);await pg.screenshot(path=f'/tmp/hs_{n}.png')
    await b.close()
asyncio.run(main())
