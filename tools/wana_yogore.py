# 罠と米びつの絵を、盤の小物と同じくらい使い込んだ感じにする（ダルマさん 2026-12-29 16:02「浮いてる　少し汚す」）
# もとは tools/wana.py の出力。python3 tools/wana_yogore.py もとの場所 出す先 [強さ 1＝少し・1.6＝もっと]
import cv2,numpy as np,sys,os
from PIL import Image
N=['komebitsu','komebitsu_kara','wana_dobu','wana_nawa','wana_yuka','wana_nezu','wana_maki','wana_to']
def noise(h,w,sx,sy,rg):
  a=rg.normal(0,1,(max(2,round(h/sy)+2),max(2,round(w/sx)+2))).astype(np.float32);a=cv2.resize(a,(w,h),interpolation=cv2.INTER_CUBIC);return a/(abs(a).max()+1e-6)
def yogore(c,lv,seed,grain):
  H,W=c.shape[:2];rg=np.random.default_rng(seed);o=c[...,:3].astype(np.float32);al=c[...,3].astype(np.float32)/255;m=(al>.5).astype(np.uint8);d=cv2.distanceTransform(cv2.copyMakeBorder(m,1,1,1,1,cv2.BORDER_CONSTANT),cv2.DIST_L2,5)[1:-1,1:-1]
  g=o.mean(2,keepdims=True);q=min(.7,.34*lv);x=o*(1-q)+g*np.float32([1.08,1.0,.88])*q # 色あせ
  gn=noise(H,W,46,2.2,rg)*.6+noise(H,W,70,5,rg)*.4 if grain else noise(H,W,5,5,rg)
  L=(1-.17*lv)*(1+lv*(.13*gn+.16*noise(H,W,34,30,rg)-.30*np.clip(noise(H,W,26,22,rg)-.18,0,1)-.26*np.exp(-d/9)*(.7+.5*noise(H,W,16,16,rg))));x*=np.clip(L,.35,1.2)[...,None]
  du=np.clip(noise(H,W,22,20,rg)*.6+noise(H,W,8,8,rg)*.4-.12+.25*np.exp(-d/7),0,1)*.42*lv;du=np.minimum(du,.42)[...,None]*np.clip((g-34)/40,0,1);x=x*(1-du)+np.float32([104,90,66])*(.75+.25*g/150)*du # 土ぼこり
  k=np.clip((58-g)/40,0,1)*.45*min(1,lv);x=x*(1-k)+np.float32([48,37,26])*k # まっ黒な輪郭をやわらげる
  return np.dstack([x.clip(0,255),c[...,3]]).astype(np.uint8)
if __name__=='__main__':
  a,b=sys.argv[1:3];lv=float(sys.argv[3]) if len(sys.argv)>3 else 1.;os.makedirs(b,exist_ok=True)
  for k,n in enumerate(N):Image.fromarray(yogore(np.array(Image.open(f'{a}/{n}.png').convert('RGBA')),lv,40+k,n!='wana_nawa'),'RGBA').save(f'{b}/{n}.png',optimize=True)
