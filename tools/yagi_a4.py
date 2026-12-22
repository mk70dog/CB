# 八木邸 A4 1枚（1マス20mm＝80cm）の見取り図。python3 tools/yagi_a4.py 出す場所
import math,random,sys,base64,os
from pathlib import Path
from playwright.sync_api import sync_playwright
OUT=Path(sys.argv[1]);RT=Path(__file__).resolve().parent.parent
N=int(os.environ.get('ENGAWA','2')) # 北の縁側の行
W=20;R=W/math.sqrt(3);P=1.5*R;OX,OY=10,7;NC,NR=9,16
b64=lambda p:base64.b64encode((RT/p).read_bytes()).decode()
def cen(r,c):return (OX+W/2+W*c+(W/2 if r%2 else 0),OY+R+P*r)
def poly(r,c):
  x,y=cen(r,c);return [(x+R*math.cos(math.radians(a)),y+R*math.sin(math.radians(a))) for a in(-90,-30,30,90,150,210)]
X=lambda c:OX+W/4+W*c
Y=lambda r:OY+R/4+P*r
def zone(r,c):
  if r<0 or c<0 or r>=NR or c>=NC:return None
  if r<N or r>12 or c in(0,8):return '庭'
  if r==N:return '縁'
  if r<8:
    if c<3:return '押' if (r,c)==(7,1) else '次'
    return '奥'
  if c<3:return '土'
  if r<12:return '玄' if c<5 else '中'
  return '式'
BLOCK={(0,1):'井戸',(0,7):'木',(0,4):'木',(14,0):'木',(8,1):'かまど'}
# 辺の種類：wall 壁／fus 襖・障子／door 戸／hedge 垣根／exit 門
def kind(a,b):
  za,zb=zone(*a),zone(*b)
  if za==zb:return 'hedge' if {a[0],b[0]}=={14,15} and max(a[1] if a[0]==15 else 9,b[1] if b[0]==15 else 9) and (a if a[0]==15 else b)[1]>=4 else None
  if a==(15,8) and zb is None and b==(15,9) or b==(15,8) and za is None:return 'exit'
  if None in(za,zb):return 'wall'
  s={za,zb};up=a if a[0]<b[0] or(a[0]==b[0] and a[1]<b[1]) else b;dn=b if up==a else a
  if s=={'庭','縁'}:return 'door' if up[0]<dn[0]==N and dn[1] in(2,6) else 'wall'
  if s in({'縁','次'},{'縁','奥'}):return 'fus'
  if s=={'次','土'}:return 'door' if up==(7,2) else 'wall'
  if s=={'次','奥'}:return 'fus' if a[0] in(5,6) and b[0] in(5,6) else 'wall'
  if s=={'奥','玄'}:return 'fus' if dn[1]==4 and up[1]>=3 else 'wall'
  if s=={'奥','中'}:return 'fus' if dn[1] in(6,) else 'wall'
  if s=={'玄','中'}:return 'fus' if {a[0],b[0]}<={9,10} else 'wall'
  if s=={'土','玄'}:return 'door' if {a[0],b[0]}<={9,10} else 'wall'
  if s in({'玄','式'},{'中','式'}):return 'fus'
  if s=={'式','庭'}:return None if up[0]==12 and dn[0]==13 and up[1] in(3,4) else('door' if up[0]==12 and dn[0]==13 and up[1]==6 else 'wall')
  if s=={'土','庭'}:return 'door' if up[0]==12 and dn[0]==13 and up[1]==1 else 'wall'
  return 'wall'
def nb(r,c):
  o=1 if r%2 else 0 # 辺の順は poly の i→i+1
  return [(r-1,c+o),(r,c+1),(r+1,c+o),(r+1,c-1+o),(r,c-1),(r-1,c-1+o)]
