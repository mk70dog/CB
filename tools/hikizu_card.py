# v884：引きずるの札（k51）。python3 tools/hikizu_card.py [背の高さ 左のあき 下のあき]　射程の印・題字・速さの丸に、人物がかからない所へ置く
import subprocess, os, sys
from PIL import Image
H, X, Y = [float(v) for v in (sys.argv[1:4] or (.56, .05, .01))]
i = Image.open('art/hikizu_src.jpg').convert('RGB'); k = i.width / 1659
i = i.point(lambda v: min(255, int(v * 255 / 250))).crop([round(v * k) for v in (50, 730, 1170, 2085)])
z = 2304 * H / i.height; i = i.resize((round(i.width * z), round(i.height * z)), Image.LANCZOS)
c = Image.new('RGB', (1728, 2304), (255, 255, 255)); c.paste(i, (round(1728 * X), round(2304 * (1 - Y)) - i.height)); c.save('/tmp/hk_in.png')
subprocess.run(['python3', 'tools/new_sp_card.py', 'hikizu', '引きずる', '2', '4', '/tmp/hk_in.png', '', '1.0'], env=dict(os.environ, PLAIN='1', OUT='cards/k51.jpg'), check=True)
s = open('tools/reach_v834.py', encoding='utf-8').read(); exec(s[:s.index('# 砂かけ目潰し：題字')])
put('cards/k51.jpg', 'cards/r_k51.jpg', diagram(ADJ), bg=False)
