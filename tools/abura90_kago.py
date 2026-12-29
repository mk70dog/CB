# 先に python3 tools/abura90_art.py（/tmp/b16_raw.png を作る）
# 油小路事件の、辻の駕籠と筵（むしろ）をかけた亡骸の絵。盤の絵（b16.jpg）の荷車の木肌から作り、同じ線・同じ夜の色にそろえる → parts/ab_kago.png・ab_mushiro.png（1単位＝5.4画素、70×80単位）
import cv2,numpy as np,furubi as F
S=2.7;Z=5.4;W,H=round(70*Z),round(80*Z);B=cv2.imread('/tmp/b16_raw.png');rg=np.random.default_rng(4);N=lambda sx,sy:F._noise(H,W,sx*Z,sy*Z,rg)
g=lambda x0,y0,x1,y1:B[round(y0*S):round(y1*S),round(x0*S):round(x1*S)].copy()
def new():return np.zeros((H,W,3),np.float32),np.zeros((H,W),np.float32)
def put(C,A,im,x,y,w,h): # 左上 x,y（単位）に w×h で置く
  a,b,c,d=round(x*Z),round(y*Z),round((x+w)*Z),round((y+h)*Z);C[b:d,a:c]=cv2.resize(im,(c-a,d-b),interpolation=cv2.INTER_CUBIC);A[b:d,a:c]=1
def finish(C,A,n,sh=(2.2,3.2)):
  # 影：樽と同じように右下へ。足もとは土がたまって、ふちがぼける
  s=np.roll(np.roll(A,round(sh[1]*Z),0),round(sh[0]*Z),1);s=cv2.blur(s,(round(1.1*Z),)*2)*.42
  d=cv2.distanceTransform((A<.5).astype(np.uint8),cv2.DIST_L2,3)/Z;t=np.clip(1-d/(6+2.5*N(4,4)),0,1)**1.4*.34*(.75+.35*N(2.2,2.2));bg=np.clip(1-(1-s)*(1-t),0,.7)
  a=cv2.blur(A,(3,3));al=a+(1-a)*bg;o=C*a[...,None]+np.float32([14,10,9])*((1-a)*bg)[...,None];o=o/np.maximum(al,1e-3)[...,None]
  o=(o.mean(2,keepdims=True)*.35+o*.65)*.66*np.float32([1.08,.98,.90]) # v847：夜の暗さ
  cv2.imwrite(f'parts/{n}.png',np.dstack([np.clip(o,0,255),al*255]).astype(np.uint8))
INK=np.float32([20,15,16])
# 駕籠：上から見た板屋根と、長い担ぎ棒
C,A=new();dk=g(1031,1086.5,1066.5,1129);r=np.concatenate([dk[:,::-1],dk],1);r=np.rot90(r).copy();put(C,A,r,21,18,28,44)
sf=g(943,1090,985,1102);l=sf.astype(int);k=(l[...,2]-l[...,0]>1).mean(1)>.5;q=np.flatnonzero(k);sf=np.rot90(sf[q[0]:q[-1]+1]).copy();sf[:,:2]=sf[:,-2:]=(16,13,18);sf=np.concatenate([sf[:-6],sf[::-1][6:]],0);put(C,A,sf,32.2,3,5.6,74)
for y in(21.5,56.5): # 棒をしばる縄
  for k in range(4):a,b=round(30.6*Z),round((y+k*1.25)*Z);cv2.line(C,(a,b),(round(39.4*Z),b+round(.5*Z)),(46,62,72),round(1.0*Z),cv2.LINE_AA);cv2.line(C,(a,b+round(.6*Z)),(round(39.4*Z),b+round(1.1*Z)),INK.tolist(),1,cv2.LINE_AA);A[b-3:b+5,a:round(39.4*Z)]=1
for x in(22.4,46.0): # 左右の垂れ（すだれ）
  for y in np.arange(21,60,1.5):cv2.line(C,(round(x*Z),round(y*Z)),(round((x+1.6)*Z),round(y*Z)),(38,46,52),2,cv2.LINE_AA)
finish(C,A,'ab_kago')
# 筵：わらの目・しばり目・ほつれたふち・下のふくらみ
C,A=new();yy,xx=np.mgrid[0:H,0:W].astype(np.float32)/Z;x0,x1,y0,y1=22,48,10,70
jag=lambda s:np.interp(np.arange(W)/Z,np.arange(0,72,.8),rg.normal(0,1,90))*s
top=y0+jag(.75)[None];bot=y1+jag(.95)[None];wx=.35*np.sin(yy*.55)+.25*N(3,3);m=((xx+wx>x0)&(xx+wx<x1)&(yy>top)&(yy<bot)).astype(np.uint8);A=m.astype(np.float32)
fib=.55*F._noise(H,W,.55*Z,9*Z,rg)+.45*F._noise(H,W,1.3*Z,16*Z,rg);u=(xx-35)/13;v=(yy-40)/30;bul=np.exp(-(u**2*1.5+v**4*1.2));side=np.clip(u*.5+.15,-.3,.6)
L=(.62+.38*bul)*(1-.30*side)*(1+.30*fib-.35*np.clip(-fib-.35,0,1)+.12*N(7,7));C=np.float32([62,76,86])*L[...,None]
for y in(15,24,33,42,51,60,66): # しばり目
  yk=y+.35*N(5,5)-1.1*bul*np.sign(40-y)*.4;dd=np.abs(yy-yk);C=C*(1-.55*np.clip(1-dd/.55,0,1))[...,None];C=C+np.float32([10,13,15])*np.clip(1-np.abs(yy-yk+.9)/.5,0,1)[...,None]
e=cv2.distanceTransform(m,cv2.DIST_L2,3)/Z;k=np.clip(1-(e-.55-.25*N(2,2))/.4,0,1)[...,None];C=C*(1-k)+INK*k
finish(C,A,'ab_mushiro')
