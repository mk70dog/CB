# 「開ける」「閉じる」の札（Gemini の絵から）：python3 tools/card_door.py 37 開ける art/open_src.jpg
import sys, os
from PIL import Image, ImageOps, ImageChops
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
src = open('tools/build_cards_ac.py').read(); i = src.index('def action'); j = src.index('def result')
ns = {'__file__': os.path.abspath('tools/build_cards_ac.py'), '__name__': 'x'}
exec(src[:i] + src[i:j], ns)
k, name, fn = sys.argv[1:4]
im = ImageOps.exif_transpose(Image.open(fn)).convert('RGB')
bb = im.convert('L').point(lambda v: 255 if v < 215 else 0).getbbox()
im = im.crop((max(0, bb[0] - 12), max(0, bb[1] - 12), bb[2] + 12, bb[3] + 12))
# 字の下にくる余白をあけて、札の左下へ寄せる（枠 330x440）
W, H = 330, 440; s = min(326 / im.width, 372 / im.height) * float(sys.argv[4] if len(sys.argv) > 4 else 1); im = im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)
c = Image.new('RGB', (W, H), 'white'); c.paste(im, (2, H - im.height - (2 if len(sys.argv) < 5 else 8)))
p = '/tmp/door_%s.png' % k; c.save(p)
base = ns['action'](c, name, '', 1, 4)
base.convert('RGB').resize((240, 348), Image.LANCZOS).save('cards/k%s.jpg' % k, quality=92)
