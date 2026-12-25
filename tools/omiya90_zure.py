# Gemini の絵と下絵のずれを測る。python3 tools/omiya90_zure.py 絵 下絵 （単位は図面の座標。1マス＝36）
import cv2,numpy as np,sys
a,b=[cv2.imread(f) for f in sys.argv[1:3]];print(a.shape,b.shape);W,H=(1248,832) if b.shape[1]>b.shape[0] else (832,1248);k=(850 if W>H else 562)/W;a=cv2.resize(a,(W,H));b=cv2.resize(b,(W,H))
e=lambda i:cv2.GaussianBlur(np.abs(cv2.Laplacian(cv2.GaussianBlur(cv2.cvtColor(i,6),(3,3),0),cv2.CV_32F)),(5,5),0);A,B=e(a),e(b);h=cv2.createHanningWindow((208,208),cv2.CV_32F)
for y in range(0,H,208):print('  '.join('%+.1f,%+.1f(%.2f)'%(d[0]*k,d[1]*k,s) for d,s in (cv2.phaseCorrelate(A[y:y+208,x:x+208],B[y:y+208,x:x+208],h) for x in range(0,W,208))))
