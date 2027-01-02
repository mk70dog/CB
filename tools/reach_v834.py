# v834（ダルマさん 2026-12-29 09:45・09:47）：射程の印がなかった札に印を付け、片手面の札（つぶれていた）を元の絵から作り直す。python3 tools/reach_v834.py
# 印：赤＝届く、だいだい＝届くが攻め−1、緑＝攻め＋1。すぐそばの札は、まわりの6マス。遠くへ届く札は「5マスまで」と字で書く
import math,io,subprocess
from PIL import Image,ImageDraw,ImageFont,ImageChops
rs=open('tools/reach_cards.py',encoding='utf-8').read();exec(rs.split('for n, hit in JOBS.items():')[0])
RG=lambda n:ImageFont.truetype('fonts/ReggaeOne-Regular.ttf',n)
def ring(r=9): # すぐそば（まわりの6マス）
  W=int(r*5.6);H=int(r*5.4);im=Image.new('RGBA',(W*4,H*4),(0,0,0,0));d=ImageDraw.Draw(im);R=r*4;hw=R*math.sqrt(3);cx,cy=W*2,H*2
  for q,s in((0,0),(1,0),(-1,0),(.5,1),(-.5,1),(.5,-1),(-.5,-1)):d.polygon(hexpts(cx+q*hw,cy+s*R*1.5,R*.93),fill=(70,60,50,255) if (q,s)==(0,0) else (200,40,30,235),outline=(60,45,35,255),width=5)
  d.polygon([(cx,cy-R*.55),(cx-R*.35,cy+R*.25),(cx+R*.35,cy+R*.25)],fill=(255,230,170,255));return im.resize((W,H),Image.LANCZOS)
def far(t): # 遠くまで：字の札
  im=Image.new('RGBA',(66*4,20*4),(0,0,0,0));d=ImageDraw.Draw(im);d.rounded_rectangle((2,2,66*4-3,20*4-3),16,fill=(200,40,30,255),outline=(60,45,35,255),width=4);d.text((33*4,10*4),t,font=RG(50 if len(t)<6 else 42),fill=(255,246,228),anchor='mm');return im.resize((66,20),Image.LANCZOS)
def put(src,dst,g,x=18,y=96,bg=True):
  c=Image.open(src).convert('RGBA').resize((240,348))
  if bg:c.alpha_composite(Image.new('RGBA',(g.width+6,g.height+6),(255,255,255,235)),(x-3,y-3))
  c.alpha_composite(g,(x,y));c.convert('RGB').save(dst,quality=93)
# 砂かけ目潰し：題字は6字なので小さくして入れ直す
im=Image.open('cards/s_metsu.jpg').convert('RGB');d=ImageDraw.Draw(im);d.rectangle((172,22,227,120),fill=(255,255,255))
for k,ch in enumerate('砂かけ目潰し'):d.text((203,42+k*36.5),ch,font=RG(36),fill=(20,16,11),anchor='mm')
im.save('cards/s_metsu.jpg',quality=93)
# 片手面：元の絵の縦横の比のまま。ほかの「斬る」と同じ背の高さ
b=Image.open('cards/r_k03.jpg').convert('RGB').resize((240,348));o=Image.open(io.BytesIO(subprocess.check_output(['git','show','b562dfb:cards/r_k03k.jpg']))).convert('RGB');[ImageDraw.Draw(o).rectangle(q,fill=(255,255,255)) for q in((14,100,134,300),(120,137,226,252),(134,252,150,300))]
T=Image.open('cards/r_k07.jpg').convert('RGB').resize((240,348));ImageDraw.Draw(o).rectangle((168,100,226,156),fill=(255,255,255));o.paste(T.crop((168,96,226,158)),(168,96)) # 「る」は、線の重ならない小手の札から写す
a=Image.open('art/katamen_src.jpg').convert('RGB').crop((60,500,1660,2060)).point(lambda v:min(255,int(v*255/246)));z=142/1230;a=a.resize((round(a.width*z),round(a.height*z)),Image.LANCZOS)
x,y=14,297-round((2020-500)*z);m=Image.new('RGB',o.size,(255,255,255));m.paste(a,(x,y));o=ImageChops.multiply(o,m);o.save('cards/r_k03k.jpg',quality=93)
put('cards/r_k03k.jpg','cards/r_k03k.jpg',diagram(CUT))
for n,g in{'s_metsu':diagram(ADJ),'s_shikomi':diagram(ADJ)}.items():put(f'cards/{n}.jpg',f'cards/r_{n}.jpg',g)
put('cards/s_tanzutsu.jpg','cards/r_s_tanzutsu.jpg',far('5マスまで'),16,148)
for n in('s_nukiuchi','s_kotengu','s_rikioshi'):put(f'cards/{n}.jpg',f'cards/r_{n}.jpg',diagram(PIERCE)) # v635 から近すぎの−1はない
put('cards/k39.jpg','cards/r_k39.jpg',diagram(ADJ));put('cards/k40.jpg','cards/r_k40.jpg',ring(8),22,98);put('cards/k41.jpg','cards/r_k41.jpg',ring(8),22,98);put('cards/k42.jpg','cards/r_k42.jpg',far('8マスまで'),16,98);put('cards/k43.jpg','cards/r_k43.jpg',far('4マスまで'),16,98) # v835：縄を引く
put('cards/k44.jpg','cards/r_k44.jpg',far('4マスまで'),16,98);put('cards/s_kakushi.jpg','cards/r_s_kakushi.jpg',diagram(ADJ)) # v853：動くな・隠し刀
put('cards/s_ikkatsu.jpg','cards/r_s_ikkatsu.jpg',far('2マスまで'),16,98) # v856：鬼の一喝
put('cards/k45.jpg','cards/r_k45.jpg',diagram(ADJ)) # v869：こっちを向け
for n,g in((47,diagram(ADJ)),(48,diagram(ADJ)),(49,ring(8)),(50,ring(8))):put(f'cards/k{n}.jpg',f'cards/r_k{n}.jpg',g,*((22,98) if n>48 else (18,96))) # v871：からくり錠の札
for n in('s_tobasu','s_nagi'):put(f'cards/{n}.jpg',f'cards/r_{n}.jpg',diagram(ADJ)) # v874：突き飛ばす・なぎ払い
put('cards/k53.jpg','cards/r_k53.jpg',far('12マスまで'),16,98) # 呼びこむ（v914 で絵を入れた）
put('cards/s_mikawa.jpg','cards/r_s_mikawa.jpg',far('どこからも'),16,98) # v921：身をかわす（勝海舟）
put('cards/s_bou.jpg','cards/r_s_bou.jpg',diagram(PIERCE)) # v958：棒で打つは、真正面の2マス先まで
