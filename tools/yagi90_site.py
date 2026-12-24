# 八木邸の敷地の見取り図（離れ座敷・道場を足した案・2026-12-24）。python3 tools/yagi90_site.py 出力.png
# もと：離れ＝六畳・四畳半・三畳と板の縁、母屋から30〜40m（小半町とも）。道場＝母屋と離れの間、東西3間半（6.3m）・南北8間（14.5m。8間半とも）、坊城通からも出入りできた。部屋の並びと戸口は推定
import sys,random,math
import yagi90_plan as y
from yagi90_plan import X,Y,rect,line,text,boards,mats,stone,blob,A,S,cen,R,room,dim,UTI,o
D=34;y.OFF=D # 母屋の図を D 段南へ
base=y.build();S.clear();rnd=random.Random(9)
G1=y.G1;dy=D*31.1769;RX,LX,TY=y.RX,y.LX,y.TY
HN=(17,1,38,5,7) # 離れ：西・北・東・部屋の南・縁の南
DJ=(25,12,39,31) # 道場
rect(LX,TY,RX,Y(D)+30,'#b9c39a')
for _ in range(900):
  u,v=rnd.uniform(2,X(G1)),rnd.uniform(2,Y(D));line(u,v,u+rnd.uniform(-2,2),v-rnd.uniform(2,5),'#8fa070',.6)
rect(X(G1),TY,RX,Y(D)+30,'#a39d8d')
def kw(a,b,c,d,v=True,k='#8d97aa'):
  rect(a,b,c,d,k,'#2f3a4a',1.4);n=int(((d-b) if v else (c-a))/12)
  for i in range(1,n+1):line(a,b+i*12,c,b+i*12,'#5f6b85',.6) if v else line(a+i*12,b,a+i*12,d,'#5f6b85',.6)
for a,b in((0,8.6),(8.6,17.4),(17.4,26),(26,D)):kw(LX,Y(a)+3,X(0)-15,Y(b)-3,True,'#7f8ba1');line((LX+X(0)-15)/2,Y(a)+3,(LX+X(0)-15)/2,Y(b)-3,'#4f5b75',4)
kw(X(0)-14,TY,X(G1)+11,Y(0)+3,False);kw(X(0)-14,TY,X(0)+3,Y(D)+30);kw(X(G1)-5,TY,X(G1)+11,Y(DJ[1]));kw(X(G1)-5,Y(DJ[3]),X(G1)+11,Y(D)+30)
w,n,e,s1,s2=HN;a1,a2=w+5,w+12
boards(X(w),Y(s1),X(e),Y(s2));room(w,n,a1,s1,2,3,[(0,0,2,1),(0,1,2,1),(0,2,2,1)]);room(a1,n,a2,s1,3,3,UTI);room(a2,n,e,s1,4,3,y.NAKA)
x0,n0,x1,n1=DJ;boards(X(x0),Y(n0),X(x1),Y(n1),True,'#c39a66',9);rect(X(30),Y(n0)+4,X(34),Y(n0)+20,'#8a5c33','#3f2814',1)
W=[('w',w,n,e,n,[]),('w',w,n,w,s2,[]),('w',e,n,e,s2,[]),('w',a1,n,a1,s1,[('s',2,4)]),('w',a2,n,a2,s1,[('s',2,4)]),('w',w,s1,e,s1,[('s',w+.5,a1-.5),('s',a1+.5,a2-.5),('s',a2+.5,e-.5)]),
 ('w',x0,n0,x1,n0,[]),('w',x0,n1,x1,n1,[]),('w',x0,n0,x0,n1,[('g',14,17),('d',20,23),('g',26,29)]),('w',x1,n0,x1,n1,[('g',14,17),('d',20,23),('g',26,29)]),('w',0,0,0,D+1,[]),('w',0,0,G1,0,[]),('w',G1,0,G1,n0,[]),('w',G1,n1,G1,D+1,[])]
o.L1=[(k,X(a),Y(b),X(c),Y(d),[(t,Y(s) if a==c else X(s),Y(z) if a==c else X(z)) for t,s,z in op]) for k,a,b,c,d,op in W]
TR=[(2,3),(6,1),(10,6),(15,2),(20,5),(25,1),(30,4),(9,16),(16,7),(27,7),(32,12)]
for r,q in TR:blob(*cen(r,q),16,rnd)
for i in range(13):stone(X(19)+(7 if i%2 else -7),Y(8)+i*62,10,7)
for i in range(3):stone(X(x0)-14-i*24,Y(21.5)+(5 if i%2 else -5),10,7)
o.walls(0)
for r in range(D):
  for q in range(21):
    u,v=cen(r,q)
    if not X(0)<u<X(G1):continue
    P=" ".join(f"{u+R*math.cos(math.radians(t)):.2f},{v+R*math.sin(math.radians(t)):.2f}" for t in(-90,-30,30,90,150,210));b=(r,q) in TR
    A(f'<polygon points="{P}" fill="{"url(#ht)" if b else "none"}" stroke="#3b3226" stroke-opacity=".42" stroke-width=".6"/>')
    if not b:text(u,v-11,y.AB(r)+str(q+1),5.2,'#3b3226','fill-opacity=".7" class="n"')
h='paint-order="stroke" stroke="#f4ecd8" stroke-width="4" stroke-linejoin="round"'
for t,m,r,z in(('三畳',w+2.5,3,16),('四畳半',a1+3.5,3,16),('六畳',a2+4.5,3,18),('離れ座敷の縁',27.5,6.2,16),('道場（文武館）',32,24.6,24),('神棚',32,11.9,11),('中庭',10,18,22)):text(X(m),Y(r)+5,t,z,'#2a2118',h)
dim(X(w),Y(8),X(e),Y(8),'9.45m');dim(X(x0),Y(29),X(x1),Y(29),'6.3m（3間半）');dim(X(28),Y(n0),X(28),Y(n1),'14.8m（8間）')
north=''.join(S)
cy=Y(0)+5;body=north+f'<clipPath id="cy"><rect x="{LX}" y="{cy}" width="{RX-LX}" height="{y.BY-cy}"/></clipPath><g transform="translate(0,{dy})"><g clip-path="url(#cy)">{base}</g></g>'
S.clear();dim(X(22),Y(s2),X(22),Y(D+5),'');A(f'<text x="{X(22)+6}" y="{Y(33)}" font-size="13" fill="#b3261e" paint-order="stroke" stroke="#fff" stroke-width="3" class="n">離れ〜母屋 25m</text>');body+=''.join(S)
hh=y.BY+dy-TY;o.shot(o.html(body,LX,TY,RX,TY+hh,1100),1100,1100*hh/(RX-LX),sys.argv[1])
