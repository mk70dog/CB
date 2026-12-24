# 池田屋の図面（1マス90cm・2026-12-24）。もと＝NHK『歴史への招待』(1980) の見取り図をもとにした図（ameblo.jp/matasichi/entry-12806457197.html。畳の目から読んだ。佐々木旅館の人の記憶による再現）
# python3 tools/ikeda90_plan.py guide 出力フォルダ … Gemini の下絵4枚（一階の奥・表、二階の奥・表。マス目と字なし。文は docs/irai_ikedaya.md）
# 間口 3間半（6.3〜7m）・奥行き 12間〜15間（24〜30m）。 python3 tools/ikeda90_plan.py 出力.png … 一階・二階を描き、決まりを点検する
import sys,math,random
import omiya_plan as o
from omiya_plan import rect,line,text,boards,mats,stone,blob,doma,stairs,toko2,S,A,Y,cen,R
from omiya90_plan import seg,flow,NBR
CM=.4;T=95.5*CM;A0=12;X=lambda m:13.5+18*(m+A0) # m＝家の西の壁から（1＝45cm）。家は m 0〜19
E=19;COLS,ROWS=21,45;BW,BH=COLS*36+22.5,Y(ROWS)
AB=lambda r:chr(65+r) if r<26 else 'A'+chr(39+r)
ST=[('表の階段',7,30,11,33),('奥の階段',15,16,19,19)] # どちらも南が下・北が上
L=[[ # 一階
 ('w',0,3,E,3,[('d',1,5)]),('w',0,3,0,39,[]),('w',E,3,E,39,[]),
 ('g',0,7,E,7,[('d',3,7),('d',10,14)]),('w',0,9,E,9,[('s',3.5,12.5),('s',13.5,18.5)]),
 ('w',3,9,3,22,[]),('w',13,9,13,14,[('s',10,12)]),('w',13,13,E,13,[('s',13.5,16.5)]),('w',3,14,13,14,[('s',4,10),('s',10.6,13)]),
 ('w',17,13,17,16,[]),('w',15,16,E,16,[]),('w',15,16,15,19,[]),
 ('w',11,14,11,22,[('s',15,18),('s',19.5,21.5)]),('w',3,19,11,19,[('s',4.5,9.5)]),('w',0,22,11,22,[('s',4,10)]),
 ('w',0,28,E,28,[('o',11,15)]),('w',7,28,7,33,[('o',28,30)]),('w',7,30,11,30,[]),('w',11,30,11,33,[]),
 ('w',0,33,7,33,[('d',3.5,6.5)]),('w',3,33,3,39,[]),('w',0,36,3,36,[]),
 ('w',15,33,15,39,[('s',33.5,35.5),('o',36,38.5)]),('w',15,33,E,33,[]),('w',15,36,E,36,[]),
 ('w',0,39,E,39,[('g',3.5,5.5),('d',6,11),('g',11.5,14.5),('g',15.5,18.5)])],
 [ # 二階
 ('w',0,9,E,9,[('g',3.5,12.5),('g',13.5,18.5)]),('w',0,9,0,24,[]),('w',E,9,E,19,[]),
 ('w',3,9,3,14,[]),('w',13,9,13,14,[('s',10,13)]),('w',0,14,E,14,[('s',3.5,6.5),('s',10.6,13),('s',14,18)]),
 ('w',7,14,7,22,[('s',14.5,17.5),('s',18.5,21.5)]),('w',0,18,11,18,[('s',2,5)]),('w',11,14,11,22,[('o',14.5,17.5),('o',18.5,21.5)]),('w',0,22,11,22,[('s',1,6)]),
 ('w',15,16,15,33,[('g',19.5,32.5)]),('w',15,19,E,19,[]),('g',0,24,11,24,[]),('g',11,24,11,28,[]),
 ('w',0,28,11,28,[('g',1.5,5.5),('g',7.5,10.5)]),('w',0,28,0,38,[]),('w',7,28,7,33,[('s',28,30)]),('w',11,30,11,33,[]),
 ('w',0,33,E,33,[('s',1,6),('s',11,15)]),('w',10,33,10,38,[('s',34,37)]),('w',16,33,16,38,[]),('w',E,33,E,38,[]),
 ('w',0,38,E,38,[('g',1,9),('g',10.5,15.5)])]]
