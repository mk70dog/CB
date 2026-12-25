# 八木邸（1マス90cm）の盤の絵。床・庭は 八木邸（新）の絵 art/yagi2_gemini_src.jpg、瓦・塀・床の間・階段・通りは近江屋の絵 art/omiya1f_board.jpg から写し、
# 壁と戸は図面（yagi90_plan）の表 L のとおり wall3d で描く。python3 tools/yagi90_art.py 出力.jpg [grid]
import sys,cv2,numpy as np
from pathlib import Path
from PIL import Image
import yagi90_plan as q,wall3d as W3
from yagi90_plan import X,Y,cen
RT=Path(__file__).resolve().parent.parent
P=3.5;SH=72;COLS,ROWS=24,30;BW=COLS*36+22.5;BH=Y(ROWS);K=8/9;INK=(22,16,14) # SH＝図面の x に足すと盤の x（西へ2マス）
rnd=np.random.default_rng(7)
def build():
  N8=cv2.imread(str(RT/'art/yagi2_gemini_src.jpg'));O1=cv2.imread(str(RT/'art/omiya1f_board.jpg'));z=1.664
  H,W=round(BH*P),round(BW*P);C=np.zeros((H,W,3),np.uint8)
  n=lambda a,b,c,d:N8[round(b*z):round(d*z),round(a*z):round(c*z)].copy() # 新八木：横1000 とした座標
  g=lambda a,b,c,d:O1[round(b*4):round(d*4),round(a*4):round(c*4)].copy()
  def put(im,x0,y0,x1,y1,mask=None,fe=0):
    a,b,c,d=[round(v*P) for v in(x0+SH,y0,x1+SH,y1)]
    if c-a<1 or d-b<1:return
    im=cv2.resize(im,(c-a,d-b),interpolation=cv2.INTER_AREA if im.shape[1]>=c-a else cv2.INTER_CUBIC);m=np.full((d-b,c-a),255,np.uint8) if mask is None else cv2.resize(mask,(c-a,d-b))
    if fe:
      k=max(1,round(fe*P));m=cv2.copyMakeBorder(m[k:-k,k:-k],k,k,k,k,cv2.BORDER_CONSTANT,value=0);m=cv2.blur(cv2.blur(m,(k,k)),(k,k))
    u,v,s,t=max(0,a),max(0,b),min(W,c),min(H,d)
    if u>=s or v>=t:return
    im=im[v-b:t-b,u-a:s-a];m=m[v-b:t-b,u-a:s-a,None].astype(np.float32)/255;D=C[v:t,u:s];C[v:t,u:s]=(D+(im.astype(np.float32)-D)*m).astype(np.uint8)
  R=lambda s,m0,r0,m1,r1,**k:put(s,X(m0),Y(r0),X(m1),Y(r1),**k)
  def box(x0,y0,x1,y1):a,b,c,d=[round(v*P) for v in(x0+SH,y0,x1+SH,y1)];return max(0,a),max(0,b),min(W,c),min(H,d)
  def shade(x0,y0,x1,y1,k,fe=0):
    a,b,c,d=box(x0,y0,x1,y1);s=C[b:d,a:c];t=cv2.convertScaleAbs(s,alpha=k)
    if fe:f=round(fe*P);m=np.zeros(s.shape[:2],np.float32);m[f:-f,f:-f]=1;m=cv2.blur(cv2.blur(m,(f,f)),(f,f))[...,None];t=(s+(t.astype(np.float32)-s)*m).astype(np.uint8)
    C[b:d,a:c]=t
  def tex(srcs,x0,y0,x1,y1,s,fe,sc): # 地面：切れはしをばらばらに重ねる。sc＝元の絵を縮める割合
    a,b,c,d=box(x0,y0,x1,y1);C[b:d,a:c]=np.uint8(srcs[0].reshape(-1,3).mean(0));keep=C.copy()
    for yy in np.arange(y0-s/2,y1,s*.4):
      for xx in np.arange(x0-s/2,x1,s*.4):
        t=srcs[rnd.integers(len(srcs))];k=int(min(s*P/sc,t.shape[0]-1,t.shape[1]-1));w=k*sc/P;i,j=rnd.integers(0,t.shape[0]-k+1),rnd.integers(0,t.shape[1]-k+1);u=t[i:i+k,j:j+k]
        if rnd.random()<.5:u=u[:,::-1]
        put(u,xx,yy,xx+w,yy+w,None,min(fe,w*.3))
    m=np.zeros((H,W),bool);m[b:d,a:c]=1;C[~m]=keep[~m]
  def cut(im,poly=None,r=None,soft=5): # 物の形に切る
    m=np.zeros(im.shape[:2],np.uint8);h,w=m.shape
    if r:cv2.ellipse(m,(int(w*r[0]),int(h*r[1])),(int(w*r[2]),int(h*r[3])),0,0,360,255,-1)
    return cv2.blur(m,(soft,soft))
  sc=.62
  grass=[n(620,152,740,182),n(100,1385,170,1470),n(180,1412,350,1470),n(345,80,425,178)];mud=[n(330,1250,372,1420),n(170,1225,300,1300),n(560,1235,690,1312)]
  grass=[cv2.convertScaleAbs(t,alpha=1.0) for t in grass]
  # 地面
  tex(grass,X(0),Y(0),X(39),Y(29),30,9,.8)
  for a,b,c,d in((8,23.6,31,26.2),(3.4,21.2,8,25),(15,21.2,24,24.4),(1,12,3.8,28),(25,6,29,24),(6,2.3,24,4.9),(4,1,10,4.4)): # 人の歩く所は土
    for _ in range(int((c-a)*(d-b)*.55)):
      t=mud[rnd.integers(3)];k=min(t.shape[:2])-1;i,j=rnd.integers(0,t.shape[0]-k+1),rnd.integers(0,t.shape[1]-k+1);w=rnd.uniform(44,70);x,y=rnd.uniform(X(a),X(c)),rnd.uniform(Y(b),Y(d));x=min(max(x,X(a)+w*.35),X(c)-w*.35)-w/2;y=min(max(y,Y(b)+w*.35),Y(d)-w*.35)-w/2;put(t[i:i+k,j:j+k],x,y,x+w,y+w,None,w*.3)
  # 水たまり
  def pud(src,x,y,w,h,r=(.5,.5,.47,.44)):im=n(*src);put(im,x-w/2,y-h/2,x+w/2,y+h/2,cut(im,r=r,soft=31))
  pud((525,85,740,158),X(17),Y(1.9),118,42);pud((120,1300,345,1398),X(13),Y(26.4),116,52);pud((690,1235,945,1312),X(33),Y(4.6),128,40);pud((120,1300,345,1398),X(33),Y(8.6),96,40)
  # 坊城通
  st=np.rot90(g(65,1300,915.5,1396));put(cv2.convertScaleAbs(st[:, :],alpha=.8),X(39),0,BW-SH+2,BH)
  # 物（植え込み・井戸・灯籠・飛び石）
  def item(src,x,y,w,r=(.5,.5,.49,.49),sh=1):
    im=n(*src);h=w*im.shape[0]/im.shape[1]
    if sh:shade(x-w*.42,y-h*.3,x+w*.62,y+h*.62,.55,5)
    put(im,x-w/2,y-h/2,x+w/2,y+h/2,cut(im,r=r))
  for (r,c),k in q.OB.items():
    x,y=cen(r,c)
    if k=='木':item((429,14,525,113) if (r+c)%2 else (743,11,841,111),x,y,41,(.5,.5,.485,.485))
    elif k=='井戸':item((115,19,201,105),x,y,38)
    else: # 灯籠：近江屋の寺の石灯籠（火は入れない）
      shade(x-12,y-6,x+20,y+20,.55,5);t=cv2.convertScaleAbs(cv2.cvtColor(cv2.cvtColor(g(478.5,79.5,501.5,102.5),cv2.COLOR_BGR2GRAY),cv2.COLOR_GRAY2BGR),alpha=.34);put(t,x-15,y-15,x+15,y+15,cut(t,r=(.5,.5,.47,.47)))
  ST=[(440,1221,507,1268),(406,1264,467,1303),(366,1302,433,1351),(377,1388,443,1436),(492,1415,559,1463),(598,1410,665,1457),(704,1415,770,1462),(804,1409,870,1457)]
  for i in range(8):x,y=X(28.4)-i*25,Y(24.5)+(6 if i%2 else -6);item(ST[i],x,y,24,sh=0)
  for i in range(3):item(ST[(i*3+1)%8],X(5.6)+(4 if i%2 else -4),Y(21)+20+i*21,22,sh=0)
  for a,b,y in((8.4,11.6,Y(5)-9),(17.4,21.6,Y(5)-9),(17.4,21.6,Y(21)+10)): # 沓脱石
    shade(X(a)-2,y-6,X(b)+5,y+12,.55,3);t=cv2.convertScaleAbs(g(306,124,334,147),alpha=.95);m=np.zeros(t.shape[:2],np.uint8);put(t,X(a),y-7,X(b),y+7);a0,b0,c0,d0=box(X(a),y-7,X(b),y+7);cv2.rectangle(C,(a0,b0),(c0,d0),INK,5)
  # 隣の屋根・長屋門の屋根（棟は縦）
  rf=lambda w,h,y=280:g(797.5-w/K/2,y,797.5+w/K/2,y+h/K) # 近江屋の東の屋根。棟は x≒797.5
  def roof(x0,y0,x1,y1,yy=280,k=1.0):
    shade(x0-2,y0+6,x1+11,y1+10,.5,4);put(cv2.convertScaleAbs(rf(x1-x0,y1-y0,yy),alpha=k),x0,y0,x1,y1);a,b,c,d=box(x0,y0,x1,y1);cv2.rectangle(C,(a,b),(c,d),INK,5)
  C[:round(BH*P),:round((X(0)-13+SH)*P)]=(30,24,20)
  for a,b,yy in((-.6,9.6,280),(9.75,20.4,420),(20.55,30.4,560)):roof(-SH-40,Y(a),X(0)-13,Y(b),yy,.92)
  # 家の床
  def dry(im,lo=4): # 絵に入っている雨の筋を消す
    w=61;u=np.pad(im,((0,0),(w//2,w//2),(0,0)),'reflect');md=np.median(np.lib.stride_tricks.sliding_window_view(u,w,1),-1);d=(im.astype(np.float32)-md).max(2);m=cv2.dilate((d>lo).astype(np.uint8),np.ones((5,5),np.uint8))[...,None]
    return np.where(m>0,md,im).astype(np.uint8)
  hm=dry(n(524,401,736,516));hm=hm[round(1*z):-round(1*z)];vm=np.rot90(hm) # 畳1枚（縁つき）
  T=q.T
  bd=n(160,224,840,266)
  def room(a,b,c,d,nn,mm,M):
    x0,y0,x1,y1=X(a),Y(b),X(c),Y(d);w=nn*T;h=min(mm*T,y1-y0-2);R(np.concatenate([bd]*3,0),a,b,c,d);px=(x0+x1-w)/2;py=(y0+y1-h)/2;ky=h/(mm*T)
    for i,j,u,v in M:
      s=(hm if u>=v else vm);s=cv2.convertScaleAbs(s,alpha=rnd.uniform(1.0,1.1))
      if u>=v and u/v<1.5:s=s[:,:s.shape[1]//2]
      if u<v and v/u<1.8:s=s[:round(s.shape[0]*v/u/2)]
      if rnd.random()<.5:s=s[::-1,::-1]
      A0=(px+i*T,py+j*T*ky,px+(i+u)*T,py+(j+v)*T*ky);put(s,*A0);e=box(*A0);cv2.line(C,(e[0],e[1]),(e[2],e[1]) if u<v else (e[0],e[3]),(26,34,30),2)
  bd=n(160,224,840,266)
  def boards(a,b,c,d,v=False):
    x0,y0,x1,y1=X(a),Y(b),X(c),Y(d);h=26;w=300
    if v:
      s=np.rot90(bd);x=x0
      while x<x1-.1:u=min(h,x1-x);put(s[:round(s.shape[0]*min(1,(y1-y0)/w)),:max(2,round(s.shape[1]*u/h))],x,y0,x+u,y1);x+=u
    else:
      y=y0;f=0
      while y<y1-.1:
        u=min(h,y1-y);t=bd if f%2==0 else bd[:,::-1];put(t[:max(2,round(t.shape[0]*u/h)),:round(t.shape[1]*min(1,(x1-x0)/w))],x0,y,x1,y+u);y+=u;f+=1
  a=q
  R(n(150,835,325,1185),a.W0,a.T1,a.D,a.G);R(n(150,850,325,1180)[:, ::-1],a.W0,a.G,a.D,a.Q)
  boards(a.D-1,a.T1,a.D,a.G,True);shade(X(a.D-1),Y(a.T1),X(a.D),Y(a.G),1.6);boards(a.W1,a.N,a.E,a.V);boards(a.B1,a.K,a.E,a.Q)
  room(a.W1,a.V,a.B0,a.T1,3,4,q.NISI);room(a.B1,a.V,a.E,a.P1,4,5,q.OKU);room(a.B1,a.P1,a.E,a.G,4,3,q.NAKA);room(a.B1,a.G,a.E,a.K,4,2,q.HON);room(a.D,a.G,a.B1,a.Q,3,3,q.UTI)
  room(a.D,a.T1,a.B0,a.G,2,4,[(0,0,1,2),(1,0,1,2),(0,2,1,2),(1,2,1,2)]);room(a.B0,15,a.B1,a.G,.9,1.5,[(0,0,.9,1.5)])
  # 床の間・床脇（部屋は東）・階段（下り口は南）
  mid=Y(a.V)+(Y(a.T1)-Y(a.V))/2;put(cv2.convertScaleAbs(g(356.5,709,391.5,796),alpha=.72),X(a.B0),Y(a.V),X(a.B1),mid);put(cv2.convertScaleAbs(g(356.5,796,391.5,882),alpha=.8),X(a.B0),mid,X(a.B1),Y(a.T1))
  put(cv2.convertScaleAbs(g(629,606,677,790),alpha=.8),X(a.B0),Y(a.T1),X(a.B1),Y(15))
  ob=[('床の間',X(a.B0),Y(a.V)+9,X(a.B1)-3,Y(a.T1)-4)];lamp=[]
  put(n(142,766,266,829),X(a.W0)+4,Y(13)-2,X(a.W0)+4+46,Y(13)+24) # かまど
  x,y=cen(*q.FUD);shade(x-17,y+2,x+21,y+18,.5,3);put(n(694,856,779,899),x-18,y-4,x+18,y+14);ob.append(('机',x-18,y-4,x+18,y+14)) # 文机
  def andon(x,y,r):
    s=cv2.imread(str(RT/'art/andon_top.png'));w=h=15;shade(x-8,y-8,x+11,y+11,.72,3);put(s,x-w/2,y-h/2,x+w/2,y+h/2);ob.append(('行灯',x-w/2,y-h/2,x+w/2,y+h/2));lamp.append((x,y,r))
  L=[(X(6)+17,Y(12)-22,78),(X(24)-17,Y(13)-20,78),(X(24)-17,Y(17)-20,78),(X(8)+17,Y(21)-20,78)]
  # 明かり：家の中は青みの暗さ、行灯の近くは橙
  yy,xx=np.mgrid[0:H:4,0:W:4].astype(np.float32);xx=xx/P-SH;yy=yy/P;lit=np.zeros(xx.shape,np.float32)
  RM=[(X(b),Y(c),X(d),Y(e)) for _,b,c,d,e in q.RM]
  for x,y,r in L:
    rm=next(t for t in RM if t[0]<x<t[2] and t[1]<y<t[3]);v=np.exp(-((xx-x)**2+(yy-y)**2)/(r*r))*((xx>rm[0])&(xx<rm[2])&(yy>rm[1])&(yy<rm[3]));lit=np.maximum(lit,v)
  lit=cv2.resize(cv2.blur(lit,(3,3)),(W,H),interpolation=cv2.INTER_LINEAR)[...,None];ins=np.zeros((H,W,1),np.float32)
  for x0,y0,x1,y1 in((X(6),Y(5),X(24),Y(21)),(X(4),Y(12),X(8),Y(21))):e=box(x0,y0,x1,y1);ins[e[1]:e[3],e[0]:e[2]]=1
  # 寺田屋（b9.jpg）と同じ見え方：畳の色が、灯からの距離ごとに寺田屋の仕上がりと同じになる倍率（B,G,R）
  bl=cv2.blur(C,(31,31)).astype(np.float32);wd_=np.clip((bl[...,2]/(bl[...,1]+1)-1.0)/.2,0,1)[...,None] # 板の間は赤くなりすぎないように
  f=1+lit*(np.float32([.84,2.25,3.8])*(1-wd_)+np.float32([.7,1.3,1.5])*wd_)+ins*(1-lit)*np.float32([.42,.13,-.01]);C[:]=np.clip(C.astype(np.float32)*f,0,255).astype(np.uint8)
  for x,y,r in L:andon(x,y,r)
  # 長屋門：通り抜けの土間と、両わきの屋根
  R(n(150,835,325,1185).transpose(1,0,2),a.G0,a.GATE[0],a.G1,a.GATE[1]);roof(X(a.G0),Y(a.H0),X(a.G1),Y(a.GATE[0]),300);roof(X(a.G0),Y(a.GATE[1]),X(a.G1),Y(a.Z1)+4,700)
  # 壁と戸
  LL=[];door=[]
  for k,b,c,d,e,op in q.L:
    if k=='g':gap=[];pos=b;[ (gap.append(('d',pos+.02,s-.02)),gap.append((t,s,v)),pos:=v) for t,s,v in op];gap.append(('d',pos+.02,e and d-.02));door+=[(b,c,d,e,t,s,v) for t,s,v in op if t=='d'];k,op='w',gap
    else:door+=[(b,c,d,e,t,s,v) for t,s,v in op if t=='d']
    if (b,c,d,e) in((0,0,a.G1,0),(0,a.Z1,a.G1,a.Z1),(0,0,0,a.Z1)) or b==d==a.G1 or (b==d==a.G0) or c==e in(a.H0,):continue
    LL.append((k,X(b)+SH,Y(c),X(d)+SH,Y(e),[(t,(Y(s) if b==d else X(s)+SH),(Y(v) if b==d else X(v)+SH)) for t,s,v in op]))
  sh=lambda t:tuple([t[0]]+[t[1]+SH,t[2],t[3]+SH,t[4]])
  HS=[(X(6)+SH,Y(5),X(24)+SH,Y(12)),(X(8)+SH,Y(12),X(24)+SH,Y(21)),(X(4)+SH,Y(12),X(8)+SH,Y(21)),(X(a.G0)+SH,Y(a.GATE[0]),X(a.G1)+SH,Y(a.GATE[1]))]
  im=W3.draw(Image.fromarray(cv2.cvtColor(C,cv2.COLOR_BGR2RGB)),LL,0,0,P,HS,[sh(t) for t in ob],[(x+SH,y,r) for x,y,r in lamp],amb=.42,seam=1);C[:]=cv2.cvtColor(np.asarray(im),cv2.COLOR_RGB2BGR)
  for b,c,d,e,t,s,v in door: # 出入りする板戸は、橙がかった明るい色で見分ける
    x0,y0,x1,y1=(X(b)-9,Y(s)+3.5,X(b)+9,Y(v)-3.5) if b==d else (X(s)+3.5,Y(c)-9,X(v)-3.5,Y(c)+9);i=box(x0,y0,x1,y1);u=C[i[1]:i[3],i[0]:i[2]];h=u.astype(np.float32);m=((h[:,:,2]>h[:,:,0]*1.2)&(h.max(2)>18)&(h.max(2)<105)).astype(np.uint8);wd=np.zeros(m.shape,np.uint8);w_=round(3.4*P)
    if b==d:j=m.shape[1]//2;wd[:,j-w_:j+w_]=1
    else:j=m.shape[0]//2;wd[j-w_:j+w_]=1
    k=(m&wd)>0;u[k]=np.clip(h[k]*np.float32([1.25,1.55,1.85]),0,255).astype(np.uint8)
  # 塀
  hw=cv2.convertScaleAbs(g(577,159.5,675,183.5),alpha=.95);sw=cv2.convertScaleAbs(g(237,192,259.5,262),alpha=.95);w2=11;c0=cv2.convertScaleAbs(g(237,159.5,261,184),alpha=.95);c1=cv2.convertScaleAbs(g(676.5,159.5,700.5,184),alpha=.95)
  def hwall(x0,x1,y):
    shade(x0,y+w2-1,x1,y+w2+10,.55,2);x=x0
    while x<x1-.1:k=min(98*K,x1-x);put(hw[:,:round(k/K*4)],x,y-w2,x+k,y+w2);x+=k
  def vwall(x,y0,y1):
    shade(x+w2-1,y0,x+w2+9,y1,.55,2);y=y0
    while y<y1-.1:k=min(70*K,y1-y);put(sw[:round(k/K*4)],x-w2,y,x+w2,y+k);y+=k
  xa,xb=X(0),X(a.G1);yt,yb=Y(0),Y(a.Z1);hwall(xa,xb,yt);vwall(xa,yt,yb);vwall(xb,yt,Y(a.H0));hwall(xa,X(a.G0),yb)
  put(c0,xa-w2,yt-w2,xa+w2,yt+w2);put(c1,xb-w2,yt-w2,xb+w2,yt+w2);put(c0[::-1],xa-w2,yb-w2,xa+w2,yb+w2);roof(X(a.G0),Y(a.GATE[1]),X(a.G1),Y(a.Z1)+11,700)
  y=Y(a.Z1)+11;put(cv2.convertScaleAbs(g(65,1512,65+(39*18+13)/K,1512+(BH-y)/K),alpha=.9),X(0)-13,y,X(39),BH) # 南の隣家の屋根
  # 雨
  ov=np.zeros((H,W),np.uint8)
  for _ in range(150):x,y=rnd.integers(0,W),rnd.integers(0,H);l=rnd.integers(60,150);(any(X(b)-3<(x-l*f*.16)/P-SH<X(d)+3 and Y(c)-4<(y+l*f)/P<Y(e)+3 for b,c,d,e in((6,5,24,12.1),(4,12,24,20),(4,20,15,21)) for f in(0,.5,1))) or cv2.line(ov,(int(x),int(y)),(int(x-l*.16),int(y+l)),int(rnd.integers(50,120)),1,cv2.LINE_AA)
  C[:]=np.clip(C.astype(np.float32)+ov[...,None]*np.float32([.8,.72,.6]),0,255).astype(np.uint8)
  return C
def grid(C):
  D=cv2.convertScaleAbs(C,alpha=1.25)
  for r in range(q.Z1):
    for c in range(21):
      x,y=cen(r,c);p=np.int32([[(x+SH+q.R*np.cos(np.radians(t)))*P,(y+q.R*np.sin(np.radians(t)))*P] for t in(-90,-30,30,90,150,210)])
      if (r,c) in q.Z:cv2.polylines(D,[p],True,(170,190,205),2,cv2.LINE_AA)
  return cv2.addWeighted(D,.62,cv2.convertScaleAbs(C,alpha=1.25),.38,0)
if __name__=='__main__':
  C=build()
  if len(sys.argv)>2:C=grid(C)
  cv2.imwrite(sys.argv[1],C,[1,90])
