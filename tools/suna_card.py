# 砂かけ目潰しの札（cards/s_metsu.jpg）の題字を書き直す（v833）。もとの札の題字の所を消して、縦に6字
from PIL import Image,ImageDraw,ImageFont
import subprocess,io,sys
b=subprocess.check_output(['git','show','70aaaa3:cards/s_metsu.jpg']);im=Image.open(io.BytesIO(b)).convert('RGB');d=ImageDraw.Draw(im)
bg=im.getpixel((160,20));d.rectangle((170,22,227,236),fill=bg);f=ImageFont.truetype('fonts/ReggaeOne-Regular.ttf',36)
for k,c in enumerate('砂かけ目潰し'):d.text((201,42+k*36.5),c,font=f,fill=(20,16,11),anchor='mm')
im.save('cards/s_metsu.jpg',quality=92)
