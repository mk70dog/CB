# 角屋（1マス90cm）の盤の絵。Gemini の6枚（art/sumiya90_*_src.jpg。下絵とずれ0）をつなぎ、西の裏道と二階から見た瓦屋根は近江屋の絵から写し、
# 夜の濃さを寺田屋（b9）にそろえ、立体の壁（wall3d）を足す。二階の外と吹き抜けは一階の絵を敷く（v688 と同じ）。python3 tools/sumiya90_art.py 出力フォルダ → b15.jpg（一階）・b11.jpg（二階）
import sys,cv2,numpy as np
from PIL import Image
import furubi as FB,wall3d as W3,sumiya90_plan as q,ikeda90_art as K
from sumiya90_plan import X,Y,BW,BH,near,cen
P=1664/620;W,H=round(BW*P),round(BH*P);K.P,K.W,K.H=P,W,H;g,box,put,shade,roof,rd=K.g,K.box,K.put,K.shade,K.roof,K.rd
R=BW-620;T={'hs':(0,Y(27.6),620,1),'ms':(R,Y(31.6),620,1),'hu':(0,100,620,1),'mu':(R,100,620,1),'u2':(240,600,700,.87),'s2':(20,1300,924,.94)} # 左上の x,y、幅、明るさのそろえ
F={'hs':'1f_hidarishita','ms':'1f_migishita','hu':'1f_hidariue','mu':'1f_migiue','u2':'2f_ue','s2':'2f_shita'}
_M={}
def tile(k): # 絵を盤の大きさに
  if k not in _M:
    a=rd(f'sumiya90_{F[k]}_src.jpg');w=round(T[k][2]*P);_M[k]=cv2.convertScaleAbs(cv2.resize(a,(w,round(a.shape[0]*w/a.shape[1])),interpolation=3 if a.shape[1]>w else cv2.INTER_LANCZOS4),alpha=T[k][3])
  return _M[k]
def paste(C,k,x0,y0,x1,y1,sl=0,st=0): # 絵 k の、盤の四角 x0〜y1 を写す。sl・st＝左・上のふちをなじませる幅
  im=tile(k);ox,oy=round(T[k][0]*P),round(T[k][1]*P);a,b,c,d=box(x0,y0,x1,y1);a,b,c,d=max(a,ox),max(b,oy),min(c,ox+im.shape[1]),min(d,oy+im.shape[0]);s=im[b-oy:d-oy,a-ox:c-ox]
  if sl or st:
    m=np.ones(s.shape[:2],np.float32)
    if sl:m*=np.minimum(1,np.arange(s.shape[1])/(sl*P))[None]
    if st:m*=np.minimum(1,np.arange(s.shape[0])/(st*P))[:,None]
    t=C[b:d,a:c];s=(t+(s.astype(np.float32)-t)*m[...,None]).astype(np.uint8)
  C[b:d,a:c]=s
