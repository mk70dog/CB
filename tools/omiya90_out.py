# 近江屋（1マス90cm）の家の外の絵：アプリの盤の絵（art/omiya1f_board.jpg、1座標＝4点）の部品を置き直す。
# 屋根・木・墓石は 80/90 に縮めて本来の大きさにそろえる。河原町通は7段→3段、寺は5段→11段。
import cv2,numpy as np
from pathlib import Path
RT=Path(__file__).resolve().parent.parent
P=4;K=8/9;Y=lambda r:28.5+31.1769*(r-.5);X=lambda m:13.5+18*m;cen=lambda r,q:(22.5+36*q+(18 if r%2 else 0),28.5+31.1769*r)
BW=850.5;R0,R1=-6,44;TOP=Y(R0)-12
GRAVE=[(5,18),(5,19),(5,20),(5,21),(7,18),(7,19),(7,20)]
TREE=[(1,17),(2,19),(3,21),(-4,18),(-4,21),(3,0),(-1,1),(-4,2)]
# 寺の庭：池（まん中と、まわりの6マス）・石組・もみじ・灯籠。池と石組・もみじ・灯籠は入れない
POND=[(-1,19),(-2,19),(-2,20),(-1,18),(-1,20),(0,19),(0,20)];ROCK=[(-3,19),(0,21)];MOMIJI=[(-2,17)];TORO=[(-2,21)]
HALL=(128.5,-134.5,386.5,13.5);PATH=490.5
def make(f,L=None): # L を渡すと、家の中も絵で描く
  A=cv2.imread(str(RT/'art/omiya1f_board.jpg'));H=round((Y(R1)-TOP)*P);W=round(BW*P);C=np.zeros((H,W,3),np.uint8);rnd=np.random.default_rng(4)
  g=lambda x0,y0,x1,y1:A[round(y0*P):round(y1*P),round(x0*P):round(x1*P)]
  def put(im,x0,y0,x1,y1,mask=None,fe=0): # 座標の四角へ。fe＝ふちをぼかす幅
    a,b,c,d=[round(v*P) for v in(x0,y0-TOP,x1,y1-TOP)];im=cv2.resize(im,(c-a,d-b),interpolation=cv2.INTER_AREA if im.shape[1]>=c-a else cv2.INTER_CUBIC)
    m=np.full((d-b,c-a),255,np.uint8) if mask is None else cv2.resize(mask,(c-a,d-b))
    if fe:
      k=round(fe*P);m=cv2.copyMakeBorder(m[k:-k,k:-k],k,k,k,k,cv2.BORDER_CONSTANT,value=0);m=cv2.blur(cv2.blur(m,(k,k)),(k,k))
    u,v,s,t=max(0,a),max(0,b),min(W,c),min(H,d)
    if u>=s or v>=t:return
    im=im[v-b:t-b,u-a:s-a];m=m[v-b:t-b,u-a:s-a,None].astype(np.float32)/255;D=C[v:t,u:s];C[v:t,u:s]=(D+(im.astype(np.float32)-D)*m).astype(np.uint8)
  def tex(src,x0,y0,x1,y1,s=34,fe=9): # 地面：見本の切れはしをばらばらに重ねて広げる
    sh,sw=src.shape[:2];s=min(s,sh/P-1,sw/P-1);n=int(s*P);u,v,q,t=[round(z*P) for z in(max(0,x0),y0-TOP,min(BW,x1),y1-TOP)];C[max(0,v):t,u:q]=np.uint8(src.reshape(-1,3).mean(0))
    for y in np.arange(y0-s/2,y1,s*.36):
      for x in np.arange(x0-s/2,x1,s*.36):
        i,j=rnd.integers(0,sh-n+1),rnd.integers(0,sw-n+1);t=src[i:i+n,j:j+n]
        if rnd.random()<.5:t=t[:,::-1]
        put(t,x+rnd.uniform(-3,3),y+rnd.uniform(-3,3),x+s,y+s,None,fe)
  gravel,grass,dirt=g(690,97,775,150),g(2,2,112,82),g(712,205,745,258)
  dirt2=g(150,215,228,300)
  # 地面
  C[:]=np.uint8(gravel.reshape(-1,3).mean(0));tex(gravel,0,TOP,BW,Y(5)+10)
  tex(grass,0,TOP,92,Y(4)-6);tex(grass,0,TOP,350,-75);tex(grass,585,TOP,BW,96)
  tex(dirt2,0,Y(5)+4,195,Y(13)+20);tex(dirt2,630,Y(5)-6,BW,Y(8)+8)
  c=g(425,0,636,118);put(c,PATH-119.5,0,PATH+91.5,118,None,11);put(c[::-1],PATH-119.5,-118,PATH+91.5,0,None,11);c=g(500,0,590,40);put(c,PATH-44.5,0,PATH+45.5,40,None,5);put(c[::-1],PATH-44.5,-40,PATH+45.5,0,None,5)
  c=g(520,0,569,159);put(c,PATH-24.5,0,PATH+24.5,159);put(c[::-1],PATH-24.5,-159,PATH+24.5,0);put(g(520,96,569,120),PATH-24.5,-183,PATH+24.5,-159) # つなぎ目の石畳
  # お堂：棟（y=9）から北は、南の屋根を折り返す。向拝の所は瓦だけの所を写す
  hx0,hy0,hx1,hy1=HALL;sh=g(300,60,425,110);put(g(121,92,411,121),hx0,hy1,hx1,hy1+29*K,None,0)
  put(g(268,121,516,152),hx0+(268-121)*K,hy1+30*K,PATH-24,hy1+61*K) # 石畳
  north=g(121,9,411,91).copy();a=round((229-121)*P);b=round((302-121)*P);t=g(302,9,352,91);t=np.hstack([t,t[:,::-1]])[:,:b-a];north[round(44*P):,a:b]=t[round(44*P):]
  o=lambda s:np.where((np.indices(s.shape[:2])[1]>=0),255,0).astype(np.uint8)
  put(north[::-1],hx0,hy0,hx1,hy1-82*K);put(g(121,9,411,91),hx0,hy1-82*K,hx1,hy1);put(g(121,3,411,15),hx0,hy1-88*K,hx1,hy1-76*K)
  # 木（草の上の2本を写す）・墓石
  def disc(n):m=np.zeros((n,n),np.uint8);cv2.circle(m,(n//2,n//2),int(n*.43),255,-1);return cv2.blur(m,(n//12,n//12))
  def oval():m=np.zeros((160,220),np.uint8);cv2.ellipse(m,(110,78),(88,64),0,0,360,255,-1);return cv2.blur(m,(9,9))
  for i,(r,q) in enumerate(TREE):
    x,y=cen(r,q);u,v=[(691.5,57.5),(796.5,60.5)][i%2];s=43;im=g(u-s,v-s,u+s,v+s);z=s*K;put(im,x-z,y-z,x+z,y+z,disc(200))
  for r,q in GRAVE:x,y=cen(r,q);z=K;put(g(744,169,782,208),x-16.5*z,y-15.5*z,x+21.5*z,y+23.5*z,None,1.5)
  # 寺の庭
  I=lambda x,y:(round(x*P*16),round((y-TOP)*P*16))
  def poly(pts,col,ln=None,w=1):
    a=np.array([I(*t) for t in pts],np.int32)
    if col is not None:cv2.fillPoly(C,[a],col,cv2.LINE_AA,4)
    if ln is not None:cv2.polylines(C,[a],True,ln,w,cv2.LINE_AA,4)
  def el(x,y,a,b,ang,col,ln=None,w=3):
    cv2.ellipse(C,I(x,y),(round(a*P*16),round(b*P*16)),ang,0,360,col,-1,cv2.LINE_AA,4)
    if ln is not None:cv2.ellipse(C,I(x,y),(round(a*P*16),round(b*P*16)),ang,0,360,ln,w,cv2.LINE_AA,4)
  INK=(22,16,14);px,py=cen(*POND[0]);rad=lambda t:44+4*np.sin(2*t+.6)+3.5*np.sin(3*t+1.9)
  ring=lambda k:[(px+rad(t)*k*np.cos(t),py+rad(t)*k*np.sin(t)*.94) for t in np.linspace(0,2*np.pi,90,endpoint=False)]
  def glow(x,y,rr,amt): # 灯籠のあかり
    a,b=round(x*P),round((y-TOP)*P);n=round(rr*P);D=C[b-n:b+n,a-n:a+n].astype(np.float32);g2=np.zeros(D.shape[:2],np.float32);cv2.circle(g2,(n,n),int(n*.45),1,-1);g2=cv2.blur(cv2.blur(g2,(n//2,n//2)),(n//2,n//2))[:,:,None]
    C[b-n:b+n,a-n:a+n]=np.clip(D*(1+g2*np.float32([.5,1.3,1.8])*amt),0,255).astype(np.uint8)
  gx,gy=cen(*TORO[0]);glow(gx,gy,52,1)
  poly(ring(1.1),(26,34,30));poly(ring(.98),(58,40,22),INK,8);poly(ring(.8),(74,50,26));poly([(x+3,y+4) for x,y in ring(.55)],(84,58,31)) # 水
  for a,b,w in((-20,-14,16),(8,-22,12),(14,10,18),(-14,20,13),(-28,4,8)):cv2.ellipse(C,I(px+a,py+b),(w*P*16,3*P*16),0,195,345,(128,98,62),3,cv2.LINE_AA,4)
  for a,b,z in((-25,17,4.5),(-17,24,3.6),(-29,25,3.2),(24,-20,4)): # 浮き葉
    cv2.ellipse(C,I(px+a,py+b),(round(z*P*16),round(z*.8*P*16)),0,30,350,(48,74,46),-1,cv2.LINE_AA,4);cv2.ellipse(C,I(px+a,py+b),(round(z*P*16),round(z*.8*P*16)),0,30,350,INK,2,cv2.LINE_AA,4)
  for a,b,g3,k in((4,2,25,(40,70,190)),(-8,-5,-35,(170,180,190))): # 鯉
    c,d=np.cos(np.radians(g3)),np.sin(np.radians(g3));poly([(px+a-c*5,py+b-d*5),(px+a-c*9-d*2.4,py+b-d*9+c*2.4),(px+a-c*9+d*2.4,py+b-d*9-c*2.4)],k,INK,2);el(px+a,py+b,5.6,2,g3,k,INK,2)
  t=0
  while t<2*np.pi-.06: # 池のふちの石
    z=rnd.uniform(4.2,7);t+=z/46;x,y=px+rad(t)*np.cos(t),py+rad(t)*np.sin(t)*.94;v=rnd.uniform(.8,1.15);ang=np.degrees(t)+90+rnd.uniform(-12,12)
    el(x+1,y+1.6,z,4.6,ang,(24,22,20));el(x,y,z,4.3,ang,tuple(int(q*v) for q in(92,78,70)),INK,3);el(x-.8,y-1.2,z*.55,1.7,ang,tuple(int(q*v) for q in(116,99,90)));t+=z/46
  def rock(x,y,z): # 石組
    b=[(x+z*np.cos(a)*k,y+z*np.sin(a)*k*.85) for a,k in zip(np.linspace(0,2*np.pi,9,endpoint=False),(1,.9,1.05,.88,1,.92,1.06,.9,.97))]
    poly([(u+z*.3,v+z*.3) for u,v in b],(26,30,24));poly(b,(84,72,64),INK,5);q=(x-z*.15,y-z*.2);poly([b[4],b[5],b[6],b[7],q],(116,100,90),INK,2);poly([b[7],b[8],b[0],q],(98,84,76),INK,2)
  x,y=cen(*ROCK[0]);rock(x-7,y+4,8);rock(x+9,y+5,7);rock(x,y-3,12);x,y=cen(*ROCK[1]);rock(x+8,y+5,7);rock(x-2,y,12)
  def bush0(x,y,z,red=0):
    im=g(262,200,293,231)
    if red:h=cv2.cvtColor(im,cv2.COLOR_BGR2HSV);h[:,:,0]=5;h[:,:,1]=cv2.add(h[:,:,1],90);h[:,:,2]=cv2.convertScaleAbs(h[:,:,2],alpha=1.7);im=cv2.cvtColor(h,cv2.COLOR_HSV2BGR)
    put(im,x-z,y-z,x+z,y+z,disc(120))
  x,y=cen(*MOMIJI[0]);el(x+6,y+7,20,18,0,(24,32,26))
  for a,b,z in((-9,5,15),(9,6,14),(0,-8,17),(0,3,13)):bush0(x+a,y+b,z,1)
  for x,y,z in((672,-50,10),(756,-66,11),(745,56,10),(690,49,9),(806,2,11)):bush0(x,y,z)
  put(g(480,81,501,102.5),gx-10.5,gy-11,gx+10.5,gy+11)
  for i,(x,y) in enumerate(((588,16),(607,23),(627,17),(646,24),(664,18))):put(g(533,178,556,195),x-10,y-7.5,x+10,y+7.5,oval())
  # 裏庭
  lawn=g(500,215,650,340);xa,xe=X(10),X(34);tex(g(560,200,640,330),xa,Y(5),xe,Y(15)+6)
  for i in range(9):t=i/8;x=X(26.5)-(X(26.5)-X(24))*min(1,t*1.4);y=Y(5)+24+i*33;put(g(533,178,556,195),x-11,y-8,x+11,y+8,oval())
  def bush(x,y):put(g(262,200,293,231),x-14,y-14,x+14,y+14,disc(120))
  for r,m in((6.4,11.6),(9.6,11.7),(13,11.6),(6.4,32.3)):bush(X(m),Y(r))
  # まわりの屋根
  roof=lambda x0,y0,x1,y1,s:put(s,x0,y0,x1,y1)
  sd=lambda x0,y0,x1,y1:put(cv2.convertScaleAbs(C[round((y0-TOP)*P):round((y1-TOP)*P),round(x0*P):round(x1*P)],alpha=.55),x0,y0,x1,y1)
  sd(80,Y(5),104,Y(12)+8);roof(0,Y(5),86,Y(12),g(121.5-86/K,169,121.5,356))
  roof(0,Y(13),xa,Y(35)+26,g(265.5-xa/K,419,265.5,1227));roof(xe+1,Y(8),BW,Y(35)+26,g(681,263,681+(BW-xe-1)/K,1227))
  if f:roof(X(14),Y(5),X(22),Y(11),g(337.5,172,481.5,386)) # 二階から見た土蔵の屋根
  # 南：石畳2段・溝1段・通り3段・向かいの屋根3段
  y0,y1=Y(35),Y(38);put(g(65,1226,915.5,1291.2),0,y0+28.3,BW,y1)
  for s,t,u,v in((265.5,505,xa,X(24.2)),(505,530,X(24.2),X(25)),(530,668.5,X(25),X(33)),(668.5,679.5,X(33),xe)):put(g(s,1202,t,1226),u,y0,v,y0+28.3)
  put(g(65,1291.2,915.5,1398),0,y1,BW,y1+107);put(g(65,1470,915.5,1508),0,Y(41)-38,BW,Y(41),None,8)
  put(g(65,1508,915.5,1597.5),0,Y(41),BW,Y(44));put(g(400,1496,634,1510),400-65,Y(41)-12,634-65,Y(41)+2)
  if L:import omiya90_in as IN;IN.rooms(f,put,lambda f:cv2.imread(str(RT/f'art/omiya{f+1}f_board.jpg')),C,P,TOP,L,X,Y,cen)
  # 塀（この上に重ねる）
  B=C.copy();C[:]=0;hw=g(577,159.5,675,183.5);sw=g(237,192,259.5,262);w2=11
  def hwall(x0,x1,y):
    x=x0
    while x<x1-.1:n=min(98*K,x1-x);put(hw[:,:round(n/K*P)],x,y-w2,x+n,y+w2);x+=n
  def vwall(x,y0,y1):
    y=y0
    while y<y1-.1:n=min(70*K,y1-y);put(sw[:round(n/K*P)],x-w2,y,x+w2,y+n);y+=n
  yt=Y(R0)
  def gate(x0,x1,y):
    put(g(526,167,560,173.5),x0+7,y-4,x1-7,y+3)
    for a,b,x in((515,524.5,x0),(565.5,573,x1-8)):put(g(a,159.5,b,183),x,y-w2,x+8,y+w2)
  hwall(0,PATH-34,yt);hwall(PATH+34,BW,yt);gate(PATH-34,PATH+34,yt)
  vwall(xa,Y(5),Y(13));vwall(xe,Y(5),Y(8));hwall(xa,X(24)-6,Y(5));hwall(X(29)+6,xe,Y(5))
  gate(X(24)-6,X(29)+6,Y(5))
  put(g(237,159.5,261,184),xa-w2,Y(5)-w2,xa+w2,Y(5)+w2);put(g(676.5,159.5,700.5,184),xe-w2,Y(5)-w2,xe+w2,Y(5)+w2)
  al=(C.max(2)>0).astype(np.uint8)*255;al=cv2.morphologyEx(al,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8));k=1.35 if not f else .75
  D=cv2.convertScaleAbs(B,alpha=k)
  if L and f: # 二階：家の中は明るく、外だけ暗く
    for x0,y0,x1,y1 in((xa-5,Y(15)-6,xe+5,Y(35)+4),(X(26)-6,Y(12)-6,xe+6,Y(15))):
      a,b,c,d=[round(v*P) for v in(x0,y0-TOP,x1,y1-TOP)];D[b:d,a:c]=cv2.convertScaleAbs(B[b:d,a:c],alpha=1.35)
  return D,np.dstack([cv2.convertScaleAbs(C,alpha=k),al])
if __name__=='__main__':
  b,w=make(0);m=w[:,:,3:]>0;cv2.imwrite('/tmp/omiya/out.jpg',cv2.resize(np.where(m,w[:,:,:3],b),None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA))
