# 行動カード（cards/k00〜k32.jpg）と結果カード（rcard/r0〜r7.jpg）を、墨絵（src/gemini/action_redo_1〜4.jpg・result_cards_art.jpg）と白い和紙で作る
# 使い方：python3 tools/build_cards_ac.py [出力先]（出力先を省くとリポジトリの cards/ と rcard/）
import sys, os
__file__ = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(sys.argv[0])), 'build_cards.py'))
exec(open(__file__).read().split("def plist(fn):")[0])
OUT = sys.argv[1] if len(sys.argv) > 1 else R
os.makedirs(OUT + '/cards', exist_ok=True); os.makedirs(OUT + '/rcard', exist_ok=True)
W2, H2 = 400, 580
def paper(seed):
  global W, H
  sw, sh = W, H; W, H = W2, H2; im = washi(seed, n=int(2800 * W2 * H2 / (630 * 880)), st=1.5); W, H = sw, sh; return im
lift = lambda im: im.point(lambda v: min(255, int(v * 255 / 236)))
AS = [Image.open(G + f'action_redo_{k}.jpg').convert('RGB') for k in (1, 2, 3, 4)]
def acell(s, i):
  im = AS[s - 1]; w, h = im.size; c, r = i % 4, i // 4; return lift(im.crop((int(w * c / 4), int(h * r / 2), int(w * (c + 1) / 4), int(h * (r + 1) / 2))))
GR = Image.open(G + 'result_cards_art.jpg').convert('RGB')
def rcell(i):
  w, h = GR.size; c, r = i % 4, i // 4; x0 = w * (.026 + c * .248); y0 = h * (.078 + r * .441 + (.012 if r else 0)); return lift(GR.crop((int(x0), int(y0), int(x0 + w * .205), int(y0 + h * .28))))
def soft(art, w, h):
  art = art.resize((w, h), Image.LANCZOS); mk = Image.new('L', (w, h), 0); ImageDraw.Draw(mk).rectangle((14, 14, w - 14, h - 14), fill=255); return art, mk.filter(ImageFilter.GaussianBlur(10))
def frame(im):
  d = ImageDraw.Draw(im); d.rounded_rectangle((3, 3, W2 - 4, H2 - 4), 10, outline=BRN, width=4); d.rounded_rectangle((14, 14, W2 - 15, H2 - 15), 4, outline=RED, width=2); return d
def action(art, n, sub, t, sp):
  im = paper(11).copy(); a, mk = soft(art, 330, 440); base = im.crop((10, 70, 340, 510)); im.paste(Image.composite(ImageChops.multiply(base, a), base, mk), (10, 70))
  d = frame(im)
  d.rounded_rectangle((30, 30, 134, 154), 8, fill=RED); d.text((82, 40), '時', font=f(30), fill=CRM, anchor='ma'); d.text((82, 70), str(t), font=f(62), fill=CRM, anchor='ma')
  fs = 92 if len(n) <= 2 else 78 if len(n) <= 4 else 64; y = 40
  for ch in n: d.text((330, y), ch, font=f(fs), fill=INK, anchor='ma', stroke_width=8, stroke_fill=BG); y += fs
  if sub:
    y = 60; fz = 46 if len(sub) <= 3 else 38
    for ch in sub: d.text((250, y), ch, font=f(fz), fill=RED, anchor='ma', stroke_width=7, stroke_fill=BG); y += fz + 2
  d.rounded_rectangle((266, 426, 370, 550), 52, fill=BG, outline=RED, width=7); d.text((318, 436), '速', font=f(30), fill=RED, anchor='ma'); d.text((318, 466), str(sp), font=f(60), fill=RED, anchor='ma')
  return im
def result(art, part, res, txt, eff):
  im = paper(13).copy(); a, mk = soft(art, 360, 400); base = im.crop((20, 24, 380, 424)); im.paste(Image.composite(ImageChops.multiply(base, a), base, mk), (20, 24))
  d = frame(im); d.line((30, 428, 370, 428), fill=RED, width=1)
  d.text((34, 432), part, font=f(64 if len(part) < 3 else 50), fill=INK)
  sw = 92; st = Image.new('RGBA', (sw, sw), (0, 0, 0, 0)); s2 = ImageDraw.Draw(st); s2.rounded_rectangle((0, 0, sw - 1, sw - 1), 8, fill=RED + (240,))
  fz, gp = (38, 42) if len(res) <= 2 else (26, 28)
  for j, ch in enumerate(res): s2.text((sw / 2, 6 + j * gp), ch, font=f(fz), fill=CRM, anchor='ma')
  st = st.rotate(-8, expand=True, resample=Image.BICUBIC); im.paste(st, (276, 436), st)
  d.text((36, 508), txt, font=fy(22), fill=INK); d.text((36, 538), eff, font=fy(19), fill=RED)
  return im
