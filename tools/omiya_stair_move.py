# v299：奥の階段（東の板の間）を北へ 4 マス（約2畳）ずらす。あいた所は、すぐ北の板の間を縦に伸ばして敷く（板は縦目なので継ぎ目が出ない）
# 使い方：python3 tools/omiya_stair_move.py 元の絵 出力 階（1 か 2） 向き（keep・flip・rot）
import sys
from PIL import Image
SH = round(4 * 1.5 * 36 / 3 ** .5 * (2140 - 115) / (1010.57 - 137.62))   # 4マスぶん（絵の座標）
src, out, fl, mode = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
im = Image.open(src).convert('RGB')
box = (1172, 1058, 1342, 1525) if fl == '1' else (1172, 1140, 1342, 1520)   # 一階は上の手すりの柱まで入れる
x0, y0, x1, y1 = box
st = im.crop(box)
if mode == 'flip': st = st.transpose(Image.FLIP_TOP_BOTTOM)
if mode == 'rot': st = st.transpose(Image.ROTATE_180)
floor = im.crop((x0, 890, x1, 1052)).resize((x1 - x0, y1 - y0), Image.LANCZOS)
closet = im.crop((1228, 715, 1352, 884))   # 北東の押入（階段の端がかぶるので、あとで戻す）
im.paste(floor, (x0, y0)); off = (1220 - y0) if (fl == '1' and mode != 'keep') else 0   # 逆にするときは、段の所が同じ場所に来るように
im.paste(st, (x0, y0 - SH + off)); im.paste(closet, (1228, 715)); im.save(out, quality=92)
print('ok', SH)
