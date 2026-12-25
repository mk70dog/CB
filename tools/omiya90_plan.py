# 近江屋の図面（1マス90cm・2026-12-24 最初から引き直し）。python3 tools/omiya90_plan.py 出力.png … 図面を描き、決まりを点検する
# 決まり：①壁はマスの境（x=X(m)＝半マス45cmきざみ、y=Y(r)＝1段78cm）②戸口は通れる辺が2つ以上 ③主な場所どうしは、2人が別々の道で行ける（すれ違える）④部屋は京間の畳（191×95.5cm）が入る
import sys,math,random
import omiya_plan as o,omiya90_out as out,cv2,base64
from omiya_plan import rect,line,text,boards,mats,stone,blob,doma,stairs,toko,toko2,S,A,M8,M10,Y,cen,R,roof
CM=.4 # 1cm＝0.4（1マス36＝90cm）
X=lambda m:13.5+18*m
a,b,c,d,e=10,15,17,26,34      # 通り庭 5｜床の間・納戸 2｜座敷 9｜東の板の間 8（通路4＋階段4）（半マスの数）
N0,H0,H1,H2,H3,H4,H5=5,15,20,25,29,33,35 # 裏の塀｜家の北｜奥/中｜中/廊下｜廊下/店｜店/土間｜表
N1=12 # 北の土間・物干しの北（南北3段）
ST=[('階段',24,25,26,28,'v')] # v693（ダルマさん 2026-12-25）：二階は昔の図（菊屋峯吉の回顧、『坂本龍馬全集』）の並び。階段は1つ・1マス幅。一階は南から上がり、二階は北の板の間へ出る
KT=24 # 二階の北の半間（階段・板の間・押入・仏壇・床の間）の始まり
TARU=[(11,16),(11,15),(10,16)] # 北の土間の外に積んだ醤油樽（ダルマさん 17:57：R17→R16→Q17 の3段。高い・中・低い）。屋根から裏庭へ昇り降りする
AKARI=(24,8) # 明り取り（手すり。入れない）
TB=[{(17,9):'座卓',(17,10):'座卓',(17,11):'座卓',(22,10):'文机',(22,11):'文机',(31,11):'帳場机',(31,12):'帳場机',(20,15):'作業台',(20,16):'作業台',(27,14):'醤油樽',(27,15):'醤油樽',(33,8):'醤油樽',(33,9):'醤油樽',(7,7):'醤油樽',(9,7):'醤油樽',(6,10):'米俵',(8,10):'木箱'}, #（蔵の中の4つはダルマさん 18:02） # 机など（入れない・向こうは見える）
 {(17,9):'座卓',(22,9):'文机',(22,10):'文机',(26,9):'文机',(26,10):'文机',(29,9):'座卓',(30,10):'座卓',(31,9):'座卓'}]
L=[[ # 一階：種類, x0,y0,x1,y1（半マス・段）, 戸口[(種類,始,終)]
 ('w',a,N0,e,N0,[('d',24,29)]),('w',a,N0,a,H5,[]),('w',e,N0,e,H5,[]),
 ('w',14,N0,14,11,[]),('w',22,N0,22,11,[]),('w',14,11,22,11,[('d',16,21)]),
 ('w',d,N1,e,N1,[]),('w',d,N1,d,H0,[('d',N1+.3,H0-.3)]),
 ('w',a,H0,e,H0,[('d',a+.5,a+4.5),('s',c+1,d-1),('o',27,32)]),
 ('w',b,H0,b,H5,[('d',H2,H2+2),('s',H3+1,H4)]),('w',c,H0,c,H1,[]),
 ('w',b,H1,d,H1,[('s',c+2,d-1)]),('w',d,H0,d,H3,[('s',16,19),('s',21,24)]),
 ('w',b,H2,d,H2,[('s',c+1,d-1)]),('w',b,H3,e,H3,[('s',b+.5,b+4.5),('s',27,32)]),
 ('w',c+7,H4,c+7,H5,[]),('g',c+7,H4,29,H4,[]),
 ('w',a,H5,e,H5,[('d',a+.5,a+4.5),('d',17,24),('g',c+8,e-1)])],
 [('w',b,15,d,15,[('s',b+1,KT-1)]),('w',b,15,b,33,[]),('w',d,15,d,33,[]),('w',b,33,d,33,[('g',b+1,d-1)]),('g',b,13,25.5,13,[]),('g',b,13,b,15,[]),
 ('w',b,20,d,20,[('s',b+1,KT-1)]),('w',b,24,d,24,[('s',b+1,KT-1)]),('w',b,28,d,28,[('s',b+1,KT-1)]),
 ('w',KT,20,KT,24,[('s',20.2,23.8)]),('w',KT,25,KT,28,[]),('w',KT,15.3,d,15.3,[]),('w',KT,17.6,d,17.6,[])]]
