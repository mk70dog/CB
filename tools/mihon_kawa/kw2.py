import numpy as np,cv2,base64,io,re
from PIL import Image
M=np.load('kw.npy'); h,w=M.shape; f=1525/w; K=1.5; yy,xx=np.mgrid[0:h,0:w].astype(np.float32); xx*=f; yy*=f
m=M*(np.hypot(xx-1393,yy-658)>27)*~((xx>111)&(xx<200)); m=cv2.GaussianBlur(m.astype(np.float32),(0,0),1)
SW=168; L=m[:,:SW]; Rr=m[:,w-SW*1-54:]; RX=w-SW-54
def la(a): return Image.merge('LA',(Image.new('L',a.shape[::-1],255),Image.fromarray((a*255).astype(np.uint8))))
def uri(im): q=io.BytesIO(); im.save(q,'PNG',optimize=True); return 'data:image/png;base64,'+base64.b64encode(q.getvalue()).decode()
def nz(seed,W_,H_,ax,ay):
  r=np.random.RandomState(seed).randn(H_,W_); fy=np.fft.fftfreq(H_)[:,None]*ay; fx=np.fft.fftfreq(W_)[None]*ax
  a=np.real(np.fft.ifft2(np.fft.fft2(r)*np.exp(-((fx**2+fy**2)*2.2)))); return (a-a.mean())/a.std()
def tile(a,c): im=np.zeros((*a.shape,4),np.uint8); im[...,:3]=c; im[...,3]=np.clip(a,0,1)*255; return Image.fromarray(im,'RGBA')
TW,TH=256,512
def strokes(seed,n,l0,l1,wd,amp): # 上下左右につながる、ゆるく曲がった縦の筋
  rg=np.random.RandomState(seed); a=np.zeros((TH,TW),np.float32); X=np.arange(TW)
  for _ in range(n):
    x0,y0,L_=rg.uniform(0,TW),rg.uniform(0,TH),rg.uniform(l0,l1); ph,wl,am,br,wi=rg.uniform(0,6.28),rg.uniform(90,200),rg.uniform(.5,amp),rg.uniform(.35,1),rg.uniform(.7,1)*wd
    for k in range(int(L_)):
      t=k/L_; d=(X-(x0+am*np.sin(ph+k/wl*6.28))+TW/2)%TW-TW/2; yy_=int(y0+k)%TH; a[yy_]=np.maximum(a[yy_],br*np.sin(np.pi*t)**1.2*np.exp(-(d/wi)**2))
  return a
line=strokes(3,70,70,230,1.1,5)
gl=strokes(7,60,18,52,1.25,2)
md=np.clip(.5+.55*nz(8,TW,TH,40,90),0,1)                                                         # 明るさの大きなむら
s=open('hon2.py').read()
def R(a,b,n=1):
  global s; assert a in s,a; s=s.replace(a,b)
R("<button>前のア</button><button>あ</button><button>い</button><button>う</button>","<button>いま</button><button>あ</button><button>い</button><button>う</button>")
s=re.sub(r"D=\[\['さっき.*?\]\],","D=[['いまの v946。川は動きません。',0,0,0],['細い水の筋が、ゆっくり静かに流れます。',14,.5,0],['水の筋に、短い光のきらめきを足します。',18,.6,.5],['いより早く、はっきり流れます。',36,.8,.75]],",s)
R("cx.globalAlpha=a;cx.fillStyle=p;","cx.globalAlpha=a;cx.fillStyle=p;"); s=s.replace("D[S][1],t/90","'.165',t/90").replace("D[S][2],(1-t","'.14',(1-t").replace("'.165'",".165").replace("'.14'",".14")
R('<canvas id="c"','<canvas id="ka" width="%d" height="%d" style="width:%.4f%%"></canvas><canvas id="kb" width="%d" height="%d" style="left:%.4f%%;width:%.4f%%"></canvas><canvas id="c"'%(L.shape[1],h,L.shape[1]/w*100,Rr.shape[1],h,RX/w*100,Rr.shape[1]/w*100))
js='''
const ki=['%s','%s','%s','%s','%s'].map(s=>{const i=new Image();i.src=s;return i}),ks=['ka','kb'].map(i=>document.getElementById(i));let kp;
function kawa(t){const [,v,la,ga]=D[S];ks.forEach((c,q)=>{const x=c.getContext('2d'),W=c.width,H=c.height;x.setTransform(1,0,0,1,0,0);x.globalCompositeOperation='source-over';x.globalAlpha=1;x.clearRect(0,0,W,H);if(!v)return;const V=v*1.5*(q?1:.7);
const put=(p,a,sp,dx)=>{const o=(t*sp)%%512;x.globalAlpha=a;x.fillStyle=p;x.setTransform(1,0,0,1,dx,o-512);x.fillRect(-dx,512-o,W,H);x.setTransform(1,0,0,1,0,0)};
{put(kp[0],la,V,0);put(kp[0],la*.6,V*1.45,97);}
if(ga)put(kp[1],ga,V*1.15,40);x.globalCompositeOperation='destination-in';put(kp[2],1,V*.45,0);x.globalAlpha=1;x.drawImage(ki[3+q],0,0);})}
'''%(uri(tile(line,(92,140,212))),uri(tile(gl,(150,186,232))),uri(tile(md,(255,255,255))),uri(la(L)),uri(la(Rr)))
js=js.replace('%%','%')
R("const B=[...document","@@JS@@const B=[...document")
s=s.replace("html=f'''","html=(f'''",1); i=s.index("open('本間"); s=s[:i].rstrip()+").replace('@@JS@@',JS)\n"+s[i:]
R("Promise.all(im.map(","Promise.all(im.concat(ki).map("); R("pat=[im[1],im[2]].map(i=>cx.createPattern(i,'repeat'));","pat=[im[1],im[2]].map(i=>cx.createPattern(i,'repeat'));kp=[0,1,2].map(i=>cx.createPattern(ki[i],'repeat'));"); R("draw(n/1000)}}","draw(n/1000);kawa(n/1000)}}"); R("go(1);","go(2);")
s=s.replace('本間精一郎暗殺の夜の見本','川の流れの見本'); s='JS=open("kawa.js").read()\n'+s
open('kawa.js','w').write(js); open('kh.py','w').write(s)
