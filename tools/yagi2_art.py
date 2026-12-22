# 八木邸（新）の絵：Gemini の絵（2:3＝マス目の外わく 190×285mm）を盤の大きさに。python3 tools/yagi2_art.py
from PIL import Image,ImageEnhance
import numpy as np
im=Image.open('art/yagi2_gemini_src.jpg').convert('RGB')
k=4;x0,y0,w,h=4.5,7.72,342,513 # 盤の座標で絵の置き場所
a=np.asarray(im.resize((round(w*k),round(h*k)),Image.LANCZOS));L,T=round(x0*k),round(y0*k);W,H=351*k,528*k
a=np.pad(a,((T,max(0,H-T-a.shape[0])),(L,max(0,W-L-a.shape[1])),(0,0)),mode='edge')[:H,:W]
Image.fromarray(a).save('b19.jpg',quality=88,optimize=True)
