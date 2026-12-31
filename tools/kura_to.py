# v919（ダルマさん 2026-12-31 21:58「扉が開いていないマスから土蔵に入ってきた」→ 22:02「ok」）：近江屋の一階 b1.jpg の土蔵の戸の口を、
# 決まり（x310.5〜382.5 の2マス）に合わせて右へ半マス広げる。furubi.py の last() が、b1.jpg を作ったあとに呼ぶ。
# もう広げた絵にもう一度かけない（python3 tools/kura_to.py は、右の柱の場所を見て、広げてあれば何もしない）
from PIL import Image
def run(f='b1.jpg'):
  im=Image.open(f);q=im.quantization;im=im.convert('RGB');X0,Y0,D=750,1440,52 # 盤の座標 (250,480)×3、ずらす幅（絵の点）
  if sum(im.getpixel((X0+375,Y0+188)))<240:print('もう広げてある');return # 白い壁の上の点。板なら暗い
  src=im.copy()
  def cp(a,b,y0,y1,c,d):s=src.crop((X0+a,Y0+y0,X0+b,Y0+y1));im.paste(s.resize((d-c,y1-y0),Image.LANCZOS) if d-c!=b-a else s,(X0+c,Y0+y0))
  cp(332,372,172,231,332+D,372+D);cp(270,332,172,231,270,332+D) # 右の柱・戸の板
  cp(318,404,231,264,318+D,404+D);cp(225,318,231,264,225,318+D) # 地面の影（壁の分・戸の分）
  im.save(f,qtables=q,subsampling=0 if f.endswith('.png') else 2);print('広げた',f)
if __name__=='__main__':
  import sys;run(*sys.argv[1:2])
