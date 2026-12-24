# 池田屋（1マス90cm）のマスの種類を図面（ikeda90_plan）から作り、盤の絵 b17.jpg（一階）・b18.jpg（二階）も書く。
# python3 tools/ikeda90_cells.py && node tools/ikeda90_map.js（絵を作らないときは NOART=1）
import json,os,cv2
import ikeda90_plan as p
from ikeda90_plan import cen,X,Y,E,BW,BH,COLS,ROWS,zone,I
VOID=['void','盤の外',None,None,0]
AR={'裏庭':'garden','中庭':'garden','裏の通り':'street','三条通':'street','奥の土間':'doma','通り土間':'doma','玄関の土間':'doma','調理場':'wood','帳場':'wood','廊下':'wood','奥の縁側':'wood','縁側':'wood','奥の踊り場':'wood','表の踊り場':'wood','北の板の間':'wood','南の板の間':'wood'}
NM={1:{'廊下':'二階の廊下','縁側':'二階の縁側','奥の八畳':'奥の二階の八畳','奥の四畳':'奥の二階の四畳','表の六畳':'表の二階の六畳','表の八畳':'表の二階の八畳','表の四畳':'表の二階の四畳'},0:{'奥の八畳':'奥の間（八畳）','奥の三畳':'奥の三畳'}}
def f(fl,r,q):
  x,y=cen(r,q);z=zone(fl,r,q);t=lambda ar,n,o=None,h=None,w=0:[ar,n,o,h,w]
  if z:
    if z.startswith('階段'):return t('stairs','階段','階段',w=fl)
    return t(AR.get(z,'tatami'),NM[fl].get(z,z),w=1)
  if fl==0 and (r,q) in p.OB:
    k=p.OB[(r,q)];ar='garden' if k in('井戸','石灯籠','手水鉢','厠') and k!='厠' or (k=='厠' and y>Y(24)) else 'wood' if k=='まな板' else 'doma';return t(ar,k,k,'tall' if k=='厠' else 'low')
  if fl==0:
    if I(x,y,17,13,E,16):return t('neighbor','厠','厠','tall')
    if I(x,y,0,9,3,22) or I(x,y,0,33,3,39):return t('neighbor','押入','押入','tall')
  else:
    if I(x,y,0,9,3,14) or I(x,y,16,33,E,38):return t('neighbor','押入','押入','tall')
    if I(x,y,0,24,11,28) or I(x,y,15,24,E,28):return t('neighbor','中庭（下）') # 見通せるが、入れない
    if I(x,y,15,19,E,33):return t('neighbor','吹き抜け')
    if I(x,y,0,3,E,7):return t('neighbor','裏庭（下）')
    if I(x,y,0,7,E,9) or I(x,y,0,38,E,39):return t('neighbor','下の屋根','下の屋根')
    if y<Y(3) or y>Y(39):return t('neighbor','通り（下）')
  return t('neighbor','隣の家','隣の家','tall')
if __name__=='__main__':
  W,HH=int(BW),int(BH);D={'W':W,'HH':HH,'cols':COLS,'rows':ROWS}
  for fl in(0,1):
    D[f'H{fl}']=[f(fl,r,b) if r<ROWS and b<COLS else VOID for r in range(64) for b in range(31)]
    D[f'L{fl}']=[[k,a,b,c,d,[list(o) for o in op]] for k,a,b,c,d,op in (p.o.L1 if fl==0 else p.o.L2)]
  json.dump(D,open('/tmp/ikeda90_cells.json','w'),ensure_ascii=False)
  if not os.environ.get('NOART'):
    import ikeda90_art as art
    for n,C in zip(('b17','b18'),art.build()):cv2.imwrite(n+'.jpg',cv2.resize(C[:int(HH*art.P),:int(W*art.P)],(round(W*3.4),round(HH*3.4)),interpolation=cv2.INTER_AREA),[1,88])
  print(W,HH,COLS,ROWS)
