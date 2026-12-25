# 島原 角屋の図面（1マス90cm・2026-12-25）。もと：館のパンフレットの「館内見取り図」（ameblo.jp/idryou/entry-12323335100.html の絵。上が北）を、表の間口31.5m・網代の間28畳・松の間（23・12・8・10畳）・台所50畳に合わせて読んだ。
# 盤は最大31列なので、東の揚屋町通を下、北を右に置く。南の男部屋・七畳半と今の展示室は盤の外。松の間は大正の火事で建て直した今の形。裏木戸と西の裏道は作り事（シナリオのため）。
# python3 tools/sumiya90_plan.py 出力.png … 図面を描き、決まりを点検する
import sys,math,random
import omiya_plan as o
from omiya_plan import rect,line,text,boards,mats,stone,blob,doma,stairs,S,A,Y,cen,R
from omiya90_plan import seg,NBR
CM=.4;T=95.5*CM;A0=1;X=lambda m:13.5+18*(m+A0) # m＝南から北へ（1＝45cm）
COLS,ROWS=31,63;BW,BH=COLS*36+22.5,Y(ROWS)
AB=lambda r:(chr(65+r) if r<26 else 'A'+chr(39+r) if r<52 else 'B'+chr(13+r))
L=[('w',0,3,60,3,[('d',24,28)]),('w',0,3,0,56,[]),('w',60,3,60,20,[]),
 ('w',43,5,60,5,[]),('w',43,5,43,14,[('s',6,13)]),('w',36,14,60,14,[('s',37.5,42.5),('s',48.5,57.5)]),('w',46,14,46,20,[('s',15,19)]),('w',36,14,36,46,[('s',15,19),('s',21,24),('s',27,30),('s',33,36),('s',39,43),('o',44,46)]),
 ('w',36,20,60,20,[('s',38,44)]),('w',46,20,46,25,[]),('w',36,25,46,25,[]),('w',50,20,50,56,[]),
 ('w',36,32,50,32,[]),('w',36,37,50,37,[('s',38,44)]),('w',36,44,50,44,[('s',38,43)]),
 ('w',32,20,32,43,[('s',25,27),('s',38,42)]),('w',21,20,32,20,[('s',24,28)]),('w',21,20,21,28,[]),('w',21,24,32,24,[('s',25,29)]),
 ('w',0,28,32,28,[('d',2,5),('s',23.5,26.5)]),('w',0,43,32,43,[('d',3,8),('s',22,26)]),
 ('w',20,43,20,48,[('d',44,47)]),('w',27,46,27,56,[('s',52,55)]),('w',33,46,33,56,[('s',52,55)]),('w',33,46,50,46,[('s',34.5,39.5),('s',41.5,46.5)]),('w',27,50,33,50,[]),
 ('w',0,48,27,48,[('o',3,9),('s',21.5,25.5)]),('w',20,48,20,56,[('s',50,54)]),('w',12,48,12,56,[('s',50,53)]),('w',0,54,12,54,[('d',3,9)]),('w',12,56,50,56,[('g',14,19),('g',21,26),('g',35,48)])]
o.L1=[(k,X(a),Y(b),X(c),Y(d),[(t,Y(s) if a==c else X(s),Y(z) if a==c else X(z)) for t,s,z in op]) for k,a,b,c,d,op in L];o.L2=[]
RM=[('裏の道',0,0,60,3),('松の間　大広間',43,5,58,14),('松の間　十二畳',46,14,60,20),('松の間　八畳',36,14,46,20),('松の間　十畳',36,20,46,25),('縁側',39,5,43,12),('縁側',32,12,43,14),('縁側',32,14,36,20),('廊下',32,20,36,46),
 ('客室',36,32,46,37),('中庭',36,37,50,44),('廊下',36,44,50,46),('廊下',27,43,32,46),('網代の間',33,46,48,56),('女仕事部屋',27,50,33,56),('玄関',20,43,27,48),('女部屋',20,48,27,56),('仲居部屋',12,48,20,56),
 ('門口',0,48,12,54),('前庭',0,43,20,48),('台所',12,28,32,43),('板の間',7,28,12,36),('土間',0,28,7,36),('土間',0,36,12,43),('茶室',21,20,32,24),('水屋',21,24,32,28),
 ('坪庭',36,25,50,32),('坪庭',46,20,50,25),('揚屋町の通り',0,54,12,56),('揚屋町の通り',-1,56,61,61)]
