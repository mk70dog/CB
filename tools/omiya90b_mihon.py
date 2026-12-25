# 近江屋の二階を昔の図（峯吉の回顧）の並びに合わせる見本。python3 tools/omiya90b_mihon.py 出力.png（盤の上＝西・下＝東の河原町通・右＝北）
import sys;OUT=sys.argv[1];sys.argv=['x','/tmp/_o.png','plan']
import omiya90_plan as P,omiya_plan as o,omiya90_out as out,math,cv2,base64
from omiya90_plan import X,Y,a,b,c,d,e,cen,R
from omiya_plan import S,A,rect,line,text,boards,stairs
from PIL import Image,ImageDraw,ImageFont
K=24 # 北の半間（階段・押入・仏壇・床）の始まり
W=[('w',b,15,d,15,[('s',b+1,K-1)]),('w',b,15,b,33,[]),('w',d,15,d,33,[]),('w',b,33,d,33,[('g',b+1,d-1)]),('g',b,13,d,13,[]),('g',b,13,b,15,[]),
 ('w',b,20,d,20,[('s',b+1,K-1)]),('w',b,24,d,24,[('s',b+1,K-1)]),('w',b,28,d,28,[('s',b+1,K-1)]),
 ('w',K,20,K,24,[('s',20.2,23.8)]),('w',K,25,K,28,[]),('w',K,15.3,d,15.3,[]),('w',K,17.6,d,17.6,[])]
AK=(b,24,b+2,25.2) # 明り取り（手すり）
M6h=[(0,0,2,1),(2,0,2,1),(0,1,1,2),(1,1,2,1),(1,2,2,1),(3,1,1,2)]
def seg(L):return [(k,X(x0),Y(y0),X(x1),Y(y1),[(t,Y(s) if x0==x1 else X(s),Y(z) if x0==x1 else X(z)) for t,s,z in op]) for k,x0,y0,x1,y1,op in L]
def hexs(f,ok):
  for r in range(10,36):
    for q in range(23):
      x,y=cen(r,q)
      if not ok(x,y):continue
      A('<polygon points="'+" ".join(f"{x+R*math.cos(math.radians(t)):.2f},{y+R*math.sin(math.radians(t)):.2f}" for t in(-90,-30,30,90,150,210))+'" fill="none" stroke="#2b2118" stroke-opacity=".5" stroke-width=".9"/>')
T=lambda m,r,t,s=11:text(X(m),Y(r)+4,t,s,'#2a2118','paint-order="stroke" stroke="#f4ecd8" stroke-width="3" stroke-linejoin="round"')
def bg(f):
  g,_=out.make(f,None);bh=out.Y(out.R1)-out.TOP;A(f'<image x="0" y="{out.TOP}" width="{out.BW}" height="{bh}" preserveAspectRatio="none" href="data:image/jpeg;base64,{base64.b64encode(cv2.imencode(".jpeg",g)[1]).decode()}"/>')
