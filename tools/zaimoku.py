# 長屋の大工の家の材木3本（きれいな四角で浮いて見える・ダルマさん 2026-12-29 16:18）を直す。python3 tools/zaimoku.py b22.jpg 出す絵 ア|イ
# ア＝長さと向きをそろえない、使い込んだ板にする　イ＝材木をなくして畳だけに
import cv2,numpy as np,sys
def noise(h,w,sx,sy,rg):
  a=rg.normal(0,1,(max(2,round(h/sy)+2),max(2,round(w/sx)+2))).astype(np.float32);a=cv2.resize(a,(w,h),interpolation=cv2.INTER_CUBIC);return a/(abs(a).max()+1e-6)
def plank(L,W,rg,col): # 板1枚（4倍の大きさ）。BGR と透明
  h,w=W+12,L+12;m=np.zeros((h,w),np.uint8);T=[];n=8 # 端は少し欠ける
  l=[(6+rg.integers(0,7),6+W*i/n) for i in range(n+1)];r=[(6+L-rg.integers(0,7),6+W*i/n) for i in range(n+1)][::-1]
  cv2.fillPoly(m,[np.int32(l+r)],255);d=cv2.distanceTransform(m,cv2.DIST_L2,5)
  g=.55*noise(h,w,150,5,rg)+.45*noise(h,w,260,13,rg);cr=np.clip(-noise(h,w,190,3.2,rg)-.42,0,1)*1.5;v=1+.17*g-.55*cr+.10*noise(h,w,60,60,rg)-.30*np.exp(-d/9)-.22*np.clip(noise(h,w,70,40,rg)-.2,0,1)
  o=np.float32(col)*v[...,None]
  for _ in range(int(rg.integers(1,3))): # 節
    x,y=rg.integers(60,L-60),rg.integers(W//4+6,W*3//4+6);cv2.ellipse(o,(int(x),int(y)),(9,6),0,0,360,[c*.55 for c in col],-1,cv2.LINE_AA);cv2.ellipse(o,(int(x),int(y)),(15,10),0,0,360,[c*.74 for c in col],2,cv2.LINE_AA)
  du=np.clip(noise(h,w,80,50,rg)*.7+.3*noise(h,w,24,20,rg)-.1,0,1)[...,None]*.35;o=o*(1-du)+np.float32([88,108,122])*du # 木くずと土ぼこり
  e=np.clip((5.5-d)/2.2,0,1)[...,None];o=o*(1-e*.85)+np.float32([20,30,40])*e*.85
  return o.clip(0,255),(m/255.).astype(np.float32)
def run(src,dst,v):
  C=cv2.imread(src).astype(np.float32);x0,y0,x1,y1=1114,1404,1344,1572;DY=286;A=C[y0:y1,x0:x1].copy();B=C[y0+DY:y1+DY,x0:x1].copy();h,w=A.shape[:2];ox,oy=1160-x0,1422-y0
  m=np.zeros((h,w),np.float32);m[oy+6:oy+86,ox+9:w]=1 # 材木と影のある所
  ok=(1-m)*(np.abs(cv2.GaussianBlur(A,(0,0),2)-cv2.GaussianBlur(B,(0,0),2)).max(2)<34).astype(np.float32);lo=lambda X:cv2.GaussianBlur(X*ok[...,None],(0,0),26)+1e-3 # まわりの明るさに合わせる
  k=cv2.GaussianBlur(cv2.dilate(m,np.ones((7,7))),(0,0),4)[...,None];k=np.maximum(k,m[...,None]);R=A*(1-k)+(B*np.clip(lo(A)/lo(B),.7,1.4))*k
  if v=='ア':
    S=4;rg=np.random.default_rng(12);big=cv2.resize(R,(w*S,h*S),interpolation=cv2.INTER_CUBIC);H,Wd=big.shape[:2]
    for L,W,cx,cy,an,col in [(146,14,92,22,-.7,(62,82,104)),(152,15,98,38,.5,(70,92,114)),(128,13,86,53,-.4,(58,76,97)),(138,12,100,45,4.2,(74,97,120))]:
      p,m=plank(L*S,W*S,rg,col);M=cv2.getRotationMatrix2D((p.shape[1]/2,p.shape[0]/2),an,1);M[0,2]+=(cx+ox)*S-p.shape[1]/2;M[1,2]+=(cy+oy)*S-p.shape[0]/2
      a=cv2.warpAffine(m,M,(Wd,H),flags=cv2.INTER_LINEAR);q=cv2.warpAffine(p.astype(np.float32),M,(Wd,H),flags=cv2.INTER_LINEAR);sh=np.maximum(cv2.GaussianBlur(cv2.dilate(a,np.ones((5,5))),(0,0),4.5)*.62,cv2.GaussianBlur(np.roll(a,(7,4),(0,1)),(0,0),8)*.42)
      big=big*(1-sh[...,None])+np.float32([12,18,24])*sh[...,None];a=a[...,None];big=big*(1-a)+q*a
    R=cv2.resize(big,(w,h),interpolation=cv2.INTER_AREA)
  C[y0:y1,x0:x1]=R;cv2.imwrite(dst,C.clip(0,255).astype(np.uint8),[1,92]) if dst.endswith('jpg') else cv2.imwrite(dst,C.clip(0,255).astype(np.uint8))
if __name__=='__main__':run(*sys.argv[1:4])
