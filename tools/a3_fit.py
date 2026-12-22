# A3（A4 2枚）に入る所の図。赤＝1マス20mm、黄＝12.7mm。python3 tools/a3_fit.py → /tmp/A3_全部の盤.jpg
from PIL import Image,ImageDraw,ImageFont,ImageEnhance
F=lambda n:ImageFont.truetype('./fonts/ReggaeOne-Regular.ttf',n);Y=lambda n:ImageFont.truetype('./fonts/YujiSyuku-Regular.ttf',n)
D='./';HX=lambda c:4.5+36*c;RY=lambda r:7.7+31.18*r
def fr(z,r,c,land):  # 20mm / 12.7mm
  C,Rw={(20,0):(13,23),(20,1):(19,16),(12,0):(22,36),(12,1):(31,25)}[(z,land)];x,y=HX(c),RY(r);return (x,y,x+36*(C+.5),y+31.18*(Rw-1)+41.6)
B=[('近江屋','b1',917,1598,(20,15,6,0),(12,5,2,0),'○','○','家の中が2枚に入る','裏庭から通りの手前まで'),
('寺田屋（花屋町）','b9',716,1248,(20,9,2,0),(12,2,0,0),'○','○','家と通り。右端が少し切れる','ほぼ全部'),
('池田屋の夜','b17',770,1342,(20,20,1,1),(12,7,0,0),'△','○','家だけ。逃げ道の通りは切れる','家・中庭・三条通'),
('旧八木邸','b4',986,1718,(20,12,6,0),(12,10,4,0),'×','○','母屋の西が切れる','母屋から門まで'),
('先斗町','b5',1039,1812,(20,4,7,0),(12,20,3,0),'△','△','通りの半分より短い','通りの6割'),
('桜田門外','b3',1146,1998,(20,34,6,1),(12,25,0,1),'×','○','広場の一部','橋と広場。門は切れる'),
('角屋','b15',1146,1998,(20,27,11,1),(12,27,0,1),'×','△','座敷の一部','座敷。裏木戸は切れる'),
('油小路','b16',1146,1998,(20,21,6,1),(12,17,0,1),'△','○','辻だけ','辻と四方の通り'),
('河原町（決闘）','b6',1146,1998,(20,24,8,0),(12,16,4,0),'○','○','橋のまわり','十分'),
('木屋町（決闘）','b12',1146,1998,(20,10,7,0),(12,6,5,0),'○','○','通りと店','十分'),
('五条大橋（決闘）','b13',1146,1998,(20,23,6,1),(12,19,0,1),'○','○','橋ぜんぶに近い','十分'),
('荒れ神社（決闘）','b14',1146,1998,(20,22,9,0),(12,14,4,0),'○','○','参道と境内','十分')]
s=.24;cw=440;H=590;im=Image.new('RGB',(4*cw+20,3*H+70),'#e9dfc8');d=ImageDraw.Draw(im)
d.text((20,12),'A3 1枚（A4 2枚）に入る所',font=F(34),fill='#14100b');d.text((520,20),'赤＝1マス20mm',font=F(26),fill='#c0281e');d.text((760,20),'黄＝1マス12.7mm',font=F(26),fill='#a87400')
C={'○':'#2c7a3f','△':'#b0641c','×':'#a3201a'}
for k,(n,f,w,h,a,b,o1,o2,t1,t2) in enumerate(B):
  x,y=20+k%4*cw,70+k//4*H;d.text((x,y),n,font=F(25),fill='#14100b')
  g=Image.open(D+f+'.jpg').convert('RGB').resize((round(w*s),round(h*s)),3);g=ImageEnhance.Brightness(g).enhance(1.35);q=ImageDraw.Draw(g)
  A=fr(*a);Bb=fr(*b)
  for v,z,c in((A,20,'#ff4a3a'),(Bb,12,'#ffd23c')):q.rectangle([round(max(1,min(e*s,(g.width if i%2==0 else g.height)-2))) for i,e in enumerate(v)],outline=c,width=4)
  im.paste(g,(x,y+44));tx=x+g.width+8
  import textwrap
  for j,(o,z,t,c) in enumerate(((o1,'20mm',t1,'#c0281e'),(o2,'12.7mm',t2,'#a87400'))):
    yy=y+60+j*190;d.text((tx,yy),o,font=F(34),fill=C[o]);d.text((tx+40,yy+8),z,font=F(20),fill=c)
    for m,l in enumerate(textwrap.wrap(t,7)):d.text((tx,yy+48+m*24),l,font=Y(19),fill='#333')
im.save('/tmp/A3_全部の盤.jpg',quality=92)
