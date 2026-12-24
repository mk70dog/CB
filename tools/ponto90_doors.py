# 先斗町90cm：せまい口8か所を2人幅に広げた絵を作る（ダルマさん 2026-12-24「ア」）。art/ponto_{moon,snow}_board.jpg → b5.jpg・b5y.jpg
# 戸・柱・欄干は、同じ絵の中の物を写す。順番：python3 tools/ponto90_doors.py && python3 tools/ponto_cells.py && node tools/ponto_map.js
import cv2,numpy as np
k=3711/1147;Y=lambda r:28.5+31.1769*(r-.5)
def run(n,out):
  a=cv2.imread(f'art/ponto_{n}_board.jpg');src=a.copy()
  g=lambda x0,y0,x1,y1:src[round(y0*k):round(y1*k),round(x0*k):round(x1*k)].copy()
  def put(im,x0,y0,x1,y1,fe=0,mask=None):
    X0,Y0,X1,Y1=[round(v*k) for v in(x0,y0,x1,y1)];im=cv2.resize(im,(X1-X0,Y1-Y0),interpolation=cv2.INTER_AREA if im.shape[1]>X1-X0 else cv2.INTER_CUBIC);m=np.ones(im.shape[:2],np.float32) if mask is None else cv2.resize(mask,(X1-X0,Y1-Y0))
    if fe:q=round(fe*k);m[:q]=m[-q:]=0;m[:,:q]=m[:,-q:]=0;m=cv2.blur(cv2.blur(m,(q,q)),(q,q))
    D=a[Y0:Y1,X0:X1];D[:]=np.clip(D*(1-m[...,None])+im*m[...,None],0,255).astype(np.uint8)
  def clone(sx,sy,dx,dy,w,h): # まわりの色になじませて地面を写す
    q=g(sx,sy,sx+w,sy+h);H,W=q.shape[:2];X0,Y0=round(dx*k),round(dy*k);a[:]=cv2.seamlessClone(q,a,np.full((H,W),255,np.uint8),(X0+W//2,Y0+H//2),cv2.NORMAL_CLONE)
  # 横の壁の板戸（1・3・5・6）：右の柱を半間（18）東へ、戸は2枚ならべる
  for x,y,u,v,pu,pv in((653.2,Y(5),-8.4,3.6,-8.4,5),(653.2,Y(11),-2.6,8.4,-4.4,8.4),(653.2,Y(34),-2.6,8.4,-4.4,8.4),(310.9,Y(38),-6.2 if n=='snow' else -2.6,9.2,-6.2 if n=='snow' else -4.4,9.2)):
    lo=(3.4,6.4) if y==Y(5) else (-5.6,-2.4)
    if n=='moon' or y!=Y(38):put(g(x+8,y+lo[0],x+26,y+lo[1]),x+29,y+lo[0],x+51,y+lo[1]) # もとの柱の残り
    d=g(x+4.6,y+u,x+31,y+v);w=(x+49.2-(x+4.6))/2;put(d,x+4.6,y+u,x+4.6+w,y+v);put(d,x+4.6+w,y+u,x+49.2,y+v);put(g(x+31,y+pu,x+39.4,y+pv),x+49,y+pu,x+57.4,y+pv)
  # 2：置屋の裏の木戸（縦の壁）。下の柱を1段下へ。外の縁台も1段下へ（井戸と縁台で口がふさがるため）
  D1=31.1769;bn=g(170,328,208.6,384.5);put(g(134,329,170,390),173.7,329,209.7,390);clone(130,325,172.3,325,35.9,64.5);put(g(174,329.4,208.6,384.5),174,329.4+D1,208.6,384.5+D1,.35)
  d=g(209.9,Y(9)+3.2,221.9,Y(10)-3.4);h=(Y(11)-3.4-(Y(9)+3.2))/2;put(d,209.9,Y(9)+3.2,221.9,Y(9)+3.2+h);put(d,209.9,Y(9)+3.2+h,221.9,Y(11)-3.4);put(g(208.9,Y(10)-3.4,222.2,Y(10)+3),208.9,Y(11)-3.4,222.2,Y(11)+3)
  # 4：植え込みを1マス西へ
  b=g(262,353,300.5,396);m=np.zeros((200,180),np.float32);cv2.ellipse(m,(92,98),(80,86),0,0,360,1,-1);m=cv2.blur(m,(13,13));clone(262,316,262,354.5,36.8,42);put(b,235,353,273.5,396,0,m)
  # 7・8：縁側の欄干。口を1段ぶん下へのばす
  for r in(3,14):
    x0,x1=910.8,915.9;put(g(x0,Y(r)-29,x1,Y(r)-2),x0,Y(r)-2,x1,Y(r)+30.4);put(g(x0,Y(r)-1.4,x1,Y(r)+8),x0,Y(r+1)-1.4,x1,Y(r+1)+8)
  cv2.imwrite(out,cv2.resize(a,(3189,5037),interpolation=cv2.INTER_AREA),[1,88]);return a
if __name__=='__main__':
  for n,o in(('moon','b5.jpg'),('snow','b5y.jpg')):
    a=run(n,o);R=[(630,Y(5)-24,730,Y(5)+24),(630,Y(11)-24,730,Y(11)+24),(630,Y(34)-24,730,Y(34)+24),(290,Y(38)-24,390,Y(38)+24),(190,Y(7.3),320,Y(13)+8),(860,Y(1),960,Y(5)),(860,Y(12),960,Y(16))];T=[]
    for x0,y0,x1,y1 in R:c=a[int(y0*k):int(y1*k),int(x0*k):int(x1*k)];z=560/c.shape[1];T.append(cv2.convertScaleAbs(cv2.resize(c,None,fx=z,fy=z),alpha=1.5 if n=='moon' else 1.2))
    h=[np.vstack([cv2.copyMakeBorder(t,0,8,0,8,cv2.BORDER_CONSTANT) for t in T[i:j]]) for i,j in((0,4),(4,5),(5,7))];H=max(x.shape[0] for x in h);cv2.imwrite(f'/tmp/omiya/pd_{n}.png',np.hstack([cv2.copyMakeBorder(x,0,H-x.shape[0],0,0,cv2.BORDER_CONSTANT) for x in h]))
