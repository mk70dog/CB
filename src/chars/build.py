from PIL import Image
import base64,io,subprocess,json
src=[Image.open(f'/mnt/user-data/uploads/{f}-image.jpg').convert('RGB') for f in ['4ad27b87','e1fbf690']]
def cell(k):
  im=src[k//12];r,c=(k%12)//4,k%4;x0=10+c*533+14;y0=[10,650,1290][r]+14
  b=io.BytesIO();im.crop((x0,y0,x0+484,y0+592)).save(b,'JPEG',quality=85);return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
VB={'上段':'105 110','中段':'120 115','下段':'110 115','取':'170 235','待':'105 110','突':'130 150'}
PORT=Image.open('/mnt/user-data/uploads/d0b32f8e-image.jpg').convert('RGB')
def pcell(k):
  xs=[32,608,1185,1761];x0=xs[k%4]+8;y0=xs[k//4]+8
  b=io.BytesIO();PORT.crop((x0,y0,x0+528,y0+528)).save(b,'JPEG',quality=86);return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
ART={'上段':cell(0),'中段':cell(1),'下段':cell(2),'取':cell(19),'待':cell(20),'突':cell(8)}
SIDE={'tosa':('土佐・海援隊','#2f5d74'),'mima':('京都見廻組','#22252b'),'omi':('近江屋','#7a5232')}
#名前,よみ,陣営,攻,守,胆,RX,指揮,技能[両,片,組,二],流派,得意,武器,特記,絵
P=[('坂本龍馬','さかもと りょうま','tosa',5,4,8,2,0,['0','0','0','×'],'北辰一刀流','速い剣：同じセグメントの先を取る判定＋1','打刀（床の間）・短筒','この夜は風邪で、刀は床の間にある','取'),
('中岡慎太郎','なかおか しんたろう','tosa',4,4,8,2,0,['0','0','0','×'],'（流派は調べ中）','粘り：胆力判定に＋1','打刀（屏風の陰）','刀は屏風の陰にある','取'),
('山田藤吉','やまだ とうきち','tosa',2,3,7,3,0,['−2','−1','+2','×'],'—','組討＋2：組みついて刀を奪える','素手','龍馬の従僕。取次に出る','待'),
('佐々木只三郎','ささき たださぶろう','mima',6,5,9,1,-1,['0','+1','0','×'],'神道精武流（伝）','小太刀の名手：屋内で守備＋1','打刀・小太刀','見廻組の指揮官','中段'),
('今井信郎','いまい のぶお','mima',6,4,8,1,0,['+1','0','0','×'],'直心影流（伝）','打ち込み：気を使う斬りに攻撃＋1','打刀','','上段'),
('桂早之助','かつら はやのすけ','mima',6,4,8,1,0,['0','+1','0','×'],'西岡是心流（伝）','小太刀：天井・鴨居の不利なし','小太刀','','突'),
('渡辺篤','わたなべ あつし','mima',5,4,8,2,0,['0','0','0','×'],'（流派は調べ中）','—','打刀','','中段'),
('高橋安次郎','たかはし やすじろう','mima',4,4,7,2,0,['0','0','0','×'],'（流派は調べ中）','—','打刀','','下段'),
('土肥仲蔵','どい ちゅうぞう','mima',3,3,7,3,0,['0','0','0','×'],'（流派は調べ中）','—','打刀','見張り役','中段'),
('桜井大三郎','さくらい だいざぶろう','mima',3,3,7,3,0,['0','0','0','×'],'（流派は調べ中）','—','打刀','見張り役','下段'),
('井口新助','いぐち しんすけ','omi',1,1,6,0,0,['×','×','0','×'],'—','裏口から土佐藩邸へ走れる','素手','近江屋の主人','待'),
('峰吉','みねきち','omi',1,1,6,0,0,['×','×','0','×'],'—','身軽：走る速さ＋1','素手','使いに出ている','待')]
F='font-family="Noto Serif CJK JP,serif"';N='font-family="Liberation Sans,Arial"'
kan='〇一二三四五六七八九'
def fig(c,arm=True):  # 真上から見た墨の人物
  return f'<ellipse cx="0" cy="5" rx="15" ry="9" fill="{c}" stroke="#1a140c" stroke-width="1.6"/><circle cx="0" cy="3" r="6.5" fill="#1a140c"/><path d="M0 -3 l0 -5" stroke="#1a140c" stroke-width="3" stroke-linecap="round"/>'+('<path d="M8 1 L12 -24" stroke="#1a140c" stroke-width="3.4" stroke-linecap="round"/><path d="M8 1 L12 -24" stroke="#d9dde0" stroke-width="1.2"/>' if arm else '')
def counter(p,back=False):
  n,_,sd,a,d,m,rx,ld=p[:8];name,c=SIDE[sd]
  s=f'<rect x="-40" y="-40" width="80" height="80" rx="4" fill="#efe2c2"/>'
  sp=SIL[P.index(p) if p in P else 0];sw=min(sp[1]*58/sp[2],56);sh=58*sw/(sp[1]*58/sp[2])
  s+=f'<image href="{sp[0]}" x="{8-sw/2}" y="{21-sh}" width="{sw}" height="{sh}" opacity="{.35 if back else 1}"/>'
  if back: s+=f'<rect x="-40" y="-40" width="80" height="80" rx="4" fill="#a3201a" opacity=".10"/>'
  s+=f'<rect x="-40" y="-40" width="80" height="80" rx="4" fill="none" stroke="#6b4a2c" stroke-width="2.4"/><rect x="-36" y="-36" width="72" height="72" fill="none" stroke="#a3201a" stroke-width="1.1"/>'
  fs=11 if len(n)<=4 else (9 if len(n)<=5 else 8)
  s+=f'<rect x="-36" y="-36" width="15" height="58" fill="{c}"/><text x="-28.5" y="-32" {F} font-size="{fs}" font-weight="900" fill="#f6efe0" writing-mode="vertical-rl" textLength="{min(54,len(n)*fs*1.05)}" lengthAdjust="spacingAndGlyphs">{n}</text>'
  s+=f'<path d="M40 -6 L47 0 L40 6Z" fill="#a3201a" stroke="#6b4a2c" stroke-width=".8"/>'
  if back:
    s+=f'<rect x="-6" y="-18" width="28" height="28" rx="3" fill="#b3261e"/><text x="8" y="3" text-anchor="middle" {F} font-size="20" font-weight="900" fill="#f6e9d0">崩</text>'
    s+=f'<rect x="-36" y="22" width="72" height="14" fill="#efe2c2" opacity=".9"/><text y="33" text-anchor="middle" {F} font-size="11" font-weight="900" fill="#a3201a">胆力 {kan[m-2]}</text>'
  else:
    if rx: s+=f'<circle cx="27" cy="-26" r="8" fill="#efe2c2" stroke="#b3261e" stroke-width="1.5"/><text x="27" y="-22.5" text-anchor="middle" {F} font-size="10" font-weight="900" fill="#b3261e">{"〇一二三"[rx]}</text>'
    if ld: s+=f'<rect x="-18" y="-34" width="15" height="12" rx="2" fill="#b3261e"/><text x="-10.5" y="-25" text-anchor="middle" {N} font-size="9" font-weight="700" fill="#fff">{ld}</text>'
    s+=f'<rect x="-36" y="22" width="72" height="14" fill="#efe2c2" opacity=".92"/><text y="33.5" text-anchor="middle" {F} font-size="13" font-weight="900" fill="#1a140c">{kan[a]}・{kan[d]}・{kan[m]}</text>'
  return s
def card(p):
  n,yomi,sd,a,d,m,rx,ld,sk,ryu,tok,wpn,note,art=p;side,c=SIDE[sd];W,H=630,880
  s=f'<defs><filter id="bl"><feGaussianBlur stdDeviation="16"/></filter><mask id="mk"><rect x="30" y="150" width="270" height="300" fill="#fff" filter="url(#bl)"/></mask></defs>'
  s+=f'<rect width="{W}" height="{H}" rx="14" fill="#efe2c2"/>'
  s+=f'<image href="{ART[art]}" x="0" y="130" width="330" height="330" mask="url(#mk)" style="mix-blend-mode:multiply"/>'
  s+=f'<rect x="6" y="6" width="{W-12}" height="{H-12}" rx="12" fill="none" stroke="#6b4a2c" stroke-width="5"/><rect x="22" y="22" width="{W-44}" height="{H-44}" rx="4" fill="none" stroke="#a3201a" stroke-width="3"/><rect x="30" y="30" width="{W-60}" height="{H-60}" fill="none" stroke="#a3201a" stroke-width="1.2"/>'
  s+=f'<rect x="30" y="30" width="{W-60}" height="20" fill="{c}"/>'
  s+=f'<text x="562" y="82" {F} font-size="{56 if len(n)<=4 else 48}" font-weight="900" fill="#1a140c" writing-mode="vertical-rl">{n}</text>'
  s+=f'<text x="500" y="86" {F} font-size="17" fill="#6b4a2c" writing-mode="vertical-rl">{yomi}</text>'
  s+=f'<text x="50" y="86" {F} font-size="20" font-weight="700" fill="{c}">{side}</text>'
  # 能力（朱の印）
  for j,(l,v) in enumerate([('攻撃',a),('守備',d),('胆力',m)]):
    x=320+j*0; y=110+j*92
    s+=f'<g transform="translate(330 {y})"><rect width="84" height="84" rx="6" fill="#b3261e"/><text x="42" y="28" text-anchor="middle" {F} font-size="20" fill="#f6e9d0">{l}</text><text x="42" y="70" text-anchor="middle" {F} font-size="40" font-weight="900" fill="#f6e9d0">{kan[v]}</text></g>'
  s+=f'<text x="372" y="404" text-anchor="middle" {F} font-size="14" fill="#6b4a2c">崩れると{kan[m-2]}</text>'
  s+=f'<g transform="translate(330 418)"><circle cx="42" cy="38" r="36" fill="#efe2c2" stroke="#b3261e" stroke-width="4"/><text x="42" y="32" text-anchor="middle" {F} font-size="16" fill="#b3261e">反応</text><text x="42" y="62" text-anchor="middle" {F} font-size="26" font-weight="900" fill="#b3261e">{"RX"+str(rx) if rx else "なし"}</text></g>'
  if ld: s+=f'<g transform="translate(430 430)"><rect width="66" height="56" rx="6" fill="none" stroke="#b3261e" stroke-width="3"/><text x="33" y="22" text-anchor="middle" {F} font-size="15" fill="#b3261e">指揮</text><text x="33" y="48" text-anchor="middle" {N} font-size="22" font-weight="700" fill="#b3261e">{ld}</text></g>'
  # 下段
  y0=512; s+=f'<line x1="46" y1="{y0}" x2="{W-46}" y2="{y0}" stroke="#a3201a" stroke-width="1.2"/>'
  for j,l in enumerate(['両手','片手','組討','二刀']):
    x=50+j*134;s+=f'<text x="{x}" y="{y0+36}" {F} font-size="19" font-weight="700" fill="#1a140c">{l}</text><text x="{x+100}" y="{y0+37}" text-anchor="end" {F} font-size="22" font-weight="900" fill="{"#a3201a" if sk[j]=="×" else "#1a140c"}">{sk[j]}</text>'
  rows=[('流派',ryu),('得意',tok),('武器',wpn)]+([('特記',note)] if note else [])
  for j,(l,v) in enumerate(rows):
    y=y0+76+j*40;s+=f'<text x="50" y="{y}" {F} font-size="18" font-weight="900" fill="#a3201a">{l}</text><text x="104" y="{y}" {F} font-size="18" fill="#1a140c">{v}</text>'
  yw=y0+76+len(rows)*40+8
  s+=f'<text x="50" y="{yw+22}" {F} font-size="18" font-weight="900" fill="#a3201a">傷</text>'
  for j,t in enumerate(['軽','軽','重','瀕']): s+=f'<rect x="{104+j*62}" y="{yw}" width="52" height="32" rx="4" fill="none" stroke="#a3201a" stroke-width="2"/><text x="{130+j*62}" y="{yw+23}" text-anchor="middle" {F} font-size="16" fill="#a3201a">{t}</text>'
  s+=f'<g transform="translate({W-110} {yw-26}) scale(.95)">{counter(p)}</g>'
  return s
for i,p in enumerate(P):
  ART['p%d'%i]=pcell(i);VB['p%d'%i]='110 60'
P=[p[:13]+('p%d'%i,) for i,p in enumerate(P)]
SIL=[]
for i in range(12):
  im=Image.open(f'sil{i:02d}.png');w,h=im.size;sc=min(50/h,62/w);bb=io.BytesIO();im.save(bb,'PNG');SIL.append(('data:image/png;base64,'+base64.b64encode(bb.getvalue()).decode(),w*sc,h*sc))
files=[]
for i,p in enumerate(P):
  open(f'k{i:02d}.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="630" height="880" viewBox="0 0 630 880">{card(p)}</svg>');files.append(f'k{i:02d}')
# カウンターシート（表と裏）
cs=''
for i,p in enumerate(P):
  x=60+(i%6)*200;y=80+(i//6)*115
  cs+=f'<g transform="translate({x} {y})">{counter(p)}</g><g transform="translate({x+90} {y})">{counter(p,True)}</g>'
cs=f'<rect width="100%" height="100%" fill="#e9e2d2"/><text x="20" y="22" {F} font-size="16" font-weight="900">近江屋事件 カウンター（表・裏）</text>'+cs
open('counters.svg','w').write(f'<svg xmlns="http://www.w3.org/2000/svg" width="1220" height="300" viewBox="0 0 1220 300">{cs}</svg>');files.append('counters')
subprocess.run(['python3','shot.py']+files,check=True)
W=4;cw,ch=630,880;sh=Image.new('RGB',(W*cw+5*20,3*ch+4*20),'#2a241c')
for i in range(12):sh.paste(Image.open(f'k{i:02d}.png').convert('RGB').resize((cw,ch)),(20+(i%W)*(cw+20),20+(i//W)*(ch+20)))
sh.save('/home/claude/sumiya/character_cards_omiya.jpg',quality=88);sh.resize((sh.width//3,sh.height//3)).save('/tmp/ks.png')
Image.open('k00.png').save('/tmp/k0.png')
