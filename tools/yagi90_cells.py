# 八木邸（1マス90cm）のマスの種類を図面（yagi90_plan）から作り、盤の絵 b4.jpg も書く。python3 tools/yagi90_cells.py && node tools/yagi90_map.js（絵を作らないときは NOART=1）
import json,os,cv2
import yagi90_plan as p,yagi90_art as art
from yagi90_plan import cen,X,Y,I
SH,Q0=art.SH,2;COLS,ROWS=art.COLS,29;VOID=['void','盤の外',None,None,0]
AR={'縁側':('engawa','縁側'),'西の部屋':('tatami','西の部屋'),'奥の間':('tatami','奥の間'),'中の間':('tatami','中の間'),'四の部屋':('tatami','四の部屋'),'土間':('doma','土間'),'脇玄関':('doma','脇玄関'),'内玄関':('tatami','内玄関'),'本玄関':('tatami','本玄関'),'式台':('engawa','式台'),'門':('garden','門'),'北の庭':('garden','北の庭'),'前の庭':('garden','前の庭'),'東の庭':('garden','東の庭'),'西の庭':('garden','西の路地')}
near=lambda x,y:min(((r,q) for r in range(ROWS) for q in range(COLS)),key=lambda t:(cen(*t)[0]-x)**2+(cen(*t)[1]-y)**2)
KAMADO={t for t in((12,3),(13,2),(13,3),(12,2)) if p.Z.get(t)=='土間' and 0}
def f(r,b):
  q=b-Q0;x,y=cen(r,q);z=p.Z.get((r,q));t=lambda ar,n,o=None,h=None,w=0:[ar,n,o,h,w]
  if z:
    ar,n=AR[z]
    if z=='門' and x>X(p.G1-1.6):return t('exit','門',w=1)
    if z=='土間' and Y(13)-2<y<Y(13)+28 and x<X(p.W0)+50:return t('doma','かまど','かまど','low')
    return t(ar,n,w=1)
  if (r,q) in p.OB:k=p.OB[(r,q)];return t('garden','植え込み' if k=='木' else k,'植え込み' if k=='木' else k,'low')
  if I(x,y,p.B0,p.V,p.B1,p.T1):return t('toko','床の間' if y<Y(9.5) else '床脇','床の間' if y<Y(9.5) else '床脇','tall')
  if I(x,y,p.B0,p.T1,p.B1,15):return t('toko','階段（二階へは行かない）','階段（二階へは行かない）','tall')
  if x>X(p.G1):return t('street','坊城通')
  if x>X(p.G0):return t('neighbor','長屋門','長屋門','tall')
  return t('neighbor','西隣の屋根','西隣の屋根','tall')
if __name__=='__main__':
  H=[f(r,b) if r<ROWS and b<COLS else VOID for r in range(64) for b in range(31)]
  L=[]
  for k,a,b,c,d,op in p.L:
    s=k=='g' # 縁側の北：雨戸で閉まっている（壁と同じ）。戸の所だけ通れる
    L.append(['w' if s else k,X(a)+SH,Y(b),X(c)+SH,Y(d),[[t,Y(u),Y(v)] if a==c else [t,X(u)+SH,X(v)+SH] for t,u,v in op]])
  W,HH=int(art.BW),int(art.BH);json.dump({'H':H,'L':L,'W':W,'HH':HH,'cols':COLS,'rows':ROWS},open('/tmp/yagi90_cells.json','w'),ensure_ascii=False)
  if not os.environ.get('NOART'):
    import furubi;im=furubi.roofs(art.build(),art.P,'f4')[:int(HH*art.P),:int(W*art.P)];cv2.imwrite('b4.jpg',cv2.resize(im,(W*3,HH*3),interpolation=cv2.INTER_AREA),[1,88])
  print(W,HH,COLS,ROWS)
