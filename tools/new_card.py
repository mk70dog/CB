# v495：剣客札を1枚だけ新しく作る（build_cards.py の RS に足した人を、ほかの札を作り直さずに）。リポジトリ直下で
#   python3 tools/new_card.py rs27 絵.jpg
# 1) build_cards の card() で下地 2) patch_mor で胆の欄 3) card_recounter で駒 4) 両手・片手の行を消す 5) abil_cards で下の欄（ほかの札は元に戻す）6) put_portrait で絵と顔
# 先に：build_cards.py の RS の終わりに人を足す・tools/card_units.json に駒の値・tools/card_cnt_place.json に [320,124]
import sys, os, json, subprocess, shutil
from PIL import Image
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); os.chdir(R)
key, art = sys.argv[1], sys.argv[2]; n = int(key[2:]) - 0
b = open('tools/build_cards.py', encoding='utf-8').read(); g = {'__file__': R + '/tools/build_cards.py'}
exec(b[:b.index('allc = []')], g)
p = g['RS'][n]; pr = g['crop'](*p[13:]); s, c = g['SIDE_RS'][p[2]]
g['card'](p[:13], pr, s, c, None).save(f'pc/{key}.jpg', quality=88)
json.dump({key: [p[5] - 2, p[0]]}, open('/tmp/mor.json', 'w'), ensure_ascii=False)
run = lambda *a: subprocess.run(['python3', *a], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
run('tools/patch_mor.py', 'pc', key); os.makedirs('/tmp/cnt', exist_ok=True); run('tools/render_counters.py', 'tools/card_units.json', '/tmp/cnt', '1')
run('tools/card_recounter.py', 'pc', key)
P = g['PAPER'].convert('RGB'); im = Image.open(f'pc/{key}.jpg').convert('RGB'); im.paste(P.crop((40, 522, 590, 575)), (40, 522)); im.save(f'pc/{key}.jpg', quality=88)
if p[10] == '抜き打ち':  # v576：特技の札の小さな絵（右下）を、斎藤一の札から写す
  B = (485, 685, 598, 845); im = Image.open(f'pc/{key}.jpg').convert('RGB'); im.paste(Image.open('pc/rs01.jpg').convert('RGB').crop(B), B[:2]); im.save(f'pc/{key}.jpg', quality=88)
keep = {}
for f in os.listdir('pc'):
  if f != key + '.jpg': keep[f] = open('pc/' + f, 'rb').read()
run('tools/abil_cards.py')
for f, d in keep.items(): open('pc/' + f, 'wb').write(d)
run('tools/put_portrait.py', art, f'pc/{key}.jpg', f'pt/{key}.jpg', '0', '0', '1', '1', '--washi'); print('ok', key)
