# 近江屋（1マス90cm）の家の中の絵：床・畳・階段・家具をアプリの盤の絵から移し、壁と戸は図面の表 L のとおり wall3d で描く。omiya90_out.make から呼ぶ
import cv2,numpy as np
from PIL import Image
import wall3d as W
import os
FIX=os.environ.get('FIX')=='1' # 奥の階段と店の間の机を伸ばさない（ダルマさんの返事待ち）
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
    if not FIX:return s
    K=8/9;h=round((Y(23)-Y(18))/K*P);w=round((X(34)-X(30))/K*P);s=s[-h:];n=w-s.shape[1];q=s[:,round(12*P):round(12*P)+n][:,::-1];c=round(12*P);return np.hstack([s[:,:c],q,s[:,c:]])
  ob=[];lamp=[]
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
    shade(X(20)-5,Y(27)-7,xd,Y(27),.6);R(g(445,889,569,948),20,27,26,29);ob.append(('階段',X(20),Y(27),xd,Y(29)))
    R(okukai(g(622,603,677,793.5)),30,18,34,23);ob.append(('階段',X(30),Y(18),xe,Y(23)))
    if FIX:
      tb=g(552,1064,612,1097);A[round(1064*P):round(1097*P),round(552*P):round(612*P)]=g(552,1028,612,1061)
    RR((b0,oy(32),650,1129),15,29,34,33,[('行灯',361,1017,381,1039)])
    if FIX:x,y=X(28.3),Y(31)-3;put(tb,x,y,x+60*8/9,y+33*8/9,None,1.6)
    put(g(649,1016,679,1074.5),xe-33,Y(29)+3,xe-1,Y(31)+3);ob.append(('箪笥',xe-33,Y(29)+3,xe-1,Y(31)+3))
    R(g(393,1142,509,1192),15,33,24,35);R(g(523,1142,673,1192),24,33,34,35)
    R(g(588,375,670,497),26,12,34,15);shade(xd,Y(12),xe,Y(12)+16,.72)
    km=np.vstack([g(268.5,735.5,299.5,765),g(268.5,790,299.5,798)])[:,::-1];x,y=cen(*KAMA2);shade(x-20,y+8,x+7,y+19,.6);put(km,xe-34,y-16.5,xe-4,y+16.5);ob.append(('かまど',xe-34,y-16.5,xe-4,y+16.5)) # 北の土間の小さな釜（かまどの釜1つぶん）
    H=[(xa,Y(15),xe,Y(35)),(xd,Y(12),xe,Y(15))]
    kura()
  else:
    B=g(0,0,917,1598);put(g(264,508,356,1202),xa-5,Y(15)-5,xb,Y(35)+4)
    RR((b0,oy(16),c0,oy(18)),15,15,17,17,[('軸',358,526,367,562)]);RR((b0,oy(18),c0,oy(22)),15,17,17,20)
    RR((c0,oy(16),d0,oy(22)),17,15,26,20,[('行灯',543,669,565,692)])
    RR((b0,oy(22),d0,oy(28)),15,20,26,25,[('行灯',361,706,381,728)])
    R(stack(g(362,956,565,1003),2,0),15,25,26,29);R(stack(g(579.2,525,615.2,1003),4,1),26,15,34,29)
    R(g(444,886,573,951)[::-1],20,27,26,29);ob.append(('階段',X(20),Y(27),xd,Y(29)))
    R(okukai(g(622,602,676,795)),30,18,34,23);ob.append(('階段',X(30)-2,Y(18)-2,xe,Y(23)))
    RR((b0,oy(32),c0,oy(37)),15,29,17,34,[('軸',358,1070,367,1108)])
    pl=g(394,1144,670,1157);R(np.concatenate([pl]*2,0),17,29,26,34);R(np.rot90(np.concatenate([pl]*2,0)),26,29,34,34);t=95.5*.4;o0=(Y(34)-Y(29)-4*t)/2
    mats(xc+(xd-xc-4*t)/2,Y(29)+o0,4,4,[(0,0,2,1),(2,0,2,1),(0,1,1,2),(1,1,2,1),(1,2,2,1),(3,1,1,2),(0,3,2,1),(2,3,2,1)])
    mats(xd+4,Y(29)+o0,3,4,[(0,0,2,1),(2,0,1,2),(0,1,2,1),(1,2,2,1),(0,2,1,2),(1,3,2,1)])
    lx,ly=xe-32,Y(29)+11;n=round(75*P);u,v=round((lx+10)*P),round((ly+11-TOP)*P);yy,xx=np.mgrid[-n:n,-n:n].astype(np.float32)/n;gl=np.clip(1-np.sqrt(xx*xx+yy*yy),0,1)[:,:,None]**1.3 # 行灯のあかり
    x0,x1,y0,y1=round(xd*P),round(xe*P),round((Y(29)-TOP)*P),round((Y(34)-TOP)*P);l,r,t0,b1=max(x0,u-n),min(x1,u+n),max(y0,v-n),min(y1,v+n)
    q=C[t0:b1,l:r].astype(np.float32);C[t0:b1,l:r]=np.clip(q*(1+gl[t0-v+n:b1-v+n,l-u+n:r-u+n]*np.float32([.35,.95,1.2])),0,255).astype(np.uint8);andon(g(653,1018.5,673,1041),lx,ly)
    R(g(362,1176,670,1189),15,34,34,35)
    R(g(577,380,676,448),26,12,34,15) # 物干し
    rl=g(566.5,378,576.5,449);hh=np.rot90(np.concatenate([rl,rl],0))
    put(hh,xd-5,Y(12)-5,xe+5,Y(12)+5);put(rl,xd-5,Y(12)-5,xd+5,Y(15)-4);put(rl,xe-5,Y(12)-5,xe+5,Y(15)-4)
    put(g(564,451.5,687,454.5),xd-7,Y(13.5),xe+7,Y(13.5)+3) # 物干し竿
    H=[(xb,Y(15),xe,Y(35))]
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