o.L1,o.L2=[[(k,X(x0),Y(y0),X(x1),Y(y1),[(t,Y(s) if x0==x1 else X(s),Y(z) if x0==x1 else X(z)) for t,s,z in op]) for k,x0,y0,x1,y1,op in F] for F in L]
I=lambda x,y,x0,r0,x1,r1:X(x0)<x<X(x1) and Y(r0)<y<Y(r1)
KAMA=[(20,a),(21,a)];IDO=(24,a) # 通り庭の西の壁ぎわ
NAGA=[(5,8),(5,9)];TANA=[(5,10),(6,7),(7,10),(8,7),(9,10),(10,7)] # 土蔵の長持・棚
def near(r,m): # その段で、x=X(m) のすぐ東のマス
  return min((q for q in range(31) if cen(r,q)[0]>X(m)),key=lambda q:cen(r,q)[0])
OBJ={(r,near(r,m)) for r,m in KAMA+[IDO]}
def zone(f,r,q): # 名前か None（通れない）。階段は '階段n'
  x,y=cen(r,q)
  if (r,q) in TARU:return '樽'
  if (r,q) in TB[f]:return None
  for n,(t,x0,r0,x1,r1,_) in enumerate(ST):
    if I(x,y,x0,r0,x1,r1):return f'階段{n}'
  if f==0:
    if 0<x<out.BW and not I(x,y,a,5,e,35):
      if I(x,y,25,35,33,36):return None # 犬矢来
      if Y(35)<y<Y(41):return '河原町通'
      h=out.HALL
      if h[0]<x<h[2] and h[1]<y<h[3] or out.HUT[0]<x<out.HUT[2] and out.HUT[1]<y<out.HUT[3] or (r,q) in out.GRAVE or any(math.hypot(x-cen(*t)[0],y-cen(*t)[1])<34 for t in out.TREE):return None
      if out.R0<=r<5:return '境内'
      if x>X(e) and r<8:return '墓地'
      if 86<x<X(a) and r<13 or x<=86 and r==12:return '路地'
      return None
    if (r,q) in OBJ or (r,q)==(13,16) or (r,q) in NAGA or (r,q) in TANA or I(x,y,b,15,c,25) or I(x,y,e-2,29,e,31):return None
    for z in(('通り庭',a,15,b,35),('奥の間',c,15,d,20),('中の間',c,20,d,25),('東の板の間',d,15,e,29),('中廊下',b,25,d,29),('店の間',b,29,e,33),('店先の土間',b,33,e,35),('北の土間',d,N1,e,15),('土蔵',14,5,22,11),('裏庭',a,5,e,15)):
      if I(x,y,*z[1:]):return z[0]
  else:
    if (r,q)==AKARI or I(x,y,KT,15,d,17.6) or I(x,y,KT,20,d,24):return None
    for z in(('物干し',b,13,d,15),('北の土間の屋根',d,N1,e,15),('奥の八畳',b,15,d,20),('奥の六畳',b,20,KT,24),('板の間',KT,24,d,25),('表の六畳',b,24,KT,28),('表の八畳',b,28,d,33)):
      if I(x,y,*z[1:]):return z[0]
def seg(p,q,u,v):
  cr=lambda s,t,w:(t[0]-s[0])*(w[1]-s[1])-(t[1]-s[1])*(w[0]-s[0]);return cr(p,q,u)*cr(p,q,v)<0 and cr(u,v,p)*cr(u,v,q)<0