def near(m,r):x,y=X(m),Y(r);return min(((a,b) for a in range(ROWS) for b in range(COLS)),key=lambda t:(cen(*t)[0]-x)**2+(cen(*t)[1]-y)**2)
I=lambda x,y,a,b,c,d:X(a)<x<X(c) and Y(b)<y<Y(d)
ROOF=[(0,4,7,9),(6,21,14,28),(50,20,61,56)] # 曲木亭・物置・北隣
BOX=[('かまど',0,29,3,34.5),('箱階段',30,29,32,37),('帳場の机',17,40.2,19,41.9),('刀箪笥',12.4,41.8,16,43)]
OB={near(10,11):'臥龍松',near(12.4,36.5):'大黒柱',near(9.5,38.5):'井戸',near(30,8):'石灯籠',near(43,41):'石灯籠',near(18,6.5):'石灯籠'}
def zone(r,q):
  x,y=cen(r,q)
  if (r,q) in OB:return None
  if any(I(x,y,*t) for t in ROOF):return None
  if any(I(x,y,*t[1:]) for t in BOX):return None
  for z in RM:
    if I(x,y,*z[1:]):return z[0]
  if I(x,y,0,3,60,28):return '主庭'
  return None
def check():
  Z={(r,q):z for r in range(ROWS) for q in range(COLS) if (z:=zone(r,q))};W=[t[1:] for t in o.segs(o.L1) if t[0] in'wg'];G={u:{n for n in NBR(*u) if n in Z and not any(seg(cen(*u),cen(*n),(a,b),(c,d)) for a,b,c,d in W)} for u in Z};ok=True
  C={}
  for z in Z.values():C[z]=C.get(z,0)+1
  print('マス数',C,'計',len(Z))
  for k,a,b,c,d in o.segs(o.L1):
    if k not in'sdo':continue
    e=[(u,v) for u in G for v in G[u] if u<v and seg(cen(*u),cen(*v),(a,b),(c,d))];n=len(e);ok&=n>1;print(' 戸口',k,f'{math.hypot(c-a,d-b)/CM:.0f}cm 辺{n}',[Z[t] for t in e[0]] if e else '','' if n>1 else '×')
  def far(s):
    D={s:0};Q=[s]
    for u in Q:
      for v in G[u]:
        if v not in D:D[v]=D[u]+1;Q.append(v)
    return D
  D=far(near(6,57));lost=[(AB(r)+str(q+1),Z[(r,q)]) for r,q in Z if (r,q) not in D];ok&=not lost;print('行けないマス',lost[:20])
  p=lambda m,r:near(m,r);M=far(p(50,9))
  print('門口の外→松の間',D[p(50,9)],'／→帳場',D[p(20.5,41)],'／→裏木戸',D[p(26,2.4)],'松の間→帳場',M[p(20.5,41)],'／→裏木戸',M[p(26,2.4)],'／→玄関',M[p(23,46)])
  print('点検','すべて○' if ok else '×あり');return ok
def tile(n,m): # 畳をすき間なく：両わきに縦、中は横
  M=[];g=[[0]*n for _ in range(m)]
  for j in range(m):
    for i in range(n):
      if g[j][i]:continue
      if i+1<n and not g[j][i+1] and not((i in(0,n-1)) and j%2==1 and j+1<m and n>3):w,h=2,1
      elif j+1<m:w,h=1,2
      else:w,h=1,1
      for y in range(h):
        for x in range(w):g[j+y][i+x]=1
      M.append((i,j,w,h))
  return M
def room(a,b,c,d,n,m):
  boards(X(a),Y(b),X(c),Y(d),k='#a8814f');w,h=min(n*T,X(c)-X(a)-4),min(m*T,Y(d)-Y(b)-4);px=(X(a)+X(c)-w)/2;py=(Y(b)+Y(d)-h)/2;mats(px,py,px+w,py+h,n,m,tile(n,m))
def toko(a,b,c,d,t='床の間'):
  boards(X(a),Y(b),X(c),Y(d),True,'#8a5c33',7);text((X(a)+X(c))/2,(Y(b)+Y(d))/2+4,t,9.5,'#fff')
