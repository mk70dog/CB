# 盤の絵の床を、使い込んだ感じにする（ダルマさん 2026-12-26「全て八木邸のような使い込んだ畳や板の間、土間のように」）。
# age(絵BGR, 1単位の画素, 階の番号 'f1' など, 強さ=1.0（イ）)。畳・板・土間は、mapdata のマスの地形と、絵の色で見分ける
# 角屋・池田屋・寺田屋・天満屋は明かりと立体の壁を描く前の絵に、近江屋・先斗町はできあがった絵に使う（wall=True で壁の線をよける）
import cv2,json,math,subprocess,numpy as np
from pathlib import Path
_MD={}
def md(f):
  if not _MD:_MD.update(json.loads(subprocess.run(['node','-e',"const M=require('./mapdata_node.js');console.log(JSON.stringify(Object.fromEntries(Object.entries(M).filter(([k,v])=>v.hex).map(([k,v])=>[k,{H:v.H,G:v.G}]))))"],cwd=Path(__file__).resolve().parent.parent,capture_output=True,text=True,check=True).stdout))
  return _MD[f]
LOW={'f2':'f1','f17':'f10','f13':'f11','f15':'f14','f19':'f18'} # 二階→一階（二階の絵で「（下）」のマスは、一階のマスで見る）
def hexm(H,W,P,f,ok,grow=0,low=False): # 地形が ok のマスを塗る。grow＝広げる（単位）
  m=np.zeros((H,W),np.uint8);R=(20.785+.6+grow)*P
  for i,z in enumerate(md(f)['H']):
    if low and f in LOW and z and ('下（' in z[1] or '（下' in z[1]):z=md(LOW[f])['H'][i]
    if z and ok(z):
      r,c=divmod(i,31);x,y=(22.5+36*c+18*(r&1))*P,(28.5+31.1769*r)*P;cv2.fillPoly(m,[np.int32([[x+R*math.cos(math.radians(t)),y+R*math.sin(math.radians(t))] for t in(-90,-30,30,90,150,210)])],1)
  return m
NO=lambda z:'積んだ' in z[1] or '露台' in z[1] # 床として扱わない（露台は瓦敷き）
OBJ=('かまど','流し','井戸','樽','風呂桶','縁台','大黒柱','まな板','机','座卓','箪笥','刀掛','作業台','米俵','木箱','仏壇')
def _noise(h,w,sx,sy,rg): # −1〜1 のむら。sx・sy＝むらの大きさ（画素）
  a=rg.random((max(3,int(h/sy)+3),max(3,int(w/sx)+3)),np.float32);n=cv2.resize(a,(w,h),interpolation=cv2.INTER_CUBIC);return (n-.5)*2
