# 本来の八木邸（八木家の公式の間取り図 mibu-yagike.jp をもとに、畳＝京間・1マス80cm＝20mm）。A3 1枚（A4 2枚）。python3 tools/yagi_a3.py 出す場所 駒JSON
import math,random,sys,base64,json,re
from pathlib import Path
from playwright.sync_api import sync_playwright
OUT=Path(sys.argv[1]);RT=Path(__file__).resolve().parent.parent;W=20;R=W/math.sqrt(3);P=1.5*R;NC,NR=13,23;PW,PH=297,420;OX=(PW-W*(NC+.5))/2;OY=(PH-P*(NR-1)-2*R)/2
b64=lambda p:base64.b64encode((RT/p).read_bytes()).decode()
def cen(r,c):return (OX+W/2+W*c+(W/2 if r%2 else 0),OY+R+P*r)
def poly(r,c):
  x,y=cen(r,c);return [(x+R*math.cos(math.radians(a)),y+R*math.sin(math.radians(a))) for a in(-90,-30,30,90,150,210)]
X=lambda c:OX+W/4+W*c
Y=lambda r:OY+R/4+P*r
def zone(r,c):
  if r<0 or c<0 or r>=NR or c>=NC:return None
  if r<3 or r>18 or c in(0,12,13):return '庭'
  if r==3:return '縁' if c>1 else '庭'
  if c>6 and r<11:return '奥'
  if r<10:return '庭' if c==1 else '西' if c<6 else '床'
  if r<15:return '土' if c<3 else '四' if c<6 or(c==6 and r==14) else '段' if c==6 else '中'
  if c<3:return '脇'
  if c<7:return '内'
  return '本' if r<18 else '式'
BLOCK={(0,3):'井戸',(1,1):'灯籠',(0,7):'木',(0,11):'木',(20,0):'木'}
def kind(a,b):
  za,zb=zone(*a),zone(*b)
  up,dn=(a,b) if a<b else (b,a)
  if za==zb:return 'hedge' if za=='庭' and {a[0],b[0]}=={21,22} and dn[1]>=7 else None
  if None in(za,zb):return 'exit' if up==(22,12) and dn==(22,13) else 'wall'
  s={za,zb};v=a[0]==b[0]
  F=[({'縁','西'},1),({'縁','奥'},1),({'西','四'},1),({'奥','中'},1),({'四','内'},1),({'中','本'},1),({'本','式'},1),({'四','中'},1),({'内','本'},up[0]>=15 and dn[0]<=17 and up[0]>=16)]
  for z,o in F:
    if s==z:return 'fus' if o else 'wall'
  if s=={'庭','縁'}:return 'door' if up[0]==2 and dn[1] in(3,9) else 'wall'
  if s=={'土','四'}:return 'fus' if {a[0],b[0]}<={11,12,13} else 'wall'
  if s=={'土','脇'}:return 'door' if dn[1]==2 else 'wall'
  if s=={'脇','内'}:return 'door' if {a[0],b[0]}<={16,17} else 'wall'
  if s=={'脇','庭'}:return 'door' if up[0]==18 and up[1]==1 and dn[0]==19 else 'wall'
  if s=={'式','庭'}:return None if up[0]==18 and dn[0]==19 else 'wall'
  return 'wall'
def nb(r,c):
  o=1 if r%2 else 0;return [(r-1,c+o),(r,c+1),(r+1,c+o),(r+1,c-1+o),(r,c-1),(r-1,c-1+o)]
S=[];A=S.append;rnd=random.Random(7)
src=(RT/'tools/yagi_a4.py').read_text()
exec(src[src.index('def rect('):src.index('L,T,RR,B=')])
for a,b in(('def boards(','rect(X(3)' if 0 else "Z('縁')"),('def mats(',"if N==3"),('def blob(','for (r,c),k')):
  t=src[src.index(a):];exec(t[:t.index(b)] if b in t else t)