NBR=lambda r,q:[(r,q-1),(r,q+1)]+[(r+k,q+t) for k in(-1,1) for t in((0,1) if r%2 else (-1,0))]
def graph():
  G={};Z={(f,r,q):z for f in(0,1) for r in range(out.R0,48) for q in range(24) if (z:=zone(f,r,q)) and not(f==0 and z.startswith('階段'))}
  for (f,r,q),z in Z.items():
    G.setdefault((f,r,q),set())
    for n in NBR(r,q):
      t=(f,)+n
      if t not in Z:continue
      z2=Z[t];sa,sb=z.startswith('階段'),z2.startswith('階段')
      if sa!=sb: # 二階の口だけ
        k=int((z if sa else z2)[2]);s,u=((r,q),n) if sa else (n,(r,q));_,x0,r0,x1,r1,v=ST[k];sx,sy=cen(*s);ux,uy=cen(*u)
        if not(uy>Y(r1) if v=='v' else ux>X(x1)):continue
        if v=='h' and s[0]!=u[0]:continue
      p,w=cen(r,q),cen(*n)
      if any(k in'wg' and seg(p,w,(x0,y0),(x1,y1)) for k,x0,y0,x1,y1 in o.segs(o.L1 if f==0 else o.L2)):continue
      G[(f,r,q)].add(t)
  for k,(t,x0,r0,x1,r1,v) in enumerate(ST): # 一階の口：階段のマス（二階あつかい）と一階の足もと
    for (f,r,q),z in Z.items():
      if z!=f'階段{k}':continue
      for n in NBR(r,q):
        w=(0,)+n
        if w in Z and (cen(*n)[1]<Y(r0) if v=='v' else cen(*n)[0]<X(x0) and n[0]==r):G[(f,r,q)].add(w);G[w].add((f,r,q))
  return G,Z
def flow(G,s,t): # 同じマスを通らない道の本数（端の部屋どうし）
  cap={};adj={}
  def ed(u,v,c):cap[(u,v)]=cap.get((u,v),0)+c;cap.setdefault((v,u),0);adj.setdefault(u,set()).add(v);adj.setdefault(v,set()).add(u)
  for u in G:
    ed((u,0),(u,1),1)
    for v in G[u]:ed((u,1),(v,0),1)
  for u in s:ed('S',(u,0),1)
  for u in t:ed((u,1),'T',1)
  n=0
  while n<6:
    pr={'S':None};Q=['S']
    for u in Q:
      for v in adj[u]:
        if v not in pr and cap[(u,v)]>0:pr[v]=u;Q.append(v)
    if 'T' not in pr:break
    v='T'
    while pr[v] is not None:cap[(pr[v],v)]-=1;cap[(v,pr[v])]+=1;v=pr[v]
    n+=1
  return n
