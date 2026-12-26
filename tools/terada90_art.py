# 寺田屋（1マス90cm）の盤の絵。家＝Gemini の4枚（art/terada90_*_src.jpg。図面とずれ0）をつなぎ、車町通と隣の屋根は近江屋の絵から写し、
# 夜の濃さと立体の壁（wall3d）を足す（作りは ikeda90_art.py と同じ）。python3 tools/terada90_art.py 出力フォルダ → b9.jpg（一階）・b10.jpg（二階）
import sys,cv2,numpy as np
from PIL import Image
import furubi as FB,wall3d as W3,terada90_plan as q,ikeda90_art as K
from terada90_plan import X,Y,E,BW,BH,cen
P=1664/546;X0=(X(0)+X(E))/2-273;W,H=round(BW*P),round(BH*P)
K.P,K.W,K.H=P,W,H;g,box,put,shade,roof,rd=K.g,K.box,K.put,K.shade,K.roof,K.rd # 紙の大きさをこの盤に
def paste(C,im,r0,ya,yb,x0=X(0)-4,x1=X(E)+4,soft=0):
  a,b,c,d=box(x0,ya,x1,yb);oy=round(Y(r0)*P);ox=round(X0*P);s=im[b-oy:d-oy,a-ox:c-ox];d=b+s.shape[0];t=C[b:d,a:c]
  if soft:m=np.minimum(1,np.arange(s.shape[0],dtype=np.float32)/(soft*P))[:,None,None];s=(t+(s.astype(np.float32)-t)*m).astype(np.uint8)
  C[b:d,a:c]=s
def pics():
  U,A,B,V=[rd(f'terada90_{n}_src.jpg') for n in('ura','1f','2f','kawa')]
  U=np.clip(U*np.float32([1.2,1.17,1.12]),0,255).astype(np.uint8) # 裏の絵は少し暗いので、一階の絵にそろえる
  z=1664/1568;a,b,c,d=[round(v*z) for v in(1440,898,1470,934)];w=A[b:d,a-(c-a):a].copy();A[b:d,round(1452*z):round(1459*z)]=np.median(A[b:d,round(1448*z):round(1452*z)],1)[:,None] # 流しの蛇口（今の水道）を消す
  x0,x1=round(1459*z),round(1478*z);y0,y1=round(903*z),round(928*z);n=y1-y0;A[y0:y1,x0:x1]=A[y0-n:y0,x0:x1]
  return U,A,B,V
def sides(C):
  for x0,x1,t in((-60,X(0)-6,0),(X(E)+6,BW+60,140)):
    for a,b,yy in((3.1,12,280+t),(12.12,24,440-t),(24.12,32.5,300+t),(32.62,41,480-t)):roof(C,x0,Y(a),x1,Y(b),yy,t>0)
def base1(p):
  U,A,B,V=p;C=np.full((H,W,3),(24,18,16),np.uint8)
  put(C,g(20,1300,20+BW/K.K9,1300+Y(3)/K.K9)[::-1],0,0,BW,Y(3)+2)
  sides(C);put(C,V,0,Y(40.4),BW,BH);C[round(Y(40.4)*P):round(Y(41)*P)]=(24,18,16);sides(C)
  roof(C,X(0)-5,Y(3.1),X(9)-4,Y(12)-3,520)
  paste(C,U,2.2,Y(2.85),Y(12),X(9)-4);paste(C,U,2.2,Y(12)-3,Y(20));paste(C,A,18.6,Y(20),Y(41)+4)
  shade(C,0,Y(41),X(0)-5,Y(41)+9,.5);shade(C,X(E)+5,Y(41),BW,Y(41)+9,.5);return C
def base2(C1,p):
  B=p[2];C=cv2.GaussianBlur(cv2.convertScaleAbs(C1,alpha=.55),(0,0),2.2)
  [roof(C,X(a)-5,Y(2.85),X(b)+5,Y(12)-3,t) for a,b,t in((0,9,520),(9,18,330),(18,27,440))]
  paste(C,B,17.8,Y(17.95),Y(20),soft=20);a,b,c,d=box(X(10)-2,Y(16),X(22)+2,Y(18.9));oy=round(Y(17.8)*P);ox=round(X0*P);z=1664/1568 # 風呂場の屋根：瓦を上へのばす
  s=B[round(8*z):round(118*z),a-ox:c-ox];n=len(s);y=round(Y(18.9)*P)
  while y>b:y0=max(b,y-n);C[y0:y,a:c]=s[n-(y-y0):];y-=n
  cv2.rectangle(C,(a,b),(c,round(Y(20)*P)),K.INK,5)
  paste(C,B,17.8,Y(20)-4,Y(42.22));sides(C);shade(C,X(0),Y(42.22),X(E),Y(42.22)+10,.6);return C
