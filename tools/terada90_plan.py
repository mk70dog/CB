# 寺田屋の図面（1マス90cm・2026-12-24）。もと：二階＝見学した人の間取り図（eiji255.livedoor.blog/archives/51875081.html。いまの建物＝幕末の寺田屋の西隣に、ほぼ同じ造りで建て直された物）、
# 一階＝「昔は大部分が土間」（saram.edition.jp/blog/1993）、裏の家と車町通＝地籍図と龍馬・三吉の手記（saram.edition.jp/blog/1169・1442）。
# python3 tools/terada90_plan.py 出力.png … 一階・二階を描き、決まりを点検する ／ guide 出力フォルダ … Gemini の下絵
import sys,math,random
import omiya_plan as o
from omiya_plan import rect,line,text,boards,mats,stone,blob,doma,stairs,toko2,S,A,Y,cen,R
from omiya90_plan import seg,flow,NBR
CM=.4;T=95.5*CM;A0=10;X=lambda m:13.5+18*(m+A0) # m＝家の西の壁から（1＝45cm）。家は m 0〜27、行 20〜41
E=27;COLS,ROWS=23,52;BW,BH=COLS*36+22.5,Y(ROWS)
AB=lambda r:chr(65+r) if r<26 else 'A'+chr(39+r)
ST=[('裏の階段',10,20,14,24),('表の階段',0,30,4,34)];UP=['S','N'] # 上の口の向き：裏は南へ、表は北へ出る
L=[[ # 一階
 ('w',9,3,E,3,[('g',10.5,18.5),('d',20.5,25.5)]),('w',9,3,9,12,[]),('w',E,3,E,41,[]),('w',9,8,19,8,[('s',11.5,17.5)]),('w',19,3,19,12,[('s',4,7),('s',9,11)]),
 ('w',0,12,E,12,[('d',10.5,16.5),('d',21.5,25.5)]),('w',0,12,0,41,[]),
 ('w',10,16,22,16,[('d',10.5,13.5),('g',16.5,20.5)]),('w',10,16,10,20,[('d',17,19)]),('w',14,16,14,20,[('s',17,19)]),('w',22,16,22,20,[]),
 ('w',0,20,E,20,[('s',2.5,8.5),('o',10.5,13.5),('d',22.5,26.5)]),
 ('w',10,20,10,25,[]),('w',14,20,14,25,[]),('w',10,24,14,24,[]),('w',0,25,10,25,[('s',2.5,8.5)]),('w',14,25,22,25,[('s',15.5,20.5)]),('w',22,20,22,25,[('s',21,24)]),
 ('w',0,30,14,30,[('d',6.5,11.5)]),('w',4,30,4,34,[]),
 ('w',0,41,E,41,[('g',1.5,7.5),('d',9.5,17.5),('g',19.5,25.5)])],
 [ # 二階
 ('w',0,20,E,20,[('g',2.5,8.5),('g',15.5,22.5)]),('w',0,20,0,41,[]),('w',10,20,10,25,[]),('w',14,20,14,24,[]),('w',14,24,24,24,[]),('w',0,25,10,25,[('s',2.5,8.5)]),
 ('w',14,24,14,39,[('s',25.5,28.5),('s',30,33),('s',35,38)]),('w',14,29,24,29,[('s',16.5,21.5)]),('w',14,33,24,33,[('s',16.5,21.5)]),
 ('w',24,20,24,39,[('s',21,23),('s',26,28),('s',30,32),('s',34,38)]),
 ('w',0,30,14,30,[('o',.5,3.5),('s',6.5,11.5)]),('w',4,30,4,39,[('s',35.5,37.5)]),('w',0,34,14,34,[('s',6.5,11.5)]),('w',0,39,24,39,[('s',5.5,12.5),('s',15.5,22.5)]),
 ('g',E,20,E,41,[]),('g',0,41,E,41,[])]]
