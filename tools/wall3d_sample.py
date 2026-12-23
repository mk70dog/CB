import sys;sys.path.insert(0,'tools')
import wall3d as W,ponto_plan as P,omiya_plan as O;from PIL import Image
Y=P.Y;b,d,e,a,k1=P.b,P.d,P.e,P.a,P.k1
H=[(b,Y(0),e,Y(5)),(b,Y(6),e,Y(16)),(b,Y(21),d,Y(28)),(b,Y(29),e,Y(41)),(b,Y(46),e,Y(52))]
lamps=[((x0+x1)/2,(y0+y1)/2,95) for k,x0,y0,x1,y1 in P.OBJ() if k=='行灯']+[((x0+x1)/2,y,75) for x0,y0,x1,y1 in P.BON for y in(y0-6,y1+6)]
o=W.draw(Image.open('art/ponto_moon2_src.jpg').convert('RGB'),P.L,298,0,2048/633,H,P.OBJ()+[('屏風',533,14,618,27),('燭台',574,20,587,46),('燭台',574,140,587,157)],lamps,amb=.5);o.save('/tmp/w2.png');o.crop((340,0,1360,1720)).save('/tmp/c.jpg',quality=92)
a,b,c,d,e=O.a,O.b,O.c,O.d,O.e
F=lambda k,*r:(k,*r)
O1=[F('かまど',268,736,299,794),F('井戸',266,884,301,918),F('箪笥',649,1013,679,1135),F('階段',622,602,679,795),F('階段',444,887,570,950),F('行灯',396,517,419,542),F('行灯',543,856,566,879),F('行灯',361,1017,381,1039),F('地袋',358,800,377,878),F('軸',357,727,366,766)]
O2=[F('階段',626,603,680,795),F('階段',444,887,574,950),F('行灯',543,669,565,692),F('行灯',361,706,381,728),F('行灯',653,1018,673,1041),F('軸',358,526,367,562),F('軸',358,1070,367,1108)]
lp=lambda o:[((x0+x1)/2,(y0+y1)/2,95) for k,x0,y0,x1,y1 in o if k=='行灯']
for n,L,H,ob in((1,O.L1,[(a,Y(16),e,Y(38)),(d,Y(11),e,Y(16))],O1),(2,O.L2,[(b,Y(16),e,Y(38))],O2)):
  o=W.draw(Image.open(f'art/omiya{n}f_board.jpg').convert('RGB'),L,0,0,4,H,ob,lp(ob),amb=.40);o.save(f'/tmp/o{n}.png');z=o.crop((1000,1300,2800,4900));z.resize((900,1800),Image.LANCZOS).save(f'/tmp/o{n}.jpg',quality=92)
x=Image.new('RGB',(1820,1800),'white');x.paste(Image.open('/tmp/o1.jpg'),(0,0));x.paste(Image.open('/tmp/o2.jpg'),(920,0));x.save('/tmp/o12.jpg',quality=92)

from PIL import ImageDraw,ImageFont;import glob
F=ImageFont.truetype([x for x in glob.glob('/usr/share/fonts/**/*',recursive=True) if 'CJK' in x and 'Bold' in x][0],40)
def pair(A,B,out):
  w=Image.new('RGB',(A.width*2+20,A.height),'white')
  for i,(z,n) in enumerate(((A,'いま'),(B,'立体'))):ImageDraw.Draw(z).text((14,8),n,font=F,fill='white',stroke_width=5,stroke_fill='black');w.paste(z,(i*(A.width+20),0))
  w.save(out,quality=91)
for n in(1,2):
  c=(1000,1480,2800,4900);pair(*[Image.open(f).convert('RGB').crop(c).resize((900,1710),Image.LANCZOS) for f in(f'art/omiya{n}f_board.jpg',f'/tmp/o{n}.png')],f'/tmp/po/近江屋{n}階_壁を立体に.jpg')
c=(340,0,1360,1720);pair(*[Image.open(f).convert('RGB').crop(c).resize((900,1518),Image.LANCZOS) for f in('art/ponto_moon2_src.jpg','/tmp/w2.png')],'/tmp/po/先斗町2枚目_壁を立体に.jpg')
