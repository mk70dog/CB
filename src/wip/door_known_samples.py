import asyncio
exec(open('/tmp/me1.py').read().split("W=[(")[0])
from PIL import Image
JS="""(mode)=>{const at=t=>[...Array(E.N).keys()].find(i=>E.idOf(i)===t),st=G.st,U=st.units;
 [['芹沢','J11',5],['平山','K13',3],['平間','P13',2]].forEach(([n,c,d])=>{const u=U.find(x=>x.short===n);u.i=at(c);u.dir=d;u.delay=0});
 [['土方','H12',1],['山南','F11',1],['沖田','S11',4],['原田','N7',4]].forEach(([n,c,d])=>{const u=U.find(x=>x.short===n);u.i=at(c);u.dir=d});
 st.open=[];const op=(a,b)=>{const n=st.open.length;E.openShoji(st,3,at(a),at(b));return st.open.slice(n)};const nb=(a,rs)=>{const i=at(a);for(let d=0;d<6;d++){const j=E.NB[i*6+d];if(rs.includes(E.HXI[3][j].name)){const r=op(a,E.idOf(j));if(r.length)return r}}return[]};
 const SE=op('G12','H12'),H=nb('S11',['内玄関']),FA=nb('N7',['土間']).concat(nb('Q8',['内玄関'])),all=st.open.slice();E.useOpen(st);st.last={};noteSeen(st);G.pick=false;G.floor=3;
 const kind=k=>H.includes(k)?'h':FA.includes(k)?'f':'s';const dd=k=>k.split(':').slice(1).map(x=>Math.min(...U.slice(0,3).map(u=>E.dist(u.i,+x)))).join('/');
 render();const pp=openSVG;if(mode!=='now'){window.openSVG=null;openSVG=(s,fl)=>{const o=s.open;s.open=o.filter(k=>!FA.includes(k)&&(mode==='a'||!H.includes(k)));let r=pp(s,fl);
   if(mode!=='a'){s.open=o.filter(k=>H.includes(k));let q=pp(s,fl);if(mode==='b')q=q.replace(/<circle r="4.6" fill="#f0c75e" stroke="#2a1d12" stroke-width=".8"\\/>/g,'<circle r="4.6" fill="#14110d" stroke="#f0c75e" stroke-width="1" stroke-dasharray="1.8 1.2"/>').replace(/fill="#2a1d12">開/g,'fill="#f0c75e">音');
     else q=q.replace(/<circle r="4.6"/g,'<circle r="7" fill="none" stroke="#f0c75e" stroke-width=".9" opacity=".75"/><circle r="9.4" fill="none" stroke="#f0c75e" stroke-width=".7" opacity=".4"/><circle r="4.6"');r+=q}
   s.open=o;return r}}
 render();G.zoom*=1.55;render();scrollToHex(at('N10'));return {all:all.map(k=>dd(k)+' '+k.split(':').slice(1).map(x=>E.idOf(+x)).join('-')+kind(k)),vis:[...E.visibleTo(st,'tosa')]}}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for m in ('now','a','b','c'):
      pg=await b.new_page(viewport={'width':1002,'height':630},device_scale_factor=2);pg.on('pageerror',lambda e:print('ERR',e))
      await pg.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=F,content_type='text/css'))
      await pg.goto('file:///home/claude/cb/index.html');await pg.wait_for_timeout(500)
      await pg.evaluate("newGame('tosa',5,'yagi');document.querySelector('#title').style.display='none';deployDone()");await pg.wait_for_timeout(300)
      print(m,await pg.evaluate(JS,m));await pg.wait_for_timeout(300);await pg.screenshot(path=f'/tmp/omiya/dk_{m}.jpg',type='jpeg',quality=88);await pg.close()
    await b.close()
asyncio.run(main())
a=[Image.open(f'/tmp/omiya/dk_{n}.jpg') for n in ('now','a','b','c')];w,h=a[0].size;o=Image.new('RGB',(w*2+20,h*2+20))
[o.paste(x,((i%2)*(w+20),(i//2)*(h+20))) for i,x in enumerate(a)];o.resize((w,h+10)).save('/tmp/omiya/dk_all.png')
