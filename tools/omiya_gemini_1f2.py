# v294：Gemini が描いた近江屋一階の絵（v295 から 3枚目＝屋根なし art/omiya1f_gemini3.jpg。tools/omiya_noroof.py で作る、1664×2496）を盤にする
#  絵の建物の枠（西の壁 x305・東の壁 x1352・北の塀 y115・表の壁 y2140）を、盤の建物の枠（x 211.5〜571.5・y 137.62〜1010.57）に合わせて伸ばす
#  部屋の境は絵から読んだ座標（絵の座標で書く）。二階は階段のマスだけ合わせる
# 使い方：リポジトリ直下で python3 tools/omiya_gemini_1f2.py のあと python3 tools/door_align.py
import json, math, os
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
P = R + 'mapdata_node.js'; M = json.loads(open(P).read()[len('module.exports='):])
IX0, IX1, IY0, IY1 = 305, 1352, 115, 2140
LX0, LX1, LY0, LY1 = 211.5, 571.5, 137.62, 1010.57
fx = lambda ix: LX0 + (ix - IX0) * (LX1 - LX0) / (IX1 - IX0)
fy = lambda iy: LY0 + (iy - IY0) * (LY1 - LY0) / (IY1 - IY0)
HW = 36; S = HW / math.sqrt(3)
def ctr(i): r, c = divmod(i, 20); return 22.5 + c * HW + (HW / 2 if r % 2 else 0), 28.5 + r * 1.5 * S
inb = lambda x, y, b: fx(b[0]) < x < fx(b[2]) and fy(b[1]) < y < fy(b[3])   # b は絵の座標 (x0, y0, x1, y1)
# 絵の座標での境
NW, TORI, NANDO, COL = 765, 528, 640, 1037   # v310：母屋の北の壁は、絵の壁の帯の下の端（M 行と N 行の間）に合わせる
OKU_S, NAKA_S, MISE_N, MISE_S = 1108, 1500, 1748, 1998
DOMA = (1030, 476, IX1, NW); KURA = (503, 115, 838, 528)   # v310：土間の北の壁は絵の壁の下の端（I 行と J 行の間）
ST_S = (735, 1505, 1035, 1660); ST_N = (1180, 960, 1345, 1300)     # 南（中廊下）の階段・北（東の板の間）の階段
OBS = [((325, 1200, 445, 1355), 'かまど'), ((325, 1575, 410, 1655), '井戸'), ((975, 1640, 1032, 1735), '箪笥'), ((1262, 1765, 1345, 1995), '箪笥')]   # v299：東の押入は消した
H = M['f1']['H']
for i in range(840):
  x, y = ctr(i)
  if not (LX0 < x < LX1 and LY0 < y < LY1): continue
  Y = lambda v: y < fy(v); X = lambda v: x < fx(v)
  if Y(NW): h = ['doma', '土間', None, None, 1] if inb(x, y, DOMA) else ['wall', '土蔵', None, 'tall', 0] if inb(x, y, KURA) else ['garden', '裏庭', None, None, 1]
  elif X(TORI): h = ['doma', '通り庭', None, None, 1]
  elif Y(OKU_S): h = ['toko', '納戸', None, None, 0] if X(NANDO) else ['tatami', '奥の間（八畳）', None, None, 1] if X(COL) else ['wood', '板の間', None, None, 1]
  elif Y(NAKA_S): h = ['tatami', '中の間', None, None, 1] if X(COL) else ['wood', '板の間', None, None, 1]
  elif Y(MISE_N): h = ['wood', '中廊下', None, None, 1] if X(COL) else ['wood', '板の間', None, None, 1]
  elif Y(MISE_S): h = ['wood', '店の間', None, None, 1]
  else: h = ['wood', '店の間', None, None, 1] if X(600) else ['doma', '店先の土間', None, None, 1]
  for b, nm in OBS:
    if inb(x, y, b): h = [h[0], h[1], nm, 'low', 0]
  if inb(x, y, ST_S) or inb(x, y, ST_N): h = ['stairs', '階段', None, None, 1]
  H[i] = h
