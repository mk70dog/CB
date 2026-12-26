# 池田屋（1マス90cm）の盤の絵。家＝Gemini の4枚（art/ikeda90_*_src.jpg。図面とずれ0）をつなぎ、通りと隣の屋根は近江屋の絵から写し、
# 夜の濃さ（ダルマさん 12-24「ウ」）と立体の壁（wall3d）を足す。python3 tools/ikeda90_art.py 出力フォルダ → b17.jpg（一階）・b18.jpg（二階）
import sys,cv2,numpy as np
from pathlib import Path
from PIL import Image
import furubi as FB,wall3d as W3,ikeda90_plan as q
from ikeda90_plan import X,Y,E,BW,BH
RT=Path(__file__).resolve().parent.parent
P=1664/453.34;CX=(X(0)+X(E))/2-226.67;W,H=round(BW*P),round(BH*P);INK=(22,16,14);K9=8/9
rd=lambda n:cv2.imread(str(RT/'art'/n))
O1=rd('omiya1f_board.jpg')
g=lambda a,b,c,d:O1[round(b*4):round(d*4),round(a*4):round(c*4)]
def box(x0,y0,x1,y1):a,b,c,d=[round(v*P) for v in(x0,y0,x1,y1)];return max(0,a),max(0,b),min(W,c),min(H,d)
def put(C,im,x0,y0,x1,y1,k=1.0):
  a,b,c,d=[round(v*P) for v in(x0,y0,x1,y1)];im=cv2.resize(im,(c-a,d-b),interpolation=3 if im.shape[1]>c-a else 2);im=cv2.convertScaleAbs(im,alpha=k);u,v,s,t=max(0,a),max(0,b),min(W,c),min(H,d)
  if u<s and v<t:C[v:t,u:s]=im[v-b:t-b,u-a:s-a]
def shade(C,x0,y0,x1,y1,k):a,b,c,d=box(x0,y0,x1,y1);C[b:d,a:c]=cv2.convertScaleAbs(C[b:d,a:c],alpha=k)
def pic(n,fix=None):
  im=rd(n);im=cv2.resize(im,(1664,2496),interpolation=3) if im.shape[:2]!=(2496,1664) else im
  if fix:fix(im)
  return im
def tap(im): # 流しの蛇口（今の水道）を消す：すぐ上の水・ふちを写す
  z=1664/1568;y0,y1,x0,x1=[round(v*z) for v in(1332,1358,1318,1366)];h=y1-y0;im[y0:y1,x0:x1]=im[y0-h:y0,x0:x1]
  a,b,c,d=[round(v*z) for v in(1291,1310,1351,1377)];w=im[b:d,a:c].reshape(-1,3);k=np.linspace(.86,1.12,d-b)[:,None,None];im[b:d,a:c]=np.clip(np.median(w,0)*k,0,255) # 水はなめらかに
def roof(C,x0,y0,x1,y1,yy,fl=False): # 近江屋の東の屋根。棟は x≒797.5。東の家は左右を返す（西の端は近江屋の家の絵に入るため）
  s=g(797.5-(x1-x0)/K9/2,yy,797.5+(x1-x0)/K9/2,yy+(y1-y0)/K9);put(C,s[:,::-1] if fl else s,x0,y0,x1,y1);a,b,c,d=box(x0,y0,x1,y1);cv2.rectangle(C,(a,b),(c,d),INK,5)
def paste(C,im,r0,ya,yb,x0=X(0)-4,x1=X(E)+4,soft=0): # 絵（上の端＝行 r0）の ya〜yb を盤へ
  a,b,c,d=box(x0,ya,x1,yb);oy=round(Y(r0)*P);ox=round(CX*P);s=im[b-oy:d-oy,a-ox:c-ox];d=b+s.shape[0];t=C[b:d,a:c]
  if soft:
    m=np.minimum(1,np.arange(s.shape[0],dtype=np.float32)/(soft*P))[:,None,None];s=(t+(s.astype(np.float32)-t)*m).astype(np.uint8)
  C[b:d,a:c]=s
