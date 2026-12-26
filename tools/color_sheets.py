# 実行札のカラー化（ダルマさん 2026-12-26 09:55）：白黒の札の元の絵を、1マス 624×832（3:4）で並べた大きな絵にする → Gemini に色だけ塗ってもらう
# python3 tools/color_sheets.py 出力フォルダ。並びは SHEETS（札の名）。塗った絵は art/iro_1.jpg… に置き、同じ並びで切り出して札に戻す
import os, sys
from PIL import Image
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")); G = 'src/gemini/'; CW, CH = 624, 832
SHEETS = [['k00', 'k01', 'k02', 'k03', 'k04', 'k05', 'k06', 'k07'], ['k08', 'k09', 'k10', 'k34', 'k13', 'k14', 'k15', 'k33'], ['k16', 'k26', 'k17', 'k31', 'k32', 'k19', 'k20', 's_kabuto'],
          ['s_nukiuchi', 's_sandan', 's_katate', 's_kodachi', 's_mikiri', 's_kotengu', 's_rikioshi', 's_shodachi'], ['s_nito', 's_tanzutsu', 's_yarit']] # k35（待つ）は k20 と同じ絵
XR = {'k08': (0, .283), 'k13': (0, .226), 'k14': (.226, .5)}
RD = dict(k00=(1, 0), k01=(1, 1), k02=(1, 2), k05=(1, 5), k06=(1, 6), k07=(1, 7), k08=(2, 0), k09=(2, 2), k10=(2, 3), k13=(3, 0), k14=(3, 1), k15=(3, 2), k31=(3, 3), k32=(3, 4), k16=(4, 0), k26=(4, 1), k17=(4, 2), k19=(4, 5), k20=(4, 6))
SC = ['s_tanzutsu', 's_nukiuchi', 's_sandan', 's_katate', 's_kodachi', 's_mikiri', 's_kabuto']
lift = lambda im, w=236: im.convert('RGB').point(lambda v: min(255, int(v * 255 / w)))
def clean(fn, box, wipe, pad=0): # 札になっている絵から、人物だけを切り出す（題字・速さ・紙の筋を消す）
  im = Image.open(fn).convert('RGB')
  for b in wipe: im.paste((255, 255, 255), b)
  im = lift(im.crop(box), 205); o = Image.new('RGB', (im.width + pad, im.height), 'white'); o.paste(im, (0, 0)); return o # pad＝右の余白（刀の先を描き足す所）
def fit(im): s = min(CW / im.width, CH / im.height); im = im.resize((round(im.width * s), round(im.height * s)), Image.LANCZOS); o = Image.new('RGB', (CW, CH), 'white'); o.paste(im, ((CW - im.width) // 2, CH - im.height)); return o
def art(n):
  if n in RD:
    s, i = RD[n]; im = Image.open(G + f'action_redo_{s}.jpg'); w, h = im.size; y = int(h * .53)
    if n in XR: # 横の人の絵が入る・刀の先が切れるので、切る幅を変える
      im = im.convert('RGB'); a, b = XR[n]
      if n == 'k08': im.paste((255, 255, 255), (int(w * .259), 0, int(w * .30), int(h * .235))); im.paste((255, 255, 255), (int(w * .235), int(h * .30), int(w * .30), y))
      return lift(im.crop((int(w * a), y if i > 3 else 0, int(w * b), h if i > 3 else y)))
    return lift(im.crop((w * (i % 4) // 4, y if i > 3 else 0, w * (i % 4 + 1) // 4, h if i > 3 else y)))
  if n == 'k03': return lift(Image.open(G + 'men_v512.jpg').crop((0, 152, 270, 512)))
  if n == 'k04': return lift(Image.open(G + 'kesa_v513.jpg').crop((0, 260, 1662, 2476)))
  if n == 'k34': return clean('art/card_fumi_gemini_src.jpg', (200, 600, 1240, 1990), [(0, 0, 575, 690), (1185, 0, 1664, 1010), (1215, 0, 1664, 1540), (1120, 1700, 1664, 2496), (1212, 960, 1664, 1085), (1212, 1130, 1664, 1300)], 150)
  if n == 'k33': return clean('art/card_misue_gemini_src.jpg', (470, 850, 1300, 2210), [(1195, 0, 1664, 1080), (1240, 0, 1664, 1560), (1085, 1700, 1664, 2412), (1285, 1180, 1664, 1560)], 60)
  one = G + f'special_{n[2:]}.jpg'
  if os.path.exists(one): return lift(Image.open(one))
  i = SC.index(n); im = Image.open(G + 'special_cards.jpg'); w, h = im.size; cw = w / 4; ch = cw * 4 / 3; cy = h * (.27 if i < 4 else .745); return lift(im.crop((int(cw * (i % 4)), int(cy - ch / 2), int(cw * (i % 4 + 1)), int(cy + ch / 2))))
def sheet(L):
  c = min(4, len(L)); r = (len(L) + c - 1) // c; o = Image.new('RGB', (CW * c, CH * r), 'white')
  for k, n in enumerate(L): o.paste(fit(art(n)), (CW * (k % c), CH * (k // c)))
  return o
if __name__ == '__main__':
  for k, L in enumerate(SHEETS): sheet(L).save(f'{sys.argv[1]}/実行札_色塗り{k + 1}.png')
