# 先斗町（高画質の作り直し）のマスの種類と壁を図面から作る → /tmp/ponto_cells.json（tools/ponto_map.js が読む）。盤の列＝図面の q＋6、x＋216
import json,sys
sys.path.insert(0,str(__import__('pathlib').Path(__file__).parent))
import ponto_plan as P
from ponto_plan import cen,Y,a,b,c,d,e,t,k0,k1,edge,XL
TALL={'松','柳','箪笥','棚','台所と雪隠'}
def cell(r,q):
  x,y=cen(r,q);I=lambda x0,r0,x1,r1:x0<x<x1 and Y(r0)<y<Y(r1);K=lambda ar,n,w=1:[ar,n,None,None,w]
  roof=lambda n='屋根':['neighbor',n,n,'tall',0]
  if y>Y(55):z=K('street','四条小橋' if x<k0 else '四条の橋' if x>edge(Y(56))-8 else '四条通')
  elif x<k0:z=K('street','高瀬舟') if (-202<x<-131 and (Y(21)<y<Y(35.5) or y>Y(47.5))) else K('garden','高瀬川')
  elif x<k1:z=K('street','木屋町通')
  elif x<a:
    if any(I(k1,p,a,s) for p,s in P.ROOFL):return roof()
    if any(I(k1,p,a,s) for p,s in P.ALLEY):z=K('garden','路地')
    elif y<Y(13):z=K('garden','置屋の裏庭') if x<85.5 else K('doma','置屋の通り土間') if y>Y(11) else K('tatami','置屋 六畳') if x<211.5 else K('wood','置屋 店の間')
    elif y<Y(36):
      if I(k1,27,a,29):z=K('doma','旅籠の通り土間')
      elif x<49.5:z=K('wood','旅籠の廊下')
      elif x<211.5:z=K('tatami','旅籠 八畳' if y<Y(27) else '旅籠 十畳')
      else:z=K('wood','旅籠 帳場') if y<Y(27) else K('doma','旅籠の台所')
    elif I(31.5,40,121.5,45):z=K('wood','土蔵の賭場')
    elif I(157.5,38,265.5,45):z=K('wood','道具屋')
    elif I(265.5,38,a,45):z=K('doma','道具屋の店先')
    else:z=K('garden','蔵の庭')
  elif x<b:z=K('street','先斗町通') if y>Y(1) else K('street','木戸の外',0)
  elif x<e and not(x>d and (I(d,6,e,11) or I(d,29,e,34))):
    if any(I(b,p,e,s) for p,s in P.ROOFR):return roof()
    if I(d,21,e,28):return roof('物置の屋根')
    if any(I(b,p,e,p+1) for p in(5,28,52)):z=K('garden','抜け道')
    elif y<Y(5):z=K('doma','賭場の前土間') if x<c else K('tatami','賭場') if x<d else K('engawa','賭場の縁側')
    elif y<Y(16):z=K('doma','茶屋一の台所') if y<Y(11) else K('doma','茶屋一の前土間') if x<c else K('tatami','茶屋一') if x<d else K('engawa','茶屋一の縁側')
    elif y<Y(28):z=K('garden','茶屋二の坪庭') if x<t else K('wood','台所と雪隠',0) if y<Y(23) else K('tatami','茶屋二')
    elif y<Y(41):z=K('doma','茶屋三の台所') if y<Y(34) else K('doma','茶屋三の前土間') if x<c else K('tatami','茶屋三') if x<d else K('engawa','茶屋三の縁側')
    else:z=K('wood','茶屋四') if x<d else K('engawa','茶屋四の縁側')
  elif r in P.PIER and x>806:z=K('street','桟橋')
  elif x>edge(y)-6:
    if P.blocked(r,q):return ['neighbor','鴨川','鴨川',None,0]
    z=K('garden','浅瀬')
  else:z=K('garden','河原')
  if (r,q) in P.ROCK:return [z[0],z[1],'大石','low',0]
  for k,x0,y0,x1,y1 in P.OBJ():
    if x0<x<x1 and y0<y<y1:return [z[0],z[1],k,'tall' if k in TALL else 'low',0]
  if (r,q)==(29,18):z[4]=0 # AD24（家具のすき間）
  return z
if __name__=='__main__':
  bad=[(r,q) for r in range(58) for q in range(-6,25) if (cell(r,q)[4]==1)==P.blocked(r,q)];print('図面とのちがい',bad)
  H=[cell(r,q-6) if r<58 else ['void','盤の外',None,None,0] for r in range(64) for q in range(31)]
  json.dump({'H':H,'L':[[k,x0+216,y0,x1+216,y1,[[o,(u if abs(x0-x1)<.1 else u+216),(v if abs(x0-x1)<.1 else v+216)] for o,u,v in op]] for k,x0,y0,x1,y1,op in P.L]},open('/tmp/ponto_cells.json','w'),ensure_ascii=False)