def masks(C,P,f,wall):
  H,W=C.shape[:2];ob=lambda z:any(k in z[1] for k in OBJ);IN=('tatami','wood','engawa','doma','toko','stairs');wd=lambda z:z[0] in('wood','engawa','stairs') and not NO(z)
  ins=hexm(H,W,P,f,lambda z:z[0] in IN and not NO(z),7);out=hexm(H,W,P,f,lambda z:z[0]!='void' and (z[0] not in IN or NO(z)),-2);ins[out>0]=0
  er=lambda m,u:cv2.erode(m,np.ones((round(2*u*P)|1,)*2,np.uint8),borderValue=1) # つながったマスのまとまりを内へ縮める
  d1=hexm(H,W,P,f,lambda z:z[0]=='doma',8);d0=er(hexm(H,W,P,f,lambda z:z[0]=='doma',0),7);no=hexm(H,W,P,f,ob,1);w1=hexm(H,W,P,f,wd,1.5);w0=er(hexm(H,W,P,f,wd,0),6);dh=d0.copy();dh[w1>0]=0;ti=er(hexm(H,W,P,f,lambda z:z[0]=='tatami',0),15);ti[w1>0]=0;tm=hexm(H,W,P,f,lambda z:z[0] in('tatami','toko'),14)
  k=round(1.6*P)|1;b=cv2.blur(cv2.medianBlur(C,5),(k,k)).astype(np.float32)+1;B,G,R=cv2.split(b)
  v=b.max(2);on=(ins>0)&(v>17);e=(2*G-R-B)/(R+G+B) # e＝緑の勝ち方：畳 0.08、土間 0、板 −0.05 ほど（明るさや行灯の色によらない）
  if f=='f12':s_=(hexm(H,W,P,f,lambda z:z[0]=='doma',24)>0)&(e>-.014);w1[s_]=0;w0[s_]=0;d1[s_&(ins>0)]=1 # 油小路：板と土間の境がマスと合わない所は、色で分ける
  ta=hexm(H,W,P,f,lambda z:z[0]=='tatami',9)>0;t=on&((e>.034)|ta&(e>-.016)&(G/B>1.46))&(d0==0);w=on&((e<-.022)|(w1>0))&(dh==0)&(ti==0)&~((B>R*1.05)&(v>60));bd=on&(e<-.022)&(dh==0)
  if wall:
    ln=np.zeros((H,W),np.uint8)
    for q in md(f)['G']:cv2.line(ln,tuple(round(u*P) for u in q[1:3]),tuple(round(u*P) for u in q[3:5]),1,round(13*P))
    w&=ln==0
  f_=f;f=lambda m,n:cv2.morphologyEx(cv2.morphologyEx(m.astype(np.uint8),cv2.MORPH_OPEN,np.ones((n,n),np.uint8)),cv2.MORPH_CLOSE,np.ones((n,n),np.uint8))
  t=f(t,round(4*P)|1);w=f(w,round(2.5*P)|1)&(1-t);bd=f(bd,round(2.5*P)|1)
  d=((d0>0)|((d1>0)&(ins>0)&(bd==0)&(w0==0)))&(t==0);d=f(d,round(5*P)|1)&(1-t);w&=1-d
  if wall:d&=1-ln
  n,l,q,_=cv2.connectedComponentsWithStats(t,connectivity=4);ok=(q[:,4]>2500*P*P)|(np.bincount(l.ravel(),(tm>0).ravel(),n)>.5*q[:,4]);ok[0]=0;t2=ok[l].astype(np.uint8);w|=(t&(1-t2))&w1;t=t2 # 畳は、畳のマスにあるか、部屋の大きさのものだけ
  def big(m,a): # 小さい切れはしは捨てる
    n,l,s,_=cv2.connectedComponentsWithStats(m,connectivity=4);ok=s[:,4]>a*P*P;ok[0]=0;return ok[l].astype(np.uint8)
  return big(t,500),big(w,120),big(d,1500),no
