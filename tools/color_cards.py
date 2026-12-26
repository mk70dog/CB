# 色を塗ってもらった絵（art/iro_<枚>.jpg。並びは color_sheets.py の SHEETS）を札に戻す：python3 tools/color_cards.py <枚> [出力フォルダ（省くと cards/）]
# 人物の位置と大きさは、git の v721 の白黒の札に合わせる（1人ずつ、いちばん重なる所を探す）
import os, sys, io, subprocess
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFilter
import color_sheets as CS
n = int(sys.argv[1]); OUT = sys.argv[2] if len(sys.argv) > 2 else 'cards'
src = open('tools/build_cards_ac.py').read(); ns = {'__file__': os.path.abspath('tools/build_cards_ac.py'), '__name__': 'x'}; _a = sys.argv; sys.argv = ['tools/build_cards_ac.py']; exec(src[:src.index('def result')], ns)
rs = open('tools/reach_cards.py').read(); R = {}; exec(rs[:rs.index('for n, hit in JOBS.items():')], R); exec(rs[rs.index('from PIL import ImageFont'):rs.index('for n, stop in GUARD.items()')], R); sys.argv = _a
R['GUARD']['s_nito'] = '面袈胴'
P = {'k00': ('構える', '上段', 1, 4), 'k01': ('構える', '中段', 1, 4), 'k02': ('構える', '下段', 1, 4), 'k03': ('斬る', '面', 2, 3), 'k04': ('斬る', '袈裟', 2, 3), 'k05': ('斬る', '逆袈裟', 2, 3), 'k06': ('斬る', '胴', 2, 3), 'k07': ('斬る', '小手', 2, 2),
     'k08': ('突き', '', 1, 3), 'k09': ('受け止める', '', 1, 1), 'k10': ('払う', '', 1, 1), 'k34': ('踏み込む', '', 1, 3), 'k13': ('前へ', 'すり足', 1, 3), 'k14': ('走る', '', 1, 4), 'k15': ('後ろへ', '', 1, 4), 'k33': ('見据える', '', 1, 4),
     'k16': ('右を向く', '', 1, 3), 'k26': ('左を向く', '', 1, 3), 'k17': ('振り返る', '', 2, 4), 'k31': ('右横に移動', '', 1, 4), 'k32': ('左横に移動', '', 1, 4), 'k19': ('刀を取る', '', 2, 4), 'k20': ('息を整える', '', 2, 4), 'k35': ('待つ', '', 1, 5), 'k38': ('熊の胆', '', 3, 5),
     's_kabuto': ('兜割り', '', 2, 3), 's_nukiuchi': ('抜き打ち', '', 1, 1), 's_sandan': ('三段突き', '', 2, 3), 's_katate': ('片手打ち', '', 1, 4), 's_kodachi': ('小太刀', '', 2, 1), 's_mikiri': ('見切り', '', 1, 1), 's_kotengu': ('小天狗', '', 1, 2),
     's_rikioshi': ('力押し', '', 2, 3), 's_shodachi': ('初太刀', '', 2, 3), 's_nito': ('二刀受け', '', 2, 1), 's_tanzutsu': ('短筒', '', 1, 1), 's_yarit': ('槍突き', '', 1, 3)}
