# 保留中の案の見本（2027-01-02 21:00）：入るまで屋根を被せる・暗くする。本間の盤の絵から /tmp/an/yane/ に作る
from PIL import Image,ImageDraw,ImageFilter,ImageChops,ImageEnhance
import numpy as np
R='/home/claude/cb/';im=Image.open(R+'b5h.jpg').convert('RGB');k=im.height/1500
B={'賭場':[(532,10,758,140)],'茶屋一':[(532,165,727,297),(532,297,758,425)],'茶屋二':[(624,555,728,735)],'茶屋三':[(532,760,727,890),(532,890,758,1068)],'茶屋四':[(532,1198,758,1352)],'置屋':[(250,168,441,342)],'旅籠':[(175,553,441,940)],'土蔵':[(205,1043,280,1172)],'道具屋':[(312,992,441,1172)]}
S=lambda b:tuple(int(v*k) for v in b)
PR=im.crop(S((534,431,755,543)));PL=im.crop(S((177,351,441,527)))
def roof(w,h,left):
    P=PL if left else PR
    if w<PR.width*.62: P=PR
    p=P.resize((w,P.height),Image.LANCZOS) if w>P.width*.6 else P.crop((P.width//2-w//2,0,P.width//2-w//2+w,P.height))
    o=Image.new('RGB',(w,h));y=0
    while y<h:o.paste(p,(0,y));y+=p.height
    return o
def sty(mode,open_={'茶屋一'}):
    o=im.copy()
    for n,rs in B.items():
        if n in open_:continue
        m=Image.new('L',im.size,0);d=ImageDraw.Draw(m)
        for r in rs:
            x0,y0,x1,y1=S(r);i=int(7*k) if mode=='dark' else int(6*k);d.rectangle((x0+i,y0+i,x1-i,y1-i),fill=255)
        if len(rs)==2 and mode!='dark':
            pass
        if mode=='dark':
            a=np.asarray(o).astype(float);g=a.mean(2,keepdims=True);g=np.minimum(g,46);dk=g*.34*np.array([.72,.86,1.25])+np.array([3,5,10]);q=np.asarray(m.filter(ImageFilter.GaussianBlur(3)))[...,None]/255.;o=Image.fromarray((a*(1-q)+dk*q).clip(0,255).astype('uint8'))
        else:
            sh=Image.new('L',im.size,0);ds=ImageDraw.Draw(sh)
            for r in rs:
                x0,y0,x1,y1=S(r);ds.rectangle((x0+int(10*k),y0+int(10*k),x1+int(3*k),y1+int(5*k)),fill=150)
            o=Image.composite(Image.new('RGB',im.size,(0,0,0)),o,sh.filter(ImageFilter.GaussianBlur(4*k)))
            for r in rs:
                x0,y0,x1,y1=S(r);i=int(6*k);x0+=i;y0+=i;x1-=i;y1-=i;t=roof(x1-x0,y1-y0,x0<450*k);t=ImageEnhance.Brightness(t).enhance(1.3);o.paste(t,(x0,y0));d=ImageDraw.Draw(o);d.rectangle((x0,y0,x1,y1),outline=(18,22,40),width=int(1.6*k));d.line((x0,y1,x1,y1),fill=(64,76,116),width=int(1.3*k));d.line((x0,y0,x0,y1),fill=(50,60,96),width=int(1*k))
    return o
im.save('/tmp/an/yane/now.jpg',quality=92);sty('roof').save('/tmp/an/yane/roof.jpg',quality=92);sty('dark').save('/tmp/an/yane/dark.jpg',quality=92)
