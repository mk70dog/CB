# 池田屋：Gemini の絵（下絵とずれ0）に、図面どおりの立体の壁（wall3d）と夜の濃さを足す。python3 tools/ikeda90_look.py 番号(0=一階の奥…) 夜(0,1,2) 出力.png
import sys,cv2,numpy as np
from PIL import Image
import wall3d as W3,ikeda90_plan as q
from ikeda90_plan import X,Y,E
SRC=['art/ikeda90_1f_oku_src.jpg','art/ikeda90_1f_omote_src.jpg','art/ikeda90_2f_oku_src.jpg','art/ikeda90_2f_omote_src.jpg']
CX=(X(0)+X(E))/2-226.67;K=1664/453.34
# 夜：(外, 灯の届かない部屋, 灯の近く) を R,G,B で
NIGHT=[((1,1,1),(1,1,1),(1.04,1,.96)),((.72,.77,.9),(.8,.83,.9),(1.1,1.03,.94)),((.46,.52,.68),(.58,.63,.74),(1.12,1.02,.9))]
def walls(f):
  L=[]
  for k,a,b,c,d,op in (q.o.L1,q.o.L2)[f]:
    if k=='g':
      v=a==c;s,e=(b,d) if v else (a,c);n=[];p=s
      for t,u,z in sorted(op,key=lambda r:r[1]):n+=[('g',p,u),(t,u,z)];p=z
      n.append(('g',p,e));k,op='w',n
    L.append((k,a,b,c,d,op))
  return L
def look(i,night):
  n,f,r=q.CUT[i];im=cv2.cvtColor(cv2.imread(SRC[i]),cv2.COLOR_BGR2RGB);im=cv2.resize(im,(1664,2496),interpolation=cv2.INTER_AREA);H,W=im.shape[:2];y0=Y(r)
  R=lambda a,b,c,d:(X(a),Y(b),X(c),Y(d))
  HS=[R(0,3,E,7),R(0,7,E,24),R(0,28,E,39)] if f==0 else [R(0,9,E,24),R(11,24,15,28),R(0,28,E,38)]
  lamps=[(X(m),Y(t),78) for m,t in q.LAMP[f]]
  ob=[('行灯',X(m)-7.5,Y(t)-7.5,X(m)+7.5,Y(t)+7.5) for m,t in q.LAMP[f]]
  out,dim,near=[np.float32(v) for v in NIGHT[night]]
  yy,xx=np.mgrid[0:H:4,0:W:4].astype(np.float32);xx=xx/K+CX;yy=yy/K+y0;lit=np.zeros(xx.shape,np.float32);ins=lit.copy()
  for a,b,c,d in(HS[1:] if f==0 else HS):ins[(xx>a)&(xx<c)&(yy>b)&(yy<d)]=1
  for x,y,s in lamps:
    m=next(t for t in q.RM[f] if X(t[1])<x<X(t[3]) and Y(t[2])<y<Y(t[4]));g=np.exp(-((xx-x)**2+(yy-y)**2)/(s*s))*((xx>X(m[1]))&(xx<X(m[3]))&(yy>Y(m[2]))&(yy<Y(m[4])));lit=np.maximum(lit,g)
  up=lambda m:cv2.resize(m,(W,H),interpolation=cv2.INTER_LINEAR)[...,None];lit=up(lit);ins=up(ins)
  F=out*(1-ins)+ins*(dim*(1-lit)+near*lit);im=np.clip(im*F,0,255).astype(np.uint8)
  return W3.draw(Image.fromarray(im),walls(f),CX,y0,K,HS,ob,lamps,amb=(.62,.52,.42)[night])
if __name__=='__main__':look(int(sys.argv[1]),int(sys.argv[2])).save(sys.argv[3])
