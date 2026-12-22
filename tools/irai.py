# v589：色ありの似顔絵の依頼書（ページと文）を作る。python3 tools/irai.py 出す所
import sys, os, json
from PIL import Image
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from irai_data import G, DONE
def text(p):
  k, n, who, f, h, d, w, mk, ps, nice = p
  sw = '' if ('差さない' in w or '脇差だけ' in w) else '大小を腰の左側（本人の左）に差す。'
  dr = '' if '持たない' in w else '刀は抜かない。'
  base = '平らな顔立ちで、鼻は高くしない。目は切れ長の一重。その上で' if nice else '平らな顔。細い一重の目、左右の目の間が広く離れている、低い鼻。その上で個性を出す：'
  ban = '大きな目、彫りの深い顔、高い鼻、くっきりした二重まぶた、風になびく髪、アニメ・漫画の主人公のような顔、' + ('' if nice else '整った美男、') + 'すごんだ怒り顔'
  return f'''添付した絵と同じ画風で、別の人物を1人描いてください。まねするのは、線と墨の描き方、色の付け方だけです。顔・体つき・服はまねしないでください。
人物：{n}。{who}。
顔：昔の写真に写っている日本人らしい、{base}{'、' if nice else ''}{f}。
髪：{h}。
服：{d}。家紋や文字は入れない。
手と持ち物：{sw}{dr}{w}。
姿勢：体と顔を、見る人から見て{mk}へ少し向ける。{ps}。頭から腰の下まで描く。
してはいけないこと：{ban}。
画風：墨の太い線に、落ち着いた水彩で色を付けた時代小説の挿絵風。色は肌色・茶・紺・生成りが中心で、あざやかな色は使わない。写実的にも劇画風にもしない。顔の陰影は少なめ。
背景：真っ白。紙の模様・文字・枠・印は入れない。
縦長（3:4）。頭の上に少し余白をあける。'''
if __name__ == '__main__':
  out = sys.argv[1]; os.makedirs(out + '/img', exist_ok=True); D = []; md = ['# 似顔絵の依頼書（色あり・1人ずつ）', '', '添付する画像：art/otaka_color_src.jpg（大高忠兵衛）。1人ごとに新しいチャットで頼む。', '']
  for t, L in G:
    md += [f'## {t}', '']
    for p in L:
      if p[0]: Image.open(f'pc/{p[0]}.jpg').convert('RGB').crop((14, 100, 310, 470)).resize((180, 225), Image.LANCZOS).save(f'{out}/img/{p[0]}.jpg', quality=82)
      D.append(dict(g=t, k=p[0], n=p[1], t=text(p), c=int(p[1] in DONE))); md += [f'### {p[1]}', '', '```', text(p), '```', '']
  Image.open('art/otaka_color_src.jpg').convert('RGB').resize((1200, 1600), Image.LANCZOS).save(out + '/img/sample.jpg', quality=90)
  html = open('tools/irai_page.html', encoding='utf-8').read().replace('/*DATA*/[]', json.dumps(D, ensure_ascii=False).replace('</', '<\\/'))
  
  import base64
  b = lambda f: 'data:image/jpeg;base64,' + base64.b64encode(open(f'{out}/img/{f}', 'rb').read()).decode()
  html = html.replace('src="img/sample.jpg"', 'src="' + b('sample.jpg') + '"').replace('/*IMG*/{}', json.dumps({f[:-4]: b(f) for f in sorted(os.listdir(out + '/img')) if f != 'sample.jpg'}))
  open(out + '/index.html', 'w', encoding='utf-8').write(html); open('docs/irai.md', 'w', encoding='utf-8').write('\n'.join(md)); print(len(D), 'people')