def kawara(C,x0,y0,x1,y1,hz=False,k=1.0): # 瓦屋根：北隣の屋根（Gemini の2枚目）の片側をくり返して、好きな大きさに。棟は縦（hz なら横）
  a,b,c,d=[round(v*P) for v in(x0,y0,x1,y1)];w,h=(d-b,c-a) if hz else (c-a,d-b);z=1664/1568;S=rd('sumiya90_1f_migishita_src.jpg')[round(60*z):,round(1070*z):];l=max(4,(w-34)//2);ry=np.arange(h)%round(37.4*40);rx=20+np.arange(l)%246
  im=np.concatenate([S[ry][:,rx],S[ry][:,298:332],cv2.convertScaleAbs(S[ry][:,rx][:,::-1],alpha=.86)],1);im=cv2.convertScaleAbs(np.rot90(im) if hz else im,alpha=k)
  u,v,s,t=max(0,a),max(0,b),min(W,c),min(H,d);C[v:t,u:s]=im[v-b:t-b,u-a:s-a] if im.shape[1]>=s-a and im.shape[0]>=t-b else cv2.resize(im,(c-a,d-b))[v-b:t-b,u-a:s-a];cv2.rectangle(C,(a,b),(c,d),INK,4)
INK=(20,14,12)
def base1():
  C=np.full((H,W,3),(24,20,18),np.uint8);xs=X(32)
  paste(C,'hu',0,100,619.5,Y(32));paste(C,'mu',599,100,BW,Y(12),sl=20);paste(C,'mu',xs,Y(12)-2,BW,Y(32)+4)
  [shade(C,X(a),Y(b),X(c),Y(d),.8) for a,b,c,d in((43,5,60,14),(36,14,60,20),(36,20,46,25))] # 4枚目は畳だけ明るい
  paste(C,'hs',0,Y(28),X(21),BH);paste(C,'hs',X(21),Y(32),xs+4,Y(46));paste(C,'hs',X(21),Y(46),X(29)+2,BH)
  paste(C,'ms',xs,Y(32),BW,Y(46));paste(C,'ms',X(29),Y(46),BW,BH)
  a,b,c,d=box(0,Y(57),X(29)+2,Y(31.6)+930);im=tile('ms');ox,oy=round(R*P),round(Y(31.6)*P);s=im[b-oy:d-oy];n=c-a;s=s[:,ox*0:n][:,::-1] if n<=s.shape[1] else cv2.resize(s,(n,d-b)) # 南の通りは北の通りを裏返して続ける
  t=C[b:d,a:c].copy();m=np.minimum(1,np.arange(d-b)/(14*P))[:,None,None];C[b:d,a:c]=(t+(s.astype(np.float32)-t)*m).astype(np.uint8);C[round(1800*P):d,a:c]=s[round(1800*P)-b:]
  y=round((Y(31.6)+930)*P)-2;n=H-y;C[y:H]=C[y-n:y][::-1] # 向かいの屋根の続き
  y1=round(94*P);put(C,g(20,1300,20+BW/K.K9,1300+97/K.K9)[::-1],0,0,BW,95,.95);a=round(106.4*P);C[a-(a-y1):a]=C[a:a+(a-y1)][::-1] # 裏道と、塀の北半分
  kawara(C,X(50)+7,Y(20)+5,BW+40,Y(56)-6);shade(C,0,100,20,Y(28),.62) # 北隣の屋根は一枚に。塀の外
  # 刀箪笥：引き出しのある黒い箪笥に描き直す
  a,b,c,d=box(X(12.4),Y(41.8),X(16),Y(43)-3);C[b:d,a:c]=(26,34,52);h=d-b;w=c-a
  for i in range(3):
    for j in range(2):
      u,v,s,t=a+4+i*(w-6)//3,b+4+j*(h-6)//2,a+(i+1)*(w-6)//3,b+(j+1)*(h-6)//2;cv2.rectangle(C,(u,v),(s,t),(34,46,70),-1);cv2.rectangle(C,(u,v),(s,t),(12,14,18),2);cv2.rectangle(C,((u+s)//2-7,(v+t)//2-2),((u+s)//2+7,(v+t)//2+2),(70,110,130),-1)
  cv2.rectangle(C,(a,b),(c,d),(12,14,18),4);return C
ROOF2=[(32,14,60,20,1),(39,5,60,14,0),(32,20,46,26,1),(36,32,50,37,1),(12,28,21,32,1),(0,28,12,43,0)]
def base2(C1):
  C=C1.copy()
  for a,b,c,d,hz in ROOF2:shade(C,X(a)-4,Y(d),X(c)+4,Y(d)+9,.5);kawara(C,X(a)-4,Y(b)-3,X(c)+4,Y(d)+2,hz,1.12)
  yb=Y(44)
  for a,b,c,d in KEEP:
    if b<44:paste(C,'u2',X(a),Y(b),X(c),min(Y(d),yb))
    if d>44:paste(C,'s2',X(a),max(Y(b),yb),X(c),Y(d))
  return C
KEEP=[(24.7,19.8,32.3,23),(20.7,23,32.3,32),(32,25.7,47.3,32.2),(11.7,31.8,36.3,43.2),(32,43,36.3,46),(36,43.7,50.3,46),(15.7,43,33,47),(-.3,46.8,50.3,56),(20,45.7,50.3,47),(-.3,56,50.3,57.25)]
VOID=[(0,43,16,47),(36,37,50,44),(47,26,50,32)]
def finish(C,f,F1=None):
  Q=lambda a,b,c,d:(X(a),Y(b),X(c),Y(d));im=cv2.cvtColor(C,cv2.COLOR_BGR2RGB)
  if f==0:HS=[Q(43,5,60,14),Q(36,14,60,20),Q(36,20,46,25),Q(21,23,32,32),Q(0,28,32,43),Q(36,32,50,37),Q(36,37,50,44),Q(0,43,20,48),Q(20,43,36,48),Q(36,44,50,46),Q(0,48,50,56)];IN=[(39,5,60,14),(32,12,60,20),(32,20,46,25),(21,23,36,32),(0,28,36,43),(36,32,50,37),(20,43,50,56),(0,48,20,56)]
  else:HS=[Q(21,23,32,32),Q(32,26,47,32),Q(12,32,32,43),Q(32,32,36,46),Q(16,43,20,47),Q(20,43,32,46),Q(36,44,50,46),Q(0,47,20,49),Q(0,49,50,56),Q(20,46,33,56)];IN=[(21,23,32,32),(32,26,47,32),(12,32,36,46),(16,43,50,47),(0,47,50,56)]
  LP=[(X(m),Y(r)) for m,r in q.LAMP[f]];ob=[('行灯',x-7.5,y-7.5,x+7.5,y+7.5) for x,y in LP];lamps=[(x,y,78) for x,y in LP]
  yy,xx=np.mgrid[0:H:4,0:W:4].astype(np.float32);xx/=P;yy/=P;lit=np.zeros(xx.shape,np.float32);ins=lit.copy();I=lambda t:(xx>X(t[0]))&(xx<X(t[2]))&(yy>Y(t[1]))&(yy<Y(t[3]))
  for t in IN:ins[I(t)]=1
  for x,y in LP:
    t=next(t[1:] for t in q.RM[f] if X(t[1])<x<X(t[3]) and Y(t[2])<y<Y(t[4]));t=(12,32,32,43) if f==0 and t[0]==12 and t[2]==21 and y>Y(32) else t;lit=np.maximum(lit,np.exp(-((xx-x)**2+(yy-y)**2)/(78*78))*I(t))
  if f==0:
    for t,k in q.OB.items():
      if k=='石灯籠':x,y=cen(*t);lit=np.maximum(lit,.9*np.exp(-((xx-x)**2+(yy-y)**2)/(70*70))*(ins==0))
  up=lambda m:cv2.resize(cv2.blur(m,(3,3)),(W,H),interpolation=cv2.INTER_LINEAR)[...,None];lit,ins=up(lit),up(ins);o,d,n=[np.float32(v) for v in((.76,.83,1.0),(.68,.77,.95),(1.14,1.08,1.04))] # R,G,B：外・灯の届かない部屋・灯の近く
  for y in range(0,H,512):s=slice(y,y+512);im[s]=np.clip(im[s]*(lit[s]*n+(1-lit[s])*(ins[s]*d+(1-ins[s])*o)),0,255).astype(np.uint8)
  if F1 is not None:
    G=cv2.cvtColor(F1,cv2.COLOR_BGR2RGB);m=np.ones((H,W),bool);z=np.zeros((H,W),np.uint8)
    for t in KEEP+[r[:4] for r in ROOF2]:e=box(X(t[0])-4,Y(t[1])-3,X(t[2])+4,Y(t[3])+2) if t in [r[:4] for r in ROOF2] else box(X(t[0]),Y(t[1]),X(t[2]),Y(t[3]));m[e[1]:e[3],e[0]:e[2]]=0
    for t in VOID:e=box(X(t[0]),Y(t[1]),X(t[2]),Y(t[3]));z[e[1]:e[3],e[0]:e[2]]=255
    z[~m]=0;b=lambda v:cv2.blur(v,(17,17));t=cv2.resize(b(b(cv2.resize(z,None,fx=.25,fy=.25))),(W,H)).astype(np.float32)/255;k=np.where(z>0,.82*(.45+.55*np.clip((t-.5)*2,0,1)),1);im[m]=(G*k[...,None]).astype(np.uint8)[m]
  L=[]
  for (k,a,b,c,d,op),r in zip(q.LL[f],(q.L,q.M)[f]):
    if k=='g':continue # 露台の手すりは絵のまま
    if f==0 and (r[2]==3 and r[4]==3 or r[1:5]==(50,20,50,56) and 0):continue # 庭の塀は絵のまま
    if f==0 and r[1:5]==(0,3,0,56):b=Y(28)
    if f==0 and r[1:5]==(60,3,60,20):b=Y(5)
    if f==0 and r[1:5]==(50,20,50,56):b=Y(32)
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
def build():C1=base1();F1=finish(FB.age(C1,P,'f10'),0);return FB.roofs(F1,P,'f10'),FB.roofs(finish(FB.age(base2(C1),P,'f17'),1,F1),P,'f17')
if __name__=='__main__':
  for n,C in zip(('b15','b11'),build()):cv2.imwrite(f'{sys.argv[1]}/{n}.jpg',cv2.resize(C,(round(BW*2.7),round(BH*2.7)),interpolation=cv2.INTER_AREA),[1,88])
