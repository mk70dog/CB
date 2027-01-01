import io,base64,json,re,numpy as np,cv2
from PIL import Image
R='/home/claude/cb/'; src=Image.open(R+'b5.jpg').convert('RGB'); W,H=1147,1812; S=1.5; BW,BH=round(W*S),round(H*S)
A=np.asarray(src.resize((BW,BH),Image.LANCZOS)).astype(np.float32); D=1525/W # 表の数字は、見た絵（幅1525）の座標
yy,xx=np.mgrid[0:BH,0:BW].astype(np.float32); xx*=D/S; yy*=D/S; Z=np.zeros((BH,BW),np.float32)
bl=lambda a,s:cv2.GaussianBlur(a,(0,0),s*S/D); B=lambda r,e=0:(xx>r[0]-e)&(xx<r[2]+e)&(yy>r[1]-e)&(yy<r[3]+e); g=lambda x,y,s:np.exp(-((xx-x)**2+(yy-y)**2)/(s*s))
HS=[(277,262,718,558),(277,883,718,1513),(277,1585,718,2092),(850,12,1220,232),(850,262,1172,472),(850,468,1220,685),(850,882,1172,1182),(850,1213,1172,1422),(850,1420,1220,1720),(850,1918,1220,2175)]
RF=[(281,0,713,262),(281,558,713,850),(281,2092,713,2298),(855,0,1215,14),(855,685,1215,885),(1172,885,1215,1177),(855,1720,1215,1920),(855,2210,1215,2298)]
GD=[(292,278,398,545),(292,1600,490,2080),(488,1890,703,2080),(865,900,995,1168)]; KR=(322,1668,455,1888)
LP=[(268,347),(268,1093),(268,1877),(268,2212),(724,452),(724,1114),(724,1611),(724,2026),(841,182),(841,306),(841,1425),(841,1963)]
AN=[(1147,37,962,28,1165,215),(549,450,405,275,565,470),(1147,658,962,483,1160,670),(371,905,362,895,560,1130),(550,1486,362,1225,563,1500),(1146,1155,1006,980,1160,1165),(1147,1694,960,1435,1160,1708),(1130,1942,865,1930,1160,2165),(389,1722,338,1685,443,1875),(389,1848,338,1685,443,1875),(1058,50,962,28,1165,215),(1058,200,962,28,1165,215)]
WL=[(126,208),(148,578),(127,995),(146,1362),(127,1780),(148,2145)]; OB=[(837,702,20),(732,1820,18),(256,1440,24),(256,1485,24),(256,1615,24),(256,1655,24),(405,1538,24),(440,1538,24)]
hs,rf,gd=Z.copy(),Z.copy(),Z.copy()
for r in HS: hs[B(r)]=1
for r in RF: rf[B(r)]=1
for r in GD: gd[B(r,-3)]=1
gd[B(KR,2)]=0; ins=hs*(1-gd); out,ball,inn,ob=(Z.copy() for _ in range(4))
side=lambda x:(xx<280) if x<300 else (xx>715)&(xx<853)
for x,y in LP: out=np.maximum(out,g(x,y,105)*side(x)); ball[np.hypot(xx-x,yy-y)<13]=1
out=bl(out,2); ball=bl(ball,5)
for x,y,*r in AN: inn=np.maximum(inn,g(x,y,150)*B(r,3))
for x,y,r in OB: ob[np.hypot(xx-x,yy-y)<r]=1
for x,y in WL: ob[np.hypot(xx-x,yy-y)<48]=1
for r in [(22,868,112,1495),(22,1965,112,2278),(1465,1065,1517,1200),(1458,1720,1510,1858),(1358,1012,1525,1092),(85,680,137,762),(105,1650,137,1732),(0,2288,140,2408),(1378,2292,1525,2408)]: ob[B(r)]=1
ob=bl(ob,7); wide=1-.42*bl(((xx<278)|(xx>1225)|(yy>2300)).astype(np.float32),22)

