# 八木邸A4版：Gemini に添付する「間取りの下絵」（マス目・字なし、まっすぐな壁）。python3 tools/yagi_guide.py 出力.png
import sys
from pathlib import Path
RT=Path(__file__).resolve().parent;out=sys.argv[1];sys.argv=['x','/tmp']
src=(RT/'yagi_a4.py').read_text().split('# マス目\n')[0].replace('Path(__file__)',f'Path("{RT}/x.py")').replace('H=W/4+.3;V=R/4+.3','H=V=0\ndef Z(z):\n  if z=="土":rect(X(1),Y(8),X(3),Y(13),"#cdbb9a")\n  if z=="押":rect(X(1),Y(7),X(2),Y(8),"#a58a64")\ndef G():pass\ndef text(*a,**k):pass')
a=src.index("Z('押');");b=src.index("# 庭の物");src=src[:a]+"""Z('押');rect(X(1),Y(7),X(2),Y(8),'#a58a64');line(X(1),Y(7),X(2),Y(8),'#59422a',.3);line(X(1),Y(8),X(2),Y(7),'#59422a',.3);boards(X(2),Y(7),X(3),Y(8))
"""+src[b:]
exec(src)
C={'w':('#2c221a',2.6),'f':('#3f78a8',2),'d':('#c8661e',2.4),'g':('#b3201a',3),'k':('#3f8a2a',4)}
def h(y,a,b,k):line(a,y,b,y,*C[k])
def v(x,a,b,k):line(x,a,x,b,*C[k])
cx=lambda r,c:cen(r,c)[0]
x1,x2,x3,x5,x8=X(1),X(2),X(3),X(5),X(8)
v(x1,Y(2),Y(13),'w');v(x8,Y(2),Y(13),'w');h(Y(2),x1-1.3,x8+1.3,'w');h(Y(7),x1,x2,'w');h(Y(8),x1,x8,'w');h(Y(13),x1-1.3,x3,'w');h(Y(13),x5,x8+1.3,'w')
v(x2,Y(7),Y(8),'w');v(x3,Y(3),Y(13),'w');v(x5,Y(8),Y(12),'w')
h(Y(3),x1+1.3,x8-1.3,'f');h(Y(12),x3+1.3,x8-1.3,'f');v(x3,Y(5),Y(7),'f');v(x5,Y(9),Y(11),'f')
for c in(4,6):h(Y(8),cx(8,c)-10,cx(8,c)+10,'f')
h(Y(8),x2+3,x3-3,'d');v(x3,Y(9),Y(11),'d')
for c in(2,6):h(Y(2),cx(2,c)-10,cx(2,c)+10,'d')
h(Y(13),x1+3,x1+21,'d');h(Y(13),cx(12,6)-10,cx(12,6)+10,'d')
b=T+285;rect(L+1.3,T+1.3,RR-1.3,b-1.3,'none','#2c221a',2.6);h(Y(15),X(4),RR-2.6,'k');v(RR-1.5,Y(15)+2,b-2.6,'g')
html=f'<style>body{{margin:0}}svg{{display:block}}</style><svg width="800" height="1200" viewBox="{L} {T} 190 285">'+f'<rect x="{L}" y="{B-6}" width="190" height="12" fill="#c9d0ac"/>'+''.join(S)+'</svg>'
with sync_playwright() as p:
  br=p.chromium.launch();pg=br.new_page(viewport={'width':800,'height':1200},device_scale_factor=2);pg.set_content(html);pg.screenshot(path=out);br.close()
