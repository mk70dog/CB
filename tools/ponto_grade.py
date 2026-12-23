# 先斗町の雪夜の暗さ調整。grade(絵, 左上x, 左上y, 1マスの単位あたりの点, 強さ)：行灯のまわりを残して、ほかを紺へ沈める
import numpy as np,sys
sys.path.insert(0,str(__import__('pathlib').Path(__file__).parent))
from PIL import Image
import ponto_plan as P
def lamps():
  b,a,k1,Y=P.b,P.a,P.k1,P.Y
  o=[(b-10,Y(r)) for r in(4,7,34,47)]+[(a+10,Y(r)+16) for r in(10,26,38,48)]+[(k1-10,Y(r)) for r in(8,26,47,53)]
  o=[(x,y,62) for x,y in o]+[((x0+x1)/2,(y0+y1)/2,95) for k,x0,y0,x1,y1 in P.OBJ() if k=='行灯']+[((x0+x1)/2,y,75) for x0,y0,x1,y1 in P.BON for y in(y0-6,y1+6)]
  return o
def grade(im,x0,y0,k,t):
  if t<=0:return im
  A=np.asarray(im).astype(np.float32);h,w=A.shape[:2];q=4
  yy,xx=np.mgrid[0:h//q+1,0:w//q+1].astype(np.float32);X=xx*q/k+x0;Yy=yy*q/k+y0;m=np.zeros_like(X)
  for lx,ly,r in lamps():m=np.maximum(m,np.exp(-(((X-lx)**2+(Yy-ly)**2)/(r*r))))
  m=np.asarray(Image.fromarray((m*255).astype(np.uint8)).resize((w,h),Image.BILINEAR)).astype(np.float32)[...,None]/255
  mul=np.array([1-.62*t,1-.55*t,1-.40*t],np.float32);D=A*mul
  return Image.fromarray(np.clip(A*m+D*(1-m),0,255).astype(np.uint8))
