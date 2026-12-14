import re, ast
from PIL import Image, ImageDraw, ImageFont
R='/home/claude/cb/'
def plist(path):
    s=open(path).read(); a=s.index('P = [' if 'P = [' in s else 'P=['); a=s.index('[',a)
    depth=0
    for i in range(a,len(s)):
        depth+= s[i]=='['; depth-= s[i]==']'
        if depth==0: return ast.literal_eval(s[a:i+1])
OM=plist(R+'src/chars/build.py'); SK=plist(R+'src/chars/build_sakurada.py')
FP='/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc'
RG='/tmp/smp60/font/ReggaeOne.ttf'
def fnt(sz,bold=True): return ImageFont.truetype(RG,int(sz*1.06))
SIDE={'tosa':'#2f5d74','mima':'#22252b','omi':'#7a5232'}
SIDEN_OM={'tosa':'土佐・海援隊','mima':'京都見廻組','omi':'近江屋'}
SIDEN_SK={'tosa':'水戸・薩摩の浪士','mima':'彦根藩（井伊家の行列）'}
BG=(239,226,194); INK=(26,20,12); RED=(163,32,26)
def fix(src,dst,p,sk):
    im=Image.open(src).convert('RGB'); d=ImageDraw.Draw(im); W=630
    n,yomi,sd,a,df,m,rx,ld,skl,ryu,tok,wpn,note=p[:13]
    rows=[('流派',ryu),('得意',tok),('武器',wpn)]+([('特記',note)] if (note or sk) else [])
    y0=512; yw=y0+76+len(rows)*40+8
    box=(W-132,yw-34,W-40,yw+60) if sk else (W-152,yw-66,W-60,yw+16); keep=im.crop(box)
    d.rectangle((40,y0+4,W-40,yw-4),fill=BG)
    # 技能の行
    for j,l in enumerate(['両手','片手','組討','二刀']):
        x=50+j*134; d.text((x,y0+12),l,font=fnt(24),fill=INK); v=skl[j]
        d.text((x+112,y0+10),v,font=fnt(27),fill=RED if v=='×' else INK,anchor='ra')
    # 流派など
    step=(yw-6-(y0+54))/len(rows)
    for j,(l,v) in enumerate(rows):
        y=y0+54+j*step; d.text((50,y),l,font=fnt(22),fill=RED)
        lim=(W-50-112) if j<len(rows)-(1 if sk else 2) else ((W-140-112) if sk else (W-156-112)); fs=23
        while fs>15 and d.textlength(v,font=fnt(fs,False))>lim: fs-=1
        d.text((112,y+(23-fs)/2),v,font=fnt(fs,False),fill=INK)
    im.paste(keep,box[:2])
    d.rectangle((526,52,596,470),fill=BG); d.rectangle((486,52,520,400),fill=BG)
    fsz=56 if len(n)<=4 else 48 if len(n)<=6 else 42; y=50
    for ch in n: d.text((565,y),ch,font=fnt(fsz),fill=INK,anchor='ma'); y+=fsz*1.02
    y=60
    for ch in yomi:
        if ch==' ': y+=8; continue
        d.text((503,y),ch,font=fnt(18),fill=(107,74,44),anchor='ma'); y+=19
    # 陣営の名
    sn=(SIDEN_SK if sk else SIDEN_OM)[sd]; d.rectangle((44,60,300,96),fill=BG); d.text((50,62),sn,font=fnt(24),fill=SIDE[sd])
    # 崩れると
    kan='〇一二三四五六七八九'; d.rectangle((332,392,414,414),fill=BG); d.text((373,394),'崩れると'+kan[max(m-2,0)],font=fnt(17),fill=(107,74,44),anchor='ma')
    im.save(dst,quality=88)
import sys
out=sys.argv[1]
for i,p in enumerate(OM): fix(f'/tmp/smp60/pc/orig/om{i:02d}.jpg',out+f'/om{i:02d}.jpg',p,False)
for i,p in enumerate(SK): fix(f'/tmp/smp60/pc/orig/sk{i:02d}.jpg',out+f'/sk{i:02d}.jpg',p,True)
print(len(OM),len(SK))
