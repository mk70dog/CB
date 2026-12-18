# 近江屋の盤を Gemini に描き直してもらうための見本（平面図）。一階・二階を同じ大きさ・同じ位置で描く（ズレなし）
# 使い方：python3 src/sample/omiya_plan.py 出力フォルダ
#  マスの種類（mapdata の H）で色を塗り、壁・襖・戸・窓（G）を線で描く。部屋の色は「線で囲まれた所ごとに、いちばん多いマスの種類」
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))) + '/'
OUT = sys.argv[1] if len(sys.argv) > 1 else '/tmp'
M = json.loads(open(R + 'mapdata_node.js').read()[len('module.exports='):])
K = 1.5; W, H = int(764 * K), int(1332 * K); HW = 36; S = HW / math.sqrt(3); OX, OY = 22.5, 28.5
FB = '/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc'; f = lambda n: ImageFont.truetype(FB, n, index=0)
def ctr(i): r, c = divmod(i, 20); return OX + c * HW + (HW / 2 if r % 2 else 0), OY + r * 1.5 * S
COL = {'tatami': (196, 214, 140), 'wood': (214, 170, 110), 'doma': (222, 206, 172), 'garden': (150, 190, 130), 'stairs': (150, 90, 50), 'street': (232, 222, 200),
       'roof': (150, 150, 155), 'neighbor': (245, 242, 235), 'toko': (120, 110, 100), 'engawa': (200, 160, 100), 'wall': (90, 90, 90)}
LN = {'wall': ((25, 20, 15), 10), 'shoji': ((60, 60, 60), 4), 'door': ((180, 90, 20), 6), 'window': ((90, 90, 90), 4)}
# v291 の見本：一階の坪庭の東（二階の廊下・縁の下）は中廊下（板の間）にして、二階とのズレをなくす
FIX1 = {r * 20 + c: ['wood', '中廊下', None, None, 1] for r in (20, 21, 22) for c in range(int(os.environ.get('LAND', 10)), 16)}  # LAND：中廊下の西の端（階段を東へ寄せたら、西の上がり口も板の間に）
STAIR_N = [(16, 14), (16, 15), (17, 14), (18, 14), (18, 15), (19, 14)]   # 北の階段：一階は北から入り、二階の南の口へ
STAIR_S = json.loads(os.environ['STS']) if os.environ.get('STS') else [(20, 8), (20, 9), (20, 10), (21, 7), (21, 8), (21, 9)]  # 南の階段：一階は西から入り、二階の東の口へ
# 物干しを一階の土間の上へ（v291 の見本 C 案のあと、ダルマさん）：二階の物干し（裏庭の上）を消し、土間の上の縁を物干しに。手すり（窓の線）も移す
if os.environ.get('MONO'):
  H2 = M['f2']['H']; H1 = M['f1']['H']
  for i, h in enumerate(H2):
    if h and h[1] == '物干し': H2[i] = ['neighbor', '下（地面）', None, None, 0]
    if H1[i] and H1[i][1] == '土間' and h and h[1] == '縁': H2[i] = ['engawa', '物干し', None, None, 1]
  G2 = [g for k, g in enumerate(M['f2']['G']) if not (g[0] in ('window', 'shoji') and max(g[2], g[4]) <= 263 and max(g[1], g[3]) > 460) and not (g[0] == 'wall' and g[1] == 463.5 and g[2] == 262.27 and g[4] == 355.86)]
  G2 += [['window', 463.5, 262.27, 463.5, 355.86], ['window', 463.5, 262.27, 571.5, 262.27], ['shoji', 463.5, 355.86, 571.5, 355.86]]
  M['f2']['G'] = G2
