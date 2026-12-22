# 八木邸A4版：Gemini に添付する「間取りの下絵」（マス目・字なし、まっすぐな壁）。python3 tools/yagi_guide.py 出力.png
import sys
from pathlib import Path
RT=Path(__file__).resolve().parent;out=sys.argv[1];sys.argv=['x','/tmp']
src=(RT/'yagi_a4.py').read_text().split('# マス目\n')[0].replace('Path(__file__)',f'Path("{RT}/x.py")').replace('H=W/4+.3;V=R/4+.3','H=V=0\ndef Z(z):\n  if z=="土":rect(L,Y(8),X(3),Y(13),"#cdbb9a")\n  if z=="押":rect(L,Y(7),X(3),Y(8),"#a58a64")\ndef G():pass\ndef text(*a,**k):pass')
exec(src)
C={'w':('#2c221a',2.6),'f':('#3f78a8',2),'d':('#c8661e',2.4),'g':('#b3201a',3)}
def h(y,a,b,k):line(a,y,b,y,*C[k])
def v(x,a,b,k):line(x,a,x,b,*C[k])
cx=lambda r,c:cen(r,c)[0]
h(Y(2),L,RR,'w');h(Y(7),L,X(3),'w');h(Y(8),L,RR,'w');h(Y(13),L,X(3),'w');h(Y(13),X(5),RR,'w')
v(X(3),Y(3),Y(13),'w');v(X(5),Y(8),Y(12),'w')
for y in(Y(3),):h(y,L,RR,'f')
h(Y(12),X(3),RR,'f');h(Y(8),cx(8,4)-10,cx(8,4)+10,'f');h(Y(8),cx(8,6)-10,cx(8,7)+10,'f');v(X(3),Y(4),Y(6),'f');v(X(5),Y(9),Y(11),'f')
for r,c in((2,1),(2,6)):h(Y(2),cx(r,c)-10,cx(r,c)+10,'d')
for c in(1,7):h(Y(13),cx(12,c)-10,cx(12,c)+10,'d')
v(X(3),Y(9),Y(11),'d')
b=T+285;rect(L+1.3,T+1.3,RR-1.3,b-1.3,'none','#2c221a',2.6);v(RR-1.5,Y(14),Y(15),'g')
html=f'<style>body{{margin:0}}svg{{display:block}}</style><svg width="800" height="1200" viewBox="{L} {T} 190 285">'+f'<rect x="{L}" y="{B-6}" width="190" height="12" fill="#c9d0ac"/>'+''.join(S)+'</svg>'
with sync_playwright() as p:
  br=p.chromium.launch();pg=br.new_page(viewport={'width':800,'height':1200},device_scale_factor=2);pg.set_content(html);pg.screenshot(path=out);br.close()
