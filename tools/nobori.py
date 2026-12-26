# 一階の階段を「昇り」に見せる（ダルマさん 2026-12-26 22:23「降りの階段に見える」）。上（二階側）ほど明るく、段ごとに蹴込み（縦の板）と段鼻の光を描く
import cv2,numpy as np
def nobori(C,P,box,n=9,mode='i',up=-1,seed=5): # box＝階段の内側（盤の座標 x0,y0,x1,y1）、up＝−1 北へ昇る・+1 南へ昇る
  x0,y0,x1,y1=[round(v*P) for v in box];R=C[y0:y1,x0:x1].copy()
  if up>0:R=R[::-1].copy()
  H,W=R.shape[:2];g=cv2.cvtColor(R,cv2.COLOR_BGR2GRAY).astype(np.float32);rg=np.random.default_rng(seed)
  nz=cv2.resize(rg.random((H//2+1,7),np.float32),(W,H),interpolation=cv2.INTER_CUBIC)-.5;nz+=.5*(cv2.resize(rg.random((H//7+2,5),np.float32),(W,H),interpolation=cv2.INTER_CUBIC)-.5)
  m=R.reshape(-1,3).mean(0)+1;col=64*np.clip(m.max()/40,1,1.35)*(.2*m/m.max()+.8*np.float32([.72,.81,1])) # もとの階段の色と明るさに寄せる
  col=np.float32(col);O=np.zeros((H,W,3),np.float32);sp={'a':0,'i':.30,'u':.36}[mode];ys=np.linspace(0,H,n+1)
  if mode=='u':w=np.linspace(.80,1.2,n);ys=np.concatenate([[0],np.cumsum((w/w.sum())[::-1])*H]) # 上の段ほど広く（目に近い）
  for k in range(n): # k=0 がいちばん上の段
    a,b=round(ys[k]),round(ys[k+1]);h=b-a;up_=1-k/(n-1);lit=(.58+.62*up_) ;r=round(h*sp);t=b-r
    tr=lit*(1+.30*nz[a:t])[...,None]*col;sh=np.clip(np.arange(t-a)/(h*.34),0,1)
    if k:tr*=(.50+.50*sh)[:,None,None] # 上の段が落とす影
    O[a:t]=tr
    if r:
      f=np.linspace(.62,.40,r)[:,None,None];O[t:b]=lit*f*(1+.18*nz[t:b])[...,None]*col*np.float32([.96,.94,1])
      c=max(2,round(.55*P));O[t-c:t]=lit*1.42*col;O[t:t+max(1,round(.35*P))]*=.35
    else:
      c=max(2,round(.6*P));O[b-c-1:b-1]=lit*1.38*col
    O[b-max(1,round(.3*P)):b]=6
  e=np.clip(np.minimum(np.arange(W),np.arange(W)[::-1])/(5*P),0,1);O*=(.72+.28*e)[None,:,None]
  if mode=='u': # 上へ行くほど近く＝幅も広く。すきまは側桁（段の横の板）
    e=.075*W;M=cv2.getPerspectiveTransform(np.float32([[0,0],[W,0],[W,H],[0,H]]),np.float32([[0,0],[W,0],[W-e,H],[e,H]]));O=cv2.warpPerspective(np.clip(O,0,255),M,(W,H),flags=cv2.INTER_AREA,borderValue=(15,17,22))
    for q in(((0,0),(round(e),H)),((W-1,0),(round(W-e),H))):cv2.line(O,*q,(5,5,6),max(2,round(.6*P)),cv2.LINE_AA)
  O=np.clip(O,0,255)
  if up>0:O=O[::-1]
  out=C.copy();out[y0:y1,x0:x1]=O.astype(np.uint8);return out
BOX={ # 一階の盤：(階段の内側), 段の数, 昇る向き
 'f1':[((450.6,982.3,480.7,1072.1),8,-1)],
 'f10':[((539.9,1073.3,599.2,1155),7,1),((558.5,1448.2,617.7,1536.7),8,1)],
 'f11':[((382,637,439,757),9,1),((202.5,955.4,261.9,1073.6),9,-1)],
 'f14':[((363,957,420.5,1041.5),9,-1),((503.5,515,563,605),9,-1)],
 'f18':[((413.4,1045.1,477.9,1135.6),9,-1)]}
def run(C,P,f): # ダルマさん 22:30「イ」。furubi.fin から呼ぶ
  for b,n,u in BOX.get(f,[]):C=nobori(C,P,b,n,'i',u)
  return C
