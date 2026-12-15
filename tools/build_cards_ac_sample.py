import sys;sys.argv=['x']
__file__='/home/claude/cb/tools/build_cards.py'
exec(open('/home/claude/cb/tools/build_cards.py').read().split("def plist(fn):")[0])
W2,H2=400,580
def washi2(w,h,seed):
  global W,H
  sw,sh=W,H; W,H=w,h; im=washi(seed,n=int(2800*w*h/(630*880)),st=1.5); W,H=sw,sh; return im
def lift(im): return im.point(lambda v:min(255,int(v*255/228)))
GA=Image.open(G+'action_cards_art2.jpg').convert('RGB'); GR=Image.open(G+'result_cards_art.jpg').convert('RGB')
def acell(i):
  w,h=GA.size;c,r=i%5,i//5;x0=w*(.025+c*.194);y0=h*(.031+r*.3205);return lift(GA.crop((int(x0),int(y0),int(x0+w*.175),int(y0+h*.296))))
def rcell(i):
  w,h=GR.size;c,r=i%4,i//4;x0=w*(.026+c*.248);y0=h*(.078+r*.441+(.012 if r else 0));return lift(GR.crop((int(x0),int(y0),int(x0+w*.205),int(y0+h*.28))))
OLD=[Image.open(G+f'action_art_{k}.jpg').convert('RGB') for k in 'AB']
def ocell(i):
  im=OLD[i//12];r,c=(i%12)//4,i%4;x0=10+c*533+14;y0=[10,650,1290][r]+14;return lift(im.crop((x0,y0,x0+484,y0+592)))
def soft(art,w,h):
  art=art.resize((w,h),Image.LANCZOS);mk=Image.new('L',(w,h),0);ImageDraw.Draw(mk).rectangle((14,14,w-14,h-14),fill=255);return art,mk.filter(ImageFilter.GaussianBlur(10))
def frame(im):
  d=ImageDraw.Draw(im);d.rounded_rectangle((3,3,W2-4,H2-4),10,outline=BRN,width=4);d.rounded_rectangle((14,14,W2-15,H2-15),4,outline=RED,width=2);return d
def action(art,n,sub,t,sp):
  im=washi2(W2,H2,11).copy();a,mk=soft(art,330,440);base=im.crop((10,60,340,500));im.paste(Image.composite(ImageChops.multiply(base,a),base,mk),(10,60))
  d=frame(im)
  d.rounded_rectangle((30,30,134,154),8,fill=RED);d.text((82,40),'時',font=f(30),fill=CRM,anchor='ma');d.text((82,70),str(t),font=f(62),fill=CRM,anchor='ma')
  fs=92 if len(n)<=2 else 78 if len(n)<=4 else 64;y=40
  for ch in n:d.text((330,y),ch,font=f(fs),fill=INK,anchor='ma',stroke_width=8,stroke_fill=BG);y+=fs*1.0
  if sub:
    y=60
    for ch in sub:d.text((250,y),ch,font=f(46),fill=RED,anchor='ma',stroke_width=7,stroke_fill=BG);y+=48
  d.rounded_rectangle((266,426,370,550),52,fill=BG,outline=RED,width=7);d.text((318,436),'速',font=f(30),fill=RED,anchor='ma');d.text((318,466),str(sp),font=f(60),fill=RED,anchor='ma')
  return im
def result(art,part,res,txt,eff):
  im=washi2(W2,H2,13).copy();a,mk=soft(art,360,400);base=im.crop((20,24,380,424));im.paste(Image.composite(ImageChops.multiply(base,a),base,mk),(20,24))
  d=frame(im);d.line((30,428,370,428),fill=RED,width=1)
  d.text((34,432),part,font=f(64 if len(part)<3 else 50),fill=INK)
  sw=92;st=Image.new('RGBA',(sw,sw),(0,0,0,0));s2=ImageDraw.Draw(st);s2.rounded_rectangle((0,0,sw-1,sw-1),8,fill=RED+(240,))
  for j,ch in enumerate(res):s2.text((sw/2,6+j*42),ch,font=f(38),fill=CRM,anchor='ma')
  st=st.rotate(-8,expand=True,resample=Image.BICUBIC);im.paste(st,(276,436),st)
  d.text((36,508),txt,font=fy(22),fill=INK);d.text((36,538),eff,font=fy(19),fill=RED)
  return im
outA=[action(acell(0),'前へ','すり足',1,4),action(acell(3),'右を向く','',1,3),action(ocell(3),'斬る','面',2,3)]
outR=[result(rcell(2),'胴','重傷','袈裟懸けに深く斬られる','傷＋2　遅れ4'),result(rcell(6),'刀','軽傷','押し切られて指を斬る','傷＋1　遅れ2　攻め−1')]
o=Image.new('RGB',(5*W2+60,H2+20),(42,36,28))
for i,c in enumerate(outA+outR):o.paste(c,(10+i*(W2+10),10))
o.save('/tmp/rc/pc/acards.jpg',quality=88)
