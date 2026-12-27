# 人物カード（pc/*.jpg）と顔の印（pt/*.jpg）を、新しい墨絵の似顔絵（src/gemini/portraits_*.jpg）から作り直す。
# 地は白い和紙（濃いめ）、名前・数字は Reggae One、説明文は佑字 肅（どちらも fonts/）。
# 使い方：リポジトリ直下で python3 tools/build_cards.py
import os, re, ast, math, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
R = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
G = R + '/src/gemini/'; C = R + '/src/chars/'
RG = R + '/fonts/ReggaeOne-Regular.ttf'; YJ = R + '/fonts/YujiSyuku-Regular.ttf'
f = lambda s: ImageFont.truetype(RG, int(s)); fy = lambda s: ImageFont.truetype(YJ, int(s))
BG = (250, 249, 244); INK = (26, 20, 12); RED = (163, 32, 26); BRN = (107, 74, 44); CRM = (246, 233, 208)
kan = '〇一二三四五六七八九十'
W, H = 630, 880

# ---- 似顔絵の切り出し（絵ごとに枠の位置がちがう）----
def sheet(name): return Image.open(G + f'portraits_{name}.jpg').convert('RGB')
def crop(name, i):
  im = sheet(name); w, h = im.size; c, r = i % 4, i // 4
  if name == 'roster_A': x0, y0, s = w * (c * .25 + .025), h * (.02 + r * .49), w * .2
  elif name == 'roster_B': x0, y0, s = w * (.01 + c * .248 + .02), h * (.03 + r * .5), w * .2
  else: x0, y0, s = w * (.04 + c * .237 + .012), h * (.05 + r * .42 + .01), w * .185
  p = im.crop((int(x0), int(y0), int(x0 + s), int(y0 + s))).resize((330, 330), Image.LANCZOS)
  return p.point(lambda v: min(255, int(v * 255 / 232)))  # 紙の色を白へ

