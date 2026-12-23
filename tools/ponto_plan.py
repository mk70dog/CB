# 先斗町の図面（高画質の作り直し）。python3 tools/ponto_plan.py plan 出力.png ／ guide x0 y0 x1 y1 出力.png（Gemini の下絵）
# 壁は x=13.5+18m、y=Y(r)。戸の口は x=4.5+18m。間取りはいままでの盤（f5）を参考に、行の番号はそのまま
import math,random,sys
sys.path.insert(0,str(__import__('pathlib').Path(__file__).parent))
import omiya_plan as P
from omiya_plan import rect,line,text,mats,boards,stone,Y,R,M8,A,S
cen=lambda r,c:(22.5+36*c+(18 if r%2 else 0),28.5+R*1.5*r)
BW,BH=1039,1812;a,b,c,d,e=319.5,427.5,499.5,661.5,697.5 # 通りの西｜通りの東＝茶屋の表｜前土間｜座敷の東｜縁側の東
t=535.5 # 茶屋二の坪庭｜座敷
M6=[(0,0,1,2),(1,0,2,1),(1,1,2,1),(0,2,2,1),(0,3,2,1),(2,2,1,2)]
M10=[(0,0,2,1),(2,0,2,1),(0,1,1,2),(1,1,2,1),(1,2,2,1),(3,1,1,2),(0,3,2,1),(2,3,2,1),(0,4,2,1),(2,4,2,1)]
edge=lambda y:842+16*math.sin(y/165)+7*math.sin(y/57+1) # 鴨川の岸
L=[ # 茶屋一（6〜15行）
 ('w',b,Y(6),d,Y(6),[]),('w',b,Y(6),b,Y(16),[('d',Y(8),Y(10)),('d',Y(12),Y(14))]),('w',d,Y(6),d,Y(16),[('s',Y(12),Y(15))]),('w',b,Y(16),e,Y(16),[]),
 ('w',b,Y(11),e,Y(11),[('d',436.5,472.5),('s',544.5,616.5)]),('w',c,Y(11),c,Y(16),[('s',Y(12),Y(15))]),('g',e,Y(11),e,Y(16),[]),
 # 茶屋二（21〜27行）
 ('w',b,Y(21),d,Y(21),[]),('w',b,Y(21),b,Y(28),[('d',Y(22),Y(24))]),('w',d,Y(21),d,Y(28),[]),('w',b,Y(28),d,Y(28),[]),
 ('w',t,Y(21),t,Y(28),[('s',Y(24),Y(27))]),('w',t,Y(23),d,Y(23),[]),
 # 茶屋三（29〜40行）
 ('w',b,Y(29),d,Y(29),[]),('w',b,Y(29),b,Y(41),[('d',Y(31),Y(33)),('d',Y(35),Y(37))]),('w',d,Y(29),d,Y(41),[('s',Y(35),Y(40))]),('w',b,Y(41),e,Y(41),[]),
 ('w',b,Y(34),e,Y(34),[('d',436.5,472.5),('s',544.5,616.5)]),('w',c,Y(34),c,Y(41),[('s',Y(35),Y(40))]),('g',e,Y(34),e,Y(41),[]),
 # 茶屋四（46〜51行）
 ('w',b,Y(46),e,Y(46),[]),('w',b,Y(46),b,Y(52),[('d',Y(48),Y(50))]),('w',d,Y(46),d,Y(52),[('s',Y(47),Y(51))]),('w',b,Y(52),e,Y(52),[]),('g',e,Y(46),e,Y(52),[]),
 # 河原の柵（北と南）
 ('g',e,Y(5),859.5,Y(5),[]),('g',e,Y(54),859.5,Y(54),[])]
ALLEY=[(20,21),(36,38)] # 西の路地（行）
ROOFR=[(0,5),(16,21),(41,46),(54,58)] # 茶屋の並びの、入れない家の屋根
ROOFL=[(0,6),(6,13),(13,20),(21,28),(28,36),(38,45),(45,52),(52,58)]
# 置き物：(種類, x0,y0,x1,y1)。まん中が入るマスは入れない
def OBJ():
  cy=lambda r:28.5+R*1.5*r
  return [('棚',472,Y(6)+3,d-3,Y(6)+27),('樽',b+4,Y(6)+4,b+36,Y(6)+36),('飯台',530,cy(8)-13,642,cy(8)+13),('囲炉裏',560,cy(13)-20,601,cy(13)+20),('行灯',d-24,Y(16)-25,d-5,Y(16)-6),
   ('台所と雪隠',t+3,Y(21)+3,d-3,Y(23)-3),('座卓',592,cy(25)-17,641,cy(25)+17),('行灯',d-24,Y(28)-25,d-5,Y(28)-6),('植え込み',b+5,Y(27)-6,b+37,Y(28)-5),('植え込み',t-34,Y(21)+4,t-5,Y(22)+2),('石灯籠',t-31,Y(26)+7,t-9,Y(27)-3),
   ('かまど',535,Y(29)+3,625,Y(29)+31),('桶',b+4,Y(29)+4,b+36,Y(29)+36),('流し',d-31,Y(30)+4,d-3,Y(33)-4),('座卓',555,cy(37)-19,606,cy(37)+19),('行灯',d-24,Y(41)-25,d-5,Y(41)-6),('薪',b+3,Y(40)-4,b+27,Y(41)-4),
   ('棚',b+14,Y(46)+3,565,Y(46)+27),('行灯',d-37,Y(46)+5,d-17,Y(46)+25),('飯台',484,cy(49)-14,533,cy(49)+14),('飯台',592,cy(49)-14,641,cy(49)+14)]
