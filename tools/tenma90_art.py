# 天満屋（1マス90cm）の盤の絵。家＝Gemini の4枚（art/tenma90_*_src.jpg。図面とずれ0）をつなぎ、油小路通と隣の屋根は近江屋の絵から写し、
# 夜の濃さと立体の壁（wall3d）を足す（作りは ikeda90_art.py と同じ）。python3 tools/tenma90_art.py 出力フォルダ → b20.jpg（一階）・b21.jpg（二階）
import sys,cv2,numpy as np
from PIL import Image
import furubi as FB,wall3d as W3,tenma90_plan as q,ikeda90_art as K
X,Y,E,BW,BH,o=q.X,q.Y,q.E,q.BW,q.BH,q.o
P,W,H=K.P,K.W,K.H;g,box,put,shade,roof,paste,pic=K.g,K.box,K.put,K.shade,K.roof,K.paste,K.pic
def sides(C):
  for x0,x1,t in((-60,X(0)-6,0),(X(E)+6,BW+60,140)):
    for a,b,yy in((3.1,12,280+t),(12.12,21,500-t),(21.12,30,300+t),(30.12,38.8,480-t)):roof(C,x0,Y(a),x1,Y(b),yy,t>0)
def base1():
  C=np.full((H,W,3),(24,18,16),np.uint8);A,B=pic('tenma90_1f_oku_src.jpg'),pic('tenma90_1f_omote_src.jpg')
  put(C,g(20,1300,20+BW/K.K9,1300+Y(3)/K.K9)[::-1],0,0,BW,Y(3)+2)
  y=Y(39);put(C,g(41,1228,41+BW/K.K9,1228+(BH-y)/K.K9),0,y-1,BW,BH)
  paste(C,A,2.7,Y(2.75),Y(20.6));paste(C,B,18.7,Y(20),Y(39)+4,soft=20);sides(C);shade(C,0,Y(39.1),BW,Y(39.1)+9,.5);return C
def base2(C1):
  C=cv2.GaussianBlur(cv2.convertScaleAbs(C1,alpha=.55),(0,0),2.2);A,B=pic('tenma90_2f_oku_src.jpg'),pic('tenma90_2f_omote_src.jpg')
  paste(C,A,7.7,Y(7.78),Y(20));paste(C,B,18.1,Y(18.3),Y(39.2),soft=20);sides(C);shade(C,X(0),Y(39.25),X(E),Y(39.25)+10,.6);return C
def finish(C,f,F1=None):
  R=lambda a,b,c,d:(X(a),Y(b),X(c),Y(d));im=cv2.cvtColor(C,cv2.COLOR_BGR2RGB)
  HS=[R(0,3,7,8),R(0,10,14,19),R(0,19,4,26),R(14,10,E,39),R(0,26,E,39)] if f==0 else [R(0,26,14,36)]
  LP=[(X(m),Y(t)) for m,t in q.LAMP[f]];lamps=[(x,y,78) for x,y in LP];ob=[('行灯',x-7.5,y-7.5,x+7.5,y+7.5) for x,y in LP]
  yy,xx=np.mgrid[0:H:4,0:W:4].astype(np.float32);xx/=P;yy/=P;lit=np.zeros(xx.shape,np.float32);ins=lit.copy()
  for a,b,c,d in HS:ins[(xx>a)&(xx<c)&(yy>b)&(yy<d)]=1
  for x,y in LP:
    m=next(t for t in q.RM[f] if X(t[1])<x<X(t[3]) and Y(t[2])<y<Y(t[4]));e=(X(14),Y(26),X(E),Y(39)) if m[0]=='通り土間' else (X(m[1]),Y(m[2]),X(m[3]),Y(m[4]))
    if m[0]=='通り土間':lit=np.maximum(lit,np.exp(-((xx-x)**2+(yy-y)**2)/(78*78))*((xx>X(0))&(xx<X(14))&(yy>Y(36))&(yy<Y(39)))) # 玄関の土間とつながっている
    if m[0]=='踊り場':e=(X(10),Y(31),X(14),Y(36))
    lit=np.maximum(lit,np.exp(-((xx-x)**2+(yy-y)**2)/(78*78))*((xx>e[0])&(xx<e[2])&(yy>e[1])&(yy<e[3])))
  if f==0: # 池のほとりの石灯籠と、玄関の前の明かり
    x,y=next(o.cen(*t) for t,k in q.OB.items() if k=='石灯籠');lit=np.maximum(lit,.85*np.exp(-((xx-x)**2+(yy-y)**2)/(66*66))*((yy>Y(19))&(yy<Y(26))&(xx>X(4))&(xx<X(14))))
    x,y=X(10.7),Y(39);lit=np.maximum(lit,.6*np.exp(-((xx-x)**2+((yy-y)*1.5)**2)/(95*95))*(yy>Y(39)))
  up=lambda m:cv2.resize(m,(W,H),interpolation=cv2.INTER_LINEAR)[...,None];lit,ins=up(lit),up(ins);u,d,n=[np.float32(v) for v in K.NIGHT]
  for y in range(0,H,512):
    s=slice(y,y+512);im[s]=np.clip(im[s]*(lit[s]*n+(1-lit[s])*(ins[s]*d+(1-ins[s])*u)),0,255).astype(np.uint8)
  if F1 is not None:im=K.below(im,F1,[(-.3,9.75,E+.3,39.4)],[(5.15,19.1,14,26),(14,26,E,36)],[],X,Y)
  L=[]
  for k,a,b,c,d,op in (o.L1,o.L2)[f]:
    if k=='g':
      if f==1:continue # 二階の屋根のふちは絵のまま
      v=a==c;s,e=(b,d) if v else (a,c);t=[];p=s
      for w,i,j in sorted(op,key=lambda r:r[1]):t+=[('g',p,i),(w,i,j)];p=j
      k,op='w',t+[('g',p,e)]
    L.append((k,a,b,c,d,op))
  C=cv2.cvtColor(np.asarray(W3.draw(Image.fromarray(im),L,0,0,P,HS,ob,lamps,amb=.42)),cv2.COLOR_RGB2BGR)
  for k,a,b,c,d,op in L: # 出入りする板戸は、橙がかった明るい色で見分ける（ikeda90_art と同じ）
    for t,s,v in op:
      if t!='d':continue
      e=box(a-9,s+3.5,a+9,v-3.5) if a==c else box(s+3.5,b-9,v-3.5,b+9);z=C[e[1]:e[3],e[0]:e[2]];h=z.astype(np.float32);w=round(3.4*P);j=z.shape[1 if a==c else 0]//2;m=np.zeros(z.shape[:2],bool)
      if a==c:m[:,j-w:j+w]=1
      else:m[j-w:j+w]=1
      m&=(h[:,:,2]>h[:,:,0]*1.2)&(h.max(2)>18);z[m]=np.clip(h[m]*np.float32([1.25,1.55,1.85]),0,255).astype(np.uint8)
  return C
def build():C1=base1();F1=finish(FB.age(C1,P,'f18'),0);return FB.roofs(F1,P,'f18'),FB.roofs(finish(FB.age(base2(C1),P,'f19'),1,F1),P,'f19')
def save(d):
  for n,C in zip(('b20','b21'),build()):cv2.imwrite(f'{d}/{n}.jpg',cv2.resize(C[:int(int(BH)*P),:int(int(BW)*P)],(round(int(BW)*3.4),round(int(BH)*3.4)),interpolation=cv2.INTER_AREA),[1,88])
if __name__=='__main__':save(sys.argv[1])