def check():
  G,Z=graph();ok=True;AR={}
  for k,z in Z.items():AR.setdefault((k[0],z),[]).append(k)
  print('部屋のマス数',{('一' if f==0 else '二')+z:len(v) for (f,z),v in AR.items()})
  for f in(0,1): # 戸口
    for k,x0,y0,x1,y1 in o.segs(o.L1 if f==0 else o.L2):
      if k in'sdo' and k!='w':
        n=sum(1 for u in G for v in G[u] if u<v and u[0]==v[0]==f and seg(cen(*u[1:]),cen(*v[1:]),(x0,y0),(x1,y1)));w=math.hypot(x1-x0,y1-y0)/CM
        bad=n<2 and not(f==0 and Y(11)==y0) and not(f==1 and (y0==Y(34) or x0==X(c)))
        ok&=not bad;print(' 戸口','一二'[f]+'階',k,f'幅{w:.0f}cm 通れる辺{n}','×' if bad else '')
  P=[((0,'河原町通'),(0,'店先の土間')),((0,'河原町通'),(0,'通り庭')),((0,'境内'),(0,'裏庭')),((0,'店先の土間'),(0,'店の間')),((0,'店の間'),(0,'東の板の間')),((0,'店の間'),(0,'中廊下')),((0,'通り庭'),(0,'中廊下')),((0,'通り庭'),(0,'店の間')),((0,'中廊下'),(0,'中の間')),((0,'中の間'),(0,'奥の間')),((0,'中の間'),(0,'東の板の間')),((0,'奥の間'),(0,'東の板の間')),((0,'東の板の間'),(0,'北の土間')),((0,'裏庭'),(0,'通り庭')),((0,'裏庭'),(0,'奥の間')),((0,'裏庭'),(0,'北の土間')),
     ((0,'北の土間'),(1,'階段0')),((1,'階段0'),(1,'東の縁')),((0,'通り庭'),(1,'階段1')),((1,'階段1'),(1,'東の縁')),((1,'奥の八畳'),(1,'次の間')),((1,'次の間'),(1,'廊下')),((1,'奥の八畳'),(1,'東の縁')),((1,'廊下'),(1,'東の縁')),((1,'廊下'),(1,'表の八畳')),((1,'東の縁'),(1,'表の六畳')),((1,'表の八畳'),(1,'表の六畳')),((1,'東の縁'),(1,'物干し')),((0,'店先の土間'),(1,'奥の八畳'))]
  for u,v in P:
    n=flow(G,AR[u],AR[v]);ok&=n>=2;print(' 道','一二'[u[0]]+u[1],'→','一二'[v[0]]+v[1],n,'' if n>=2 else '× 1人ずつ')
  # 東の板の間と縁：階段の横だけを通る道
  for f in(0,1):
    H={k:{v for v in vs if Z[v]==Z[k]} for k,vs in G.items() if k[0]==f and Z[k]==('東の板の間' if f==0 else '東の縁')}
    n=flow(H,[k for k in H if k[1]<=16],[k for k in H if k[1]>=25]);ok&=n>=2;print(' 奥の階段の横','一二'[f]+'階',n)
  seen={next(iter(G))};Q=list(seen)
  for u in Q:
    for v in G[u]:
      if v not in seen:seen.add(v);Q.append(v)
  lost=[k for k in G if k not in seen];ok&=not lost;print('行けないマス',lost)
  bad=[l for l in o.L1+o.L2 if abs((l[1]-13.5)/18%1)>1e-6 or abs(((l[2]-28.5)/31.177+.5)%1-0)>.01 and abs(((l[2]-28.5)/31.177+.5)%1-1)>.01];ok&=not bad;print('境に乗らない壁',bad)
  for t,w,h,n in(('奥の間・中の間・奥の八畳・表の八畳',(d-c)*45,5*77.94,(4,4)),('次の間（十畳）',(d-b)*45,5*77.94,(5,4)),('表の六畳',(e-d)*45,5*77.94,(3,4))):
    r=w>=n[0]*95.5 and h>=n[1]*95.5;ok&=r;print(f' {t} {w:.0f}×{h:.0f}cm 畳は {n[0]*95.5:.0f}×{n[1]*95.5:.0f}cm','' if r else '×')
  print('点検','すべて○' if ok else '×あり');return ok
T=95.5*CM # 半畳
M6=[(0,0,2,1),(2,0,1,2),(0,1,2,1),(1,2,2,1),(0,2,1,2),(1,3,2,1)]
def room(x0,r0,x1,r1,n,m,M,al=.5): # 本来の大きさの畳を置き、余りは壁の厚みと板
  boards(X(x0),Y(r0),X(x1),Y(r1),k='#a8814f');w,h=n*T,m*T;px=X(x0)+(X(x1)-X(x0)-w)*al;py=Y(r0)+(Y(r1)-Y(r0)-h)/2;mats(px,py,px+w,py+h,n,m,M)
def tkura(): # 土蔵の中（屋根をはずした図）。棚＝東西の壁ぎわの半マス、長持＝北の壁ぎわ2マス（どちらも入れない）
  x0,y0,x1,y1=X(14),Y(5),X(22),Y(11)
  rect(x0-7,y0,x1+7,y1+7,'#efece2','#2f3a4a',1.4);boards(x0,y0,x1,y1,k='#9a7448')
  rect(X(16),y1-3,X(21),y1+7,'#5d4630','#2a1c10',1)
  for u in(x0+2,x1-18): # 棚と荷
    rect(u,y0+8,u+16,y1-4,'#5a4330','#2a1c10',1)
    for i in range(8):
      y=y0+14+i*21
      if i%3==1:A(f'<circle cx="{u+8}" cy="{y+7}" r="6" fill="#8a7f6a" stroke="#2a2118" stroke-width=".8"/>')
      else:rect(u+2.5,y,u+13.5,y+15,('#a98a55','#7d5836','#6f7a5c')[i%3],'#2a1c10',.7)
  for r,q in NAGA:
    x,y=cen(r,q);rect(x-15,y-7,x+15,y+13,'#7d5836','#2a1c10',1.2);line(x-15,y-1,x+15,y-1,'#2a1c10',.7);rect(x-3,y-3,x+3,y+2,'#2f2a26')