S=[];A=S.append;rnd=random.Random(7)
def rect(x0,y0,x1,y1,f,st='none',sw=.3,ex=''):A(f'<rect x="{x0:.2f}" y="{y0:.2f}" width="{x1-x0:.2f}" height="{y1-y0:.2f}" fill="{f}" stroke="{st}" stroke-width="{sw}" {ex}/>')
def line(x0,y0,x1,y1,c,w,ex=''):A(f'<line x1="{x0:.2f}" y1="{y0:.2f}" x2="{x1:.2f}" y2="{y1:.2f}" stroke="{c}" stroke-width="{w}" {ex}/>')
def text(x,y,t,s,c='#2a2118',ex='',a='middle'):A(f'<text x="{x:.2f}" y="{y:.2f}" font-size="{s}" fill="{c}" text-anchor="{a}" {ex}>{t}</text>')
L,T,RR,B=OX,OY,OX+190,OY+P*15+2*R
rect(L,T,RR,B,'#c9d0ac')
BASE={'庭':'#c9d0ac','縁':'#c39a68','式':'#c39a68','土':'#cdbb9a','押':'#a58a64'}
def Z(z): # その場所のマスの形で切りぬく
  hs=[(r,c) for r in range(NR) for c in range(NC) if zone(r,c)==z];d=''.join('M'+'L'.join(f'{p:.3f} {q:.3f}' for p,q in poly(*h))+'Z' for h in hs);i='z%d'%('庭 縁 次 押 奥 土 玄 中 式'.split().index(z))
  A(f'<clipPath id="{i}"><path d="{d}"/></clipPath><path d="{d}" fill="{BASE.get(z,"#d3d5a6")}"/><g clip-path="url(#{i})">')
def G():A('</g>')
H=W/4+.3;V=R/4+.3
# 庭の草
for y0,y1 in((T,B),):
  for _ in range(900):
    x,y=rnd.uniform(L+2,RR-2),rnd.uniform(y0+1,y1-1);line(x,y,x+rnd.uniform(-.8,.8),y-rnd.uniform(.8,2),rnd.choice(['#8fa070','#a5b184','#7d8f63']),.22)
# 縁側・式台
def boards(x0,y0,x1,y1,h=4.4):
  rect(x0,y0,x1,y1,'#c39a68');y=y0+h
  while y<y1-1:line(x0,y,x1,y,'#8d6840',.25);y+=h
Z('縁');boards(X(1)-H,Y(N)-V,X(8)+H,Y(N+1)+V);G();Z('式');boards(X(3)-H,Y(12)-V,X(8)+H,Y(13)+V)
rect(X(3)-H,Y(12)-V,X(5),Y(13)+V,'#b78a55','#6b4a2a',.4);line(X(3)-H,Y(12.5),X(5),Y(12.5),'#6b4a2a',.5);G()
# 土間
Z('土')
for _ in range(160):x,y=rnd.uniform(X(1)+1,X(3)-1),rnd.uniform(Y(8)+1,Y(13)-1);A(f'<circle cx="{x:.1f}" cy="{y:.1f}" r=".25" fill="#a08c68"/>')
G()
# 畳
def mats(x0,y0,x1,y1,n,m,M):
  rect(x0,y0,x1,y1,'#cfd0a0');u,v=(x1-x0)/n,(y1-y0)/m
  for a,b,w,h in M:
    p,q=x0+a*u,y0+b*v;rect(p,q,p+w*u,q+h*v,'#d3d5a6' if (w>h) else '#c8cb98','#59603c',.35)
    if w>h:line(p,q+.7,p+w*u,q+.7,'#4d5a3a',1.1);line(p,q+h*v-.7,p+w*u,q+h*v-.7,'#4d5a3a',1.1)
    elif h>w:line(p+.7,q,p+.7,q+h*v,'#4d5a3a',1.1);line(p+w*u-.7,q,p+w*u-.7,q+h*v,'#4d5a3a',1.1)
if N==3:
  Z('次');mats(X(1)-H,Y(4)-V,X(3)+H,Y(7)+V,2,2,[(0,0,1,2),(1,0,1,2)]);G()
  Z('奥');mats(X(3)-H,Y(4)-V,X(8)+H,Y(8)+V,4,3,[(0,0,1,2),(1,0,2,1),(3,0,1,2),(1,1,2,1),(0,2,2,1),(2,2,2,1)]);G()