M=np.clip((bl((1-hs)*(1-rf),3)+.45*bl(gd,14)*gd)*(1-ball)*(1-.72*ob)*wide,0,1)
lit=np.maximum(np.maximum(out,inn),ball)[...,None]; I=bl(ins,3)[...,None]
def dark(o,i): return np.clip(A*(lit*np.float32((1.06,.97,.84))+(1-lit)*(I*np.float32(i)+(1-I)*np.float32(o))),0,255).astype(np.uint8)
def uri(im,f,**k): q=io.BytesIO(); im.save(q,f,**k); return f'data:image/{f.lower()};base64,'+base64.b64encode(q.getvalue()).decode()
J=lambda a:uri(Image.fromarray(a),'JPEG',quality=82); fl=lambda p:'data:image/png;base64,'+base64.b64encode(open(R+p,'rb').read()).decode()
m=cv2.resize(M,(round(W/1.6),round(H/1.6)),interpolation=cv2.INTER_AREA); m=Image.merge('LA',(Image.new('L',m.shape[::-1],255),Image.fromarray((m*255).astype(np.uint8))))
k=1/D; LA=[[round(x*k,1),round(y*k,1)] for x,y in LP]; AA=[[round(v*k,1) for v in a] for a in AN]
js=open(R+'kiri.js').read(); glow=re.search(r'  const KF = .*?\n.*?\n',js).group(0).replace('const fl','const fl_').replace('return H *','return HH_ *'); G=re.search(r'  function glow.*?\n',js).group(0)
html=f'''<!DOCTYPE html><html lang="ja"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>本間精一郎暗殺の夜の見本</title><style>
html,body{{margin:0;background:#15100c;color:#d9c9a3;font-family:"Hiragino Mincho ProN","Noto Serif CJK JP",serif;-webkit-user-select:none;user-select:none}}
#top{{position:sticky;top:0;z-index:5;background:#15100c}}#bar{{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;padding:8px}}
button{{font:inherit;font-size:16px;min-height:44px;color:#d9c9a3;background:#2a2018;border:1px solid #6b5a3e;border-radius:6px}}button.on{{border:2px solid #ffd257;color:#ffe9ae}}
#m{{padding:0 10px 8px;font-size:14px;line-height:1.5}}#v{{position:relative;aspect-ratio:{W}/{H}}}#v>*{{position:absolute;left:0;top:0;width:100%;height:100%;display:block}}</style>
<div id="top"><div id="bar"><button>前のア</button><button>あ</button><button>い</button><button>う</button></div><div id="m"></div></div><div id="v"><img src="{J(dark((.60,.65,.78),(.56,.56,.66)))}"><canvas id="c" width="{m.width}" height="{m.height}"></canvas></div>
<script>const LAMP={LA},ANDON={AA},SC=1.6,TW=416,TH=292,D=[['さっきのア。くらべるための物です。',.5,.42],['もやを4分の3に。少しだけ抑えます。',.375,.315],['もやを半分に。うっすら流れます。',.25,.21],['もやを3分の1に。ほとんど闇と灯りだけです。',.165,.14]],HH_=.6;let S=0;const cv=document.getElementById('c'),cx=cv.getContext('2d');
{glow}{G}
const im=['{uri(m,'PNG',optimize=True)}','{fl('parts/kiri1.png')}','{fl('parts/kiri2.png')}'].map(s=>{{const i=new Image();i.src=s;return i}});let pat,last=0;
function draw(t){{const W=cv.width,H=cv.height;cx.setTransform(1,0,0,1,0,0);cx.globalCompositeOperation='source-over';cx.clearRect(0,0,W,H);
for(const [p,a,x,y] of [[pat[0],D[S][1],t/90%1*TW,0],[pat[1],D[S][2],(1-t/120%1)*TW,t/120%1*TH]]){{cx.globalAlpha=a;cx.fillStyle=p;cx.setTransform(1,0,0,1,x-TW,y-TH);cx.fillRect(TW-x,TH-y,W,H)}}
cx.setTransform(1,0,0,1,0,0);cx.globalAlpha=1;const A=LAMP.map((p,i)=>fl_(t,i,3.1+i%6*.47));
LAMP.forEach(([x,y],i)=>{{const q=x<215,l=q?0:538,r=q?209:640;x/=SC;y/=SC;glow(x,y,44,[[0,'255,170,80',.62],[.64,'240,140,60',.25],[1,'240,140,60',0]],A[i]);cx.fillRect(l/SC,y-44,(r-l)/SC,88)}});
cx.globalCompositeOperation='destination-in';cx.drawImage(im[0],0,0);cx.globalCompositeOperation='source-over';
LAMP.forEach(([x,y],i)=>{{x/=SC;y/=SC;glow(x,y,9.2,[[0,'255,240,180',.85],[.7,'255,240,180',0]],A[i]);cx.fillRect(x-10,y-10,20,20)}});
ANDON.forEach(([x,y,a,b,c,d],i)=>{{const s=i>7;glow(x/SC,y/SC,s?34:71,[[0,'255,190,100',.5],[1,'255,190,100',0]],fl_(t,i+5,4.3+i%5*.7));cx.fillRect(a/SC,b/SC,(c-a)/SC,(d-b)/SC)}})}}
const B=[...document.querySelectorAll('button')];function go(i){{S=i;B.forEach((b,j)=>b.className=i==j?'on':'');document.getElementById('m').textContent=D[i][0];if(pat)draw(performance.now()/1000)}}B.forEach((b,i)=>b.onclick=()=>go(i));go(1);
Promise.all(im.map(i=>i.complete?1:new Promise(r=>i.onload=r))).then(()=>{{pat=[im[1],im[2]].map(i=>cx.createPattern(i,'repeat'));(function f(n){{if(n-last>46){{last=n;draw(n/1000)}}requestAnimationFrame(f)}})(0)}});</script></html>'''
open('本間精一郎暗殺の夜の見本.html','w').write(html); print(len(html))