def floor(f):
  rnd=random.Random(5);xa,xb,xc,xd,xe=map(X,(a,b,c,d,e))
  if f==0:tkura()
  if f==0:
    doma(xd,Y(N1),xe,Y(15),rnd);doma(xa,Y(15),xb,Y(35),rnd);boards(xb,Y(15),xc,Y(20),k='#8a6d50');room(c,15,d,20,4,4,M8);toko(xb,Y(20),xc,Y(25));room(c,20,d,25,4,4,M8)
    boards(xd,Y(15),xe,Y(29),True);boards(xb,Y(25),xd,Y(29));boards(xb,Y(29),xe,Y(33));doma(xb,Y(33),xe,Y(35),rnd)
    y=(cen(20,0)[1]+cen(21,0)[1])/2;rect(xa+3,y-33,xa+31,y+33,'#b7a58b','#4b3a28',1,'rx="3"');[A(f'<circle cx="{xa+17}" cy="{y+q}" r="10" fill="#3a332c" stroke="#1d1814" stroke-width="1"/>') for q in(-16,16)]
    y=cen(24,0)[1];rect(xa+2,y-17,xa+35,y+17,'#b9b8b0','#4a4a46',1.2);A(f'<circle cx="{xa+18}" cy="{y}" r="12" fill="#34454f" stroke="#4a4a46" stroke-width="1.2"/>')
    for i in range(8):stone(X(a+3)+(7 if i%2 else -7),Y(28)+10+i*26,10,7)
    for i in range(2):rect(xe-22,Y(29)+4+i*28,xe-3,Y(29)+30+i*28,'#7d5836','#3f2814',1.2)
    rect(X(c+6),Y(31),X(c+8),Y(31)+18,'#8a5c33','#3f2814',1)
  else:
    boards(xd,Y(N1),xe,Y(15),True,'#a98c63',12);rect(xa,Y(15),xb,Y(35),'#5a4d3e')
    for i in range(10):rect(xa,Y(16)+i*62-3.5,xb,Y(16)+i*62+3.5,'#8a6440','#3a2614',.8)
    toko2(xb,Y(15),xc,Y(17));boards(xb,Y(17),xc,Y(20),k='#8a6d50');room(c,15,d,20,4,4,M8);room(b,20,d,25,5,4,M10)
    boards(xd,Y(15),xe,Y(29),True);boards(xb,Y(25),xd,Y(29));toko2(xb,Y(29),xc,Y(34));room(c,29,d,34,4,4,M8);room(d,29,e,34,3,4,M6,.08);boards(xb,Y(34),xe,Y(35),k='#7a6048')
  for t,x0,r0,x1,r1,v in ST:stairs(X(x0),Y(r0),X(x1),Y(r1),v=='v',13 if v=='v' else 9,f==1)
EXIT=[(out.R0,13),(0,6),(0,7),(39,0),(39,22)] # 脱出：寺の奥の門・お堂の石段・通りの西と東
AB=lambda r:(chr(65+r-out.R0) if r-out.R0<26 else 'A'+chr(65+r-out.R0-26))
def grid(f):
  for r in range(out.R0,out.R1):
    for q in range(23):
      x,y=cen(r,q);z=zone(f,r,q);hs=I(x,y,a,15,e,35) or f==0 and I(x,y,14,5,22,11) or I(x,y,d,N1,e,15);k='#3b3226' if hs and PLAN else '#e9dfc0'
      ex=f==0 and (r,q) in EXIT;P=" ".join(f"{x+R*math.cos(math.radians(t)):.2f},{y+R*math.sin(math.radians(t)):.2f}" for t in(-90,-30,30,90,150,210))
      A(f'<polygon points="{P}" fill="{"#1a1408" if ex else "none" if z or not hs or not PLAN else "url(#ht)"}" fill-opacity="{.8 if ex else 1}" stroke="{"#ffc93c" if ex else k}" stroke-opacity="{1 if ex else .45 if hs and PLAN else .3 if z else .1}" stroke-width="{1.6 if ex else .6}"/>')
      if z and not ex:text(x,y-11.5,AB(r)+str(q+1),5,k,'fill-opacity=".7" class="n"')
      if ex:text(x,y+3.5,'脱出',10.5,'#ffc93c')
