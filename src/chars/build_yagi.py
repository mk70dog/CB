# 芹沢鴨暗殺（八木邸）の人物カード：Gemini の似顔絵（src/gemini/portraits_yagi.jpg を色合わせしたもの＝yagi/yg00〜06.jpg）から
# カード（pc/yg00〜06.jpg）と顔の印（pt/yg00〜06.jpg）を作る。字は Reggae One（ほかのカードと同じ）
import os
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageChops
os.chdir(os.path.dirname(os.path.abspath(__file__)))
RG = '/tmp/smp60/font/ReggaeOne.ttf'
f = lambda s: ImageFont.truetype(RG, int(s))
BG = (239, 226, 194); INK = (26, 20, 12); RED = (163, 32, 26); BRN = (107, 74, 44); CRM = (246, 233, 208)
SIDE = {'tosa': ('芹沢派（壬生浪士組）', (47, 93, 116)), 'mima': ('刺客（壬生浪士組）', (34, 37, 43))}
kan = '〇一二三四五六七八九十'
# 名前, よみ, 陣営, 攻, 守, 胆, 反応, 指揮, [両手,片手,組討,二刀], 流派, 得意, 武器, 特記, 駒の字
P = [('芹沢鴨', 'せりざわ かも', 'tosa', 7, 5, 10, 2, 0, ['0', '0', '+1', '×'], '神道無念流', '怪力：鉄扇を手放さなかった', '打刀・脇差・鉄扇', '筆頭局長。泥酔して寝込みを襲われた', '芹沢'),
     ('平山五郎', 'ひらやま ごろう', 'tosa', 5, 4, 8, 2, 0, ['0', '0', '0', '×'], '神道無念流', '—', '打刀', '片目を花火の事故で失ったと伝わる', '平山'),
     ('平間重助', 'ひらま じゅうすけ', 'tosa', 5, 4, 7, 2, 0, ['0', '0', '0', '×'], '神道無念流', '—', '打刀', '芹沢の家来。この夜ただ一人逃げのびた', '平間'),
     ('土方歳三', 'ひじかた としぞう', 'mima', 6, 5, 9, 1, '+', ['0', '0', '+1', '×'], '天然理心流', '指揮：近くの刺客の立ち直りを助ける', '打刀', '副長。襲撃を指図したとされる', '土方'),
     ('沖田総司', 'おきた そうじ', 'mima', 7, 5, 9, 1, 0, ['+1', '0', '0', '×'], '天然理心流', '突きの名手', '打刀', '天才と呼ばれた若い剣士', '沖田'),
     ('山南敬助', 'やまなみ けいすけ', 'mima', 5, 4, 8, 2, 0, ['0', '0', '0', '×'], '北辰一刀流', '—', '打刀', '総長。温厚で学問もあったという', '山南'),
     ('原田左之助', 'はらだ さのすけ', 'mima', 6, 4, 8, 1, 0, ['0', '0', '+1', '×'], '種田流槍術', '槍の名手（この夜は刀）', '打刀', '腹の古傷が自慢だったという', '原田')]