W, SH, D, WI = 'wall', 'shoji', 'door', 'window'
G = []
def hl(k, y, x0, x1): G.append([k, round(fx(x0), 2), round(fy(y), 2), round(fx(x1), 2), round(fy(y), 2)])
def vl(k, x, y0, y1): G.append([k, round(fx(x), 2), round(fy(y0), 2), round(fx(x), 2), round(fy(y1), 2)])
FAR_W, FAR_E = 305 - (211.5 + 40.5) * (IX1 - IX0) / 360, IX1 + (751.5 - 571.5) * (IX1 - IX0) / 360
# 北の塀と裏口・西と東・表
hl(W, IY0, FAR_W, 930); hl(D, IY0, 930, 1070); hl(W, IY0, 1070, FAR_E)
vl(W, IX0, IY0, IY1); vl(W, IX1, IY0, IY1)
hl(W, IY1, FAR_W, 385); hl(D, IY1, 385, 465); hl(W, IY1, 465, 680); hl(D, IY1, 680, 930); hl(WI, IY1, 930, IX1); hl(W, IY1, IX1, FAR_E)
# 土蔵（戸は南）・北東の土間（戸は西と南）
k0, k1, k2, k3 = KURA; vl(W, k0, k1, k3); vl(W, k2, k1, k3); hl(W, k3, k0, 600); hl(D, k3, 600, 730); hl(W, k3, 730, k2)
hl(W, DOMA[1], DOMA[0], IX1); vl(W, DOMA[0], DOMA[1], 520); vl(D, DOMA[0], 520, 620); vl(W, DOMA[0], 620, NW)
# 母屋の北
hl(SH, NW, IX0, TORI); hl(W, NW, TORI, NANDO); hl(D, NW, NANDO, COL);   # v313：通り庭の北は障子、奥の間の北は戸 hl(W, NW, COL, 1105); hl(D, NW, 1105, 1222); hl(W, NW, 1222, IX1)   # v312：土間への戸は N14 の北（上の2辺）
# 通り庭の内側
vl(W, TORI, NW, 1230); vl(SH, TORI, 1230, 1450); vl(W, TORI, 1450, 1595); vl(D, TORI, 1595, 1690); vl(W, TORI, 1690, 1790); vl(SH, TORI, 1790, MISE_S); vl(W, TORI, MISE_S, IY1)
# 納戸・奥の間・中の間
vl(W, NANDO, NW, OKU_S); hl(W, OKU_S, TORI, NANDO); hl(SH, OKU_S, NANDO, 935); hl(W, OKU_S, 935, COL)
hl(W, NAKA_S, TORI, NANDO); hl(SH, NAKA_S, NANDO, 840); hl(W, NAKA_S, 840, COL)
vl(W, COL, NW, 790); vl(SH, COL, 790, 1000); vl(W, COL, 1000, 1240); vl(SH, COL, 1240, 1450); vl(W, COL, 1450, MISE_N)
# 店の間の北
hl(W, MISE_N, TORI, 720); hl(D, MISE_N, 720, 790); hl(W, MISE_N, 790, COL); hl(D, MISE_N, COL, 1150); hl(SH, MISE_N, 1150, 1225); hl(W, MISE_N, 1225, IX1)   # v309：AB14 の北は障子
# 店の間と店先の土間：帳場格子・店先の仕切り
hl(WI, MISE_S, 925, 1140); vl(W, 925, MISE_S, IY1)
M['f1']['H'] = H; M['f1']['G'] = G; M['f1']['GO'] = [0] * len(G)
keep = {i for i in range(840) if H[i] and H[i][0] == 'stairs'}
H2 = M['f2']['H']
for i, h in enumerate(H2):
  if h and h[0] == 'stairs' and i not in keep: H2[i] = ['wood', '板の間', None, None, 1]
for i in keep: H2[i] = ['stairs', '階段', None, None, 1]
js = json.dumps(M, ensure_ascii=False, separators=(',', ':'))
open(P, 'w').write('module.exports=' + js); open(R + 'mapdata.js', 'w').write('const MAPDATA=' + js + ';')
# 盤の絵：元の盤（art/b1_v287.jpg）の上に、絵の建物（北の塀・表の格子ごと）を貼る
K = 1146 / 764; base = Image.open(R + 'art/b1_v287.jpg').convert('RGB'); g = Image.open(R + 'art/omiya1f_night_lit.jpg').convert('RGB')
cx0, cy0, cx1, cy1 = 299, 102, 1359, 2338   # v298：まわり（両隣の屋根・境内・通り）は Gemini のまわりの絵 art/omiya_surround_src.jpg（盤と同じ比率）。建物だけ上から貼る
base = Image.open(R + 'art/omiya_surround_night_src.jpg').convert('RGB').resize((1146, 1997), Image.LANCZOS)
part = g.crop((cx0, cy0, cx1, cy1)).resize((round((fx(cx1) - fx(cx0)) * K), round((fy(cy1) - fy(cy0)) * K)), Image.LANCZOS)
base.paste(part, (round(fx(cx0) * K), round(fy(cy0) * K))); base.save(R + 'b1.jpg', quality=90)
print('ok', len(G), 'lines; stairs', sorted(keep))