def f2():
  S.clear();bg(1);xb,xk,xd=X(b),X(K),X(d)
  for r in range(15*2,35*2): # 平屋の屋根（瓦の線だけの仮の絵）
    rect(X(a),Y(r/2),X(e),Y(r/2+.5),'#2f3a5c','#1c233a',.7)
  [rect(X(d),Y(r/2),X(e),Y(r/2+.5),'#2f3a5c','#1c233a',.7) for r in range(24,30)] # 北の土間の屋根（一階の土間と同じ幅。物干しとつながる）
  rect(xb,Y(13),xd,Y(35),'#0006');boards(xb,Y(13),xd,Y(15),True,'#a98c63',12);boards(xb,Y(15),xd,Y(33),k='#8a6d50')
  o.mats(xb,Y(15),xk,Y(20),4,4,o.M8);o.mats(xb,Y(20),xk,Y(24),4,3,M6h);o.mats(xb,Y(24),xk,Y(28),4,3,M6h);o.mats(xb,Y(28),xk,Y(33),4,4,o.M8)
  boards(xk,Y(24),xd,Y(25));rect(xk,Y(15.3),xd,Y(17.6),'#d8c48c','#4b3a28',1)
  rect(xk,Y(20),xd,Y(22.3),'#6f543c','#2f2115',1);rect(xk,Y(22.3),xd,Y(24),'#c79a3a','#4b3a28',1)
  stairs(xk,Y(25),xd,Y(28),True,8,True)
  x0,y0,x1,y1=AK;rect(X(x0),Y(y0),X(x1),Y(y1),'#1d1a17','#8a6440',4);line(X(x0),Y(y0),X(x1),Y(y1),'#55483a',1);line(X(x1),Y(y0),X(x0),Y(y1),'#55483a',1)
  o.L2=seg(W);o.walls(1);line(xb,Y(24),xk,Y(24),'#b3261e',1.6,'stroke-dasharray="5 3"')
  def ok(x,y):return xb<x<xk and Y(13)<y<Y(33) and not(X(x0)<x<X(x1) and Y(y0)<y<Y(y1)) or xk<x<xd and (Y(13)<y<Y(15) or Y(17.6)<y<Y(20) or Y(24)<y<Y(33))
  hexs(1,ok)
  for m,r,t in((20.5,14,'物干し'),(19.5,15.4,'奥の八畳'),(25,16.4,'床の間'),(19.5,20.7,'六畳'),(25,21.1,'押入'),(25,23.1,'仏壇'),(20.3,24.7,'六畳'),(25,26.4,'階段'),(16,24.6,'明り取り'),(25,24.4,'板の間'),(19.5,28.4,'表の八畳'),(21,34,'庇'),(31,26,'平屋の屋根'),(12.5,26,'屋根')):T(m,r,t,9 if r in(24.6,24.4) else 11)
  text(X(27.2),Y(24)+4,'段差',9.5,'#b3261e','paint-order="stroke" stroke="#fff" stroke-width="3" class="n"')
  return ''.join(S)
def tab(r,m,kind='机',n=2): # 大きな机など。段 r の、中心 m から東西に n マス（入れない・向こうは見える）
  y=cen(r,0)[1];x0,x1=X(m)-15,X(m+2*(n-1))+15
  for i in range(n): # 入れないマス
    x=X(m+2*i);A('<polygon points="'+" ".join(f"{x+R*math.cos(math.radians(t)):.2f},{y+R*math.sin(math.radians(t)):.2f}" for t in(-90,-30,30,90,150,210))+'" fill="#000" fill-opacity=".13" stroke="#b3261e" stroke-width="1.3" stroke-dasharray="4 2"/>')
  if kind=='樽':
    for i in range(n):
      x=X(m+2*i)
      for dx,dy in((-7,-6),(8,-6),(0,8)):A(f'<circle cx="{x+dx}" cy="{y+dy}" r="8.2" fill="#a06a3a" stroke="#2f1c0e" stroke-width="1.3"/><circle cx="{x+dx}" cy="{y+dy}" r="5.6" fill="#7c4e28" stroke="#3f2814" stroke-width=".7"/>')
    return
  rect(x0+2,y-9,x1+3,y+13,'#0005');rect(x0,y-12,x1,y+10,'#7a4a28','#2a170b',1.6,'rx="2"')
  for k in(-7,-2,3,7):line(x0+3,y+k-1,x1-3,y+k-1,'#5d3519',.6)
  if kind=='机':rect(x0+8,y-7,x0+22,y+3,'#efe6cf','#6b5a40',.6);rect(x1-20,y-6,x1-9,y+4,'#2b2b2e','#111',.6);line(x1-25,y-7,x1-24,y+5,'#1c1410',1.6)
  if kind=='膳':
    for t in(.2,.5,.8):A(f'<circle cx="{x0+(x1-x0)*t}" cy="{y-1}" r="4.6" fill="#ece4d2" stroke="#6b5a40" stroke-width=".7"/>')
  if kind=='帳':rect(x0+8,y-7,x0+24,y+4,'#dcd0b0','#6b5a40',.6);rect(x1-26,y-6,x1-8,y+3,'#c99a55','#3f2814',.7)
