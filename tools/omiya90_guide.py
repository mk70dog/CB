# 近江屋を Gemini で描き直すための下絵（4枚）。python3 tools/omiya90_guide.py 出力フォルダ
# いまの組み合わせの絵（omiya90_out・omiya90_in）を明るくして、閉まった戸に色の線を重ねる（青＝襖・障子、橙＝板戸、緑＝格子・手すり）
import sys,os,cv2,numpy as np
OUT=sys.argv[1] if len(sys.argv)>1 else '.';sys.argv=sys.argv[:1]
import omiya90_plan as p,omiya90_out as out

BOX=[(0,'1_ikkai_ue',0,-187,850,380),(0,'2_ikkai_naka',0,290,850,857),(0,'3_ikkai_shita',0,818,850,1385),(1,'4_nikai',128,293,690,1136)] # 階・名前・範囲（図面の座標）
COL={'s':(214,120,40),'d':(30,110,235),'g':(60,170,80)}
def full(f):
  L=p.o.L1 if f==0 else p.o.L2;bg,w=out.make(f,L);m=w[:,:,3]>0;bg[m]=w[:,:,:3][m];bg=cv2.convertScaleAbs(bg,alpha=1.12);q=lambda x,y:(round(x*4),round((y-out.TOP)*4))
  for k,x0,y0,x1,y1,op in L:
    if k=='g':cv2.line(bg,q(x0,y0),q(x1,y1),COL['g'],14)
    for t,u,v in op:
      if t in COL:cv2.line(bg,q(x0,u) if x0==x1 else q(u,y0),q(x1,v) if x0==x1 else q(v,y1),COL[t],14)
  return bg
if __name__=='__main__':
  os.makedirs(OUT,exist_ok=True);F=[full(0),full(1)]
  for f,n,x0,y0,x1,y1 in BOX:
    im=F[f][max(0,round((y0-out.TOP)*4)):round((y1-out.TOP)*4),round(x0*4):round(x1*4)];w,h=(2496,1664) if x1-x0>y1-y0 else (1664,2496);cv2.imwrite(f'{OUT}/shitae_{n}.jpg',cv2.resize(im,(w,h),interpolation=cv2.INTER_AREA),[1,92])
