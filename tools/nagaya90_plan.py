# 長屋の図面（1マス90cm・20列×34段。ダルマさん 2026-12-29「長屋に置きかえ」）。上が奥（井戸端）、下が表の通り
# python3 tools/nagaya90_plan.py plan 出力.png … マス目と名前つき・点検 ／ guide 出力.png … Gemini の下絵（字とマス目なし・1664×2496）
import math,random,sys
from collections import deque
C=36;R=C/math.sqrt(3);COLS,ROWS=20,34;W,H=724,1086;X=lambda k:13.5+C*k;Y=lambda r:28.5+R*1.5*(r-.5);cen=lambda r,q:(22.5+C*q+18*(r&1),28.5+R*1.5*r)
U0,N=7,5;U=lambda k:U0+4*k;BOT=U(N) # 家は1軒 4マス×4段。左5軒・右5軒、まん中が路地（3マス幅）
LH=['空き家','桶屋','戸面と母屋木','婆さん','空き家'];RH=['空き家','お艶','空き家','大工','空き家']
LB,RB=(1,2,4),(0,1,3) # 裏の戸のある家
HOLE=[('R',2)] # 家と家の間の壁の抜け穴（お艶の家と、その下の空き家）
L=[('w',4,1,17,1,[]),('w',4,1,4,BOT,[]),('w',17,1,17,BOT,[]), # まわりの塀
 ('w',4,BOT,9,BOT,[]),('w',12,BOT,17,BOT,[]),('w',9,BOT,12,BOT,[('d',9.5,11.5)]), # 表の壁と木戸
 ('w',5,U0,9,U0,[]),('w',12,U0,16,U0,[]),
 ('w',9,U0,9,BOT,[('d',U(k)+1,U(k)+3) for k in range(N)]),('w',12,U0,12,BOT,[('d',U(k)+1,U(k)+3) for k in range(N)]),
 ('w',5,U0,5,BOT,[('d',U(k)+1,U(k)+3) for k in LB]),('w',16,U0,16,BOT,[('d',U(k)+1,U(k)+3) for k in RB])]
L+=[('w',5,U(k),9,U(k),[]) for k in range(1,N)]+[('w',12,U(k),16,U(k),[('o',13.2,14.8)] if ('R',k) in HOLE else []) for k in range(1,N)]
L+=[('w',4,3,6,3,[('d',4.5,5.5)]),('w',6,1,6,3,[]),('w',15,1,15,3,[]),('w',15,3,17,3,[('o',15.2,16.8)])] # 厠・ごみ溜め
OB={} # 入れない物 (段,列):(名,高さ)
near=lambda x,y:min(((r,q) for r in range(ROWS) for q in range(COLS)),key=lambda t:math.dist(cen(*t),(x,y)))
def ob(k,r,n,h='low'):OB[near(X(k),Y(r))]=(n,h)
ob(10.5,4,'井戸');ob(13.4,2,'稲荷','tall');ob(7.4,2,'物干し');ob(8.6,2,'物干し')
for k in range(N):ob(8.5,U(k)+.5,'かまど');ob(12.5,U(k)+.5,'かまど')
ob(8.4,BOT+1.1,'天水桶');ob(12.6,BOT+1.1,'天水桶')
def zone(r,q):
  x,y=cen(r,q);I=lambda a,b,c,d:X(a)<x<X(c) and Y(b)<y<Y(d)
  if (r,q) in OB or x>W-10:return None
  if I(4,1,6,3):return '厠'
  if I(15,1,17,3):return 'ごみ溜め'
  if I(4,1,17,U0):return '井戸端'
  if I(4,U0,5,BOT):return '左の裏露地'
  if I(16,U0,17,BOT):return '右の裏露地'
  if I(9,U0,12,BOT):return 'どぶ板' if I(10,U0,11,BOT) else '路地'
  for k in range(N):
    for a,b,S,nm in((5,8,'l',LH),(13,16,'r',RH)):
      if I(a,U(k),b,U(k+1)):return f'{S}{k}{nm[k]}'
    if I(8,U(k),9,U(k+1)):return f'l{k}{LH[k]}の土間'
    if I(12,U(k),13,U(k+1)):return f'r{k}{RH[k]}の土間'
  if y>Y(BOT):return '表の通り'