def yane(x0,y0,x1,y1,v=True):
  rect(x0,y0,x1,y1,'#7f8ba1','#2f3a4a',1.4)
  for i in range(1,int(((y1-y0) if v else (x1-x0))/12)+1):line(x0,y0+i*12,x1,y0+i*12,'#5f6b85',.6) if v else line(x0+i*12,y0,x0+i*12,y1,'#5f6b85',.6)
def dim(x0,y0,x1,y1,t):
  line(x0,y0,x1,y1,'#b3261e',1.6)
  for x,y in((x0,y0),(x1,y1)):A(f'<circle cx="{x}" cy="{y}" r="2.6" fill="#b3261e"/>')
  v=x0==x1;A(f'<text x="{(x0+x1)/2+(5 if v else 0)}" y="{(y0+y1)/2+(4 if v else -5)}" font-size="13" fill="#b3261e" text-anchor="{"start" if v else "middle"}" paint-order="stroke" stroke="#fff" stroke-width="3" class="n">{t}</text>')
def ko(x,y,r,k):A(f'<circle cx="{x}" cy="{y}" r="{r}" fill="{k}" stroke="#2a2118" stroke-width="1.6"/>')
def build():
  S.clear();rnd=random.Random(3);rect(0,0,BW,BH,'#a39d8d');Q=lambda a,b,c,d,k:rect(X(a),Y(b),X(c),Y(d),k)
  Q(0,3,60,28,'#b9c39a');Q(36,20,50,32,'#b9c39a')
  A(f'<ellipse cx="{X(24)}" cy="{Y(11)}" rx="135" ry="150" fill="#e4dfcf"/>') # 白砂
  yane(X(50),Y(20)+3,BW,Y(56)-3);yane(0,Y(61)+6,BW,BH)
  room(43,5,58,14,7,7);toko(58,5,60,14,'床');room(46,14,60,20,6,4);room(36,14,46,20,4,4);room(36,20,46,25,5,4)
  for a,b,c,d,v in((39,5,43,12,True),(32,12,43,14,False),(32,14,36,46,True),(36,44,50,46,False),(27,43,32,46,False)):boards(X(a),Y(b),X(c),Y(d),v)
  room(36,32,46,37,4,4);toko(46,32,50,37);Q(36,37,50,44,'#b9c39a');[stone(X(38+i*2.6),Y(40.3)+(9 if i%2 else -9),12,8) for i in range(4)]
  room(33,46,48,56,7,8);toko(48,46,50,56);stairs(X(27),Y(46),X(33),Y(50),True,8);room(27,50,33,56,2,4);boards(X(20),Y(43),X(27),Y(48));room(20,48,27,56,3,6);room(12,48,20,56,3,6)
  doma(X(0),Y(48),X(12),Y(54),rnd);Q(0,43,20,48,'#c9c4b4');[stone(X(16-i*1.5),Y(45.4)+i*3,15,10) for i in range(8)];Q(0,54,12,56,'#b7b1a1');Q(-1.7,56,61.5,61,'#b7b1a1')
  room(12,28,32,43,8,12);boards(X(7),Y(28),X(12),Y(36),True);doma(X(0),Y(28),X(7),Y(36),rnd);doma(X(0),Y(36),X(12),Y(43),rnd)
  room(21,20,32,24,3,3);boards(X(21),Y(24),X(32),Y(28))
  yane(X(0),Y(4),X(7),Y(9));yane(X(6),Y(21),X(14),Y(28))
  for i in range(9):stone(X(26)+(8 if i%2 else -8),Y(3)+18+i*30,12,8)
  for i in range(8):stone(X(24-i*2.5),Y(13.5)+i*24+(6 if i%2 else -6),12,8)
  for a,b in((3,12),(3,17),(16,19),(38,4),(48,3.9),(56,3.9),(41,28),(47,23),(47,30),(48,38),(38,43)):blob(X(a),Y(b),17,rnd)
  x,y=X(1),Y(29);rect(X(0)+4,Y(29),X(3),Y(34.5),'#b7a58b','#2a2118',1.4);[ko(X(1.6),Y(29.7)+i*27,11,'#2b2723') for i in range(5)]
  rect(X(30),Y(29),X(32)-4,Y(37),'#6b4a2f','#2a2118',1.4);[line(X(30),Y(29)+i*24,X(32)-4,Y(29)+i*24,'#2a2118',1.2) for i in range(1,8)]
  rect(X(17),Y(40.2),X(19),Y(41.9),'#8a5c33','#2a2118',1.6);line(X(15.6),Y(39),X(15.6),Y(41.8),'#5b3a1c',4);line(X(15.6),Y(39),X(21),Y(39),'#5b3a1c',4) # 帳場格子
  rect(X(12.4),Y(41.8),X(16),Y(43)-4,'#5b3a1c','#2a2118',1.8);[line(X(12.4)+i*16,Y(41.8),X(12.4)+i*16,Y(43)-4,'#c9a24a',1.2) for i in range(1,4)]
  o.walls(0)
  for (r,q),k in OB.items():
    x,y=cen(r,q)
    if k=='臥龍松':blob(x,y,62,rnd,'#6f8f58');A(f'<path d="M{x-46} {y+14}Q{x-20} {y-18} {x} {y}T{x+50} {y-10}" fill="none" stroke="#5b3a1c" stroke-width="7"/>');ko(x,y,8,'#5b3a1c')
    if k=='大黒柱':rect(x-13,y-13,x+13,y+13,'#6b4a2f','#2a2118',2.2)
    if k=='井戸':rect(x-16,y-16,x+16,y+16,'#b9b8b0','#2a2118',1.6);ko(x,y,10,'#22303a')
    if k=='石灯籠':rect(x-11,y-11,x+11,y+11,'#b9b8b0','#2a2118',1.6);rect(x-5,y-5,x+5,y+5,'#ffd98a','#2a2118',1)
  for r in range(ROWS):
    for q in range(COLS):
      x,y=cen(r,q);z=zone(r,q);ex=z=='裏の道' and near(26,2.4)[0]==r and abs(q-near(26,2.4)[1])<=1;P=" ".join(f"{x+R*math.cos(math.radians(t)):.2f},{y+R*math.sin(math.radians(t)):.2f}" for t in(-90,-30,30,90,150,210))
      A(f'<polygon points="{P}" fill="{"#ff8a3b" if ex else "none" if z else "url(#ht)"}" fill-opacity="{.5 if ex else 1}" stroke="#3b3226" stroke-opacity=".4" stroke-width=".6"/>')
  h='paint-order="stroke" stroke="#f4ecd8" stroke-width="4.4" stroke-linejoin="round"'
  for t,m,r,s in(('裏の道',10,1.7,20),('裏木戸',26,3.9,15),('主庭（臥龍松の庭）',20,17,22),('臥龍松',10,9,15),('曲木亭',3.5,6.5,14),('松の間',50.5,8.7,21),('大広間　二十三畳',50.5,10.2,15),('十二畳',53,17,17),('八畳',41,17,17),('十畳',41,22.6,17),('縁側',41,8.5,14),('縁側',34,16.5,14),('廊下',34,29,14),
    ('坪庭',43,28.5,16),('客室　九畳',41,34.6,15),('中庭',43,40.9,18),('廊下',44,45.2,13),('網代の間　二十八畳',40.5,51,19),('表の階段',30,48.2,12),('女仕事部屋',30,53.3,11.5),('玄関（刀を預かる）',23.5,46.4,11.5),('女部屋',23.5,52.4,15),('仲居部屋',16,52.4,15),
    ('門口',6,51.3,18),('前庭',15,44.3,15),('中戸口',5.5,43.2,13),('台所　五十畳',23,34,20),('箱階段',31,33,11),('帳場',19.5,39.8,15),('刀箪笥',14.2,41.3,13),('大黒柱',12.4,35.5,12),('板の間',9.5,32.5,14),('土間',6,40.8,16),('かまど',4.7,31.5,12),('井戸',9.5,37.4,12),
    ('茶室',26.5,22.4,14),('水屋',26.5,26.4,14),('物置',10,24.8,14),('北隣の家',55.5,38,18),('揚屋町の通り',30,58.9,22),('南は盤の外',2.8,26.5,11)):text(X(m),Y(r)+5,t,s,'#2a2118',h)
  dim(X(33),Y(56.7),X(50),Y(56.7),'7.65m');dim(X(0),Y(60.5),X(60),Y(60.5),'南　←　27m　→　北');dim(X(51),Y(20),X(51),Y(56),'28m')
  text(X(47),Y(1.7)+5,'上が西　／　右が北　／　下が東',19,'#b3261e',h)
  return ''.join(S)
if __name__=='__main__':
  ok=check();o.shot(o.html(build(),0,0,BW,BH,1300),1300,1300*BH/BW,sys.argv[1]);sys.exit(0 if ok else 1)
