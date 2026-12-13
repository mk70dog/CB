# Gemini の部品の絵（src/gemini/parts_*.jpg）から parts/*.png を作る
import cv2, numpy as np

def mask_cut(c, mode):
    mn = c.min(axis=2).astype(np.float32)
    if mode == 'stall':  # 輪郭の内側を埋める（紙と影は除く）
        bg = np.median(c[:20, :20].reshape(-1, 3), axis=0)
        m = cv2.morphologyEx(((np.abs(c - bg).max(axis=2) > 45) * 255).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8))
    else:
        m = cv2.morphologyEx(((mn < 247) * 255).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8))
    cs, h = cv2.findContours(m, cv2.RETR_CCOMP, cv2.CHAIN_APPROX_SIMPLE)
    big = max(cv2.contourArea(k) for k in cs); f = np.zeros_like(m)
    for i, k in enumerate(cs):
        a, outer = cv2.contourArea(k), h[0][i][3] < 0
        if mode != 'tree' and outer and a > big * (.03 if mode == 'stall' else .01): cv2.drawContours(f, [k], -1, 255, -1)
        if mode == 'tree' and not outer and a < m.size * .002: cv2.drawContours(f, [k], -1, 255, -1)
    if mode == 'tree': f = np.maximum((np.clip((251 - mn) / 30, 0, 1) * 255).astype(np.uint8), f)
    al = cv2.GaussianBlur(f, (0, 0), 1.2 if mode == 'stall' else .8)
    x, y, w, hh = cv2.boundingRect((al > 40).astype(np.uint8))
    return c[y:y+hh, x:x+w], al[y:y+hh, x:x+w]

def fit(c, al, size):
    k = size / max(c.shape[:2]); wh = (int(c.shape[1] * k), int(c.shape[0] * k))
    return cv2.resize(c, wh, interpolation=cv2.INTER_AREA), cv2.resize(al, wh, interpolation=cv2.INTER_AREA)

def map_color(c):  # 屋台の色を地図の建物に合わせる
    hsv = cv2.cvtColor(c, cv2.COLOR_BGR2HSV).astype(np.float32); hsv[..., 1] *= .45; hsv[..., 2] *= .9
    o = cv2.cvtColor(np.clip(hsv, 0, 255).astype(np.uint8), cv2.COLOR_HSV2BGR).astype(np.float32)
    w = np.clip((c.min(axis=2).astype(np.float32) - 200) / 30, 0, 1)[..., None]
    return np.clip(o * (1 - w) + np.array([214, 228, 236], np.float32) * w, 0, 255).astype(np.uint8)

g = cv2.imread('src/gemini/parts_ground.jpg'); H, W = g.shape[:2]
for r, row in enumerate([['deep', 'ice', 'mud', 'high'], ['barrel', 'willow']]):
    for i, n in enumerate(row):
        c, al = fit(*mask_cut(g[r*H//2:(r+1)*H//2, i*W//4:(i+1)*W//4], 'tree' if n == 'willow' else 'solid'), 240)
        cv2.imwrite(f'parts/{n}.png', np.dstack([c, al])); print(n, al.shape[1], al.shape[0])

# 白い地面（深雪・氷・雪の山）は、白を透かして線と陰だけを地図にのせる
for n in ('deep', 'ice', 'high'):
    im = cv2.imread(f'parts/{n}.png', -1); c, al = im[..., :3], im[..., 3]
    L = cv2.cvtColor(c, cv2.COLOR_BGR2GRAY).astype(np.float32); t = np.clip(L / np.percentile(L[al > 200], 92), 0, 1)
    a = np.clip((1 - t) * 1.35, .12 if n == 'ice' else 0, 1)
    k = (78, 70, 58) if n == 'ice' else (52, 55, 58)
    cv2.imwrite(f'parts/{n}.png', np.dstack([np.full(c.shape, k, np.float32), a * al]).astype(np.uint8))

t = cv2.imread('src/gemini/parts_trees.jpg'); H, W = t.shape[:2]
for n, (x0, y0, x1, y1) in dict(matsu=(.05, .08, .29, .46), take=(.36, .05, .64, .47), ume=(.69, .07, .96, .47), oomatsu=(.14, .43, .47, .98), keyaki=(.51, .43, .85, .98)).items():
    c, al = fit(*mask_cut(t[int(y0*H):int(y1*H), int(x0*W):int(x1*W)], 'tree'), 360); cv2.imwrite(f'parts/{n}.png', np.dstack([c, al])); print(n, al.shape[1], al.shape[0])

s = cv2.imread('src/gemini/parts_stalls.jpg'); H, W = s.shape[:2]
# 切り出す範囲, 盤の上の幅
for n, (x0, y0, x1, y1), units in [('soba', (0, 0, .5, .45), 74), ('tempura', (.5, 0, 1, .46), 72), ('chaya', (.5, .47, 1, 1), 113)]:
    c, al = mask_cut(s[int(y0*H):int(y1*H), int(x0*W):int(x1*W)], 'stall')
    c, al = fit(map_color(c), al, units * 4); p = 28  # 影のぶんの余白（4 画素 = 盤の 1）
    c = cv2.copyMakeBorder(c, p, p, p, p, cv2.BORDER_CONSTANT); al = cv2.copyMakeBorder(al, p, p, p, p, cv2.BORDER_CONSTANT)
    sh = cv2.GaussianBlur(cv2.warpAffine(al, np.float32([[1, 0, 24], [0, 1, 24]]), al.shape[::-1]), (0, 0), 5) * (110 / 255)
    a = al / 255.0; sa = sh / 255.0; oa = a + sa * (1 - a)
    col = (c * a[..., None] + np.array([62, 66, 70]) * (sa * (1 - a))[..., None]) / np.maximum(oa, 1e-6)[..., None]
    cv2.imwrite(f'parts/{n}.png', np.dstack([col, oa * 255]).astype(np.uint8)); print(n, al.shape[1], al.shape[0])
