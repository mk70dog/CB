# 近江屋の図面（新しい盤のもと）。壁はマス目の境（x=13.5+18m、y=Y(r)）にまっすぐ乗せる。1マス80cm＝36、半畳95.5cm≒43。
# python3 tools/omiya_plan.py plan 出力.png … マス目・名前つきの図面（一階・二階）／ guide 階(0,1) x0 y0 x1 y1 出力.png … Gemini の下絵
import math,random,sys,base64
from pathlib import Path
from playwright.sync_api import sync_playwright
RT=Path(__file__).resolve().parent.parent
W=36;R=W/math.sqrt(3);Y=lambda r:28.5+R*1.5*(r-.5);cen=lambda r,c:(22.5+36*c+(18 if r%2 else 0),28.5+R*1.5*r)
a,b,c,d,e=265.5,355.5,391.5,571.5,679.5 # 通り庭｜納戸・床の間｜座敷｜板の間
BW,BH=917,1598
L1=[ # 種類, x0,y0,x1,y1
 ('w',247.5,Y(5),e,Y(5),[('d',508.5,580.5)]),('w',247.5,Y(5),247.5,Y(13),[]),('w',a,Y(13),a,Y(38),[]),('w',e,Y(5),e,Y(38),[]),
 ('w',337.5,Y(5),337.5,Y(12),[]),('w',481.5,Y(5),481.5,Y(12),[]),('w',337.5,Y(12),481.5,Y(12),[('d',382.5,436.5)]),
 ('w',d,Y(11),e,Y(11),[]),('w',d,Y(11),d,Y(16),[('d',Y(12),Y(14))]),
 ('w',a,Y(16),e,Y(16),[('d',292.5,328.5),('s',400.5,562.5),('o',598.5,634.5)]),
 ('w',b,Y(16),b,Y(38),[('d',Y(29),Y(31)),('s',Y(33),Y(36))]),
 ('w',c,Y(16),c,Y(22),[]),('w',b,Y(22),d,Y(22),[('s',436.5,526.5)]),
 ('w',d,Y(16),d,Y(32),[('s',Y(17),Y(20)),('s',Y(24),Y(27))]),
 ('w',b,Y(28),d,Y(28),[('s',400.5,454.5)]),('w',b,Y(32),e,Y(32),[('s',436.5,508.5),('s',580.5,634.5)]),
 ('w',517.5,Y(36),517.5,Y(38),[]),('g',517.5,Y(36),607.5,Y(36),[]),
 ('w',a,Y(38),e,Y(38),[('d',292.5,328.5),('d',418.5,508.5),('g',526.5,670.5)])]
L2=[('w',a,Y(16),e,Y(16),[('g',400.5,562.5),('d',598.5,634.5)]),('w',a,Y(16),a,Y(38),[]),('w',e,Y(10),e,Y(38),[('g',Y(10),Y(16))]),
 ('g',d,Y(10),e,Y(10),[]),('g',d,Y(10),d,Y(16),[]),('w',b,Y(16),b,Y(38),[]),('w',c,Y(18),c,Y(22),[('s',Y(18)+3,Y(22)-3)]),('w',b,Y(18),c,Y(18),[]),
 ('w',b,Y(22),d,Y(22),[('s',436.5,508.5)]),('w',d,Y(16),d,Y(28),[('s',Y(17),Y(19)),('s',Y(23),Y(26))]),
 ('w',b,Y(28),d,Y(28),[('s',364.5,418.5)]),('w',b,Y(32),e,Y(32),[('s',436.5,508.5),('s',580.5,652.5)]),
 ('w',b,Y(37),e,Y(37),[('s',436.5,508.5),('s',580.5,652.5)]),('w',a,Y(38),e,Y(38),[('g',364.5,670.5)])]
def segs(LN):
  o=[]
  for k,x0,y0,x1,y1,op in LN:
    v=x0==x1;p=y0 if v else x0;end=y1 if v else x1;mk=lambda t,s,z:o.append((t,x0,s,x0,z) if v else (t,s,y0,z,y0))
    for t,s,z in sorted(op,key=lambda q:q[1]):
      if s>p:mk(k,p,s)
      mk(t,s,z);p=z
    if end>p:mk(k,p,end)
  return o