L,T,RR,B=OX,OY,OX+W*(NC+.5),OY+P*(NR-1)+2*R;rect(L,T,RR,B,'#c9d0ac')
for _ in range(1500):
  x,y=rnd.uniform(L+2,RR-2),rnd.uniform(T+2,B-2);line(x,y,x+rnd.uniform(-.8,.8),y-rnd.uniform(.8,2),rnd.choice(['#8fa070','#a5b184','#7d8f63']),.22)
# 家は、マスでなく本来の寸法でまっすぐ描く。h＝半畳（95.5cm＝23.9mm）
U=23.9;hx=lambda h:X(1)+U*h;y0=Y(3)-3;e=Y(4);ys=[y0,e,e+4*U,e+8*U,e+10*U,e+11*U];yo=e+5*U # yo＝奥の間と中の間の境
T4=lambda L,wd:[(wd-b1,a0,b1-b0,a1-a0) for a0,a1,b0,b1 in L] # 公式の図（左が北・上が東）→ 北を上に
boards(hx(1),ys[0],hx(9.1),ys[1])
mats(hx(1),ys[1],hx(4),ys[2],3,4,T4([(0,1,0,2),(1,3,0,1),(1,3,1,2),(3,4,0,2),(0,2,2,3),(2,4,2,3)],3))
mats(hx(5.1),ys[1],hx(9.1),yo,4,5,T4([(0,2,0,1),(2,4,0,1),(4,5,0,2),(0,1,1,3),(1,3,1,2),(1,3,2,3),(3,4,1,3),(4,5,2,4),(0,2,3,4),(2,4,3,4)],4))
rect(hx(4),ys[1],hx(5.1),ys[2],'#8a6d50','#3f2814',.4);line(hx(4),(ys[1]+ys[2])/2,hx(5.1),(ys[1]+ys[2])/2,'#3f2814',.5)
mats(hx(2),ys[2],hx(5.1),ys[3],3,4,[(0,0,1,2),(1,0,1,2),(0,2,1,2),(1,2,1,2),(2,3,1,1)])
rect(hx(4),ys[2],hx(5.1),ys[2]+3*U,'#8a6d50','#3f2814',.4)
for q in range(9):line(hx(4),ys[2]+8+q*7,hx(5.1),ys[2]+8+q*7,'#3f2814',.4)
mats(hx(5.1),yo,hx(9.1),ys[3],4,3,T4([(0,1,0,2),(0,1,2,4),(1,3,0,1),(1,2,1,3),(2,3,1,3),(1,3,3,4)],4))
rect(hx(0),ys[2],hx(2),ys[5],'#cdbb9a');boards(hx(1.5),ys[2],hx(2),ys[3])
mats(hx(2),ys[3],hx(5.1),ys[5],3,3,T4([(0,1,0,2),(1,2,0,2),(2,3,0,1),(2,3,1,3),(0,2,2,3)],3))
mats(hx(5.1),ys[3],hx(9.1),ys[4],4,2,[(q,0,1,2) for q in range(4)]);boards(hx(5.1),ys[4],hx(9.1),ys[5])
for a,b,c,d in((1,1,9.1,1),(1,2,5.1,2),(0,3,9.1,3),(5.1,4,9.1,4)):line(hx(a),ys[b],hx(c),ys[b],'#4a3420',1.1)
for h,a,b in((1,0,2),(4,1,2),(5.1,1,4),(9.1,0,5),(2,2,5),(0,2,5),(5.1,4,5)):line(hx(h),ys[a],hx(h),ys[b],'#4a3420',1.1)
line(hx(5.1),yo,hx(9.1),yo,'#4a3420',1.1);line(hx(0),ys[2],hx(1),ys[2],'#4a3420',1.1);line(hx(0),ys[5],hx(5.1),ys[5],'#4a3420',1.1)
for (r,c),k in BLOCK.items():
  x,y=cen(r,c)
  if k=='井戸':A(f'<circle cx="{x}" cy="{y}" r="8" fill="#b9b8b0" stroke="#4a4a46" stroke-width=".6"/><circle cx="{x}" cy="{y}" r="5" fill="#34454f" stroke="#4a4a46" stroke-width=".6"/>')
  elif k=='灯籠':
    A(f'<circle cx="{x}" cy="{y}" r="7" fill="#8f9a78" stroke="#4a4a46" stroke-width=".6"/>');A(f'<polygon points="'+' '.join(f'{x+4.6*math.cos(q*math.pi/3):.2f},{y+4.6*math.sin(q*math.pi/3):.2f}' for q in range(6))+'" fill="#b9b8b0" stroke="#4a4a46" stroke-width=".6"/>');A(f'<circle cx="{x}" cy="{y}" r="1.6" fill="#6f6f69"/>')
  else:blob(x,y,8.6,'#7f9a63','#3f5636')
