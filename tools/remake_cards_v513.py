# v513：実行札・特別札の作り直し（地は真っ白、人物の大きさをそろえる）。P='back_s=.84,fumi=.65,kw=1568,sp_mikiri=.74' python3 tools/remake_cards_v513.py → /tmp/men/w に出る（cards/ へ写して tools/reach_cards.py）
import sys,os
sys.argv=['tools/build_cards_ac.py','/tmp/men/out']
src=open('/home/claude/cb/tools/build_cards_ac.py',encoding='utf-8').read();cut=src.index('RS_ = [')
os.chdir('/home/claude/cb');exec(src[:cut])
from PIL import Image, ImageDraw as D_, ImageFilter as F_
rs=open('tools/reach_cards.py',encoding='utf-8').read();exec(rs.split('for n, hit in JOBS.items():')[0])
exec(rs[rs.index('from PIL import ImageFont'):rs.index('GUARD =')])
O='/tmp/men/w';
if os.environ.get('WHITE'):
  _bg=tuple(int(x) for x in os.environ['WHITE'].split('-'));paper=lambda seed:Image.new('RGB',(W2,H2),_bg)
os.makedirs(O,exist_ok=True)
def place(a,S,XO,YB):  # S＝大きさ、XO＝左右（0左〜1右）、YB＝下の余白（高さの割合）
  w,h=a.size;W_,H_=int(w/S),int(h/S);mk=Image.new('L',(w,h),0);D_.Draw(mk).rectangle((int(w*.06),int(h*.06),int(w*.94),h),fill=255);mk=mk.filter(F_.GaussianBlur(w*.03))
  cv=Image.new('RGB',(W_,H_),(255,255,255));cv.paste(a,(int((W_-w)*XO),int(H_-h-H_*YB)),mk);return cv
def save(k,cv,n,sub,t,sp,overlay=None):
  c=action(cv,n,sub,t,sp).resize((240,348),Image.LANCZOS);c.save(f'{O}/k{k:02d}.jpg',quality=88);c=c.convert('RGBA')
  if overlay=='reach': g=diagram(JOBS[f'k{k:02d}'])
  elif overlay=='guard': g=chips(GUARD_[f'k{k:02d}'])
  else: g=None
  if g is not None:
    x,y=18,96;c.alpha_composite(Image.new('RGBA',(g.width+6,g.height+6),(255,255,255,235)),(x-3,y-3));c.alpha_composite(g,(x,y));c.convert('RGB').save(f'{O}/r_k{k:02d}.jpg',quality=92)
  return c
GUARD_={'k10':'逆小突','k09':'面袈胴'}
P=dict(e.split('=') for e in os.environ.get('P','').split(',') if e)
f_=lambda k,d: float(P.get(k,d))
for k in [4,5,6,7]:
  s,i,n,sub,t,sp=K[k];save(k,place(acell(s,i),.85,.2,0),n,sub,t,sp,'reach')
