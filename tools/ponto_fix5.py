# 先斗町5枚目（左の下）の月夜：端の白を直し、荷揚げの石段の前の柵を消し（1枚目の石段の前から写す）、壁を細い立体に
import sys;sys.path.insert(0,'tools')
from PIL import Image,ImageDraw,ImageFilter
import numpy as np,wall3d as W,ponto_plan as P
Y=P.Y;k=2048/633
im=Image.open('art/ponto_moon5_src.jpg').convert('RGB').crop((0,0,2044,2045)).resize((2048,2048),Image.LANCZOS)
s=Image.open('art/ponto_moon1.jpg').convert('RGB').crop((338,1672,412,1852)).resize((74,206),Image.LANCZOS);at=(338,160)
m1=np.asarray(s.crop((62,0,74,206))).mean((0,1));m2=np.asarray(im.crop((400,160,412,366))).mean((0,1));s=Image.fromarray(np.clip(np.asarray(s)*(m2/m1),0,255).astype('uint8'))
m=Image.new('L',s.size,0);ImageDraw.Draw(m).rectangle((5,4,68,201),fill=255);im.paste(s,at,m.filter(ImageFilter.GaussianBlur(3)))
H=[(P.k1,Y(38),P.a,Y(50)),(31.5,Y(40),121.5,Y(45)),(157.5,Y(38),P.a,Y(45))]
lamps=[((x0+x1)/2,y,75) for x0,y0,x1,y1 in P.BON for y in(y0-6,y1+6)]
W.draw(im,P.L,-216,1179,k,H,P.OBJ(),lamps,amb=.42).save('art/ponto_moon5.jpg',quality=95)
