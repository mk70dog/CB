# 盤の絵に、高さのある立体の壁を描き足す（v650〜、ダルマさん 12-23「壁が立体的になっていない」）。
# draw(絵, 壁の表 L, 左上x, 左上y, 1単位の画素, 家の範囲, 避ける物, 明かり)。壁の面は、家のまん中から見下ろしたように、まん中の側に見える
import math,random,pathlib
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
WOOD=(92,66,56);WOODL=(118,84,70);INK=(18,13,14);PL=(196,188,176);PAPER=(226,212,184)
BAND=(6.6,8.0) # 壁の面の幅（いちばん細い所, 太い所。単位は盤の座標、1マス=36）。梁の半分3.3は下に隠れるので、見えるのは3.3〜4.7。広げるとマスがせまく見える（ダルマさん 12-23）
def band_w(d):return max(BAND[0],min(BAND[1],BAND[0]-.4+d*.025))
def draw(im,L,x0,y0,k,houses,objs=(),lamps=(),beam=6.6,amb=.62,seed=5,seam=0):
  SS=2;W,H=im.size;q=k*SS;rnd=random.Random(seed)
  ov=Image.new('RGB',(W*SS,H*SS));al=Image.new('L',(W*SS,H*SS));o=ImageDraw.Draw(ov);dkI=Image.new('L',(W*SS,H*SS));dk=ImageDraw.Draw(dkI);m=ImageDraw.Draw(al)
  X=lambda x:(x-x0)*q;YY=lambda y:(y-y0)*q
  def poly(p,c,ink=1.0):
    p=[(X(a),YY(b)) for a,b in p];o.polygon(p,fill=c);m.polygon(p,fill=255)
    if ink:o.line(p+[p[0]],fill=INK,width=max(1,round(ink*q)),joint='curve');m.line(p+[p[0]],fill=255,width=max(1,round(ink*q)),joint='curve')
  def ln(a,b,c,w):o.line([(X(a[0]),YY(a[1])),(X(b[0]),YY(b[1]))],fill=c,width=max(1,round(w*q)))
  ws=[]
  for kd,a,b,c,d,op in L:
    if kd!='w':continue
    v=abs(a-c)<.1;p=a if v else b;s0,e0=(min(b,d),max(b,d)) if v else (min(a,c),max(a,c));I=(0,2,1,3) if v else (1,3,0,2)
    h=sorted((r for r in houses if r[I[0]]-1<=p<=r[I[1]]+1 and min(e0,r[I[3]])-max(s0,r[I[2]])>5),key=lambda r:(r[2]-r[0])*(r[3]-r[1])) # 壁を家の範囲に切る。小さい家にすっかり入る壁は、外の家では描かない
    for r in h:
      S,E=max(s0,r[I[2]]),min(e0,r[I[3]]);cc=(r[I[0]]+r[I[1]])/2;o2=[(t,max(u,S),min(z,E)) for t,u,z in sorted(op,key=lambda z:z[1]) if min(z,E)-max(u,S)>1]
      ws.append(dict(v=v,p=p,s=S,e=E,dir=1 if cc>=p else -1,w=band_w(abs(cc-p)),op=o2,ct=(r[I[2]]+r[I[3]])/2))
      if s0>=r[I[2]]-1 and e0<=r[I[3]]+1:break
  # 家の四角の境目の壁は、両側の四角から描かれて、面が両側に付いてしまう。seam（1＝下・右向き、-1＝上・左向き）で片側だけにする（八木邸・ダルマさん 2026-12-25）
  opp=lambda:[(w,u) for w in ws for u in ws if w['v']==u['v'] and abs(w['p']-u['p'])<1 and w['dir']>0>u['dir'] and min(w['e'],u['e'])-max(w['s'],u['s'])>5]
  if not seam and opp():print('wall3d：面が両側に付く壁',[('縦' if w['v'] else '横',round(w['p'],1),round(max(w['s'],u['s'])),round(min(w['e'],u['e']))) for w,u in opp()])
  while seam and opp(): # 重なった所だけ消す（はみ出した所は残す）
    w,u=opp()[0];z,g=(u,w) if seam>0 else (w,u);ws=[t for t in ws if t is not z]
    for S,E in((z['s'],g['s']),(g['e'],z['e'])):
      if E-S>5:ws.append(dict(z,s=S,e=E,op=[(t,max(a,S),min(b,E)) for t,a,b in z['op'] if min(b,E)-max(a,S)>1]))
  P=lambda w,t,off:(w['p']+off,t) if w['v'] else (t,w['p']+off)
  nodes=set();beams=[]
  for w in ws:
    perp=[u for u in ws if u['v']!=w['v'] and w['s']-1<=u['p']<=w['e']+1 and u['s']-1<=w['p']<=u['e']+1]
    w['n']=sorted({w['s'],w['e']}|{u['p'] for u in perp});w['perp']=perp
    for t in w['n']:nodes.add(P(w,t,0))
  shp=[]
  for w in ws:
    D=w['dir'];B=w['w']
    for t0,t1 in zip(w['n'],w['n'][1:]):
      i0=max([u['w'] for u in w['perp'] if abs(u['p']-t0)<1 and u['dir']>0 and (u['s']+1<w['p']+D*3<u['e']-1)] or [0]);i1=max([u['w'] for u in w['perp'] if abs(u['p']-t1)<1 and u['dir']<0 and (u['s']+1<w['p']+D*3<u['e']-1)] or [0])
      n0=beam/2 if not i0 else 0;n1=beam/2 if not i1 else 0
      f=lambda t,z:P(w,min(max(t+(w['ct']-t)*.035*z,t0+n0+i0*z),t1-n1-i1*z),D*B*z) # 柱は、家のまん中へ少し傾く
      cut=[t0,t1]+[z for _,a,b in w['op'] for z in(a,b) if t0<z<t1];cut=sorted(set(cut))
      for a,b in zip(cut,cut[1:]):
        mid=(a+b)/2;ty=next((x for x,u,v in w['op'] if u<mid<v),'w')
        if ty=='o':continue
        g=lambda t,z:f(t,z)
        quad=[g(a,0),g(b,0),g(b,1),g(a,1)];sx=1.0 if (D<0) else .86 # 月は左上：右と下の壁の面が明るい
        c={'w':PL,'s':PAPER,'d':WOODL,'g':PAPER}[ty];c=tuple(int(z*sx) for z in c)
        poly(quad,c);shp.append((w,a,b))
        n=b-a
        if ty=='w':
          r=max(0,round(n/40)-0)
          for i in range(1,r+1):
            t=a+n*i/(r+1);poly([g(t-2,0),g(t+2,0),g(t+2,1),g(t-2,1)],WOOD,.7)
        elif ty=='s':
          for i in range(1,max(2,round(n/6))):t=a+n*i/max(2,round(n/6));ln(g(t,0),g(t,1),(150,118,92),.55)
          for z in(.36,.68):ln(g(a,z),g(b,z),(150,118,92),.55)
          for i in range(1,max(2,round(n/36))):t=a+n*i/max(2,round(n/36));poly([g(t-1.1,0),g(t+1.1,0),g(t+1.1,1),g(t-1.1,1)],WOODL,.5)
        elif ty=='d':
          for i in range(1,max(2,round(n/4.5))):t=a+n*i/max(2,round(n/4.5));ln(g(t,0),g(t,1),(52,33,28),.6)
          ln(g(a,.5),g(b,.5),(60,38,31),1.0);t=mid;poly([g(t-1.2,0),g(t+1.2,0),g(t+1.2,1),g(t-1.2,1)],WOOD,.5)
        else:
          for i in range(1,max(2,round(n/4))):t=a+n*i/max(2,round(n/4));ln(g(t,0),g(t,1),WOOD,1.5)
          ln(g(a,.5),g(b,.5),WOOD,1.0)
        if ty in'ws': # 足もとほど暗く
          for i in range(6):
            zz=.4+i*.1;qd=[g(a,zz),g(b,zz),g(b,1),g(a,1)];dk.polygon([(X(u),YY(v)) for u,v in qd],fill=20+i*13)
        ln(g(a,1),g(b,1),WOOD,1.3);ln(g(a,1.0),g(b,1.0),INK,.5)
  def bx(p,r,q0,c,ink=.9):poly([(p[0]-r,p[1]-r),(p[0]+r,p[1]-r),(p[0]+r,p[1]+r),(p[0]-r,p[1]+r)],c,ink)
  for w in ws: # 梁（壁のてっぺん）
    z=[P(w,w['s'],-beam/2),P(w,w['e'],beam/2)];dk.rectangle([min(X(z[0][0]),X(z[1][0])),min(YY(z[0][1]),YY(z[1][1])),max(X(z[0][0]),X(z[1][0])),max(YY(z[0][1]),YY(z[1][1]))],fill=0)
  for w in ws:
    cut=[w['s'],w['e']]+[z for _,a,b in w['op'] for z in(a,b)];cut=sorted(set(cut))
    for a,b in zip(cut,cut[1:]):
      ty=next((x for x,u,v in w['op'] if u<(a+b)/2<v),'w')
      if ty=='o':continue
      r=beam/2 if ty=='w' else beam*.33
      poly([P(w,a,-r),P(w,b,-r),P(w,b,r),P(w,a,r)],WOOD if ty=='w' else WOODL)
      if ty=='w':
        ln(P(w,a,-r*.66),P(w,b,-r*.66),WOODL,.5)
      beams.append((w,a,b,r))
    for ty,a,b in w['op']:
      if ty!='o':
        for t in(a,b):bx(P(w,t,0),beam*.5+.4,0,WOODL);beams.append((dict(w,v=False,p=P(w,t,0)[1]),P(w,t,0)[0]-beam*.5,P(w,t,0)[0]+beam*.5,beam*.5))
  for p in nodes:bx(p,beam*.5+1.6,0,WOODL)
  # 家具の上には描かない
  for kd,a,b,c,d in objs:
    r=[X(a),YY(b),X(c),YY(d)]
    if kd in('樽','桶','天水桶'):m.ellipse(r,fill=0)
    else:m.rectangle(r,fill=0)
  for w in ws: # 梁は家具より上
    m.rectangle([min(X(P(w,w['s'],-beam/2-.5)[0]),X(P(w,w['e'],beam/2+.5)[0])),min(YY(P(w,w['s'],-beam/2-.5)[1]),YY(P(w,w['e'],beam/2+.5)[1])),max(X(P(w,w['s'],-beam/2-.5)[0]),X(P(w,w['e'],beam/2+.5)[0])),max(YY(P(w,w['s'],-beam/2-.5)[1]),YY(P(w,w['e'],beam/2+.5)[1]))],fill=255) if not w['op'] else None
  A=np.asarray(ov.resize((W,H),Image.BOX)).astype(np.float32);a=np.asarray(al.resize((W,H),Image.BOX)).astype(np.float32)[...,None]/255
  # 明るさ：まわりは青い夜、行灯の近くは橙。壁ごしには届かない（同じ部屋だけ）
  Q=4;gx=(np.arange(0,W,Q)/k+x0)[None,:];gy=(np.arange(0,H,Q)/k+y0)[:,None];lit=np.zeros((gy.shape[0],gx.shape[1]),np.float32)
  def room(lx,ly):
    r=[-1e9,-1e9,1e9,1e9]
    for w in ws:
      if w['v'] and w['s']<=ly<=w['e']:
        if w['p']<lx:r[0]=max(r[0],w['p'])
        else:r[2]=min(r[2],w['p'])
      if not w['v'] and w['s']<=lx<=w['e']:
        if w['p']<ly:r[1]=max(r[1],w['p'])
        else:r[3]=min(r[3],w['p'])
    return r
  for lx,ly,R in lamps:
    r=room(lx,ly);g=np.exp(-((gx-lx)**2+(gy-ly)**2)/(R*R));g=g*((gx>r[0]-3)&(gx<r[2]+3)&(gy>r[1]-3)&(gy<r[3]+3));lit=np.maximum(lit,g)
  lit=np.asarray(Image.fromarray((lit*255).astype(np.uint8)).resize((W,H),Image.BILINEAR)).astype(np.float32)[...,None]/255
  base=np.array([amb*.96,amb*.97,amb*1.06],np.float32);warm=np.array([1.12,.95,.70],np.float32);# 木目：元の絵の木の台から写した濃淡（art/wood_tex.png）を、梁と柱の頭にかける
  T=Image.open(pathlib.Path(__file__).parent.parent/'art/wood_tex.png');tx=Image.new('L',(W,H),128);bm=Image.new('L',(W,H),0);bd=ImageDraw.Draw(bm)
  def grain(q0,vert):
    x1,y1,x2,y2=[round(v) for v in q0];w_,h_=max(1,x2-x1),max(1,y2-y1);n,t=(h_,w_) if vert else (w_,h_);sc=k/3.235
    if x2<=0 or y2<=0 or x1>=W or y1>=H:return
    z=T.resize((max(8,round(T.width*sc)),max(4,round(t*1.0))),Image.LANCZOS);l=Image.new('L',(n,t));x=-rnd.randrange(z.width);f=0
    while x<n:l.paste(z if not f%2 else z.transpose(Image.FLIP_LEFT_RIGHT),(x,0));x+=z.width;f+=1
    tx.paste(l.rotate(90,expand=True) if vert else l,(x1,y1));bd.rectangle([x1,y1,x2,y2],fill=255)
  for w,a_,b_,r_ in beams:
    p1,p2=P(w,a_,-r_),P(w,b_,r_);grain(((p1[0]-x0)*k,(p1[1]-y0)*k,(p2[0]-x0)*k,(p2[1]-y0)*k),w['v'])
  for p in nodes:r=beam*.5+1;grain(((p[0]-r-x0)*k,(p[1]-r-y0)*k,(p[0]+r-x0)*k,(p[1]+r-y0)*k),False)
  bmA=np.asarray(bm).astype(np.float32)[...,None]/255;lit=lit*(1-.55*bmA) # 梁は壁より上にあるので、灯の色を弱く
  A=A*(base*(1-lit)+warm*lit);A*=1+(np.asarray(tx).astype(np.float32)[...,None]/128-1)*1.0*bmA;A*=1-.45*np.asarray(dkI.resize((W,H),Image.BOX)).astype(np.float32)[...,None]/100*(1-.6*lit)
  # 足もとの影
  s=Image.new('L',(W,H));z=ImageDraw.Draw(s)
  for w in ws:
    a0,b0=P(w,w['s'],0),P(w,w['e'],w['dir']*(w['w']+(7 if w['dir']>0 else 3)));z.rectangle([(min(a0[0],b0[0])-x0)*k,(min(a0[1],b0[1])-y0)*k,(max(a0[0],b0[0])-x0)*k,(max(a0[1],b0[1])-y0)*k],fill=120)
  s=np.asarray(s.filter(ImageFilter.GaussianBlur(2.2*k))).astype(np.float32)[...,None]/255
  ob=Image.new('L',(W,H));z=ImageDraw.Draw(ob) # 家具・行灯には影を落とさない
  for kd,x1,y1,x2,y2 in objs:(z.ellipse if kd in('樽','桶','天水桶') else z.rectangle)([(x1-x0)*k,(y1-y0)*k,(x2-x0)*k,(y2-y0)*k],fill=255)
  s=s*(1-np.asarray(ob.filter(ImageFilter.GaussianBlur(k*.6))).astype(np.float32)[...,None]/255)
  I=np.asarray(im.convert('RGB')).astype(np.float32)*(1-s*.75)
  return Image.fromarray(np.clip(I*(1-a)+A*a,0,255).astype(np.uint8))
