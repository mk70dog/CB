# 1マス90cm の見本（ダルマさん 2026-12-24）：近江屋の一階を、今の80cmと同じ縮尺で並べる。壁はマスの境へ寄せ、間の絵を伸び縮みさせる。python3 tools/scale90_sample.py 出力.png
from PIL import Image,ImageDraw,ImageFont
import cv2,numpy as np,glob,math,sys
im=cv2.imread('b1.jpg');U=3.0;Z=2.0 # 絵の点/座標、見本の点/座標（36座標＝80cm）
FP=sorted(glob.glob('/usr/share/fonts/**/*CJK*',recursive=True))[0];ft=lambda n:ImageFont.truetype(FP,n)
ax=lambda m:13.5+18*m
ay=lambda r:28.5+31.177*(r-.5)
MX=[13,14,18,19,21,26,28,31,37];RY=[5,11,12,16,22,28,32,38] # 今の壁
NX=[0,1,4,5,7,11,13,16,21];NY=[4,9,10,14,19,24,28,33]       # 90cm の壁（半マス・段の数）
BO=8 # 壁の絵は、線より少し上に描いてある
def panel(w,xm,ym,cen,x0,y0,W,H,toks):
  xs=np.array([xm(x0+i/Z) for i in range(int(W*Z))],np.float32)*U;ys=np.array([ym(y0+j/Z+BO)-BO for j in range(int(H*Z))],np.float32)*U
  a=cv2.remap(cv2.GaussianBlur(im,(0,0),.6),np.tile(xs,(len(ys),1)),np.tile(ys[:,None],(1,len(xs))),cv2.INTER_LINEAR)
  a=np.clip(a.astype(np.float32)*1.25,0,255).astype(np.uint8)
  q=Image.fromarray(cv2.cvtColor(a,cv2.COLOR_BGR2RGB)).convert('RGBA');o=Image.new('RGBA',q.size);d=ImageDraw.Draw(o);S=w/math.sqrt(3)
  for r in range(60):
    for c in range(-2,34):
      x,y=cen(r,c);x=(x-x0)*Z;y=(y-y0)*Z
      if -60<x<W*Z+60 and -60<y<H*Z+60:d.line([(x+S*Z*math.cos(math.radians(60*k-90)),y+S*Z*math.sin(math.radians(60*k-90))) for k in range(7)],fill=(255,240,160,110),width=2)
  for px,py,n,col in toks: # いちばん近いマスに置く
    x,y=min((cen(r,c) for r in range(60) for c in range(-2,34)),key=lambda t:(t[0]-px)**2+(t[1]-py)**2);x=(x-x0)*Z;y=(y-y0)*Z;R=w*.43*Z
    d.ellipse((x-R,y-R,x+R,y+R),fill=col,outline=(20,16,10,255),width=3);d.text((x,y),n,font=ft(int(w*.42*Z)),fill='#fff',anchor='mm')
  b=Image.alpha_composite(q,o).convert('RGB');d=ImageDraw.Draw(b);L=200/80*36*Z;yy=H*Z-30
  d.rectangle((16,yy,16+L,yy+10),fill='#ffd84a',outline='#000');d.text((26+L,yy-18),'2m',font=ft(28),fill='#ffd84a',stroke_width=3,stroke_fill='#000');return b
A=(40,70,130,255);B=(150,40,35,255)
W=36*13.6;H=ay(39.5)-ay(14.5);x0=ax(13)-9
c80=lambda r,c:(22.5+36*c+(18 if r%2 else 0),28.5+31.177*r)
T=[(ax(23),ay(18.5),'龍',A),(ax(28),ay(20.5),'中',A),(ax(25),ay(24.5),'今',B),(ax(28),ay(26),'佐',B),(ax(34),ay(24),'桂',B),(ax(16),ay(30),'渡',B)]
p=panel(36,lambda x:x,lambda y:y,c80,x0,ay(14.5),W,H,T)
w=40.5;rp=w*math.sqrt(3)/2;bx=ax(13);nx=[bx+w/2*m for m in NX];oy=ay(16);ny=[oy+rp*(r-14) for r in NY]
sx=[ax(m) for m in MX];sy=[ay(r) for r in RY]
ext=lambda a,s:[a[0]-900/s]+a+[a[-1]+900/s]
fx=lambda x:float(np.interp(x,ext(nx,1),ext(sx,40.5/36*.0+1/(.8889/1)*.8889)));fy=lambda y:float(np.interp(y,ext(ny,1),ext(sy,1)))
c90=lambda r,c:(bx+w*(.25+c+(.5 if r%2 else 0)),oy+rp*(r-14+.5))
inv=lambda s,n,v:float(np.interp(v,s,n))
q=panel(w,fx,fy,c90,x0,ay(14.5),W,H,[(inv(sx,nx,x),inv(sy,ny,y),n,c) for x,y,n,c in T])
G=24;C=Image.new('RGB',(p.width*2+G,p.height+64),'#f4ecd8');d=ImageDraw.Draw(C)
for k,(b,t) in enumerate(((p,'今：1マス80cm（八畳 約30マス）'),(q,'1マス90cm（八畳 約23マス）'))):C.paste(b,(k*(p.width+G),64));d.text((k*(p.width+G)+10,12),t,font=ft(34),fill='#2a1d12')
C.save(sys.argv[1]);print(C.size)