rect(hx(6),ys[5]+3,hx(8),ys[5]+11,'#bcb9ae','#5c5a52',.5,'rx="2"')
for r,c,a,b in((20,8,0,0),(21,7,-6,0),(22,7,-3,0),(22,8,3,1),(22,9,3,0),(22,10,3,1),(22,11,3,0)):x,y=cen(r,c);A(f'<ellipse cx="{x+a}" cy="{y+b}" rx="6.2" ry="4.4" fill="#bcb9ae" stroke="#5c5a52" stroke-width=".5"/>')
rect(hx(2.9),ys[1]+3,hx(3.75),ys[1]+11,'#8a5c33','#3f2814',.5);text(hx(3.3),ys[1]+15,'文机',3.4);rect(hx(6.2),ys[0]-10,hx(8),ys[0]-3,'#bcb9ae','#5c5a52',.5,'rx="3"')
for r in range(NR):
  for c in range(NC):
    b=(r,c) in BLOCK or zone(r,c) in('床','段');A(f'<polygon points="{" ".join(f"{p:.3f},{q:.3f}" for p,q in poly(r,c))}" fill="{"url(#ht)" if b else "none"}" stroke="#3b3226" stroke-opacity=".5" stroke-width=".28"/>')
    x,y=cen(r,c);text(x,y-6.9,f'{chr(65+r)}{c+1}',2.6,'#3b3226','fill-opacity=".7" class="n"')
hexes=f'M0 0H{PW}V{PH}H0Z'+''.join('M'+'L'.join(f'{p:.3f} {q:.3f}' for p,q in poly(r,c)[::-1])+'Z' for r in range(NR) for c in range(NC));A(f'<path d="{hexes}" fill="#efe6d0"/>')
COL={'wall':('#2c221a',2.1),'fus':('#3f78a8',1.7),'door':('#c8661e',2.0),'exit':('#b3201a',2.8),'hedge':('#4d7a3a',4.2)};E=[]
for r in range(NR):
  for c in range(NC):
    p=poly(r,c)
    for i,n in enumerate(nb(r,c)):
      if zone(*n) is not None and n<(r,c):continue
      k=kind((r,c),n)
      if k:E.append((k,p[i],p[(i+1)%6]))
for k in COL:
  for kk,a,b in E:
    if kk==k:
      line(*a,*b,*COL[k],'stroke-linecap="round"')
      if k in('fus','door'):line(*a,*b,'#fff',.45,'stroke-opacity=".85"')
def lab(x,y,t,s=6,sub=None):
  ex='paint-order="stroke" stroke="#f4ecd8" stroke-width="1.5" stroke-linejoin="round"';text(x,y,t,s,'#2a2118',ex)
  if sub:text(x,y+5,sub,3.7,'#2a2118',ex.replace('1.5','1.1'))
