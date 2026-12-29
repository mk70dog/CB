# 長屋の盤（f20＝階19・1マス90cm・20列×34段）のマスと壁を図面（nagaya90_plan）から作る。python3 tools/nagaya90_cells.py && node tools/nagaya90_map.js && python3 tools/nagaya90_cells.py art
import json,sys
import nagaya90_plan as p
def cells():
  H=[]
  for r in range(64):
    for q in range(31):
      z=p.zone(r,q) if r<p.ROWS and q<p.COLS else None;o=p.OB.get((r,q)) if r<p.ROWS and q<p.COLS else None
      if r>=p.ROWS or q>=p.COLS:H.append(['void','盤の外',None,None,0]);continue
      if o:
        x,y=p.cen(r,q);a='doma' if o[0]=='かまど' else 'street';H.append([a,o[0],o[0],o[1],0]);continue
      if not z:H.append(['neighbor','まわりの家','まわりの家','tall',0]);continue
      nm=z
      if z[0] in 'lr' and z[1:2].isdigit():
        k=int(z[1]);s='左' if z[0]=='l' else '右';n=z[2:]
        nm=n.replace('空き家',f'{s}の{"奥" if k==0 else "中" if k==2 else "手前"}の空き家').replace('お蝶','お蝶の家',1).replace('桶屋','桶屋の家',1).replace('婆さん','婆さんの家',1).replace('大工','大工の家',1).replace('戸面と母屋木','戸面と母屋木の家',1)
        a='doma' if n.endswith('土間') else 'tatami'
      else:a='street'
      H.append([a,nm,None,None,1])
  L=[(k,p.X(a),p.Y(b),p.X(c),p.Y(d),[(t,p.Y(s) if a==c else p.X(s),p.Y(e) if a==c else p.X(e)) for t,s,e in op]) for k,a,b,c,d,op in p.L]
  json.dump({'L':L,'H':H,'cols':p.COLS,'rows':p.ROWS,'W':p.W,'HH':p.H},open('/tmp/nagaya90_cells.json','w'),ensure_ascii=False)
def art(d='.'):
  import cv2,furubi as FB
  C=cv2.imread('art/nagaya90_src.jpg');P=C.shape[1]/p.W;C=FB.fin(FB.age(C,P,'f20'),P,'f20');cv2.imwrite('/tmp/b22.png',cv2.resize(C,(1664,round(p.H*1664/p.W))));import zaimoku,dogubako;zaimoku.run('/tmp/b22.png','/tmp/b22z.png','ア');dogubako.run('/tmp/b22z.png','/tmp/b22y.png');import yoru_nagaya;yoru_nagaya.run('/tmp/b22y.png',f'{d}/b22.jpg','イ') # 大工の家の材木（v838）と道具箱（v839）、夜の明るさ（v843）
if __name__=='__main__':art(*sys.argv[2:3]) if sys.argv[1:2]==['art'] else cells()
