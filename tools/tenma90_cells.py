# 天満屋（1マス90cm）のマスの種類を図面（tenma90_plan）から作り、盤の絵 b20.jpg（一階）・b21.jpg（二階）も書く。
# python3 tools/tenma90_cells.py && node tools/tenma90_map.js（絵を作らないときは NOART=1）
import json,os
import tenma90_plan as p
from tenma90_plan import cen,X,Y,E,BW,BH,COLS,ROWS,zone,I
VOID=['void','盤の外',None,None,0]
AR={'裏の路地':'street','油小路通':'street','裏庭':'garden','中庭':'garden','土蔵':'doma','通り土間':'doma','玄関の土間':'doma','奥の縁側':'wood','渡り廊下':'wood','板の間':'wood','店の間':'wood','踊り場':'wood','奥の棟の屋根':'roof','渡り廊下の屋根':'roof'}
NM=[{'奥の八畳':'奥座敷','板の間':'一階の板の間'},{'奥の八畳':'二階の奥の八畳','手前の八畳':'二階の手前の八畳','板の間':'二階の板の間'}]
MAKI=lambda x,y:X(8.6)<x<X(11.6) and Y(8.6)<y<Y(9.9) # 積んだ薪：裏庭と奥の棟の屋根をつなぐ段（近江屋の樽と同じ扱い）
def f(fl,r,q):
  x,y=cen(r,q);z=zone(fl,r,q);t=lambda ar,n,o=None,h=None,w=0:[ar,n,o,h,w]
  if MAKI(x,y):return t('stairs','積んだ薪','積んだ薪',w=fl)
  if z=='池':return t('garden','池','池')
  if z:return t('stairs','階段','階段',w=fl) if z.startswith('階段') else t(AR.get(z,'tatami'),NM[fl].get(z,z),w=1)
  if fl==0:
    if (r,q) in p.OB:
      k=p.OB[(r,q)];return t('garden' if k in('石灯籠',) else 'wood' if k in('帳場','床の間') else 'doma',k,k,'tall' if k=='厠' else 'low')
    if I(x,y,0,12,3,16):return t('neighbor','床の間','床の間','low')
    if I(x,y,11,16,14,19):return t('neighbor','押入','押入','tall')
  else:
    if I(x,y,5,19,14,26):return t('neighbor','中庭（下）') # 見通せるが、入れない（窓からは一階へ下りる）
    if I(x,y,14,26,E,36):return t('neighbor','吹き抜け')
    if I(x,y,0,3,E,10):return t('neighbor','裏庭（下）')
    if I(x,y,14,10,E,26) or I(x,y,0,36,E,39.2):return t('neighbor','下の屋根','下の屋根')
    if y<Y(3) or y>Y(39):return t('neighbor','通り（下）')
  return t('neighbor','隣の家','隣の家','tall')
if __name__=='__main__':
  D={'W':int(BW),'HH':int(BH),'cols':COLS,'rows':ROWS}
  for fl in(0,1):
    D[f'H{fl}']=[f(fl,r,b) if r<ROWS and b<COLS else VOID for r in range(64) for b in range(31)]
    D[f'L{fl}']=[[k,a,b,c,d,[list(o) for o in op]] for k,a,b,c,d,op in (p.o.L1 if fl==0 else p.o.L2)]
    print('薪','一二'[fl],[(r,b,cen(r,b)) for r in range(64) for b in range(31) if D[f'H{fl}'][r*31+b][1]=='積んだ薪'])
  json.dump(D,open('/tmp/tenma90_cells.json','w'),ensure_ascii=False)
  if not os.environ.get('NOART'):
    import tenma90_art as art;art.save('.')
