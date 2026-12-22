# 近江屋の盤 b1・b2 を元の絵の細かさ（家の中 約1.9倍）で作り直す見本。/tmp/hi に出る。本体には入れていない
import re
from PIL import Image
import os;R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; os.makedirs('/tmp/hi',exist_ok=True)
def omi(py,o,b):
  s=open(R+'tools/'+py).read();ns={}
  for v in('IX0','LX0'):
    for l in s.split('\n'):
      if re.match(r'^(IX|IY|LX|LY)',l):exec(l.split('#')[0],ns)
  exec('\n'.join(l for l in s.split('\n') if l.startswith(('fx =','fy ='))),ns);fx,fy=ns['fx'],ns['fy']
  g=Image.open(R+'art/'+re.search(r"g = Image.open\(R \+ '(art/[^']+)'",s)[1][4:]).convert('RGB')
  m=re.search(r'^cx0, cy0, cx1, cy1 = ([\d, ]+)',s,re.M);c=[int(v) for v in m[1].split(',') if v.strip()]
  gain=(c[2]-c[0])/((fx(c[2])-fx(c[0]))*1.5);print(b,'建物の元は今の',round(gain,2),'倍')
  for kk,out in((1,'chk'),(gain,o)):
    K=1.5*kk;W,H=round(764*K),round(1331.33*K)
    base=Image.open(R+'art/omiya_surround_night_src.jpg').convert('RGB').resize((W,H),3)
    p=g.crop(c).resize((round((fx(c[2])-fx(c[0]))*K),round((fy(c[3])-fy(c[1]))*K)),3);base.paste(p,(round(fx(c[0])*K),round(fy(c[1])*K)))
    base.save(f'/tmp/hi/{out}.jpg',quality=88)
  import numpy as np
  a=np.asarray(Image.open(R+b)).astype(float);d=np.asarray(Image.open('/tmp/hi/chk.jpg').resize((1146,1997))).astype(float);print(' いまの盤との差',round(abs(a-d).mean(),2))
omi('omiya_gemini_1f2.py','b1','b1.jpg');omi('omiya_gemini_2f.py','b2','b2.jpg')
Image.open(R+'src/gemini/yagi_night_v469.jpg').convert('RGB').save('/tmp/hi/b4.jpg',quality=88)