o.L1,o.L2=[[(k,X(a),Y(b),X(c),Y(d),[(t,Y(s) if a==c else X(s),Y(z) if a==c else X(z)) for t,s,z in op]) for k,a,b,c,d,op in F] for F in L]
LL=(o.L1,o.L2) # 池田屋の図面を読みこんでも残るように
I=lambda x,y,a,b,c,d:X(a)<x<X(c) and Y(b)<y<Y(d)
RM=[(('裏の家の店の間',9,3,19,8),('裏の家の座敷',9,8,19,12),('裏の家の土間',19,3,E,12),('風呂場',14,16,22,20),('裏口の土間',10,16,14,20),('裏庭',0,12,E,20),
  ('お登勢の部屋',0,20,10,25),('奥の間',14,20,22,25),('通り庭',22,20,E,25),('板の間',0,25,14,30),('板の間',10,24,14,25),('台所',14,25,E,30),('帳場',4,30,14,34),('店の土間',14,30,E,41),('店の土間',0,34,14,41)),
 (('松の間',0,20,10,25),('竹の間',14,20,24,24),('梅の間',14,24,24,29),('花の間',14,29,24,33),('月の間',14,33,24,39),('板の間',0,25,14,30),('板の間',10,24,14,25),('次の間',4,30,14,34),('雪の間',4,34,14,39),('押入',2,34,4,39),('東の縁',24,20,E,41),('表の縁',0,39,24,41))]
def near(x,y):return min(((r,q) for r in range(ROWS) for q in range(COLS)),key=lambda t:(cen(*t)[0]-x)**2+(cen(*t)[1]-y)**2)
OB={near(X(6.5),Y(16.8)):'井戸',near(X(2.6),Y(16.5)):'石灯籠',near(X(20.3),Y(17.4)):'風呂',near(X(20.3),Y(18.6)):'風呂',near(X(26),Y(26.5)):'かまど',near(X(26),Y(27.5)):'かまど',near(X(26),Y(28.5)):'流し',near(X(14),Y(30.5)):'大黒柱',near(X(3),Y(38.5)):'縁台',near(X(5),Y(38.5)):'縁台',near(X(22),Y(35.5)):'縁台',near(X(24),Y(35.5)):'縁台',
 near(X(24),Y(43.6)):'柳',near(X(2),Y(43.6)):'常夜灯'}
for r in range(12,15):
  for q in range(COLS):
    if I(*cen(r,q),0,12,8,15):OB[(r,q)]='物置'
for q in range(COLS):
  if I(*cen(24,q),16,24,24,25):OB[(100+24,q)]='床の間' # 二階の梅の間（行に100を足して二階の印）
def zone(f,r,q):
  x,y=cen(r,q)
  for n,(t,a,b,c,d) in enumerate(ST):
    if I(x,y,a,b,c,d):return f'階段{n}'
  if (r+100*f,q) in OB:return None
  if f==0:
    if 0<x<BW and y<Y(3):return '車町通'
    if 0<x<BW and Y(41)<y<Y(45):return '浜通り'
    if I(x,y,11,45,16,47):return '石段'
    if I(x,y,6,47,21,49):return '船着き場'
  for z in RM[f]:
    if I(x,y,*z[1:]):return z[0]
  return None
def graph():
  Z={(f,r,q):z for f in(0,1) for r in range(ROWS) for q in range(COLS) if (z:=zone(f,r,q)) and not(f==0 and z.startswith('階段'))};G={k:set() for k in Z}
  W=[[t[1:] for t in o.segs(F) if t[0] in'wg'] for F in(o.L1,o.L2)]
  for (f,r,q),z in Z.items():
    for n in NBR(r,q):
      t=(f,)+n
      if t not in Z:continue
      a,b=z.startswith('階段'),Z[t].startswith('階段');p,w=cen(r,q),cen(*n)
      if a!=b: # 二階：上の口だけ
        s=ST[int((z if a else Z[t])[2])];u=w if a else p
        if not (u[1]>Y(s[4]) if UP[int((z if a else Z[t])[2])]=='S' else u[1]<Y(s[2])):continue
      if any(seg(p,w,(x0,y0),(x1,y1)) for x0,y0,x1,y1 in W[f]):continue
      G[(f,r,q)].add(t)
  for (f,r,q),z in Z.items(): # 一階：下の口
    if z.startswith('階段'):
      s=ST[int(z[2])]
      for n in NBR(r,q):
        w=(0,)+n
        if w in Z and (cen(*n)[1]<Y(s[2]) if UP[int(z[2])]=='S' else cen(*n)[1]>Y(s[4])) and X(s[1])<cen(*n)[0]<X(s[3]):G[(f,r,q)].add(w);G[w].add((f,r,q))
  return G,Z