# 札：(絵の束, 番号, 名前, 小見出し, 時, 速)  k00〜k32 の順
K = [(1, 0, '構える', '上段', 1, 4), (1, 1, '構える', '中段', 1, 4), (1, 2, '構える', '下段', 1, 4), (1, 3, '斬る', '面', 2, 3), (1, 4, '斬る', '袈裟', 2, 3), (1, 5, '斬る', '逆袈裟', 2, 3), (1, 6, '斬る', '胴', 2, 3), (1, 7, '斬る', '小手', 2, 3),
     (2, 0, '突き', '', 1, 2), (2, 2, '受け止める', '', 1, 1), (2, 3, '払う', '', 1, 1), (2, 5, 'かわす', '', 1, 2), (2, 6, '下がる', '', 1, 2), (3, 0, '前へ', 'すり足', 1, 4), (3, 1, '走る', '', 1, 2), (3, 2, '後ろへ', '', 1, 4), (4, 0, '右を向く', '', 1, 3), (4, 2, '振り返る', '', 2, 4),
     (4, 3, '階段', '', 2, 4), (4, 5, '刀を取る', '', 2, 4), (4, 6, '息を整える', '', 1, 5), (4, 7, '居合', '', 2, 2), (3, 7, '伏せる', '', 1, 4), (2, 7, '気攻め', '', 1, 2), (4, 3, '階段', '駆ける', 2, 4), (4, 4, '階段', '用心して', 3, 4), (4, 1, '左を向く', '', 1, 3),
     (2, 1, '踏み込む', '', 2, 3), (2, 4, '返す', '後の先', 1, 1), (3, 5, '右へ回る', '', 1, 3), (3, 6, '左へ回る', '', 1, 3), (3, 3, '右横に移動', '', 1, 3), (3, 4, '左横に移動', '', 1, 3)]
RS_ = [('頭', 0), ('利き腕', 1), ('胴', 2), ('脚', 3), ('肩', 4), ('背', 5), ('刀', 6), ('鴨居', 7)]
allc = []
for k, (s, i, n, sub, t, sp) in enumerate(K):
  c = action(acell(s, i), n, sub, t, sp); c.resize((240, 348), Image.LANCZOS).save(f'{OUT}/cards/k{k:02d}.jpg', quality=88); allc.append(c)
SAMPLE = {'頭': ('重傷', '眉間を深く斬られる', '傷＋2　遅れ3'), '利き腕': ('軽傷', '小手を斬られる', '傷＋1　遅れ2　攻め−1'), '胴': ('重傷', '袈裟懸けに深く斬られる', '傷＋2　遅れ4'), '脚': ('軽傷', '足を斬られる（走れない）', '傷＋1　遅れ2'),
          '肩': ('軽傷', '肩から背へ斬られる', '傷＋1　遅れ2'), '背': ('重傷', '背から深く斬られる', '傷＋2　遅れ4'), '刀': ('軽傷', '押し切られて指を斬る', '傷＋1　遅れ2　攻め−1'), '鴨居': ('はずれ', '刀が鴨居に食い込む', '自分が遅れ1')}
for j, (p, i) in enumerate(RS_):
  art = rcell(i); art.resize((360, 400), Image.LANCZOS).save(f'{OUT}/rcard/r{j}.jpg', quality=86)  # ゲームでは絵だけ使い、字は画面で重ねる
  r, tx, ef = SAMPLE[p]; allc.append(result(art, p, r, tx, ef))
cw, ch = W2 // 2, H2 // 2; cols = 9
sh = Image.new('RGB', (cols * (cw + 6) + 6, ((len(allc) + cols - 1) // cols) * (ch + 6) + 6), (42, 36, 28))
for i, c in enumerate(allc): sh.paste(c.resize((cw, ch)), (6 + (i % cols) * (cw + 6), 6 + (i // cols) * (ch + 6)))
sh.save('/tmp/cards_ac_all.jpg', quality=85); print(len(allc))