def finish(C,f,F1=None):
  R=lambda a,b,c,d:(X(a),Y(b),X(c),Y(d));im=cv2.cvtColor(C,cv2.COLOR_BGR2RGB)
  HS=[R(0,12,E,20),R(9,3,E,12),R(10,16,22,20),R(0,20,E,41)] if f==0 else [R(0,20,E,41)]
  LP=[(X(m),Y(t)) for m,t in q.LAMP[f]];lamps=[(x,y,78) for x,y in LP];ob=[('行灯',x-7.5,y-7.5,x+7.5,y+7.5) for x,y in LP]
  yy,xx=np.mgrid[0:H:4,0:W:4].astype(np.float32);xx/=P;yy/=P;lit=np.zeros(xx.shape,np.float32);ins=lit.copy()
  for a,b,c,d in(HS[1:] if f==0 else HS):ins[(xx>a)&(xx<c)&(yy>b)&(yy<d)]=1
  for x,y in LP:
    m=next(t for t in q.RM[f] if X(t[1])<x<X(t[3]) and Y(t[2])<y<Y(t[4]));e=(X(0),Y(25),X(E),Y(41)) if m[0]=='店の土間' else (X(m[1]),Y(m[2]),X(m[3]),Y(m[4]))
    lit=np.maximum(lit,np.exp(-((xx-x)**2+(yy-y)**2)/(78*78))*((xx>e[0])&(xx<e[2])&(yy>e[1])&(yy<e[3])))
  L0={k:cen(*t) for t,k in q.OB.items() if k in('石灯籠','常夜灯')}
  if f==0: # 石灯籠・常夜灯・玄関の前の明かり
    x,y=L0['石灯籠'];lit=np.maximum(lit,.85*np.exp(-((xx-x)**2+(yy-y)**2)/(60*60))*((yy>Y(12))&(yy<Y(20))&(xx>X(0))&(xx<X(10))))
    x,y=L0['常夜灯'];lit=np.maximum(lit,.95*np.exp(-((xx-x)**2+(yy-y)**2)/(95*95))*(yy>Y(41)))
    x,y=X(13.5),Y(41);lit=np.maximum(lit,.5*np.exp(-((xx-x)**2+((yy-y)*1.5)**2)/(95*95))*(yy>Y(41)))
  else:x,y=L0['常夜灯'];lit=np.maximum(lit,.7*np.exp(-((xx-x)**2+(yy-y)**2)/(95*95))*(yy>Y(42.2)))
  up=lambda m:cv2.resize(m,(W,H),interpolation=cv2.INTER_LINEAR)[...,None];lit,ins=up(lit),up(ins);o,d,n=[np.float32(v) for v in K.NIGHT]
  for y in range(0,H,512):
    s=slice(y,y+512);im[s]=np.clip(im[s]*(lit[s]*n+(1-lit[s])*(ins[s]*d+(1-ins[s])*o)),0,255).astype(np.uint8)
  if F1 is not None:im=K.below(im,F1,[(-.3,2.8,E+.3,12),(-.3,19.7,E+.3,42.4)],[(0,12,E,19.7)],[(9.85,15.95,22.15,19.75)],X,Y)
  L=[]
  for k,a,b,c,d,op in q.LL[f]:
    if k=='g':continue # 二階の縁の手すりは絵のまま
    L.append((k,a,b,c,d,op))
  C=cv2.cvtColor(np.asarray(W3.draw(Image.fromarray(im),L,0,0,P,HS,ob,lamps,amb=.42,seam=-1)),cv2.COLOR_RGB2BGR)
  for k,a,b,c,d,op in L: # 出入りする板戸は、橙がかった明るい色で見分ける
    for t,s,v in op:
      if t!='d':continue
      e=box(a-9,s+3.5,a+9,v-3.5) if a==c else box(s+3.5,b-9,v-3.5,b+9);u=C[e[1]:e[3],e[0]:e[2]];h=u.astype(np.float32);w=round(3.4*P);j=u.shape[1 if a==c else 0]//2;m=np.zeros(u.shape[:2],bool)
      if a==c:m[:,j-w:j+w]=1
      else:m[j-w:j+w]=1
      m&=(h[:,:,2]>h[:,:,0]*1.2)&(h.max(2)>18);u[m]=np.clip(h[m]*np.float32([1.25,1.55,1.85]),0,255).astype(np.uint8)
  return C
def build():p=pics();C1=base1(p);F1=finish(FB.age(C1,P,'f11'),0);return FB.roofs(F1,P,'f11'),FB.roofs(finish(FB.age(base2(C1,p),P,'f13'),1,F1),P,'f13')
if __name__=='__main__':
  for n,C in zip(('b9','b10'),build()):cv2.imwrite(f'{sys.argv[1]}/{n}.jpg',cv2.resize(C,(round(BW*3.4),round(BH*3.4)),interpolation=cv2.INTER_AREA),[1,88])
