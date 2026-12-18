# v299：二階の奥の階段の穴を、一階の新しい階段（絵の y 960〜1300）の真上に移す。北ほど深く見えるように上下を逆にする
# 使い方：python3 tools/omiya_stair_2f.py 元の二階の絵 出力
import sys
from PIL import Image
im = Image.open(sys.argv[1]).convert('RGB')
x0, x1 = 1172, 1342
st = im.crop((x0, 1185, x1, 1520)).transpose(Image.FLIP_TOP_BOTTOM)
floor = im.crop((x0, 890, x1, 1052)).resize((x1 - x0, 1525 - 1170), Image.LANCZOS)
im.paste(floor, (x0, 1170)); im.paste(st, (x0, 960)); im.save(sys.argv[2], quality=92); print('ok')
