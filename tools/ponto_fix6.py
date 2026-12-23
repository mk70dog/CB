# 先斗町6枚目（右の下）の月夜：端の白を直し、壁を細い立体に
import sys;sys.path.insert(0,'tools')
from PIL import Image
import wall3d as W,ponto_plan as P
Y=P.Y;k=2048/633
im=Image.open('art/ponto_moon6_src.jpg').convert('RGB').crop((0,0,2045,2045)).resize((2048,2048),Image.LANCZOS)
H=[(P.b,Y(29),P.e,Y(41)),(P.b,Y(46),P.e,Y(52)),(P.k1,Y(38),P.a,Y(50)),(157.5,Y(38),P.a,Y(45))]
lamps=[((x0+x1)/2,(y0+y1)/2,95) for n,x0,y0,x1,y1 in P.OBJ() if n=='行灯']
W.draw(im,P.L,298,1179,k,H,P.OBJ(),lamps,amb=.42).save('art/ponto_moon6.jpg',quality=95)