def vt(cells,m,r0,r1,hw,kind='机'): # 縦の机。cells＝入れないマス（段, 半マスの中心）、m＝机の中心、r0〜r1＝段、hw＝幅の半分
  for r,k in cells:
    x,y=X(k),cen(r,0)[1];A('<polygon points="'+" ".join(f"{x+R*math.cos(math.radians(t)):.2f},{y+R*math.sin(math.radians(t)):.2f}" for t in(-90,-30,30,90,150,210))+'" fill="#000" fill-opacity=".13" stroke="#b3261e" stroke-width="1.3" stroke-dasharray="4 2"/>')
  if not hw:return
  x=X(m);y0,y1=Y(r0),Y(r1);rect(x-hw+2,y0+3,x+hw+3,y1+3,'#0005');rect(x-hw,y0,x+hw,y1,'#7a4a28','#2a170b',1.6,'rx="2"')
  k=-hw+5
  while k<hw-3:line(x+k,y0+3,x+k,y1-3,'#5d3519',.6);k+=5.5
  if kind=='机':rect(x-7,y0+8,x+4,y0+23,'#efe6cf','#6b5a40',.6);rect(x-6,y1-22,x+5,y1-11,'#2b2b2e','#111',.6);line(x-7,y1-27,x+6,y1-26,'#1c1410',1.6)
  else:
    for t in(.2,.5,.8):
      for u in((-hw*.5,hw*.5) if hw>20 else (0,)):A(f'<circle cx="{x+u}" cy="{y0+(y1-y0)*t}" r="4.6" fill="#ece4d2" stroke="#6b5a40" stroke-width=".7"/>')
def ar(P_,k='#e23a2e'):
  A(f'<polyline points="{" ".join(f"{X(m):.1f},{Y(r):.1f}" for m,r in P_)}" fill="none" stroke="#fff" stroke-width="6.5" stroke-linejoin="round" stroke-opacity=".75"/><polyline points="{" ".join(f"{X(m):.1f},{Y(r):.1f}" for m,r in P_)}" fill="none" stroke="{k}" stroke-width="3.4" stroke-linejoin="round" marker-end="url(#ah)"/>')
MK='<defs><marker id="ah" markerWidth="5" markerHeight="5" refX="3" refY="2.5" orient="auto"><path d="M0,0L5,2.5L0,5z" fill="#e23a2e"/></marker></defs>'
def ex(r,q):
  x,y=cen(r,q);A('<polygon points="'+" ".join(f"{x+R*math.cos(math.radians(t)):.2f},{y+R*math.sin(math.radians(t)):.2f}" for t in(-90,-30,30,90,150,210))+'" fill="#1a1408" fill-opacity=".85" stroke="#ffc93c" stroke-width="2"/>');text(x,y+4,'脱出',11,'#ffc93c')
def tl(x,y,r,k='#a06a3a'): # 樽ひとつ（真上）
  A(f'<circle cx="{x+2.5}" cy="{y+3}" r="{r}" fill="#0006"/><circle cx="{x}" cy="{y}" r="{r}" fill="{k}" stroke="#2f1c0e" stroke-width="1.4"/><circle cx="{x}" cy="{y}" r="{r*.72}" fill="#8a5a30" stroke="#3f2814" stroke-width=".8"/>');[line(x-r*.6,y+q,x+r*.6,y+q,'#5d3a1c',.6) for q in(-r*.3,0,r*.3)]
def hx(r,m,st='#ffd257',fl='#ffd257',o_=.16):
  x,y=X(m),cen(r,0)[1];A('<polygon points="'+" ".join(f"{x+R*math.cos(math.radians(t)):.2f},{y+R*math.sin(math.radians(t)):.2f}" for t in(-90,-30,30,90,150,210))+f'" fill="{fl}" fill-opacity="{o_}" stroke="{st}" stroke-width="2"/>')
def ladder(): # 積んだ醤油樽：高い所（11段）と低い所（10段）
  x,y=X(27.5),cen(11,0)[1]
  for dx,dy in((-9,-8),(9,-8),(-9,9),(9,9)):tl(x+dx,y+dy,9)
  tl(x,y,10.5,'#c08a50')
  x,y=X(26.5),cen(10,0)[1]
  for dx,dy in((-8,4),(8,4),(0,-9)):tl(x+dx,y+dy,8.6)
  hx(11,27.5);hx(10,26.5)