TD=0 # 畳の汚れ（しみ・むら）の濃さ。0＝なし（ダルマさん 2026-12-26 21:42「ア」。日焼けと目のすれだけ）、1＝v746 の濃さ
def age(C,P,f,lv=1.0,wall=False,seed=3,show=None):
  H,W=C.shape[:2];T,B,D,no=masks(C,P,f,wall)
  if show is not None:show.append((T,B,D))
  rg=np.random.default_rng(seed);g=cv2.cvtColor(C,cv2.COLOR_BGR2GRAY);soft=lambda m,r=1.0:cv2.blur(m.astype(np.float32),(max(1,round(r*P)),)*2)
  sm=lambda r:cv2.resize(cv2.blur(cv2.blur(cv2.resize(no.astype(np.float32),None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),(max(1,round(r*P/4)),)*2),(max(1,round(r*P/4)),)*2),(W,H));nk=1-.7*np.clip(sm(14)*1.3,0,1) # 物のあるマスはうすく（マスの形が見えないよう、ふちをぼかす）
  vm=C.max(2).astype(np.float32);hi=np.clip((np.percentile(vm[::4,::4],99.97)-8-vm)/45,0,1) # 行灯の紙など、白くとんだ所は変えない
  base=cv2.blur(g,(round(6*P),)*2).astype(np.float32)+1;ink=np.clip((g/base-.62)/.2,0,1) # ink＝へり・目地の濃い線は残す
  gr=g.astype(np.float32);ex=cv2.blur(np.abs(cv2.Sobel(gr,cv2.CV_32F,1,0)),(round(16*P),)*2);ey=cv2.blur(np.abs(cv2.Sobel(gr,cv2.CV_32F,0,1)),(round(16*P),)*2)
  hz=np.clip((ey/(ex+ey+1e-3)-.42)/.16,0,1) # 1＝目が横に走る
  N=lambda s,r=1:_noise(H,W,s*P,s*P*r,rg)
  M=np.ones((H,W,3),np.float32)
  # 畳のふちは、角ばらないようにぼかす（v751：行灯の明るい所が抜けて、階段状の境目が出ていた）
  # 畳：藁色に焼け、1枚ごとに色がちがい、まん中がすれて、ふちに手あか
  m=soft(cv2.medianBlur(T*255,round(3*P)|1 if round(3*P)<120 else 119)/255,2.4)
  pl=((T>0)&(ink>.5)).astype(np.uint8);pl=cv2.erode(pl,np.ones((3,3),np.uint8));n,lab,st,_=cv2.connectedComponentsWithStats(pl,connectivity=4)
  u=np.zeros((n,2),np.float32);big=st[:,4]>(12*P)**2;u[big]=rg.normal(0,1,(int(big.sum()),2)).clip(-1.6,1.6);u[0]=0;pm=cv2.blur(u[lab],(5,5))
  gm=cv2.GaussianBlur(gr,(3,3),0);q=(cv2.erode(pl,np.ones((round(3*P)|1,)*2,np.uint8))>0).astype(np.float32);qx=np.abs(cv2.Sobel(gm,cv2.CV_32F,1,0));qy=np.abs(cv2.Sobel(gm,cv2.CV_32F,0,1));q*=(qx+qy<np.percentile((qx+qy)[::4,::4][q[::4,::4]>0],92) if q.any() else 1);bc=lambda a:np.bincount(lab.ravel(),(a*q).ravel(),n)
  h1=(bc(qy)>=bc(qx)).astype(np.float32);ht=np.where(pl>0,h1[lab],hz) # 畳は1枚ごとに、まん中の目を見て縦か横のどちらかに決める（v751：半端にまぜると格子の汚れに見える）
  dist=cv2.distanceTransform(pl,cv2.DIST_L2,3)/P;wear=np.clip(dist/9,0,1)
  mott=.55*N(26)+.45*N(9);fib=ht*_noise(H,W,14*P,.55*P,rg)+(1-ht)*_noise(H,W,.55*P,14*P,rg)
  sp=np.clip(N(17)-.45,0,1)*np.clip(N(5)+.7,0,1.3) # しみ
  L=1+lv*(.055*pm[...,0]+.075*min(1,.35+.65*TD)*mott+.085*fib+.06*(wear-.5)-.30*TD*sp);cb=cv2.blur(C,(round(5*P),)*2).astype(np.float32)+1;ge=(2*cb[...,1]-cb[...,2]-cb[...,0])/cb.sum(2);hue=lv*(1+.22*pm[...,1]+.25*mott)*np.clip((ge+.015)/.075,.2,1) # 明かりでもう黄色い所は、赤くしすぎない
  t=np.dstack([L*(1-.03*hue),L*(1-.070*hue),L*(1+.012*hue)])*(1-.03*lv);k=(m*ink*hi)[...,None];M=M*(1-k)+t*k
  # 板：黒ずみ、荒い木目、通り道のつや
  m=soft(B);gn=hz*(.6*_noise(H,W,34*P,.8*P,rg)+.4*_noise(H,W,60*P,2.6*P,rg))+(1-hz)*(.6*_noise(H,W,.8*P,34*P,rg)+.4*_noise(H,W,2.6*P,60*P,rg));mo=.6*N(30)+.4*N(8)
  dk=np.clip(-gn-.30,0,1);L=(1-.17*lv)*(1+lv*(.30*gn-.55*dk+.17*mo));t=np.dstack([L*(1+.05*lv),L*(1-.01*lv),L*(1-.05*lv)]);k=(m*nk*hi)[...,None];M=M*(1-k)+t*k
  # 土間：踏み固めたむら、黒ずみ、ひび、小石
  m=soft(D,2);mo=.5*N(34)+.32*N(11)+.18*N(3.2);st=np.clip(N(20)-.25,0,1);cr=np.clip(1-np.abs(N(13)+.35*N(4))/.028,0,1)*np.clip(N(24),0,1)
  L=(1-.09*lv)*(1+lv*(.27*mo-.42*st*(.6+.4*N(4))-.45*cr));t=np.dstack([L*(1+.03*lv),L,L*(1+.01*lv)]);k=(m*nk*hi)[...,None];M=M*(1-k)+t*k
  out=np.clip(C*np.clip(M,.25,1.5),0,255).astype(np.uint8)
  ys,xs=np.nonzero(cv2.erode(D,np.ones((round(4*P),)*2,np.uint8))[::4,::4])
  for i in rg.integers(0,max(1,len(ys)),int(len(ys)*16/(P*P)*.010*lv)) if len(ys) else []: # 小石
    x,y=int(xs[i]*4),int(ys[i]*4);r=rg.uniform(.35,1.0)*P;c=out[y,x].astype(float)
    if c[2]-c[0]<.1*c[2] or no[y,x]:continue
    e=(int(r),max(1,int(r*.7)));a=int(rg.integers(0,180));cv2.ellipse(out,(x+1,y+2),e,a,0,360,(c*.45).tolist(),-1,cv2.LINE_AA);cv2.ellipse(out,(x,y),e,a,0,360,(c*rg.uniform(.8,1.3)).clip(0,255).tolist(),-1,cv2.LINE_AA)
  return out
