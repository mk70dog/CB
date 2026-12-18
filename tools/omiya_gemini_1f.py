# v292：Gemini が描いた近江屋一階の絵（art/omiya1f_gemini.jpg、1664×2496）を盤にする
#  ・絵の建物の枠（西の壁 x302・東の壁 x1275・北の塀 y125・表の壁 y2135）を、盤の建物の枠（x 211.5〜571.5・y 137.62〜1010.57）に合わせて伸ばして貼る
#  ・部屋の境は絵から読んだ座標（下の IMG_*）。マスの種類と壁・襖・戸の線（mapdata の f1 の H・G）を作り直す
#  ・二階は、階段のマスだけ合わせる（二階の間取りは次の作業）
# 使い方：リポジトリ直下で python3 tools/omiya_gemini_1f.py（何度かけても同じ。元の盤の絵は art/b1_v287.jpg）
import json, math, os
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
P = R + 'mapdata_node.js'; M = json.loads(open(P).read()[len('module.exports='):])
IX0, IX1, IY0, IY1 = 302, 1275, 125, 2135          # 絵の建物の枠
LX0, LX1, LY0, LY1 = 211.5, 571.5, 137.62, 1010.57  # 盤の建物の枠
fx = lambda ix: LX0 + (ix - IX0) * (LX1 - LX0) / (IX1 - IX0)
fy = lambda iy: LY0 + (iy - IY0) * (LY1 - LY0) / (IY1 - IY0)
HW = 36; S = HW / math.sqrt(3)
def ctr(i): r, c = divmod(i, 20); return 22.5 + c * HW + (HW / 2 if r % 2 else 0), 28.5 + r * 1.5 * S
# 絵から読んだ境（絵の座標）
NW = fy(712)          # 母屋の北の壁
TORI = fx(535)        # 通り庭の内側の壁
NANDO = fx(640)       # 納戸の東
COL = fx(1040)        # 畳の間と東の板の間の境
OKU_S = fy(1110)      # 奥の間の南
NAKA_S = fy(1500)     # 中の間の南
MISE_N = fy(1745)     # 店の間の北
MISE_S = fy(1995)     # 店の間の南（店先の土間との境）
DOMA = (fx(1035), fy(435), LX1, NW)                  # 北東の土間
KURA = (fx(500), fy(110), fx(840), fy(520))           # 土蔵（入れない）
STAIR_N = [(18, 15), (19, 14), (20, 15), (21, 14), (22, 15)]   # 北の階段（一階は北から入る）
STAIR_S = [(23, 10), (23, 11), (23, 12), (24, 10), (24, 11), (24, 12)]  # 南の階段（一階は西から入る）
OBS = [((222, 576, 266, 641), 'かまど'), ((222, 765, 262, 804), '井戸'), ((460, 795, 481, 832), '箪笥')]  # (x0, y0, x1, y1)
inr = lambda x, y, b: b[0] < x < b[2] and b[1] < y < b[3]
H = M['f1']['H']
for i in range(840):
  x, y = ctr(i)
  if not (LX0 < x < LX1 and LY0 < y < LY1): continue
  if y < NW:
    h = ['doma', '土間', None, None, 1] if inr(x, y, DOMA) else ['wall', '土蔵', None, 'tall', 0] if inr(x, y, KURA) else ['garden', '裏庭', None, None, 1]
  elif x < TORI: h = ['doma', '通り庭', None, None, 1]
  elif y < OKU_S: h = ['toko', '納戸', None, None, 0] if x < NANDO else ['tatami', '奥の間（八畳）', None, None, 1] if x < COL else ['wood', '板の間', None, None, 1]
  elif y < NAKA_S: h = ['tatami', '中の間', None, None, 1] if x < COL else ['wood', '板の間', None, None, 1]
  elif y < MISE_N: h = ['wood', '中廊下', None, None, 1] if x < COL else ['wood', '板の間', None, None, 1]
  elif y < MISE_S: h = ['wood', '店の間', None, None, 1]
  else: h = ['doma', '店先の土間', None, None, 1]
  for b, nm in OBS:
    if inr(x, y, b): h = [h[0], h[1], nm, 'low', 0]
  H[i] = h