def segs(t):
  o=[]
  for _,a,b,c,d,op in L:
    v=a==c;p,e=(b,d) if v else (a,c)
    for k,s,z in sorted(op,key=lambda q:q[1])+[('w',e,e)]:
      if s>p:o.append(('w',p,s,a if v else b,v))
      if z>s:o.append((k,s,z,a if v else b,v))
      p=z
  return [((X(f),Y(s),X(f),Y(z)) if v else (X(s),Y(f),X(z),Y(f))) for k,s,z,f,v in o if k in t]
def cross(p,q,s):
  a,b=(s[0],s[1]),(s[2],s[3]);f=lambda u,v,w:(v[0]-u[0])*(w[1]-u[1])-(v[1]-u[1])*(w[0]-u[0]);return f(p,q,a)*f(p,q,b)<0 and f(a,b,p)*f(a,b,q)<0
def check():
  Z={(r,q):zone(r,q) for r in range(ROWS) for q in range(COLS)};Z={k:v for k,v in Z.items() if v};WL=[(a-(5 if b==d else 0),b-(5 if a==c else 0),c+(5 if b==d else 0),d+(5 if a==c else 0)) for a,b,c,d in segs('w')];G={c:[d for d in Z if d!=c and math.dist(cen(*c),cen(*d))<C+2 and not any(cross(cen(*c),cen(*d),s) for s in WL)] for c in Z}
  s=next(c for c in Z if Z[c]=='表の通り');S={s};D={s:0};Q=deque([s])
  while Q:
    u=Q.popleft()
    for v in G[u]:
      if v not in S:S.add(v);D[v]=D[u]+1;Q.append(v)
  n={}
  for v in Z.values():n[v]=n.get(v,0)+1
  print(n);print('歩ける',len(Z),'行けない',[(Z[c],c) for c in Z if c not in S])
  E={}
  for c in Z:
    for d in G[c]:
      if Z[c]<Z[d]:E[Z[c],Z[d]]=E.get((Z[c],Z[d]),0)+1
  print('口',{'－'.join(k):v for k,v in E.items() if v<9 and 'どぶ' not in ''.join(k)});return Z
S=[];A=S.append;rnd=random.Random(7)
def rc(a,b,c,d,f,st='none',w=0):A(f'<rect x="{a:.1f}" y="{b:.1f}" width="{c-a:.1f}" height="{d-b:.1f}" fill="{f}" stroke="{st}" stroke-width="{w}"/>')
def ln(a,b,c,d,k,w):A(f'<path d="M{a:.1f} {b:.1f}L{c:.1f} {d:.1f}" stroke="{k}" stroke-width="{w}" stroke-linecap="square"/>')
def ci(x,y,r,f,w=1.6):A(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r}" fill="{f}" stroke="#2a2118" stroke-width="{w}"/>')
def roof(a,b,c,d):
  rc(a,b,c,d,'#8792ab','#4a5268',2);y=b+13
  while y<d:ln(a,y,c,y,'#75809a',.8);y+=13
  ln(a,(b+d)/2,c,(b+d)/2,'#5b6480',4)