COL={'棚':'#7d5836','樽':'#8a6236','飯台':'#8a5c33','囲炉裏':'#5a4636','行灯':'#ffd36b','台所と雪隠':'#a58a68','座卓':'#7a4a2a','植え込み':'#7f9a63','石灯籠':'#a9a79d','かまど':'#b7a58b','桶':'#8a6236','流し':'#a9a79d','薪':'#7a5a3a'}
def blocked(r,q):
  x,y=cen(r,q);I=lambda x0,r0,x1,r1:x0<x<x1 and Y(r0)<y<Y(r1)
  if any(x0<x<x1 and y0<y<y1 for _,x0,y0,x1,y1 in OBJ()):return True
  if a<x<b:return False
  if x<a:return not any(I(-9,p,a,s) for p,s in ALLEY)
  if x>edge(y)-6:return True
  if x>e:return y<Y(5) or y>Y(54)
  if I(d,21,e,28) or any(I(b,p,e,s) for p,s in ROOFR):return True
  return False
def roof(x0,y0,x1,y1,rd):
  rect(x0,y0,x1,y1,'#6f7d95','#2f3a4a',1.5)
  if rd=='v':
    for i in range(1,int((y1-y0)/12)+1):
      if y0+i*12<y1:line(x0,y0+i*12,x1,y0+i*12,'#4f5b70',.5)
    m=(x0+x1)/2;rect(m-4.5,y0,m+4.5,y1,'#56637a','#2f3a4a',1)
  else:
    for i in range(1,int((x1-x0)/12)+1):
      if x0+i*12<x1:line(x0+i*12,y0,x0+i*12,y1,'#4f5b70',.5)
    m=(y0+y1)/2;rect(x0,m-4.5,x1,m+4.5,'#56637a','#2f3a4a',1)
def draw():
  rnd=random.Random(3);rect(0,0,BW,BH,'#c9bfa6')
  for _ in range(1500):
    x,y=rnd.uniform(e,870),rnd.uniform(0,BH);A(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rnd.uniform(.8,2.4):.1f}" ry="{rnd.uniform(.7,1.8):.1f}" fill="#a79c82"/>')
  A('<path d="M'+'L'.join(f'{edge(y):.1f} {y}' for y in range(0,BH+20,12))+f'L{BW} {BH+20}L{BW} 0Z" fill="#5f87a8" stroke="#33526b" stroke-width="2"/>')
  for k in range(1,6):A('<path d="M'+'L'.join(f'{edge(y+k*37)+k*32:.1f} {y}' for y in range(0,BH+20,14))+'" fill="none" stroke="#86a9c4" stroke-width="1"/>')
  # 石畳：通りと路地と抜け道
  def pave(x0,y0,x1,y1):
    rect(x0,y0,x1,y1,'#9d9b92');y=y0;j=0
    while y<y1-2:
      h=min(18,y1-y);x=x0-(j%2)*14
      while x<x1:rect(max(x,x0)+.8,y+.8,min(x+27,x1)-.8,y+h-.8,'#bdbbb1','#7a786f',.5);x+=28
      y+=18;j+=1
  rect(b,Y(5),e,Y(6),'#cdbb9a');rect(b,Y(28),e,Y(29),'#cdbb9a');rect(b,Y(52),e,Y(54),'#cdbb9a')
  pave(a,0,b,BH)
  for p,s in ALLEY:pave(0,Y(p),a,Y(s))
  for p,s in ROOFL:
    y0,y1=Y(p) if p else 0,min(BH,Y(s));roof(0,y0,121.5,y1,'h');roof(121.5,y0,a,y1,'v')
  for p,s in ROOFR:roof(b,Y(p) if p else 0,e if p else d,min(BH,Y(s)),'v')
  doma=lambda x0,r0,x1,r1:P.doma(x0,Y(r0),x1,Y(r1),rnd)
  doma(b,6,d,11);doma(b,11,c,16);mats(c,Y(11),d,Y(16),4,4,M8);boards(d,Y(11),e,Y(16),True,'#a98c63',12)
  rect(b,Y(21),t,Y(28),'#b9c39a');[stone(x,y) for x,y in((444,Y(23)),(462,Y(23)+14),(482,Y(24)+6),(502,Y(25)),(520,Y(25)+18))]
  boards(t,Y(21),d,Y(23));mats(t,Y(23),d,Y(28),3,4,M6);roof(d,Y(21),e,Y(28),'v')
  doma(b,29,d,34);doma(b,34,c,41);mats(c,Y(34),d,Y(41),4,5,M10);boards(d,Y(34),e,Y(41),True,'#a98c63',12)
  boards(b,Y(46),d,Y(52));boards(d,Y(46),e,Y(52),True,'#a98c63',12)
  for k,x0,y0,x1,y1 in OBJ():
    if k in('植え込み',):P.blob((x0+x1)/2,(y0+y1)/2,min(x1-x0,y1-y0)/2,rnd)
    elif k in('樽','桶'):A(f'<circle cx="{(x0+x1)/2}" cy="{(y0+y1)/2}" r="{(x1-x0)/2}" fill="{COL[k]}" stroke="#3f2814" stroke-width="1.2"/><circle cx="{(x0+x1)/2}" cy="{(y0+y1)/2}" r="{(x1-x0)/2-4}" fill="#a87c4a" stroke="#3f2814" stroke-width=".8"/>')
    else:
      rect(x0,y0,x1,y1,COL[k],'#3f2814',1.2)
      if k=='囲炉裏':rect(x0+8,y0+8,x1-8,y1-8,'#e0702a','#3f2814',1)
      if k=='かまど':[A(f'<circle cx="{x}" cy="{(y0+y1)/2}" r="10" fill="#3a332c"/>') for x in(x0+24,x1-24)]
      if k=='流し':rect(x0+5,y0+8,x1-5,y0+42,'#5f7f8c','#3f2814',.8)
      if k=='台所と雪隠':line((x0+x1)/2+20,y0,(x0+x1)/2+20,y1,'#3f2814',2)
  LAMP=((b-15,Y(7)),(b-15,Y(34)),(b-15,Y(47)),(a+4,Y(12)),(a+4,Y(25)),(a+4,Y(42)),(a+4,Y(53)));[rect(x,y-6,x+11,y+5,'#ffd36b','#4a3514',1.2) for x,y in LAMP] # 軒行灯
  for w in('w','g','s','d'):
    for k,x0,y0,x1,y1 in P.segs(L):
      if k==w:line(x0,y0,x1,y1,*P.K[k],ex='stroke-linecap="square"' if k=='w' else '')
