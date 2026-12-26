import asyncio,math,random
from playwright.async_api import async_playwright
N=['皮一枚','肉まで','骨まで'];K='皮肉骨'
W,H=558,780
def slash(x0,y0,x1,y1,w,seed):
    r=random.Random(seed);n=26;L=[];R=[];dx,dy=x1-x0,y1-y0;l=math.hypot(dx,dy);nx,ny=-dy/l,dx/l
    for k in range(n+1):
        t=k/n;b=math.sin(math.pi*t**.62)**.9*w*(1-.35*t);c=18*math.sin(math.pi*t)
        x,y=x0+dx*t+nx*c,y0+dy*t+ny*c;a=b*(.5+r.random()*.10);d=b*(.5+r.random()*.10)
        L.append((x+nx*a,y+ny*a));R.append((x-nx*d,y-ny*d))
    return 'M'+' L'.join(f'{x:.1f} {y:.1f}' for x,y in L+R[::-1])+'Z'
def frame(c,c2=None): return f'<rect x="24" y="24" width="{W-48}" height="{H-48}" rx="14" fill="none" stroke="{c}" stroke-width="6"/><rect x="38" y="38" width="{W-76}" height="{H-76}" rx="8" fill="none" stroke="{c2 or c}" stroke-width="2"/>'
def A(t):
    S=[[(110,560,450,150)],[(90,500,400,120),(170,600,475,230)],[(80,440,350,110),(110,580,455,165),(215,625,480,300)]][t];w=[26,34,42][t]
    g=f'<rect width="{W}" height="{H}" fill="#efe4cb"/><rect width="{W}" height="{H}" filter="url(#pp)" opacity=".28"/>'+frame('#1a1510')
    for k,q in enumerate(S): g+=f'<path d="{slash(*q,w+10,k+t*5)}" fill="#a3201a" transform="translate(9 10)"/><path d="{slash(*q,w,k+t*5)}" fill="#1a1510"/>'
    r=random.Random(t+3)
    for _ in range([2,7,16][t]): x,y,z=r.uniform(90,470),r.uniform(120,620),r.uniform(3,[5,9,13][t]);g+=f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{z:.1f}" ry="{z*1.35:.1f}" fill="#a3201a" transform="rotate(35 {x:.0f} {y:.0f})"/>'
    return g+f'<text x="{W/2}" y="700" text-anchor="middle" font-family="Yuji" font-size="60" letter-spacing="8" fill="#1a1510">{N[t]}</text>'
def B(t):
    base,ln=[('#2d4a5e','#8fb0bf'),('#8a4a1e','#e0a562'),('#7a1712','#dc7a5c')][t]
    if t==0: pat='<pattern id="p" width="72" height="36" patternUnits="userSpaceOnUse">'+''.join(f'<g fill="{base}" stroke="{ln}" stroke-width="2.4">'+''.join(f'<circle cx="{x}" cy="{y}" r="{r}"/>' for r in (35,26,17,8))+'</g>' for y,xs in ((18,(0,72)),(36,(36,)),(54,(0,72)),(72,(36,))) for x in xs)+'</pattern>'
    elif t==1:
        a=40;h=a*math.sqrt(3);seg=''
        def tri(p,q,r):
            c=((p[0]+q[0]+r[0])/3,(p[1]+q[1]+r[1])/3);return ''.join(f'M{u[0]:.1f} {u[1]:.1f}L{v[0]:.1f} {v[1]:.1f}' for u,v in ((p,q),(q,r),(r,p),(p,c),(q,c),(r,c)))
        P=lambda i,j:(i*2*a+(a if j%2 else 0),j*h)
        for j in range(-1,3):
            for i in range(-1,3):
                if j%2==0: seg+=tri(P(i,j),P(i+1,j),P(i,j+1))+tri(P(i,j+1),P(i+1,j+1),P(i+1,j))
                else: seg+=tri(P(i,j),P(i+1,j),P(i+1,j+1))+tri(P(i,j+1),P(i+1,j+1),P(i,j))
        pat=f'<pattern id="p" width="{2*a}" height="{2*h:.3f}" patternUnits="userSpaceOnUse"><path d="{seg}" stroke="{ln}" stroke-width="2.2" fill="none"/></pattern>'
    else: pat=f'<pattern id="p" width="62" height="54" patternUnits="userSpaceOnUse"><path d="M31 0L62 54H0Z" fill="{ln}" opacity=".62"/></pattern>'
    return f'<defs>{pat}</defs><rect width="{W}" height="{H}" fill="{base}"/><rect width="{W}" height="{H}" fill="url(#p)"/><rect x="0" y="0" width="{W}" height="{H}" fill="none" stroke="#14100b" stroke-width="24"/>'+frame('#e7c678')+f'<rect x="129" y="215" width="300" height="350" rx="16" fill="#f3e9d2" stroke="#14100b" stroke-width="8"/><rect x="143" y="229" width="272" height="322" rx="9" fill="none" stroke="{base}" stroke-width="3"/><text x="279" y="447" text-anchor="middle" font-family="Yuji" font-size="205" fill="{base}">{K[t]}</text><text x="279" y="525" text-anchor="middle" font-family="Yuji" font-size="44" letter-spacing="5" fill="#14100b">{N[t]}</text>'
