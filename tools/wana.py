# 罠と米びつの絵を切り分ける（art/wana_src.jpg・2列×4段・白い地を透明に）。python3 tools/wana.py 出す先
import cv2,numpy as np,sys
from PIL import Image
N=['komebitsu','komebitsu_kara','wana_dobu','wana_nawa','wana_yuka','wana_nezu','wana_maki','wana_to']
def run(out):
  im=cv2.imread('art/wana_src.jpg');H,W=im.shape[:2]
  for k,n in enumerate(N):
    a=im[H*(k//2)//4:H*(k//2+1)//4,W*(k%2)//2:W*(k%2+1)//2];d=255-a.min(2).astype(np.int32)
    ink=(d>60).astype(np.uint8);ink=cv2.morphologyEx(ink,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8));q,lb,st,_=cv2.connectedComponentsWithStats(ink);ink=np.isin(lb,[i for i in range(1,q) if st[i,4]>400]).astype(np.uint8)
    bg=np.zeros((a.shape[0]+2,a.shape[1]+2),np.uint8);bg[1:-1,1:-1]=ink;f=ink.copy();cv2.floodFill(f,bg,(0,0),2);m=(f!=2).astype(np.uint8) # 外の白だけを抜く
    if n=='wana_nawa':m=ink # 輪の中も抜く
    al=cv2.GaussianBlur((m*255).astype(np.uint8),(0,0),.9);ys,xs=np.where(m);y0,y1,x0,x1=ys.min()-3,ys.max()+4,xs.min()-3,xs.max()+4
    c=np.dstack([cv2.cvtColor(a,cv2.COLOR_BGR2RGB),al]);edge=(al<250)&(d<120);c[edge,:3]=(42,26,12) # ふちの白みを、輪郭の色に
    c[(m==1)&(d<40)&(al>200),:3]=(42,26,12) # ふたと箱の間などに残る白も、輪郭の色に
    p=Image.fromarray(c[y0:y1,x0:x1],'RGBA');z=220/max(p.size);p=p.resize((round(p.width*z),round(p.height*z)),Image.LANCZOS);p.save(f'{out}/{n}.png',optimize=True);print(n,p.size)
run(sys.argv[1])
