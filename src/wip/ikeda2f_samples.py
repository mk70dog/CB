import sys,os;os.chdir('/home/claude/cb');sys.path.insert(0,'tools');import cv2,numpy as np
import ikeda90_art as a,wall3d as W3
from PIL import Image
from ikeda90_plan import X,Y,E
C1=a.base1();F1=a.finish(C1.copy(),0);cv2.imwrite('/tmp/art/f1.png',F1);B2=a.base2(C1);H,W,P=a.H,a.W,a.P
yy,xx=np.mgrid[0:H:4,0:W:4].astype(np.float32);xx/=P;yy/=P
def reg(rs):
  m=np.zeros(xx.shape,np.float32)
  for x0,y0,x1,y1 in rs:m[(xx>X(x0))&(xx<X(x1))&(yy>Y(y0))&(yy<Y(y1))]=1
  return m
m=np.ones(xx.shape,np.float32);m-=reg([(-.3,7.05,E+.3,39.3)]);m=np.maximum(m,reg([(0,24,11,28),(15,19,E,33)])) # 家の外と、吹き抜け
m=np.clip(cv2.resize(m,(W,H),interpolation=cv2.INTER_NEAREST),0,1)>0
D=W3.draw
for n,k,sh in (('a',1,0),('b',.82,1)):
  def d(im,L,*r,**kw):
    I=np.asarray(im).copy();G=cv2.cvtColor(F1,cv2.COLOR_BGR2RGB)
    if sh: # ふちに影を付けて、下に見える深さを出す
      z=np.zeros((H,W),np.uint8)
      for x0,y0,x1,y1 in((0,24,11,28),(15,19,E,33)):e=a.box(X(x0),Y(y0),X(x1),Y(y1));z[e[1]:e[3],e[0]:e[2]]=255
      q=cv2.resize(cv2.blur(cv2.blur(cv2.resize(z,None,fx=.25,fy=.25),(17,17)),(17,17)),(W,H));f=np.where(z>0,.45+.55*np.clip((q.astype(np.float32)/255-.5)*2,0,1),1)*np.where(z>0,k,1);G=(G*f[...,None]).astype(np.uint8)
    I[m]=G[m];return D(Image.fromarray(I),L,*r,**kw)
  a.W3.draw=d;C=a.finish(B2.copy(),1);cv2.imwrite(f'/tmp/art/ik_{n}.png',cv2.resize(C,(round(a.BW*3.4),round(a.BH*3.4)),interpolation=cv2.INTER_AREA))
