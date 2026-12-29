# v402：顔のアイコンを、頭（髷の上〜あご）がまるごと円に入るように切り出す。
#   python3 tools/face_fit.py 絵.jpg pt/xx.jpg [ズーム(既定1)] [左右のずれ(頭の幅の割合)] [上下のずれ]
#   画像を入れ替えたら必ずこれで顔のアイコンを作り直す（円の中に頭がまるごと、まん中に入る）
import sys
import numpy as np
from PIL import Image
def box(src, out, cx, cy, S):  # 手で決める（槍が頭の上にある絵など）：顔のまん中と大きさ（元の絵の画素）
  im = Image.open(src).convert('RGB'); W, H = im.size; S = min(S, W, H)
  left = int(min(max(0, cx - S / 2), W - S)); top = int(min(max(0, cy - S / 2), H - S))
  im.crop((left, top, left + int(S), top + int(S))).resize((150, 150), Image.LANCZOS).save(out, quality=90)
# 手で決めた絵（tools/face_fit.py の下の MANUAL にある絵の名前なら、その箱を使う）
MANUAL = {'kijima_color': (915, 575, 700), 'rikishi3_color': (707, 409, 440), 'rikishi2_color': (716, 506, 465), 'rikishi4_color': (692, 384, 460), 'rikishi5_color': (692, 316, 450), 'rikishi6_color': (722, 387, 460), 'rikishi1_color': (725, 392, 460), 'kumagawa_color': (725, 365, 450), 'uno_color': (598, 470, 400), 'tomekichi_color': (850, 640, 560), 'oen_color': (850, 450, 500), 'hosoya_color': (870, 700, 640), 'kitou_color': (830, 580, 640), 'kamekichi_color': (880, 700, 600), 'gonroku_color': (860, 690, 600), 'tome2_color': (830, 760, 600), 'kitazoe_color': (810, 625, 580), 'otaka_color': (820, 620, 560), 'suzuki_color': (835, 470, 580), 'yoshida_color': (815, 630, 560), 'tani_color': (820, 640, 580), 'ito_color': (820, 400, 560), 'ii_color': (845, 470, 600), 'oe_color': (820, 610, 560), 'iwamura_color': (820, 640, 580), 'todo_color': (815, 625, 560), 'kunieda_color': (840, 440, 600), 'honma_color': (820, 575, 560), 'kogoro_color': (810, 540, 560), 'saito_color': (820, 420, 580), 'miyagawa_color': (820, 620, 560), 'mori_color': (825, 620, 560), 'miura_color': (835, 455, 580), 'shimada_color': (815, 420, 600), 'yamanami_color': (860, 455, 580), 'watanabe_color': (845, 600, 560), 'kamachi_color': (815, 610, 600), 'kada_color': (850, 690, 580), 'koishi_color': (830, 650, 560), 'hirai_color': (820, 410, 580), 'miyoshi_color': (835, 660, 560), 'iguchi_color': (894, 669, 580), 'kasai_color': (873, 481, 615), 'hirose_color': (878, 656, 565), 'sakurai_color': (896, 490, 685), 'nagata_color': (862, 583, 595), 'sakakibara_color': (873, 657, 560), 'kurosawa_color': (859, 640, 560), 'takechi_color': (857, 417, 617), 'saito_yakuro_color': (856, 666, 550), 'takahashi_deishu_color': (894, 618, 530), 'iba_color': (859, 651, 550), 'yamaoka_color': (873, 437, 665), 'otani_color': (901, 537, 660), 'kawakami_color': (780, 719, 560), 'oryo_color': (859, 643, 590), 'sawamuragun_color': (823, 690, 600), 'ogawara_color': (767, 721, 585), 'kusakabe_color': (807, 510, 620), 'hirooka_color': (859, 656, 570), 'inada_color': (849, 673, 595), 'arimura_color': (880, 526, 675), 'seki_color': (854, 659, 570), 'hayanosuke_color': (862, 419, 650), 'doi_color': (865, 675, 590), 'takahashi_color': (865, 660, 570), 'imai_color': (856, 472, 610), 'sasaki_color': (862, 675, 590), 'tokichi_color': (852, 643, 595), 'nakaoka_color': (880, 592, 590), 'ryoma_color': (846, 669, 605), 'hanjiro_color': (859, 653, 580), 'tanbaya_color': (838, 677, 600), 'mochizuki_color': (835, 672, 610), 'miyabe_color': (866, 684, 590), 'kumabe_color': (859, 661, 570), 'sugano_color': (867, 649, 570), 'tajiri_color': (828, 506, 545), 'tanabe_color': (854, 675, 595), 'shimamura_color': (867, 671, 595), 'izo_color': (979, 648, 640), 'shinbei_color': (860, 669, 585), 'sawamurasou_color': (856, 522, 650), 'hirayama_color': (861, 657, 575), 'tomiyama_color': (869, 492, 690), 'kano_color': (917, 646, 625), 'monai_color': (873, 671, 585), 'shinohara_color': (862, 687, 605), 'hattori_color': (862, 673, 605), 'hirama_color': (846, 706, 605), 'niimi_color': (872, 468, 735), 'serizawa_color': (867, 658, 575), 'yamazaki_color': (911, 684, 585), 'yoshimura_color': (862, 469, 700), 'oishi_color': (859, 635, 565), 'matsubara_color': (904, 651, 560), 'inoue_color': (862, 428, 645), 'harada_color': (873, 656, 565), 'nagakura_color': (849, 663, 560), 'okita_color': (862, 661, 560), 'hijikata_color': (859, 621, 585), 'kondo_color': (875, 485, 640), 'umedo': (866, 440, 640), 'miyagawa': (862, 662, 560), 'miura': (868, 490, 640), 'mutsu': (878, 677, 585), 'kasai': (862, 483, 665), 'yamanami': (875, 498, 690), 'minekichi': (867, 675, 625), 'nakai': (870, 500, 705), 'hikoroku': (863, 432, 675), 'serizawa': (867, 672, 720), 'kumabe': (859, 607, 585), 'sugano': (862, 498, 665), 'kunieda': (883, 440, 705), 'otaka': (868, 661, 599), 'yamazaki': (859, 481, 687), 'tani': (905, 570, 820), 'oishi': (835, 480, 800), 'harada': (876, 740, 760), 'honma': (850, 570, 900), 'hirai': (860, 530, 1000), 'shimamura': (850, 520, 1040), 'hirose': (820, 470, 920), 'tanabe': (850, 570, 1020), 'doi': (860, 500, 950), 'takahashi': (845, 640, 960)}
def fit(src, out, zoom=1.0, dx=0.0, dy=0.0, dbg=False):
  for k, b in MANUAL.items():
    if src.split('/')[-1].startswith(k + '_'): return box(src, out, *b)
  im = Image.open(src).convert('RGB'); W, H = im.size
  g = np.asarray(im.convert('L').resize((W // 4, H // 4)), float); h, w = g.shape
  ink = g < 205; m = int(w * .06)
  rows = ink[:, m:w - m].sum(1)
  y0 = next(y for y in range(int(h * .02), h) if rows[y:y + 4].min() >= w * .03)   # 頭の上端
  L = np.full(h, np.nan); R = np.full(h, np.nan)
  for y in range(y0, h):
    xs = np.where(ink[y, m:w - m])[0]
    if len(xs) > 3: L[y], R[y] = np.percentile(xs, 3) + m, np.percentile(xs, 97) + m
  wd = R - L
  # 頭の幅（上端から下へ 10〜35% のあいだの中央値）
  hw = np.nanmedian(wd[y0 + int(h * .06):y0 + int(h * .2)])
  # 肩：幅が頭の 1.6 倍を超えはじめる行
  ys = [y for y in range(y0 + int(h * .12), h) if wd[y] > hw * 1.6 and wd[min(h - 1, y + 3)] > hw * 1.6]
  ysh = ys[0] if ys else y0 + int(hw * 1.5)
  chin = y0 + (ysh - y0) * .92
  fy = slice(y0 + int((chin - y0) * .3), int(chin))
  cx = np.nanmedian(((L + R) / 2)[fy])
  S = max(chin - y0, hw) * 1.22 * zoom
  cy = (y0 + chin) / 2 + (chin - y0) * .02
  cx += dx * hw; cy += dy * (chin - y0)
  k = 4; S *= k; cx *= k; cy *= k
  S = min(S, W, H); left = int(min(max(0, cx - S / 2), W - S)); top = int(min(max(0, cy - S / 2), H - S))
  im.crop((left, top, left + int(S), top + int(S))).resize((150, 150), Image.LANCZOS).save(out, quality=90)
if __name__ == '__main__':
  a = sys.argv; fit(a[1], a[2], *(float(x) for x in a[3:6]))
