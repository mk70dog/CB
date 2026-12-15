# カードの裏面（cards/back.jpg）を作る。見本3つは /tmp/rc/backs.jpg、使っているのは 2（墨の地）
import sys,os,math,random
sys.argv=['/home/claude/cb/tools/build_cards_ac.py','/tmp/rc/bk_tmp']
src=open('/home/claude/cb/tools/build_cards_ac.py').read().split('# 札：')[0]
os.chdir('/home/claude/cb'); __file__='/home/claude/cb/tools/build_cards_ac.py'
exec(src)
def stamp(im,cx,cy,sz,rot=-6):
  st=Image.new('RGBA',(sz,sz),(0,0,0,0));s2=ImageDraw.Draw(st);s2.rounded_rectangle((0,0,sz-1,sz-1),sz//10,fill=RED+(235,))
  s2.text((sz/2,sz*.1),'斬',font=f(int(sz*.74)),fill=CRM,anchor='ma');st=st.rotate(rot,expand=True,resample=Image.BICUBIC);im.paste(st,(int(cx-st.width/2),int(cy-st.height/2)),st)
def enso(im,cx,cy,r,w):
  random.seed(5);S=3;L=Image.new('L',(im.width*S,im.height*S),0);d=ImageDraw.Draw(L)
  for b in range(46):
    off=(b/45-.5)*2*w*S;dry=random.random();a0=-1.75+random.uniform(0,.08);a1=a0+2*math.pi*random.uniform(.86,.92)
    pts=[];n=900
    for k in range(n):
      t=k/n;a=a0+(a1-a0)*t;wid=1-.8*t  # 終わりほど細くかすれる
      if abs(off)>w*S*wid: continue
      if t>.55 and random.random()<(t-.55)*1.6*(.4+dry): continue
      rr=r*S*(1+.04*math.sin(a*2.3))+off;pts.append((cx*S+rr*math.cos(a),cy*S+rr*math.sin(a),int(225*(.75+.25*random.random()))))
    for x,y,v in pts: d.ellipse((x-2.2,y-2.2,x+2.2,y+2.2),fill=v)
  L=L.filter(ImageFilter.GaussianBlur(1.5)).resize(im.size,Image.LANCZOS);ink=Image.new('RGB',im.size,INK);im.paste(ink,(0,0),L)
# A 白い和紙＋円相＋判
a=paper(21).copy();enso(a,200,280,120,20);stamp(a,200,282,110);frame(a)
# B 墨の地＋細い金茶の格子＋判
b=Image.new('RGB',(W2,H2),(30,26,22));p=paper(22).convert('L').point(lambda v:int((v-200)*.6) if v>200 else 0)
b=ImageChops.add(b,Image.merge('RGB',[p,p,p]));d=ImageDraw.Draw(b)
for y in range(40,H2-30,26):
  for x in range(40,W2-30,26):
    off=13 if (y//26)%2 else 0
    d.arc((x+off-9,y-9,x+off+9,y+9),200,340,fill=(120,96,60),width=2)
d.rounded_rectangle((3,3,W2-4,H2-4),10,outline=BRN,width=4);d.rounded_rectangle((14,14,W2-15,H2-15),4,outline=RED,width=2)
stamp(b,200,290,120)
# C 白い和紙＋交差する刀の墨絵（結果カード「刀」の絵）＋判
c=paper(23).copy();r6=rcell(6);r6=r6.crop((0,int(r6.height*.06),r6.width,r6.height));art,mk=soft(r6,340,380);base=c.crop((30,40,370,420));c.paste(Image.composite(ImageChops.multiply(base,art),base,mk),(30,40))
stamp(c,200,470,96,4);frame(c)
out=Image.new('RGB',(3*W2+80,H2+90),(42,36,28));D=ImageDraw.Draw(out)
for k,(im,t) in enumerate([(a,'1 円相'),(b,'2 墨の地'),(c,'3 交わる刀')]):
  out.paste(im,(20+k*(W2+20),20));D.text((20+k*(W2+20)+W2/2,H2+30),t,font=f(40),fill=CRM,anchor='ma')
out.save('/tmp/rc/backs.jpg',quality=86)
for k,im in enumerate([a,b,c]): im.save(f'/tmp/rc/back_{k+1}.jpg',quality=90)
b.resize((200,290),Image.LANCZOS).save('/home/claude/cb/cards/back.jpg',quality=90)
