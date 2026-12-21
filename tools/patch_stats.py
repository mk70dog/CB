# v504：剣客札の攻・守の箱と駒を新しい値に描き直す（絵はそのまま）。リポジトリ直下で
#   python3 tools/patch_stats.py rs34 7 5 [rs27 5 5 ...]
# 先に card_units.json を直しておく（このスクリプトが直す）。胆は変えない
import sys, os, json, subprocess
from PIL import Image, ImageDraw
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R)
src = open('tools/build_cards.py', encoding='utf-8').read(); g = {'__file__': R + '/tools/build_cards.py'}; exec(src[:src.index('def card(')], g)
f, kan = g['f'], g['kan']; CRM = (246, 233, 208)
a = sys.argv[1:]; ch = [(a[i], int(a[i + 1]), int(a[i + 2])) for i in range(0, len(a), 3)]
U = json.load(open('tools/card_units.json', encoding='utf-8'))
for k, at, df in ch:
  U[k]['atk'], U[k]['def'] = at, df
  im = Image.open(f'pc/{k}.jpg').convert('RGB'); dr = ImageDraw.Draw(im)
  for n, (lb, v) in enumerate([('攻撃', at), ('守備', df)]):
    x0, y0 = 330, 110 + n * 92; dr.rounded_rectangle((x0, y0, x0 + 84, y0 + 84), 6, fill=(179, 38, 30))
    dr.text((x0 + 42, y0 + 10), lb, font=f(19), fill=CRM, anchor='ma'); dr.text((x0 + 42, y0 + 34), kan[v], font=f(38), fill=CRM, anchor='ma')
  im.save(f'pc/{k}.jpg', quality=88)
json.dump(U, open('tools/card_units.json', 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
os.makedirs('/tmp/cnt', exist_ok=True)
subprocess.run(['python3', 'tools/render_counters.py', 'tools/card_units.json', '/tmp/cnt', '1'], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
subprocess.run(['python3', 'tools/card_recounter.py', 'pc', *[k for k, _, _ in ch]], check=True, stdout=subprocess.DEVNULL)
print('ok', [k for k, _, _ in ch])