def grid():
  for r in range(58):
    for q in range(28):
      x,y=cen(r,q);pt=[(x+R*math.cos(math.radians(g)),y+R*math.sin(math.radians(g))) for g in(-90,-30,30,90,150,210)]
      ex=r==56 and a<x<b or any(p<=r<s for p,s in ALLEY) and q==0
      A(f'<polygon points="{" ".join(f"{u:.2f},{v:.2f}" for u,v in pt)}" fill="{"#ff8a3b" if ex else "url(#ht)" if blocked(r,q) else "none"}" {"fill-opacity=X.55X".replace("X",chr(34)) if ex else ""} stroke="#3b3226" stroke-opacity=".45" stroke-width=".6"/>')
      n=chr(65+r) if r<26 else ('A' if r<52 else 'B')+chr(65+(r-26)%26);text(x,y-10.5,n+str(q+1),5.3,'#3b3226','fill-opacity=".75" class="n"')
  ex='paint-order="stroke" stroke="#f4ecd8" stroke-width="3.5" stroke-linejoin="round"'
  for tx,x,y,z in(('先斗町通',373,Y(31),17),('四条通へ',373,Y(57)+4,13),('路地',160,Y(21)-6,14),('路地',160,Y(37)+6,14),('抜け道',560,Y(6)-8,12),('抜け道',560,Y(29)-8,12),('抜け道',560,Y(53)+6,13),('河原',765,Y(20),20),('河原',765,Y(44),20),('鴨川',950,Y(28),24),('柵',775,Y(5)-7,12),('柵',775,Y(54)+16,12),
   ('茶屋一の台所',555,Y(10)+12,13),('座敷 八畳',582,Y(15)+8,13),('前土間',463,Y(14)+8,12),('縁側',d+18,Y(14),11),('屋根',560,Y(18)+20,14),('坪庭',480,Y(26),13),('座敷 六畳',600,Y(24)+18,13),('茶屋二',600,Y(27)+18,12),('物置',d+18,Y(25),11),
   ('茶屋三の台所',545,Y(32)+10,13),('座敷 十畳',582,Y(39)+16,14),('前土間',463,Y(38)+8,12),('縁側',d+18,Y(38),11),('屋根',560,Y(43)+20,14),('茶屋四 板の間',545,Y(51)+16,14),('縁側',d+18,Y(49),11),('屋根',560,Y(56)+8,14),('屋根',545,Y(2)+16,14),('西の家並み',160,Y(10),16),('西の家並み',160,Y(29),16),('西の家並み',160,Y(47),16)):text(x,y,tx,z,'#2a2118',ex)
if __name__=='__main__':
  S.clear();draw()
  if sys.argv[1]=='plan':grid();P.shot(P.html(''.join(S),0,0,BW,BH,1000),1000,1000*BH/BW,sys.argv[2])
  else:
    v=[float(x) for x in sys.argv[2:6]];P.shot(P.html(''.join(S),*v,832),832,832*(v[3]-v[1])/(v[2]-v[0]),sys.argv[6])
