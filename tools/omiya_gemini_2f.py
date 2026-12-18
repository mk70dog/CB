# v295：Gemini が描いた近江屋二階の絵（art/omiya2f_gemini.jpg＝omiya2f_gemini_src.jpg から tools/omiya_noroof.py で屋根を外した絵）を盤にする
#  一階（tools/omiya_gemini_1f2.py）と同じ枠合わせ。建物の外（隣の屋根など）はそのまま
#  階段のマスは一階と同じ。龍馬・中岡と小物は奥の八畳（engine.js の scenario0 と PROPS）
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
inb = lambda x, y, b: fx(b[0]) < x < fx(b[2]) and fy(b[1]) < y < fy(b[3])
NW, TORI, TOKO, COL = 765, 528, 640, 1037   # v310：一階と同じく、母屋の北の壁は M 行と N 行の間
OKU_S, ROKU_S, OMO_N, OMO_S = 1128, 1505, 1745, 2021
DECK = (1030, 385, IX1, NW); KURA = (503, 100, 838, 528)
GROUND = ['neighbor', '下（地面）', None, None, 0]
H = M['f2']['H']; H1 = M['f1']['H']
for i in range(840):
  x, y = ctr(i)
  if not (LX0 < x < LX1 and LY0 < y < LY1): continue
  Y = lambda v: y < fy(v); X = lambda v: x < fx(v)
  if Y(NW): h = ['engawa', '物干し', None, None, 1] if inb(x, y, DECK) else ['neighbor', '土蔵', None, 'tall', 0] if inb(x, y, KURA) else GROUND
  elif X(TORI): h = ['neighbor', '吹き抜け（通り庭の上）', None, None, 0]
  elif Y(OKU_S): h = (['toko', '床の間', None, None, 0] if Y(915) else ['toko', '押入', None, None, 0]) if X(TOKO) else ['tatami', '奥の八畳', None, None, 1] if X(COL) else ['wood', '縁', None, None, 1]
  elif Y(ROKU_S): h = ['tatami', '六畳', None, None, 1] if X(COL) else ['wood', '縁', None, None, 1]
  elif Y(OMO_N): h = ['wood', '廊下', None, None, 1] if X(COL) else ['wood', '縁', None, None, 1]
  elif Y(OMO_S): h = ['toko', '床の間', None, None, 0] if X(TOKO) else ['tatami', '表の八畳', None, None, 1]
  else: h = ['toko', '厨子二階（入れない）', None, None, 0]
  if H1[i] and H1[i][0] == 'stairs': h = ['stairs', '階段', None, None, 1]
  H[i] = list(h)
W, SH, D, WI = 'wall', 'shoji', 'door', 'window'
G = []
def hl(k, y, x0, x1): G.append([k, round(fx(x0), 2), round(fy(y), 2), round(fx(x1), 2), round(fy(y), 2)])
def vl(k, x, y0, y1): G.append([k, round(fx(x), 2), round(fy(y0), 2), round(fx(x), 2), round(fy(y1), 2)])
# 外まわり（東の物干しの東は、隣の屋根へ開いたまま）
hl(W, NW, TORI, TOKO); hl(WI, NW, TOKO, COL); hl(W, NW, COL, 1110); hl(D, NW, 1110, 1225); hl(W, NW, 1225, IX1)   # v311：物干しへの戸は N14 の北
vl(W, TORI, NW, IY1); vl(W, IX1, NW, IY1); hl(WI, IY1, TORI, IX1)
hl(WI, DECK[1], DECK[0], IX1); vl(WI, DECK[0], DECK[1], NW)   # 物干しの手すり
# 奥の八畳・床の間・押入
vl(W, TOKO, NW, OKU_S); hl(W, 915, TORI, TOKO)
hl(W, OKU_S, TORI, 732); hl(SH, OKU_S, 732, 934); hl(W, OKU_S, 934, COL)
vl(W, COL, NW, 828); vl(SH, COL, 828, 984); vl(W, COL, 984, 1231);   # v307：Q13 の東は壁 vl(SH, COL, 1231, 1422); vl(W, COL, 1422, ROKU_S)
hl(SH, ROKU_S, TORI, 750); hl(W, ROKU_S, 750, COL)   # v307：W9・W10 の南は障子、W11 から東は壁
# 表の八畳と厨子二階
hl(W, OMO_N, TORI, 732); hl(SH, OMO_N, 732, 907); hl(W, OMO_N, 907, 1050); hl(SH, OMO_N, 1050, 1241); hl(W, OMO_N, 1241, IX1)
vl(W, TOKO, OMO_N, OMO_S)
hl(W, OMO_S, TORI, 732); hl(SH, OMO_S, 732, 902); hl(W, OMO_S, 902, 1072); hl(SH, OMO_S, 1072, 1241); hl(W, OMO_S, 1241, IX1)
M['f2']['H'] = H; M['f2']['G'] = G; M['f2']['GO'] = [0] * len(G)
js = json.dumps(M, ensure_ascii=False, separators=(',', ':'))
open(P, 'w').write('module.exports=' + js); open(R + 'mapdata.js', 'w').write('const MAPDATA=' + js + ';')
K = 1146 / 764; base = Image.open(R + 'art/b2_v287.jpg').convert('RGB'); g = Image.open(R + 'art/omiya2f_night.jpg').convert('RGB')
cx0, cy0, cx1, cy1 = 306, 108, 1352, 2330   # v298：まわり（両隣の屋根・境内・通り）は Gemini のまわりの絵 art/omiya_surround_src.jpg（盤と同じ比率）。建物だけ上から貼る
base = Image.open(R + 'art/omiya_surround_night_src.jpg').convert('RGB').resize((1146, 1997), Image.LANCZOS)
part = g.crop((cx0, cy0, cx1, cy1)).resize((round((fx(cx1) - fx(cx0)) * K), round((fy(cy1) - fy(cy0)) * K)), Image.LANCZOS)
base.paste(part, (round(fx(cx0) * K), round(fy(cy0) * K))); base.save(R + 'b2.jpg', quality=90)
print('ok', len(G))
