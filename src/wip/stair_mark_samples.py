import asyncio
exec(open('/tmp/me1.py').read().split("W=[(")[0])
from PIL import Image
A=open('/home/claude/cb/app.js').read()
def rp(s,a,b): assert s.count(a)==1,(s.count(a),a[:60]); return s.replace(a,b)
C1="fill=\"#e3b341\" fill-opacity=\".14\" stroke=\"#e3b341\" stroke-width=\"1.6\" stroke-dasharray=\"4 3\"/>`;"
E1="fill=\"#e3b341\" fill-opacity=\".25\" stroke=\"#e3b341\" stroke-width=\"2\"/>`;"
AR="scale(${STSC.a})\"><path d="; LB="scale(${STSC.l})\"><rect"
V={'now':A}
a=rp(A,C1,"fill=\"#e3b341\" fill-opacity=\".06\" stroke=\"#e3b341\" stroke-opacity=\".4\" stroke-width=\"1.2\" stroke-dasharray=\"4 3\"/>`;")
a=rp(a,E1,"fill=\"#e3b341\" fill-opacity=\".1\" stroke=\"#e3b341\" stroke-opacity=\".5\" stroke-width=\"1.4\"/>`;")
a=rp(a,AR,"scale(${STSC.a})\" opacity=\".6\"><path d=");V['a']=rp(a,LB,"scale(${STSC.l})\" opacity=\".6\"><rect")
b=rp(A,"{ for (const i of ST.cells) s += `<path d=\"${hexPath(i)}\" "+C1,"{ s += `<path d=\"${outline([...ST.cells, ...ents])}\" fill=\"none\" stroke=\"#e3b341\" stroke-opacity=\".45\" stroke-width=\"1.4\"/>`;")
b=rp(b,"s += `<path d=\"${hexPath(ent, .9)}\" "+E1,"")
b=rp(b,AR,"scale(${STSC.a * .85})\" opacity=\".65\"><path d=");V['b']=rp(b,LB,"scale(${STSC.l})\" opacity=\".65\"><rect")
c=rp(A,"{ for (const i of ST.cells) s += `<path d=\"${hexPath(i)}\" "+C1,"{")
c=rp(c,"s += `<path d=\"${hexPath(ent, .9)}\" "+E1,"")
c=rp(c,AR,"scale(${STSC.a * .85})\" opacity=\".6\"><path d=");V['c']=rp(c,LB,"scale(${STSC.l})\" opacity=\".6\"><rect")
def mk(s):
  async def h(r): await r.fulfill(body=s,content_type='application/javascript')
  return h
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for k,src in V.items():
      ctx=await b.new_context(viewport={'width':1002,'height':630},device_scale_factor=2,service_workers='block');pg=await ctx.new_page();pg.on('pageerror',lambda e:print('ERR',e))
      await pg.route('https://fonts.googleapis.com/**',lambda r:r.fulfill(body=F,content_type='text/css'))
      await pg.route('**/app.js*',mk(src))
      await pg.goto('file:///home/claude/cb/index.html');await pg.wait_for_timeout(500)
      await pg.evaluate("newGame('mima',5);document.querySelector('#title').style.display='none';deployDone()");await pg.wait_for_timeout(300)
      await pg.evaluate("(()=>{let i=0;for(;i<E.N;i++)if(E.idOf(i)==='AI12')break;scrollToHex(i)})()");await pg.wait_for_timeout(300)
      await pg.screenshot(path=f'/tmp/omiya/st_{k}.jpg',type='jpeg',quality=88);await ctx.close()
    await b.close()
asyncio.run(main())
a=[Image.open(f'/tmp/omiya/st_{n}.jpg') for n in V];w,h=a[0].size;o=Image.new('RGB',(w*2+20,h*2+20))
[o.paste(x,((i%2)*(w+20),(i//2)*(h+20))) for i,x in enumerate(a)];o.resize((w,h+10)).save('/tmp/omiya/st_all.png')