# 通れない所（床の種類を問わない）
def blocked(f,r,q):
  x,y=cen(r,q);I=lambda x0,r0,x1,r1:x0<x<x1 and Y(r0)<y<Y(r1)
  if not I(a,5,e,38):return True
  if f==0:return I(337.5,5,481.5,12) or I(b,16,c,28) or (r,q) in((24,7),(28,7)) or I(643.5,32,e,36)
  return not(I(d,10,e,16) or I(c,16,d,22) or I(b,22,d,28) or I(d,16,e,32) or I(b,28,d,32) or I(c,32,e,37))
S=[];A=S.append
def rect(x0,y0,x1,y1,f,st='none',sw=.6,ex=''):A(f'<rect x="{x0:.2f}" y="{y0:.2f}" width="{x1-x0:.2f}" height="{y1-y0:.2f}" fill="{f}" stroke="{st}" stroke-width="{sw}" {ex}/>')
def line(x0,y0,x1,y1,k,w,ex=''):A(f'<line x1="{x0:.2f}" y1="{y0:.2f}" x2="{x1:.2f}" y2="{y1:.2f}" stroke="{k}" stroke-width="{w}" {ex}/>')
def text(x,y,t,s,k='#2a2118',ex=''):A(f'<text x="{x:.2f}" y="{y:.2f}" font-size="{s}" fill="{k}" text-anchor="middle" {ex}>{t}</text>')
def boards(x0,y0,x1,y1,v=False,k='#b98f5e',g=9):
  rect(x0,y0,x1,y1,k);p=(x0 if v else y0)+g
  while p<(x1 if v else y1)-2:
    (line(p,y0,p,y1,'#86602f',.5) if v else line(x0,p,x1,p,'#86602f',.5));p+=g
def mats(x0,y0,x1,y1,n,m,M):
  u,v=(x1-x0)/n,(y1-y0)/m
  for i,j,w,h in M:
    p,q=x0+i*u,y0+j*v;rect(p,q,p+w*u,q+h*v,'#d3d5a6' if w>=h else '#c8cb98','#59603c',.6)
    if w>=h:line(p,q+1.2,p+w*u,q+1.2,'#4d5a3a',2);line(p,q+h*v-1.2,p+w*u,q+h*v-1.2,'#4d5a3a',2)
    else:line(p+1.2,q,p+1.2,q+h*v,'#4d5a3a',2);line(p+w*u-1.2,q,p+w*u-1.2,q+h*v,'#4d5a3a',2)
M8=[(0,0,2,1),(2,0,2,1),(0,1,1,2),(1,1,2,1),(1,2,2,1),(3,1,1,2),(0,3,2,1),(2,3,2,1)];M10=[(0,0,1,2),(0,2,1,2)]+[(i+1,j,w,h) for i,j,w,h in M8]
def blob(x,y,r,rnd,k='#7f9a63',dk='#3f5636'):
  A('<path d="M'+'L'.join(f'{x+r*(1+.12*math.sin(3*t+rnd.random()))*math.cos(t*math.pi/12):.1f} {y+r*(1+.12*math.sin(2*t+rnd.random()))*math.sin(t*math.pi/12):.1f}' for t in range(24))+f'Z" fill="{k}" stroke="{dk}" stroke-width="1" stroke-linejoin="round"/>')
