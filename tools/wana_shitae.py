# 罠と米びつの絵の下絵（Gemini の1枚目の添付）。2列×4段・1664×2496・白い地。python3 tools/wana_shitae.py 出力.png
import sys
from playwright.sync_api import sync_playwright
K='stroke="#2a1a0c" stroke-width="7" stroke-linejoin="round"'
def rc(x,y,w,h,f,a=K,r=4):return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{f}" {a}/>'
def ln(d,c='#6b4520',w=5):return f'<path d="{d}" fill="none" stroke="{c}" stroke-width="{w}" stroke-linecap="round"/>'
W='#b98a50'
closed=rc(-190,-140,380,280,W)+ln('M-190 -50H190M-190 45H190')+rc(-60,-150,120,34,'#7d5528')
def opened(inner):return rc(-190,-190,380,70,'#a3763f')+ln('M-190 -155H190')+rc(-190,-110,380,290,W)+rc(-155,-75,310,220,'#1f1710')+inner
teeth=lambda y,s:''.join(f'<path d="M{-140+i*40} {y}l20 {70*s}l20 {-70*s}Z" fill="#c9ced4" stroke="#33363a" stroke-width="4"/>' for i in range(7))
nezu=opened(rc(-145,-65,290,26,'#8b9198','stroke="#33363a" stroke-width="5"')+rc(-145,109,290,26,'#8b9198','stroke="#33363a" stroke-width="5"')+teeth(-39,1)+teeth(109,-1)+'<circle cx="0" cy="35" r="17" fill="#e3b341" stroke="#2a1a0c" stroke-width="5"/>')
dobu=rc(-75,-230,150,460,'#26343a')+''.join(rc(-105,y,210,62,'#9a6c3c') for y in(-225,-155,100,170))+f'<g transform="rotate(-24)">{rc(-150,-38,300,70,"#b98549")}{ln("M-120 -12H110M-100 12H125")}</g>'
rope=lambda d,w:f'<path d="{d}" fill="none" stroke="#2a1a0c" stroke-width="{w+12}" stroke-linecap="round"/><path d="{d}" fill="none" stroke="#d9b777" stroke-width="{w}" stroke-linecap="round" stroke-dasharray="20 5"/>'
nawa=rope('M0 -120C-190 -110 -210 150 0 160C210 150 190 -110 0 -120',28)+rope('M0 -120C40 -180 150 -190 230 -200',28)+rc(-34,-150,68,58,'#c9a45f',r=16)
yuka='<path d="M-200 -190H200V190H-200Z" fill="#a67b48" stroke="#2a1a0c" stroke-width="7"/>'+ln('M-200 -95H200M-200 0H200M-200 95H200')+'<path d="M-120 -130L-40 -105L20 -140L110 -110L90 -40L140 20L95 110L20 90L-30 135L-115 105L-95 30L-145 -30Z" fill="#120d08" stroke="#2a1a0c" stroke-width="7" stroke-linejoin="round"/>'
log=lambda x,y,w,f='#c09257':rc(x,y,w,52,f,r=12)+ln(f'M{x+34} {y+18}H{x+w-50}M{x+60} {y+36}H{x+w-34}','#8a5a2a',4)
maki=''.join(log(-200+(i%2)*14,-150+i*56,390) for i in range(5))+''.join(log(-170+(i%2)*10,-116+i*58,330,'#d2a468') for i in range(4))+rope('M-70 -165V145',20)+rope('M80 -165V145C90 200 160 200 215 190',20)
to=f'<g transform="rotate(12)">{rc(-130,-205,260,410,"#a8713c")}{ln("M-43 -205V205M43 -205V205")}{rc(-130,-130,260,30,"#7d5528")}{rc(-130,95,260,30,"#7d5528")}</g>'
A=[closed,opened(''),dobu,nawa,yuka,nezu,maki,to]
if __name__=='__main__':
  g=''.join(f'<g transform="translate({416+832*(i%2)} {312+624*(i//2)})">{s}</g>' for i,s in enumerate(A))
  with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':1664,'height':2496});pg.set_content(f'<body style="margin:0;background:#fff"><svg width="1664" height="2496">{g}</svg>');pg.screenshot(path=sys.argv[1]);b.close()
