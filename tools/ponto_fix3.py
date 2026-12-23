# 先斗町3枚目（左のまん中）の月夜の直し：下絵にない軒の行灯を消す・大八車を小さくして路地の北へ寄せる・壁を細い立体に
import sys;sys.path.insert(0,'tools')
from PIL import Image,ImageDraw,ImageFilter
import wall3d as W,ponto_plan as P
Y=P.Y;k=2048/633
im=Image.open('art/ponto_moon3_src.jpg').convert('RGB').crop((0,0,2044,2045)).resize((2048,2048),Image.LANCZOS)
def patch(box,dx,dy,f=8):
  s=im.crop((box[0]+dx,box[1]+dy,box[2]+dx,box[3]+dy));m=Image.new('L',s.size,0);ImageDraw.Draw(m).rectangle((f,f,s.width-f,s.height-f),fill=255);im.paste(s,box[:2],m.filter(ImageFilter.GaussianBlur(f/2)))
org=im.copy();patch((1726,1560,2048,1880),0,-464,10);im.paste(org.crop((1712,1772,1746,1892)),(1712,1772))
X,V=880,1750;c=im.crop((X,V,X+400,V+200));m=Image.new('L',c.size,0);g=ImageDraw.Draw(m)
for q in((97,37,204,57),(140,34,164,62),(97,168,204,186),(140,160,164,190),(52,60,247,72),(58,66,242,160),(52,152,247,164),(336,74,347,150)):g.rectangle(q,fill=255)
g.polygon([(240,62),(363,71),(363,81),(240,73)],fill=255);g.polygon([(240,152),(367,145),(367,156),(240,162)],fill=255)
s1=im.crop((X+45+362,V+28,X+390+362,V+207));mm=Image.new('L',s1.size,255);ImageDraw.Draw(mm).rectangle((0,0,s1.width-1,s1.height-1),outline=0,width=2);im.paste(s1,(X+45,V+28),mm.filter(ImageFilter.GaussianBlur(2)))
z=.74;sz=(round(400*z),round(200*z));c=c.resize(sz,Image.LANCZOS);m=m.resize(sz,Image.LANCZOS);at=(X+22,V+4)
sh=Image.new('L',im.size,0);sh.paste(m,(at[0]+9,at[1]+9));sh=sh.filter(ImageFilter.GaussianBlur(4)).point(lambda v:int(v*.5));im.paste((14,16,34),(0,0),sh);im.paste(c,at,m)
H=[(P.k1,Y(21),P.a,Y(36)),(P.k1,Y(38),P.a,Y(50)),(31.5,Y(40),121.5,Y(45)),(157.5,Y(38),P.a,Y(45))]
lamps=[((x0+x1)/2,(y0+y1)/2,95) for n,x0,y0,x1,y1 in P.OBJ() if n=='行灯']
o=W.draw(im,P.L,-216,589.5,k,H,P.OBJ(),lamps,amb=.5);o.save('art/ponto_moon3.jpg',quality=95)
