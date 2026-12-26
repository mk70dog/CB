# 盤の絵の床を、使い込んだ感じにする（ダルマさん 2026-12-26「全て八木邸のような使い込んだ畳や板の間、土間のように」）。
# age(絵BGR, 1単位の画素, 家の中の四角[(x0,y0,x1,y1)], 強さ, 避ける所[(x0,y0,x1,y1)]) 明かりと立体の壁を描く前の絵に使う。畳・板・土間は色で見分ける
import cv2,numpy as np
def _noise(h,w,sx,sy,rg): # −1〜1 のむら。sx・sy＝むらの大きさ（画素）
  a=rg.random((max(3,int(h/sy)+3),max(3,int(w/sx)+3)),np.float32);n=cv2.resize(a,(w,h),interpolation=cv2.INTER_CUBIC);return (n-.5)*2
def masks(C,P,ins,dom):
  k=round(1.6*P)|1;b=cv2.blur(cv2.medianBlur(C,5),(k,k)).astype(np.float32)+1;B,G,R=cv2.split(b)
  v=b.max(2);on=(ins>0)&(v>17);e=(2*G-R-B)/(R+G+B) # e＝緑の勝ち方：畳 0.08、土間 0、板 −0.05 ほど（明るさや行灯の色によらない）
  t=on&(e>.034);w=on&(e<-.022);d=(dom>0)&(v>22);t&=dom==0;w&=dom==0
  f=lambda m,n:cv2.morphologyEx(cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((n,n),np.uint8)),cv2.MORPH_CLOSE,np.ones((n,n),np.uint8))
  t=f(t,round(4*P)|1);w=f(w,round(2.5*P)|1)&(1-t);d=d.astype(np.uint8)
  def big(m,a): # 小さい切れはしは捨てる
    n,l,s,_=cv2.connectedComponentsWithStats(m,connectivity=4);ok=s[:,4]>a*P*P;ok[0]=0;return ok[l].astype(np.uint8)
  return big(t,500),big(w,120),big(d,1500)
def age(C,P,rects,lv=1.0,doma=(),skip=(),seed=3,show=None): # doma＝土間の四角（板と色が近いので、図面で教える）
  H,W=C.shape[:2];ins=np.zeros((H,W),np.uint8);q=lambda t:[max(0,round(v*P)) for v in t]
  for t in rects:a,b,c,d=q(t);ins[b:d,a:c]=1
  for t in skip:a,b,c,d=q(t);ins[b:d,a:c]=0
  dom=np.zeros((H,W),np.uint8)
  for t in doma:a,b,c,d=q(t);dom[b:d,a:c]=1
  T,B,D=masks(C,P,ins,dom)
  if show is not None:show.append((T,B,D))
  rg=np.random.default_rng(seed);g=cv2.cvtColor(C,cv2.COLOR_BGR2GRAY);soft=lambda m,r=1.0:cv2.blur(m.astype(np.float32),(max(1,round(r*P)),)*2)
  base=cv2.blur(g,(round(6*P),)*2).astype(np.float32)+1;ink=np.clip((g/base-.62)/.2,0,1) # ink＝へり・目地の濃い線は残す
  gr=g.astype(np.float32);ex=cv2.blur(np.abs(cv2.Sobel(gr,cv2.CV_32F,1,0)),(round(16*P),)*2);ey=cv2.blur(np.abs(cv2.Sobel(gr,cv2.CV_32F,0,1)),(round(16*P),)*2)
  hz=np.clip((ey/(ex+ey+1e-3)-.42)/.16,0,1) # 1＝目が横に走る
  N=lambda s,r=1:_noise(H,W,s*P,s*P*r,rg)
  M=np.ones((H,W,3),np.float32)
  # 畳：藁色に焼け、1枚ごとに色がちがい、まん中がすれて、ふちに手あか
  m=soft(T)
  pl=((T>0)&(ink>.5)).astype(np.uint8);pl=cv2.erode(pl,np.ones((3,3),np.uint8));n,lab,st,_=cv2.connectedComponentsWithStats(pl,connectivity=4)
  u=np.zeros((n,2),np.float32);big=st[:,4]>(12*P)**2;u[big]=rg.normal(0,1,(int(big.sum()),2)).clip(-1.6,1.6);u[0]=0;pm=cv2.blur(u[lab],(5,5))
  h1=np.clip((np.bincount(lab.ravel(),ey.ravel(),n)/(np.bincount(lab.ravel(),(ex+ey).ravel(),n)+1e-3)-.45)/.1,0,1).astype(np.float32);ht=np.where(pl>0,h1[lab],hz) # 畳は1枚ごとに目の向きを決める
  dist=cv2.distanceTransform(pl,cv2.DIST_L2,3)/P;wear=np.clip(dist/9,0,1)
  mott=.55*N(26)+.45*N(9);fib=ht*_noise(H,W,14*P,.55*P,rg)+(1-ht)*_noise(H,W,.55*P,14*P,rg)
  sp=np.clip(N(17)-.45,0,1)*np.clip(N(5)+.7,0,1.3) # しみ
  L=1+lv*(.055*pm[...,0]+.075*mott+.085*fib+.06*(wear-.5)-.30*sp);hue=lv*(1+.22*pm[...,1]+.25*mott)
  t=np.dstack([L*(1-.03*hue),L*(1-.070*hue),L*(1+.012*hue)])*(1-.03*lv);k=(m*ink)[...,None];M=M*(1-k)+t*k
  # 板：黒ずみ、荒い木目、通り道のつや
  m=soft(B);gn=hz*(.6*_noise(H,W,34*P,.8*P,rg)+.4*_noise(H,W,60*P,2.6*P,rg))+(1-hz)*(.6*_noise(H,W,.8*P,34*P,rg)+.4*_noise(H,W,2.6*P,60*P,rg));mo=.6*N(30)+.4*N(8)
  dk=np.clip(-gn-.30,0,1);L=(1-.17*lv)*(1+lv*(.30*gn-.55*dk+.17*mo));t=np.dstack([L*(1+.05*lv),L*(1-.01*lv),L*(1-.05*lv)]);k=m[...,None];M=M*(1-k)+t*k
  # 土間：踏み固めたむら、黒ずみ、ひび、小石
  m=soft(D,2);mo=.5*N(34)+.32*N(11)+.18*N(3.2);st=np.clip(N(20)-.25,0,1);cr=np.clip(1-np.abs(N(13)+.35*N(4))/.028,0,1)*np.clip(N(24),0,1)
  L=(1-.09*lv)*(1+lv*(.27*mo-.42*st*(.6+.4*N(4))-.45*cr));t=np.dstack([L*(1+.03*lv),L,L*(1+.01*lv)]);k=m[...,None];M=M*(1-k)+t*k
  out=np.clip(C*np.clip(M,.25,1.5),0,255).astype(np.uint8)
  ys,xs=np.nonzero(cv2.erode(D,np.ones((round(4*P),)*2,np.uint8))[::4,::4])
  for i in rg.integers(0,max(1,len(ys)),int(len(ys)*16/(P*P)*.010*lv)) if len(ys) else []: # 小石
    x,y=int(xs[i]*4),int(ys[i]*4);r=rg.uniform(.35,1.0)*P;c=out[y,x].astype(float);e=(int(r),max(1,int(r*.7)));a=int(rg.integers(0,180));cv2.ellipse(out,(x+1,y+2),e,a,0,360,(c*.45).tolist(),-1,cv2.LINE_AA);cv2.ellipse(out,(x,y),e,a,0,360,(c*rg.uniform(.8,1.3)).clip(0,255).tolist(),-1,cv2.LINE_AA)
  return out
