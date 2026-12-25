# 近江屋の二階を昔の図（峯吉の回顧）の並びに合わせる見本。python3 tools/omiya90b_mihon.py 出力.png（盤の上＝西・下＝東の河原町通・右＝北）
import sys;OUT=sys.argv[1];sys.argv=['x','/tmp/_o.png','plan']
import omiya90_plan as P,omiya_plan as o,omiya90_out as out,math,cv2,base64
from omiya90_plan import X,Y,a,b,c,d,e,cen,R
from omiya_plan import S,A,rect,line,text,boards,stairs
from PIL import Image,ImageDraw,ImageFont
K=24 # 北の半間（階段・押入・仏壇・床）の始まり
W=[('w',b,15,d,15,[('s',b+1,K-1)]),('w',b,15,b,33,[]),('w',d,15,d,33,[]),('w',b,33,d,33,[('g',b+1,d-1)]),('g',b,13,d,13,[]),('g',b,13,b,15,[]),('g',d,13,d,15,[]),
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
  rect(X(28),Y(12),X(e),Y(15),'#2f3a5c','#1c233a',.7)
  rect(xb,Y(13),xd,Y(35),'#0006');boards(xb,Y(13),xd,Y(15),True,'#a98c63',12);boards(xb,Y(15),xd,Y(33),k='#8a6d50')
  o.mats(xb,Y(15),xk,Y(20),4,4,o.M8);o.mats(xb,Y(20),xk,Y(24),4,3,M6h);o.mats(xb,Y(24),xk,Y(28),4,3,M6h);o.mats(xb,Y(28),xk,Y(33),4,4,o.M8)
  boards(xk,Y(24),xd,Y(25));rect(xk,Y(15.3),xd,Y(17.6),'#d8c48c','#4b3a28',1)
  rect(xk,Y(20),xd,Y(22.3),'#6f543c','#2f2115',1);rect(xk,Y(22.3),xd,Y(24),'#c79a3a','#4b3a28',1)
  stairs(xk,Y(25),xd,Y(28),True,8,True)
  x0,y0,x1,y1=AK;rect(X(x0),Y(y0),X(x1),Y(y1),'#1d1a17','#8a6440',4);line(X(x0),Y(y0),X(x1),Y(y1),'#55483a',1);line(X(x1),Y(y0),X(x0),Y(y1),'#55483a',1)
  o.L2=seg(W);o.walls(1);line(xb,Y(24),xk,Y(24),'#b3261e',1.6,'stroke-dasharray="5 3"')
  def ok(x,y):return xb<x<xk and Y(13)<y<Y(33) and not(X(x0)<x<X(x1) and Y(y0)<y<Y(y1)) or xk<x<xd and (Y(13)<y<Y(15) or Y(17.6)<y<Y(20) or Y(24)<y<Y(33))
  hexs(1,ok)
  for m,r,t in((20.5,14,'物干し'),(19.5,17.4,'奥の八畳'),(25,16.4,'床の間'),(19.5,22,'六畳'),(25,21.1,'押入'),(25,23.1,'仏壇'),(20.3,26.3,'六畳'),(25,26.4,'階段'),(16,24.6,'明り取り'),(25,24.4,'板の間'),(19.5,30.5,'表の八畳'),(21,34,'庇'),(31,26,'平屋の屋根'),(12.5,26,'屋根')):T(m,r,t,9 if r in(24.6,24.4) else 11)
  text(X(27.2),Y(24)+4,'段差',9.5,'#b3261e','paint-order="stroke" stroke="#fff" stroke-width="3" class="n"')
  return ''.join(S)
def f1():
  P.ST=[('階段',K,25,d,28,'v')];P.NM[0]=[x for x in P.NM[0] if '階段' not in x[0]]+[('階段',25,26.5)]
  P.dim=lambda *z:0
  s=P.build(0);return s
y0,y1=Y(11.5),Y(36);xs,xe=X(8.5),X(35.5);w=700;H=w*(y1-y0)/(xe-xs);im=[]
for n,f in(('n2',f2),('n1',f1)):o.shot(o.html(f(),xs,y0,xe,y1,w),w,H,f'/tmp/_{n}.png');im.append(Image.open(f'/tmp/_{n}.png').convert('RGB'))
import os
old=Image.open('/tmp/om90_2.png').convert('RGB');s=old.width/out.BW;im.insert(0,old.crop((int(xs*s),int((y0-out.TOP)*s),int(xe*s),int((y1-out.TOP)*s))).resize(im[0].size))
o_=Image.new('RGB',(im[0].width*3+60,im[0].height+80),'#efe6d0');D=ImageDraw.Draw(o_);F=ImageFont.truetype('/home/claude/cb/fonts/YujiSyuku-Regular.ttf',52)
for k,(i,t) in enumerate(zip(im,('いまの二階','新しい二階（昔の図の並び）','一階（変わるのは階段だけ）'))):o_.paste(i,(k*(i.width+30),80));D.text((k*(i.width+30)+20,12),t,font=F,fill='#2a2118')
o_.resize((o_.width//2,o_.height//2)).save(OUT)