else:
  Z('次');mats(X(1)-H,Y(3)-V,X(3)+H,Y(7)+V,2,3,[(0,0,2,1),(0,1,2,1),(0,2,2,1)]);G()
  Z('奥');mats(X(3)-H,Y(3)-V,X(8)+H,Y(8)+V,4,4,[(0,0,2,1),(2,0,2,1),(0,1,1,2),(1,1,2,1),(1,2,2,1),(3,1,1,2),(0,3,2,1),(2,3,2,1)]);G()
Z('玄');mats(X(3)-H,Y(8)-V,X(5)+H,Y(12)+V,2,3,[(0,0,2,1),(0,1,2,1),(0,2,2,1)]);G()
Z('中');mats(X(5)-H,Y(8)-V,X(8)+H,Y(12)+V,3,3,[(0,0,2,1),(2,0,1,2),(1,2,2,1),(0,1,1,2),(1,1,1,1)]);G()
Z('押');G();o=poly(7,1);line(*o[0],*o[3],'#59422a',.3);line(*o[1],*o[4],'#59422a',.3);line(*o[2],*o[5],'#59422a',.3)
o=poly(7,2);A('<clipPath id="tr"><path d="M'+'L'.join(f'{p:.2f} {q:.2f}' for p,q in o)+'Z"/></clipPath><g clip-path="url(#tr)">');boards(o[5][0],o[0][1],o[1][0],o[3][1]);G()
# 庭の物
def blob(x,y,r,c,d):
  pts=[(x+r*(1+.13*math.sin(5*a/12+rnd.random()*2))*math.cos(a*math.pi/12),y+r*(1+.13*math.sin(a+rnd.random()*2))*math.sin(a*math.pi/12)) for a in range(24)]
  A('<path d="M'+'L'.join(f'{p:.2f} {q:.2f}' for p,q in pts)+f'Z" fill="{c}" stroke="{d}" stroke-width=".5" stroke-linejoin="round"/>')
  for _ in range(16):
    a,k=rnd.uniform(0,6.3),rnd.uniform(0,.75)*r;p,q=x+k*math.cos(a),y+k*math.sin(a);A(f'<path d="M{p-1.1:.2f} {q:.2f}q1.1 -1.5 2.2 0" fill="none" stroke="{d}" stroke-width=".35"/>')
for (r,c),k in BLOCK.items():
  x,y=cen(r,c)
  if k=='井戸':
    A(f'<circle cx="{x}" cy="{y}" r="8" fill="#b9b8b0" stroke="#4a4a46" stroke-width=".6"/><circle cx="{x}" cy="{y}" r="5" fill="#34454f" stroke="#4a4a46" stroke-width=".6"/>')
    for a in range(0,360,45):t=math.radians(a);line(x+5*math.cos(t),y+5*math.sin(t),x+8*math.cos(t),y+8*math.sin(t),'#4a4a46',.4)
  elif k=='木':blob(x,y,8.6,'#7f9a63','#3f5636')
