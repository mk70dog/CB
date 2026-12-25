# 角屋（1マス90cm）のマスの種類を図面（sumiya90_plan）から作り、盤の絵 b15.jpg（一階）・b11.jpg（二階）も書く。
# python3 tools/sumiya90_cells.py && node tools/sumiya90_map.js && node tools/ikeda90_check.js sumi（絵を作らないときは NOART=1）
import json,os,cv2
import sumiya90_plan as p
from sumiya90_plan import cen,X,Y,BW,BH,COLS,ROWS,zone,I,near
VOID=['void','盤の外',None,None,0];GATE=near(26,2.4)
AR={'裏の道':'street','揚屋町の通り':'street','主庭':'garden','中庭':'garden','坪庭':'garden','前庭':'garden','縁側':'engawa','廊下':'wood','玄関':'wood','板の間':'wood','水屋':'wood','門口':'doma','土間':'doma','露台':'engawa','隠し廊下':'wood','踊り場':'wood'}
NM={'女仕事部屋':'女仕事部屋','松の間　大広間':'松の間','土間':'台所の土間','囲の間':'囲の間'}
def f(fl,r,q):
  x,y=cen(r,q);z=zone(fl,r,q);t=lambda ar,n,o=None,h=None,w=0:[ar,n,o,h,w]
  if z:
    if z[:2]=='階段':return t('stairs','階段','階段',w=fl)
    if fl==0 and z=='裏の道' and r==GATE[0] and abs(q-GATE[1])<=1:return t('exit','裏木戸の外',w=1)
    n=NM.get(z,z)
    if fl==1:n={'水屋':'二階の水屋','板の間':'二階の板の間','廊下':'二階の廊下','踊り場':'表の踊り場' if y>Y(44) else '裏の踊り場'}.get(z,n)
    return t(AR.get(z,'tatami'),n,w=1)
  if fl==0:
    k=p.OB.get((r,q))
    if k:return t('garden' if k in('臥龍松','石灯籠','木') or k=='井戸' and y>Y(43) else 'doma',{'木':'槐の木'}.get(k,k),{'木':'槐の木'}.get(k,k),'tall' if k in('臥龍松','木','大黒柱') else 'low')
    for n,*b in p.BOX:
      if I(x,y,*b):return t('doma' if n in('かまど','流し') else 'tatami',n,n,'low')
    for n,b in zip(('曲木亭','物置','北隣の家','刀掛'),p.ROOF):
      if I(x,y,*b):return t('neighbor',n,n,'tall')
    if I(x,y,43,5,60,14) or I(x,y,36,32,50,37) or I(x,y,33,46,50,56):return t('toko','床の間','床の間','tall')
    if y>Y(60):return t('neighbor','向かいの家','向かいの家','tall')
    return t('neighbor','隣の家','隣の家','tall')
  for a in((44,26,47,32),(12,49,20,50.6),(45,46,50,50)):
    if I(x,y,*a):return t('toko','床の間','床の間','tall')
  if I(x,y,48,50,50,56):return t('toko','押入','押入','tall')
  for n,b in(('松の間の屋根',(32,5,60,26)),('客室の屋根',(36,32,50,37)),('台所の屋根',(0,28,21,43)),('中庭（下）',(36,37,50,44)),('前庭（下）',(0,43,16,47)),('軒の屋根',(0,56,50,57.3)),('物置の屋根',(6,21,14,28))):
    if I(x,y,*b):return t('neighbor',n)
  if I(x,y,0,3,50,32):return t('neighbor','庭（下）')
  return t('neighbor','通り（下）' if y<Y(3) or y>Y(56) else '隣の家')
if __name__=='__main__':
  W,HH=int(BW),int(BH);D={'W':W,'HH':HH,'cols':COLS,'rows':ROWS}
  for fl in(0,1):
    D[f'H{fl}']=[f(fl,r,b) if r<ROWS and b<COLS else VOID for r in range(64) for b in range(31)]
    D[f'L{fl}']=[[k,a,b,c,d,[list(o) for o in op]] for k,a,b,c,d,op in p.LL[fl]]
  json.dump(D,open('/tmp/sumiya90_cells.json','w'),ensure_ascii=False)
  G,Z=p.graph();json.dump([[u,v] for u in G for v in G[u]],open('/tmp/ikg_sumi.json','w'))
  if not os.environ.get('NOART'):
    import sumiya90_art as art
    for n,C in zip(('b15','b11'),art.build()):cv2.imwrite(n+'.jpg',cv2.resize(C[:int(HH*art.P),:int(W*art.P)],(round(W*2.7),round(HH*2.7)),interpolation=cv2.INTER_AREA),[1,88])
  print(W,HH,COLS,ROWS)
  at=lambda f,m,r:'ABCDEFGHIJKLMNOPQRSTUVWXYZ'[0:0]+p.AB(near(m,r)[0])+str(near(m,r)[1]+1)
  print({n:at(*v) for n,v in {'丹波屋':(1,26.5,27),'桂':(1,24,25),'武市':(1,29.5,25.5),'半次郎':(1,24,30),'新兵衛':(1,29.5,29.5),'永倉':(0,6,57),'斎藤':(0,3.8,57.6),'原田':(0,8.2,57.6),'藤堂':(0,26,1),'裏木戸の内':(0,26,4),'刀1':(0,13.3,40.7),'刀2':(0,15.3,40.7),'刀3':(0,14.3,39.8),'刀4':(0,16.3,39.8),'庭a':(0,10,18),'庭b':(0,28,8)}.items()})
