# 先斗町の盤の絵をつなぐ：python3 tools/ponto_join.py moon|snow → art/ponto_moon_board.jpg・art/ponto_snow_board.jpg（1単位＝K画素）
import sys,json;sys.path.insert(0,'tools')
import numpy as np
from scipy.ndimage import uniform_filter
from PIL import Image,ImageDraw,ImageFilter
import ponto_plan as P
from ponto_grade import lamps
Y=P.Y;k=2048/633;XL=-216;BW,BH=1147,1812
OR=[(-216,0),(298,0),(-216,589.5),(298,589.5),(-216,1179),(298,1179)]
SRC={'moon':[f'art/ponto_moon{i}.jpg' for i in range(1,7)],'snow':['art/ponto_snow1.jpg']+[f'art/ponto_snow{i}_src.jpg' for i in range(2,7)]}
def load(f):
  i=Image.open(f).convert('RGB');A=np.asarray(i).astype(int).min(2);w=h=2048 # 端の白い線を切る
  while A[200:1800,w-1].mean()>150 or (w>2040 and abs(A[200:1800,w-1]-A[200:1800,w-6]).mean()>22):w-=1
  while A[h-1,200:1800].mean()>150 or (h>2040 and abs(A[h-1,200:1800]-A[h-6,200:1800]).mean()>22):h-=1
  return i.crop((0,0,w,h)).resize((2048,2048),Image.LANCZOS),(w,h)
CL=['家の中','石畳','土の道','屋根','高瀬川','河原','鴨川の浅瀬','庭','鴨川の深み','石垣と柳']
def classes(): # 盤ぜんぶの種類の地図（1単位＝1画素）
  m=Image.new('L',(BW,BH),1);d=ImageDraw.Draw(m);R=lambda x0,y0,x1,y1,c:d.rectangle((x0-XL,y0,x1-XL,y1),fill=c)
  a,b,c_,dd,e,k0,k1=P.a,P.b,P.c,P.d,P.e,P.k0,P.k1
  R(XL,0,k0,BH,4);R(k0,0,k1,BH,2)
  R(e,0,931,BH,5)
  for y in range(0,BH):R(P.edge(y),y,931,y,6);R(P.edge(y)+40,y,931,y,8)
  for p in(5,28,52):R(b,Y(p),e,Y(p+1),2)
  for p,s in P.ROOFL:R(k1,Y(p) if p else 0,a,Y(s),3)
  for p,s in P.ROOFR:R(b,Y(p),e,Y(s),3)
  R(b,0,e,Y(0),3);R(dd,Y(21),e,Y(28),3);R(dd,Y(6),e,Y(11),5);R(dd,Y(29),e,Y(34),5)
  for x0,p,x1,s in((k1,6,a,13),(k1,21,a,36),(b,0,e,5),(b,6,dd,16),(dd,11,e,16),(b,21,dd,28),(b,29,dd,41),(dd,34,e,41),(b,46,e,52)):R(x0,Y(p),x1,Y(s),0)
  R(k1,Y(38),a,Y(50),7);R(31.5,Y(40),121.5,Y(45),0);R(157.5,Y(38),a,Y(45),0);R(k1,Y(6),85.5,Y(13),7);R(b,Y(21),P.t,Y(28),7)
  R(XL,Y(55),P.edge(Y(56))-8,BH,2);R(XL,Y(55),k0,BH,9);R(P.edge(Y(56))-8,Y(55),931,BH,9);R(806,Y(24)-6,931,Y(26)+6,9)
  for x,y in((905,Y(26)+36),(900,Y(43))):d.polygon([(x-XL,y-64),(x-XL+23,y-10),(x-XL+20,y+48),(x-XL-20,y+48),(x-XL-23,y-10)],fill=9)
  R(-202,Y(22)-52,-131,Y(35)+20,0);R(-202,Y(47),-131,Y(55),0)
  for r,q in((4,-4),(13,-4),(23,-4),(33,-4),(42,-4),(51,-4)):
    x,y=P.cen(r,q);d.ellipse((x-XL-38,y-34,x-XL+36,y+34),fill=9)
  R(k0-20,0,k0,Y(55),9);R(k0-38,Y(16)-3,k0,Y(18)+3,9);R(k0-24,Y(39)+8,k0,Y(42),9)
  return np.asarray(m)
def lampmap():
  yy,xx=np.mgrid[0:BH,0:BW].astype(np.float32);m=np.zeros((BH,BW),np.float32)
  for x,y,r in lamps():m=np.maximum(m,np.exp(-(((xx+XL-x)**2+(yy-y)**2)/(r*r))))
  return m
# 目標の色（ダルマさんが選んだ「ウ」の暗さ。1枚目に grade .6／.8 をかけた色）。家の中は中身がちがうので、絵ごとに倍率だけ
TG={'moon':{1:(29,33,49),2:(52,50,47),3:(13,17,34),4:(16,29,47),5:(54,53,55),6:(17,37,62),7:(38,37,32),8:(9,23,50)},
    'snow':{1:(33,45,71),2:(35,47,73),3:(38,51,78),4:(7,17,32),5:(35,46,72),6:(10,24,40),7:(36,48,74),8:(4,14,33)}}
