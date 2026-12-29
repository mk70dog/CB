# 油小路の盤 b16.jpg をもっと夜らしく：python3 tools/yoru_abura.py もと 出す先 ア|イ|ウ。灯りの届かない所だけを、色を落として青く暗くする。行灯は tools/abura90_art.py の LP（部屋の中）・OL（通り）と同じ
import sys, cv2, numpy as np
LV = {'ア': (.72, .25), 'イ': (.54, .35), 'ウ': (.38, .45)}  # 暗さ・色を落とす割合
def lum(h, w):  # 灯りの届きぐあい 0〜1
    import abura90_cells as c
    LP = [(8.6, 14), (19.4, 15.9), (8, 33.4), (17.7, 31.7)]; OL = [(11.95, 14.4), (9.55, 21.95), (17.45, 28.45), (11.95, 36), (16.85, 6.4), (16.85, 41)]
    s = 4; hh, ww = h // s, w // s; k = c.W / ww; Y, X = np.mgrid[0:hh, 0:ww].astype(np.float32) * k; m = np.zeros((hh, ww), np.float32); g = lambda x, y, r: np.exp(-((X - x) ** 2 + (Y - y) ** 2) / (r * r))
    rm = [(c.X(z[2]), c.Y(z[3]), c.X(z[4]), c.Y(z[5])) for z in c.RM]; ins = np.zeros((hh, ww), np.float32); I = lambda t: ((X > t[0]) & (X < t[2]) & (Y > t[1]) & (Y < t[3])).astype(np.float32)
    for t in rm: ins = np.maximum(ins, I(t))
    for a, b in LP: x, y = a * 40, b * 40; t = next(t for t in rm if t[0] < x < t[2] and t[1] < y < t[3]); m = np.maximum(m, g(x, y, 92) * I(t))
    for a, b in OL: m = np.maximum(m, g(a * 40, b * 40, 92) * (1 - ins))
    return cv2.resize(cv2.blur(np.clip(m * 1.35, 0, 1), (3, 3)), (w, h), interpolation=cv2.INTER_LINEAR)[..., None]
def run(a, b, k, q=82):
    lv, ds = LV[k]; im = cv2.imread(a); h, w = im.shape[:2]; m = lum(h, w)
    for y in range(0, h, 512):
        s = slice(y, y + 512); i = im[s].astype(np.float32); g = i.mean(axis=2, keepdims=True); n = (g * ds + i * (1 - ds)) * lv * np.array([1.12, .98, .86], np.float32) + np.array([4, 2, 1], np.float32); im[s] = np.clip(n * (1 - m[s]) + i * m[s], 0, 255).astype(np.uint8)
    cv2.imwrite(b, im, [cv2.IMWRITE_JPEG_QUALITY, q])
if __name__ == '__main__': run(*sys.argv[1:4])