X_=lambda x:(x-13.5)/18
NM=[[('土蔵',18,8.4),('裏庭',24.3,13),('裏木戸',d,5.45),('北の土間',29,14.2),('通り庭',13.1,18),('かまど',14,20.6),('井戸',14,24.2),('釜',31,12.75),('納戸',16,17.6),('奥の間　八畳',21.5,17.6),('床の間',16,21.6),('床脇',16,24),('中の間　八畳',21.5,22.6),('東の板の間',30,26.5),('奥の階段',32,20.8),('表の階段',23,28.2),('中廊下',19.5,26.1),('店の間',22,31),('箪笥',31.8,30),('店先の土間',20.5,34.1),('お堂',X_(257),-1.8),('墓地',36.6,6.5),('小屋',X_(733.5),-.9),('寺の奥の門',X_(out.PATH),out.R0+1.6),('河原町通',22,40)],
 [('物干し',30,13.6),('吹き抜け',12.5,24.4),('床の間',16,16.2),('押入',16,18.7),('奥の八畳',21.5,17.6),('次の間　十畳',20.5,22.6),('東の縁',30,26.5),('奥の階段',32,20.8),('廊下',19.5,26.1),('表の階段',23,28.2),('床の間',16,31.7),('表の八畳',21.5,31.6),('表の六畳',29.4,31.6),('厨子二階',22,34.6)]]
def dim(x0,y0,x1,y1,t): # 寸法の線
  line(x0,y0,x1,y1,'#b3261e',1.3)
  for x,y in((x0,y0),(x1,y1)):A(f'<circle cx="{x}" cy="{y}" r="2" fill="#b3261e"/>')
  A(f'<text x="{(x0+x1)/2}" y="{(y0+y1)/2-3.5}" font-size="9.5" fill="#b3261e" text-anchor="middle" paint-order="stroke" stroke="#fff" stroke-width="3" class="n">{t}</text>')
PLAN=len(sys.argv)>2 and sys.argv[2]=='plan' # 付けると家の中は図面のまま
def build(f):
  S.clear();bg,wl=out.make(f,None if PLAN else o.L1 if f==0 else o.L2);bh=out.Y(out.R1)-out.TOP;u=lambda e,m:f'data:image/{e};base64,'+base64.b64encode(cv2.imencode('.'+e,m)[1]).decode()
  im=lambda h:A(f'<image x="0" y="{out.TOP}" width="{out.BW}" height="{bh}" preserveAspectRatio="none" href="{h}"/>')
  im(u("jpeg",bg))
  if PLAN:floor(f);o.walls(f)
  im(u("png",wl));grid(f)
  for t,m,r in NM[f]:text(X(m),Y(r)+4,t,12 if len(t)>3 and '　' in t or t in('店の間','裏庭','通り庭','土蔵') else 10.5,'#2a2118','paint-order="stroke" stroke="#f4ecd8" stroke-width="3" stroke-linejoin="round"')
  if not PLAN:pass
  elif f==0:dim(X(a),Y(30)+6,X(b),Y(30)+6,'2.25m');dim(X(d),Y(24)+16,X(e-0),Y(24)+16,'3.6m');dim(X(d),Y(21),X(e-4),Y(21),'1.8m');dim(X(e-4),Y(22)+8,X(e),Y(22)+8,'1.8m')
  else:dim(X(d),Y(21),X(e-4),Y(21),'1.8m')
  return ''.join(S)
if __name__=='__main__':
  ok=check();x0,y0,x1,y1=0,out.TOP,out.BW,out.Y(out.R1)
  for f in(0,1):o.shot(o.html(build(f),x0,y0,x1,y1,1000),1000,1000*(y1-y0)/(x1-x0),sys.argv[1].replace('.png',f'_{f+1}.png'))
  sys.exit(0 if ok else 1)
