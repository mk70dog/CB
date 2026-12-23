# 先斗町4枚目（右のまん中）の月夜：端の白を直し、壁を細い立体に
import sys;sys.path.insert(0,'tools')
from PIL import Image
import wall3d as W,ponto_plan as P
Y=P.Y;k=2048/633
im=Image.open('art/ponto_moon4_src.jpg').convert('RGB').crop((0,0,2045,2045)).resize((2048,2048),Image.LANCZOS)
H=[(P.b,Y(21),P.d,Y(28)),(P.b,Y(29),P.e,Y(41)),(P.k1,Y(21),P.a,Y(36)),(P.k1,Y(38),P.a,Y(50)),(157.5,Y(38),P.a,Y(45))]
ob=[o for o in P.OBJ() if o[0]!='台所と雪隠'];lamps=[((x0+x1)/2,(y0+y1)/2,95) for n,x0,y0,x1,y1 in ob if n=='行灯']
W.draw(im,P.L,298,589.5,k,H,ob,lamps,amb=.42).save('art/ponto_moon4.jpg',quality=95)