s,i,n,sub,t,sp=K[8];save(8,place(acell(s,i),.85,.2,f_('tsuki',.08)),n,sub,t,sp,'reach')     # 突き：少し上へ
s,i,n,sub,t,sp=K[15];save(15,place(acell(s,i),f_('back_s',.92),.5,-f_('back_d',.0)),n,sub,t,sp)  # 後ろへ：少し下へ
s,i,n,sub,t,sp=K[10];save(10,place(acell(s,i),f_('parry',.85),.5,0),n,sub,t,sp,'guard')       # 払う：少し小さく
# 踏み込む（k34）：Gemini の札の絵から人物の所だけ切り出して、ほかの札と同じ作りで置き直す。帯は今の札から写す
fa=Image.open('art/card_fumi_gemini_src.jpg').convert('RGB').crop((240,620,1240,1990));fa=lift(fa)
fw,fh=fa.size;cw=int(fh*3/4);cv0=Image.new('RGB',(max(cw,fw),fh),(255,255,255));cv0.paste(fa,((max(cw,fw)-fw)//2,0))
c=action(place(cv0,f_('fumi',.85),.35,f_('fumi_y',.12)),'踏み込む','',1,3).resize((240,348),Image.LANCZOS)
old=Image.open('cards/k34.jpg').convert('RGB');c.paste(old.crop((10,266,176,320)),(10,266));c.save(f"{O}/k34.jpg",quality=88)
# 移動・向き（後ろへ以外）：少し小さく
MS=f_('move',.88)
for k,sp in [(13,3),(14,None),(16,None),(17,None),(26,None),(31,4),(32,4)]:
  s,i,n,sub,t,sp0=K[k];save(k,place(acell(s,i),MS,.5,0),n,sub,t,sp if sp else sp0)
# 息を整える・受け止める：少し小さく
s_,i_,n_,sub_,t_,sp_=K[20];save(20,place(acell(s_,i_),f_('iki',.88),.5,0),n_,sub_,t_,sp_)
s_,i_,n_,sub_,t_,sp_=K[9];save(9,place(acell(s_,i_),f_('uke',.88),.5,0),n_,sub_,t_,sp_,'guard')
# 袈裟：ダルマさんの絵に差し替え
if os.path.exists('src/gemini/kesa_v513.jpg'):
  ka=Image.open('src/gemini/kesa_v513.jpg').convert('RGB');CW=int(f_('kw',1568));ch=int(CW*4/3);ka=lift(ka.crop((0,2352-int(f_('kb',90))-ch,CW,2352-int(f_('kb',90)))))
  s_,i_,n_,sub_,t_,sp_=K[4];save(4,place(ka,f_('kesa',1.0),.0,0),n_,sub_,t_,sp_,'reach')
# 特別札：人物を少し小さく
spsrc=open('tools/build_cards_sp.py',encoding='utf-8').read()
SP=eval(spsrc[spsrc.index('SP = ['):spsrc.index('GS = G')].split('=',1)[1])
GSI=Image.open(G+'special_cards.jpg').convert('RGB') if os.path.exists(G+'special_cards.jpg') else None
exec(spsrc[spsrc.index('def scell'):spsrc.index('os.makedirs(OUT2')])
SS=f_('sp',.85)
for j,(key,n,sub,t,sp,alt) in enumerate(SP):
  one=G+f'special_{key}.jpg'
  art=lift(Image.open(one).convert('RGB')) if os.path.exists(one) else scell(j)
  c=action(place(art,f_('sp_'+key,SS),.5,0),n,sub,t,sp);d=ImageDraw.Draw(c);d.rounded_rectangle((30,470,110,550),10,fill=INK);d.text((70,478),'特',font=f(56),fill=CRM,anchor='ma')
  c=c.resize((240,348),Image.LANCZOS);c.save(f'{O}/s_{key}.jpg',quality=88)
  g=None
  if f's_{key}' in JOBS: g=diagram(JOBS[f's_{key}'])
  elif key=='mikiri': g=chips('面袈逆胴小突')
  if g is not None:
    c=c.convert('RGBA');x,y=18,96;c.alpha_composite(Image.new('RGBA',(g.width+6,g.height+6),(255,255,255,235)),(x-3,y-3));c.alpha_composite(g,(x,y));c.convert('RGB').save(f'{O}/r_s_{key}.jpg',quality=92)

# 白い地で、面・構え3枚・刀を取るも作る
from PIL import Image as _I
s_,i_,n_,sub_,t_,sp_=K[3];ma=lift(_I.open('src/gemini/men_v512.jpg').convert('RGB').crop((0,152,270,512)));save(3,ma,n_,sub_,t_,sp_,'reach')
for k in [0,1,2,19]:
  s_,i_,n_,sub_,t_,sp_=K[k];save(k,acell(s_,i_),n_,sub_,t_,sp_)
