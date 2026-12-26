# 藤吉の札（Gemini の絵から）：python3 tools/card_tokichi.py harite 張り手 1 2 art/harite_src.jpg [幅252] [x14] [下の端484]
import sys, os
from PIL import Image, ImageOps, ImageDraw
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
key, name, t, sp, fn = sys.argv[1:6]; w, x, yb = [int(v) for v in (sys.argv[6:9] + ['252', '14', '484'][len(sys.argv) - 6:])]
src = open('tools/build_cards_ac.py').read(); ns = {'__file__': os.path.abspath('tools/build_cards_ac.py'), '__name__': 'x'}; exec(src[:src.index('def result')], ns)
im = ImageOps.exif_transpose(Image.open(fn)).convert('RGB').point(lambda v: 255 if v > 246 else v)
bb = im.convert('L').point(lambda v: 255 if v < 205 else 0).getbbox(); im = im.crop(bb); im = im.resize((w, round(im.height * w / im.width)), Image.LANCZOS)
c = Image.new('RGB', (330, 440), 'white'); c.paste(im, (x, yb - 70 - im.height))  # action() は (10,70) に置く
c = ns['action'](c, name, '', int(t), int(sp)); d = ImageDraw.Draw(c)
d.rounded_rectangle((30, 470, 110, 550), 10, fill=ns['INK']); d.text((70, 478), '特', font=ns['f'](56), fill=ns['CRM'], anchor='ma')
c = c.convert('RGB').resize((240, 348), Image.LANCZOS); c.save(f'cards/s_{key}.jpg', quality=92)
rs = open('tools/reach_cards.py').read(); g = {}; exec(rs[:rs.index('for n, hit in JOBS.items():')], g); g = g['diagram'](g['ADJ']); c = c.convert('RGBA')
c.alpha_composite(g, (18, 96)); c.convert('RGB').save(f'cards/r_s_{key}.jpg', quality=92)