IN={'moon':(.88,.85,.8,.95,1.15,1.05),'snow':(.88,.82,.9,.9,1.08,1.2)}
def up(a,w,h):return np.asarray(Image.fromarray(a).resize((w,h),Image.BILINEAR))
def match(kind,n,C,M):
  i,_=load(SRC[kind][n]);ox,oy=OR[n];A=np.asarray(i).astype(np.float32);sl=(slice(int(oy),int(oy)+633),slice(int(ox-XL),int(ox-XL)+633));c=C[sl];m=M[sl]
  if c.shape[0]<633:c=np.pad(c,((0,633-c.shape[0]),(0,0)),mode='edge');m=np.pad(m,((0,633-m.shape[0]),(0,0)),mode='edge')
  a=np.asarray(i.resize((633,633),Image.BOX)).astype(np.float32);G=np.zeros((633,633,3),np.float32);g={}
  for z in range(10):
    w=(c==z)&(m<.12)
    if z==0:g[z]=np.full(3,IN[kind][n],np.float32)
    elif z==9:continue
    elif w.sum()>1500:g[z]=np.clip(np.array(TG[kind][z])/np.maximum(np.median(a[w],0),3),.4,2.2).astype(np.float32)
  g[9]=np.full(3,(g[2] if n%2==0 else g[5]).mean(),np.float32) # 石垣と柳は色を変えずに明るさだけ
  if n in(1,3) and 5 in g:g[2]=g[5] # 抜け道は影だけなので、河原と同じ倍率
  for z in range(10):
    if (c==z).any():G[c==z]=g.get(z,g.get(1,g[0]))
  for z in(4,6,8): # 水は、行ごとに明るさをそろえる（絵ごとの上の方だけ明るいのをならす）
    w=c==z
    if w.sum()<1500:continue
    v=np.full((633,3),np.nan)
    for y in range(633):
      if w[y].sum()>12:v[y]=np.median(a[y][w[y]],0)
    ok=~np.isnan(v[:,0]);yy=np.arange(633)
    for ch in range(3):
      u=uniform_filter(np.interp(yy,yy[ok],v[ok,ch]),41,mode='nearest');G[...,ch][w]=np.broadcast_to(np.clip(TG[kind][z][ch]/np.maximum(u,3),.3,2.4)[:,None],w.shape)[w]
  out=np.empty_like(A)
  for ch in range(3):
    u=uniform_filter(G[...,ch],5);u=u*(1-m)+m*np.maximum(np.minimum(u,1.05),.92);out[...,ch]=A[...,ch]*up(u.astype(np.float32),2048,2048)
  if n in(2,4): # 高瀬川：上の端で急に始まる水のきらめきを、だんだん出す
    w=up(((c==4)*255).astype(np.uint8),2048,2048).astype(np.float32)[...,None]/255;t=np.clip((np.arange(2048)/k-45)/150,0,1)[:,None,None];cap=np.array(TG[kind][4],np.float32)*1.5
    out=out*(1-w)+w*(np.minimum(out,cap)*(1-t)+out*t)
  return np.clip(out,0,255)
def seam(D): # D=重なりの差（行=進む向き、列=ずれる向き）。いちばん差の小さい線
  h,w=D.shape;E=D.copy();B=np.zeros((h,w),np.int8)
  for y in range(1,h):
    p=E[y-1];q=np.stack([np.r_[1e9,p[:-1]],p,np.r_[p[1:],1e9]]);b=q.argmin(0);B[y]=b-1;E[y]+=q[b,np.arange(w)]
  x=int(E[-1].argmin());o=[x]
  for y in range(h-1,0,-1):x+=int(B[y,x]);o.append(x)
  return np.array(o[::-1])
def joinx(a,b,lo,hi,f=5): # 横にずれる継ぎ目：a が左、b が右（同じ大きさの画面に置いてある）。lo〜hi の間
  D=np.abs(a[:,lo:hi]-b[:,lo:hi]).sum(2);D=uniform_filter(D,7)+4;x=seam(D)+lo
  X=np.arange(a.shape[1])[None,:];w=np.clip((X-x[:,None])/(2*f)+.5,0,1).astype(np.float32)[...,None];return a*(1-w)+b*w
def build(kind,C,M):
  Ws,Hs=round(BW*k),round(BH*k);cols=[]
  for side in(0,1):
    acc=None
    for r in range(3):
      n=r*2+side;A=match(kind,n,C,M);y=round(OR[n][1]*k);F=np.zeros((Hs,2048,3),np.float32);hh=min(2048,Hs-y);F[y:y+hh]=A[:hh]
      if acc is None:acc=F
      else:
        lo,hi=y+8,y+round(43.5*k)-8;t=joinx(acc.transpose(1,0,2),F.transpose(1,0,2),lo,hi).transpose(1,0,2);acc=t
    cols.append(acc)
  L=np.zeros((Hs,Ws,3),np.float32);R=L.copy();L[:,:2048]=cols[0];x=round((298-XL)*k);ww=min(2048,Ws-x);R[:,x:x+ww]=cols[1][:,:ww]
  return joinx(L,R,round(((329 if kind=='moon' else 325.5)-XL)*k),round(((406 if kind=='moon' else 345)-XL)*k))
if __name__=='__main__':
  C=classes();M=lampmap()
  for kind in sys.argv[1:] or('moon','snow'):
    o=Image.fromarray(np.clip(build(kind,C,M),0,255).astype(np.uint8));o.save(f'art/ponto_{kind}_board.jpg',quality=94);print(kind,o.size)