def draw(guide):
  S.clear();rc(0,0,W,H,'#c2b497')
  for i in range(4):roof(0,H*i*.2-6,X(4)-3,H*(i+1)*.2-10);roof(X(17)+3,H*i*.2-6,W,H*(i+1)*.2-10)
  roof(0,H*.8-6,X(4)-3,Y(BOT));roof(X(17)+3,H*.8-6,W,Y(BOT));roof(X(4)-3,-30,X(17)+3,Y(1)-3)
  rc(X(4),Y(1),X(17),Y(BOT),'#b8ab94');rc(0,Y(BOT),W,H,'#cfc4a8')
  rc(X(4),Y(1),X(6),Y(3),'#8d8478');[rc(x-5,Y(1.6),x+5,Y(2.5),'#1d1814','#2a2118',1) for x in(X(5),)]
  rc(X(15),Y(1),X(17),Y(3),'#8a7d62');[A(f'<ellipse cx="{rnd.uniform(X(15)+8,X(17)-8):.0f}" cy="{rnd.uniform(Y(1)+8,Y(2.4)):.0f}" rx="{rnd.uniform(4,8):.0f}" ry="4" fill="{rnd.choice(["#6d5f45","#a08f6d","#5b5240"])}"/>') for _ in range(22)]
  for k in range(N):
    for side,nm in((0,LH),(1,RH)):
      a,b=(5,9) if not side else (12,16);d0,d1=(8,9) if not side else (12,13);t0,t1=(5,8) if not side else (13,16);y0,y1=Y(U(k)),Y(U(k+1))
      rc(X(d0),y0,X(d1),y1,'#d9c7a3');rc(X(t0),y0,X(t1),y1,'#cfd3a0');w=(X(t1)-X(t0));h=y1-y0
      M=[(0,0,.667,.25),(.667,0,.333,.5),(0,.25,.333,.5),(.333,.25,.334,.5),(.667,.5,.333,.5),(0,.75,.667,.25)] # 六畳
      for i,j,p,q in M:rc(X(t0)+w*i,y0+h*j,X(t0)+w*(i+p),y0+h*(j+q),'none','#5b7040',2)
      xe=X(t1) if not side else X(t0);ln(xe,y0,xe,y1,'#7a5230',5) # 上がりがまち
      x,y=cen(*near(X(8.5 if not side else 12.5),Y(U(k)+.5)));x=min(x,X(9)-20) if not side else max(x,X(12)+20);rc(x-14,y-13,x+14,y+13,'#b7a58b','#2a2118',1.5);ci(x,y,8,'#2b2723')
      n=nm[k];mx=X(6.1) if not side else X(14.9);my=Y(U(k)+3.1)
      B=lambda dx,dy,w_,h_,f:rc(mx+dx-w_/2,my+dy-h_/2,mx+dx+w_/2,my+dy+h_/2,f,'#2a2118',1.4)
      if n=='桶屋':ci(mx-6,my-70,15,'#b98d5c');ci(mx-6,my-70,10,'#6d4b34');ci(mx+22,my-62,11,'#b98d5c');ci(mx-8,my,13,'#b98d5c');ci(mx-8,my,8,'#6d4b34')
      if n=='戸面と母屋木':B(2,-64,30,52,'#7d8aa0');B(38,-64,30,52,'#a89a80');B(2,-84,22,9,'#efe6d0');B(38,-84,22,9,'#efe6d0')
      if n=='婆さん':B(-8,-64,20,34,'#4a2f1d');ci(mx+30,my-30,11,'#8d98a5');ci(mx+30,my-30,7,'#3a332c')
      if n=='お艶':B(4,-60,30,52,'#a86a72');B(4,-80,22,9,'#efe6d0');B(-24,-4,18,24,'#8d5b33')
      if n=='大工':[B(-4,-74+i*8,66,6,'#c99a62') for i in range(3)];B(-20,-6,30,18,'#8d5b33')
  # どぶ板
  a,b=X(10)+9,X(11)-9;rc(a,Y(U0)-14,b,Y(BOT)-6,'#8f6a40','#4a3a24',2);y=Y(U0)-3
  while y<Y(BOT)-10:ln(a,y,b,y,'#4a3a24',1.3);y+=11
  rc(a,Y(4)+30,b,Y(U0)-14,'#4c5a55','#4a4a46',2) # 井戸から流れるどぶ（ふたなし）
  for (r,q),(n,_) in OB.items():
    x,y=cen(r,q)
    if n=='井戸':ci(x,y,19,'#a9a89f',2.4);ci(x,y,12.5,'#22303a')
    if n=='稲荷':rc(x-16,y-15,x+16,y+15,'#c0483a','#2a2118',2);rc(x-9,y-15,x+9,y+2,'#7d2b22','#2a2118',1)
    if n=='天水桶':ci(x,y,15,'#9b6b3d',2);ci(x,y,11,'#7f98a3',1)
  P=[cen(*k) for k,v in OB.items() if v[0]=='物干し'];(x0,y0),(x1,y1)=sorted(P);ln(x0-12,y0,x1+12,y1,'#8a6440',4);[ci(x,y,5,'#8a6440') for x,y in P];rc(x0+4,y0-9,x0+17,y0+9,'#7d8aa0','#2a2118',1);rc(x0+21,y0-9,x0+33,y0+9,'#d9cfb8','#2a2118',1)
  col={'d':('#e07b1f',8),'s':('#3f7fb5',7),'g':('#4d9950',7)}
  for s in segs('w'):ln(*s,'#2a211a',8)
  for t,(c,w) in col.items():
    for s in segs(t):ln(*s,c,w)
  for k in(9,12):rc(X(k)-9,Y(BOT)-9,X(k)+9,Y(BOT)+9,'#5a3a22','#1c1712',2) # 木戸の柱
  for k,r in LAMP:rc(X(k)-7,Y(r)-7,X(k)+7,Y(r)+7,'#ffd34d','#2a2118',2)
  if not guide:
    ht='paint-order="stroke" stroke="#f4ecd8" stroke-width="3.5" stroke-linejoin="round"';T=lambda k,r,t,s=12:A(f'<text x="{X(k):.0f}" y="{Y(r):.0f}" font-size="{s}" font-weight="700" fill="#2a2118" text-anchor="middle" {ht}>{t}</text>')
    for r in range(ROWS):
      for q in range(COLS):
        x,y=cen(r,q);P=' '.join(f'{x+R*math.cos(math.radians(t)):.1f},{y+R*math.sin(math.radians(t)):.1f}' for t in(-90,-30,30,90,150,210));z=zone(r,q)
        if z or (r,q) in OB:A(f'<polygon points="{P}" fill="{"#a3201a" if (r,q) in OB else "none"}" fill-opacity=".28" stroke="#2a2118" stroke-opacity=".45" stroke-width=".7"/>')
    for k in range(N):T(6.6,U(k)+3.7,LH[k],13);T(14.4,U(k)+3.7,RH[k],13)
    T(5,2.9,'厠');T(16,2.9,'ごみ溜め');T(10.5,5.6,'井戸');T(13.4,3.6,'稲荷');T(8,3.4,'物干し');T(6.6,5.6,'井戸端',15);T(10.5,BOT+.4,'木戸',13);T(10.5,BOT+4.2,'表の通り',18);T(4.5,18,'裏露地',10);T(16.5,18,'裏露地',10);T(14,U(2)+.35,'抜け穴',10)
  return f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" font-family="Noto Sans CJK JP">{"".join(S)}</svg>'
LAMP=[(7.55,U(2)+3.4),(13.5,U(1)+3.4),(9.35,U(4)+.55),(11.65,U0+.55),(11.6,3.2),(8.45,BOT+2.6)]
if __name__=='__main__':
  from playwright.sync_api import sync_playwright
  g=sys.argv[1]=='guide'
  if not g:check()
  with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page(viewport={'width':W,'height':H},device_scale_factor=1664/W if g else 1.5);pg.set_content(f'<body style="margin:0">{draw(g)}');pg.screenshot(path=sys.argv[2]);b.close()
  if g:
    from PIL import Image
    im=Image.open(sys.argv[2]).convert('RGB').resize((1664,2496),Image.LANCZOS);im.save(sys.argv[2])