# ---- 白い和紙 ----
def washi(seed=5, n=2800, st=1.5):
  rng = np.random.default_rng(seed)
  low = rng.normal(0, 1, (H // 40 + 2, W // 40 + 2))
  low = Image.fromarray(((low - low.min()) / np.ptp(low) * 255).astype('uint8')).resize((W, H), Image.BICUBIC).filter(ImageFilter.GaussianBlur(30))
  a = np.asarray(low, float) / 255 - .5
  im = Image.fromarray(np.clip(np.zeros((H, W, 3)) + np.array(BG, float) + a[..., None] * st * 14, 0, 255).astype('uint8'))
  d = ImageDraw.Draw(im); rnd = random.Random(seed)
  for _ in range(n):  # 楮の繊維
    x, y = rnd.uniform(0, W), rnd.uniform(0, H); ang = rnd.uniform(0, 6.28); L = rnd.randint(20, 90); c = rnd.randint(-int(22 * st), -4); pts = []
    for t in range(L // 4): ang += rnd.uniform(-.25, .25); x += 4 * math.cos(ang); y += 4 * math.sin(ang); pts.append((x, y))
    d.line(pts, fill=tuple(max(0, v + c) for v in BG), width=1)
  for _ in range(int(60 * st)):  # ちり
    x, y = rnd.uniform(0, W), rnd.uniform(0, H); r = rnd.uniform(.6, 1.6); c = rnd.randint(-60, -25)
    d.ellipse((x - r, y - r, x + r, y + r), fill=tuple(max(0, v + c) for v in BG))
  return im.filter(ImageFilter.GaussianBlur(.5))
PAPER = washi()
PAPER = Image.new(PAPER.mode, PAPER.size, (255, 255, 255) + ((255,) if PAPER.mode == 'RGBA' else ()))  # v513：地は真っ白（ダルマさん）。和紙に戻すときはこの行を消す

def card(p, por, side, col, cnt=None):
  n, yomi, sd, a, d, m, rx, ld, sk, ryu, tok, wpn, note = p[:13]
  im = Image.new('RGB', (W, H), (42, 36, 28)); dr = ImageDraw.Draw(im)
  mk0 = Image.new('L', (W, H), 0); ImageDraw.Draw(mk0).rounded_rectangle((0, 0, W - 1, H - 1), 14, fill=255); im.paste(PAPER, (0, 0), mk0)
  # 似顔絵：和紙に乗算でなじませ、ふちをぼかす
  mk = Image.new('L', (330, 330), 0); ImageDraw.Draw(mk).rectangle((30, 20, 300, 320), fill=255); mk = mk.filter(ImageFilter.GaussianBlur(16))
  base = im.crop((0, 130, 330, 460)); im.paste(Image.composite(ImageChops.multiply(base, por), base, mk), (0, 130))
  dr.rounded_rectangle((6, 6, W - 7, H - 7), 12, outline=BRN, width=5)
  dr.rounded_rectangle((22, 22, W - 23, H - 23), 4, outline=RED, width=3); dr.rectangle((30, 30, W - 31, H - 31), outline=RED, width=1); dr.rectangle((30, 30, W - 31, 50), fill=col)
  fsz = 56 if len(n) <= 4 else 48 if len(n) <= 6 else 40; y = 50
  for ch in n: dr.text((565, y), ch, font=f(fsz * 1.06), fill=INK, anchor='ma'); y += fsz * 1.02
  y = 60
  for ch in yomi:
    if ch == ' ': y += 8; continue
    dr.text((503, y), ch, font=f(18 * 1.06), fill=BRN, anchor='ma'); y += 19
  dr.text((50, 62), side, font=f(22), fill=col)
  for j, (l, v) in enumerate([('攻撃', a), ('守備', d), ('胆力', m)]):
    x0, y0 = 330, 110 + j * 92; dr.rounded_rectangle((x0, y0, x0 + 84, y0 + 84), 6, fill=(179, 38, 30))
    dr.text((x0 + 42, y0 + 10), l, font=f(19), fill=CRM, anchor='ma'); dr.text((x0 + 42, y0 + 34), kan[v], font=f(38), fill=CRM, anchor='ma')
  dr.text((373, 394), '崩れると' + kan[max(m - 2, 0)], font=f(17), fill=BRN, anchor='ma')
  dr.ellipse((336, 420, 408, 492), fill=BG, outline=(179, 38, 30), width=4); dr.text((372, 432), '反応', font=f(16), fill=(179, 38, 30), anchor='ma'); dr.text((372, 452), kan[rx] if rx else '—', font=f(26), fill=(179, 38, 30), anchor='ma')
  if ld: dr.rounded_rectangle((430, 430, 496, 486), 6, outline=(179, 38, 30), width=3); dr.text((463, 436), '指揮', font=f(15), fill=(179, 38, 30), anchor='ma'); dr.text((463, 458), '○', font=f(20), fill=(179, 38, 30), anchor='ma')
  y0 = 512; dr.line((46, y0, W - 46, y0), fill=RED, width=1)
  for j, l in enumerate(['両手', '片手', '組討', '二刀']):
    x = 50 + j * 134; dr.text((x, y0 + 12), l, font=f(24), fill=INK); v = sk[j]
    dr.text((x + 112, y0 + 10), v, font=f(27), fill=RED if v == '×' else INK, anchor='ra')
  rows = [('流派', ryu), ('得意', tok), ('武器', wpn), ('特記', note)]; yw = y0 + 76 + len(rows) * 40 + 8; step = (yw - 6 - (y0 + 54)) / len(rows)
  for j, (l, v) in enumerate(rows):
    y = y0 + 54 + j * step; dr.text((50, y), l, font=f(22), fill=RED); lim = (W - 50 - 112) if (j < 3 or not cnt) else (W - 156 - 112); fs = 24
    while fs > 15 and dr.textlength(v, font=fy(fs)) > lim: fs -= 1
    dr.text((112, y + (24 - fs) / 2 - 2), v, font=fy(fs), fill=INK)
  dr.text((50, yw + 4), '傷', font=f(19), fill=RED)
  for j, t in enumerate(['軽', '軽', '重', '瀕']): dr.rounded_rectangle((104 + j * 62, yw, 156 + j * 62, yw + 32), 4, outline=RED, width=2); dr.text((130 + j * 62, yw + 7), t, font=f(16), fill=RED, anchor='ma')
  if cnt:
    c = Image.open(cnt).convert('RGBA').resize((97, 97), Image.LANCZOS); im.paste(c, (W - 90 - 48, yw + 10 - 48), c)
  return im
def face(por):  # 顔の印：髪の上端と頭の中心を墨の濃さから探し、顔が円のまん中に来るように切る
  g = por.convert('L'); w, h = g.size; px = g.load(); S = 170
  dark = [[x for x in range(30, w - 30) if px[x, y] < 120] for y in range(h)]
  line = [len(r) > (w - 60) * .45 for r in dark]  # シートの枠線（横に長い墨）は頭ではない
  line = [any(line[max(0, y - 5):y + 6]) for y in range(h)]
  y0 = next((y for y in range(12, h - 8) if all(not line[k] and len(dark[k]) >= 4 for k in range(y, y + 8))), 10)
  xs = sorted(x for y in range(y0 + 15, min(h, y0 + 110)) if not line[y] for x in dark[y]); cx = (xs[len(xs) // 10] + xs[len(xs) * 9 // 10]) // 2 if xs else w // 2
  top = max(0, min(h - S, y0 - 14)); left = max(0, min(w - S, cx - S // 2))
  c = por.crop((left, top, left + S, top + S))
  return c.resize((150, 150), Image.LANCZOS)

def plist(fn):
  s = open(C + fn).read(); return ast.literal_eval(re.search(r'\nP\s*=\s*(\[.*?\])\n(?=\S)', s, re.S).group(1))
OM, SK, YG = plist('build.py'), plist('build_sakurada.py'), plist('build_yagi.py')
for p in OM:  # 近江屋の指揮は数字（-1 は指揮なし扱い）
  pass
SIDE_OM = {'tosa': ('土佐・海援隊', (47, 93, 116)), 'mima': ('京都見廻組', (34, 37, 43)), 'omi': ('近江屋', (122, 82, 50))}
SIDE_SK = {'tosa': ('水戸・薩摩の浪士', (47, 93, 116)), 'mima': ('彦根藩（井伊家の行列）', (34, 37, 43))}
SIDE_YG = {'tosa': ('芹沢派（壬生浪士組）', (47, 93, 116)), 'mima': ('刺客（壬生浪士組）', (34, 37, 43))}
POR_OM = [('redraw_C', i) for i in range(8)] + [('redraw_D', i) for i in range(4)]
POR_YG = [('redraw_D', 4), ('redraw_D', 5), ('redraw_D', 6), ('redraw_D', 7), ('redraw_E', 0), ('redraw_E', 1), ('roster_B', 5)]
POR_SK = [('redraw_E', i) for i in range(2, 8)] + [('redraw_F', i) for i in range(8)]
# 名簿の13人（ゲームにはまだ出ない）。数値は docs/CB_Roster.md（攻めは7まで）
RS = [('永倉新八', 'ながくら しんぱち', 'sg', 7, 5, 9, 1, 0, ['+1', '0', '0', '×'], '神道無念流', '「一に永倉」と評された腕', '打刀', '新選組二番組長', 'roster_A', 0),
      ('斎藤一', 'さいとう はじめ', 'sg', 7, 4, 9, 1, 0, ['0', '+1', '0', '×'], '一刀流（伝）', '抜き打ち', '打刀', '新選組三番組長。無口', 'roster_A', 1),
      ('桂小五郎', 'かつら こごろう', 'sh', 7, 5, 8, 1, 0, ['+1', '0', '0', '×'], '神道無念流', '逃げ上手', '打刀', '練兵館の塾頭。「逃げの小五郎」', 'roster_A', 2),
      ('武市半平太', 'たけち はんぺいた', 'sh', 6, 5, 9, 2, 1, ['0', '0', '0', '×'], '鏡心明智流', '指揮', '打刀', '土佐勤王党の盟主', 'roster_A', 3),
      ('岡田以蔵', 'おかだ いぞう', 'sh', 7, 3, 8, 1, 0, ['+1', '0', '0', '×'], '鏡心明智流', '人斬り', '打刀', '幕末四大人斬りの一人', 'roster_A', 4),
      ('田中新兵衛', 'たなか しんべえ', 'sh', 6, 4, 10, 1, 0, ['+1', '0', '0', '×'], '薬丸自顕流（伝）', '人斬り', '打刀', '幕末四大人斬りの一人', 'roster_A', 5),
      ('河上彦斎', 'かわかみ げんさい', 'sh', 7, 3, 9, 1, 0, ['0', '+1', '0', '×'], '我流（伝）', '片手抜き打ち', '打刀', '幕末四大人斬りの一人', 'roster_A', 6),
      ('中村半次郎', 'なかむら はんじろう', 'sh', 7, 4, 10, 1, 0, ['+1', '0', '0', '×'], '示現流（伝）', '初太刀', '打刀', '幕末四大人斬りの一人', 'roster_A', 7),
      ('男谷精一郎', 'おだに せいいちろう', 'bk', 8, 6, 7, 1, 0, ['+1', '0', '0', '×'], '直心影流', '見切り', '打刀', '剣聖と呼ばれた幕臣', 'roster_B', 0),
      ('榊原鍵吉', 'さかきばら けんきち', 'bk', 7, 5, 9, 2, 0, ['+1', '0', '0', '×'], '直心影流', '兜割り', '打刀', '最後の剣客', 'roster_B', 1),
      ('山岡鉄舟', 'やまおか てっしゅう', 'bk', 7, 6, 10, 2, 0, ['+1', '0', '0', '×'], '北辰一刀流', '—', '打刀', '無刀流を開く', 'roster_B', 2),
      ('伊庭八郎', 'いば はちろう', 'bk', 7, 5, 9, 1, 0, ['+1', '0', '0', '×'], '心形刀流', '—', '打刀', '伊庭の小天狗', 'roster_B', 3),
      ('近藤勇', 'こんどう いさみ', 'sg', 6, 5, 10, 1, 2, ['+1', '0', '0', '×'], '天然理心流', '指揮', '打刀（虎徹と伝わる）', '新選組局長', 'roster_B', 4),
      ('井上源三郎', 'いのうえ げんざぶろう', 'sg', 5, 5, 9, 2, 0, ['+1', '0', '0', '×'], '天然理心流', '—', '打刀', '新選組六番組長。最年長の組長', 'roster_B', 4),  # v228：絵は put_portrait で差し替え
      ('高橋泥舟', 'たかはし でいしゅう', 'bk', 6, 6, 9, 2, 0, ['+1', '0', '0', '×'], '自得院流槍術', '槍', '槍', '幕末三舟の一人。鉄舟の義兄', 'roster_B', 4),  # v230
      ('斎藤弥九郎', 'さいとう やくろう', 'kk', 7, 5, 7, 2, 0, ['+1', '0', '0', '×'], '神道無念流', '—', '打刀', '練兵館を開く。「力の斎藤」', 'roster_B', 4),  # v232
      ('吉村貫一郎', 'よしむら かんいちろう', 'sg', 6, 5, 9, 2, 0, ['+1', '0', '0', '×'], '北辰一刀流・神道流', '—', '打刀', '新選組の撃剣師範。盛岡藩を脱藩', 'roster_B', 4),  # v232
      ('谷三十郎', 'たに さんじゅうろう', 'sg', 5, 5, 8, 2, 0, ['+1', '0', '0', '×'], '直心流・種田流槍術', '槍は「千石」と言われた', '打刀', '新選組七番組長。祇園で急死', 'roster_B', 4),  # v232
      ('島田魁', 'しまだ かい', 'sg', 5, 6, 9, 2, 0, ['+1', '0', '+1', '×'], '心形刀流', '怪力（組討）', '打刀', '新選組二番組伍長。寡黙な巨漢', 'roster_B', 4),  # v234
      ('大石鍬次郎', 'おおいし くわじろう', 'sg', 7, 4, 8, 2, 0, ['+1', '0', '0', '×'], '一刀流（伝）', '人斬り', '打刀', '「人斬り鍬次郎」。新選組の監察', 'roster_B', 4),  # v234
      ('新見錦', 'にいみ にしき', 'sg', 6, 5, 8, 2, 0, ['+1', '0', '0', '×'], '神道無念流（免許皆伝）', '—', '打刀', '壬生浪士組の局長の一人。芹沢派', 'roster_B', 4),  # v235
      ('松原忠司', 'まつばら ちゅうじ', 'sg', 5, 6, 8, 2, 0, ['+1', '0', '+1', '×'], '関口流柔術', '組討（柔術）', '打刀', '「今弁慶」。新選組四番組長', 'roster_B', 4),  # v237
      ('服部武雄', 'はっとり たけお', 'gr', 7, 5, 10, 2, 0, ['+1', '0', '0', '+1'], '—', '二刀', '打刀・脇差（鎖帷子）', '御陵衛士。油小路で奮戦して倒れる', 'roster_B', 4),  # v237
      ('伊東甲子太郎', 'いとう かしたろう', 'gr', 6, 5, 8, 2, 1, ['+1', '0', '0', '×'], '北辰一刀流（免許皆伝）', '指揮', '打刀', '新選組参謀。御陵衛士の盟主', 'roster_B', 4),  # v240
      ('藤堂平助', 'とうどう へいすけ', 'gr', 6, 5, 8, 1, 0, ['+1', '0', '0', '×'], '北辰一刀流', '先がけ', '打刀', '新選組八番組長「魁先生」。のち御陵衛士', 'roster_B', 4),  # v240
      ('篠原泰之進', 'しのはら たいのしん', 'gr', 6, 6, 9, 2, 0, ['+1', '0', '+1', '×'], '良移心当流柔術・宝蔵院流槍術', '組討（柔術）', '打刀', '新選組監察。油小路を生きのびた', 'roster_B', 4),
      ('毛内有之助', 'もうない ありのすけ', 'gr', 4, 5, 8, 2, 0, ['+1', '0', '0', '×'], '—', '—', '打刀', '新選組の文学師範。油小路で討死', 'roster_B', 4),
      ('鈴木三樹三郎', 'すずき みきさぶろう', 'gr', 5, 5, 8, 2, 0, ['+1', '0', '0', '×'], '神道無念流', '—', '打刀', '伊東甲子太郎の弟。新選組九番組長。油小路を逃れた', 'roster_B', 4),
      ('加納鷲雄', 'かのう わしお', 'gr', 6, 5, 8, 2, 0, ['+1', '0', '0', '×'], '北辰一刀流', '—', '打刀', '新選組伍長。油小路を逃れ、のち近藤勇を見破る', 'roster_B', 4),
      ('富山弥兵衛', 'とやま やへえ', 'gr', 5, 5, 8, 2, 0, ['+1', '0', '0', '×'], '—', '—', '打刀', '薩摩の生まれ。新選組伍長。油小路を逃れた', 'roster_B', 4),
      ('宮部鼎蔵', 'みやべ ていぞう', 'sh', 5, 6, 9, 2, 0, ['+1', '0', '0', '×'], '山鹿流兵学', '—', '打刀', '肥後勤王党の重鎮。池田屋で倒れる', 'roster_B', 4),
      ('吉田稔麿', 'よしだ としまろ', 'sh', 6, 4, 8, 2, 0, ['+1', '0', '0', '×'], '宝蔵院流槍術', '—', '打刀', '松下村塾四天王の一人。池田屋で倒れる', 'roster_B', 4),
      ('望月亀弥太', 'もちづき かめやた', 'sh', 5, 5, 8, 2, 0, ['+1', '0', '0', '×'], '—', '—', '打刀', '土佐の人。勝海舟の塾で龍馬と学ぶ。池田屋で倒れる', 'roster_B', 4),
      ('北添佶摩', 'きたぞえ きつま', 'sh', 5, 4, 8, 2, 0, ['+1', '0', '0', '×'], '—', '—', '打刀', '土佐の大庄屋。土佐勤王党。池田屋で倒れる', 'roster_B', 4),
      ('三吉慎蔵', 'みよし しんぞう', 'sh', 7, 5, 9, 2, 0, ['+1', '0', '0', '×'], '宝蔵院流槍術', '槍', '槍', '長府藩士。寺田屋で龍馬とともに戦う', 'roster_B', 4),
      ('お龍', 'おりょう', 'tr', 1, 3, 8, 2, 0, ['×', '×', '0', '×'], '—', '—', '素手', '寺田屋の養女。危急を知らせて龍馬を救う', 'roster_B', 4),
      ('本間精一郎', 'ほんま せいいちろう', 'sh', 6, 5, 9, 2, 0, ['+1', '0', '0', '×'], '—', '—', '打刀', '越後の志士。長身で大柄、大らかな人柄', 'roster_B', 4),
      ('平井収二郎', 'ひらい しゅうじろう', 'sh', 5, 4, 7, 2, 0, ['+1', '0', '0', '×'], '—', '—', '打刀', '土佐勤王党。他藩応接役を務めた上士', 'roster_B', 4),
      ('島村衛吉', 'しまむら えきち', 'sh', 6, 4, 8, 2, 0, ['+1', '0', '0', '×'], '鏡新明智流（皆伝）', '—', '打刀', '土佐勤王党。江戸の桃井道場で塾頭', 'roster_B', 4),
      ('弘瀬健太', 'ひろせ けんた', 'sh', 5, 3, 7, 2, 0, ['+1', '0', '0', '×'], '—', '—', '打刀', '土佐勤王党の幹部。郷士の長男', 'roster_B', 4),
      ('田辺豪次郎', 'たなべ ごうじろう', 'sh', 5, 3, 7, 2, 0, ['+1', '0', '0', '×'], '—', '—', '打刀', '土佐勤王党。本間を襲った刺客の一人と伝わる', 'roster_B', 4),
      ('山崎烝', 'やまざき すすむ', 'sg', 5, 5, 9, 2, 0, ['+1', '0', '0', '×'], '—', '—', '打刀', '新選組の監察。大坂の出。薬売りに化ける', 'roster_B', 4),
      ('大高忠兵衛', 'おおたか ちゅうべえ', 'sh', 6, 4, 8, 2, 0, ['+1', '0', '0', '×'], '—', '—', '打刀', '播磨の志士。池田屋の夜に居合わせる', 'roster_B', 4),
      ('国枝大二郎', 'くにえだ だいじろう', 'sg', 5, 4, 8, 2, 0, ['+1', '0', '0', '×'], '—', '—', '打刀', '新選組の新入り隊士。井上源三郎と稽古する', 'roster_B', 4),
      ('菅野平兵衛', 'すがの へいべえ', 'sh', 6, 5, 9, 2, 0, ['+1', '0', '0', '×'], '—', '—', '打刀', '肥後の浪士。井上と国枝の稽古を笑う', 'roster_B', 4),
      ('隈部小平太', 'くまべ こへいた', 'sh', 6, 4, 8, 2, 0, ['+1', '0', '0', '×'], '—', '—', '打刀', '肥後の浪士。菅野の危機に駆けつける', 'roster_B', 4),
      ('後家鞘の彦六', 'ごけざやの ひころく', 'sh', 7, 5, 9, 1, 0, ['+1', '0', '0', '×'], '居合', '抜き打ち', '打刀', '居合の達人。龍馬に恩がある', 'roster_B', 4),
      ('中井庄五郎', 'なかい しょうごろう', 'sh', 6, 4, 8, 1, 0, ['+1', '0', '0', '×'], '居合', '抜き打ち', '打刀', '十津川郷士。天満屋で討死', 'roster_B', 4),
      ('陸奥陽之助', 'むつ ようのすけ', 'sh', 4, 4, 9, 2, 0, ['+1', '0', '0', '×'], '—', '—', '打刀', '海援隊。のちの陸奥宗光', 'roster_B', 4),
      ('三浦休太郎', 'みうら きゅうたろう', 'ks', 3, 4, 7, 2, 0, ['+1', '0', '0', '×'], '—', '—', '打刀', '紀州藩の公用人。天満屋で狙われた', 'roster_B', 4),
      ('宮川信吉', 'みやがわ しんきち', 'sg', 5, 4, 8, 2, 0, ['+1', '0', '0', '×'], '天然理心流', '—', '打刀', '近藤勇のいとこ。天満屋で討死', 'roster_B', 4),
      ('梅戸勝之進', 'うめど かつのしん', 'sg', 5, 5, 8, 2, 0, ['+1', '0', '0', '×'], '—', '—', '打刀', '天満屋で斎藤一を助けたという', 'roster_B', 4),
      ('沢村惣之丞', 'さわむら そうのじょう', 'sh', 5, 4, 8, 2, 0, ['+1', '0', '0', '×'], '—', '—', '打刀', '海援隊。龍馬とともに土佐を脱藩', 'roster_B', 4),
      ('岩村精一郎', 'いわむら せいいちろう', 'sh', 5, 4, 7, 2, 0, ['+1', '0', '0', '×'], '—', '—', '打刀', '土佐・宿毛の人。のちの岩村高俊', 'roster_B', 4),
      ('大江卓', 'おおえ たく', 'sh', 4, 4, 7, 2, 0, ['+1', '0', '0', '×'], '—', '—', '打刀', '土佐・宿毛の人。のち神奈川県令', 'roster_B', 4),
      ('田尻源内', 'たじり げんない', 'sh', 5, 5, 8, 2, 0, ['+1', '0', '0', '×'], '—', '—', '打刀', '肥後の浪士。旅慣れた、したたかな男', 'roster_B', 4),
      ('蒲池弥一郎', 'かまち やいちろう', 'sh', 5, 4, 8, 2, 0, ['+1', '0', '0', '×'], '—', '—', '打刀', '肥後の浪士。力自慢だが気が小さい', 'roster_B', 4),
      ('丹波屋', 'たんばや', 'sn', 2, 2, 6, 3, 0, ['×', '×', '0', '×'], '—', '—', '素手', '志士に軍資金を出す京の豪商', 'roster_B', 4),
      ('会津小鉄', 'あいづの こてつ', 'yk', 6, 5, 10, 1, 0, ['+1', '0', '0', '×'], '—', '—', '長脇差', '京都の侠客の大親分。会津藩や新選組と通じる', 'roster_B', 4),
      ('留吉', 'とめきち', 'hk', 5, 4, 8, 2, 0, ['+1', '0', '0', '×'], '—', '—', '鳶口', '新門辰五郎の子分。江戸の火消しの古株。無口で腕っぷしが強い', 'roster_B', 4),
      ('客', 'きゃく', 'cn', 5, 4, 8, 2, 0, ['×', '×', '0', '×'], '—', '—', '素手', '賭場で遊ぶ町人の客。長州の間者もまぎれている', 'roster_B', 4),
      ('与七', 'よしち', 'yk', 5, 4, 8, 1, 0, ['+1', '0', '0', '×'], '—', '—', '長脇差', '名張屋新蔵の子分。賭場で壺を振る、目ざといずる賢い男', 'roster_B', 4),
      ('源太', 'げんた', 'yk', 5, 4, 8, 1, 0, ['+1', '0', '0', '×'], '—', '—', '長脇差', '名張屋新蔵の子分。一家でいちばんの腕っぷし', 'roster_B', 4),
      ('猪之助', 'いのすけ', 'yk', 5, 4, 8, 1, 0, ['+1', '0', '0', '×'], '—', '—', '長脇差', '名張屋新蔵の子分。けんか早い若い衆', 'roster_B', 4),
      ('鬼頭大膳', 'きとう だいぜん', 'rn', 6, 5, 9, 1, 0, ['+1', '0', '0', '×'], '—', '押し出す', '大刀', '越後の脱藩浪人。用心棒の大男。無口で大飯ぐらい', 'roster_B', 4),
      ('細谷源内', 'ほそや げんない', 'rn', 5, 5, 8, 1, 0, ['0', '+1', '0', '×'], '—', '目つぶし', '打刀', '大膳の相棒の用心棒。片目の小男。口が達者', 'roster_B', 4)]  # v501  # v501  # v500  # v499  # v498  # v498  # v497  # v496  # v495  # v494  # v241
SIDE_RS = {'rn': ('浪人', (70, 66, 58)), 'yk': ('侠客', (92, 56, 36)), 'hk': ('火消し', (40, 52, 80)), 'cn': ('町人', (110, 78, 48)), 'sn': ('京の商人', (110, 78, 48)), 'ks': ('紀州藩', (110, 78, 48)), 'sg': ('新選組', (34, 37, 43)), 'sh': ('志士', (47, 93, 116)), 'bk': ('幕臣', (90, 60, 40)), 'kk': ('道場主', (78, 78, 74)), 'gr': ('御陵衛士', (74, 62, 92)), 'tr': ('寺田屋', (47, 93, 116))}

def build(tag, L, por, side, cntdir, ptname=None):
  out = []
  for k, p in enumerate(L):
    pr = crop(*por[k]); s, c = side[p[2]]
    cn = f'{C}{cntdir}/cnt_{tag}{k:02d}.png' if cntdir else None
    if cn and not os.path.exists(cn): cn = None
    cd = card(p, pr, s, c, cn); cd.save(f'{R}/pc/{tag}{k:02d}.jpg', quality=88); out.append(cd)
    face(pr).save(f'{R}/pt/{ptname(k) if ptname else tag + "%02d" % k}.jpg', quality=88)
  return out
allc = []
allc += build('om', OM, POR_OM, SIDE_OM, 'omiya_cnt', lambda k: f'p{k}')
allc += build('yg', YG, POR_YG, SIDE_YG, 'yagi')
allc += build('sk', SK, POR_SK, SIDE_SK, 'sakurada')
allc += build('rs', [r[:13] for r in RS], [r[13:] for r in RS], SIDE_RS, None)
cw, ch = W // 3, H // 3; cols = 8
sh = Image.new('RGB', (cols * (cw + 8) + 8, ((len(allc) + cols - 1) // cols) * (ch + 8) + 8), (42, 36, 28))
for i, c in enumerate(allc): sh.paste(c.resize((cw, ch)), (8 + (i % cols) * (cw + 8), 8 + (i // cols) * (ch + 8)))
sh.save('/tmp/cards_all.jpg', quality=85); print(len(allc), 'cards')
