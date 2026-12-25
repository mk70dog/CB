import sys,cv2,numpy as np
from PIL import Image,ImageOps
src,guide,out=sys.argv[1:4]
i=ImageOps.exif_transpose(Image.open(src)).convert('RGB');i.save(out,quality=95)
a=cv2.cvtColor(np.asarray(i),cv2.COLOR_RGB2GRAY);g=cv2.resize(cv2.imread(guide,0),a.shape[::-1],interpolation=cv2.INTER_AREA)
e=lambda x:cv2.GaussianBlur(cv2.morphologyEx(x,cv2.MORPH_GRADIENT,np.ones((3,3))),(0,0),2).astype(np.float32)
A,G=e(a),e(g);H,W=a.shape;r=[]
for y in range(0,H-399,250):
  for x in range(0,W-399,210):
    t=G[y+40:y+360,x+40:x+360]
    if t.std()<6:continue
    _,v,_,(u,w)=cv2.minMaxLoc(cv2.matchTemplate(A[y:y+400,x:x+400],t,cv2.TM_CCOEFF_NORMED))
    if v>.3:r.append((x,y,u-40,w-40,round(float(v),2)))
r=np.array(r);d=np.hypot(r[:,2],r[:,3]);print(i.size,'比',round(H/W,3),'箇所',len(r),'中央',np.median(r[:,2:4],0),'最大',d.max());print(r[np.argsort(-d)[:5]])
