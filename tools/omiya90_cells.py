# 近江屋（1マス90cm）のマスの種類を図面（omiya90_plan）から作り、盤の絵 b1.jpg・b2.jpg も書く。
# python3 tools/omiya90_cells.py && node tools/omiya90_map.js   （絵を作らないときは NOART=1）
import json,sys,os,math
sys.argv=sys.argv[:1]
import omiya90_plan as p,omiya90_out as out,cv2,numpy as np
from omiya90_plan import cen,X,Y,I,a,b,c,d,e
R0=out.R0;ROWS=out.R1-R0;COLS=23;VOID=['void','盤の外',None,None,0]
near=lambda x,y,F=None:min(((r,q) for r in range(R0,out.R1) for q in range(COLS)),key=lambda t:(cen(*t)[0]-x)**2+(cen(*t)[1]-y)**2)
AR={'境内':('garden','誓願寺の境内'),'墓地':('garden','誓願寺の墓地'),'路地':('street','道'),'裏庭':('garden','裏庭'),'土蔵':('wood','土蔵の中'),'北の土間':('doma','土間'),'通り庭':('doma','通り庭'),'奥の間':('tatami','奥の間（八畳）'),'中の間':('tatami','中の間'),'東の板の間':('wood','板の間'),'中廊下':('wood','中廊下'),'店の間':('wood','店の間'),'店先の土間':('doma','店先の土間'),'河原町通':('street','河原町通'),
 '物干し':('engawa','物干し'),'奥の八畳':('tatami','奥の八畳'),'次の間':('tatami','次の間'),'東の縁':('wood','縁'),'廊下':('wood','廊下'),'表の八畳':('tatami','表の八畳'),'表の六畳':('tatami','表の六畳')}
# 絵に描いてある、入れない物（行灯・低い木・灯籠）
O1={near(X(17)+12,Y(15)+14):'行灯',near(X(26)-15,Y(25)-14):'行灯',near(X(15)+14,Y(29)+14):'行灯',near(X(24.6),Y(35.5)):'軒行灯'}
for r,m in((6.4,11.6),(9.6,11.7),(13,11.6),(6.4,32.3)):O1[near(X(m),Y(r))]='植え込み'
for y in(91,-91):
  for x in(436.5,544.5):O1[near(x+(1 if x<500 else -1),y)]='石灯籠'
O2={near(X(26)-15,Y(20)-14):'行灯',near(X(15)+14,Y(20)+14):'行灯',near(X(34)-22,Y(29)+22):'行灯'}
def f1(r,q):
  x,y=cen(r,q);z=p.zone(0,r,q);t=lambda ar,n,o=None,h=None,w=0:[ar,n,o,h,w]
  if (r,q) in p.EXIT:return t('exit','脱出（お堂へ）' if r==0 else '脱出（番外へ）',w=1)
  if z:
    if z.startswith('階段'):return t('stairs','階段',w=1)
    ar,n=AR[z];o=O1.get((r,q));return t(ar,n,o,'low') if o else t(ar,n,w=1)
  h=out.HALL
  if (r,q) in p.NAGA+p.TANA:return t('wood','土蔵の中','長持' if (r,q) in p.NAGA else '棚','low')
  if h[0]<x<h[2] and h[1]<y<h[3]:return t('neighbor','お堂',None,'tall')
  if out.HUT[0]<x<out.HUT[2] and out.HUT[1]<y<out.HUT[3]:return t('neighbor','小屋',None,'tall')
  if (r,q) in out.GRAVE:return t('garden','誓願寺の墓地','墓石','low')
  if (r,q) in p.OBJ:return t('doma','通り庭','井戸' if r==24 else 'かまど','low')
  if (r,q)==(13,16):return t('doma','土間','釜','low')
  if I(x,y,b,15,c,20):return t('toko','納戸')
  if I(x,y,b,20,c,25):return t('toko','床の間' if y<Y(22.5) else '床脇')
  if I(x,y,e-2,29,e,31):return t('wood','店の間','箪笥','low')
  if I(x,y,25,35,33,36):return t('street','河原町通','犬矢来','low')
  if y>Y(41):return t('neighbor','土佐藩邸')
  if r<5 and (x<330 or x>560):return t('garden','誓願寺の境内','松','tall')
  return t('neighbor','飯塚家（北隣）' if x>X(e) else '隣家（南）')