m=lambda a,b:(ys[a]+ys[b])/2
for h,y,t,s,u in((5,cen(2,6)[1]+3,'北の庭',6.5,None),(5,m(0,1)+3,'縁側',5.5,None),(2.6,m(1,2)+26,'西の部屋',5.5,'六畳'),(7.1,(ys[1]+yo)/2+22,'奥の間',7,'十畳'),(4.55,m(1,2)-22,'床の間',4.2,None),(4.55,m(1,2)+24,'床脇',4.2,None),(3,m(2,3)+4,'四の部屋',5,'四畳半'),(4.55,m(2,3)-18,'階段',4.2,None),(7.1,(yo+ys[3])/2+6,'中の間',7,'六畳'),(.8,m(2,3)+4,'土間',5.5,None),(.95,m(3,5)+4,'脇玄関',5,None),(3.5,m(3,5)+4,'内玄関',5.5,'四畳半'),(7.1,m(3,4)+2,'本玄関',5.5,'四畳'),(7.1,m(4,5)+2,'式台',5,None)):lab(hx(h),y,t,s,u)
A(f'<circle cx="{hx(3.6)}" cy="{ys[1]}" r="6" fill="none" stroke="#1f4fd0" stroke-width="1.1"/>');lab(hx(3.6)-14,ys[1]-3,'刀傷',4);lab(cen(20,3)[0],cen(20,3)[1]+3,'前の庭');lab(cen(21,10)[0],cen(21,10)[1]+3,'垣根',5)
for i,t in enumerate('東の庭'):lab(cen(8,12)[0]+4,cen(8,12)[1]-6+i*8,t,5.5)
x,y=cen(22,12);A(f'<path d="M{x-4} {y+1.7}h7v-2.4l5 4l-5 4v-2.4h-7z" fill="#b3201a"/>');lab(x-.5,y-2.2,'門',5.8)
text(14,PH-4,'八木邸　芹沢鴨暗殺（A3 1枚）',4,a='start')
base=''.join(S);S.clear()
line(0,PH/2,PW,PH/2,'#b3201a',.8,'stroke-dasharray="5 3"');text(3,PH/2-2,'A4の境',3.6,'#b3201a',a='start')
for rc,key,n,col in json.loads(sys.argv[2]):
  x,y=cen(*rc);A(f'<image href="data:image/jpeg;base64,{b64("pt/"+key+".jpg")}" x="{x-8}" y="{y-8}" width="16" height="16" clip-path="circle(8px at 8px 8px)"/><circle cx="{x}" cy="{y}" r="8" fill="none" stroke="{col}" stroke-width="1.3"/>');rect(x-6,y+4.6,x+6,y+9,col,'none',0,'rx="1.2"');text(x,y+8,n,3.5,'#fff')
ko=''.join(S)
html=lambda b:f'''<meta charset=utf-8><style>@font-face{{font-family:Y;src:url(data:font/ttf;base64,{b64('fonts/YujiSyuku-Regular.ttf')})}}@page{{size:{PW}mm {PH}mm;margin:0}}body{{margin:0}}svg{{display:block;width:{PW}mm;height:{PH-.1}mm}}text{{font-family:Y,'Noto Serif CJK JP'}}.n{{font-family:'Noto Sans CJK JP'}}</style><svg viewBox="0 0 {PW} {PH-.1}"><defs><pattern id="ht" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#2c221a" stroke-width=".35" stroke-opacity=".55"/></pattern></defs>{b}</svg>'''
with sync_playwright() as p:
  br=p.chromium.launch();pg=br.new_page(viewport={'width':1122,'height':1587},device_scale_factor=1.6)
  pg.set_content(html(base));pg.wait_for_timeout(500);pg.pdf(path=str(OUT/'本来の八木邸_A3.pdf'),prefer_css_page_size=True,print_background=True)
  pg.set_content(html(base+ko));pg.wait_for_timeout(500);pg.screenshot(path=str(OUT/'本来の八木邸_A3見本.png'));br.close()
