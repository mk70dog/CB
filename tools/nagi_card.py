# v883：なぎ払い（芹沢）の札。python3 tools/nagi_card.py [背の高さ 左のあき 下のあき]　射程の印・題字・速さの丸に、顔と刀がかからない所へ置く
import subprocess, os, sys
from PIL import Image
H, X, Y = [float(v) for v in (sys.argv[1:4] or (.54, .075, .115))]
i = Image.open('art/nagi_src.jpg').convert('RGB').point(lambda v: min(255, int(v * 255 / 250))).crop((10, 660, 1140, 1760)); z = 2304 * H / i.height; i = i.resize((round(i.width * z), round(i.height * z)), Image.LANCZOS)
c = Image.new('RGB', (1728, 2304), (255, 255, 255)); c.paste(i, (round(1728 * X), round(2304 * (1 - Y)) - i.height)); c.save('/tmp/ng_in.png')
subprocess.run(['python3', 'tools/new_sp_card.py', 'nagi', 'なぎ払い', '2', '3', '/tmp/ng_in.png', '', '1.0'], check=True)
s = open('tools/reach_v834.py', encoding='utf-8').read(); exec(s[:s.index('# 砂かけ目潰し：題字')])
put('cards/s_nagi.jpg', 'cards/r_s_nagi.jpg', diagram(ADJ), bg=False)
