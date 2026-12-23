# 近江屋の盤の絵をつなぐ（v641〜）：python3 tools/omiya_join.py → art/omiya1f_board.jpg（盤ぜんぶ、1単位＝4画素＝1マス144点）
import numpy as np,sys
from pathlib import Path
from PIL import Image
RT=Path(__file__).resolve().parent.parent;K=4
def load(n,w,h):return np.asarray(Image.open(RT/'art'/n).convert('RGB').resize((round(w*K),round(h*K)),Image.LANCZOS),np.float32).copy()
Y=lambda r:28.5+36/3**.5*1.5*(r-.5)
def px(v,o=0):return round((v-o)*K)
def dark(g,m=.78): # 夜の暗さ（イ）。灯籠の光は残す
  L=g.mean(2,keepdims=True);w=np.maximum(np.clip((L-95)/70,0,1)*.5,np.clip((g[...,:1]-g[...,2:])/60,0,1)*np.clip((L-60)/60,0,1));return g*(m+(1-m)*w)
def yard():
  l=load('omiya_yard_l_src.jpg',543,543);r=load('omiya_yard_r_src.jpg',543,543)
  ov=lambda A,x0,y0,x1,y1,ox:A[px(y0):px(y1),px(x0,ox):px(x1,ox)].mean((0,1))
  # 北の隣家の屋根と土間が明るいので、左の屋根・家の土間に合わせる
  ref=l[px(430):px(480),px(10):px(250)].mean((0,1));a=r[px(Y(8)+2):,px(681,374):];a*=ref/a.mean((0,1))
  d=r[px(Y(11)+4):px(Y(16)-3),px(574,374):px(677,374)];d*=.72
  out=np.zeros((px(543),px(917),3),np.float32);out[:,:px(543)]=l
  c,f=px(497),px(9);x=np.arange(px(374),px(543));w=np.clip((x-(c-f))/(2*f),0,1)[None,:,None]
  out[:,px(374):px(543)]=l[:,px(374):]*(1-w)+r[:,:px(169)]*w;out[:,px(543):]=r[:,px(169):]
  return dark(out)
def period(A,lo=9,hi=16): # 瓦の段のくり返しの長さ（画素）
  g=A.mean((1,2));g=g-g.mean();return max(range(px(lo),px(hi)),key=lambda d:(g[:-d]*g[d:]).mean())
def tile(A,h,f): # 縦にくり返して高さ h 画素に。f＝重ねてぼかす画素
  p=period(A);n=(A.shape[0]-f)//p*p;out=np.zeros((h,)+A.shape[1:],np.float32);y=0
  while y<h:
    s=A[:n+f].copy()
    if y:w=np.linspace(0,1,f)[:,None,None];s[:f]=s[:f]*w+last*(1-w)
    last=A[n:n+f];z=min(h-y,n);out[y:y+z]=s[:z];y+=n
  return out
def sides(B): # 左右の隣家の屋根（543〜1229）
  R=B[px(300):px(541),px(680.5):].copy();b=px(1229);B[px(541):b,px(680.5):]=tile(R,b-px(541),20)
  lo=B[px(500):px(541),:px(265)].copy();y1=px(570);B[px(541):y1,:px(265)]=tile(lo,y1-px(541),6) # 手前の屋根のつづき
  L=np.asarray(Image.fromarray(R[:,::-1].clip(0,255).astype('uint8')).resize((px(265.5),round(R.shape[0]*265.5/236.5)),Image.LANCZOS),np.float32)
  t=tile(L,b-y1,20);s=np.clip(np.arange(b-y1)/px(12),.35,1)[:,None,None];B[y1:b,:px(265.5)]=t*s;B[y1-3:y1+3,:px(265.5)]=8
def street(B): # 店の表と河原町通（y1200〜1598）。隣家の屋根は上から続くものを1226まで使う
  y0,y1=px(1202.5),px(1598);ref=B[px(900):px(1200),px(10):px(120)].mean((0,1))
  def one(n,x0):
    A=load(n,500,500);g=A[px(1515-1098):,px(5):px(390) if x0==0 else px(495)];k=B[px(900):px(1200),px(140):px(260)].mean()/A[px(1515-1098):px(1550-1098)].mean()
    m=np.ones(A.shape[:2],np.float32);m[px(1509-1098):]=k
    if x0==0:m[px(1497-1098):px(1509-1098),px(400.5):]=k
    else:m[px(1497-1098):px(1509-1098),:px(633.5,x0)]=k
    return A*m[...,None]
  l=one('omiya_street_l_src.jpg',0);S=np.zeros((px(500),px(917),3),np.float32);S[:,:px(500)]=l
  if (RT/'art/omiya_street_r_src.jpg').exists():
    r=one('omiya_street_r_src.jpg',417);w=np.clip((np.arange(px(417),px(500))-px(450))/px(16),0,1)[None,:,None]
    S[:,px(417):px(500)]=l[:,px(417):]*(1-w)+r[:,:px(83)]*w;S[:,px(500):]=r[:,px(83):]
  t=px(1226.5)
  for x0,x1 in((0,px(265)),(px(680.5),px(917))):B[t:y1,x0:x1]=S[t-px(1098):,x0:x1]
  B[y0:y1,px(265):px(680.5)]=S[y0-px(1098):,px(265):px(680.5)]
if __name__=='__main__':
  y=yard();B=np.zeros((px(1598),px(917),3),np.float32);B[:px(543)]=y;sides(B)
  h=load('omiya1f_hi.jpg',451,751);t0=Y(16)-5.5
  B[px(t0):px(1241),px(264.5):px(681.5)]=h[px(t0,490):,px(264.5,247):px(681.5,247)]
  street(B)
  o=slice(px(601),px(632));B[px(500):px(511.5),o]=B[px(486):px(497.5),o]*.84 # 土間と廊下の境に残った石の端を消す
  Image.fromarray(B.clip(0,255).astype('uint8')).save(RT/'art/omiya1f_board.jpg',quality=93)
