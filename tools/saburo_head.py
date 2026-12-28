# v801：シナリオの絵の母屋木三朗の顔を、剣客札（art/hosoya_color_src.jpg）の顔に合わせる。python3 tools/saburo_head.py 場面 届いた絵 出す絵
import sys, os
import numpy as np, cv2
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
# 1932 四方で見た場所：頭のまん中 x・月代の上 y・あごの下 y・倍率、もとの髷の箱
POS = {'sannin': (1337, 690, 844, .372, (1262, 668, 1350, 712)), 'kadowakashi': (1001, 995, 1109, .28, (945, 980, 1060, 1062)), 'dochu': (657, 498, 634, .325, (640, 478, 716, 540)),
       'futatsu': (1081, 718, 813, .232, (1046, 706, 1090, 770)), 'oshigari': (1709, 748, 851, .25, (1692, 730, 1752, 764))}
S = cv2.imread('art/hosoya_color_src.jpg')
PO = np.array([(722, 500), (770, 498), (790, 485), (815, 485), (885, 455), (935, 465), (950, 480), (948, 500), (1000, 518), (1040, 552), (1075, 590), (1090, 650), (1082, 705), (1080, 760), (1066, 800), (1058, 830), (1035, 885), (1012, 922), (985, 948), (955, 962), (920, 957), (885, 948), (855, 941), (830, 924), (797, 887), (783, 852), (772, 822), (750, 828), (730, 812), (708, 755), (708, 700), (722, 685), (714, 640), (728, 580), (745, 560), (722, 545)], np.int32)
CH = np.array([(1034, 885), (1012, 921), (985, 946), (955, 960), (920, 955), (885, 946), (855, 939), (830, 922)], np.int32)
def head():
  m = np.zeros(S.shape[:2], np.uint8); cv2.fillPoly(m, [PO], 255, cv2.LINE_AA); im = S.copy()
  w = (S.min(2) > 226).astype(np.uint8); g = cv2.copyMakeBorder(w, 1, 1, 1, 1, cv2.BORDER_CONSTANT, value=1); _, lb = cv2.connectedComponents(g, connectivity=4); m[lb[1:-1, 1:-1] == lb[5, 5]] = 0  # 外の白を抜く
  cv2.polylines(im, [CH], False, (14, 18, 22), 7, cv2.LINE_AA); return im, m
def put(k, src, out):
  a = cv2.imread(src); a = cv2.resize(a, (1932, 1932), interpolation=cv2.INTER_AREA if a.shape[0] > 1932 else cv2.INTER_CUBIC); cx, ty, by, sc, kn = POS[k]; H, W = a.shape[:2]
  im, m = head(); T = np.float32([[sc, 0, cx - 899 * sc], [0, sc, by - 957 * sc]]); s = cv2.GaussianBlur(im, (0, 0), .32 / sc); q = cv2.GaussianBlur(m, (0, 0), .32 / sc)
  hd = cv2.warpAffine(s, T, (W, H), flags=cv2.INTER_LINEAR).astype(np.float32); al = cv2.warpAffine(q, T, (W, H), flags=cv2.INTER_LINEAR).astype(np.float32) / 255
  h = by - ty; old = np.zeros((H, W), np.uint8); cv2.ellipse(old, (cx, (ty + by) // 2), (round(h * .5), round(h * .56)), 0, 0, 360, 255, -1); old[round(by - h * .22):] = 0; cv2.rectangle(old, kn[:2], kn[2:], 255, -1)
  if k == 'oshigari': cv2.rectangle(old, (1672, 822), (1692, 850), 255, -1)  # もとの耳の跡
  fc = np.zeros((H, W), np.uint8); cv2.ellipse(fc, (cx, (ty + by) // 2), (round(h * .28), round(h * .36)), 0, 0, 360, 255, -1); f = fc > 0
  med = lambda p: np.array([np.percentile(p[f][:, c], 65) for c in range(3)]); g = np.clip(med(a) / med(hd), .35, 1.05); hd *= g * np.array({'kadowakashi': (.95, 1.02, 1.08), 'futatsu': (.9, 1., 1.08)}.get(k, (1, 1, 1)))  # 肌の明るさと色を、その場の明かりに合わせる
  old[al > .5] = 0; bg = cv2.inpaint(a, cv2.dilate(old, np.ones((3, 3), np.uint8)), 5, cv2.INPAINT_TELEA).astype(np.float32); al = al[..., None]
  cv2.imwrite(out, np.clip(bg * (1 - al) + hd * al, 0, 255).astype(np.uint8), [1, 94])
if __name__ == '__main__': put(*sys.argv[1:4])
