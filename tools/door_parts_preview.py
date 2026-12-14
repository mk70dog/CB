from PIL import Image, ImageDraw, ImageFont
F=ImageFont.truetype('/tmp/smp60/font/ReggaeOne.ttf',30)
base=Image.open('/home/claude/cb/b2.jpg').convert('RGB')
def place(im,name,x,y0,L,flip=False):
    p=Image.open(f'doorp/{name}.png'); w=max(1,round(p.width*L/p.height*1.9)); p=p.resize((w,round(L)),Image.LANCZOS)
    if flip: p=p.transpose(Image.FLIP_TOP_BOTTOM)
    im.paste(p,(round(x-w/2),round(y0)),p)
X=464*1.5; Y0=730*1.5; L=78*1.5
out=[]
for kind,label in (('fusuma','襖'),('shoji','障子')):
    for st,lab in (('c','閉め'),('o','開け')):
        im=base.copy(); place(im,f'{kind}_{st}',X,Y0,L); place(im,f'{kind}_{st}',X,Y0+L,L,flip=(st=='o'))
        c=im.crop((int(X-90),int(Y0-30),int(X+90),int(Y0+2*L+30)))
        big=c.resize((c.width*2,c.height*2),Image.LANCZOS)
        cv=Image.new('RGB',(big.width+c.width+30,big.height+50),(40,32,24)); d=ImageDraw.Draw(cv)
        d.text((8,8),label+'　'+lab,font=F,fill=(255,240,210)); cv.paste(big,(0,50)); cv.paste(c,(big.width+20,50)); d.text((big.width+20,big.height//2+c.height//2+60),'実寸',font=F,fill=(255,240,210))
        out.append(cv)
W=out[0].width*2+20; H=out[0].height*2+20
o=Image.new('RGB',(W,H),(40,32,24))
for k,c in enumerate(out): o.paste(c,((k%2)*(c.width+20),(k//2)*(c.height+20)))
o.save('/tmp/smp60/襖障子_Gemini見本.jpg',quality=90); print(o.size)
