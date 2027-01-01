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
  'nukiuchi': ('札', '抜き打ち', '中段・下段から、巡のはじめの攻めだけ。攻め＋2'),
  'sandan': ('札', '三段突き', '中段から、止められても三度まで続けて突く'),
  'katate': ('札', '片手打ち', '上段・八相から、2マス先の3マスに届く。攻め−1'),
  'kodachi': ('札', '小太刀', '中段・下段から、ふところへ入る。受け止めでは止まらない'),
  'nito': ('札', '二刀受け', '2手のあいだ面・袈裟・胴を受け、止めたら小刀で胴へ斬り返す（攻め−1）'),
  'kotengu': ('札', '小天狗', '一手で斬る（技は構えで決まる）。抜き打ちより遅く、突きより速い'),
  'shodachi': ('札', '初太刀', '構えの技で斬る。攻め＋2。1ゲームに1回。止められると守り−1'),
  'rikioshi': ('札', '力押し', '上段から面。受け止められても、受けた側も遅れ2'),
  'harite': ('札', '張り手', '素手で顔を張る。攻め＋2。受け止める・払うでは止まらない'),
  'taiatari': ('札', '体当たり', '素手でぶつかって1マス押す。攻め＋2。階段からは突き落とす'),
  'mikiri': ('札', '見切り', '下段で待ち、どの技も止める。止められた相手は遅れ3'),
  'kabuto': ('札', '兜割り', '上段から面、攻め＋2。受け止めでは止まらない'),
  'yari': ('札', '槍突き', '突きの代わりの札。1マス先・2マス先の3マス・3マス先の2マスに届く。攻め−1（狭い所はさらに−1）'),
  'ikkatsu': ('札', '鬼の一喝', '前方2マス以内の敵1人がひるんで遅れ1。1ゲームに1回'),
  'mikawa': ('札', '身をかわす', '攻めを1つだけ外して1マス下がる。1ゲームに1回'),
  'kt': ('性質', '肝がすわる', 'どんな敵の剣気にも萎縮しない'),
  'hitokiri': ('性質', '人斬り', '前方2マス以内の敵の剣気にも萎縮しない'),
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
_b = open(R + 'tools/build_cards.py').read(); _g = {'__file__': R + 'tools/build_cards.py'}; exec(_b[:_b.index('def card(')], _g); PAPER = _g['PAPER']
PLACE = json.load(open(R + 'tools/card_cnt_place.json'))
KAN = '〇一二三四五六七八九十'
def fix_leader(im, fid, ld):  # v286：指揮の印を駒と重ならない所（胆力の下）へ移す。前の印を消し、駒を描き直す
  im.paste(PAPER.crop((424, 424, 504, 496)), (424, 424))
  if fid in PLACE and os.path.exists(f'/tmp/cnt/{fid}.png'):
    top, size = PLACE[fid]; x0 = 592 - size; e = (round(size * 46 / 38) - size) // 2 + 2
    im.paste(PAPER.crop((x0 - 6, top - 6, 598, top + size + e)), (x0 - 6, top - 6))
    big = round(size * 46 / 38); c = Image.open(f'/tmp/cnt/{fid}.png').convert('RGBA').resize((big, big), Image.LANCZOS)
    im.paste(c, (x0 - (big - size) // 2, top - (big - size) // 2), c)
  d = ImageDraw.Draw(im); C = (179, 38, 30)
  d.rounded_rectangle((334, 390, 412, 446), 6, fill=(252, 244, 222), outline=C, width=3)
  d.text((373, 395), '指揮', font=f(17), fill=C, anchor='ma'); d.text((373, 416), KAN[ld] if isinstance(ld, int) and 0 < ld <= 10 else '○', font=f(22), fill=C, anchor='ma')
def build(fid):
  p = DATA[fid]; name, m, ld, ryu, wpn, note = p[0], p[5], p[7], p[9], p[11], p[12]; wpn = WPN.get(fid, wpn); life = max(m - 2, 1)
  ab = AB.get(fid, {'sp': {}, 'tr': {}}); items = []
  for kind in ('sp', 'tr'):
    for k, where in ab[kind].items():
      if k not in DESC: continue
      kd, n, t = DESC[k]
      if fid.startswith('om') and where == ['duel']: n += '（決闘だけ）'
      items.append((kd, n, t))
  src = R + f'pc/{fid}.jpg'; im = Image.open(src).convert('RGB'); icon = has_icon(im)
  if ld: fix_leader(im, fid, ld)
  # 下の欄を和紙で塗り直す（右下の札の絵は残す）
  im.paste(PAPER.crop((40, 553, 597, 684)), (40, 553)); xe = 484 if icon else 597; im.paste(PAPER.crop((40, 684, xe, 846)), (40, 684))
  d = ImageDraw.Draw(im); x1 = 480 if icon else 586
  # 中身の塊：流派・武器／能力の枠／特記／胆力。高さを測ってから、すき間を均等に
  blocks = [('rw', 30)]
  rows, ts = [], 20
  if items:
    for ts in (20, 19, 18, 17):
      rows = [(kd, n, wrap(d, t, fy(ts), x1 - 44 - 24)) for kd, n, t in items]
      hb = 12 + sum(32 + len(l) * (ts + 6) + 6 for _, _, l in rows)
      if hb <= 150 or ts == 17: break
    blocks.append(('box', hb))
  nl = wrap(d, note, fy(22), (x1 if items else 586) - 112 - 4)[:2 if items else 3] if note else []
  if nl and not (items and hb > 140): blocks.append(('note', len(nl) * 32))
  blocks.append(('life', 40))
  top, bot = 560, 836; free = bot - top - sum(h for _, h in blocks); gap = min(56, free / (len(blocks) + 1)); y = top + (free - gap * (len(blocks) - 1)) / 2
  for kind, h in blocks:
    if kind == 'rw':
      d.text((50, y), '流派', font=f(23), fill=RED); fs = 24
      while fs > 15 and d.textlength(ryu, font=fy(fs)) > 230: fs -= 1
      d.text((114, y + (24 - fs) / 2), ryu, font=fy(fs), fill=INK)
      xw = max(352, 114 + int(d.textlength(ryu, font=fy(fs))) + 24); d.text((xw, y), '武器', font=f(23), fill=RED); ws = 24
      while ws > 14 and d.textlength(wpn, font=fy(ws)) > 588 - (xw + 64): ws -= 1
      d.text((xw + 64, y + (24 - ws) / 2), wpn, font=fy(ws), fill=INK)
    elif kind == 'box':
      d.rounded_rectangle((44, y, x1, y + h), 8, fill=(252, 244, 222), outline=GOLD, width=3); yy = y + 10
      for kd, n, lines in rows:
        col = RED if kd == '札' else GOLD
        d.rounded_rectangle((54, yy + 2, 104, yy + 30), 5, fill=col); d.text((79, yy + 4), kd, font=f(18), fill=(250, 240, 220), anchor='ma')
        d.text((114, yy), n, font=f(25), fill=INK); yy += 32
        for ln in lines: d.text((58, yy), ln, font=fy(ts), fill=INK); yy += ts + 6
        yy += 6
    elif kind == 'note':
      d.text((50, y), '特記', font=f(23), fill=RED)
      for k, ln in enumerate(nl): d.text((114, y + k * 32), ln, font=fy(22), fill=INK)
    else:  # 胆力の欄：番号つきの枠を胆の数だけ
      d.text((50, y + 6), '胆力', font=f(23), fill=RED); bw = min(40, (x1 - 120 - 6 * (life - 1)) // life)
      for k in range(life):
        bx = 122 + k * (bw + 6); d.rounded_rectangle((bx, y, bx + bw, y + 38), 5, outline=RED, width=2, fill=(252, 247, 236))
        d.text((bx + bw / 2, y + 8), str(k + 1), font=f(19), fill=RED, anchor='ma')
    y += h + gap
  im.save(src, quality=90); return im, len(items)
if __name__ == '__main__':
  done = [build(fid) for fid in sorted(DATA) if os.path.exists(R + f'pc/{fid}.jpg')]
  cw, ch, cols = 210, 293, 10
  sh = Image.new('RGB', (cols * (cw + 6) + 6, ((len(done) + cols - 1) // cols) * (ch + 6) + 6), (42, 36, 28))
  for i, (c, _) in enumerate(done): sh.paste(c.resize((cw, ch)), (6 + (i % cols) * (cw + 6), 6 + (i // cols) * (ch + 6)))
  sh.save('/tmp/cards_abil.jpg', quality=85); print(len(done), 'cards,', sum(1 for _, n in done if n), 'with abilities')
