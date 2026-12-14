# 人物カードの似顔絵だけを、墨絵のシートの絵に差し替える（カードの字や数字はそのまま）。リポジトリ直下で
#   python3 src/chars/replace_portraits.py
# シートは 4×3 の枠（近江屋・桜田門外Aと同じ並び）。似顔絵はカードの (0,130) に 330×330、ふちをぼかして紙と掛け合わせる
from PIL import Image, ImageDraw, ImageFilter, ImageChops
BG = (239, 226, 194)
def cell(sheet, k):
  xs = [32, 608, 1185, 1761]; x0, y0 = xs[k % 4] + 16, xs[k // 4] + 16
  return sheet.crop((x0, y0, x0 + 520, y0 + 520)).resize((500, 500), Image.LANCZOS)
def put(card_path, por):
  im = Image.open(card_path).convert('RGB'); ImageDraw.Draw(im).rectangle((31, 100, 329, 505), fill=BG)
  p = por.resize((330, 330), Image.LANCZOS)
  mk = Image.new('L', (330, 330), 0); ImageDraw.Draw(mk).rectangle((30, 20, 300, 320), fill=255); mk = mk.filter(ImageFilter.GaussianBlur(16))
  base = im.crop((0, 130, 330, 460)); im.paste(Image.composite(ImageChops.multiply(base, p), base, mk), (0, 130)); im.save(card_path, quality=88)
def face(por): return por.crop((100, 40, 400, 340)).resize((150, 150), Image.LANCZOS)
JOBS = [('src/gemini/portraits_omiya_sumi.jpg', [(k, f'pc/om{k:02d}.jpg', f'pt/p{k}.jpg' if k < 7 else None) for k in range(12)]),
        ('src/gemini/portraits_sakurada_A_sumi.jpg', [(k, f'pc/sk{k:02d}.jpg', f'pt/sk{k:02d}.jpg') for k in range(12)])]
for sheet, jobs in JOBS:
  S = Image.open(sheet).convert('RGB')
  for k, card, pt in jobs:
    por = cell(S, k); put(card, por)
    if pt: face(por).save(pt, quality=88)
print('ok')
# 桜田門外Bの2人（沢村・越石）：大きな枠が横に2つ
SB = Image.open('src/gemini/portraits_sakurada_B_sumi.jpg').convert('RGB'); fb = SB.size[0] / 2576
for k, x0 in [(12, 75), (13, 1345)]:
  por = SB.crop((int(x0 * fb), int(45 * fb), int((x0 + 1160) * fb), int(1205 * fb))).resize((500, 500), Image.LANCZOS)
  put(f'pc/sk{k:02d}.jpg', por); face(por).save(f'pt/sk{k:02d}.jpg', quality=88)