def C(t):
    base,hi=[('#1d2b36','#dfe6ea'),('#2b1d12','#f0b760'),('#350d0b','#ff7a55')][t]
    cx,cy=279,335
    petals=''.join(f'<path d="M{cx} {cy-82} C{cx-46} {cy-108} {cx-44} {cy-160} {cx} {cy-176} C{cx+44} {cy-160} {cx+46} {cy-108} {cx} {cy-82}Z" fill="{base}" stroke="#d9b25c" stroke-width="4" transform="rotate({a} {cx} {cy})"/>' for a in range(30,390,60))
    marks=''.join(f'<path d="M{cx-(t*46)/2+k*46-13} 600 l13 -22 13 22 -13 22Z" fill="{hi}"/>' for k in range(t+1))
    return f'<defs><radialGradient id="ir" cx=".4" cy=".32"><stop offset="0" stop-color="#5b5650"/><stop offset="1" stop-color="#1b1815"/></radialGradient></defs><rect width="{W}" height="{H}" fill="{base}"/><g stroke="{hi}" stroke-opacity=".09" stroke-width="3">'+''.join(f'<path d="M{cx} {cy}L{cx+700*math.cos(math.radians(a)):.0f} {cy+700*math.sin(math.radians(a)):.0f}"/>' for a in range(0,360,9))+f'</g>'+frame('#d9b25c')+f'<circle cx="{cx}" cy="{cy}" r="208" fill="url(#ir)" stroke="#d9b25c" stroke-width="9"/><circle cx="{cx}" cy="{cy}" r="192" fill="none" stroke="#d9b25c" stroke-width="2.5"/>{petals}<circle cx="{cx}" cy="{cy}" r="80" fill="#14100b" stroke="#d9b25c" stroke-width="6"/><text x="{cx}" y="{cy+37}" text-anchor="middle" font-family="Yuji" font-size="106" fill="{hi}">{K[t]}</text>{marks}<text x="{cx}" y="700" text-anchor="middle" font-family="Yuji" font-size="56" letter-spacing="8" fill="{hi}">{N[t]}</text>'
def svg(b): return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}"><filter id="pp"><feTurbulence type="fractalNoise" baseFrequency=".035 .5" numOctaves="3"/><feColorMatrix values="0 0 0 0 .45 0 0 0 0 .33 0 0 0 0 .18 0 0 0 .9 -.25"/></filter>{b}</svg>'
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':W,'height':H})
    open('/home/claude/cb/_bk.html','w').write('<style>@font-face{font-family:Yuji;src:url(fonts/YujiSyuku-Regular.ttf)}body{margin:0}svg{display:block}</style><div id=x style="font-family:Yuji">あ</div>')
    await pg.goto('file:///home/claude/cb/_bk.html');await pg.evaluate("document.fonts.load('40px Yuji','皮肉骨一枚まで')")
    for n,f in zip('abc',(A,B,C)):
      for t in range(3):
        await pg.evaluate("h=>{document.body.innerHTML=h}",svg(f(t)));await pg.wait_for_timeout(150);await pg.screenshot(path=f'/tmp/bk_{n}{t}.png')
    await b.close()
asyncio.run(main())
