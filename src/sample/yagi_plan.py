# 八木邸の作り直しの見本（間取り図）。盤と同じ大きさ（1146×1997＝盤の座標の1.5倍）。線はマスの縁に合わせる
# 縦の線は x=31.5+18m（どのマスの中心からも離れる）、横の線は行と行のあいだ。戸・襖・障子は1マスずつ
import sys, math
from PIL import Image, ImageDraw, ImageFont
K = 1.5; HW = 36; S = HW / math.sqrt(3)
rowY = lambda r: 28.5 + r * 1.5 * S
mid = lambda r: (rowY(r) + rowY(r + 1)) / 2
P = lambda x, y: (x * K, y * K)
im = Image.new('RGB', (1146, 1997), (232, 224, 200)); d = ImageDraw.Draw(im, 'RGBA')
F = lambda n: ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc', n)
def rect(x0, y0, x1, y1, col, name='', fs=28):
  d.rectangle((*P(x0, y0), *P(x1, y1)), fill=col)
  if name: d.multiline_text(P((x0 + x1) / 2, (y0 + y1) / 2), name, font=F(fs), fill=(25, 18, 10), anchor='mm', align='center')
# 線の種類：W 壁・S 障子・F 襖・D 戸
COL = {'W': (45, 30, 20), 'S': (70, 120, 210), 'F': (200, 120, 40), 'D': (220, 60, 40)}
def hl(k, y, x0, x1):   # 横の戸・襖・障子は、ふちをマスの角（x＝4.5＋18の倍数）にそろえ、はみ出た所は壁にする
  if k != 'W':
    s0 = 4.5 + 18 * math.ceil((x0 - 4.5) / 18 - 1e-6); s1 = 4.5 + 18 * math.floor((x1 - 4.5) / 18 + 1e-6)
    if s0 > x0: d.line([P(x0, y), P(s0, y)], fill=COL['W'], width=11)
    if s1 < x1: d.line([P(s1, y), P(x1, y)], fill=COL['W'], width=11)
    x0, x1 = s0, s1
  d.line([P(x0, y), P(x1, y)], fill=COL[k], width=11 if k == 'W' else 9)
