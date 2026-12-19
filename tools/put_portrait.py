# 人物カードの似顔絵を、Gemini の正方形の絵に差し替える（v216〜）。リポジトリ直下で
#   python3 tools/put_portrait.py 絵.png pc/om05.jpg pt/p5.jpg [顔の範囲 x0 y0 x1 y1] [--washi]
#   --washi：絵の白い背景をカードの和紙に合わせる（乗算で重ね、右と下のふちをぼかす。v226〜）
# カードの (32,100)-(328,508) に絵を縦いっぱいに入れ（左右は少し切れる）、ふちをぼかす。顔のアイコンは絵の上の方を切り出す
import sys, os
from PIL import Image, ImageDraw, ImageFilter, ImageChops
src_p, card_p, face_p = sys.argv[1:4]
fb = [float(x) for x in [a for a in sys.argv if not a.startswith('--')][4:8]] if len([a for a in sys.argv if not a.startswith('--')]) >= 8 else [.3, .12, .7, .52] # 顔のアイコンにする範囲（絵の幅・高さの割合）
src = Image.open(src_p).convert('RGB'); W, H = src.size
import numpy as _np; _a = _np.asarray(src).astype(float); _bg = _np.percentile(_a.reshape(-1, 3), 97, axis=0); src = Image.fromarray(_np.clip(_a * 255 / _bg, 0, 255).astype('uint8'))  # v387：紙が黄ばんだ絵も、地を白にそろえる
for a in sys.argv:
  if a.startswith('--crop='):  # 絵の一部（正方形）だけ使う：--crop=左,上,一辺（絵の幅の割合）。人物が小さい絵を大きく入れる
    cx0, cy0, cs = [float(v) for v in a[7:].split(',')]; src = src.crop((int(W * cx0), int(H * cy0), int(W * (cx0 + cs)), int(H * (cy0 + cs)))); W, H = src.size
card = Image.open(card_p).convert('RGB')
x0, y0, x1, y1 = 22, 100, 328, 508; w, h = x1 - x0, y1 - y0
big = src.resize((round(W * (h + 20) / H), h + 20), Image.LANCZOS); off = (big.size[0] - w) // 2  # 縦の長さに合わせる（正方形でも3:4でも形を変えない）
for a in sys.argv:
  if a.startswith('--x='): off = int((big.size[0] - w) * float(a[4:]))  # 左右の位置（0＝左いっぱい、.5＝まん中、1＝右いっぱい）
patch = big.crop((off, 10, off + w, 10 + h))
mk = Image.new('L', (w, h), 0); ImageDraw.Draw(mk).rectangle((2, 5, w - 5, h - 5), fill=255); mk = mk.filter(ImageFilter.GaussianBlur(2))
if '--washi' in sys.argv:  # 背景の白を和紙に：和紙の上に絵を「乗算」で重ねる（白は和紙になり、墨だけが乗る）
  bsrc = open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build_cards.py')).read(); g = {'__file__': os.path.join(os.path.dirname(os.path.abspath(__file__)), 'build_cards.py')}
  exec(bsrc[:bsrc.index('def card(')], g); PAPER0 = g['PAPER'].convert('RGB'); paper = PAPER0.crop((x0, y0, x1, y1))
  lv = patch.convert('L').point(lambda v: 255 if v > 236 else v)  # ほぼ白は真っ白に
  patch = ImageChops.multiply(paper, Image.merge('RGB', [Image.eval(c, lambda v: 255 if v > 236 else v) for c in patch.split()]))
  mk = Image.new('L', (w, h), 255); md = ImageDraw.Draw(mk)  # ふちを和紙へなだらかに：左は枠の線を残す、右と下はぼかす
  FADE = next((int(a[7:]) for a in sys.argv if a.startswith('--fade=')), 110); GAP = 6 if FADE > 40 else 0  # v361：下は長く、ゆっくり和紙に消す（--fade=40 で前の形）
  for k in range(40):
    v = int(255 * k / 40); md.line((w - 1 - k, 0, w - 1 - k, h), fill=v)
  for k in range(FADE):
    v = int(255 * (k / FADE) ** (1.6 if GAP else 1)); md.line((0, h - 1 - GAP - k, w, h - 1 - GAP - k), fill=v)
  if GAP: md.rectangle((0, h - GAP, w, h), fill=0)
  md.rectangle((0, 0, 12, h), fill=0); mk = mk.filter(ImageFilter.GaussianBlur(3))
  card.paste(PAPER0.crop((11, y0, x1, y1)), (11, y0))  # v362：絵の場所（外の枠の内側から）を、まっさらな和紙から作り直す
card.paste(patch, (x0, y0), mk)
if '--washi' in sys.argv:  # v362：絵の場所は和紙から作り直したので、そこを通る枠の線も作り直す（build_cards.py の card() と同じ線）
  RED = (163, 32, 26); BRN = (107, 74, 44); dr = ImageDraw.Draw(card); CW, CH = card.size
  dr.rounded_rectangle((6, 6, CW - 7, CH - 7), 12, outline=BRN, width=5)
  dr.rounded_rectangle((22, 22, CW - 23, CH - 23), 4, outline=RED, width=3); dr.rectangle((30, 30, CW - 31, CH - 31), outline=RED, width=1)
card.save(card_p, quality=88)
import importlib.util as _iu; _sp = _iu.spec_from_file_location('fa', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'face_auto.py')); _fa = _iu.module_from_spec(_sp); _sp.loader.exec_module(_fa)
_fa.face(src_p, face_p)  # v381：顔のアイコンは自動で頭をまん中に（範囲の数字は使わない）
print('ok', card_p, face_p)