# 屋根（瓦）を古びさせる：ダルマさん 2026-12-26 20:38「ウ」＝lv 1.6。できあがった絵に使う（雪の先斗町には使わない）
def roofcells(H,W,P,f): # 瓦のありうる所：屋根・隣家・盤の外。通り・庭・川・床のマスは除く
  R=('屋根','隣','家','邸','堂','門','蔵','物置','小屋','亭','塀');no=('下（','（下）','川','石垣','床の間','押入','吹き抜け','明り取り','刀掛','中庭','裏庭','厠')
  isr=lambda z:z[0]=='roof' or z[0]=='neighbor' and any(k in z[1] for k in R) and not any(k in z[1] for k in no)
  nr=lambda z:z[0]!='void' and not isr(z);e=26 if f in('f1','f2') else 9;a=hexm(H,W,P,f,isr,e,1);b=hexm(H,W,P,f,nr,-9,1) if e==9 else cv2.erode(hexm(H,W,P,f,nr,0,1),np.ones((round(2*e*P)|1,1),np.uint8),borderValue=1);v=hexm(H,W,P,f,lambda z:z[0]!='void',0,1);D=lambda m:cv2.distanceTransform(1-m,cv2.DIST_L2,3) # 盤の外は、いちばん近いマスが屋根のときだけ
  if f in('f10','f17'):b[:round(100*P)]=1 # 角屋の裏の道
  if f=='f4':return ((a>0)|(v==0)).astype(np.uint8)&(1-b)
  return ((a>0)|((v==0)&(D(hexm(H,W,P,f,isr,0,1))<D(hexm(H,W,P,f,nr,0,1))))).astype(np.uint8)&(1-b)