# 土蔵を縦横1マス小さくして、1マス東へ（ダルマさん）：x 247.5〜391.5・y 168.8〜324.68 → x 283.5〜391.5・y 168.8〜293.5。戸は南の真ん中に1マス
if os.environ.get('KURA'):
  x0, x1, y0, y1 = 283.5, 391.5, 168.8, 293.5
  inside = lambda i: x0 < ctr(i)[0] < x1 and y0 < ctr(i)[1] < y1
  for i, h in enumerate(M['f1']['H']):
    if h and h[1] == '土蔵' and not inside(i): M['f1']['H'][i] = ['garden', '裏庭', None, None, 1]
    elif inside(i) and h and h[1] != '土蔵': M['f1']['H'][i] = ['wood', '土蔵', None, None, 1]
  M['f1']['H'][6 * 20 + 10] = ['wood', '土蔵', '長持', 'low', 0]
  for i, h in enumerate(M['f2']['H']):
    if h and h[1] == '土蔵の屋根' and not inside(i): M['f2']['H'][i] = ['neighbor', '下（地面）', None, None, 0]
    elif inside(i): M['f2']['H'][i] = ['roof', '土蔵の屋根', None, None, 1]
  old = lambda g: 240 < min(g[1], g[3]) and max(g[1], g[3]) < 400 and 160 < min(g[2], g[4]) and max(g[2], g[4]) < 330
  M['f1']['G'] = [g for g in M['f1']['G'] if not old(g)] + [['wall', x0, y0, x1, y0], ['wall', x0, y0, x0, y1], ['wall', x1, y0, x1, y1], ['wall', x0, y1, 319.5, y1], ['door', 319.5, y1, 355.5, y1], ['wall', 355.5, y1, x1, y1]]
  M['f2']['G'] = [g for g in M['f2']['G'] if not old(g)] + [['window', x0, y0, x1, y0], ['window', x0, y0, x0, y1], ['window', x1, y0, x1, y1], ['window', x0, y1, x1, y1]]
  # 土蔵の裏の裏口（北の塀の戸）を1マス西へ：x 355.5〜391.5 → 319.5〜355.5
  G1 = []
  for g in M['f1']['G']:
    if g[2] == g[4] == 137.62:
      if g[0] == 'door': g = ['door', 319.5, 137.62, 355.5, 137.62]
      elif g[3] == 355.5: g = ['wall', g[1], 137.62, 319.5, 137.62]
      elif g[1] == 391.5: g = ['wall', 355.5, 137.62, g[3], 137.62]
    G1.append(g)
  M['f1']['G'] = G1
def plan(fk, fix, title):
  Hh = [list(h) if h else None for h in M[fk]['H']]
  for i, h in fix.items():
    if Hh[i] and Hh[i][0] != 'stairs': Hh[i] = h
  keep = {r * 20 + c for r, c in STAIR_N + STAIR_S}
  for i, h in enumerate(Hh):  # 前の階段の場所は床に（一階は中廊下・二階は板の間）
    if h and h[0] == 'stairs' and i not in keep: Hh[i] = ['wood', '中廊下' if fk == 'f1' else '板の間', None, None, 1]
    if fk == 'f1' and h and h[0] == 'garden' and 20 <= i // 20 <= 22 and 7 <= i % 20 <= 9: Hh[i] = ['wood', '中廊下', None, None, 1]
  for r, c in STAIR_N + STAIR_S: Hh[r * 20 + c] = ['stairs', '階段', None, None, 1]
  lines = Image.new('L', (W, H), 0); dl = ImageDraw.Draw(lines)
  for g in M[fk]['G']: dl.line([(g[1] * K, g[2] * K), (g[3] * K, g[4] * K)], fill=255, width=5)
  lab, n = ndimage.label(np.array(lines) == 0)
  vote = {}
  for i, h in enumerate(Hh):
    if not h: continue
    x, y = ctr(i); L = lab[min(H - 1, int(y * K)), min(W - 1, int(x * K))]
    if L: vote.setdefault(L, {}); key = h[0] if h[4] or h[0] in ('toko', 'roof') else 'wall'; vote[L][key] = vote[L].get(key, 0) + 1
  img = np.zeros((H, W, 3), np.uint8) + 245
  # 線で囲まれた所ごとに多数決。ただし囲いが大きい（外の空き地など）所はマスごとに塗る
  hexcol = np.zeros((H, W, 3), np.uint8); hc = Image.new('RGB', (W, H), (245, 242, 235)); dh = ImageDraw.Draw(hc)
  for i, h in enumerate(Hh):
    if not h: continue
    x, y = ctr(i); key = h[0] if h[4] or h[0] in ('toko', 'roof') else 'wall'
    dh.polygon([((x + S * 1.03 * math.cos(math.radians(60 * k + 30))) * K, (y + S * 1.03 * math.sin(math.radians(60 * k + 30))) * K) for k in range(6)], fill=COL.get(key, (200, 200, 200)))
  hexcol = np.array(hc)
  sizes = ndimage.sum(np.ones_like(lab), lab, range(n + 1))
  for L, v in vote.items():
    if sizes[L] > 60000: continue
    k = max(v, key=v.get); img[lab == L] = COL.get(k, (200, 200, 200))
  big = np.isin(lab, [L for L in range(1, n + 1) if L not in vote or sizes[L] > 60000]) | (lab == 0)
  img[big] = hexcol[big]
  im = Image.fromarray(img); d = ImageDraw.Draw(im)
  # 畳の目・板の目
  for i, h in enumerate(Hh):
    if not h: continue
    x, y = ctr(i)
  for g in M[fk]['G']:
    c, w = LN.get(g[0], LN['wall']); d.line([(g[1] * K, g[2] * K), (g[3] * K, g[4] * K)], fill=c, width=w)
  # 階段：段の線と上る向きの矢印
  for cells, up in ((STAIR_N, (0, 1)), (STAIR_S, (1, 0))):
    pts = [ctr(r * 20 + c) for r, c in cells]; x0, x1 = min(p[0] for p in pts) - S * .8, max(p[0] for p in pts) + S * .8; y0, y1 = min(p[1] for p in pts) - S * .9, max(p[1] for p in pts) + S * .9
    d.rectangle((x0 * K, y0 * K, x1 * K, y1 * K), fill=COL['stairs'], outline=(25, 20, 15), width=6)
    if up[1]: [d.line((x0 * K, (y0 + t) * K, x1 * K, (y0 + t) * K), fill=(70, 40, 20), width=3) for t in np.arange(8, y1 - y0, 9)]
    else: [d.line(((x0 + t) * K, y0 * K, (x0 + t) * K, y1 * K), fill=(70, 40, 20), width=3) for t in np.arange(8, x1 - x0, 9)]
  # 部屋の名前
  names = {}
  for i, h in enumerate(Hh):
    if h and h[1] and h[0] not in ('neighbor', 'street', 'toko') and h[0] != 'stairs': names.setdefault(h[1], []).append(i)
  for nm, ids in names.items():
    if len(ids) < 3: continue
    x = sum(ctr(i)[0] for i in ids) / len(ids) * K; y = sum(ctr(i)[1] for i in ids) / len(ids) * K
    d.text((x, y), nm, font=f(30), fill=(25, 20, 15), anchor='mm', stroke_width=5, stroke_fill=(255, 252, 240))
  for cells, nm in ((STAIR_N, '北の階段'), (STAIR_S, '南の階段')):
    pts = [ctr(r * 20 + c) for r, c in cells]; x = sum(p[0] for p in pts) / len(pts) * K; y = sum(p[1] for p in pts) / len(pts) * K
    d.text((x, y), nm, font=f(26), fill=(255, 250, 240), anchor='mm', stroke_width=5, stroke_fill=(60, 30, 10))
  return im
