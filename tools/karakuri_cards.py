# v871：からくり錠の札（k46〜k50）。人物を、射程の印と題字にかからない所へ置いてから札にする。python3 tools/karakuri_cards.py [nuku kae tashi tsure kagi]
import subprocess, os, sys
from PIL import Image
J = {'nuku': (46, '抜く', 1, 1), 'kae': (47, '取り替える', 1, 4), 'tashi': (48, '確かめる', 2, 4), 'tsure': (49, '連れて行く', 1, 4), 'kagi': (50, '鍵を拾う', 1, 4), 'hikizu': (51, '引きずる', 2, 4)}
B = {'nuku': ((60, 530, 1160, 2160), .70, .09), 'kagi': ((80, 760, 1220, 2170), .54, .09), 'kae': ((140, 250, 1130, 2180), .72, .32), 'tashi': ((100, 410, 1040, 2170), .70, .27), 'tsure': ((90, 640, 1420, 2080), .55, .03)} # 切る所・背の高さ（絵の高さの割合）・左のあき
s = open('tools/reach_v834.py', encoding='utf-8').read(); exec(s[:s.index('# 砂かけ目潰し：題字')])
for k in sys.argv[1:] or [k for k in B if os.path.exists(f'art/{k}_src.jpg')]:
    n, t, h, v = J[k]; i = Image.open(f'art/{k}_src.jpg').convert('RGB'); box, H, X = B[k]; a = i.crop(box); z = 2304 * H / a.height; a = a.resize((round(a.width * z), round(a.height * z)), Image.LANCZOS)
    c = Image.new('RGB', (1728, 2304), (255, 255, 255)); c.paste(a, (round(1728 * X), 2304 - a.height - 150)); c.save('/tmp/kc_in.png')
    subprocess.run(['python3', 'tools/new_sp_card.py', k, t, str(h), str(v), '/tmp/kc_in.png', '', '1.0'], env=dict(os.environ, PLAIN='1', OUT=f'cards/k{n}.jpg'), check=True)
    if n > 46: put(f'cards/k{n}.jpg', f'cards/r_k{n}.jpg', diagram(ADJ) if n < 49 else ring(8), *((22, 98) if n > 48 else (18, 96)))
