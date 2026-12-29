# 長屋の盤 b22.jpg を夜らしくする：python3 tools/yoru_nagaya.py もと 出す先 ア|イ|ウ
# 灯りの届かない所は、色を落として青く暗く。灯り（6つ）のまわりは暖かく残す。家の中の灯りは部屋の外へ、表の灯りは家の中へ入れない
import sys, cv2, numpy as np
LV = {'ア': (.74, 1.25, .30, 1.0), 'イ': (.54, 1.1, .45, 1.0), 'ウ': (.36, .95, .55, 1.04)}  # 暗さ・灯りの広さ・色を落とす割合・灯りの強さ
LAMP = [(536, 139, 190, 'o'), (537, 308, 170, 'o'), (435, 928, 170, 'o'), (394, 1162, 210, 'o'), (620, 573, 170, (553, 441, 735, 751)), (354, 728, 165, (240, 598, 420, 751))]
BLD = [(238, 284, 422, 1062), (552, 284, 737, 1062)]  # 幅900で測った所
def run(a, b, k):
    lv, rr, ds, pw = LV[k]; i = cv2.imread(a).astype(np.float32); h, w = i.shape[:2]; s = w / 900; Y, X = np.mgrid[0:h, 0:w].astype(np.float32) / s
    m = np.zeros((h, w), np.float32)
    for x, y, r, z in LAMP:
        d = np.hypot(X - x, Y - y) / (r * rr); q = np.clip(1 - d, 0, 1); q = q * q * (3 - 2 * q); q = np.minimum(q * 1.35, 1); c = np.zeros((h, w), np.float32)
        if z == 'o':
            c[:] = 1
            for x0, y0, x1, y1 in BLD: c[int(y0 * s):int(y1 * s), int(x0 * s):int(x1 * s)] = 0
        else: x0, y0, x1, y1 = z; c[int(y0 * s):int(y1 * s), int(x0 * s):int(x1 * s)] = 1
        m = np.maximum(m, q * cv2.GaussianBlur(c, (0, 0), 2.2 * s))
    m = m[..., None]; g = i.mean(axis=2, keepdims=True); n = (g * ds + i * (1 - ds)) * lv * np.array([1.2, .97, .80], np.float32) + np.array([7, 3, 1], np.float32)
    o = n * (1 - m) + i * pw * np.array([.93, 1, 1.03], np.float32) * m
    cv2.imwrite(b, np.clip(o, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 86])
if __name__ == '__main__': run(*sys.argv[1:4])
