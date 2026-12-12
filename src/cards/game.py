import sys;sys.argv=['x']
exec(open('v.py').read().split("html='<html>")[0])
from PIL import ImageOps
cells.append(ImageOps.mirror(cells[16]))  # 24: 左向き用
cells.append(ImageOps.mirror(cells[11]))  # 25: 左へ回る用
def C2(i,n,sub,t,sp):
  s=C(i,n,sub,t,sp,'')
  fs=min(92,int(368/len(n)))
  import re
  if sub:
    s=re.sub(r'<text x="60" y="560"[^>]*>[^<]*</text>','',s)
    sf=min(62,int(330/len(sub)))
    s+=f'<text x="{326-fs+2-sf//2-6}" y="50" font-family="Noto Serif CJK JP,serif" font-size="{sf}" font-weight="900" fill="#a3201a" writing-mode="vertical-rl" stroke="#efe2c2" stroke-width="9" paint-order="stroke">{sub}</text>'
  return s.replace('font-size="92" font-weight="900" fill="#14100b"',f'font-size="{fs}" font-weight="900" fill="#14100b"').replace('font-size="78" font-weight="900" fill="#14100b"',f'font-size="{fs}" font-weight="900" fill="#14100b"')
L=[(0,'構える','上段',1,4),(1,'構える','中段',1,4),(2,'構える','下段',1,4),(3,'斬る','面',2,3),(4,'斬る','袈裟',2,3),(5,'斬る','逆袈裟',2,3),(6,'斬る','胴',2,3),(7,'斬る','小手',2,3),
(8,'突き','',1,2),(9,'受け止める','',1,1),(10,'払う','',1,1),(11,'かわす','',1,2),(12,'下がる','',1,2),(13,'前へ','すり足',1,4),(14,'走る','',1,2),(15,'後ろへ','',1,4),(16,'右を向く','',1,3),(17,'振り返る','',2,4),
(18,'階段','',2,4),(19,'刀を取る','',2,4),(20,'待つ','',1,5),(21,'居合','',2,2),(22,'伏せる','',1,4),(23,'気攻め','',1,2),(18,'階段','駆ける',2,4),(18,'階段','用心して',3,4),(24,'左を向く','',1,3),(8,'踏み込む','',2,3),(10,'返す','後の先',1,1),(11,'右へ回る','',1,3),(25,'左へ回る','',1,3)]
import os
os.makedirs('out',exist_ok=True)
for k,(c,n,sub,t,sp) in enumerate(L):
  open(f'out/k{k:02d}.svg','w').write('<svg xmlns="http://www.w3.org/2000/svg" width="400" height="580" viewBox="0 0 400 580">'+C2(c,n,sub,t,sp)+'</svg>')