PALE = {'k15': [(350, 235), (395, 212), (450, 212), (480, 300), (600, 290), (600, 420), (500, 520), (515, 832), (300, 832), (300, 664), (334, 652), (300, 604), (262, 578), (236, 572), (238, 545), (300, 480), (290, 330)]}
BLUE = {'k03': (120, 380, 420, 535)}
FIX = {'s_kabuto': (.92, 20, 0)} # 札の名：(大きさの倍率, 右へ, 下へ)。400×580 の札での微調整
old = lambda k: np.array(Image.open(io.BytesIO(subprocess.check_output(['git', 'show', f'997762a:cards/{dict(k38="k35").get(k, k)}.jpg']))).convert('L').resize((400, 580), Image.LANCZOS))
L = CS.SHEETS[n - 1]; c = min(4, len(L)); im = Image.open(f'art/iro_{n}.jpg').convert('RGB').resize((CS.CW * c, CS.CH * ((len(L) + c - 1) // c)), Image.LANCZOS)
im = im.point(lambda v: 255 if v > 247 else v); line = CS.sheet(L)
def put(k, j):
  box = (CS.CW * (j % c), CS.CH * (j // c), CS.CW * (j % c + 1), CS.CH * (j // c + 1)); A, B = im.crop(box), np.array(line.crop(box).convert('L'))
  if k in BLUE: # 灰色に残った着物を、ほかの人と同じ青鼠に（四角の中の、色のない中くらいの濃さの所だけ）
    b = BLUE[k]; a = np.array(A).astype(np.float32); w = a[b[1]:b[3], b[0]:b[2]]; g = w.mean(2, keepdims=True); m = np.clip((g - 70) / 50, 0, 1) * np.clip((246 - g) / 20, 0, 1) * (np.ptp(w, 2)[..., None] < 26); w[:] = w * (1 - m) + np.clip(g * np.float32([.965, .99, 1.07]), 0, 255) * m; A = Image.fromarray(a.astype(np.uint8))
  if k in PALE: # 動く前の人が濃く塗られた札：その人だけ薄くする（多角形の中）
    m = Image.new('L', A.size, 0); ImageDraw.Draw(m).polygon(PALE[k], fill=255); m = np.array(m.filter(ImageFilter.GaussianBlur(3)), np.float32)[..., None] / 255 * .62; A = np.array(A, np.float32); A = np.clip(255 - (255 - A) * (1.28 * (1 - m / .62) + .38 * m / .62), 0, 255); A = Image.fromarray(np.uint8(A))
  # 塗った絵と線画のずれ（位相相関）
  (dx, dy), _ = cv2.phaseCorrelate(np.float32(255 - B), np.float32(255 - np.array(A.convert('L'))))
  ys, xs = np.where(B < 150); x0, x1, y0, y1 = xs.min(), xs.max() + 1, ys.min(), ys.max() + 1; T = 255 - B[y0:y1, x0:x1]; O = 255 - old(k); O[:160, :140] = 0; O[415:, 262:] = 0; best = (-1,)
  if k.startswith('s_'): O[465:, 25:115] = 0
  for s in np.arange(.22, .75, .01):
    w, h = round((x1 - x0) * s), round((y1 - y0) * s)
    if w > 395 or h > 560 or w < 40: continue
    r = cv2.minMaxLoc(cv2.matchTemplate(O, cv2.resize(T, (w, h), interpolation=cv2.INTER_AREA), cv2.TM_CCOEFF_NORMED)); best = max(best, (r[1], s, r[3][0], r[3][1]))
  q, s, X, Y = best; f, ax, ay = FIX.get(k, (1, 0, 0)); s0 = s; s *= f; X += ax + (x1 - x0) * (s0 - s) / 2; Y += ay + (y1 - y0) * (s0 - s)
  a = A.resize((round(CS.CW * s), round(CS.CH * s)), Image.LANCZOS); cv = Image.new('RGB', (400, 580), 'white'); cv.paste(a, (round(X - x0 * s), round(Y - y0 * s)))
  nm, sub, t, sp = P[k]; o = ns['action'](Image.new('RGB', (330, 440), 'white'), nm, sub, t, sp); m = Image.new('L', (400, 580), 0); ImageDraw.Draw(m).rectangle((18, 150, 381, 561), fill=255); ImageDraw.Draw(m).rectangle((140, 18, 381, 150), fill=255)
  # 地に絵を置いてから、枠・字をもう一度かく
  ns['soft'] = lambda art, w, h: (Image.new('RGB', (w, h), 'white'), Image.new('L', (w, h), 255)); base = ns['paper']; ns['paper'] = lambda seed: Image.composite(cv, Image.new('RGB', (400, 580), 'white'), m)
  try: o = ns['action'](Image.new('RGB', (330, 440), 'white'), nm, sub, t, sp)
  finally: ns['paper'] = base
  if k.startswith('s_'): d = ImageDraw.Draw(o); d.rounded_rectangle((30, 470, 110, 550), 10, fill=ns['INK']); d.text((70, 478), '特', font=ns['f'](56), fill=ns['CRM'], anchor='ma')
  o = o.convert('RGB').resize((240, 348), Image.LANCZOS)
  if k == 'k34': o.paste(Image.open(io.BytesIO(subprocess.check_output(['git', 'show', '997762a:cards/k34.jpg']))).convert('RGB').crop((10, 266, 176, 320)), (10, 266)) # 踏み込むの説明の帯
  if k == 's_yarit': o.paste(Image.open(io.BytesIO(subprocess.check_output(['git', 'show', '997762a:cards/s_yarit.jpg']))).convert('RGB').crop((16, 104, 82, 160)), (16, 104)) # 槍の届くマスの図
  o.save(f'{OUT}/{k}.jpg', quality=92)
  g = R['diagram'](R['JOBS'][k]) if k in R['JOBS'] else R['chips'](R['GUARD'][k]) if k in R['GUARD'] else None
  if g is not None: e = o.convert('RGBA'); e.alpha_composite(g, (18, 96)); e.convert('RGB').save(f'{OUT}/r_{k}.jpg', quality=92)
  print(k, P[k][0], f'線のずれ {dx:.1f},{dy:.1f}（/624）  合い {q:.2f} 大きさ {s:.2f}')
for j, k in enumerate(L):
  if k == 'k20': put('k35', j) # 待つは、同じ人物（熊の胆 k38 は tools/kuma_card.py）
  else: put(k, j)