def base1():
  C=np.full((H,W,3),(24,18,16),np.uint8);A,B=pic('ikeda90_1f_oku_src.jpg'),pic('ikeda90_1f_omote_src.jpg',tap)
  put(C,g(20,1300,20+BW/K9,1300+Y(3)/K9)[::-1],0,0,BW,Y(3)+2)
  y=Y(39);put(C,g(41,1228,41+BW/K9,1228+(BH-y)/K9),0,y-1,BW,BH)
  paste(C,A,2.7,Y(2.75),Y(24));paste(C,B,18.7,Y(24),Y(39)+4)
  sides(C);return C
def sides(C):
  for x0,x1,t in((-60,X(0)-6,0),(X(E)+6,BW+60,140)):
    for a,b,yy in((3.1,12,280+t),(12.12,21,500-t),(21.12,30,300+t),(30.12,39.1,480-t)):roof(C,x0,Y(a),x1,Y(b),yy,t>0)
  shade(C,0,Y(39.1),BW,Y(39.1)+9,.5)
def base2(C1):
  C=cv2.GaussianBlur(cv2.convertScaleAbs(C1,alpha=.55),(0,0),2.2);A,B=pic('ikeda90_2f_oku_src.jpg'),pic('ikeda90_2f_omote_src.jpg')
  oy=round(Y(7.7)*P);ox=round(CX*P);a,b,c,d=box(X(0)-1,Y(7.78),X(E)+1,Y(9)) # 下の屋根：瓦2段ぶん上へのばす
  z=1664/1568;s=A[round(8*z):round(126*z),a-ox:c-ox];n=round(84*z);C[oy+round(8*z)-n:oy+round(8*z)-n+s.shape[0],a:c]=s
  paste(C,A,7.7,Y(7.78),Y(24));paste(C,B,18.1,Y(24),Y(39.13),X(0)-4,X(E)+4)
  paste(C,B,18.1,Y(22.2),Y(25),X(11)+3,X(15)-3,soft=26) # 渡り廊下の板をなじませる
  sides(C);shade(C,X(0),Y(39.13),X(E),Y(39.13)+10,.6);return C
NIGHT=((.46,.52,.68),(.58,.63,.74),(1.12,1.02,.9)) # R,G,B：外・灯の届かない部屋・灯の近く
def below(im,F1,keep,void,over,X,Y): # 二階の絵の、家の外と吹き抜けに、一階の仕上がった絵を敷く。吹き抜けは少し暗くし、ふちに影（ダルマさん 2026-12-25「イ」）。keep＝二階のまま残す所、over＝吹き抜けの中の屋根
  def reg(rs):
    m=np.zeros((H,W),np.uint8)
    for x0,y0,x1,y1 in rs:e=box(X(x0),Y(y0),X(x1),Y(y1));m[e[1]:e[3],e[0]:e[2]]=255
    return m
  o=reg(over);z=reg(void);z[o>0]=0;m=(reg(keep)==0)|(z>0);m&=o==0;G=cv2.cvtColor(F1,cv2.COLOR_BGR2RGB);b=lambda v:cv2.blur(v,(17,17))
  t=cv2.resize(b(b(cv2.resize(z,None,fx=.25,fy=.25))),(W,H)).astype(np.float32)/255;f=np.where(z>0,.82*(.45+.55*np.clip((t-.5)*2,0,1)),1)
  im=im.copy();im[m]=(G*f[...,None]).astype(np.uint8)[m];return im
