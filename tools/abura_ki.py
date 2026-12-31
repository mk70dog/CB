# 油小路に木を植える（紅葉 momiji4 か銀杏 icho4）。夜の暗さにして駕籠・筵を描いたあとの b16.jpg に使う。python3 tools/abura_ki.py 元 出力 momiji4
import sys; from PIL import Image; import sakura
KI = [(18, 10), (12, 11), (2, 27), (12, 53), (18, 50)] # 列・段。通りの端だけ（2026-12-31 の案）
LAMPS = [(m * 40, r * 40, 78) for m, r in ((11.95, 14.4), (9.55, 21.95), (17.45, 28.45), (11.95, 36), (16.85, 6.4), (16.85, 41))]
SET = {'momiji4': (((120, 34, 28), (150, 58, 34), (92, 26, 28)), (.50, .47, .55)), 'icho4': (((150, 122, 58), (128, 100, 46), (168, 140, 76)), (.52, .52, .55))}
def run(im, k): P = im.width / 1138; leaf, dim = SET[k]; return sakura.plant(im, KI, 0, 0, P, dim, 11, 104, k, leaf, 150, LAMPS)
if __name__ == '__main__': a = sys.argv; run(Image.open(a[1]).convert('RGB'), a[3]).save(a[2], quality=88)
