# 油小路（七条の辻）の盤の絵。Gemini の4枚（art/abura90_{nw,ne,sw,se}_src.jpg。下絵とずれ0）をつなぎ、使い込んだ床（furubi）・月夜の濃さ・立体の壁（wall3d）・古びた屋根を足す。
# マスの地形を使うので、先に python3 tools/abura90_cells.py（NOART=1）と node tools/abura90_map.js
import cv2,numpy as np
from pathlib import Path
from PIL import Image
import furubi as FB,wall3d as W3,abura90_cells as c
RT=Path(__file__).resolve().parent.parent;P=1664/696;BW,BH=c.W,c.HH;W,H=round(BW*P),round(BH*P);X,Y=c.X,c.Y
box=lambda x0,y0,x1,y1:[max(0,round(x0*P)),max(0,round(y0*P)),min(W,round(x1*P)),min(H,round(y1*P))]
MX,MY=576,1004 # 継ぎ目（油小路通と七条通のまん中）
def join():
  def lay(n,x0,y0):
    im=cv2.imread(str(RT/f'art/abura90_{n}_src.jpg'));C=np.zeros((H,W,3),np.float32);a,b=round(x0*P),round(y0*P);h,w=min(2496,H-b),min(1664,W-a);C[b:b+h,a:a+w]=im[:h,:w]
    if h<H-b:C[b+h:]=C[b+h-1]
    if w<W-a:C[:,a+w:]=C[:,a+w-1:a+w]
    return C
  r=lambda n,m,s:(lambda t:t*t*(3-2*t))(np.clip((np.arange(n,dtype=np.float32)/P-m)/s+.5,0,1))
  kx,ky=r(W,MX,64)[None,:,None],r(H,MY,56)[:,None,None]
  top=lay('nw',0,0)*(1-kx)+lay('ne',BW-696,0)*kx;bot=lay('sw',0,BH-1044)*(1-kx)+lay('se',BW-696,BH-1044)*kx
  return np.clip(top*(1-ky)+bot*ky,0,255).astype(np.uint8)
def fix(C): # 4枚目に描き足された板戸（油小路に面した板の間）を、上の壁で消す
  x=X(c.A1);a,b,e,d=box(x-7,1228,x+7,1290);h=d-b;s=C[b-h-4:b-4,a:e].copy()
  if len(s)==h:C[b:d,a:e]=s
  for k,a,b,e,d,op in c.L: # 格子窓の、下絵の緑を木の色に
    for t,s,v in op:
      if t!='g' or a==e:continue
      q=box(s-4,b-9,v+4,b+9);u=C[q[1]:q[3],q[0]:q[2]];h=u.astype(np.float32);m=h[:,:,1]>h[:,:,2]*1.04;l=h.mean(2);u[m]=np.clip(l[m][:,None]*np.float32([.62,.82,1.15]),0,255).astype(np.uint8)
  return C
LP=[(8.6,14),(19.4,15.9),(8,33.4),(17.7,31.7)] # 店の中の行灯
OL=[(11.95,14.4),(9.55,21.95),(17.45,28.45),(11.95,36),(16.85,6.4),(16.85,41)] # 通りの行灯
def build():
  C=FB.age(fix(join()),P,'f12');im=cv2.cvtColor(C,cv2.COLOR_BGR2RGB);Q=lambda a,b,e,d:(X(a),Y(b),X(e),Y(d))
  HS=[Q(5.4,13,c.A0,c.S0),Q(18.9,10.4,27.9,17.2),(X(c.A1),Y(9.6),BW,Y(c.S0)),Q(5.4,c.S1,c.A0,38),Q(c.A1,c.S1,24.3,37.2)]
  yy,xx=np.mgrid[0:H:4,0:W:4].astype(np.float32);xx/=P;yy/=P;I=lambda t:(xx>t[0])&(xx<t[2])&(yy>t[1])&(yy<t[3]);lit=np.zeros(xx.shape,np.float32);ins=lit.copy()
  for i in(0,1,3,4):ins[I(HS[i])]=1
  for m,r in LP:
    x,y=m*40,r*40;t=next((X(z[2]),Y(z[3]),X(z[4]),Y(z[5])) for z in c.RM if X(z[2])<x<X(z[4]) and Y(z[3])<y<Y(z[5]));lit=np.maximum(lit,np.exp(-((xx-x)**2+(yy-y)**2)/(78*78))*I(t))
  for m,r in OL:x,y=m*40,r*40;lit=np.maximum(lit,.95*np.exp(-((xx-x)**2+(yy-y)**2)/(74*74))*(ins==0))
  up=lambda m:cv2.resize(cv2.blur(m,(3,3)),(W,H),interpolation=cv2.INTER_LINEAR)[...,None];lit,ins=up(lit),up(ins);o,d,n=[np.float32(v) for v in((.60,.68,.90),(.58,.65,.82),(1.14,1.05,.95))] # R,G,B：外（月明かり）・灯の届かない部屋・灯の近く
  for y in range(0,H,512):s=slice(y,y+512);im[s]=np.clip(im[s]*(lit[s]*n+(1-lit[s])*(ins[s]*d+(1-ins[s])*o)),0,255).astype(np.uint8)
  ob=[('行灯',m*40-7.5,r*40-7.5,m*40+7.5,r*40+7.5) for m,r in LP+OL];lamps=[(m*40,r*40,78) for m,r in LP]
  C=cv2.cvtColor(np.asarray(W3.draw(Image.fromarray(im),c.L,0,0,P,HS,ob,lamps,amb=.42,seam=-1)),cv2.COLOR_RGB2BGR)
  for k,a,b,e_,d_,op in c.L: # 出入りする板戸は、橙がかった明るい色で見分ける
    for t,s,v in op:
      if t!='d':continue
      e=box(a-9,s+3.5,a+9,v-3.5) if a==e_ else box(s+3.5,b-9,v-3.5,b+9);u=C[e[1]:e[3],e[0]:e[2]];h=u.astype(np.float32);w=round(3.4*P);j=u.shape[1 if a==e_ else 0]//2;m=np.zeros(u.shape[:2],bool)
      if a==e_:m[:,j-w:j+w]=1
      else:m[j-w:j+w]=1
      m&=(h[:,:,2]>h[:,:,0]*1.2)&(h.max(2)>18);u[m]=np.clip(h[m]*np.float32([1.25,1.55,1.85]),0,255).astype(np.uint8)
  return FB.fin(C,P,'f12')
def save(d): # v847：灯りの届かない所を夜の暗さに（tools/yoru_abura.py の「イ」）。暗くする前の絵は /tmp/b16_raw.png（駕籠・筵の絵はこれから作る）
  import yoru_abura;cv2.imwrite('/tmp/b16_raw.png',cv2.resize(build(),(round(BW*2.7),round(BH*2.7)),interpolation=cv2.INTER_AREA));yoru_abura.run('/tmp/b16_raw.png',f'{d}/b16.jpg','イ',88)
  import abura_ki;from PIL import Image as I;abura_ki.run(I.open(f'{d}/b16.jpg').convert('RGB'),'クキ').save(f'{d}/b16.jpg',quality=88) # v902：銀杏3本・黄葉の楓2本
if __name__=='__main__':
  import sys;save(sys.argv[1] if len(sys.argv)>1 else '.')