def check():
  G,Z=graph();ok=True;AR={}
  for k,z in Z.items():AR.setdefault((k[0],z),[]).append(k)
  for f in(0,1):print('一二'[f]+'階 マス数',{z:len(v) for (g,z),v in AR.items() if g==f})
  for f in(0,1):
    for k,a,b,c,d in o.segs(o.L1 if f==0 else o.L2):
      if k not in'sdo':continue
      e=[(u,v) for u in G for v in G[u] if u<v and u[0]==v[0]==f and seg(cen(*u[1:]),cen(*v[1:]),(a,b),(c,d))];n=len(e);ok&=n>1 or k=='o'
      print(' 戸口','一二'[f],k,f'{math.hypot(c-a,d-b)/CM:.0f}cm 辺{n}',[Z[t] for t in e[0]] if e else '','' if n>1 else '×')
  s={next(iter(G))};q=list(s)
  for u in q:
    for v in G[u]-s:s.add(v);q.append(v)
  lost=sorted(set(G)-s);ok&=not lost;print('行けないマス',[(k,Z[k]) for k in lost][:20])
  W={}
  for u in G:
    for v in G[u]:
      a,b=sorted(('一二'[u[0]]+Z[u],'一二'[v[0]]+Z[v]))
      if a!=b:W[a+'－'+b]=W.get(a+'－'+b,0)+1
  print('口',{k:v//2 for k,v in W.items()});print('点検','すべて○' if ok else '×あり');return ok
M8=o.M8;M6=[(0,0,1,2),(1,0,2,1),(1,1,2,1),(0,2,1,2),(1,2,2,1),(1,3,2,1)];M45=[(0,0,1,2),(1,0,2,1),(2,1,1,2),(0,2,2,1),(1,1,1,1)];M4=[(0,0,2,1),(0,1,1,2),(1,1,1,2),(0,3,2,1)];M3=[(0,0,2,1),(0,1,2,1),(0,2,2,1)];M3h=[(0,0,1,2),(1,0,2,1),(1,1,2,1)]
def room(a,b,c,d,n,m,M):
  boards(X(a),Y(b),X(c),Y(d),k='#a8814f');w,h=n*T,min(m*T,Y(d)-Y(b));px=(X(a)+X(c)-w)/2;py=(Y(b)+Y(d)-h)/2;mats(px,py,px+w,py+h,n,m,M)
def osi(a,b,c,d):
  if GUIDE:
    boards(X(a),Y(b),X(c),Y(d),True,'#6b4a30');rect(X(a),Y(b),(X(a)+X(c))/2,Y(d),'#8a6440','#2a1c10',1.2);return
  rect(X(a),Y(b),X(c),Y(d),'#5b5148','#2a2118',1);line(X(a),Y(b),X(c),Y(d),'#3a322b',1);line(X(a),Y(d),X(c),Y(b),'#3a322b',1)
def yane(x0,y0,x1,y1,v=True):
  rect(x0,y0,x1,y1,'#7f8ba1','#2f3a4a',1.4)
  for i in range(1,int(((y1-y0) if v else (x1-x0))/12)+1):line(x0,y0+i*12,x1,y0+i*12,'#5f6b85',.6) if v else line(x0+i*12,y0,x0+i*12,y1,'#5f6b85',.6)
def dim(x0,y0,x1,y1,t):
  line(x0,y0,x1,y1,'#b3261e',1.4)
  for x,y in((x0,y0),(x1,y1)):A(f'<circle cx="{x}" cy="{y}" r="2.2" fill="#b3261e"/>')
  v=x0==x1;A(f'<text x="{(x0+x1)/2+(5 if v else 0)}" y="{(y0+y1)/2+(4 if v else -4)}" font-size="10.5" fill="#b3261e" text-anchor="{"start" if v else "middle"}" paint-order="stroke" stroke="#fff" stroke-width="3" class="n">{t}</text>')
M10=[(0,0,2,1),(2,0,2,1),(0,1,1,2),(1,1,2,1),(1,2,2,1),(3,1,1,2),(0,3,2,1),(2,3,2,1),(0,4,2,1),(2,4,2,1)];M6L=[(0,0,2,1),(2,0,2,1),(0,1,1,2),(1,1,2,1),(1,2,2,1),(3,1,1,2)]
GUIDE=False
LAMP=[[(1,24.2),(18.6,24.2),(5,30.9),(25.8,37.5),(9.8,3.9)],[(1,24.2),(23,20.9),(14.9,28.2),(23,32.2),(4.9,33.2),(4.9,38.2),(23,38.1)]]
def ko(x,y,r,k):A(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{k}" stroke="#2a2118" stroke-width="1.6"/>')
def things():
  def at(k):return [cen(*t) for t,v in OB.items() if v==k]
  x1=X(E)-3
  rect(X(0)+4,Y(12)+4,X(8),Y(15),'#6f7d95','#2f3a4a',1.6)
  for i in range(1,11):line(X(0)+4+i*13,Y(12)+4,X(0)+4+i*13,Y(15),'#4f5b70',.6)
  line(X(0)+4,(Y(12)+Y(15))/2,X(8),(Y(12)+Y(15))/2,'#2f3a4a',2.4) # 物置の屋根
  x,y=at('井戸')[0];rect(x-17,y-17,x+17,y+17,'#b9b8b0','#2a2118',1.6);ko(x,y,11,'#22303a')
  x,y=at('石灯籠')[0];rect(x-12,y-12,x+12,y+12,'#b9b8b0','#2a2118',1.6);rect(x-5,y-5,x+5,y+5,'#ffd98a','#2a2118',1)
  rect(X(19)-4,Y(16)+8,X(22)-4,Y(20)-22,'#6f6a62','#2a2118',1.4);x=(X(19)+X(22))/2-4;y=(Y(16)+Y(20))/2-7;ko(x,y,19,'#8a6440');ko(x,y,15,'#7fa0b8') # 風呂桶
  rect(x1-31,Y(26)-4,x1,Y(28)+2,'#b7a58b','#2a2118',1.4);[ko(x1-15,Y(26)+12+i*28,11.5,'#2b2723') for i in(0,1)]
  rect(x1-28,Y(28)+8,x1,Y(29)+10,'#8a6440','#2a2118',1.4);rect(x1-23,Y(28)+12,x1-5,Y(29)-2,'#7f98a3','#2a2118',1)
  x,y=X(14),Y(30);rect(x-11,y-11,x+11,y+11,'#6b4a2f','#2a2118',2.2);line(x-7,y-7,x+7,y+7,'#2a2118',.8);line(x-7,y+7,x+7,y-7,'#2a2118',.8) # 大黒柱
  for p,q in((1.8,38.5),(20.8,35.5)):rect(X(p),Y(q)-11,X(p+4.4),Y(q)+11,'#a9794a','#2a2118',1.6);[line(X(p),Y(q)+i,X(p+4.4),Y(q)+i,'#6b4a2f',.8) for i in(-4,4)] # 縁台
  rect(X(9),Y(32)-9,X(11.6),Y(32)+9,'#8a5c33','#2a2118',1.4) # 帳場の机
def river():
  rect(0,Y(45),BW,Y(46.4),'#9a978c','#4a4a46',1.4)
  rnd=random.Random(4)
  for i in range(60):x=rnd.uniform(0,BW);y=rnd.uniform(Y(45)+6,Y(46.4)-6);A(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="11" ry="7" fill="#b3b0a5" stroke="#4a4a46" stroke-width="1"/>')
  rect(0,Y(46.4),BW,BH,'#5f7f95')
  for i in range(8):line(0,Y(46.8)+i*20,BW,Y(46.8)+i*20,'#7b9aae',.8)
  rect(X(11),Y(45),X(16),Y(47),'#bdbab0','#4a4a46',1.4);[line(X(11),Y(45)+i*12.5,X(16),Y(45)+i*12.5,'#4a4a46',1.2) for i in range(1,5)]
  boards(X(6),Y(47),X(21),Y(49),True);rect(X(6),Y(47),X(21),Y(49),'none','#2a2118',1.6)
  for x,y,w in((X(3),Y(50.4),250),(X(24),Y(48.4),190)):A(f'<path d="M{x} {y}L{x+26} {y-22}H{x+w-34}L{x+w} {y}L{x+w-34} {y+22}H{x+26}Z" fill="#a07a4c" stroke="#2a2118" stroke-width="1.8"/>');rect(x+70,y-17,x+w-80,y+17,'#c9b98f','#2a2118',1.2) # 三十石船
  x,y=cen(43,near(X(24),Y(43.6))[1]);A(f'<circle cx="{x}" cy="{y}" r="27" fill="#7f9a63" fill-opacity=".75" stroke="#3f5636" stroke-width="1.2"/>');ko(x,y,6,'#6b4a2f')
  x,y=cen(43,near(X(2),Y(43.6))[1]);rect(x-12,y-12,x+12,y+12,'#8a5c33','#2a2118',1.6);rect(x-6,y-6,x+6,y+6,'#ffd98a','#2a2118',1)
def build(f):
  S.clear();rnd=random.Random(3);rect(0,0,BW,BH,'#a39d8d');xa,xe=X(0),X(E)
  for x0,x1 in((0,xa-5),(xe+5,BW)):
    for a,b in((3,12),(12,24),(24,41)):yane(x0,Y(a)+3,x1,Y(b)-3)
  river()
  if f==0:
    yane(xa-4,Y(3)+3,X(9)-5,Y(12)-3)
    room(9,3,19,8,4,4,M8);room(9,8,19,12,4,3,M6L);doma(X(19),Y(3),xe,Y(12),rnd)
    rect(xa,Y(12),xe,Y(20),'#b9c39a')
    for i in range(6):stone(X(12.6)+(7 if i%2 else -7),Y(12)+14+i*19,10,7)
    for i in range(6):stone(X(24)+(7 if i%2 else -7),Y(12)+14+i*41,10,7)
    doma(X(10),Y(16),X(14),Y(20),rnd);boards(X(14),Y(16),X(22),Y(20))
    room(0,20,10,25,4,4,M8);room(14,20,22,25,3,4,M6);doma(X(22),Y(20),xe,Y(25),rnd);boards(X(10),Y(24),X(14),Y(25));boards(xa,Y(25),X(14),Y(30));doma(X(14),Y(25),xe,Y(30),rnd)
    doma(xa,Y(30),xe,Y(41),rnd);boards(X(4),Y(30),X(14),Y(34))
  else:
    rect(xa,Y(3),xe,Y(12),'#7f8ba1');yane(xa-4,Y(3)+3,xe,Y(12)-3);rect(xa,Y(12),xe,Y(20),'#8b9670');yane(X(10),Y(16),X(22),Y(20))
    room(0,20,10,25,4,4,M8);room(14,20,24,24,4,3,M6L);boards(xa,Y(25),X(14),Y(30));boards(X(10),Y(24),X(14),Y(25))
    room(14,25,24,29,4,3,M6L);boards(X(14),Y(24),X(16),Y(25));toko2(X(16),Y(24),X(24),Y(25))
    room(14,29,24,33,4,3,M6L);room(14,33,24,39,4,5,M10);room(4,30,14,34,4,3,M6L);room(4,34,14,39,4,4,M8);osi(0,34,4,39);boards(X(24),Y(20),xe,Y(41),True);boards(xa,Y(39),X(24),Y(41));yane(xa,Y(41),xe,Y(42.2))
  for n,(t,a,b,c,d) in enumerate(ST):
    stairs(X(a),Y(b),X(c),Y(d),True,9,f==1)
    if not GUIDE:
      x=(X(a)+X(c))/2;up=UP[n]=='N';y0,y1=(Y(d)-10,Y(b)+12) if up else (Y(b)+10,Y(d)-12);z=11 if up else -11;line(x,y0,x,y1,'#f4ecd8',2);A(f'<path d="M{x-6} {y1+z}L{x} {y1}L{x+6} {y1+z}Z" fill="#f4ecd8"/>')
  o.walls(f)
  if f==0:things()
  if GUIDE:
    for m,r in LAMP[f]:rect(X(m)-6.5,Y(r)-6.5,X(m)+6.5,Y(r)+6.5,'#ffd46b','#2a2118',1.6)
    return ''.join(S)
  for r in range(ROWS):
    for q in range(COLS):
      x,y=cen(r,q);z=zone(f,r,q);ex=f==0 and z in('車町通','浜通り') and q in(0,COLS-1);P=" ".join(f"{x+R*math.cos(math.radians(t)):.2f},{y+R*math.sin(math.radians(t)):.2f}" for t in(-90,-30,30,90,150,210))
      A(f'<polygon points="{P}" fill="{"#ff8a3b" if ex else "none" if z else "url(#ht)"}" fill-opacity="{.5 if ex else 1}" stroke="#3b3226" stroke-opacity=".4" stroke-width=".6"/>')
      if z:text(x,y-11,AB(r)+str(q+1),5.2,'#3b3226','fill-opacity=".7" class="n"')
  h='paint-order="stroke" stroke="#f4ecd8" stroke-width="3.4" stroke-linejoin="round"'
  N=[(('車町通',13.5,1.4,16),('裏の家',14,4.1,11),('店の間　八畳',14,5.8,13),('座敷　六畳',14,10,13),('裏の家の土間',23,7.5,13),('雨戸',13.5,12.5,9.5),('物置',4,13.7,12),('裏庭',5,18.6,14),('裏口の土間',12,18,9.5),('風呂場',16.7,18,11),('路地',24.5,17.5,11),
      ('お登勢の部屋　八畳',5,22.6,12),('裏の階段',12,23.5,10),('奥の間　六畳',18,22.6,12),('通り庭',24.5,22.6,11),('板の間（寺田屋騒動の場所）',7,27.6,11.5),('台所',19,27.6,14),('大黒柱',17,30.6,10),('表の階段',2,33.6,10),('帳場',9,33.1,13),('店の土間（船を待つ客の場所）',13.5,36.8,14),('玄関',13.5,40.6,11),('浜通り',13.5,43,16),('石段',13.5,46.1,10),('船着き場',13.5,48.1,12),('濠川',18.5,51.2,15),('柳',26.6,43.7,10)),
     (('裏庭（下）',5,15,12),('松の間　八畳',5,22.6,13),('裏の階段',12,23.5,10),('竹の間　六畳',19,22.1,13),('床の間',20,24.6,9.5),('梅の間　六畳（龍馬の部屋）',19,27.1,11.5),('板の間',7,27.6,13),('表の階段',2,33.6,10),('次の間　六畳',9,32.1,12),('花の間　六畳',19,31.1,13),('雪の間　八畳',9,36.6,13),('押入',2,36.6,10),('月の間　十畳',19,36.1,14),('東の縁',25.5,29,10.5),('表の縁',11,40.2,11),('軒の屋根',13.5,41.7,9.5))][f]
  for t,m,r,s in N:text(X(m),Y(r)+4,t,s,'#2a2118',h)
  y=Y(44.6) if f==0 else Y(43);dim(X(0),y,X(E),y,'12.15m')
  dim(X(-1.3),Y(20),X(-1.3),Y(41),'16.4m')
  if f==0:dim(X(-1.3),Y(3),X(-1.3),Y(12),'7m')
  return ''.join(S)
CUT=[('1_裏の家と裏庭',0,2.2),('2_一階',0,18.6),('3_二階',1,17.8)] # 上の端の行。どれも 546×819（13.65m×20.5m）
if __name__=='__main__':
  if sys.argv[1]=='guide':
    GUIDE=True;cx=(X(0)+X(E))/2
    for n,f,r in CUT:o.shot(o.html(build(f),cx-273,Y(r),cx+273,Y(r)+819,832),832,1248,f'{sys.argv[2]}/寺田屋下絵{n}.png')
    o.shot(o.html(build(0),0,Y(40.4),BW,BH,1248),1248,1248*(BH-Y(40.4))/BW,f'{sys.argv[2]}/寺田屋下絵4_浜通りと濠川.png');sys.exit()
  ok=check()
  for f in(0,1):o.shot(o.html(build(f),0,0,BW,BH,1100),1100,1100*BH/BW,sys.argv[1].replace('.png',f'_{f+1}.png'))
  sys.exit(0 if ok else 1)