TT=lambda m,r,t,s=11:text(X(m),Y(r)+4,t,s,'#7a120c','paint-order="stroke" stroke="#fff" stroke-width="3.4" stroke-linejoin="round"')
def g2():
  f2();A(MK)
  for r in(12,13,14): # 平屋の屋根の上の道
    for q in range(12,17):
      x,y=cen(r,q)
      if X(26)<=x<X(34):A('<polygon points="'+" ".join(f"{x+R*math.cos(math.radians(t)):.2f},{y+R*math.sin(math.radians(t)):.2f}" for t in(-90,-30,30,90,150,210))+'" fill="#ffd257" fill-opacity=".16" stroke="#ffd257" stroke-width="1.2"/>')
  ladder()
  for r,m,k in((22,18.5,'机'),(26,18.5,'机')):tab(r,m,k)
  vt([],19.5,16.05,18.95,28,'膳');vt([(17,19.5)],19.5,17,17,0,'');vt([(29,19.5),(30,20.5),(31,19.5)],20,29.05,31.95,13,'膳')
  ex(13,17);ex(14,17);ar([(23,14.6),(26.5,14.1),(33.2,14)]);ar([(24.5,14),(27.5,12.9),(27.6,11.6),(26.4,10.4),(26.2,8.6)])
  TT(30,15.7,'屋根づたいに井筒屋へ',10.5);TT(31,12.1,'北の土間の屋根',10);TT(22,10.8,'樽をつたって裏庭へ',10.5);TT(30.3,11.5,'積んだ醤油樽',10)
  for r,t in((19.35,'大きな座卓（入れないのは中央の1マス）'),(23.4,'文机'),(27.4,'文机'),(32.35,'座卓　3マス')):TT(19.5,r-.05,t,8.5)
  return ''.join(S)
def g1():
  P.ST=[('階段',K,25,d,28,'v')];P.NM[0]=[x for x in P.NM[0] if '階段' not in x[0] and x[0] not in('奥の間　八畳','中の間　八畳','店の間','東の板の間','店先の土間')]+[('階段',25,26.5),('奥の間',19,15.7),('中の間',19,20.7),('店の間',20,29.7),('東の板の間',30,24),('店先の土間',21.8,34.4)]
  P.dim=lambda *z:0;P.build(0);A(MK);ladder()
  for r,m,k,n in((17,19.5,'膳',3),(22,20.5,'机',2),(31,23.5,'帳',2),(20,30.5,'机',2),(27,29.5,'樽',2),(33,17.5,'樽',2)):tab(r,m,k,n)
  for r,m,t in((18.4,21.5,'大きな座卓　3マス'),(23.4,21.5,'大きな文机'),(32.4,24.5,'帳場机'),(21.4,31.5,'作業台'),(28.4,30.5,'醤油樽'),(34.4,17.6,'醤油樽')):TT(m,r-.05,t,8.5)
  ar([(26.2,9.6),(26.4,5.9)]);ar([(25.6,10.2),(20,12.4),(12.8,14),(11.7,18),(12.4,30),(12.4,36.2)])
  TT(30.6,11.5,'積んだ醤油樽',10);TT(29.5,7.4,'裏木戸から',10.5);TT(14.2,36.8,'表から',10.5)
  return ''.join(S)
y0,y1=Y(4),Y(38.5);xs,xe=X(8.5),X(37);w=800;H=w*(y1-y0)/(xe-xs);im=[]
for n,f in(('n2',g2),('n1',g1)):o.shot(o.html(f(),xs,y0,xe,y1,w),w,H,f'/tmp/_{n}.png');im.append(Image.open(f'/tmp/_{n}.png').convert('RGB'))
o_=Image.new('RGB',(im[0].width*2+30,im[0].height+80),'#efe6d0');D=ImageDraw.Draw(o_);F=ImageFont.truetype('/home/claude/cb/fonts/YujiSyuku-Regular.ttf',52)
for k,(i,t) in enumerate(zip(im,('二階（机と、物干しからの逃げ道）','一階（机と、裏庭からの逃げ道）'))):o_.paste(i,(k*(i.width+30),80));D.text((k*(i.width+30)+20,12),t,font=F,fill='#2a2118')
o_.resize((o_.width*6//10,o_.height*6//10),Image.LANCZOS).save(OUT)
