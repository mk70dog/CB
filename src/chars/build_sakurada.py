# 桜田門外の変の人物カード：Gemini の似顔絵（A＝4×3、B＝2人）から、カード・顔の印を作る
import base64, io, json, subprocess, os
from PIL import Image
os.chdir(os.path.dirname(os.path.abspath(__file__)))
A = Image.open('../gemini/portraits_sakurada_A.jpg').convert('RGB'); B = Image.open('../gemini/portraits_sakurada_B.jpg').convert('RGB')
def crop(k):  # 似顔絵のマス（正方形）
  if k < 12: xs = [32, 608, 1185, 1761]; x0, y0 = xs[k % 4] + 8, xs[k // 4] + 8; return A.crop((x0, y0, x0 + 500, y0 + 500))
  x0 = [70, 1340][k - 12]; return B.crop((x0, 40, x0 + 1160, 1200)).resize((500, 500), Image.LANCZOS)
def face(k):  # 顔の印（上の方）
  im = crop(k); return im.crop((100, 40, 400, 340)).resize((150, 150), Image.LANCZOS)
def uri(im): b = io.BytesIO(); im.save(b, 'JPEG', quality=86); return 'data:image/jpeg;base64,' + base64.b64encode(b.getvalue()).decode()
CNT = json.load(open('/tmp/cnt.json'))
SIDE = {'tosa': ('水戸・薩摩の浪士', '#2f5d74'), 'mima': ('彦根藩（井伊家の行列）', '#22252b')}
# 名前, よみ, 陣営, 攻, 守, 胆, RX, 指揮, [両手,片手,組討,二刀], 流派, 得意, 武器, 特記
P = [('関鉄之介', 'せき てつのすけ', 'tosa', 5, 4, 8, 2, '+', ['0', '0', '0', '×'], '（流派は調べ中）', '指揮：近くの浪士の立ち直りを助ける', '打刀', '襲撃の現場の指揮役'),
('森五六郎', 'もり ごろくろう', 'tosa', 6, 4, 8, 2, 0, ['0', '0', '0', '×'], '（流派は調べ中）', '—', '打刀', '駕籠訴をよそおって行列に近づいた'),
('黒沢忠三郎', 'くろさわ ちゅうざぶろう', 'tosa', 5, 4, 7, 2, 0, ['0', '0', '0', '×'], '（流派は調べ中）', '—', '打刀・短筒（伝）', '合図の一発を撃ったと伝わる'),
('有村次左衛門', 'ありむら じざえもん', 'tosa', 6, 4, 8, 2, 0, ['0', '0', '0', '×'], '（流派は調べ中）', '—', '打刀', '薩摩から加わったただ一人。井伊の首を取った'),
('稲田重蔵', 'いなだ じゅうぞう', 'tosa', 5, 4, 7, 2, 0, ['0', '0', '0', '×'], '（流派は調べ中）', '—', '打刀', '浪士の中の年長者'),
('広岡子之次郎', 'ひろおか ねのじろう', 'tosa', 5, 3, 7, 2, 0, ['0', '0', '0', '×'], '（流派は調べ中）', '—', '打刀', '二十一歳の若い浪士'),
('井伊直弼', 'いい なおすけ', 'mima', 0, 4, 9, 3, 0, ['×', '×', '×', '×'], '—', '—', 'なし（駕籠の中）', '大老。駕籠から動けない。討たれると浪士の勝ち'),
('河西忠左衛門', 'かさい ちゅうざえもん', 'mima', 6, 5, 9, 2, 0, ['0', '0', '0', '+1'], '二刀流', '落ち着き：はじめから刀を抜いている', '打刀・脇差', '彦根藩一の使い手。冷静に柄袋を外して戦った'),
('永田太郎兵衛', 'ながた たろべえ', 'mima', 5, 5, 8, 2, 0, ['0', '0', '0', '+1'], '二刀流', 'はじめから刀を抜いている', '打刀・脇差', '若い剣豪。駕籠脇で二刀で奮戦した'),
('日下部三郎右衛門', 'くさかべ さぶろうえもん', 'mima', 5, 4, 8, 2, 0, ['0', '0', '0', '×'], '（流派は調べ中）', '—', '打刀（柄袋つき）', '物頭。駕籠訴の森を止めようとして斬られた'),
('小河原秀之丞', 'おがわら ひでのじょう', 'mima', 4, 4, 8, 3, 0, ['0', '0', '0', '×'], '（流派は調べ中）', '粘り：倒れても井伊の首を取り返そうとした', '打刀（柄袋つき）', '小姓'),
('加田九郎太', 'かだ くろうた', 'mima', 4, 4, 7, 3, 0, ['0', '0', '0', '×'], '（流派は調べ中）', '—', '打刀（柄袋つき）', '騎馬徒士'),
('沢村軍六', 'さわむら ぐんろく', 'mima', 4, 4, 7, 3, 0, ['0', '0', '0', '×'], '（流派は調べ中）', '—', '打刀（柄袋つき）', '供侍'),
('越石源次郎', 'こしいし げんじろう', 'mima', 4, 4, 7, 3, 0, ['0', '0', '0', '×'], '（流派は調べ中）', '—', '打刀（柄袋つき）', '供侍')]
F = 'font-family="Noto Serif CJK JP,serif"'; N = 'font-family="Liberation Sans,Arial"'; kan = '〇一二三四五六七八九'
def card(k, p):
  n, yomi, sd, a, d, m, rx, ld, sk, ryu, tok, wpn, note = p; side, c = SIDE[sd]; W, H = 630, 880
  s = f'<defs><filter id="bl"><feGaussianBlur stdDeviation="16"/></filter><mask id="mk"><rect x="30" y="150" width="270" height="300" fill="#fff" filter="url(#bl)"/></mask></defs>'
  s += f'<rect width="{W}" height="{H}" rx="14" fill="#efe2c2"/><image href="{uri(crop(k))}" x="0" y="130" width="330" height="330" mask="url(#mk)" style="mix-blend-mode:multiply"/>'
  s += f'<rect x="6" y="6" width="{W-12}" height="{H-12}" rx="12" fill="none" stroke="#6b4a2c" stroke-width="5"/><rect x="22" y="22" width="{W-44}" height="{H-44}" rx="4" fill="none" stroke="#a3201a" stroke-width="3"/><rect x="30" y="30" width="{W-60}" height="{H-60}" fill="none" stroke="#a3201a" stroke-width="1.2"/><rect x="30" y="30" width="{W-60}" height="20" fill="{c}"/>'
  fsz = 56 if len(n) <= 4 else 48 if len(n) <= 6 else 42
  s += f'<text x="562" y="82" {F} font-size="{fsz}" font-weight="900" fill="#1a140c" writing-mode="vertical-rl">{n}</text><text x="500" y="86" {F} font-size="17" fill="#6b4a2c" writing-mode="vertical-rl">{yomi}</text>'
  s += f'<text x="50" y="86" {F} font-size="20" font-weight="700" fill="{c}">{side}</text>'
  for j, (l, v) in enumerate([('攻撃', a), ('守備', d), ('胆力', m)]):
    s += f'<g transform="translate(330 {110 + j * 92})"><rect width="84" height="84" rx="6" fill="#b3261e"/><text x="42" y="28" text-anchor="middle" {F} font-size="20" fill="#f6e9d0">{l}</text><text x="42" y="70" text-anchor="middle" {F} font-size="40" font-weight="900" fill="#f6e9d0">{kan[v]}</text></g>'
  s += f'<text x="372" y="404" text-anchor="middle" {F} font-size="14" fill="#6b4a2c">崩れると{kan[max(m - 2, 0)]}</text>'
  s += f'<g transform="translate(330 418)"><circle cx="42" cy="38" r="36" fill="#efe2c2" stroke="#b3261e" stroke-width="4"/><text x="42" y="32" text-anchor="middle" {F} font-size="16" fill="#b3261e">反応</text><text x="42" y="62" text-anchor="middle" {F} font-size="26" font-weight="900" fill="#b3261e">RX{rx}</text></g>'
  if ld: s += f'<g transform="translate(430 430)"><rect width="66" height="56" rx="6" fill="none" stroke="#b3261e" stroke-width="3"/><text x="33" y="22" text-anchor="middle" {F} font-size="15" fill="#b3261e">指揮</text><text x="33" y="48" text-anchor="middle" {F} font-size="20" font-weight="900" fill="#b3261e">○</text></g>'
  y0 = 512; s += f'<line x1="46" y1="{y0}" x2="{W-46}" y2="{y0}" stroke="#a3201a" stroke-width="1.2"/>'
  for j, l in enumerate(['両手', '片手', '組討', '二刀']):
    x = 50 + j * 134; s += f'<text x="{x}" y="{y0+36}" {F} font-size="19" font-weight="700" fill="#1a140c">{l}</text><text x="{x+100}" y="{y0+37}" text-anchor="end" {F} font-size="22" font-weight="900" fill="{"#a3201a" if sk[j]=="×" else "#1a140c"}">{sk[j]}</text>'
  rows = [('流派', ryu), ('得意', tok), ('武器', wpn), ('特記', note)]
  for j, (l, v) in enumerate(rows):
    y = y0 + 76 + j * 40; fs = 18 if len(v) <= 24 else 15
    s += f'<text x="50" y="{y}" {F} font-size="18" font-weight="900" fill="#a3201a">{l}</text><text x="104" y="{y}" {F} font-size="{fs}" fill="#1a140c">{v}</text>'
  yw = y0 + 76 + len(rows) * 40 + 8
  s += f'<text x="50" y="{yw+22}" {F} font-size="18" font-weight="900" fill="#a3201a">傷</text>'
  for j, t in enumerate(['軽', '軽', '重', '瀕']): s += f'<rect x="{104+j*62}" y="{yw}" width="52" height="32" rx="4" fill="none" stroke="#a3201a" stroke-width="2"/><text x="{130+j*62}" y="{yw+23}" text-anchor="middle" {F} font-size="16" fill="#a3201a">{t}</text>'
  s += f'<g transform="translate({W-90} {yw+10}) scale(2.2)">{CNT[k]}</g>'
  return s
files = []
for k, p in enumerate(P):
  fn = f'sakurada/k{k:02d}'; open(fn + '.svg', 'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="630" height="880" viewBox="0 0 630 880">{card(k, p)}</svg>'); files.append(fn)
  face(k).save(f'../../pt/sk{k:02d}.jpg', quality=88)
subprocess.run(['python3', 'shot.py'] + files, check=True)
for k in range(len(P)): Image.open(f'sakurada/k{k:02d}.png').convert('RGB').resize((630, 880), Image.LANCZOS).save(f'../../pc/sk{k:02d}.jpg', quality=85)
Wn = 5; cw, ch = 630, 880; sh = Image.new('RGB', (Wn * cw + 6 * 20, 3 * ch + 4 * 20), '#2a241c')
for k in range(len(P)): sh.paste(Image.open(f'../../pc/sk{k:02d}.jpg'), (20 + (k % Wn) * (cw + 20), 20 + (k // Wn) * (ch + 20)))
sh.save('character_cards_sakurada.jpg', quality=86); sh.resize((sh.width // 3, sh.height // 3)).save('/tmp/sak/cards_small.jpg', quality=85)
print('ok')