def roofs(C,P,f,lv=1.6,show=None):
  H,W=C.shape[:2];m=roofmask(C,P)&roofcells(H,W,P,f)
  if show is not None:show.append(m)
  return roof(C,P,lv,m)
def roofmask(C,P):
  k=round(1.6*P)|1;b=cv2.blur(cv2.medianBlur(C,5),(k,k)).astype(np.float32)+1;B,G,R=cv2.split(b)
  m=((B>R*1.28)&(B>G*1.05)&(b.max(2)>16)).astype(np.uint8);n=round(5*P)|1
  m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((n,n),np.uint8)),cv2.MORPH_OPEN,np.ones((round(12*P)|1,)*2,np.uint8));return m
def roof(C,P,lv,m,seed=8):
  H,W=C.shape[:2];rg=np.random.default_rng(seed);N=lambda s,r=1:_noise(H,W,s*P,s*P*r,rg);g=cv2.cvtColor(C,cv2.COLOR_BGR2GRAY).astype(np.float32)
  base=cv2.blur(g,(round(7*P),)*2)+1;ink=np.clip((g/base-.55)/.22,0,1);pl=((m>0)&(ink>.45)).astype(np.uint8);pl=cv2.erode(pl,np.ones((3,3),np.uint8))
  n,lab,st,ce=cv2.connectedComponentsWithStats(pl,connectivity=4);a=st[:,4]/(P*P);ok=(a>12)&(a<260);ok[0]=0
  hs=np.modf(np.abs(np.sin(np.round(ce[:,0]/P/4)*12.9898+np.round(ce[:,1]/P/4)*78.233)*43758.5453))[0];h2=np.modf(hs*977.13)[0];h3=np.modf(hs*331.7)[0] # 瓦の場所から決める（一階と二階で同じ瓦が同じ色になるように）
  v=np.where(ok,(hs+h2-1)*2.45,0).astype(np.float32);v[ok&(h3<.05)]-=2.2;v[ok&(h3>.95)]+=2.0 # とくに黒い瓦・差しかえた明るい瓦
  h=np.where(ok,(h2-.5)*3.4,0).astype(np.float32);V=cv2.blur(v[lab],(5,5));Hh=cv2.blur(h[lab],(5,5))
  mo=.6*N(60)+.4*N(18);L=1+lv*(.10*V+.16*mo+.05*N(2.2));M=np.dstack([L*(1-.10*lv-.02*lv*Hh),L*(1-.02*lv),L*(1+.07*lv+.03*lv*Hh)]) # 青みがさめて、灰色がかる
  gr=np.clip(.6*N(42)+.4*N(9)-.22+.25*(1-ink),0,1)*np.clip(lv,0,1.6);ms=np.clip(gr*2.2,0,.62)*np.clip(N(3)+.75,0,1) # 苔：継ぎ目から
  out=C*np.clip(M,.4,1.5);lum=(g/110)[...,None];moss=np.float32([34,66,58])*np.clip(lum*2.1,0.1,1.6)
  out=out*(1-ms[...,None])+moss*ms[...,None]
  li=np.clip(N(5)-.72,0,1)*np.clip(N(30)+.1,0,1)*3*lv;li=np.clip(li,0,.5)[...,None];out=out*(1-li)+(g[...,None]*1.45+8)*np.float32([.92,1.0,.98])*li # 白い地衣
  s=cv2.blur(m.astype(np.float32),(round(1.2*P),)*2)[...,None];return np.clip(C*(1-s)+out*s,0,255).astype(np.uint8)