for r, c in STAIR_N + STAIR_S: H[r * 20 + c] = ['stairs', '階段', None, None, 1]
# 線（盤の座標）。W＝壁・SH＝襖障子・D＝戸・WI＝窓（格子）
W, SH, D, WI = 'wall', 'shoji', 'door', 'window'
G = []
def hl(k, y, x0, x1): G.append([k, round(x0, 2), round(y, 2), round(x1, 2), round(y, 2)])
def vl(k, x, y0, y1): G.append([k, round(x, 2), round(y0, 2), round(x, 2), round(y1, 2)])
# 外まわり：北の塀（裏口）・西と東の壁・表
ura0, ura1 = fx(910), fx(1110)
hl(W, LY0, -40.5, ura0); hl(D, LY0, ura0, ura1); hl(W, LY0, ura1, 751.5)
vl(W, LX0, LY0, LY1); vl(W, LX1, LY0, LY1)
hl(W, LY1, -40.5, fx(390)); hl(D, LY1, fx(390), fx(460)); hl(W, LY1, fx(460), fx(530)); hl(D, LY1, fx(530), fx(660)); hl(WI, LY1, fx(660), LX1); hl(W, LY1, LX1, 751.5)
# 土蔵・北東の土間
k0, k1, k2, k3 = KURA; hl(W, k1, k0, k2); vl(W, k0, k1, k3); vl(W, k2, k1, k3); hl(W, k3, k0, fx(610)); hl(D, k3, fx(610), fx(730)); hl(W, k3, fx(730), k2)
hl(W, DOMA[1], DOMA[0], LX1); vl(W, DOMA[0], DOMA[1], fy(590)); vl(D, DOMA[0], fy(590), fy(650)); vl(W, DOMA[0], fy(650), NW)
# 母屋の北の壁
hl(W, NW, LX0, fx(370)); hl(D, NW, fx(370), fx(470)); hl(W, NW, fx(470), NANDO); hl(SH, NW, NANDO, COL); hl(W, NW, COL, fx(1135)); hl(D, NW, fx(1135), fx(1220)); hl(W, NW, fx(1220), LX1)
# 通り庭の内側
vl(W, TORI, NW, OKU_S); vl(SH, TORI, OKU_S, NAKA_S); vl(W, TORI, NAKA_S, fy(1565)); vl(D, TORI, fy(1565), fy(1615)); vl(W, TORI, fy(1615), MISE_N); vl(SH, TORI, MISE_N, MISE_S); vl(W, TORI, MISE_S, LY1)
# 納戸・奥の間・中の間
vl(W, NANDO, NW, OKU_S)
hl(W, OKU_S, TORI, NANDO); hl(SH, OKU_S, NANDO, fx(930)); hl(W, OKU_S, fx(930), COL)
vl(W, COL, NW, fy(760)); vl(SH, COL, fy(760), fy(1010)); vl(W, COL, fy(1010), fy(1230)); vl(SH, COL, fy(1230), fy(1400)); vl(W, COL, fy(1400), fy(1700)); vl(D, COL, fy(1700), MISE_N)
hl(W, NAKA_S, TORI, fx(640)); hl(SH, NAKA_S, fx(640), fx(840)); hl(W, NAKA_S, fx(840), COL)
# 中廊下・東の板の間と店の間の境
hl(W, MISE_N, TORI, fx(730)); hl(D, MISE_N, fx(730), fx(890)); hl(W, MISE_N, fx(890), COL); hl(D, MISE_N, COL, fx(1150)); hl(W, MISE_N, fx(1150), LX1)
# 店の間と店先の土間：帳場格子（通れないが見える）・店先の仕切り
hl(WI, MISE_S, fx(930), fx(1140)); vl(W, fx(930), MISE_S, LY1)
M['f1']['H'] = H; M['f1']['G'] = G; M['f1']['GO'] = [0] * len(G)
# 二階：階段のマスを合わせる（前の階段のマスは床に）
H2 = M['f2']['H']; keep = {r * 20 + c for r, c in STAIR_N + STAIR_S}
for i, h in enumerate(H2):
  if h and h[0] == 'stairs' and i not in keep: H2[i] = ['wood', '板の間', None, None, 1]
for i in keep: H2[i] = ['stairs', '階段', None, None, 1]
js = json.dumps(M, ensure_ascii=False, separators=(',', ':'))
open(P, 'w').write('module.exports=' + js); open(R + 'mapdata.js', 'w').write('const MAPDATA=' + js + ';')
# 盤の絵：元の盤（art/b1_v287.jpg）の上に、Gemini の絵の建物を貼る（北の塀と表の格子も少し含める）
K = 1146 / 764; base = Image.open(R + 'art/b1_v287.jpg').convert('RGB'); g = Image.open(R + 'art/omiya1f_gemini.jpg').convert('RGB')
cx0, cy0, cx1, cy1 = 290, 95, 1287, 2190
lx0, ly0, lx1, ly1 = fx(cx0), fy(cy0), fx(cx1), fy(cy1)
part = g.crop((cx0, cy0, cx1, cy1)).resize((round((lx1 - lx0) * K), round((ly1 - ly0) * K)), Image.LANCZOS)
base.paste(part, (round(lx0 * K), round(ly0 * K))); base.save(R + 'b1.jpg', quality=90)
print('ok', len(G), 'lines')