o.L1,o.L2=[[(k,X(a),Y(b),X(c),Y(d),[(t,Y(s) if a==c else X(s),Y(z) if a==c else X(z)) for t,s,z in op]) for k,a,b,c,d,op in F] for F in L]
I=lambda x,y,a,b,c,d:X(a)<x<X(c) and Y(b)<y<Y(d)
RM=[(('裏庭',0,3,E,7),('奥の縁側',0,7,E,9),('奥の八畳',3,9,13,14),('奥の三畳',13,9,E,13),('廊下',13,13,17,16),('廊下',11,14,15,24),('六畳',3,14,11,19),('中の三畳',3,19,11,22),('縁側',0,22,11,24),('奥の土間',15,19,E,24),('中庭',0,24,E,28),
  ('調理場',0,28,7,33),('通り土間',7,28,E,30),('通り土間',11,30,E,33),('通り土間',11,33,15,36),('表の間',3,33,11,36),('使用人部屋',15,33,E,36),('帳場',15,36,E,39),('玄関の土間',3,36,15,39)),
 (('奥の八畳',3,9,13,14),('奥の四畳',13,9,E,14),('奥の踊り場',15,14,E,16),('廊下',11,14,15,33),('北の四畳半',0,14,7,18),('南の四畳半',0,18,7,22),('北の板の間',7,14,11,18),('南の板の間',7,18,11,22),('縁側',0,22,11,24),
  ('表の六畳',0,28,7,33),('表の踊り場',7,28,11,30),('表の八畳',0,33,10,38),('表の四畳',10,33,16,38))]
def near(x,y):return min(((r,q) for r in range(ROWS) for q in range(COLS)),key=lambda t:(cen(*t)[0]-x)**2+(cen(*t)[1]-y)**2)
OB={near(X(18),Y(25.5)):'厠',near(X(18),Y(26.5)):'厠',near(X(18.2),Y(20.6)):'風呂',near(X(18.2),Y(21.5)):'風呂',near(X(18.2),Y(29)):'かまど',near(X(18.2),Y(30)):'かまど',near(X(18.2),Y(31)):'流し',near(X(3),Y(30.5)):'まな板',near(X(2),Y(26)):'石灯籠',near(X(7),Y(25.2)):'手水鉢',near(X(16.5),Y(4.6)):'井戸'}
def zone(f,r,q):
  x,y=cen(r,q)
  for n,(t,a,b,c,d) in enumerate(ST):
    if I(x,y,a,b,c,d):return f'階段{n}'
  if f==0:
    if (r,q) in OB:return None
    if 0<x<BW and y<Y(3):return '裏の通り'
    if 0<x<BW and Y(39)<y<Y(45):return '三条通'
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
      if a!=b: # 二階：上の口（北）だけ
        s=ST[int((z if a else Z[t])[2])];u=w if a else p
        if not u[1]<Y(s[2]):continue
      if any(seg(p,w,(x0,y0),(x1,y1)) for x0,y0,x1,y1 in W[f]):continue
      G[(f,r,q)].add(t)
  for (f,r,q),z in Z.items(): # 一階：下の口（南）
    if z.startswith('階段'):
      s=ST[int(z[2])]
      for n in NBR(r,q):
        w=(0,)+n
        if w in Z and cen(*n)[1]>Y(s[4]) and X(s[1])<cen(*n)[0]<X(s[3]):G[(f,r,q)].add(w);G[w].add((f,r,q))
  return G,Z
