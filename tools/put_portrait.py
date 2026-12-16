# 人物カードの似顔絵を、Gemini の正方形の絵に差し替える（v216〜）。リポジトリ直下で
#   python3 tools/put_portrait.py 絵.png pc/om05.jpg pt/p5.jpg
# カードの (32,100)-(328,508) に絵を縦いっぱいに入れ（左右は少し切れる）、ふちをぼかす。顔のアイコンは絵の上の方を切り出す
import sys
from PIL import Image, ImageDraw, ImageFilter
src_p, card_p, face_p = sys.argv[1:4]
fb = [float(x) for x in sys.argv[4:8]] if len(sys.argv) >= 8 else [.3, .12, .7, .52] # 顔のアイコンにする範囲（絵の幅・高さの割合）
src = Image.open(src_p).convert('RGB'); W, H = src.size
card = Image.open(card_p).convert('RGB')
x0, y0, x1, y1 = 22, 100, 328, 508; w, h = x1 - x0, y1 - y0
big = src.resize((h + 20, h + 20), Image.LANCZOS); off = (big.size[0] - w) // 2
patch = big.crop((off, 10, off + w, 10 + h))
mk = Image.new('L', (w, h), 0); ImageDraw.Draw(mk).rectangle((2, 5, w - 5, h - 5), fill=255); mk = mk.filter(ImageFilter.GaussianBlur(2))
card.paste(patch, (x0, y0), mk); card.save(card_p, quality=88)
src.crop((int(W * fb[0]), int(H * fb[1]), int(W * fb[2]), int(H * fb[3]))).resize((150, 150), Image.LANCZOS).save(face_p, quality=88)
print('ok', card_p, face_p)