W, H = 630, 880
def card(k, p):
  n, yomi, sd, a, d, m, rx, ld, sk, ryu, tok, wpn, note, short = p; side, c = SIDE[sd]
  im = Image.new('RGB', (W, H), (42, 36, 28)); dr = ImageDraw.Draw(im)
  dr.rounded_rectangle((0, 0, W - 1, H - 1), 14, fill=BG)
  # 似顔絵（ふちをぼかして紙になじませる）
  por = Image.open(f'yagi/yg{k:02d}.jpg').convert('RGB').resize((330, 330), Image.LANCZOS)
  mk = Image.new('L', (330, 330), 0); ImageDraw.Draw(mk).rectangle((30, 20, 300, 320), fill=255); mk = mk.filter(ImageFilter.GaussianBlur(16))
  base = im.crop((0, 130, 330, 460)); mul = ImageChops.multiply(base, por); im.paste(Image.composite(mul, base, mk), (0, 130))
  dr.rounded_rectangle((6, 6, W - 7, H - 7), 12, outline=(107, 74, 44), width=5)
  dr.rounded_rectangle((22, 22, W - 23, H - 23), 4, outline=RED, width=3); dr.rectangle((30, 30, W - 31, H - 31), outline=RED, width=1); dr.rectangle((30, 30, W - 31, 50), fill=c)
  # 名前（縦書き）とよみ
  fsz = 56 if len(n) <= 4 else 48; y = 50
  for ch in n: dr.text((565, y), ch, font=f(fsz * 1.06), fill=INK, anchor='ma'); y += fsz * 1.02
  y = 60
  for ch in yomi:
    if ch == ' ': y += 8; continue
    dr.text((503, y), ch, font=f(18 * 1.06), fill=BRN, anchor='ma'); y += 19
  dr.text((50, 62), side, font=f(22), fill=c)
  for j, (l, v) in enumerate([('攻撃', a), ('守備', d), ('胆力', m)]):
    x0, y0 = 330, 110 + j * 92; dr.rounded_rectangle((x0, y0, x0 + 84, y0 + 84), 6, fill=(179, 38, 30))
    dr.text((x0 + 42, y0 + 10), l, font=f(19), fill=CRM, anchor='ma'); dr.text((x0 + 42, y0 + 34), kan[v], font=f(38), fill=CRM, anchor='ma')
  dr.text((373, 394), '崩れると' + kan[max(m - 2, 0)], font=f(17), fill=BRN, anchor='ma')
  dr.ellipse((336, 420, 408, 492), fill=BG, outline=(179, 38, 30), width=4); dr.text((372, 432), '反応', font=f(16), fill=(179, 38, 30), anchor='ma'); dr.text((372, 452), kan[rx], font=f(26), fill=(179, 38, 30), anchor='ma')
  if ld: dr.rounded_rectangle((430, 430, 496, 486), 6, outline=(179, 38, 30), width=3); dr.text((463, 436), '指揮', font=f(15), fill=(179, 38, 30), anchor='ma'); dr.text((463, 458), '○', font=f(20), fill=(179, 38, 30), anchor='ma')
  y0 = 512; dr.line((46, y0, W - 46, y0), fill=RED, width=1)
  for j, l in enumerate(['両手', '片手', '組討', '二刀']):
    x = 50 + j * 134; dr.text((x, y0 + 12), l, font=f(24), fill=INK); v = sk[j]
    dr.text((x + 112, y0 + 10), v, font=f(27), fill=RED if v == '×' else INK, anchor='ra')
  rows = [('流派', ryu), ('得意', tok), ('武器', wpn), ('特記', note)]; yw = y0 + 76 + len(rows) * 40 + 8; step = (yw - 6 - (y0 + 54)) / len(rows)
  for j, (l, v) in enumerate(rows):
    y = y0 + 54 + j * step; dr.text((50, y), l, font=f(22), fill=RED); lim = (W - 50 - 112) if j < 3 else (W - 156 - 112); fs = 23
    while fs > 15 and dr.textlength(v, font=f(fs)) > lim: fs -= 1
    dr.text((112, y + (23 - fs) / 2), v, font=f(fs), fill=INK)
  dr.text((50, yw + 4), '傷', font=f(19), fill=RED)
  for j, t in enumerate(['軽', '軽', '重', '瀕']): dr.rounded_rectangle((104 + j * 62, yw, 156 + j * 62, yw + 32), 4, outline=RED, width=2); dr.text((130 + j * 62, yw + 7), t, font=f(16), fill=RED, anchor='ma')
  # 駒の印（丸い駒に顔と名前）
  cx, cy, r = W - 90, yw + 2, 36; ring = Image.new('L', (2 * r, 2 * r), 0); ImageDraw.Draw(ring).ellipse((0, 0, 2 * r - 1, 2 * r - 1), fill=255)
  dr.ellipse((cx - r - 3, cy - r - 3, cx + r + 3, cy + r + 3), fill=c)
  fc = face(k).resize((2 * r, 2 * r), Image.LANCZOS); im.paste(fc, (cx - r, cy - r), ring)
  dr.rounded_rectangle((cx - 26, cy + r - 16, cx + 26, cy + r + 4), 6, fill=c); dr.text((cx, cy + r - 15), short, font=f(14), fill=CRM, anchor='ma')
  return im
def face(k):  # 顔の印：似顔絵の上の方
  im = Image.open(f'yagi/yg{k:02d}.jpg').convert('RGB'); return im.crop((120, 20, 380, 280)).resize((150, 150), Image.LANCZOS)
for k, p in enumerate(P):
  card(k, p).save(f'../../pc/yg{k:02d}.jpg', quality=88); face(k).save(f'../../pt/yg{k:02d}.jpg', quality=88)
sh = Image.new('RGB', (4 * 650 + 20, 2 * 900 + 20), '#2a241c')
for k in range(len(P)): sh.paste(Image.open(f'../../pc/yg{k:02d}.jpg'), (20 + (k % 4) * 650, 20 + (k // 4) * 900))
sh.save('character_cards_yagi.jpg', quality=86); sh.resize((sh.width // 3, sh.height // 3)).save('/tmp/yagi_cards_small.jpg', quality=88)
print('ok')