x,y=cen(15,0);
# 飛石
for x,y,a in((cen(13,3)[0]+10,cen(13,3)[1],8),(cen(14,3)[0]+6,cen(14,3)[1]-2,-6),(cen(15,3)[0]-2,cen(15,3)[1]-3,5),(cen(15,4)[0],cen(15,4)[1]+2,-5),(cen(15,5)[0],cen(15,5)[1]+1,4),(cen(15,6)[0],cen(15,6)[1]+2,-4),(cen(15,7)[0]-1,cen(15,7)[1]+1,4)):
  A(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="6.2" ry="4.4" fill="#bcb9ae" stroke="#5c5a52" stroke-width=".5" transform="rotate({a} {x:.1f} {y:.1f})"/>')
# かまど・文机・屏風・布団
kx,ky=X(1)+1.6,cen(8,0)[1]-4.6;rect(kx,ky,kx+24,ky+10.5,'#b7a58b','#4b3a28',.5,'rx="1.5"')
for d in(6.5,17.5):A(f'<circle cx="{kx+d}" cy="{ky+5.2}" r="3.8" fill="#3a332c" stroke="#1d1814" stroke-width=".5"/>')
dx,dy=cen(9,6);rect(dx-8,dy-4.6,dx+8,dy+3,'#8a5c33','#3f2814',.5);rect(dx-5,dy-3,dx+1,dy+1.4,'#f1ead6','#777',.2);text(dx,dy+7.4,'文机',3.2)
bx,by=X(3)+5,Y(5.05);A('<path d="M'+' L'.join(f'{bx+i*7:.1f} {by+(3 if i%2 else 0):.1f}' for i in range(5))+'" fill="none" stroke="#b08a2e" stroke-width="1.7"/><path d="M'+' L'.join(f'{bx+i*7:.1f} {by+(3 if i%2 else 0):.1f}' for i in range(5))+'" fill="none" stroke="#4a3510" stroke-width=".35"/>');text(bx+14,by+7,'屏風',3.2)
# マス目
ART=os.environ.get('ART') # 絵（2:3）を下にしく
if ART:
  from PIL import Image,ImageEnhance
  import io
  im=Image.open(ART).convert('RGB').point([min(255,round(255*(v/255)**.62*1.08)) for v in range(256)]*3);bf=io.BytesIO();im.save(bf,'JPEG',quality=92)
  S.clear();A(f'<image href="data:image/jpeg;base64,{base64.b64encode(bf.getvalue()).decode()}" x="{L}" y="{T}" width="190" height="285" preserveAspectRatio="none"/>')
for r in range(NR):
  for c in range(NC):
    pt=' '.join(f'{p:.3f},{q:.3f}' for p,q in poly(r,c));b=(r,c) in BLOCK or zone(r,c)=='押'
    A(f'<polygon points="{pt}" fill="{"url(#ht)" if b else "none"}" stroke="{'#fff' if ART else '#3b3226'}" stroke-opacity="{.42 if ART else .5}" stroke-width=".28"/>')
    x,y=cen(r,c);rw='ABCDEFGHIJKLMNOP'[r];text(x,y-6.9,f'{rw}{c+1}',2.6,'#fff' if ART else '#3b3226','fill-opacity=".8" class="n"')
# 外（塀・外壁）を塗る
hexes='M0 0H210V297H0Z'+''.join('M'+'L'.join(f'{p:.3f} {q:.3f}' for p,q in poly(r,c)[::-1])+'Z' for r in range(NR) for c in range(NC))
A(f'<path d="{hexes}" fill="#efe6d0" fill-rule="nonzero"/>')
# 辺
COL={'wall':('#2c221a',2.1),'fus':('#3f78a8',1.7),'door':('#c8661e',2.0),'exit':('#b3201a',2.8),'hedge':('#4d7a3a',4.2)}
E=[]
for r in range(NR):
  for c in range(NC):
    p=poly(r,c)
    for i,n in enumerate(nb(r,c)):
      if zone(*n) is not None and n<(r,c):continue
      k=kind((r,c),n)
      if k:E.append((k,p[i],p[(i+1)%6]))
for k in('wall','fus','door','hedge','exit'):
  for kk,a,b in E:
    if kk!=k:continue
    line(*a,*b,COL[k][0],COL[k][1],'stroke-linecap="round"')
    if k=='hedge':line(*a,*b,'#2f4f25',4.2,'stroke-dasharray=".5 1.9" stroke-opacity=".6"')
    if k in('fus','door'):line(*a,*b,'#fff',.45,'stroke-linecap="butt" stroke-opacity=".85"')
# 名前
def lab(x,y,t,s=5.6,sub=None):
  ex='paint-order="stroke" stroke="#f4ecd8" stroke-width="1.5" stroke-linejoin="round"';text(x,y,t,s,'#2a2118',ex)
  if sub:text(x,y+4.6,sub,3.5,'#2a2118',ex.replace('1.5','1.1'))
lab(cen(1,4)[0],cen(1,4)[1]+4,'北の庭');lab(cen(N,4)[0],cen(N,4)[1]+3.5,'縁側',5)
lab((X(1)+X(3))/2,cen(5 if N==3 else 4,1)[1]+4,'次の間',5.2,'二畳' if N==3 else '三畳');lab(X(5.1),cen(6,4)[1]+3,'奥の間',6.4,'六畳' if N==3 else '八畳')
lab(cen(7,1)[0],cen(7,1)[1]+2,'押入',4.6);lab((X(1)+X(3))/2,cen(10,1)[1]+3,'土間',5.6)
lab((X(3)+X(5))/2,cen(9,3)[1]+10,'玄関の間',5,'三畳');lab(X(6.5),cen(10,6)[1]+10,'中の間',5.6,'四畳半')
lab((X(3)+X(5))/2,cen(12,3)[1]+4,'式台',4.6);lab(X(6.5),cen(12,6)[1]+3.5,'縁側',4.6);lab(cen(14,2)[0]-2,cen(14,2)[1]+3,'前の庭',5)
lab(cen(14,6)[0],cen(14,6)[1]+2,'垣根',4.6)
for q in(0,8):
  for i,t in enumerate('西の庭' if q==0 else '東の庭'):lab(cen(8,q)[0]+5,cen(8,q)[1]-4+i*7,t,5)
x,y=cen(15,8);A(f'<path d="M{x-4} {y+4.2}h7v-2.4l5 4l-5 4v-2.4h-7z" fill="#b3201a" transform="translate(0,-2.5)"/>');lab(x-.5,y-2.2,'門',5.6)
# 題（植え込みのマス）
y0=293.6;text(12,y0,'八木邸　芹沢鴨暗殺',3.6,a='start');line(150,y0-1.2,170,y0-1.2,'#b3201a',.5);[line(q,y0-2.2,q,y0-.2,'#b3201a',.5) for q in(150,170)];text(172,y0,'20mm＝1マス80cm',3,a='start')
base=''.join(S)
# 駒（見本だけ）
S.clear();U=[((4,6),'yg00','芹沢','#1f5f74'),((6,7),'yg01','平山','#1f5f74'),((6 if N==3 else 5,1),'yg02','平間','#1f5f74')]
import json
for (rc,key,n,col) in U+[tuple([tuple(q[0])]+q[1:]) for q in json.loads(sys.argv[2])]:
  x,y=cen(*rc);A(f'<image href="data:image/jpeg;base64,{b64("pt/"+key+".jpg")}" x="{x-8}" y="{y-8}" width="16" height="16" clip-path="circle(8px at 8px 8px)" preserveAspectRatio="xMidYMid slice"/><circle cx="{x}" cy="{y}" r="8" fill="none" stroke="{col}" stroke-width="1.3"/>');rect(x-6,y+4.6,x+6,y+9,col,'none',0,'rx="1.2"');text(x,y+8,n,3.5,'#fff')
ko=''.join(S)
html=lambda b:f'''<meta charset=utf-8><style>@font-face{{font-family:Y;src:url(data:font/ttf;base64,{b64('fonts/YujiSyuku-Regular.ttf')})}}@page{{size:210mm 297mm;margin:0}}body{{margin:0}}svg{{display:block;width:210mm;height:296.9mm}}text{{font-family:Y,'Noto Serif CJK JP'}}.n{{font-family:'Noto Sans CJK JP'}}</style><svg viewBox="0 0 210 296.9" preserveAspectRatio="xMidYMin meet"><defs><pattern id="ht" width="3" height="3" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="3" stroke="#2c221a" stroke-width=".35" stroke-opacity=".55"/></pattern></defs>{b}</svg>'''
with sync_playwright() as p:
  try:br=p.chromium.launch()
  except Exception:
    import glob;br=p.chromium.launch(executable_path=glob.glob('/opt/pw-browsers/chromium*/chrome-linux/chrome')[0])
  pg=br.new_page(viewport={'width':794,'height':1122},device_scale_factor=2.2)
  pg.set_content(html(base));pg.wait_for_timeout(500);pg.pdf(path=str(OUT/'八木邸_A4.pdf'),prefer_css_page_size=True,print_background=True)
  pg.set_content(html(base+ko));pg.wait_for_timeout(500);pg.screenshot(path=str(OUT/'八木邸_A4見本.png'));br.close()