def stone(x,y,p=9,q=6.5):A(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{p}" ry="{q}" fill="#bcb9ae" stroke="#5c5a52" stroke-width=".9"/>')
def doma(x0,y0,x1,y1,rnd):
  rect(x0,y0,x1,y1,'#cdbb9a')
  for _ in range(int((x1-x0)*(y1-y0)/160)):A(f'<circle cx="{rnd.uniform(x0+2,x1-2):.1f}" cy="{rnd.uniform(y0+2,y1-2):.1f}" r=".5" fill="#a08c68"/>')
def stairs(x0,y0,x1,y1,v,n,hole=False):
  rect(x0,y0,x1,y1,'#8a5f3a' if not hole else '#4a3a2c','#3f2814',1.6)
  for i in range(1,n):
    t=i/n;line(x0,y0+(y1-y0)*t,x1,y0+(y1-y0)*t,'#3f2814',1.2) if v else line(x0+(x1-x0)*t,y0,x0+(x1-x0)*t,y1,'#3f2814',1.2)
def yard(rnd):
  rect(a,Y(5),e,Y(16),'#c3cda2')
  for _ in range(420):x,y=rnd.uniform(a+4,e-4),rnd.uniform(Y(5)+4,Y(16)-4);line(x,y,x+rnd.uniform(-1.4,1.4),y-rnd.uniform(1.5,3.6),rnd.choice(['#8fa070','#a5b184','#7d8f63']),.4)
  for x,y in((544,186),(541,212),(534,238),(528,264),(520,292),(508,320),(496,347),(486,374),(480,402),(480,430),(480,458),(482,486)):stone(x,y)
  for r,q,z in((6,18,13),(8,18,12),(6,7,13),(9,7,12),(13,7,11)):x,y=cen(r,q);blob(x+(3 if q<9 else -5),y,z,rnd)
  rect(337.5,Y(5),481.5,Y(12),'#6f7d95','#2f3a4a',1.5);line(409.5,Y(5),409.5,Y(12)-26,'#2f3a4a',2.4) # 土蔵の屋根
  for i in range(1,17):line(337.5,Y(5)+i*11.5,481.5,Y(5)+i*11.5,'#4f5b70',.5)
  rect(343,Y(12)-26,476,Y(12),'#efece2','#2f3a4a',1);rect(384,Y(12)-20,435,Y(12),'#5d4630','#2a1c10',1)
def toko(x0,y0,x1,y1): # 床の間（掛け軸・花入れ）と床脇（違い棚）。畳の間から見て西の壁
  m=(y0+y1)/2;rect(x0,y0,x1,m,'#c9b27a','#3f2814',1);rect(x0,m,x1,y1,'#9a6f45','#3f2814',1)
  rect(x0+3,(y0+m)/2-17,x0+9,(y0+m)/2+17,'#f3ecd8','#6b4a2a',1);A(f'<circle cx="{x0+22}" cy="{m-17}" r="5" fill="#5f7f74" stroke="#22332e" stroke-width="1"/>')
  rect(x0+3,m+10,x0+17,m+48,'#b98f5e','#3f2814',1);rect(x0+3,m+40,x0+17,y1-12,'#a67c4e','#3f2814',1)
  rect(x1-3.5,y0,x1,y1,'#4a2f1a');rect(x1-9,m-4.5,x1,m+4.5,'#4a2f1a') # 床框と床柱
def toko2(x0,y0,x1,y1): # 二階の床の間（部屋へ開いた形。掛け軸・花入れだけ）
  m=(y0+y1)/2;h=min(17,(y1-y0)/2-10);rect(x0,y0,x1,y1,'#c9b27a','#3f2814',1);rect(x0+3,m-h,x0+9,m+h,'#f3ecd8','#6b4a2a',1)
  A(f'<circle cx="{x0+22}" cy="{m+h-3}" r="5" fill="#5f7f74" stroke="#22332e" stroke-width="1"/>');rect(x1-3.5,y0,x1,y1,'#4a2f1a')
def floor(f,grid):
  rnd=random.Random(5);yard(rnd)
  if f==0:
    doma(d,Y(11),e,Y(16),rnd);doma(a,Y(16),b,Y(38),rnd);boards(b,Y(16),c,Y(22),k='#8a6d50');mats(c,Y(16),d,Y(22),4,4,M8);toko(b,Y(22),c,Y(28));mats(c,Y(22),d,Y(28),4,4,M8)
    boards(d,Y(16),e,Y(32),True);boards(b,Y(28),d,Y(32));boards(b,Y(32),e,Y(36));boards(b,Y(36),c,Y(38));doma(c,Y(36),e,Y(38),rnd)
    stairs(625.5,Y(19),e,Y(25),True,11);stairs(445.5,Y(28),d,Y(30),False,9)
    x,y=cen(24,7);rect(269,y-40,297,y+18,'#b7a58b','#4b3a28',1,'rx="3"');[A(f'<circle cx="283" cy="{y+q}" r="9.5" fill="#3a332c" stroke="#1d1814" stroke-width="1"/>') for q in(-25,3)] # かまど
    x,y=cen(28,7);rect(267.5,y-16,299,y+16,'#b9b8b0','#4a4a46',1.2);A(f'<circle cx="283" cy="{y}" r="10.5" fill="#34454f" stroke="#4a4a46" stroke-width="1.2"/>') # 井戸
    for i in range(9):stone(316+(6 if i%2 else -6),Y(31)+12+i*24)
    rect(652,Y(32)+3,e-2,Y(36)-3,'#7d5836','#3f2814',1.2);[line(652,Y(32)+3+i*20,e-2,Y(32)+3+i*20,'#3f2814',.8) for i in range(1,6)] # 箪笥
    x,y=cen(33,15);rect(x-24,y+12,x+14,y+30,'#8a5c33','#3f2814',1) # 帳場の机
  else:
    boards(d,Y(10),e,Y(16),True,'#a98c63',12);rect(a,Y(16),b,Y(38),'#5a4d3e')
    for i in range(12):rect(a,Y(17)+i*58-3.5,b,Y(17)+i*58+3.5,'#8a6440','#3a2614',.8)
    toko2(b,Y(16),c,Y(18));boards(b,Y(18),c,Y(22),k='#8a6d50');mats(c,Y(16),d,Y(22),4,4,M8);mats(b,Y(22),d,Y(28),5,4,M10)
    boards(d,Y(16),e,Y(32),True);boards(b,Y(28),d,Y(32));stairs(625.5,Y(19),e,Y(25),True,11,1);stairs(445.5,Y(28),d,Y(30),False,9,1)
    toko2(b,Y(32),c,Y(37));y1=Y(37)-26;mats(c,Y(32),e,y1,7,3,[(1,0,2,1),(3,0,2,1),(5,0,2,1),(0,0,1,2),(1,1,2,1),(3,1,2,1),(5,1,2,1),(0,2,2,1),(2,2,2,1),(4,2,2,1),(6,2,1,1)]);boards(c,y1,e,Y(37),k='#a8814f');boards(b,Y(37),e,Y(38),k='#7a6048')
K={'w':('#2c221a',5),'s':('#3f78a8',4),'d':('#c8661e',5),'g':('#6b7f3a',4),'o':None}
def walls(f):
  for w in('w','g','s','d'):
    for k,x0,y0,x1,y1 in segs(L1 if f==0 else L2):
      if k==w:line(x0,y0,x1,y1,*K[k],ex='stroke-linecap="square"' if k=='w' else '')
def outside(f):
  rect(0,0,BW,Y(5),'#b9c39a');rect(0,Y(5),a,Y(12),'#b9c39a');rect(e,Y(5),BW,Y(11),'#b9c39a');rect(0,Y(12),a,Y(38),'#7f8ba1');rect(e,Y(11),BW,Y(38),'#7f8ba1')
  for x0,x1 in((0,a),(e,BW)):
    for i in range(int((Y(38)-Y(12))/13)):line(x0,Y(12)+i*13,x1,Y(12)+i*13,'#64708a',.5)
  rect(0,Y(38),BW,Y(48),'#cfc4a8');rect(0,Y(48),BW,BH,'#7f8ba1')
def grid(f):
  P=lambda r,q:[(cen(r,q)[0]+R*math.cos(math.radians(t)),cen(r,q)[1]+R*math.sin(math.radians(t))) for t in(-90,-30,30,90,150,210)]
  for r in range(4,41):
    for q in range(6,20):
      x,y=cen(r,q)
      bl=blocked(f,r,q) if Y(5)<y<Y(38) and a<x<e else None
      A(f'<polygon points="{" ".join(f"{p:.2f},{t:.2f}" for p,t in P(r,q))}" fill="{"url(#ht)" if bl else "none"}" stroke="#3b3226" stroke-opacity=".45" stroke-width=".6"/>')
      if a<x<e:text(x,y-11.5,(chr(65+r) if r<26 else 'A'+chr(65+r-26))+str(q+1),5,'#3b3226','fill-opacity=".75" class="n"')
NAME=[[('裏庭',320,Y(14)+10,None),('土蔵',409.5,Y(8),None),('土間',625,Y(13)+20,None),('通り庭',312,Y(20),None),('納戸',373.5,Y(19)+6,None),('奥の間',481.5,Y(19)+4,'八畳'),('中の間',481.5,Y(25)+4,'八畳'),('床の間',373.5,Y(23)+26,None),('床脇',373.5,Y(27)+4,None),('板の間',598,Y(28)+10,None),('奥の階段',652,Y(22)+4,None),('中廊下',410,Y(30)+8,None),('表の階段',508,Y(29)+5,None),('店の間',500,Y(34)+4,None),('店先の土間',462,Y(37)+6,None),('箪笥',666,Y(34),None),('かまど',312,Y(24)-10,None),('井戸',314,Y(28)+20,None),('裏木戸',544,Y(5)-7,None)],
 [('物干し',625,Y(13)+6,None),('吹き抜け',311,Y(22),None),('床の間',373.5,Y(17)+6,None),('押入',373.5,Y(20)+6,None),('奥の八畳',481.5,Y(19)+4,'八畳'),('次の間',470,Y(25)+4,'十畳の広さ'),('縁',598,Y(28)+10,None),('奥の階段',652,Y(22)+4,None),('廊下',400,Y(30)+8,None),('表の階段',508,Y(29)+5,None),('床の間',373.5,Y(34)+16,None),('表の八畳',535,Y(34)+6,'十畳半の広さ'),('厨子二階',517,Y(38)-10,None)]]
def names(f):
  ex='paint-order="stroke" stroke="#f4ecd8" stroke-width="3" stroke-linejoin="round"'
  for t,x,y,s in NAME[f]:
    z=10 if t in('納戸','床の間','押入','箪笥','かまど','井戸','裏木戸','奥の階段','表の階段','厨子二階') else 13.5;text(x,y,t,z,'#2a2118',ex)
    if s:text(x,y+11,s,8.5,'#2a2118',ex)
def html(b,x0,y0,x1,y1,w):
  f=base64.b64encode((RT/'fonts/YujiSyuku-Regular.ttf').read_bytes()).decode()
  return f'''<meta charset=utf-8><style>@font-face{{font-family:Yj;src:url(data:font/ttf;base64,{f})}}body{{margin:0;background:#efe6d0}}svg{{display:block}}text{{font-family:Yj}}.n{{font-family:sans-serif}}</style><svg width="{w}" height="{w*(y1-y0)/(x1-x0):.1f}" viewBox="{x0} {y0} {x1-x0} {y1-y0}"><defs><pattern id="ht" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#2c221a" stroke-width=".8" stroke-opacity=".55"/></pattern></defs>{b}</svg>'''
def shot(h,w,hh,out):
  with sync_playwright() as p:
    br=p.chromium.launch();pg=br.new_page(viewport={'width':w,'height':round(hh)},device_scale_factor=2);pg.set_content(h);pg.wait_for_timeout(500);pg.screenshot(path=out);br.close()
def build(f,g):S.clear();outside(f);floor(f,g);walls(f);g and (grid(f),names(f));return ''.join(S)
# 誓願寺の境内（盤の上 0〜16行）。お堂＝左上、墓地＝右、脱出＝A15・A16 と、お堂の石段 D7・D8（ダルマさん 12-23：お堂に逃げ込む）。裏木戸とのあいだは空ける
GRAVE=[(5,20),(5,21),(5,22),(5,23),(7,20),(7,21),(7,22)];TREE=[(1,18),(1,21),(3,1),(3,22)]
def tblocked(r,q):
  x,y=cen(r,q);I=lambda x0,r0,x1,r1:x0<x<x1 and Y(r0)<y<Y(r1)
  if a>x>247.5 and Y(5)<y<Y(13):return False # 裏庭の南の塀は x=247.5（絵に合わせた）
  if I(a,5,e,16):return blocked(0,r,q)
  if I(121.5,-1,409.5,3) or (r,q) in GRAVE:return True
  if any(math.hypot(x-cen(*t)[0],y-cen(*t)[1])<40 for t in TREE) or x<100 and r<5 or x>870 and r<4:return True
  return not(r<5 or I(121.5,5,a,13) or I(0,11,121.5,13) or I(e,5,BW,8))
def roof(x0,y0,x1,y1,ridge):
  rect(x0,y0,x1,y1,'#6f7d95','#2f3a4a',1.6)
  if ridge=='h':
    m=(y0+y1)/2
    for i in range(1,int((x1-x0)/12)):line(x0+i*12,y0,x0+i*12,y1,'#4f5b70',.5)
    rect(x0,m-4,x1,m+4,'#56637a','#2f3a4a',1)
  else:
    m=(x0+x1)/2
    for i in range(1,int((y1-y0)/12)):line(x0,y0+i*12,x1,y0+i*12,'#4f5b70',.5)
    rect(m-4,y0,m+4,y1,'#56637a','#2f3a4a',1)
def temple():
  rnd=random.Random(9);rect(0,0,BW,Y(17),'#c3cda2');rect(121.5,Y(3)-14,BW,Y(5),'#d9d4c4');rect(409.5,0,625,Y(3),'#d9d4c4')
  rect(121.5,Y(5),a,Y(13),'#cdbb9a');rect(0,Y(11),a,Y(13),'#cdbb9a');rect(e,Y(5),BW,Y(8),'#cdc6ae')
  for _ in range(700):
    x,y=rnd.uniform(125,BW-4),rnd.uniform(4,Y(5)-3)
    if y>Y(3)-12 or 412<x<622:A(f'<circle cx="{x:.1f}" cy="{y:.1f}" r=".8" fill="#a9a390"/>')
  for i in range(7):rect(526,i*24,563,i*24+23,'#b3b1a8','#6a685f',.9) # 参道の石畳（脱出口〜裏木戸）
  for i in range(7):rect(265.5+36*i+2,Y(4)-16,265.5+36*i+34,Y(4)+14,'#b3b1a8','#6a685f',.9)
  roof(121.5,-40,409.5,Y(3)-16,'x');rect(121.5,-40,409.5,Y(3)-16,'#6f7d95','#2f3a4a',1.8)
  for i in range(1,24):line(121.5+i*12,0,121.5+i*12,Y(3)-16,'#4f5b70',.6)
  rect(229.5,Y(3)-40,301.5,Y(3)-4,'#8593ab','#2f3a4a',1.6);[rect(235,Y(3)-4+i*6,296,Y(3)+2+i*6,'#bdbbb2','#55534b',.9) for i in range(3)] # 向拝と石段
  for x,y in((490,cen(2,12)[1]),(598,cen(2,15)[1])):rect(x-9,y-9,x+9,y+9,'#a9a79d','#44423b',1.3);rect(x-4,y-4,x+4,y+4,'#ffd36b','#44423b',.8) # 石灯籠
  for t in TREE:x,y=cen(*t);blob(x,y,34,rnd,'#6f8f58');blob(x+6,y-6,18,rnd,'#83a268')
  for t in GRAVE:x,y=cen(*t);rect(x-13,y-12,x+13,y+13,'#aaa89e','#4b4942',1.2);rect(x-7,y-10,x+7,y+4,'#8d8b82','#35332e',1.2)
  roof(0,Y(5),121.5,Y(11),'v');roof(0,Y(13),a,Y(17),'v');roof(e,Y(8),BW,Y(17),'v')
def tgrid():
  for r in range(17):
    for q in range(25):
      x,y=cen(r,q);P=[(x+R*math.cos(math.radians(t)),y+R*math.sin(math.radians(t))) for t in(-90,-30,30,90,150,210)];ex=(r,q) in((0,14),(0,15),(3,6),(3,7))
      A(f'<polygon points="{" ".join(f"{u:.2f},{v:.2f}" for u,v in P)}" fill="{"#ff8a3b" if ex else "url(#ht)" if tblocked(r,q) else "none"}" {"fill-opacity=.55" if ex else ""} stroke="#3b3226" stroke-opacity=".45" stroke-width=".6"/>'.replace('fill-opacity=.55','fill-opacity=".55"'))
      text(x,y-10,chr(65+r)+str(q+1),5.5,'#3b3226','fill-opacity=".75" class="n"')
def tbuild(g):
  global yard
  S.clear();temple();n=len(S);k0=yard
  S.append(f'<clipPath id="cy"><rect x="{a}" y="{Y(5)}" width="{e-a}" height="{Y(17)-Y(5)}"/></clipPath><g clip-path="url(#cy)">');floor(0,False);S.append('</g>');walls(0)
  if g:
    tgrid();ex='paint-order="stroke" stroke="#f4ecd8" stroke-width="3.5" stroke-linejoin="round"'
    for t,x,y,z in(('お堂の屋根',265,Y(1)+8,17),('墓地',814,Y(6)+22,16),('参道',470,Y(4)+6,13),('脱出',544.5,30,13),('お堂へ脱出',274.5,Y(4)-3,12),('松',670,Y(1)+22,12),('裏木戸',544.5,Y(5)+16,12),('土蔵',409.5,Y(8),16),('裏庭',530,Y(11),16),('路地',193,Y(8),14),('南の隣家',60,Y(8),13),('飯塚家（北の隣家）',798,Y(12),14),('近江屋の家',470,Y(16)+22,13)):text(x,y,t,z,'#2a2118',ex)
  return ''.join(S)
# 店の表と河原町通（盤の下 34〜50行）。隣家の屋根の前は39行から、藩邸は48行から
YRI=(530,668)
def sblocked(r,q):
  x,y=cen(r,q)
  if y<Y(38):return blocked(0,r,q)
  return y>Y(48) or y<Y(39) and (x<a or x>e or YRI[0]<x<YRI[1])
def street():
  rnd=random.Random(4);rect(0,Y(38),BW,Y(48),'#cdbb9a')
  for _ in range(900):A(f'<circle cx="{rnd.uniform(2,BW-2):.1f}" cy="{rnd.uniform(Y(40)+4,Y(48)-3):.1f}" r=".6" fill="#a08c68"/>')
  for y0,z,o in((Y(38),Y(39),0),(Y(39),Y(40),18)): # 石畳
    x=-o
    while x<BW:rect(x+1,y0+1,x+35,z-1,'#b3b1a8','#6a685f',.8);x+=36
  rect(0,Y(40),BW,1287,'#b3b1a8','#44423b',1);rect(0,1269,BW,1279,'#4b5a66','#2d3338',1) # 側溝（両側に縁石。またいで歩ける）
  for i in range(41):line(i*23,Y(40),i*23,1269,'#6a685f',.8);line(i*23,1279,i*23,1287,'#6a685f',.8)
  for x0,x1,m in((0,a,133),(e,BW,798.4)):
    rect(x0,Y(33),x1,Y(39)-3,'#6f7d95','#2f3a4a',1.6)
    for i in range(1,20):
      y=Y(39)-3-i*12
      if y>Y(33):line(x0,y,x1,y,'#4f5b70',.6)
    rect(m-4.5,Y(33),m+4.5,Y(39)-3,'#56637a','#2f3a4a',1)
  rect(YRI[0],Y(38)+4,YRI[1],Y(39)-2,'#c2a35c','#4a3514',1.2) # 犬矢来
  for i in range(1,23):line(YRI[0]+i*6,Y(38)+4,YRI[0]+i*6,Y(39)-2,'#4a3514',.7)
  rect(511,Y(38)+4,524,Y(38)+17,'#ffd36b','#4a3514',1.2) # 軒行灯
  rect(0,Y(48),BW,BH,'#6f7d95','#2f3a4a',1.6) # 土佐藩邸の長屋の屋根と門
  for i in range(1,77):line(i*12,Y(48),i*12,BH,'#4f5b70',.6)
  rect(0,1556,BW,1565,'#56637a','#2f3a4a',1)
  rect(400,Y(48)-12,634,BH,'#8593ab','#2f3a4a',1.8);[line(400+i*12,Y(48)-12,400+i*12,BH,'#4f5b70',.6) for i in range(1,20)];rect(400,1552,634,1564,'#56637a','#2f3a4a',1)
def sbuild(g):
  S.clear();street();S.append(f'<clipPath id="cs"><rect x="{a}" y="0" width="{e-a}" height="{Y(38)}"/></clipPath><g clip-path="url(#cs)">');floor(0,False);S.append('</g>');walls(0)
  if g:
    for r in range(33,51):
      for q in range(25):
        x,y=cen(r,q);P=[(x+R*math.cos(math.radians(t)),y+R*math.sin(math.radians(t))) for t in(-90,-30,30,90,150,210)];ex=(r,q) in((44,0),(44,24))
        A(f'<polygon points="{" ".join(f"{u:.2f},{v:.2f}" for u,v in P)}" fill="{"#ff8a3b" if ex else "url(#ht)" if sblocked(r,q) else "none"}" {"fill-opacity=X.55X".replace("X",chr(34)) if ex else ""} stroke="#3b3226" stroke-opacity=".45" stroke-width=".6"/>');text(x,y-10,(chr(65+r) if r<26 else 'A'+chr(39+r))+str(q+1),5.5,'#3b3226','fill-opacity=".75" class="n"')
    ex='paint-order="stroke" stroke="#f4ecd8" stroke-width="3.5" stroke-linejoin="round"'
    for t,x,y,z in(('南の隣家の屋根',133,Y(36),15),('北の隣家の屋根',798,Y(36),15),('店の間',470,Y(35),15),('石畳',150,Y(39)+22,13),('河原町通',458,Y(44)+4,19),('犬矢来',599,Y(39)-8,11),('軒行灯',500,Y(39)+8,10),('土佐藩邸の門',517,1545,14),('藩邸の長屋の屋根',180,1550,14),('脱出',28,Y(44)+30,12),('脱出',880,Y(44)+30,12)):text(x,y,t,z,'#2a2118',ex)
  return ''.join(S)
if __name__=='__main__':
  if sys.argv[1]=='tguide': # 境内と裏庭の Gemini の下絵：x0 y0 x1 y1 出力
    q=[float(v) for v in sys.argv[2:6]];shot(html(tbuild(False),*q,832),832,832*(q[3]-q[1])/(q[2]-q[0]),sys.argv[6]);sys.exit()
  if sys.argv[1]=='sguide':
    q=[float(v) for v in sys.argv[2:6]];shot(html(sbuild(False),*q,832),832,832*(q[3]-q[1])/(q[2]-q[0]),sys.argv[6]);sys.exit()
  if sys.argv[1]=='street':
    shot(html(sbuild(True),0,Y(33),BW,BH,1000),1000,1000*(BH-Y(33))/BW,sys.argv[2]);sys.exit()
  if sys.argv[1]=='temple':
    shot(html(tbuild(True),0,0,BW,Y(17),1000),1000,1000*Y(17)/BW,sys.argv[2]);sys.exit()
  if sys.argv[1]=='plan':
    x0,y0,x1,y1=232,Y(4)-10,713,Y(40)
    for f in(0,1):shot(html(build(f,1),x0,y0,x1,y1,700),700,700*(y1-y0)/(x1-x0),sys.argv[2].replace('.png',f'_{f+1}.png'))
  else:
    f=int(sys.argv[2]);q=[float(v) for v in sys.argv[3:7]];w=832;shot(html(build(f,0),*q,w),w,w*(q[3]-q[1])/(q[2]-q[0]),sys.argv[7])
