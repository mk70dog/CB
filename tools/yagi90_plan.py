# 八木邸の図面（1マス90cm・2026-12-24）。もと＝八木家の公式の平面図（mibu-yagike.jp の「壬生屯所旧跡」。左が北・上が東。畳の目から 1px≒1.18cm と読んだ）
# python3 tools/yagi90_plan.py 出力.png … 図面を描き、決まりを点検する（決まりは tools/omiya90_plan.py と同じ）
import sys,math,random
import omiya_plan as o
from omiya_plan import rect,line,text,boards,mats,stone,blob,doma,stairs,S,A,Y,cen,R,roof
from omiya90_plan import seg,flow,NBR
OFF=0;AB=lambda r:chr(65+r) if r<26 else chr(64+r//26)+chr(65+r%26) # OFF＝敷地の図で足す段の数
CM=.4;T=95.5*CM;X=lambda m:13.5+18*m
W0,W1,D,B0,B1,E,G0,G1=4,6,8,13,15,24,30,39 # 土間の西｜西の部屋の西｜四の部屋の西｜床・階段 2｜奥の間 9｜家の東｜長屋門
N,V,T1,P1,G,K,Q,Z1=5,7,12,13,17,20,21,29 # 縁側の北 2段｜部屋の北｜西の部屋/四の部屋｜奥/中｜玄関の北｜式台｜家の南｜前庭の南
ST=(B0,T1,B1,15) # 階段（二階は使わない。入れない）
GATE=(23,26);H0=10 # 長屋門は H0〜Z1（桁行15m＝19段・梁間3.9m＝半マス9）。その北は瓦の塀（G1）、外は坊城通
L=[('g',W1,N,E,N,[('d',8,12),('d',17,22)]),('w',W1,N,W1,T1,[]),('w',E,N,E,Q,[]),
 ('w',W1,V,E,V,[('s',W1+.5,B0-.5),('s',B1+.5,E-.5)]),('w',B0,V,B0,15,[]),('w',B1,V,B1,Q,[('s',15,17),('s',18,20)]),
 ('w',W0,T1,B1,T1,[('s',D+.5,B0-.5)]),('w',W0,T1,W0,Q,[]),('w',D,T1,D,Q,[('s',13,16),('d',18,20)]),('w',B0,15,B1,15,[]),
 ('w',B1,P1,E,P1,[('s',B1+.5,E-.5)]),('w',W0,G,E,G,[('d',W0+.3,D-1),('s',D+.5,B0-.5),('s',B1+.5,E-.5)]),
 ('w',B1,K,E,K,[('s',B1+.5,E-.5)]),('w',W0,Q,B1,Q,[('d',W0+.3,D-1),('g',D+1,B1-1)]),
 ('w',G0,H0,G0,Z1,[('o',*GATE)]),('w',G0,H0,G1,H0,[]),('w',G1,H0,G1,Z1,[('o',*GATE)]),('w',G1,0,G1,H0,[]),('w',0,0,G1,0,[]),('w',0,Z1,G1,Z1,[]),('w',0,0,0,Z1,[]),('w',G0,GATE[0],G1,GATE[0],[]),('w',G0,GATE[1],G1,GATE[1],[])]
o.L1=[(k,X(a),Y(b),X(c),Y(d),[(t,Y(s) if a==c else X(s),Y(z) if a==c else X(z)) for t,s,z in op]) for k,a,b,c,d,op in L]
I=lambda x,y,a,b,c,d:X(a)<x<X(c) and Y(b)<y<Y(d)
OB={(1,3):'井戸',(2,1):'灯籠',(0,8):'木',(0,13):'木',(3,13):'木',(23,1):'木',(27,8):'木',(27,3):'木'}
FUD=(7,5) # 文机：刀傷のすぐ南（ダルマさん 2026-12-24）。通れるが、つまずいて遅れ1
RM=(('縁側',W1,N,E,V),('西の部屋',W1,V,B0,T1),('奥の間',B1,V,E,P1),('中の間',B1,P1,E,G),('四の部屋',D,T1,B0,G),('四の部屋',B0,15,B1,G),('土間',W0,T1,D,G),('脇玄関',W0,G,D,Q),('内玄関',D,G,B1,Q),('本玄関',B1,G,E,K),('式台',B1,K,E,Q),('門',G0,GATE[0],G1,GATE[1]))
def zone(r,q):
  x,y=cen(r,q)
  if (r,q) in OB:return None
  for z in RM:
    if I(x,y,*z[1:]):return z[0]
  if I(x,y,W0,T1,E,Q) or I(x,y,W1,N,E,Q) or not(0<x<X(G1) and 0<=r<Z1) or I(x,y,G0,H0,G1,Z1):return None
  return '北の庭' if r<N else '前の庭' if r>=Q else '東の庭' if x>X(E) else '西の庭'
Z={(r,q):z for r in range(Z1) for q in range(21) if (z:=zone(r,q))}
def graph():
  H={k:set() for k in Z}
  for k in Z:
    for n in NBR(*k):
      if n in Z and not any(w in'wg' and seg(cen(*k),cen(*n),(a,b),(c,d)) for w,a,b,c,d in o.segs(o.L1)):H[k].add(n)
  return H
def check():
  H=graph();ok=True;AR={}
  for k,z in Z.items():AR.setdefault(z,[]).append(k)
  print('マス数',{z:len(v) for z,v in AR.items()})
  for k,a,b,c,d in o.segs(o.L1):
    if k in'sdo' and a!=X(G1):
      n=sum(1 for u in H for v in H[u] if u<v and seg(cen(*u),cen(*v),(a,b),(c,d)));ok&=n>1;print(' 戸口',k,f'{math.hypot(c-a,d-b)/CM:.0f}cm 辺{n}',[Z[t] for t in next(((u,v) for u in H for v in H[u] if u<v and seg(cen(*u),cen(*v),(a,b),(c,d))),())],'' if n>1 else '×')
  for u,v in [s.split() for s in ('門 前の庭','前の庭 式台','前の庭 脇玄関','前の庭 北の庭','式台 本玄関','本玄関 中の間','中の間 奥の間','奥の間 縁側','縁側 北の庭','縁側 西の部屋','西の部屋 四の部屋','四の部屋 中の間','四の部屋 内玄関','内玄関 本玄関','内玄関 脇玄関','土間 四の部屋','土間 脇玄関')]:
    n=flow(H,AR[u],AR[v]);ok&=n>1;print(' 道',u,v,n,'' if n>1 else '×')
  C={k:{v for v in H[k] if Z[v]=='縁側'} for k in AR['縁側']};n=flow(C,[k for k in C if k[1]<5],[k for k in C if k[1]>9]);ok&=n>1;print(' 縁側のすれ違い',n)
  s={next(iter(H))};q=list(s)
  for u in q:
    for v in H[u]-s:s.add(v);q.append(v)
  lost=sorted(set(H)-s);ok&=not lost;print('行けないマス',lost)
  for t,w,h,n,m in(('奥の間',9,6,4,5),('中の間',9,4,4,3),('西の部屋',7,5,3,4),('内玄関',7,4,3,3),('本玄関',9,3,4,2),('四の部屋（階段の所も入れて）',7,5,3,4)):print(f' {t} {w*45}×{h*77.94:.0f}cm（本来 {n*95.5:.0f}×{m*95.5:.0f}cm）')
  print('点検','すべて○' if ok else '×あり');return ok
# 公式の図の畳の敷き方を、北を上に直したもの（公式の左＝北、上＝東）
tr=lambda M,w:[(w-b1,a0,b1-b0,a1-a0) for a0,a1,b0,b1 in M]
OKU=tr([(0,2,0,1),(2,4,0,1),(4,5,0,2),(0,1,1,3),(1,3,1,2),(1,3,2,3),(3,4,1,3),(4,5,2,4),(0,2,3,4),(2,4,3,4)],4)
NAKA=tr([(0,1,0,2),(0,1,2,4),(1,3,0,1),(1,2,1,3),(2,3,1,3),(1,3,3,4)],4)
HON=tr([(0,2,0,1),(0,2,1,2),(0,2,2,3),(0,2,3,4)],4)
NISI=tr([(0,1,0,2),(1,3,0,1),(1,3,1,2),(3,4,0,2),(0,2,2,3),(2,4,2,3)],3)
UTI=tr([(0,1,0,2),(1,2,0,2),(2,3,0,1),(2,3,1,3),(0,2,2,3)],3)
def room(a,b,c,d,n,m,M):
  boards(X(a),Y(b),X(c),Y(d),k='#a8814f');w,h=n*T,min(m*T,Y(d)-Y(b));px=(X(a)+X(c)-w)/2;py=(Y(b)+Y(d)-h)/2;mats(px,py,px+w,py+h,n,m,M)
def dim(x0,y0,x1,y1,t):
  line(x0,y0,x1,y1,'#b3261e',1.4)
  for x,y in((x0,y0),(x1,y1)):A(f'<circle cx="{x}" cy="{y}" r="2.2" fill="#b3261e"/>')
  v=x0==x1;A(f'<text x="{(x0+x1)/2+(5 if v else 0)}" y="{(y0+y1)/2+(4 if v else -4)}" font-size="10" fill="#b3261e" text-anchor="{"start" if v else "middle"}" paint-order="stroke" stroke="#fff" stroke-width="3" class="n">{t}</text>')
LX,TY,RX,BY=X(-4),Y(0)-14,X(G1+5),Y(Z1)+14
def build():
  S.clear();rnd=random.Random(4);rect(LX,TY,RX,BY,'#b9c39a')
  for _ in range(800):
    x,y=rnd.uniform(2,X(G1)),rnd.uniform(2,Y(Z1));line(x,y,x+rnd.uniform(-2,2),y-rnd.uniform(2,5),'#8fa070',.6)
  def kawara(x0,y0,x1,y1,v,c='#7f8ba1'): # 瓦の屋根。v＝棟が縦
    rect(x0,y0,x1,y1,c,'#2f3a4a',1.4);g=12
    for i in range(1,int(((y1-y0) if v else (x1-x0))/g)+1):line(x0,y0+i*g,x1,y0+i*g,'#5f6b85',.6) if v else line(x0+i*g,y0,x0+i*g,y1,'#5f6b85',.6)
    line((x0+x1)/2,y0,(x0+x1)/2,y1,'#4f5b75',4) if v else line(x0,(y0+y1)/2,x1,(y0+y1)/2,'#4f5b75',4)
  rect(X(G1),TY,RX,BY,'#a39d8d') # 坊城通
  for a,b in((0,9.6),(9.6,20.4),(20.4,Z1)):kawara(LX,Y(a)+3,X(0)-15,Y(b)-3,True) # 西の隣家の屋根
  kawara(X(0)-9,TY,X(G1)+9,Y(0)+3,False,'#8d97aa');kawara(X(0)-9,Y(Z1)-3,X(G1)+9,BY,False,'#8d97aa');kawara(X(0)-14,TY,X(0)+3,BY,True,'#8d97aa');kawara(X(G1)-5,TY,X(G1)+11,Y(H0),True,'#8d97aa') # 瓦をのせた塀
  kawara(X(G0),Y(H0),X(G1),Y(Z1),True);doma(X(G0),Y(GATE[0]),X(G1),Y(GATE[1]),rnd)
  for i in range(9):stone(X(G0)-10-i*22,Y(24.5)+(6 if i%2 else -6),11,8)
  for i in range(3):stone(X(6)+14,Y(Q)+20+i*22,10,7)
  boards(X(W1),Y(N),X(E),Y(V));room(W1,V,B0,T1,3,4,NISI);room(B1,V,E,P1,4,5,OKU);room(B1,P1,E,G,4,3,NAKA);room(B1,G,E,K,4,2,HON);room(D,G,B1,Q,3,3,UTI)
  room(D,T1,B0,G,2,4,[(0,0,1,2),(1,0,1,2),(0,2,1,2),(1,2,1,2)]);room(B0,15,B1,G,.9,1.5,[(0,0,.9,1.5)]);boards(X(B1),Y(K),X(E),Y(Q));doma(X(W0),Y(T1),X(D),Y(Q),rnd);boards(X(D-1),Y(T1),X(D),Y(G),True)
  m=Y(9)+15.6;rect(X(B0),Y(V),X(B1),m,'#c9b27a','#3f2814',1);rect(X(B0),m,X(B1),Y(T1),'#9a6f45','#3f2814',1);rect(X(B0)+3,Y(V)+20,X(B0)+9,m-20,'#f3ecd8','#6b4a2a',1);rect(X(B0)+3,m+10,X(B0)+16,m+46,'#b98f5e','#3f2814',1)
  stairs(X(B0),Y(T1),X(B1),Y(15),True,8)
  for a,b in((8.6,11.4),(17.6,21.4)):rect(X(a),Y(N)-15,X(b),Y(N)-4,'#bcb9ae','#5c5a52',1,'rx="4"') # 沓脱石
  rect(X(17.5),Y(Q)+4,X(21.5),Y(Q)+16,'#bcb9ae','#5c5a52',1,'rx="4"')
  x,y=cen(*FUD);rect(x-18,y-3,x+18,y+13,'#8a5c33','#2a1a0e',1.6);line(x-13,y-3,x-13,y+13,'#2a1a0e',.8);line(x+13,y-3,x+13,y+13,'#2a1a0e',.8) # 文机（約90×40cm）
  for (r,q),k in OB.items():
    x,y=cen(r,q)
    if k=='木':blob(x,y,16,rnd)
    else:A(f'<circle cx="{x}" cy="{y}" r="14" fill="#b9b8b0" stroke="#4a4a46" stroke-width="1.2"/><circle cx="{x}" cy="{y}" r="{9 if k=="井戸" else 5}" fill="{"#34454f" if k=="井戸" else "#6f6f69"}"/>')
  o.walls(0)
  A(f'<circle cx="{X(12)}" cy="{Y(V)}" r="11" fill="none" stroke="#1f4fd0" stroke-width="2.4"/>')
  for r in range(Z1):
    for q in range(21):
      x,y=cen(r,q)
      if not(X(0)<x<X(G1)):continue
      ex=Z.get((r,q))=='門' and x>X(G1-1.6);P=" ".join(f"{x+R*math.cos(math.radians(t)):.2f},{y+R*math.sin(math.radians(t)):.2f}" for t in(-90,-30,30,90,150,210));z=(r,q) in Z
      A(f'<polygon points="{P}" fill="{"#ff8a3b" if ex else "none" if z else "url(#ht)"}" fill-opacity="{.55 if ex else 1}" stroke="#3b3226" stroke-opacity=".42" stroke-width=".6"/>')
      if z:text(x,y-11,AB(r+OFF)+str(q+1),5.2,'#3b3226','fill-opacity=".7" class="n"')
  h='paint-order="stroke" stroke="#f4ecd8" stroke-width="3.4" stroke-linejoin="round"'
  for t,m,r,s in(('北の庭',14,2.7,15),('縁側',14.5,6.2,14),('西の部屋　六畳',9.5,9.8,12),('奥の間　十畳',19.5,10.2,15),('床の間',14,8.4,10),('床脇',14,11,10),('階段',14,13.6,10),('四の部屋　四畳半',10.6,14.7,10.5),('中の間　六畳',19.5,15.2,13),('土間',6,14.6,13),('脇玄関',6,19.2,12),('内玄関　四畳半',11.5,19.2,12),('本玄関　四畳',19.5,18.7,13),('式台',19.5,20.65,12),('前の庭',12,24.3,15),('東の庭',27,14,13),('長屋門',34.5,17,15),('門',32.5,24.7,13),('隣の屋根',-2.6,15,11),('隣の屋根',-2.6,5,11),('隣の屋根',-2.6,25,11),('塀',14,-.1,11),('塀',14,29,11),('塀',39.2,5,11),('坊城通',42,14,13),('西の路地',2.1,16.5,10),('刀傷',12,6.45,10),('文机',9.9,7.75,10.5),('井戸',7.7,1.0,10)):text(X(m),Y(r)+4,t,s,'#2a2118',h)
  dim(X(16),Y(N),X(16),Y(V),'1.56m');dim(X(B1),Y(12.2),X(E),Y(12.2),'4.05m');dim(X(23),Y(V),X(23),Y(P1),'4.7m');dim(X(W0),Y(16.3),X(D),Y(16.3),'1.8m');dim(X(E),Y(12),X(G0),Y(12),'2.7m');dim(X(G0),Y(20),X(G1),Y(20),'4.05m')
  text(X(34.5),Y(15),'長さ 約15m','11','#b3261e','paint-order="stroke" stroke="#fff" stroke-width="3" class="n"')
  return ''.join(S)
if __name__=='__main__':
  ok=check();o.shot(o.html(build(),LX,TY,RX,BY,1300),1300,1300*(BY-TY)/(RX-LX),sys.argv[1]);sys.exit(0 if ok else 1)
