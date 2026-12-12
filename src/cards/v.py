from PIL import Image
import base64,io
cells=[]
for f in ['4ad27b87','e1fbf690']:
  im=Image.open(f'../gemini/action_art_'+{'4ad27b87':'A','e1fbf690':'B'}[f]+'.jpg').convert('RGB')
  for r in range(3):
    for c in range(4):
      x0=10+c*533+14;y0=[10,650,1290][r]+14
      cells.append(im.crop((x0,y0,x0+484,y0+592)))
def uri(i):
  b=io.BytesIO();cells[i].save(b,'JPEG',quality=80);return 'data:image/jpeg;base64,'+base64.b64encode(b.getvalue()).decode()
K='〇一二三四五'
F='font-family="Noto Serif CJK JP,serif"'
samples=[(4,'斬る','袈裟',2,3,'攻め'),(13,'前へ','すり足',1,4,'移動'),(18,'階段','用心して',3,4,'移動'),(10,'払う','',1,1,'受け')]
FR='''<rect width="400" height="580" rx="12" fill="#efe2c2"/>{img}<rect x="5" y="5" width="390" height="570" rx="10" fill="none" stroke="#6b4a2c" stroke-width="4"/><rect x="18" y="18" width="364" height="544" rx="4" fill="none" stroke="#a3201a" stroke-width="2.6"/>'''
DEF='<defs><filter id="bl"><feGaussianBlur stdDeviation="14"/></filter><mask id="mk"><rect x="{mx}" y="{my}" width="{mw}" height="{mh}" fill="#fff" filter="url(#bl)"/></mask></defs>'
def img(i,x,y,w,h,m): return f'<image href="{uri(i)}" x="{x}" y="{y}" width="{w}" height="{h}" preserveAspectRatio="xMidYMid slice" mask="url(#mk)" style="mix-blend-mode:multiply"/>', DEF.format(mx=m[0],my=m[1],mw=m[2],mh=m[3])
def A(i,n,sub,t,sp,k):  # 縦書きを太く大きく・印を大きく
  im,d=img(i,0,70,320,400,(20,90,280,360))
  fs=96 if len(n)<=2 else 80
  s=d+FR.format(img=im)
  s+=f'<text x="330" y="48" {F} font-size="{fs}" font-weight="900" fill="#14100b" writing-mode="vertical-rl" stroke="#efe2c2" stroke-width="10" paint-order="stroke">{n}</text>'
  if sub: s+=f'<text x="240" y="54" {F} font-size="{52 if len(sub)<=3 else 44}" font-weight="900" fill="#a3201a" writing-mode="vertical-rl" stroke="#efe2c2" stroke-width="8" paint-order="stroke">{sub}</text>'
  s+=f'<g transform="translate(30 440)"><rect width="110" height="110" rx="8" fill="#a3201a"/><text x="55" y="34" text-anchor="middle" {F} font-size="28" fill="#f6e9d0">時</text><text x="55" y="98" text-anchor="middle" {F} font-size="66" font-weight="900" fill="#fff">{K[t]}</text></g>'
  s+=f'<g transform="translate(155 440)"><circle cx="55" cy="55" r="52" fill="#efe2c2" stroke="#a3201a" stroke-width="7"/><text x="55" y="34" text-anchor="middle" {F} font-size="28" fill="#a3201a">速</text><text x="55" y="98" text-anchor="middle" {F} font-size="66" font-weight="900" fill="#a3201a">{K[sp]}</text></g>'
  return s
def B(i,n,sub,t,sp,k):  # 上に名前の帯（横書き）・下に数字の帯（算用数字）
  im,d=img(i,40,120,320,330,(50,130,300,310))
  s=d+FR.format(img=im)
  s+=f'<rect x="18" y="18" width="364" height="110" fill="#1c1712"/><text x="200" y="{86 if not sub else 80}" text-anchor="middle" {F} font-size="{76 if len(n)<=2 else 64}" font-weight="900" fill="#f6e9d0">{n}</text>'
  if sub: s+=f'<text x="200" y="164" text-anchor="middle" {F} font-size="44" font-weight="900" fill="#a3201a" stroke="#efe2c2" stroke-width="7" paint-order="stroke">{sub}</text>'
  s+=f'<rect x="18" y="452" width="364" height="110" fill="#a3201a"/><line x1="200" y1="462" x2="200" y2="552" stroke="#f6e9d0" stroke-width="3"/>'
  s+=f'<text x="70" y="528" text-anchor="middle" {F} font-size="40" font-weight="900" fill="#f6e9d0">時</text><text x="145" y="540" text-anchor="middle" font-family="DejaVu Serif" font-size="92" font-weight="900" fill="#fff">{t}</text>'
  s+=f'<text x="255" y="528" text-anchor="middle" {F} font-size="40" font-weight="900" fill="#f6e9d0">速</text><text x="330" y="540" text-anchor="middle" font-family="DejaVu Serif" font-size="92" font-weight="900" fill="#fff">{sp}</text>'
  return s
def C(i,n,sub,t,sp,k):  # トランプ式：左上に時間、右下に速さ、名前は右に縦で大きく
  im,d=img(i,10,60,330,440,(30,80,290,400))
  s=d+FR.format(img=im)
  s+=f'<g transform="translate(30 30)"><rect width="104" height="124" rx="8" fill="#a3201a"/><text x="52" y="34" text-anchor="middle" {F} font-size="30" font-weight="900" fill="#f6e9d0">時</text><text x="52" y="112" text-anchor="middle" font-family="DejaVu Serif" font-size="86" font-weight="900" fill="#fff">{t}</text></g>'
  s+=f'<g transform="translate(266 426)"><rect width="104" height="124" rx="52" fill="#efe2c2" stroke="#a3201a" stroke-width="7"/><text x="52" y="38" text-anchor="middle" {F} font-size="30" font-weight="900" fill="#a3201a">速</text><text x="52" y="112" text-anchor="middle" font-family="DejaVu Serif" font-size="80" font-weight="900" fill="#a3201a">{sp}</text></g>'
  fs=92 if len(n)<=2 else 78
  s+=f'<text x="326" y="44" {F} font-size="{fs}" font-weight="900" fill="#14100b" writing-mode="vertical-rl" stroke="#efe2c2" stroke-width="10" paint-order="stroke">{n}</text>'
  if sub: s+=f'<text x="60" y="560" {F} font-size="{50 if len(sub)<=3 else 42}" font-weight="900" fill="#a3201a" stroke="#efe2c2" stroke-width="8" paint-order="stroke">{sub}</text>'
  return s
html='<html><body style="margin:0;background:#2a241c;font-family:Noto Serif CJK JP,serif;color:#efe2c2;padding:16px">'
for name,fn,desc in [('A','A','縦書きを太く大きく・印を大きく（漢数字のまま）'),('B','B','上に名前の帯・下に数字の帯（算用数字）'),('C','C','トランプ式：左上に時間・右下に速さ（算用数字）')]:
  html+=f'<h2 style="margin:14px 0 6px;font-size:22px">{name}　{desc}</h2><div style="display:flex;gap:14px;align-items:flex-end">'
  for smp in samples:
    sv='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 580" width="{w}" height="{h}">'+globals()[fn](*smp)+'</svg>'
    html+=sv.format(w=150,h=217)
  html+='<div style="width:20px"></div><div style="font-size:13px">実際の手札の大きさ→</div>'
  for smp in samples[:2]:
    html+=('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 580" width="{w}" height="{h}">'+globals()[fn](*smp)+'</svg>').format(w=92,h=133)
  html+='</div>'
html+='</body></html>'
open('s.html','w').write(html)
