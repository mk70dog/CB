# 長屋の大工の家の道具箱（のこぎり・金づち・のみ・取っ手）。python3 tools/dogubako.py もとの絵 出す絵
# もとの箱は中がへこんだ四角にしか見えなかった（ダルマさん 2026-12-29 16:30「ア」）
import cv2,numpy as np,sys,asyncio
from wana_yogore import yogore
SVG='''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 184 116" width="736" height="464"><g stroke="#24160c" stroke-linejoin="round" stroke-linecap="round">
<rect x="4" y="6" width="176" height="104" rx="3" fill="#8a6038" stroke-width="4"/><rect x="15" y="17" width="154" height="82" fill="#3d2817" stroke-width="3"/>
<path d="M15 44H169M15 72H169" stroke="#2c1b0f" stroke-width="1.4" opacity=".7"/><path d="M4 6L15 17M180 6L169 17M4 110L15 99M180 110L169 99" stroke-width="2.4"/>
<g transform="translate(22 24) rotate(4)"><path d="M0 4L78 0V24L0 15Z" fill="#a9aeb0" stroke-width="2.6"/><path d="M0 15L5 19L9 16L14 20L18 17L23 21L27 18L32 22L36 19L41 23L45 20L50 24L54 21L59 25L63 22L68 26L72 23L78 27V21L0 13Z" fill="#a9aeb0" stroke-width="1.6"/><path d="M6 7L72 5" stroke="#dfe3e3" stroke-width="2" fill="none"/><rect x="77" y="4" width="52" height="13" rx="5" fill="#c79a5c" stroke-width="2.6"/><path d="M88 4V17M96 4V17M104 4V17" stroke="#6b4522" stroke-width="2"/></g>
<g transform="translate(24 78) rotate(-5)"><rect x="8" y="3" width="70" height="8.5" rx="3" fill="#c2915a" stroke-width="2.4"/><rect x="0" y="-6" width="16" height="27" rx="3" fill="#5f666b" stroke-width="2.6"/><path d="M4 -2V17" stroke="#a5adb1" stroke-width="2.4"/></g>
<g transform="translate(108 64)"><path d="M0 0H22V8H0Z" fill="#b4babc" stroke-width="2.2"/><rect x="21" y="-1.5" width="33" height="11" rx="3" fill="#c79a5c" stroke-width="2.4"/><path d="M50 -1.5V9.5" stroke="#4a4f52" stroke-width="4"/><g transform="translate(-5 18)"><path d="M0 0H25V7H0Z" fill="#b4babc" stroke-width="2.2"/><rect x="24" y="-1.5" width="34" height="10" rx="3" fill="#b5834c" stroke-width="2.4"/><path d="M54 -1.5V8.5" stroke="#4a4f52" stroke-width="4"/></g></g>
<rect x="84" y="2" width="15" height="112" rx="4" fill="#9a6c3e" stroke-width="3.4"/><path d="M88 10V106M94 14V100" stroke="#6b4522" stroke-width="1.6"/></g></svg>'''
async def draw():
  from playwright.async_api import async_playwright
  async with async_playwright() as p:
    b=await p.chromium.launch();g=await b.new_page(viewport={'width':736,'height':464});await g.set_content(f'<body style="margin:0;background:transparent">{SVG}</body>');r=await g.screenshot(omit_background=True);await b.close();return cv2.imdecode(np.frombuffer(r,np.uint8),-1)
def run(src,dst,cx=1219,cy=1600,w=88,an=-3):
  a=asyncio.run(draw());a=yogore(a[...,[2,1,0,3]],1.05,7,True)[...,[2,1,0,3]].astype(np.float32)
  C=cv2.imread(src).astype(np.float32);x0,y0,x1,y1=1120,1540,1330,1650;DY=286;R=C[y0:y1,x0:x1].copy();h,wd=R.shape[:2]
  # 下の空き家の同じ所の畳で、もとの箱と影を消す
  B=C[y0+DY:y1+DY,x0:x1];m=np.zeros((h,wd),np.float32);m[1575-y0:1629-y0,1177-x0:1263-x0]=1;ok=1-cv2.dilate(m,np.ones((9,9)));lo=lambda X:cv2.GaussianBlur(X*ok[...,None],(0,0),22)+1e-3;k=np.maximum(cv2.GaussianBlur(cv2.dilate(m,np.ones((5,5))),(0,0),3),m)[...,None];R=R*(1-k)+B*np.clip(lo(R)/lo(B),.7,1.4)*k
  S=4;z=w*S/a.shape[1];M=cv2.getRotationMatrix2D((a.shape[1]/2,a.shape[0]/2),an,z);M[0,2]+=(cx-x0)*S-a.shape[1]/2;M[1,2]+=(cy-y0)*S-a.shape[0]/2
  al=a[...,3:]/255;pm=np.dstack([a[...,:3]*al,al]);q=cv2.warpAffine(cv2.GaussianBlur(pm,(0,0),.45/z*.6),M,(wd*S,h*S));al=q[...,3:];big=cv2.resize(R,(wd*S,h*S),interpolation=cv2.INTER_CUBIC)
  sh=np.maximum(cv2.GaussianBlur(al[...,0],(0,0),7)*.6,cv2.GaussianBlur(np.roll(al[...,0],(8,5),(0,1)),(0,0),9)*.42)[...,None];big=big*(1-sh)+np.float32([12,18,24])*sh;big=big*(1-al)+q[...,:3]*.82*al
  C[y0:y1,x0:x1]=cv2.resize(big,(wd,h),interpolation=cv2.INTER_AREA);cv2.imwrite(dst,C.clip(0,255).astype(np.uint8),*([[1,88]] if dst.endswith('jpg') else []))
if __name__=='__main__':run(*sys.argv[1:3])
