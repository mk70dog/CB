# 届いた結果札の絵を入れる：python3 tools/put_rcard.py 絵 rN_L [絵 rN_L ...]（9:10 に切って 540×600。GEM・依頼書の DONE にも足す）
import sys, re
from PIL import Image
a = sys.argv[1:]
for f, o in zip(a[0::2], a[1::2]):
  im = Image.open(f).convert('RGB'); W, H = im.size; r = 0.9
  if W / H > r: w = int(H * r); x = (W - w) // 2; im = im.crop((x, 0, x + w, H))
  else: h = int(W / r); y = int((H - h) * 0.4); im = im.crop((0, y, W, y + h))
  im.resize((540, 600), Image.LANCZOS).save(f'rcard/{o}.jpg', quality=88)
  for p, v in (('tools/rcard_lv.py', 'GEM'), ('tools/irai_rcard.py', 'DONE')):
    s = open(p).read(); m = re.search(rf"^{v} = (\{{.*?\}}|set\(\))", s, re.M); S = eval(m.group(1)) | {o}
    s = s[:m.start(1)] + '{' + ', '.join(repr(k) for k in sorted(S)) + '}' + s[m.end(1):]; open(p, 'w').write(s)
  print(o)
