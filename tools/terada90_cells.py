# 寺田屋（1マス90cm）のマスの種類を図面（terada90_plan）から作り、盤の絵 b9.jpg（一階）・b10.jpg（二階）も書く。
# python3 tools/terada90_cells.py && node tools/terada90_map.js && node tools/ikeda90_check.js tera（絵を作らないときは NOART=1）
import json,os,cv2
import terada90_plan as p
from terada90_plan import cen,X,Y,E,BW,BH,COLS,ROWS,zone,I
VOID=['void','盤の外',None,None,0]
AR={'裏庭':'garden','車町通':'street','浜通り':'street','石段':'street','船着き場':'street','裏の家の土間':'doma','裏口の土間':'doma','通り庭':'doma','台所':'doma','店の土間':'doma','風呂場':'wood','板の間':'wood','帳場':'wood','押入':'wood','東の縁':'wood','表の縁':'wood'}
NM={1:{'板の間':'二階の板の間','押入':'押入の中','東の縁':'東の縁側','表の縁':'表の縁側','梅の間':'梅の間（龍馬の部屋）'},0:{'奥の間':'奥の六畳'}}
def f(fl,r,q):
  x,y=cen(r,q);z=zone(fl,r,q);t=lambda ar,n,o=None,h=None,w=0:[ar,n,o,h,w]
  if z:
    if z.startswith('階段'):return t('stairs','階段','階段',w=fl)
    return t(AR.get(z,'tatami'),NM[fl].get(z,z),w=1)
  k=p.OB.get((r+100*fl,q))
  if k:
    if fl==0:return t('garden' if k in('井戸','石灯籠','物置') else 'street' if k in('柳','常夜灯') else 'wood' if k=='風呂' else 'doma',{'風呂':'風呂桶'}.get(k,k),k,'tall' if k in('物置','大黒柱') else 'low')
    return t('neighbor',k,k,'low')
  if y>Y(45):return t('neighbor','石垣' if y<Y(46.4) else '濠川')
  if fl==1:
    if I(x,y,0,34,2.1,39):return t('neighbor','押入の棚','押入の棚','tall')
    if I(x,y,0,12,E,20):return t('neighbor','風呂場の屋根' if I(x,y,10,16,22,20) else '裏庭（下）')
    if y<Y(3) or y>Y(41):return t('neighbor','軒の屋根' if Y(41)<y<Y(42.2) and X(0)<x<X(E) else '通り（下）')
  return t('neighbor','隣の家','隣の家','tall')
if __name__=='__main__':
  W,HH=int(BW),int(BH);D={'W':W,'HH':HH,'cols':COLS,'rows':ROWS}
  for fl in(0,1):
    D[f'H{fl}']=[f(fl,r,b) if r<ROWS and b<COLS else VOID for r in range(64) for b in range(31)]
    D[f'L{fl}']=[[k,a,b,c,d,[list(o) for o in op]] for k,a,b,c,d,op in p.LL[fl]]
  json.dump(D,open('/tmp/terada90_cells.json','w'),ensure_ascii=False)
  G,Z=p.graph();json.dump([[u,v] for u in G for v in G[u]],open('/tmp/ikg_tera.json','w'))
  if not os.environ.get('NOART'):
    import terada90_art as art
    for n,C in zip(('b9','b10'),art.build()):cv2.imwrite(n+'.jpg',cv2.resize(C[:int(HH*art.P),:int(W*art.P)],(round(W*3.4),round(HH*3.4)),interpolation=cv2.INTER_AREA),[1,88])
  print(W,HH,COLS,ROWS)
