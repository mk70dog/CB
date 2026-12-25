# 「開ける」の札（cards/k37.jpg）の仮の絵（card_close_tmp.py をもとに、障子を右へ寄せて開いた所を描く）。Gemini の絵が届いたら tools/build_cards_ac.py の action() で作り直す
from PIL import Image,ImageDraw,ImageFont,ImageFilter
import numpy as np
K=2.6;W,H=624,905
a=Image.open('cards/k35.jpg').convert('RGB').resize((W,H),Image.LANCZOS);m=Image.open('cards/k19.jpg').convert('RGB').resize((W,H),Image.LANCZOS)
d=ImageDraw.Draw(a);d.rectangle((75,250,590,655),fill='white');d.rectangle((440,70,592,420),fill='white');d.rectangle((40,560,405,790),fill='white')
# 障子（引き手は手の高さ）
g=Image.new('RGBA',(W,H));q=ImageDraw.Draw(g);x0,y0,x1,y1=352,372,500,752;ink=(38,34,30,255)
q.rectangle((300,y0-20,560,y0-6),fill=(120,116,110,255),outline=ink,width=3);q.rectangle((300,y1+2,560,y1+13),fill=(150,146,140,255),outline=ink,width=3)
q.rectangle((x0-46,y0-6,x0+60,y1+2),fill=(40,36,34,255),outline=ink,width=4);q.polygon([(x0-42,y1),(x0+56,y1),(x0+20,y1-70),(x0-42,y1-90)],fill=(92,80,58,255));x0+=60;x1+=52
q.rectangle((x0,y0-6,x1,y1+2),fill=(252,251,246,255),outline=ink,width=4);q.rectangle((x0+4,y0-2,x0+15,y1-2),fill=(105,100,94,255),outline=ink,width=2);q.rectangle((x1-15,y0-2,x1-4,y1-2),fill=(105,100,94,255),outline=ink,width=2)
for i in range(1,4):q.line((x0+15+i*30,y0,x0+15+i*30,y1-92),fill=(70,65,60,255),width=3)
for i in range(1,7):q.line((x0+15,y0+i*46,x1-15,y0+i*46),fill=(70,65,60,255),width=3)
q.rectangle((x0+15,y1-90,x1-15,y1-4),fill=(176,170,160,255),outline=ink,width=3)
for i in range(4):q.line((x0+18,y1-76+i*19,x1-18,y1-80+i*19),fill=(120,114,106,255),width=2)
a.paste(g,(0,0),g)
# 人（刀を取るの絵から人だけ）
c=m.crop((112,385,390,768));n=np.asarray(c).astype(int);al=np.clip((250-n.min(2))*9,0,255).astype('uint8');al[:, :]=al
A=Image.fromarray(al);z=ImageDraw.Draw(A);z.rectangle((198,252,278,325),fill=0);z.rectangle((205,318,278,340),fill=0);z.rectangle((210,320,278,383),fill=0) # 刀掛け
body=ImageDraw.Draw(a)
# 体の中の白い所も透けないように、輪郭の内側を白で埋める
from PIL import ImageOps
f=A.point(lambda v:255 if v>60 else 0).filter(ImageFilter.MaxFilter(5));b=Image.new('L',(f.width+2,f.height+2),0);b.paste(f,(1,1));ImageDraw.floodfill(b,(0,0),128);inn=b.point(lambda v:0 if v==128 else 255).crop((1,1,f.width+1,f.height+1)).filter(ImageFilter.MinFilter(5))
P=(96,372);a.paste(Image.new('RGB',c.size,'white'),P,inn);a.paste(c,P,Image.fromarray(np.maximum(np.asarray(A),np.asarray(inn))))
q=ImageDraw.Draw(a);q.line((256,800,356,800),fill=(60,55,50),width=6);q.polygon([(356,787),(382,800),(356,813)],fill=(60,55,50))
o=Image.open('cards/k35.jpg').convert('RGB').resize((W,H),Image.LANCZOS)
mk=Image.new('L',(W,H),0);ImageDraw.Draw(mk).rounded_rectangle((414,662,579,858),78,fill=255);a.paste(m,(0,0),mk)
F=ImageFont.truetype('fonts/ReggaeOne-Regular.ttf',112);q=ImageDraw.Draw(a)
for i,t in enumerate('開ける'):q.text((516,150+i*104),t,font=F,fill=(26,20,14),anchor='mm',stroke_width=9,stroke_fill=(250,249,244));
for i,t in enumerate('開ける'):q.text((516,150+i*104),t,font=F,fill=(26,20,14),anchor='mm')
a.save('/tmp/omiya/k37big.png');a.resize((240,348),Image.LANCZOS).save('/tmp/omiya/k37.jpg',quality=92)
