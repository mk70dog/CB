# 人物札（pc/*.jpg）の下の欄を書き直す（v285）：流派・武器を1行に、その下に金の縁の「能力」の枠。
# 能力は、プログラムで本当に効くものだけ（tools/abil_list.js が engine.js から集める）。能力がない人は「特記」を書く。
# 何度かけても同じ結果になる（下の欄は、札の空いた和紙の帯で塗り直す）。使い方：リポジトリ直下で python3 tools/abil_cards.py
import os, re, ast, json, subprocess
import numpy as np
from PIL import Image, ImageDraw, ImageFont
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__))) + '/'
RG = R + 'fonts/ReggaeOne-Regular.ttf'; YJ = R + 'fonts/YujiSyuku-Regular.ttf'
f = lambda s: ImageFont.truetype(RG, int(s)); fy = lambda s: ImageFont.truetype(YJ, int(s))
INK = (26, 20, 12); RED = (163, 32, 26); GOLD = (176, 128, 40)
# 札に書く効き目（短く）
DESC = {
  'tanzutsu': ('札', '短筒', '5マス以内の正面の相手を撃つ。受けでは止まらない。1ゲーム2発'),
  'nukiuchi': ('札', '抜き打ち', 'どの構えからでも斬れて、攻め＋2。1ゲーム1回'),
  'sandan': ('札', '三段突き', '中段から、止められても三度まで続けて突く'),
  'katate': ('札', '片手打ち', '上段・八相から、2マス先まで届く。攻め−1'),
  'kodachi': ('札', '小太刀', '中段・下段から、ふところへ入る。受け止めでは止まらない'),
  'mikiri': ('札', '見切り', '下段で待ち、どの技も止める。止められた相手は遅れ3'),
  'kabuto': ('札', '兜割り', '上段から面、攻め＋2。受け止めでは止まらない'),
  'yari': ('性質', '槍', '突きが2マス先まで届く（間が空いていること）。狭い所では攻め−1'),
  'shodachi': ('性質', '初太刀', '最初の一太刀は攻め＋2。外すと次の巡の終わりまで守り−1'),
  'kairiki': ('性質', '怪力', '受け止めで止められても、相手に遅れ1'),
  'hitokiri': ('性質', '人斬り', 'となりの敵の剣気に萎縮しない'),
}
ONLY = {'duel': '決闘', 'omiya': '近江屋', 'yagi': '八木邸', 'sakurada': '桜田門外', 'brawl': '乱戦'}
WPN = {'yg06': '槍'}  # 八木邸の原田も槍（2026-12-18 ダルマさん）

def plist(fn, key='P'):
  s = open(fn).read(); m = re.search(r'\n' + key + r'\s*=\s*\[', s); a = s.index('[', m.start()); d = 0
  for i in range(a, len(s)):
    d += s[i] == '['; d -= s[i] == ']'
    if d == 0: return ast.literal_eval(s[a:i + 1])
DATA = {}
for tag, L in [('om', plist(R + 'src/chars/build.py')), ('yg', plist(R + 'src/chars/build_yagi.py')), ('sk', plist(R + 'src/chars/build_sakurada.py')), ('rs', plist(R + 'tools/build_cards.py', 'RS'))]:
  for k, p in enumerate(L): DATA[f'{tag}{k:02d}'] = p
AB = json.loads(subprocess.check_output(['node', R + 'tools/abil_list.js']))

def wrap(d, t, font, w):
  out, cur = [], ''
  for ch in t:
    if d.textlength(cur + ch, font=font) > w and cur: out.append(cur); cur = ch
    else: cur += ch
  return out + [cur]
def has_icon(im):  # 右下に特技の札の絵があるか
  a = np.asarray(im.crop((492, 690, 598, 830)).convert('L'), dtype=float); return a.std() > 40
