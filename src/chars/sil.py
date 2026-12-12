import cv2,numpy as np
from PIL import Image
src=[cv2.imread(f'/mnt/user-data/uploads/{f}-image.jpg') for f in ['4ad27b87','e1fbf690']]
def cell(k):
  im=src[k//12];r,c=(k%12)//4,k%4;x0=10+c*533+14;y0=[10,650,1290][r]+14;return im[y0:y0+592,x0:x0+484]
def sil(k,armed=True):
  g=cv2.cvtColor(cell(k),cv2.COLOR_BGR2GRAY);g=cv2.GaussianBlur(g,(3,3),0)
  bg=np.median(g);m=(g<bg-38).astype(np.uint8)*255
  m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8),iterations=2)
  h,w=m.shape;ff=m.copy();mask=np.zeros((h+2,w+2),np.uint8);cv2.floodFill(ff,mask,(0,0),255);m=m|cv2.bitwise_not(ff)
  n,lab,st,_=cv2.connectedComponentsWithStats(m);keep=np.zeros_like(m)
  for i in range(1,n):
    if st[i,4]>600:keep[lab==i]=255
  # 刀の細い線は元の濃い線から足す
  thin=cv2.dilate((g<bg-30).astype(np.uint8)*255,np.ones((5,5),np.uint8),iterations=2);keep=keep|thin if armed else keep
  ys,xs=np.nonzero(keep);x0,x1,y0,y1=xs.min(),xs.max(),ys.min(),ys.max()
  return keep[y0:y1+1,x0:x1+1]
# 人物ごとの姿勢（行動カードの番号）
pose={0:20,1:20,2:20,3:1,4:0,5:8,6:1,7:2,8:1,9:2,10:20,11:20}
for i,k in pose.items():
  s=sil(k,i not in (0,1,2,10,11));a=np.zeros((*s.shape,4),np.uint8);a[...,3]=s;a[...,:3]=0
  Image.fromarray(a).save(f'sil{i:02d}.png')
print('ok')