def arrow(d, x, y, ang, lab):
  a = math.radians(ang); L = 46; tx, ty = x + L * math.cos(a), y + L * math.sin(a)
  d.line((x, y, tx, ty), fill=(200, 20, 20), width=9); d.polygon([(tx + 18 * math.cos(a), ty + 18 * math.sin(a)), (tx + 16 * math.cos(a + 2.3), ty + 16 * math.sin(a + 2.3)), (tx + 16 * math.cos(a - 2.3), ty + 16 * math.sin(a - 2.3))], fill=(200, 20, 20))
  d.text((x - 10 * math.cos(a), y - 10 * math.sin(a)), lab, font=f(24), fill=(200, 20, 20), anchor='mm', stroke_width=4, stroke_fill=(255, 255, 255))
p1 = plan('f1', FIX1, '一階'); p2 = plan('f2', {}, '二階')
d1, d2 = ImageDraw.Draw(p1), ImageDraw.Draw(p2)
cx_, cy_ = ctr(15 * 20 + 14); arrow(d1, cx_ * K + 30, (cy_ - 30) * K, 90, '入口')   # 北の階段：一階は北から
w0 = min(STAIR_S, key=lambda rc: ctr(rc[0] * 20 + rc[1])[0] - rc[0] * .01); cx_, cy_ = ctr(w0[0] * 20 + w0[1]); arrow(d1, (cx_ - 60) * K, cy_ * K, 0, '入口')        # 南の階段：一階は西から
cx_, cy_ = ctr(20 * 20 + 15); arrow(d2, cx_ * K + 30, (cy_ + 40) * K, -90, '出口')     # 北の階段：二階は南へ
e0 = max(STAIR_S, key=lambda rc: ctr(rc[0] * 20 + rc[1])[0]); cx_, cy_ = ctr(e0[0] * 20 + e0[1] + 1); arrow(d2, (cx_ + 30) * K, cy_ * K - 10, 180, '出口')     # 南の階段：二階は東へ
p1.save(OUT + '/omiya_plan_1F.png'); p2.save(OUT + '/omiya_plan_2F.png')
both = Image.new('RGB', (W * 2 + 40, H + 90), (255, 255, 255)); dd = ImageDraw.Draw(both)
both.paste(p1, (0, 90)); both.paste(p2, (W + 40, 90)); dd.text((W // 2, 45), '一階', font=f(54), fill=(0, 0, 0), anchor='mm'); dd.text((W + 40 + W // 2, 45), '二階', font=f(54), fill=(0, 0, 0), anchor='mm')
both.save(OUT + '/omiya_plan_both.png'); print('ok')
