import subprocess,sys,json
from PIL import Image,ImageDraw
U='/mnt/user-data/uploads/'
L=json.load(open(sys.argv[1]))
s=open('tools/face_fit.py').read()
import re
for f,n,k,cx,cy,sz in L:
    import glob; im=Image.open(glob.glob(U+f+'-image.*')[0]).convert('RGB'); assert abs(im.size[0]*4-im.size[1]*3)<8,im.size
    if im.size!=(1728,2304): im=im.resize((1728,2304),Image.LANCZOS)  # 小さい絵は広げて、箱の座標をそろえる
    im.save(f'art/{n}_color_src.jpg',quality=92)
    s=re.sub(rf"'{n}_color': \([^)]*\), ",'',s); s=s.replace("MANUAL = {",f"MANUAL = {{'{n}_color': ({cx}, {cy}, {sz}), ",1)
open('tools/face_fit.py','w').write(s)
for f,n,k,*_ in L:
    pt='p'+str(int(k[2:])) if k.startswith('om') else k
    subprocess.run(['python3','tools/put_portrait.py',f'art/{n}_color_src.jpg',f'pc/{k}.jpg',f'pt/{pt}.jpg','0','0','1','1','--washi'],check=True,stdout=subprocess.DEVNULL)
    subprocess.run(['python3','tools/whiten.py',f'pc/{k}.jpg',f'pt/{pt}.jpg'],check=True,stdout=subprocess.DEVNULL)
S=Image.new('RGB',(6*270,((len(L)+5)//6)*560),'white')
for i,(f,n,k,*_) in enumerate(L):
    x,y=i%6*270,i//6*560;pt='p'+str(int(k[2:])) if k.startswith('om') else k
    c=Image.open(f'pc/{k}.jpg');c.thumbnail((264,390));S.paste(c,(x,y))
    t=Image.open(f'pt/{pt}.jpg').resize((160,160));m=Image.new('L',(160,160),0);ImageDraw.Draw(m).ellipse((0,0,159,159),fill=255)
    ImageDraw.Draw(S).ellipse((x+48,y+388,x+212,y+552),fill=(180,40,30));S.paste(t,(x+50,y+390),m)
S.save('/tmp/batch.jpg')