# 小物（樽・荷車・机など木の物）を古びさせる（ダルマさん 2026-12-26 21:54「ア」＝lv .6）：雨風で灰色がかった木・木目・縁の黒ずみ・足もとの土。できあがった絵に使う
WOODOBJ=('樽','天水桶','大桶','荷車','大八車','机','座卓','飯台','作業台','材木','縁台','床几','木箱','長持','まな板','帳場','薪')
def propmask(C,P,f): # 物のマスのまわりで、黒い輪郭に囲まれた中だけを拾う（外から塗り広げて届かない所）
  H,W=C.shape[:2];nm=lambda z:(z[2] or '')+(z[1] if '積んだ' in z[1] else '');K=lambda z,ks:any(k in nm(z) for k in ks) and '屋根' not in nm(z)
  z=hexm(H,W,P,f,lambda z:K(z,WOODOBJ),8)|hexm(H,W,P,f,lambda z:K(z,('荷車','大八車')),46)|hexm(H,W,P,f,lambda z:K(z,('机','座卓','大桶','材木','積んだ醤油樽')),40 if f=='f2' else 18)
  g=cv2.cvtColor(C,cv2.COLOR_BGR2GRAY).astype(np.float32);lo=cv2.blur(g,(round(9*P),)*2)+1;ink=(g<lo*.52)|(g<11);ink=cv2.morphologyEx(ink.astype(np.uint8),cv2.MORPH_CLOSE,np.ones((3,3),np.uint8))
  fr=((z>0)&(ink==0)).astype(np.uint8);n,l=cv2.connectedComponents(fr,connectivity=4);ed=(z>0)&(cv2.erode(z,np.ones((3,3),np.uint8))==0);hit=np.zeros(n,bool);hit[np.unique(l[ed])]=1;hit[0]=0
  b=cv2.blur(cv2.medianBlur(C,5),(5,5)).astype(np.float32)+1;e=(2*b[...,1]-b[...,2]-b[...,0])/b.sum(2);cn=np.bincount(l.ravel(),None,n)+1;me=np.bincount(l.ravel(),e.ravel(),n)/cn;ta=np.bincount(l.ravel(),(hexm(H,W,P,f,lambda q:q[0]=='tatami',0)>0).ravel(),n)/cn
  hit|=(ta>.5)&(me>-.012)&(cn>150*P*P) # 縁に囲まれた畳は、物ではない（v751：座卓のまわりの畳に木目がのっていた）
  m=((z>0)&~hit[l]).astype(np.uint8);k=lambda r:cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(round(r*P)|1,)*2);m=cv2.morphologyEx(cv2.morphologyEx(m,cv2.MORPH_CLOSE,k(1)),cv2.MORPH_OPEN,k(4.4))
  n,l,q,_=cv2.connectedComponentsWithStats(m,connectivity=4);core=hexm(H,W,P,f,lambda z:K(z,WOODOBJ),-6);ok=(q[:,4]>90*P*P)&(np.bincount(l.ravel(),(core>0).ravel(),n)>0);ok[0]=0;return ok[l].astype(np.uint8)
