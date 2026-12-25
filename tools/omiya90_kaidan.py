# 近江屋の二階（b2.jpg）の階段：下りる先（南）が暗く見えるように、段の絵を上下に返す（ダルマさん 2026-12-25「立体感がのぼり下りが逆」）
# omiya90_gemini.py で b2.jpg を作り直したあとに1回だけ流す（もう直っていれば何もしない）
import os, sys
from PIL import Image, ImageOps, ImageStat
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
B = (1349, 2948, 1431, 3204); a = Image.open('b2.jpg').convert('RGB'); c = a.crop(B); m = lambda im: ImageStat.Stat(im.convert('L')).mean[0]
if m(c.crop((0, 0, c.width, 60))) > m(c.crop((0, c.height - 60, c.width, c.height))): sys.exit('もう直っている')
a.paste(ImageOps.flip(c), B[:2]); a.save('b2.jpg', quality=90, optimize=True); print('直した')