def finish(C,f,F1=None):
  R=lambda a,b,c,d:(X(a),Y(b),X(c),Y(d));im=cv2.cvtColor(C,cv2.COLOR_BGR2RGB)
  HS=[R(0,3,E,7),R(0,7,E,24),R(0,28,E,39)] if f==0 else [R(0,9,E,24),R(11,24,15,28),R(0,28,E,38)]
  LP=[(X(m),Y(t)) for m,t in q.LAMP[f]];lamps=[(x,y,78) for x,y in LP];ob=[('行灯',x-7.5,y-7.5,x+7.5,y+7.5) for x,y in LP]
  yy,xx=np.mgrid[0:H:4,0:W:4].astype(np.float32);xx/=P;yy/=P;lit=np.zeros(xx.shape,np.float32);ins=lit.copy()
  for a,b,c,d in(HS[1:] if f==0 else HS):ins[(xx>a)&(xx<c)&(yy>b)&(yy<d)]=1
  if f==0:ins[(yy>Y(24))&(yy<Y(28))&(xx>X(0))&(xx<X(E))]=0
  else:
    for a,b,c,d in(R(15,19,E,33),R(0,24,11,28)):ins[(xx>a)&(xx<c)&(yy>b)&(yy<d)]=0
  for x,y in LP:
    m=next(t for t in q.RM[f] if X(t[1])<x<X(t[3]) and Y(t[2])<y<Y(t[4]));lit=np.maximum(lit,np.exp(-((xx-x)**2+(yy-y)**2)/(78*78))*((xx>X(m[1]))&(xx<X(m[3]))&(yy>Y(m[2]))&(yy<Y(m[4]))))
  if f==0: # 石灯籠と、玄関の前の明かり
    x,y=X(2),Y(26);lit=np.maximum(lit,.8*np.exp(-((xx-x)**2+(yy-y)**2)/(55*55))*((yy>Y(24))&(yy<Y(28))))
    x,y=X(8.5),Y(39);lit=np.maximum(lit,.6*np.exp(-((xx-x)**2+((yy-y)*1.5)**2)/(95*95))*(yy>Y(39)))
  up=lambda m:cv2.resize(m,(W,H),interpolation=cv2.INTER_LINEAR)[...,None];lit,ins=up(lit),up(ins);o,d,n=[np.float32(v) for v in NIGHT]
  for y in range(0,H,512):
    s=slice(y,y+512);im[s]=np.clip(im[s]*(lit[s]*n+(1-lit[s])*(ins[s]*d+(1-ins[s])*o)),0,255).astype(np.uint8)
  if F1 is not None:im=below(im,F1,[(-.3,7.05,E+.3,39.3)],[(0,24,11,28),(15,19,E,33)],[],X,Y)
  L=[]
  for k,a,b,c,d,op in (q.o.L1,q.o.L2)[f]:
    if k=='g':
      v=a==c;s,e=(b,d) if v else (a,c);t=[];p=s
      for u,i,j in sorted(op,key=lambda r:r[1]):t+=[('g',p,i),(u,i,j)];p=j
      k,op='w',t+[('g',p,e)]
    L.append((k,a,b,c,d,op))
  C=cv2.cvtColor(np.asarray(W3.draw(Image.fromarray(im),L,0,0,P,HS,ob,lamps,amb=.42)),cv2.COLOR_RGB2BGR)
  for k,a,b,c,d,op in L: # 出入りする板戸は、橙がかった明るい色で見分ける
    for t,s,v in op:
      if t!='d':continue
      e=box(a-9,s+3.5,a+9,v-3.5) if a==c else box(s+3.5,b-9,v-3.5,b+9);u=C[e[1]:e[3],e[0]:e[2]];h=u.astype(np.float32);w=round(3.4*P);j=u.shape[1 if a==c else 0]//2;m=np.zeros(u.shape[:2],bool)
      if a==c:m[:,j-w:j+w]=1
      else:m[j-w:j+w]=1
      m&=(h[:,:,2]>h[:,:,0]*1.2)&(h.max(2)>18);u[m]=np.clip(h[m]*np.float32([1.25,1.55,1.85]),0,255).astype(np.uint8)
  return C
def build():C1=base1();F1=finish(FB.age(C1,P,'f14'),0);return FB.roofs(F1,P,'f14'),FB.roofs(finish(FB.age(base2(C1),P,'f15'),1,F1),P,'f15')
if __name__=='__main__':
  for n,C in zip(('b17','b18'),build()):cv2.imwrite(f'{sys.argv[1]}/{n}.jpg',cv2.resize(C,(round(BW*3.4),round(BH*3.4)),interpolation=cv2.INTER_AREA),[1,88])