def build(fid):
  p = DATA[fid]; name, ryu, wpn, note = p[0], p[9], p[11], p[12]; wpn = WPN.get(fid, wpn)
  ab = AB.get(fid, {'sp': {}, 'tr': {}}); items = []
  for kind in ('sp', 'tr'):
    for k, where in ab[kind].items():
      if k not in DESC: continue
      kd, n, t = DESC[k]
      if fid in ('om00',) or (len(where) == 1 and where[0] == 'duel' and fid.startswith('om')): n += f'（{ONLY[where[0]]}だけ）'
      items.append((kd, n, t))
  src = R + f'pc/{fid}.jpg'; im = Image.open(src).convert('RGB'); icon = has_icon(im)
  strip = im.crop((40, 516, 482, 552))
  for y in range(553, 752, 36): im.paste(strip, (40, y))
  if not icon:
    s2 = im.crop((40, 516, 600, 552))
    for y in range(553, 752, 36): im.paste(s2, (40, y))
  d = ImageDraw.Draw(im)
  y = 562; d.text((50, y), '流派', font=f(22), fill=RED); fs = 23
  while fs > 15 and d.textlength(ryu, font=fy(fs)) > 230: fs -= 1
  d.text((112, y + (23 - fs) / 2 - 1), ryu, font=fy(fs), fill=INK)
  xw = max(350, 112 + int(d.textlength(ryu, font=fy(fs))) + 24); d.text((xw, y), '武器', font=f(22), fill=RED)
  ws = 23
  while ws > 14 and d.textlength(wpn, font=fy(ws)) > 586 - (xw + 62): ws -= 1
  d.text((xw + 62, y + (23 - ws) / 2 - 1), wpn, font=fy(ws), fill=INK)
  x0, y0, x1 = 44, 604, (480 if icon else 586)
  if not items:  # 能力なし：特記を書く
    if note:
      d.text((50, 620), '特記', font=f(22), fill=RED); L = wrap(d, note, fy(21), x1 - 112 - 6)[:3]
      for j, ln in enumerate(L): d.text((112, 619 + j * 30), ln, font=fy(21), fill=INK)
    im.save(src, quality=90); return im, 0
  for ts in (19, 18, 17, 16):  # 枠が「胆」の行（760）より上に収まる字の大きさ
    rows = [(kd, n, wrap(d, t, fy(ts), x1 - x0 - 24)) for kd, n, t in items]
    h = 10 + sum(30 + len(l) * (ts + 5) + 6 for _, _, l in rows)
    if y0 + h <= 756: break
  d.rounded_rectangle((x0, y0, x1, y0 + h), 8, fill=(252, 244, 222), outline=GOLD, width=3); y = y0 + 10
  for kd, n, lines in rows:
    col = RED if kd == '札' else GOLD
    d.rounded_rectangle((x0 + 10, y + 2, x0 + 58, y + 28), 5, fill=col); d.text((x0 + 34, y + 3), kd, font=f(17), fill=(250, 240, 220), anchor='ma')
    d.text((x0 + 68, y - 1), n, font=f(24), fill=INK); y += 30
    for ln in lines: d.text((x0 + 14, y), ln, font=fy(ts), fill=INK); y += ts + 5
    y += 6
  im.save(src, quality=90); return im, len(items)
if __name__ == '__main__':
  done = [build(fid) for fid in sorted(DATA) if os.path.exists(R + f'pc/{fid}.jpg')]
  cw, ch, cols = 210, 293, 10
  sh = Image.new('RGB', (cols * (cw + 6) + 6, ((len(done) + cols - 1) // cols) * (ch + 6) + 6), (42, 36, 28))
  for i, (c, _) in enumerate(done): sh.paste(c.resize((cw, ch)), (6 + (i % cols) * (cw + 6), 6 + (i // cols) * (ch + 6)))
  sh.save('/tmp/cards_abil.jpg', quality=85); print(len(done), 'cards,', sum(1 for _, n in done if n), 'with abilities')
