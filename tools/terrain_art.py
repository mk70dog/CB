# 桜田門の地図に地形の絵を貼って b3.jpg を作る。engine.js の sakuradaTerr を変えたら tools/terrain_hexes.json（[地形, x, y] と W・H・S）を作り直してから、リポジトリ直下で python3 tools/terrain_art.py
import cv2, numpy as np, json, math
src=cv2.imread('src/gemini/terrain_parts.jpg'); Hs,Ws=src.shape[:2]
names=[['deep','ice','mud'],['high','cover','moat']]; P={}
for r in range(2):
  for c in range(3):
    cell=src[r*Hs//2:(r+1)*Hs//2, c*Ws//3:(c+1)*Ws//3]
    m=((cell.min(axis=2)<249)).astype(np.uint8)*255
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
    cs,_=cv2.findContours(m,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_SIMPLE)
    big=max(cv2.contourArea(x) for x in cs); f=np.zeros_like(m)
    cv2.drawContours(f,[x for x in cs if cv2.contourArea(x)>big*.03],-1,255,-1)
    f=cv2.GaussianBlur(f,(0,0),2); x,y,w,h=cv2.boundingRect(f)
    P[names[r][c]]=np.dstack([cell,f])[y:y+h,x:x+w]
d=json.load(open('tools/terrain_hexes.json')); base=cv2.imread('src/gemini/map3_base.jpg').astype(np.float32)
H,W=base.shape[:2]; k=W/d['W']; R=d['S']*k
hexes={}
for t,x,y in d['hex']: hexes.setdefault(t,[]).append((x*k,y*k))
def poly(p,r): return np.int32([(p[0]+r*math.cos(math.radians(30+60*i)),p[1]+r*math.sin(math.radians(30+60*i))) for i in range(6)])
def clusters(t):
    left=list(hexes.get(t,[])); out=[]
    while left:
        g=[left.pop()]; q=[g[0]]
        while q:
            a=q.pop()
            for b in [b for b in left if math.hypot(a[0]-b[0],a[1]-b[1])<R*1.9]: left.remove(b); g.append(b); q.append(b)
        out.append(g)
    return out
def put(part,cx,cy,w,h,op=1.0,mask=None,bright=1.0):
    p=cv2.resize(part,(max(2,int(w)),max(2,int(h))),interpolation=cv2.INTER_AREA).astype(np.float32)
    x0,y0=int(cx-p.shape[1]/2),int(cy-p.shape[0]/2)
    X0,Y0,X1,Y1=max(0,x0),max(0,y0),min(W,x0+p.shape[1]),min(H,y0+p.shape[0])
    q=p[Y0-y0:Y1-y0,X0-x0:X1-x0]; a=q[...,3:]/255*op
    if mask is not None: a=a*mask[Y0:Y1,X0:X1,None]
    roi=base[Y0:Y1,X0:X1]; col=np.clip(q[...,:3]*bright,0,255)
    # 白い所は下の紙の色になじませる
    col=col*(roi.mean(axis=(0,1))/max(1,roi.mean())*.35+.65)
    roi[...]=roi*(1-a)+col*a
def area(g,grow):
    m=np.zeros((H,W),np.uint8)
    for p in g: cv2.fillPoly(m,[poly(p,R*grow)],255)
    return cv2.GaussianBlur(m,(0,0),R*.12).astype(np.float32)/255
for t,part,op,br in (('mud','mud',.97,.95),('ice','ice',.95,.95),('deep','deep',1.0,.93)):
    for g in clusters(t):
        xs=[p[0] for p in g]; ys=[p[1] for p in g]
        w=max(xs)-min(xs)+R*2.5; h=max(ys)-min(ys)+R*2.5
        put(P[part],(max(xs)+min(xs))/2,(max(ys)+min(ys))/2,w*1.08,h*1.08,op,area(g,1.08),br)
for x,y in hexes.get('high',[]): put(P['high'],x,y,R*2.3,R*2.05,1.0,None,.97)
# 堀の縁：堀ぞいのマスに石垣を縦に並べる（橋のらんかんの所は除く）
m=P['moat']; mid=m[int(m.shape[0]*.66):int(m.shape[0]*.96)]   # 崩れていないまっすぐな所
brk=m[int(m.shape[0]*.12):int(m.shape[0]*.72)]                    # 崩れた所
xs=[p[0] for p in hexes['moat'] if p[1]>330]; cx=sum(xs)/len(xs)-R*.3
ys=[p[1] for p in hexes['moat'] if p[1]>330]; y=min(ys)-R*.7; w=R*1.45; n=0
def feather(a):
    a=a.copy(); h=a.shape[0]; e=max(2,h//8); ramp=np.linspace(0,1,e)[:,None]
    a[:e,:,3]=a[:e,:,3]*ramp; a[-e:,:,3]=a[-e:,:,3]*ramp[::-1]; return a
while y<max(ys)+R*.6:
    part=brk if n%4==1 else mid; part=part if n%2==0 else part[::-1]
    h=part.shape[0]*w/part.shape[1]
    put(feather(part),cx,y+h/2,w,h,.97); y+=h*.86; n+=1
# 物陰：固まりごとに、わらと薪を少し
for g in clusters('cover'):
    g=sorted(g,key=lambda p:(p[1],p[0]))
    for j,(x,y) in enumerate(g[1::3]):
        pt=P['cover'] if j%2==0 else P['cover'][:,::-1]
        put(pt,x+R*.1,y+R*.1,R*1.65,R*1.36,1.0)
cv2.imwrite('b3.jpg',base.astype(np.uint8),[1,88])
