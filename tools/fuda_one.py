# 一の札（v649・見本ウ：黒い縁に細い金の線・赤地に黒の菱）。fuda_cards.py のあとに流す：python3 tools/fuda_one.py
import numpy as np,random
from PIL import Image,ImageDraw,ImageFilter,ImageFont
from pathlib import Path
RT=str(Path(__file__).resolve().parent.parent)+'/';im=Image.open(RT+'art/fuda_src.jpg').convert('RGB').crop((2142,397,2528,1054));K=3;W,H=386*K,657*K
a=np.asarray(im.resize((W,H),Image.LANCZOS).filter(ImageFilter.GaussianBlur(2.5))).astype(float)
B=25*K;ins=np.zeros((H,W),bool);ins[B:H-B-3,B:W-B]=1
sm=lambda m:np.asarray(Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.6))).astype(float)/255
dm=ins&(a.max(2)<95);dm[:int(H*.25)]=0;dm[int(H*.76):]=0
for y in range(H):
  if dm[y].any() and not dm[y,int(W*.3):int(W*.7)].any():dm[y]=0
for y in range(H):
  r=np.where(dm[y,B+4*K:W-B-4*K])[0]
  if len(r) and (r.min()>3 or r.max()<W-2*B-8*K-4):
    e=dm[y].copy();
    if r.min()>3:e[:B+4*K]=0
    if r.max()<W-2*B-8*K-4:e[W-B-4*K:]=0
    dm[y]=e
dia=sm(dm);red=ins&(a[...,0]>120)&(a[...,1]<110)
xs=np.where(red.sum(0)>H*.2)[0];x0,x1=xs.min(),xs.max();line=np.zeros((H,W));line[B:H-B,x0:x1+1]=1
yy,xx=np.mgrid[0:H,0:W];t=(xx/W*.55+yy/H*.45)
def gold(ph=0):
  s=.5+.5*np.sin((t*2.2+ph)*np.pi*2);s=s**1.4;lo=np.array([150,104,30.]);hi=np.array([255,232,150.]);return lo+(hi-lo)*s[...,None]
def redg():
  r=np.hypot((xx-W/2)/W,(yy-H/2)/H);k=np.clip(1.08-r*.75,0,1.1)[...,None];return np.clip(np.array([196,20,26.])*k,0,255)
def frame(c,double):
  o=np.ones((H,W));o[B:H-B,B:W-B]=0;c=c*(1-o[...,None])+gold()*o[...,None]
  I=Image.fromarray(c.clip(0,255).astype('uint8'));d=ImageDraw.Draw(I)
  d.rectangle([0,0,W-1,H-1],outline=(70,44,10),width=2*K);d.rectangle([B-K,B-K,W-B+K,H-B+K],outline=(70,44,10),width=int(1.6*K))
  if double:d.rectangle([B+7*K,B+7*K,W-B-7*K,H-B-7*K],outline=(236,196,96),width=int(2.2*K))
  return I
def mix(c,m,col):return c*(1-m[...,None])+col*m[...,None]
def ring(m,w):
  M=Image.fromarray((m*255).astype('uint8'));return np.clip(np.asarray(M.filter(ImageFilter.MaxFilter(w*2+1))).astype(float)/255-0,0,1)*ins
flat=lambda *v:np.zeros((H,W,3))+np.array(v,float)
def make(b,lw,edge=0,rim=4):
  # b＝金の縁の太さ、lw＝まん中の線の幅、edge＝外の黒い縁
  o=int((b+edge)*K);iw,ih=W-2*o,H-2*o
  dm=Image.fromarray((dia[B:H-B,B:W-B]*255).astype('uint8')).resize((iw,ih),Image.LANCZOS);D=np.zeros((H,W));D[o:H-o,o:W-o]=np.asarray(dm).astype(float)/255
  L=np.zeros((H,W));cx=(x0+x1)//2;L[o:H-o,int(cx-lw*K/2):int(cx+lw*K/2)]=1
  R=Image.fromarray((D*255).astype('uint8')).filter(ImageFilter.MaxFilter(int(rim*K)*2+1));R=np.asarray(R).astype(float)/255
  c=mix(mix(redg(),L,gold(.25)),R,gold(.1));c=mix(c,D,flat(10,8,8));f=np.ones((H,W));f[o:H-o,o:W-o]=0;c=mix(c,f,gold())
  e=int(edge*K)
  if e:m=np.ones((H,W));m[e:H-e,e:W-e]=0;c=mix(c,m,flat(0,0,0))
  I=Image.fromarray(c.clip(0,255).astype('uint8'));d=ImageDraw.Draw(I);k=(60,36,8)
  if not e:d.rectangle([0,0,W-1,H-1],outline=k,width=K)
  d.rectangle([o-K,o-K,W-o+K,H-o+K],outline=k,width=K);return I
make(5,10,20,2).resize((282,480),Image.LANCZOS).save(RT+'fuda/f1.png',optimize=True)