def check():
  G,Z=graph();ok=True;AR={}
  for k,z in Z.items():AR.setdefault((k[0],z),[]).append(k)
  for f in(0,1):print('一二'[f]+'階 マス数',{z:len(v) for (g,z),v in AR.items() if g==f})
  for f in(0,1):
    for k,a,b,c,d in o.segs(o.L1 if f==0 else o.L2):
      if k not in'sdo':continue
      e=[(u,v) for u in G for v in G[u] if u<v and u[0]==v[0]==f and seg(cen(*u[1:]),cen(*v[1:]),(a,b),(c,d))];n=len(e);ok&=n>1
      print(' 戸口','一二'[f],k,f'{math.hypot(c-a,d-b)/CM:.0f}cm 辺{n}',[Z[t] for t in e[0]] if e else '','' if n>1 else '×')
  P='''0三条通-0玄関の土間 0玄関の土間-0表の間 0玄関の土間-0通り土間 0玄関の土間-0帳場 0通り土間-0使用人部屋 0通り土間-0調理場 0表の間-0調理場 0通り土間-0中庭 0中庭-0縁側 0中庭-0廊下 0中庭-0奥の土間 0廊下-0六畳 0廊下-0中の三畳 0廊下-0奥の八畳 0廊下-0奥の三畳 0六畳-0奥の八畳 0奥の八畳-0奥の縁側 0奥の縁側-0裏庭 0裏庭-0裏の通り
0表の間-1階段0 1階段0-1表の踊り場 1表の踊り場-1廊下 1表の踊り場-1表の六畳 1表の六畳-1表の八畳 1表の八畳-1表の四畳 1表の四畳-1廊下 1廊下-1縁側 1廊下-1南の板の間 1廊下-1北の板の間 1南の板の間-1南の四畳半 1北の板の間-1北の四畳半 1廊下-1奥の八畳 1廊下-1奥の踊り場 1奥の踊り場-1奥の四畳 1奥の踊り場-1階段1 1階段1-0奥の土間 1表の廊下-1奥の廊下'''.split()
  AR[(1,'表の廊下')]=[k for k in AR[(1,'廊下')] if k[1]>28];AR[(1,'奥の廊下')]=[k for k in AR[(1,'廊下')] if k[1]<17]
  for p in P:
    u,v=p.split('-');n=flow(G,AR[(int(u[0]),u[1:])],AR[(int(v[0]),v[1:])]);ok&=n>1;print(' 道',u,v,n,'' if n>1 else '×')
  s={next(iter(G))};q=list(s)
  for u in q:
    for v in G[u]-s:s.add(v);q.append(v)
  lost=sorted(set(G)-s);ok&=not lost;print('行けないマス',lost)
  print('点検','すべて○' if ok else '×あり');return ok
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
GUIDE=False
LAMP=[[(4.2,9.9),(17.6,10),(4.2,17.9),(4.2,33.9),(17.9,33.8),(17.9,38.2)],[(4.2,9.9),(17.6,10),(1,17.2),(1,21.2),(1,28.8),(1,37.2),(15.2,33.9)]]
def build(f):
  S.clear();rnd=random.Random(3);rect(0,0,BW,BH,'#a39d8d');xa,xe=X(0),X(E)
  for x0,x1 in((0,xa-5),(xe+5,BW)):yane(x0,Y(3)+4,x1,Y(21)-2);yane(x0,Y(21)+2,x1,Y(39)-8)
  if f==0:
    rect(xa,Y(3),xe,Y(7),'#b9c39a');rect(xa,Y(24),xe,Y(28),'#b9c39a')
    for i in range(6):stone(X(3.4)+(6 if i%2 else -6),Y(3)+12+i*20,10,7)
    for i in range(7):stone(X(13)+(7 if i%2 else -7),Y(24)+10+i*18,10,7)
    boards(xa,Y(7),xe,Y(9));osi(0,9,3,14);osi(0,14,3,19);osi(0,19,3,22);room(3,9,13,14,4,4,M8);room(13,9,E,13,2,3,M3);boards(X(13),Y(13),X(17),Y(16));osi(17,13,E,16);boards(X(11),Y(14),X(15),Y(24),True)
    room(3,14,11,19,3,4,M6);room(3,19,11,22,3,2,M3h);boards(xa,Y(22),X(11),Y(24));doma(X(15),Y(19),xe,Y(24),rnd)
    boards(xa,Y(28),X(7),Y(33));doma(X(7),Y(28),xe,Y(33),rnd);doma(X(11),Y(33),X(15),Y(36),rnd);room(3,33,11,36,3,2,M3h);osi(0,33,3,36);osi(0,36,3,39);room(15,33,E,36,2,2,[(0,0,2,1),(0,1,2,1)]);doma(X(3),Y(36),X(15),Y(39),rnd);boards(X(3),Y(36),X(11),Y(36)+20);boards(X(15),Y(36),xe,Y(39))
  else:
    rect(xa,Y(3),xe,Y(7),'#9aa67d');yane(xa,Y(7),xe,Y(9));rect(xa,Y(24),X(11),Y(28),'#8b9670');rect(X(15),Y(19),xe,Y(33),'#5a4d3e');rect(X(15),Y(24),xe,Y(28),'#8b9670');yane(xa,Y(38),xe,Y(39)+4)
    osi(0,9,3,14);room(3,9,13,14,4,4,M8);room(13,9,E,14,2,4,M4);room(0,14,7,18,3,3,M45);room(0,18,7,22,3,3,M45);boards(X(7),Y(14),X(11),Y(22));boards(X(11),Y(14),X(15),Y(33),True);boards(X(15),Y(14),xe,Y(16));boards(xa,Y(22),X(11),Y(24))
    room(0,28,7,33,3,4,M6);boards(X(7),Y(28),X(11),Y(30));room(0,33,10,38,4,4,M8);room(10,33,16,38,2,4,M4);osi(16,33,E,38)
  for t,a,b,c,d in ST:stairs(X(a),Y(b),X(c),Y(d),True,9,f==1)
  for t,a,b,c,d in ([] if GUIDE else ST):x=(X(a)+X(c))/2;line(x,Y(d)-10,x,Y(b)+16,'#f4ecd8',2);A(f'<path d="M{x-6} {Y(b)+20}L{x} {Y(b)+9}L{x+6} {Y(b)+20}Z" fill="#f4ecd8"/>')
  o.walls(f)
  if GUIDE:
    if f==0:
      ko=lambda x,y,r,k:A(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{k}" stroke="#2a2118" stroke-width="1.6"/>')
      x1=xe-3;rect(x1-31,Y(28)+5,x1,Y(30)+8,'#b7a58b','#2a2118',1.4)
      for y in(Y(28)+20,Y(29)+18):ko(x1-15,y,11.5,'#2b2723')
      rect(x1-28,Y(31)-12,x1,Y(32)+4,'#8a6440','#2a2118',1.4);rect(x1-23,Y(31)-7,x1-5,Y(31)+16,'#7f98a3','#2a2118',1)
      rect(x1-36,Y(20)+2,x1,Y(22)-4,'#6f6a62','#2a2118',1.4);ko(x1-18,(Y(20)+Y(22))/2-1,17,'#8a6440');ko(x1-18,(Y(20)+Y(22))/2-1,13,'#7fa0b8')
      rect(x1-34,Y(25)-2,x1,Y(27)-2,'#8d7a5e','#2a2118',2);rect(x1-22,Y(25)+16,x1-12,Y(27)-20,'#1d1814','#2a2118',1)
      rect(X(17)+5,Y(13)+4,x1,Y(16)-4,'#8d7a5e','#2a2118',1);rect(X(18)-5,Y(13)+26,X(18)+6,Y(16)-22,'#1d1814','#2a2118',1)
      for (r,q),k in OB.items():
        x,y=cen(r,q)
        if k=='井戸':rect(x-17,y-17,x+17,y+17,'#b9b8b0','#2a2118',1.6);ko(x,y,11,'#22303a')
        if k=='手水鉢':ko(x,y,13,'#b9b8b0');ko(x,y,8,'#34454f')
        if k=='石灯籠':rect(x-12,y-12,x+12,y+12,'#b9b8b0','#2a2118',1.6);rect(x-5,y-5,x+5,y+5,'#ffd98a','#2a2118',1)
        if k=='まな板':rect(x-20,y-13,x+20,y+13,'#a9794a','#2a2118',1.6)
      rect(X(15)+10,Y(37)-8,X(15)+40,Y(37)+8,'#8a5c33','#2a2118',1.4)
    for m,r in LAMP[f]:rect(X(m)-6.5,Y(r)-6.5,X(m)+6.5,Y(r)+6.5,'#ffd46b','#2a2118',1.6)
    return ''.join(S)
  if f==0:
    for (r,q),k in OB.items():
      x,y=cen(r,q);x=min(x,X(E)-18)
      if k in('井戸','手水鉢','石灯籠'):A(f'<circle cx="{x}" cy="{y}" r="13" fill="#b9b8b0" stroke="#4a4a46" stroke-width="1.2"/><circle cx="{x}" cy="{y}" r="{8 if k!="石灯籠" else 4}" fill="{"#34454f" if k!="石灯籠" else "#6f6f69"}"/>')
      else:rect(x-15,y-14,x+15,y+14,{'かまど':'#b7a58b','流し':'#8fa3ad','風呂':'#7fa0b8','厠':'#8d8478','まな板':'#8a5c33'}[k],'#2a2118',1.1)
  G=None
  for r in range(ROWS):
    for q in range(COLS):
      x,y=cen(r,q);z=zone(f,r,q);ex=f==0 and z in('裏の通り','三条通') and q in(0,COLS-1) and r<42;P=" ".join(f"{x+R*math.cos(math.radians(t)):.2f},{y+R*math.sin(math.radians(t)):.2f}" for t in(-90,-30,30,90,150,210))
      A(f'<polygon points="{P}" fill="{"#ff8a3b" if ex else "none" if z else "url(#ht)"}" fill-opacity="{.5 if ex else 1}" stroke="#3b3226" stroke-opacity=".4" stroke-width=".6"/>')
      if z:text(x,y-11,AB(r)+str(q+1),5.2,'#3b3226','fill-opacity=".7" class="n"')
  h='paint-order="stroke" stroke="#f4ecd8" stroke-width="3.4" stroke-linejoin="round"'
  N=[(('裏の通り',9.5,1.4,15),('裏木戸',3,3.35,10),('裏庭',9,5.4,13),('奥の縁側',9.5,8.1,12),('八畳',8,11.6,15),('三畳',16,11.2,13),('厠',18,14.5,11),('廊下',13,20,12),('六畳',7,16.6,14),('三畳',7,20.6,13),('押入',1.5,12,10),('押入',1.5,16.6,10),('押入',1.5,20.6,10),('奥の階段',17,18.6,10.5),('風呂',18.1,22.3,10),('奥の土間',17,23.3,10),('縁側',5,23.1,12),('中庭',9,26.6,14),('厠',16.4,26,10),('調理場',3.4,31.9,12),('炊事場',13.6,29.1,12),('かまど',15.9,30.1,9.5),('流し',16.2,31.1,9.5),('表の階段',9,32.6,10.5),('通り土間',13,33.6,11),('表の間　三畳',7,34.6,11.5),('使用人部屋',17,34.6,10),('帳場',17,37.6,12),('式台',7,36.5,9.5),('玄関の土間',9,38,12),('押入',1.5,36,10),('三条通',9.5,42.4,16)),
   (('下の屋根',9.5,8.1,11),('八畳',8,11.6,15),('四畳',16,11.6,13),('押入',1.5,11.6,10),('四畳半',3.5,16.2,13),('四畳半',3.5,20.2,13),('板の間',9,16.2,10.5),('板の間',9,20.2,10.5),('踊り場',17,15.1,10),('奥の階段',17,18.6,10.5),('廊下',13,21,12),('渡り廊下',13,26.2,11),('縁側',5,23.1,12),('中庭（下）',5.5,26.1,12),('吹き抜け',17,30,11),('六畳（密会）',3.5,30.6,12),('踊り場',9,29.1,10),('表の階段',9,32.6,10.5),('八畳（密会）',5,35.6,14),('四畳',13,35.6,13),('押入',17.5,35.6,10),('庇の屋根',9.5,38.6,10))][f]
  for t,m,r,s in N:text(X(m),Y(r)+4,t,s,'#2a2118',h)
  dim(X(0),Y(41) if f==0 else Y(36.7),X(E),Y(41) if f==0 else Y(36.7),'8.55m')
  if f==0:dim(X(11),Y(17),X(15),Y(17),'1.8m');dim(X(-1.2),Y(7),X(-1.2),Y(39),'25m')
  else:dim(X(11),Y(31),X(15),Y(31),'1.8m');dim(X(3),Y(13),X(13),Y(13),'4.5m')
  return ''.join(S)
CUT=[('1_一階の奥',0,2.7),('2_一階の表',0,18.7),('3_二階の奥',1,7.7),('4_二階の表',1,18.1)] # 上の端の行。どれも 453.3×680（11.3m×17m）
if __name__=='__main__':
  if sys.argv[1]=='guide':
    GUIDE=True;cx=(X(0)+X(E))/2
    for n,f,r in CUT:o.shot(o.html(build(f),cx-226.67,Y(r),cx+226.67,Y(r)+680,832),832,1248,f'{sys.argv[2]}/池田屋下絵{n}.png')
    sys.exit()
  ok=check()
  for f in(0,1):o.shot(o.html(build(f),0,0,BW,BH,1100),1100,1100*BH/BW,sys.argv[1].replace('.png',f'_{f+1}.png'))
  sys.exit(0 if ok else 1)