def vl(k, x, y0, y1): d.line([P(x, y0), P(x, y1)], fill=COL[k], width=11 if k == 'W' else 9)
# 縦の線（x）
XW0, XA, XT, XU, XE, XF = 121.5, 229.5, 337.5, 373.5, 553.5, 661.5
# 横の線（y）
YK, YN, Y1, Y2, Y3, YG, YS = mid(9), mid(10), mid(15), mid(20), mid(22), mid(23), mid(25)
GR, TAT, WOOD, DOMA, ROOF = (170, 195, 130), (205, 215, 150), (200, 160, 110), (178, 152, 120), (110, 115, 125)
rect(0, 0, XF, YK, GR, '北の庭', 40); rect(0, YS, XF, 1340, GR, '', 40); d.text(P(170, 1100), '南の庭', font=F(40), fill=(25, 18, 10), anchor='mm')
rect(XE, YK, XF, YS, (220, 210, 180)); rect(0, 0, XW0, 1340, ROOF, '西\n隣\nの\n屋\n根', 28)   # 見本7：西は隣の家の屋根（南北いっぱい）
rect(XF, 0, 764, 1340, (210, 200, 170), '坊\n城\n通\nり', 30)
wx, wy = 22.5 + 4 * HW + HW / 2, rowY(7)   # 井戸（H5 のマス）。土間の勝手口の北
d.ellipse((*P(wx - 15, wy - 15), *P(wx + 15, wy + 15)), fill=(120, 150, 170), outline=(60, 60, 65), width=6); d.text(P(wx, wy - 26), '井戸', font=F(24), fill=(20, 30, 40), anchor='mm')
for x, y in [(140, 40), (280, 30), (520, 60), (380, 200), (560, 210)]: d.ellipse((*P(x, y), *P(x + 70, y + 60)), fill=(110, 150, 90), outline=(60, 90, 50), width=3)
# 部屋
rect(XA, YK, XE, YN, WOOD, '縁側', 24)
rect(XA, YN, XT, Y1, TAT, '西の部屋', 28); rect(XT, YN, XU, mid(12), (150, 110, 70), '床\nの\n間', 18); rect(XT, mid(12), XU, Y1, (170, 130, 90), '床\n脇', 18)
rect(XU, YN, XE, Y1, TAT, '奥の間\n（芹沢・平山）', 30)
rect(XA, Y1, XU, Y2, TAT); rect(XA, Y1, XT, Y2, TAT, '④の部屋', 28); rect(XT, Y1, XU, mid(17), (140, 100, 60), '階\n段', 18); rect(XU, Y1, XE, Y2, TAT, '中の間', 32)
rect(XA, Y2, XE, Y3, TAT, '玄関の間（取次）', 28)
rect(XA, Y3, XE, YG, WOOD, '式台（上がり框）', 24)
rect(XA, YG, XE, YS, (190, 170, 140), '本玄関（土間）', 28)
rect(XW0, YK, XA, YS, DOMA, '土\n間', 32)
d.rectangle((*P(XW0 + 6, mid(12)), *P(XW0 + 40, mid(14))), fill=(120, 100, 80), outline=(50, 35, 20), width=3); d.text(P(XW0 + 23, mid(13)), 'か\nま\nど', font=F(14), fill='white', anchor='mm')
for i, (x, y) in enumerate([(430, 905), (445, 940), (470, 975), (500, 1005), (535, 1030)]): d.ellipse((*P(x, y), *P(x + 26, y + 18)), fill=(190, 190, 185), outline=(90, 90, 90), width=3)
rect(509, mid(26), XF, mid(31), ROOF, '長屋門', 30); rect(509, mid(31), XF, mid(34), (200, 170, 120), '門', 30); rect(509, mid(34), XF, 1262, ROOF, '長屋門', 30)
rect(121.5, 938, 301.5, 1200, ROOF, '土蔵', 34)   # 見本6：土蔵は元の場所（南西）から少し北東へ（西隣の屋根に接する）
# 壁・戸・襖・障子（マスの縁に合わせる）
h = 36  # 1マスの横の幅
hl('W', YK, XW0, XW0 + 18); hl('D', YK, XW0 + 18, XW0 + 90); hl('W', YK, XW0 + 90, XA); hl('S', YK, XA, XE)   # 土間の北に勝手口の戸                     # 北：土間の北は壁、縁側の北は障子（雨戸）
hl('S', YN, XA, XT); hl('W', YN, XT, XU); hl('S', YN, XU, XE)   # 縁側と部屋
vl('W', XW0, YK, YS); vl('W', XE, YK, YS)                       # 西・東の外壁
vl('S', XE, mid(11), mid(14))                                   # 奥の間の東：障子
vl('S', XE, mid(16), mid(19))                                   # 中の間の東：障子
vl('W', XA, YK, mid(12)); vl('D', XA, mid(12), mid(14)); vl('W', XA, mid(14), mid(17)); vl('D', XA, mid(17), mid(19)); vl('W', XA, mid(19), YG)  # 土間の戸は2行ぶん  # 土間と部屋：戸は2か所
vl('W', XT, YN, mid(12)); vl('F', XT, mid(12), Y1) if False else None
vl('F', XU, mid(12), Y1); vl('W', XU, YN, mid(12))               # 西の部屋と奥の間：襖（床の間の南）
vl('W', XT, YN, Y1)                                             # 床の間・床脇の西
hl('F', Y1, XA, XT); hl('W', Y1, XT, XU); hl('F', Y1, XU, XE)   # 奥の間と中の間・西と④：襖
vl('W', XU, Y1, Y2)                                             # ④と中の間：壁
vl('W', XT, Y1, mid(17))
hl('F', Y2, XA, XE)                                             # 中の間・④と玄関の間：襖
hl('S', Y3, XA, XE)                                             # 玄関の間と式台：障子
vl('W', XA, YG, YS)
hl('W', YS, XW0, XA - 90); hl('D', YS, XA - 90, XA - 18); hl('W', YS, XA - 18, XA)              # 土間の南：脇玄関の戸
hl('W', YS, XA, XU + 36); hl('D', YS, XU + 36, XE - 36); hl('W', YS, XE - 36, XE)  # 本玄関の戸
d.rectangle((*P(0, 0), *P(XF, 1340)), outline=(50, 50, 55), width=10)
# v 見本4：塀で北の庭と南の庭を分ける。西はふさぎ、東は木戸を1マス
FEN = (95, 95, 100)

d.line([P(XE, YK), P(XF, YK)], fill=FEN, width=14)
d.line([P(580.5, YK), P(616.5, YK)], fill=COL['D'], width=9)   # 東：木戸（くぐり戸）。ふちはマスの角
d.text(P(XE + 54, YK - 22), '木戸', font=F(24), fill=(150, 20, 20), anchor='mm'); 
for r in range(42):
  for c in range(20):
    x = 22.5 + c * HW + (HW / 2 if r % 2 else 0); y = rowY(r)
    d.line([P(x + S * math.cos(math.radians(a)), y + S * math.sin(math.radians(a))) for a in range(30, 390, 60)], fill=(80, 80, 80, 90), width=1)
# 凡例
for k, (t, c) in enumerate([('壁', 'W'), ('障子', 'S'), ('襖', 'F'), ('戸', 'D')]):
  x = 40 + k * 140; d.line([(x, 1950), (x + 50, 1950)], fill=COL[c], width=10); d.text((x + 60, 1950), t, font=F(26), fill=(20, 16, 10), anchor='lm')
im.save(sys.argv[1]); print('ok')
