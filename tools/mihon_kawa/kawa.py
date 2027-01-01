import numpy as np,cv2,base64,io,json,re
from PIL import Image
R='/home/claude/cb/'; W,H=1147,1812; K=1.5; w,h=round(W*K),round(H*K); D=1525/W
A=np.asarray(Image.open(R+'b5.jpg').convert('RGB').resize((w,h),Image.LANCZOS)).astype(np.float32); f=1525/w
yy,xx=np.mgrid[0:h,0:w].astype(np.float32); xx*=f; yy*=f; b=cv2.GaussianBlur(A,(0,0),1.5); r,g,bb=b[...,0],b[...,1],b[...,2]
wat=((bb-r>14)&(bb>g*1.02)).astype(np.uint8); reg=(xx<126)|(xx>1380); wat[~reg]=0; wat[(yy>2286)]=0
wat=cv2.morphologyEx(wat,cv2.MORPH_OPEN,np.ones((5,5),np.uint8)); wat=cv2.morphologyEx(wat,cv2.MORPH_CLOSE,np.ones((11,11),np.uint8))
n,l,s,_=cv2.connectedComponentsWithStats(wat); 
for i in range(1,n):
  if s[i,4]<2500: wat[l==i]=0
M=cv2.GaussianBlur(cv2.erode(wat,np.ones((5,5),np.uint8)).astype(np.float32),(0,0),2)
Image.fromarray(np.clip(A*.6+np.dstack([M*160,M*0,M*0]),0,255).astype(np.uint8)).resize((763,1204)).save('kw_mask.png'); np.save('kw.npy',M)
