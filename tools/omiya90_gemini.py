# 近江屋の盤 b1.jpg・b2.jpg を、Gemini の4枚（art/omiya90_*_src.jpg）からつなぐ。python3 tools/omiya90_gemini.py [出力フォルダ]
import sys,cv2,numpy as np
OUT=sys.argv[1] if len(sys.argv)>1 else '.';sys.argv=sys.argv[:1]
import omiya90_plan as p,omiya90_out as out
from omiya90_plan import X,Y
from omiya90_guide import BOX
K=3;T=out.TOP;W,H=2550,4713
def load(n):
  f,nm,x0,y0,x1,y1=BOX[n];a=round(x0*K),round((y0-T)*K);im=cv2.resize(cv2.imread(f'art/omiya90_{nm}_src.jpg'),(round((x1-x0)*K),round((y1-y0)*K)),interpolation=cv2.INTER_AREA).astype(np.float32);C=np.zeros((H,W,3),np.float32);M=np.zeros((H,W),bool)
  dy=max(0,-a[1]);h=min(im.shape[0]-dy,H-a[1]-dy);C[a[1]+dy:a[1]+dy+h,a[0]:a[0]+im.shape[1]]=im[dy:dy+h];M[a[1]+dy:a[1]+dy+h,a[0]:a[0]+im.shape[1]]=True;return C,M
y_=lambda v:round((v-T)*K);x_=lambda v:round(v*K)
def match(A,B,m,cy,fall,Z): # A の色を、重なり m の所で B に合わせる。区画（Z＝左から右）ごとに。cy から fall 離れると元の色
  g=np.ones((H,W,3),np.float32);yy=np.arange(H,dtype=np.float32);w=np.clip(1-np.abs(yy-cy)/fall,0,1)[:,None,None];w=w*w*(3-2*w);G=np.ones((W,3),np.float32)
  for u,v in Z:
    s=np.zeros((H,W),bool);s[:,u:v]=1;s&=m;G[u:v]=np.clip(np.median(B[s],0)/np.maximum(np.median(A[s],0),4),.6,1.7)
  G=cv2.blur(G[None],(61,1),borderType=cv2.BORDER_REPLICATE)[0];return np.clip(A*(1+(G[None]-1)*w),0,255)
P1,M1=load(0);P2,M2=load(1);P3,M3=load(2);P4,M4=load(3)
xa,xe=x_(X(10)),x_(X(34));Z=[(0,xa),(xa,x_(X(14))),(x_(X(14)),x_(X(22))),(x_(X(22)),xe),(xe,W)]
m=M1&M2;m[y_(372):]=0;P1=match(P1,P2,m,y_(335),260*K,Z)
Z3=[(0,xa),(xa,x_(X(15))),(x_(X(15)),x_(X(26))),(x_(X(26)),xe),(xe,W)];P3=match(P3,P2,M2&M3,y_(838),230*K,Z3)
def ramp(line,wd): # line＝x ごとの境の y。下が1
  yy=np.arange(H,dtype=np.float32)[:,None];r=np.clip((yy-np.asarray(line,np.float32)[None])/(wd*K)+.5,0,1);return (r*r*(3-2*r))[...,None]
ln=np.full(W,y_(334),np.float32);ln[x_(X(14)-14):x_(X(22)+4)]=y_(313) # 土蔵の樽の下で切る
a=ramp(cv2.blur(ln[None],(9,1))[0],14);F1=P1*(1-a)+P2*a;F1[:y_(292)]=P1[:y_(292)]
# 樽の山は2枚目のものだけ：1枚目の古い山をかくす
u0,u1,v0,v1=x_(548),xe-3,y_(293),y_(384);r=np.zeros((H,W),np.float32);r[v0+12:v1,u0+18:u1]=1;r=cv2.blur(r,(31,25));r[:,u1:]=0;r[:v0]=0;F1=F1*(1-r[...,None])+P2*r[...,None]
b=ramp(np.full(W,y_(842)),8);F1=F1*(1-b)+P3*b;F1[y_(856):]=P3[y_(856):]
# 二階：外は一階の絵、家の範囲と蔵の屋根は4枚目
F2=F1.copy();m=np.zeros((H,W),bool);m[y_(Y(12.4)):y_(Y(14.7)),x_(X(10)+8):x_(X(14))]=1;P4=np.clip(P4*np.clip(np.median(F1[m],0)/np.median(P4[m],0),.7,1.4)*1.0,0,255) if 0 else P4
def paste(x0,y0,x1,y1,S,fe=0):
  F2[y_(y0):y_(y1),x_(x0):x_(x1)]=S[y_(y0):y_(y1),x_(x0):x_(x1)]
c,wl=out.make(1,None);c=cv2.resize(c,None,fx=K/4,fy=K/4,interpolation=cv2.INTER_AREA);c=cv2.copyMakeBorder(c,0,9,0,9,cv2.BORDER_REPLICATE)[:H,:W].astype(np.float32) # 蔵の屋根の上の方は、組み合わせの絵を4枚目の色に合わせて使う
kx0,ky0,kx1,ky1=X(14)-1,Y(5)+9,X(22)+2,Y(11)+4;s=(slice(y_(296),y_(330)),slice(x_(kx0)+6,x_(kx1)-9));g=np.array([np.polyfit(np.percentile(c[s][...,q],[10,50,90]),np.percentile(P4[s][...,q],[10,50,90]),1) for q in range(3)],np.float32);c=np.clip(c*g[:,0]+g[:,1],0,255)
r=np.clip((np.arange(H,dtype=np.float32)-y_(297))/(8*K),0,1)[:,None,None];Q=c*(1-r)+P4*r
R=Q[y_(Y(5)+9):y_(356),x_(265.5):x_(409.5)];bx=(x_(255),y_(Y(5)+9),x_(419),y_(367.5));F2[bx[1]:bx[3],bx[0]:bx[2]]=cv2.resize(R,(bx[2]-bx[0],bx[3]-bx[1]),interpolation=cv2.INTER_CUBIC).clip(0,255) # 一階で見えている蔵の白い壁をかくす広さに
paste(X(26)-9,Y(12)-9,X(26)+2,Y(13)-6,P4);paste(X(10)-9,Y(15)-1,X(34)+9,Y(35)+8,P4);paste(X(26)-1,Y(12)-7,X(34)+9,Y(15)+2,P4);paste(X(15)-7,Y(13)-7,X(26)+2,Y(15)+2,P4);paste(X(10)-9,Y(15)-9,X(15),Y(15)+2,P4)
AL=.82 # アプリの夜の明るさ
for n,F in((1,F1),(2,F2)):cv2.imwrite(f'{OUT}/b{n}.jpg',np.clip(F*AL,0,255).astype(np.uint8),[1,88])
o=cv2.imread('/tmp/b1_old.jpg')
if o is not None:
  for nm,(q,w_,e,t) in dict(roofL=(100,2400,500,3300),yard=(700,1500,820,1580),tatami=(1000,2050,1400,2300),mise=(1000,3400,1700,3700),street=(200,3900,2300,4100)).items():print(nm,'old',o[w_:t,q:e].mean((0,1)).round(),'new',(F1[w_:t,q:e].mean((0,1))*AL).round())
