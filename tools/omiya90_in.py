# 近江屋（1マス90cm）の家の中の絵：床・畳・階段・家具をアプリの盤の絵から移し、壁と戸は図面の表 L のとおり wall3d で描く。omiya90_out.make から呼ぶ
import cv2,numpy as np
from PIL import Image
import wall3d as W
from pathlib import Path
RT_=Path(__file__).resolve().parent.parent
INK=(22,16,14);KAMA2=(13,16)
def rooms(f,put,src,C,P,TOP,L,X,Y,cen):
  A=src(f)[:, :]
  g=lambda x0,y0,x1,y1,s=A:s[round(y0*P):round(y1*P),round(x0*P):round(x1*P)].copy()
  xa,xb,xc,xd,xe=[X(m) for m in(10,15,17,26,34)]
  R=lambda s,m0,r0,m1,r1:put(s,X(m0),Y(r0),X(m1),Y(r1))
  def stack(s,n,ax): # 板を折り返しながら並べる
    return np.concatenate([s if i%2==0 else np.flip(s,ax) for i in range(n)],ax)
  def rect(x0,y0,x1,y1,c,ln=INK,w=4):
    p=(round(x0*P),round((y0-TOP)*P));q=(round(x1*P),round((y1-TOP)*P));cv2.rectangle(C,p,q,c,-1);cv2.rectangle(C,p,q,ln,w)
  def shade(x0,y0,x1,y1,k):
    a,b,c,d=[round(v*P) for v in(x0,y0-TOP,x1,y1-TOP)];C[b:d,a:c]=cv2.convertScaleAbs(C[b:d,a:c],alpha=k)
  def kura(): # 土蔵：しっくいの厚い壁・板の間・東西の箪笥の棚・北に長持2つ・南の戸
    x0,y0,x1,y1=X(14),Y(5),X(22),Y(11);WH=(142,128,120)
    rect(x0-8,y0,x1+8,y1+8,WH,INK,6);R(stack(g(362,953,565,1004),4,0),14,5,22,11);rect(x0+3,y0,x1-3,y0+14,(96,84,78),INK,3)
    a,b,c,d=[round(v*P) for v in(x0,y0-TOP,x1,y1-TOP)];cv2.rectangle(C,(a,b),(c,d),INK,5)
    for q in((x0,x0+4),(x1-4,x1)):rect(q[0],y0,q[1],y1,(168,154,146),INK,3)
    rect(x0,y1-4,x1,y1,(110,98,92),INK,3)
    t=g(649.5,1016,678.5,1131.5);t=np.concatenate([t,t[:t.shape[0]//2]],0)
    put(t,x1-21,y0+15,x1-4,y1-5);put(t[:,::-1],x0+4,y0+15,x0+21,y1-5) # 棚（引き出しを内へ）
    for r,q in((5,8),(5,9)): # 長持
      x,y=cen(r,q);y+=2;shade(x-14,y+12,x+17,y+17,.55);put(g(557,1070,593,1086.5),x-15.5,y-11,x+15.5,y+12)
      for u in(-10.5,10.5):rect(x+u-1.2,y-11,x+u+1.2,y+12,(46,38,34),INK,2)
      rect(x-3,y+5,x+3,y+11,(70,92,108),INK,2)
    rect(X(16),y1-5,X(21),y1+9,(44,40,46),INK,5);dr=g(384.5,367.5,434.5,384) # 戸：敷居の石と、両側へ開いた黒い扉
    put(g(383,384,436.5,388.5),X(16),y1+3,X(21),y1+10);R(g(445,900,569,912),16,10.86,21,11.08)
    w2=(X(21)-X(16))/2;m=dr.shape[1]//2;put(dr[:,:m],X(16)-w2*.62,y1+3,X(16),y1+13);put(dr[:,m:],X(21),y1+3,X(21)+w2*.62,y1+13)
  def okukai(s): # 奥の階段：段の奥行きと木目はそのまま、横は板を足して1.8mに
    K=8/9;h=round((Y(23)-Y(18))/K*P);w=round((X(34)-X(30))/K*P);s=s[-h:];n=w-s.shape[1];q=s[:,round(12*P):round(12*P)+n][:,::-1];c=round(12*P);return np.hstack([s[:,:c],q,s[:,c:]])
  ob=[];lamp=[]
  # 机・樽（v693）。木の板は店の間の机の天板から
  TOP_=src(0)[round(1070*P):round(1086*P),round(557.5*P):round(594*P)].copy();PT={}
  def part(n):
    if n not in PT:PT[n]=cv2.imread(str(RT_/f'parts/{n}.png'),-1)
    return PT[n]
  def pic(n,cx,cy,w,k=.62): # 上にのせる小物（絵の大きさ w）
    m=part(n);h=w*m.shape[0]/m.shape[1];im=cv2.convertScaleAbs(m[:,:,:3],alpha=k);im=np.uint8(np.clip(im.astype(np.float32)*np.float32([.82,.95,1.05]),0,255));put(im,cx-w/2,cy-h/2,cx+w/2,cy+h/2,m[:,:,3])
  def desk(x0,y0,x1,y1): # 影・天板・墨の線
    a,b,c,d=[round(v*P) for v in(x0,y0-TOP,x1,y1-TOP)];z=round(5*P);poly=np.array([[a+z//2,d-2],[a+z,d+z],[c+z,d+z],[c+z,b+z],[c-2,b+z//2]]);M=np.zeros(C.shape[:2],np.uint8)[b-z:d+3*z,a-z:c+3*z];cv2.fillPoly(M,[poly-[a-z,b-z]],255);M=cv2.blur(M,(9,9))[...,None].astype(np.float32)/255*.55;q=C[b-z:d+3*z,a-z:c+3*z];q[:]=(q*(1-M)).astype(np.uint8)
    v=(y1-y0)>(x1-x0);t=np.rot90(TOP_) if v else TOP_;im=cv2.resize(t,(c-a,d-b),interpolation=cv2.INTER_CUBIC);C[b:d,a:c]=cv2.convertScaleAbs(im,alpha=1.12);cv2.rectangle(C,(a,b),(c,d),INK,6);cv2.rectangle(C,(a+7,b+7),(c-7,d-7),(38,46,74),2)
  def taru(x,y,r,k=1.): # 樽ひとつ（ふた・たが・影）
    u,v,n=round(x*P),round((y-TOP)*P),round(r*P);z=n//2;q=C[v-n-4:v+n+z+6,u-n-4:u+n+z+6];M=np.zeros(q.shape[:2],np.uint8);cv2.circle(M,(n+4+z//2,n+4+z//2),n,255,-1);M=cv2.blur(M,(9,9))[...,None].astype(np.float32)/255*.6;q[:]=(q*(1-M)).astype(np.uint8)
    im=cv2.convertScaleAbs(cv2.resize(TOP_,(2*n,2*n),interpolation=cv2.INTER_CUBIC),alpha=1.12*k);im=np.uint8(np.clip(im*np.float32([1.02,1.08,.95]),0,255));M=np.zeros((2*n,2*n),np.uint8);cv2.circle(M,(n,n),n-1,255,-1);D=C[v-n:v+n,u-n:u+n];D[M>0]=im[M>0]
    for g_ in(-.45,-.05,.38):h=int(n*np.sqrt(max(0,.62-g_*g_)));cv2.line(C,(u-h,v+round(g_*n)),(u+h,v+round(g_*n)),(30,38,58),3)
    cv2.circle(C,(u,v),round(n*.8),(24,28,42),3);cv2.circle(C,(u,v),round(n*.9),tuple(int(z*k) for z in(50,74,96)),5);cv2.circle(C,(u,v),n,INK,5)
  def pile(): # 北の土間の外の樽の山（R17 高い・R16 中・Q17 低い）。すのこの上に積む。となりの屋根（x=625）と土間の壁（y=387）にかからないように寄せる（ダルマさん 18:32）
    def grd(x0,y0,x1,y1): # 地面の影と、すのこ
      a,b,c,d=[round(v*P) for v in(x0,y0-TOP,x1,y1-TOP)];z=60;q=C[b-z:d+z,a-z:min(c+z,round(X(34)*P)-3)];M=np.zeros(q.shape[:2],np.uint8);cv2.rectangle(M,(z-14,z-14),(c-a+z+14,q.shape[0]-z+14),255,-1);M=cv2.blur(cv2.blur(M,(25,25)),(25,25))[...,None]/255*.6;q[:]=(q*(1-M)).astype(np.uint8)
      n=max(3,round((y1-y0)/6))
      for k in range(n):u,v=round(b+(d-b)*k/n)+2,round(b+(d-b)*(k+1)/n)-3;cv2.rectangle(C,(a,u),(c,v),(30,40,56),-1);cv2.rectangle(C,(a,u),(c,v),INK,2)
    def tier(pts,lv,k): # lv 段。下の段が左上に少しのぞく
      for t in range(lv-1,0,-1):
        for x,y in pts:taru(x-.6*t,y-2.6*t,7.9,k*.55)
      for x,y in pts:taru(x,y,7.9,k)
    grd(581,314,616,346);grd(560,347,623,380)
    tier([(590.5,336.5),(606.5,336.5),(598.5,322.5)],1,.62)
    tier([(570.5,356),(586.5,356),(570.5,371.6),(586.5,371.6)],2,.74)
    tier([(601.4,355.6),(614.6,355.6),(601.4,371.4),(614.6,371.4)],3,.9)
  def tawara(x,y,a,b,k=1.): # 米俵
    q=lambda u,v:(round(u*P),round((v-TOP)*P));u,v=q(x,y);A_,B_=round(a*P),round(b*P);cv2.ellipse(C,(u+8,v+10),(A_,B_),0,0,360,(14,16,20),-1)
    c1=tuple(int(z*k) for z in(62,112,134));cv2.ellipse(C,(u,v),(A_,B_),0,0,360,c1,-1)
    for t in range(-A_+8,A_-6,9):h=int(B_*np.sqrt(1-(t/A_)**2));cv2.line(C,(u+t,v-h+3),(u+t+3,v+h-3),(44,84,104),1)
    for t in(-.55,0,.55):h=int(B_*np.sqrt(1-t*t));cv2.line(C,(u+round(t*A_),v-h),(u+round(t*A_),v+h),(30,54,72),5)
    cv2.ellipse(C,(u,v),(A_,B_),0,0,360,INK,4)
  def hako(x0,y0,x1,y1,k=1.): # 木箱
    a,b,c,d=[round(v*P) for v in(x0,y0-TOP,x1,y1-TOP)];q=C[b+8:d+10,a+8:c+10];q[:]=cv2.convertScaleAbs(q,alpha=.5);im=cv2.resize(TOP_,(c-a,d-b));C[b:d,a:c]=np.uint8(np.clip(im*np.float32([1.05,1.25,1.1])*k,0,255))
    for t in(.33,.66):y=round(b+(d-b)*t);cv2.line(C,(a,y),(c,y),(24,34,54),2)
    cv2.line(C,(a+4,b+4),(c-4,d-4),(40,58,88),7);cv2.rectangle(C,(a+3,b+3),(c-3,d-3),(44,64,96),6);cv2.rectangle(C,(a,b),(c,d),INK,5)
  def tarus(r,q): # 部屋の樽3つ
    x,y=cen(r,q)
    for dx,dy in((-8,-7),(8,-7),(0,7)):taru(x+dx,y+dy,8)
  cx_=lambda r,q:cen(r,q)[0];cy_=lambda r,q:cen(r,q)[1]
  def hdesk(r,q0,n):x=cx_(r,q0);y=cy_(r,q0);q=(x-14,y-11.5,x+36*(n-1)+14,y+10.5);desk(*q);ob.append(('座卓',)+q);return q
  def andon(s,x,y): # 行灯（20×23）
    put(s,x,y,x+20,y+22.5);ob.append(('行灯',x,y,x+20,y+22.5));lamp.append((x+10,y+11,95))
  # 部屋は「壁の線から壁の線まで」を写す。中の行灯・家具の場所も同じ割合で動く
  oy=lambda r:28.5+31.1769*(r-.5)
  def RR(src0,m0,r0,m1,r1,th=()):
    x0,y0,x1,y1=src0;R(g(*src0),m0,r0,m1,r1);U=lambda x:X(m0)+(x-x0)*(X(m1)-X(m0))/(x1-x0);V=lambda y:Y(r0)+(y-y0)*(Y(r1)-Y(r0))/(y1-y0)
    for k,a,b,c,d in th:
      q=(U(a),V(b),U(c),V(d));ob.append((k,)+q)
      if k=='行灯':lamp.append(((q[0]+q[2])/2,(q[1]+q[3])/2,95))
  def mats(x0,y0,n,m,M): # 畳を1枚ずつ（京間 191×95.5cm）
    h=B[round(1053*P):round(1098*P),round(432.5*P):round(514*P)];v=B[round(1015*P):round(1098*P),round(392*P):round(432.5*P)];t=95.5*.4
    for x,y,w,q in M:put(h if w==2 else v,x0+x*t,y0+y*t,x0+(x+w)*t,y0+(y+q)*t)
  a0,b0,c0,d0,e0=265.5,355.5,391.5,571.5,679.5
  if f==0:
    ys=[(oy(16),733,Y(15),636),(733,797,636,699),(797,883,699,757),(883,920,757,797),(920,oy(38),797,Y(35))]
    for s0,s1,t0,t1 in ys:put(g(a0,s0,b0,s1),xa,t0,xb,t1)
    ob+=[('かまど',xa+3,636,xa+33,699),('井戸',xa+2,757,xa+35,797)]
    RR((b0,oy(16),c0,oy(22)),15,15,17,20);RR((c0,oy(16),d0,oy(22)),17,15,26,20,[('行灯',396,517,419,542)])
    RR((b0,oy(22),c0,oy(28)),15,20,17,25,[('軸',358,723,367,766),('地袋',358,800,377,877)])
    RR((c0,oy(22),d0,oy(28)),17,20,26,25,[('行灯',543,856,566,879)])
    R(stack(g(362,953,565,1004),2,0),15,25,26,29)
    R(stack(g(579.2,525,615.2,1003),4,1),26,15,34,29)
    shade(X(24)-6,Y(25),X(24),Y(28),.6);R(g(622,603,677,746)[::-1],24,25,26,28);ob.append(('階段',X(24),Y(25),xd,Y(28))) # v693：階段は1つ。南から上がる
    tb=g(552,1064,612,1097);A[round(1064*P):round(1097*P),round(552*P):round(612*P)]=g(552,1028,612,1061)
    RR((b0,oy(32),650,1129),15,29,34,33,[('行灯',361,1017,381,1039)])
    q=hdesk(31,11,2);pic('fuzukue',q[0]+15,(q[1]+q[3])/2,20) # 帳場机
    q=hdesk(17,9,3);pic('nabe',(q[0]+q[2])/2,(q[1]+q[3])/2,17);pic('zen',q[0]+16,(q[1]+q[3])/2,14);pic('zen',q[2]-16,(q[1]+q[3])/2,14)
    q=hdesk(22,10,2);pic('fuzukue',(q[0]+q[2])/2,(q[1]+q[3])/2,22)
    hdesk(20,15,2)
    put(g(649,1016,679,1074.5),xe-33,Y(29)+3,xe-1,Y(31)+3);ob.append(('箪笥',xe-33,Y(29)+3,xe-1,Y(31)+3))
    R(g(393,1142,509,1192),15,33,24,35);R(g(523,1142,673,1192),24,33,34,35)
    R(g(588,375,670,497),26,12,34,15);shade(xd,Y(12),xe,Y(12)+16,.72)
    km=np.vstack([g(268.5,735.5,299.5,765),g(268.5,790,299.5,798)])[:,::-1];x,y=cen(*KAMA2);shade(x-20,y+8,x+7,y+19,.6);put(km,xe-34,y-16.5,xe-4,y+16.5);ob.append(('かまど',xe-34,y-16.5,xe-4,y+16.5)) # 北の土間の小さな釜（かまどの釜1つぶん）
    H=[(xa,Y(15),xe,Y(35)),(xd,Y(12),xe,Y(15))]
    for r_,q_ in((27,14),(27,15),(33,8),(33,9)):tarus(r_,q_)
    pile();kura()
    for r_,q_ in((7,7),(9,7)): # 蔵の中：左に醤油樽、右に米俵と木箱
      x,y=cen(r_,q_)
      for dx,dy in((0,-8),(15,-7),(7,7)):taru(x+dx,y+dy,8,.95)
    x,y=cen(6,10)
    for dy in(-9,0,9):tawara(x-1,y+dy,14,5.4)
    tawara(x-1,y-4.5,13,5.2,1.12)
    x,y=cen(8,10);hako(x-15,y-13,x+3,y+4);hako(x-6,y-4,x+13,y+13,1.12)
  else:
    B=g(0,0,917,1598);F1=src(0);KT=24;xk=X(KT)
    # 平屋の屋根：通り庭の上（左）・東の板の間の上（右）・北の土間の上・表の庇。瓦はとなりの屋根から
    tl=lambda x0,y0,x1,y1:F1[round(y0*P):round(y1*P),round(x0*P):round(x1*P)].copy()
    def kawara(x0,y0,x1,y1): # となりの屋根の、棟のない所だけを上からつなげる
      y=y0;w=min(162,(x1-x0)/.889)
      while y<y1-.1:n=min(500,y1-y);put(tl(258-w,640,258,640+n/.889),x0,y,x1,y+n);y+=n
    kawara(xa,Y(15),xb,Y(35));kawara(xd,Y(15),xe,Y(35));kawara(xd,Y(12),xe,Y(15));kawara(xb,Y(33),xd,Y(35))
    for y in(Y(12),Y(15)):rect(xd,y-2.4,xe,y+2.4,(74,56,46),INK,3) # 軒先と、母屋の下屋との境の瓦
    shade(xd,Y(15)+3,xe,Y(15)+14,.62);shade(xd,Y(15)+3,xd+12,Y(33),.6);shade(xb,Y(33),xd,Y(33)+12,.6);shade(X(14)+4,Y(12)-13,xb,Y(12)-13,1) if 0 else None
    rect(xb-3,Y(35)-3,xd+3,Y(35)+2,(74,56,46),INK,3)
    # 部屋（昔の図の並び）：板を敷いてから京間の畳を置く
    bd=lambda m0,r0,m1,r1,n=2:R(stack(g(362,956,565,1003),n,0),m0,r0,m1,r1)
    bd(15,15,26,33,12);R(stack(g(579.2,525,615.2,1003),1,1),24,17.6,26,20);R(stack(g(579.2,525,615.2,1003),1,1),24,28,26,33);R(g(579.2,525,615.2,560),24,24,26,25)
    t=95.5*.4;ox=xb+(xk-xb-4*t)/2
    M8=[(0,0,2,1),(2,0,2,1),(0,1,1,2),(1,1,2,1),(1,2,2,1),(3,1,1,2),(0,3,2,1),(2,3,2,1)];M6=[(0,0,2,1),(2,0,2,1),(0,1,1,2),(1,1,2,1),(1,2,2,1),(3,1,1,2)]
    def m2(y0,y1,m,M):
      Z=C.copy() if 0 else None;v=(Y(y1)-Y(y0))/m;h=B[round(1053*P):round(1098*P),round(432.5*P):round(514*P)];w=B[round(1015*P):round(1098*P),round(392*P):round(432.5*P)];u=(xk-xb)/4
      for x,y,ww,hh in M:put(h if ww==2 else w,xb+x*u,Y(y0)+y*v,xb+(x+ww)*u,Y(y0)+(y+hh)*v)
    m2(15,20,4,M8);m2(20,24,3,M6);m2(24,28,3,M6);m2(28,33,4,M8)
    R(g(355.5,oy(16),391.5,oy(18))[:,::-1],24,15.3,26,17.6);R(g(355.5,oy(18),391.5,oy(22)),24,20,26,22.3) # 床の間・押入
    x0,y0,x1,y1=xk+3,Y(22.3)+2,xd-3,Y(24)-4;rect(x0,y0,x1,y1,(40,52,84),INK,5);rect(x0+4,y0+4,x1-4,y1-4,(48,120,168),INK,3);rect(x0+9,y0+9,x1-9,y1-12,(40,60,92),INK,3);cv2.circle(C,(round((x0+x1)/2*P),round(((y0+y1)/2-3-TOP)*P)),13,(110,200,235),-1);cv2.circle(C,(round((x0+x1)/2*P),round(((y0+y1)/2-3-TOP)*P)),13,INK,3) # 仏壇
    st_=g(622,602,676,748);R(st_,24,25,26,28);ob.append(('階段',xk,Y(25),xd,Y(28)))
    x0,y0,x1,y1=xb+4,Y(24)+4,X(17)+4,Y(25.2);a_,b_,c_,d_=[round(v*P) for v in(x0,y0-TOP,x1,y1-TOP)];hole=cv2.convertScaleAbs(F1[round(953*P):round(985*P),round(400*P):round(440*P)],alpha=.4);put(hole,x0,y0,x1,y1);cv2.rectangle(C,(a_,b_),(c_,d_),INK,7)
    rect(x1-3,y0-2,x1+3,y1+3,(44,58,96),INK,4);rect(x0-2,y1-3,x1+3,y1+3,(44,58,96),INK,4) # 明り取りの手すり
    for k_ in range(1,5):rect(x0+(x1-x0)*k_/5-1,y1-2.4,x0+(x1-x0)*k_/5+1,y1+2.4,(30,40,70),INK,2);rect(x1-2.4,y0+(y1-y0)*k_/5-1,x1+2.4,y0+(y1-y0)*k_/5+1,(30,40,70),INK,2)
    line_y=Y(24)
    ad=g(653,1018.5,673,1041)
    def glow(x,y,x0,y0,x1,y1): # 行灯のあかり（部屋の中だけ）
      n=round(88*P);u,v=round((x+10)*P),round((y+11-TOP)*P);yy,xx=np.mgrid[-n:n,-n:n].astype(np.float32)/n;gl=np.clip(1-np.sqrt(xx*xx+yy*yy),0,1)[:,:,None]**1.3
      l,r_,t0,b1=max(round(x0*P),u-n),min(round(x1*P),u+n),max(round((y0-TOP)*P),v-n),min(round((y1-TOP)*P),v+n);q=C[t0:b1,l:r_].astype(np.float32);C[t0:b1,l:r_]=np.clip(q*(1+gl[t0-v+n:b1-v+n,l-u+n:r_-u+n]*np.float32([.35,.95,1.2])),0,255).astype(np.uint8)
    for (r_,q_),(m0,s0,m1,s1) in(((19,12),(15,15,26,20)),((23,7),(15,20,24,24)),((27,7),(15,24,24,28)),((32,12),(15,28,26,33))):
      x,y=cen(r_,q_);x-=10+(3 if q_==12 else -3);y-=11;glow(x,y,X(m0),Y(s0),X(m1),Y(s1));andon(ad,x,y)
    # 机
    x,y=cen(17,9);q=(x-28,Y(16)+1,x+28,Y(19)-3);desk(*q);ob.append(('座卓',)+q);pic('nabe',x,y,24)
    for dx,dy in((-15,-31),(14,-31),(-15,31),(14,31)):pic('zen',x+dx,y+dy,17)
    for r_ in(22,26):q=hdesk(r_,9,2);pic('fuzukue',(q[0]+q[2])/2,(q[1]+q[3])/2,22)
    x=X(20);q=(x-13,Y(29)+2,x+13,Y(32)-3);desk(*q);ob.append(('座卓',)+q);pic('zen',x,Y(29.7),17);pic('hibachi',x,Y(30.5),17);pic('zen',x,Y(31.3),17)
    # 物干し（屋根と同じ高さ。左と奥にだけ手すり）
    R(np.concatenate([g(577,380,676,448)]*2,1),15,13,26,15);pile()
    rl=g(566.5,378,576.5,449);hh=np.rot90(np.concatenate([rl,rl],0));put(hh,xb-5,Y(13)-5,xd+3,Y(13)+5);put(rl,xb-5,Y(13)-5,xb+5,Y(15)-4)
    put(g(564,451.5,687,454.5),xb-4,Y(13.75),xd-20,Y(13.75)+3) # 物干し竿
    H=[(xb,Y(15),xd,Y(33))]
  im=Image.fromarray(cv2.cvtColor(C,cv2.COLOR_BGR2RGB))
  im=W.draw(im,L,0,TOP,P,H,ob,lamp,amb=.46);C[:]=cv2.cvtColor(np.asarray(im),cv2.COLOR_RGB2BGR)
  for k,x0,y0,x1,y1,op in L: # 板戸は壁と見分けにくいので、面と桟を明るくする
    for t,u,v in op:
      if t!='d':continue
      h=[q for q in H if q[0]-1<=x0<=q[2]+1 and q[1]-1<=y0<=q[3]+1]
      if not h:continue
      a,b,c,d=(x0-9,u+3.5,x0+9,v-3.5) if x0==x1 else (u+3.5,y0-9,v-3.5,y0+9);q=C[round((b-TOP)*P):round((d-TOP)*P),round(a*P):round(c*P)]
      hsv=q.astype(np.float32);m=((hsv[:,:,2]>hsv[:,:,0]*1.25)&(hsv.max(2)<120)&(hsv.max(2)>26)).astype(np.uint8);wd=np.zeros(m.shape,np.uint8);n=m.shape[1]//2 if x0==x1 else m.shape[0]//2;z=round(4*P)
      if x0==x1:wd[:,n-round(3.2*P):n+round(3.2*P)]=1
      else:wd[n-round(3.2*P):n+round(3.2*P)]=1
      q[(m&wd)>0]=np.clip(hsv[(m&wd)>0]*np.float32([1.25,1.6,2.0]),0,255).astype(np.uint8)
  if f==0:put(g(523,1130.5,606,1141),X(24),Y(33)-5,X(29),Y(33)+5.5) # 店の間の低い格子