def props(C,P,f,lv=.6,seed=21,show=None):
  H,W=C.shape[:2];m=propmask(C,P,f)
  if show is not None:show.append(m)
  if not m.any():return C
  rg=np.random.default_rng(seed);N=lambda s:_noise(H,W,s*P,s*P,rg);g=cv2.cvtColor(C,cv2.COLOR_BGR2GRAY).astype(np.float32);base=cv2.blur(g,(round(7*P),)*2)+1;ink=np.clip((g/base-.5)/.25,0,1)
  ex=cv2.blur(np.abs(cv2.Sobel(g,cv2.CV_32F,1,0)),(round(12*P),)*2);ey=cv2.blur(np.abs(cv2.Sobel(g,cv2.CV_32F,0,1)),(round(12*P),)*2);hz=np.clip((ey/(ex+ey+1e-3)-.44)/.12,0,1)
  pl=cv2.erode(((m>0)&(ink>.5)).astype(np.uint8),np.ones((3,3),np.uint8));n,lab,st,_=cv2.connectedComponentsWithStats(pl,connectivity=4);v=np.zeros(n,np.float32);ok=st[:,4]>6*P*P;ok[0]=0;v[ok]=rg.normal(0,1,int(ok.sum())).clip(-1.8,1.8);V=cv2.blur(v[lab],(5,5))
  gn=hz*(.6*_noise(H,W,16*P,.6*P,rg)+.4*_noise(H,W,26*P,1.7*P,rg))+(1-hz)*(.6*_noise(H,W,.6*P,16*P,rg)+.4*_noise(H,W,1.7*P,26*P,rg))
  d=cv2.distanceTransform(m,cv2.DIST_L2,3)/P;rim=np.exp(-d/2.6)*(.65+.5*N(4)) # 縁の黒ずみ
  st_=np.clip(N(8)-.28,0,1);L=(1-.13*lv)*(1+lv*(.17*V+.26*gn-.34*np.clip(-gn-.35,0,1)+.14*N(7)-.30*rim.clip(0,1)-.30*st_))
  o=C.astype(np.float32);gy=o.mean(2,keepdims=True);q=min(.75,.38*lv);o2=(o*(1-q)+gy*np.float32([.93,1.0,1.06])*q)*np.clip(L,.3,1.35)[...,None]
  mo=np.clip(N(6)*.6+N(2.4)*.4-.30+.35*np.exp(-d/2.2),0,1)*lv;mo=np.clip(mo*.8,0,.34)[...,None]*np.clip(ink,.3,1)[...,None];dust=gy*np.float32([.98,1.10,1.18]);o2=o2*(1-mo)+dust*mo # 土ぼこり
  bl=(1-ink)[...,None]*.22*min(1,lv);o2=o2*(1-bl)+(base[...,None]*np.float32([.5,.55,.62]))*bl # まっ黒な輪郭を少しやわらげる
  t=cv2.blur(C,(round(1.5*P)|1,)*2).astype(np.float32);wd=np.clip((t[...,2]-t[...,0]+1)/9,0,1)*np.clip((235-t.max(2))/40,0,1) # 水・石・雪・紙には付けない
  a=(cv2.blur(m.astype(np.float32),(round(.9*P),)*2)*wd)[...,None];o=o*(1-a)+o2*a
  do=cv2.distanceTransform(1-m,cv2.DIST_L2,3)/P;gn2=np.clip(1-do/(5.5+3.5*N(5)),0,1)*(m==0) # 足もと：土がたまって暗くなじむ
  sh=(np.clip(gn2,0,1)**1.3*.36*min(1.3,lv)*(.7+.4*N(2.5))).clip(0,.6)[...,None];o=o*(1-sh)
  return np.clip(o,0,255).astype(np.uint8)
def fin(C,P,f): # 仕上げ：屋根と小物と、一階の昇りの階段（nobori.py）
  import nobori;return nobori.run(props(roofs(C,P,f),P,f),P,f)
def last(): # 近江屋・先斗町（できあがった絵に使う）。もとの絵は art/omiya90_board{1,2}.jpg と ponto90_doors.run の出力。python3 tools/furubi.py
  import ponto90_doors as D
  sv=lambda n,C:cv2.imwrite(n,C,[1,88])
  for i in(1,2):sv(f'b{i}.jpg',fin(age(cv2.imread(f'art/omiya90_board{i}.jpg'),3,f'f{i}',wall=True),3,f'f{i}'))
  import kura_to;kura_to.run('b1.jpg') # v919：土蔵の戸の口
  for n,o in(('moon','b5.jpg'),('snow','b5y.jpg')):D.run(n,'/tmp/_p.png');C=age(cv2.imread('/tmp/_p.png'),3189/1147,'f5',wall=True);sv(o,props(C,3189/1147,'f5') if n=='snow' else fin(C,3189/1147,'f5'))
  import ponto_ishidan;ponto_ishidan.run('b5.jpg') # v963：石段の戸を消す
if __name__=='__main__':last()