def f2(r,q):
  x,y=cen(r,q);z=p.zone(1,r,q);t=lambda ar,n,o=None,h=None,w=0:[ar,n,o,h,w]
  if z:
    if z.startswith('階段'):return t('stairs','階段',w=1)
    ar,n=AR[z];o=O2.get((r,q));return t(ar,n,o,'low') if o else t(ar,n,w=1)
  if I(x,y,14,5,22,11):return t('neighbor','土蔵',None,'tall')
  if x>X(e) and Y(8)<y<Y(36):return t('roof','飯塚家の屋根')
  if x<X(a) and Y(13)<y<Y(36) or x<86 and Y(5)<y<Y(12):return t('roof','隣家の屋根')
  if I(x,y,a,15,b,35):return t('neighbor','吹き抜け（通り庭の上）')
  if I(x,y,b,34,e,35):return t('toko','厨子二階（入れない）')
  if I(x,y,b,15,c,17) or I(x,y,b,29,c,34):return t('toko','床の間')
  if I(x,y,b,17,c,20):return t('toko','押入')
  return t('neighbor','下（地面）')
H=[[f(r+R0,q) if r<ROWS and q<COLS else VOID for r in range(64) for q in range(31)] for f in(f1,f2)]
S=lambda y:y-out.TOP
L=[[[k,x0,S(y0),x1,S(y1),[[t,S(u),S(v)] if x0==x1 else [t,u,v] for t,u,v in op]] for k,x0,y0,x1,y1,op in F] for F in(p.o.L1,p.o.L2)]
W,HH=850,int(S(Y(out.R1)))
json.dump({'H':H,'L':L,'W':W,'HH':HH,'cols':COLS,'rows':ROWS},open('/tmp/omiya90_cells.json','w'),ensure_ascii=False)
if not os.environ.get('NOART'):
  for f in(0,1):
    bg,w=out.make(f,p.o.L1 if f==0 else p.o.L2);m=w[:,:,3:]>0;bg[m[:,:,0]]=w[:,:,:3][m[:,:,0]]
    im=cv2.convertScaleAbs(bg[:HH*4,:W*4],alpha=1/1.35) # アプリの夜の明るさ（図面だけ1.35倍にして見せている）
    if f==0:F1=im.copy()
    else: # 通り庭の吹き抜け：一階の土間を少し暗く敷き、ふちと梁の下に影、梁は二階の絵のまま（v688）
      x0,x1=round((X(a)+5)*4),round((X(b)-5.5)*4);y0,y1=round((S(Y(15))+5)*4),round((S(Y(35))-5)*4);U=im[y0:y1,x0:x1].copy();h_,w_=U.shape[:2]
      mc=np.median(U[:,int(w_*.45):int(w_*.9)].astype(np.float32),1);bm=(mc[:,2]>mc[:,0]*1.22)&(mc[:,2]>30);bm=cv2.morphologyEx(bm.astype(np.uint8)[:,None],cv2.MORPH_CLOSE,np.ones((9,1),np.uint8));bm=cv2.dilate(cv2.morphologyEx(bm,cv2.MORPH_OPEN,np.ones((9,1),np.uint8)),np.ones((9,1),np.uint8))[:,0]>0
      yy,xx=np.mgrid[0:h_,0:w_].astype(np.float32);ed=np.minimum(np.minimum(xx,w_-xx),np.minimum(yy,h_-yy))/4;k_=.82*(.45+.55*np.clip(ed/12,0,1));sh=np.roll(bm.astype(np.float32),26);sh=cv2.blur(sh[:,None],(1,25));k_=k_*(1-.35*sh)
      V=(F1[y0:y1,x0:x1]*k_[...,None]).astype(np.uint8);V[bm]=U[bm];im[y0:y1,x0:x1]=V
    cv2.imwrite(f'b{f+1}.jpg',cv2.resize(im,(W*3,HH*3),interpolation=cv2.INTER_AREA),[1,88])
print(W,HH,COLS,ROWS)
