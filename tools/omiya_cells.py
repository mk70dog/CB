# 近江屋（v641 高画質）のマスの種類を図面から作る → /tmp/omiya_cells.json（tools/omiya_map.js が読む）
import json,sys
sys.path.insert(0,str(__import__('pathlib').Path(__file__).parent))
import omiya_plan as P
from omiya_plan import cen,Y,a,b,c,d,e,BW,GRAVE,TREE
import math
VOID=['void','盤の外',None,None,0]
def stair(r,q):x,y=cen(r,q);return 625.5<x<e and Y(19)<y<Y(25) or 445.5<x<d and Y(28)<y<Y(30)
OBJ={(2,13):'石灯籠',(2,16):'石灯籠',(6,7):'植え込み',(9,7):'植え込み',(13,7):'植え込み',(6,18):'植え込み',(8,18):'植え込み',(38,14):'軒行灯',(38,15):'犬矢来',(38,16):'犬矢来',(38,17):'犬矢来',(38,18):'犬矢来',
 (23,7):'かまど',(24,7):'かまど',(28,7):'井戸',(16,11):'行灯',(27,14):'行灯',(32,10):'行灯'}
OBJ2={(22,10):'行灯',(32,18):'行灯'} # 奥の八畳の行灯は engine の PROPS
def f1(r,q):
  x,y=cen(r,q);I=lambda x0,r0,x1,r1:x0<x<x1 and Y(r0)<y<Y(r1);k=lambda ar,n,w=1:[ar,n,None,None,w]
  if (r,q) in((0,14),(0,15),(44,0),(44,24)):return k('exit','脱出（番外へ）')
  if (r,q) in((3,6),(3,7)):return k('exit','脱出（お堂へ）')
  if y>Y(48):return k('neighbor','土佐藩邸',0)
  if y<Y(5):
    if I(121.5,-1,409.5,3):return k('neighbor','お堂',0)
    if any(math.hypot(x-cen(*t)[0],y-cen(*t)[1])<37 and (r,q)==t or math.hypot(x-cen(*t)[0],y-cen(*t)[1])<30 for t in TREE):return ['garden','誓願寺の境内','松','tall',0]
    z=k('garden','誓願寺の境内')
  elif x>e:
    if y>Y(39):z=k('street','河原町通')
    elif y>Y(8):return k('neighbor','飯塚家（北隣）',0)
    else:
      if (r,q) in GRAVE:return ['garden','誓願寺の墓地','墓石','low',0]
      z=k('garden','誓願寺の墓地')
  elif y<Y(13) and x<247.5:
    if x<121.5 and y<Y(11):return k('neighbor','隣家（南）',0)
    z=k('street','道')
  elif x<a and y<Y(39) and y>Y(13):return k('neighbor','隣家（南）',0)
  elif y<Y(16):z=['wall','土蔵',None,'tall',0] if I(337.5,5,481.5,12) else k('doma','土間') if I(d,11,e,16) else k('garden','裏庭')
  elif y<Y(38):
    if stair(r,q):return k('stairs','階段')
    if x<b:z=k('doma','通り庭')
    elif x<c and y<Y(22):return k('toko','納戸',0)
    elif x<c and y<Y(28):return k('toko','床の間' if y<Y(25) else '床脇',0)
    elif y<Y(32):z=k('wood','板の間') if x>d else k('tatami','奥の間（八畳）') if y<Y(22) else k('tatami','中の間') if y<Y(28) else k('wood','中廊下')
    elif y<Y(36):z=['wood','店の間','箪笥','low',0] if x>643.5 else k('wood','店の間')
    else:z=k('wood','店の間') if x<c else k('doma','店先の土間')
  elif y>Y(48):return k('neighbor','土佐藩邸',0)
  else:z=k('street','河原町通')
  o=OBJ.get((r,q));return [z[0],z[1],o,'low',0] if o else z
def f2(r,q):
  x,y=cen(r,q);k=lambda ar,n,w=1:[ar,n,None,None,w]
  if d<x<e and Y(10)<y<Y(16):return k('engawa','物干し')
  if 337.5<x<481.5 and Y(5)<y<Y(12):return ['neighbor','土蔵',None,'tall',0]
  if x>e and Y(8)<y<Y(39):return k('roof','飯塚家の屋根',0)
  if x<a and Y(13)<y<Y(39) or x<121.5 and Y(5)<y<Y(11):return k('roof','隣家の屋根',0)
  if not(a<x<e and Y(16)<y<Y(38)):return k('neighbor','下（地面）',0)
  if stair(r,q):return k('stairs','階段')
  if x<b:return k('neighbor','吹き抜け（通り庭の上）',0)
  if y>Y(37):return k('toko','厨子二階（入れない）',0)
  if x<c and (y<Y(18) or y>Y(32)):return k('toko','床の間',0)
  if x<c and y<Y(22):return k('toko','押入',0)
  z=k('wood','縁') if x>d and y<Y(32) else k('tatami','奥の八畳') if y<Y(22) else k('tatami','次の間') if y<Y(28) else k('wood','廊下') if y<Y(32) else k('tatami','表の八畳')
  o=OBJ2.get((r,q));return [z[0],z[1],o,'low',0] if o else z
if __name__=='__main__':
  H=[[f(r,q) if r<51 and q<25 else VOID for r in range(64) for q in range(31)] for f in(f1,f2)]
  json.dump({'H':H,'L':[P.L1,P.L2]},open('/tmp/omiya_cells.json','w'),ensure_ascii=False)
