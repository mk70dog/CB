# 密書を探せの、灯の消えた角屋の盤（b15n.jpg＝一階・b11n.jpg＝二階）：python3 tools/yoru_sumiya.py
# もとの絵から、行灯・石灯籠の明かり（ゆるやかな明るさと暖かい色のむら）を割り算で消し、月明かりほどの青い暗さにする。もとの絵を作り直したら、これも流す
import os, cv2, numpy as np
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
for a, b in (('b15.jpg', 'b15n.jpg'), ('b11.jpg', 'b11n.jpg')):
    i = cv2.imread(a); h, w = i.shape[:2]; f = i.astype(np.float32)
    s = cv2.resize(i, (w // 8, h // 8), interpolation=cv2.INTER_AREA).astype(np.float32)
    g = cv2.GaussianBlur(cv2.medianBlur(s.astype(np.uint8), 5).astype(np.float32), (0, 0), 7) + 14          # 明かりのむら（色ごと）
    m = cv2.GaussianBlur(s, (0, 0), 70) + 14; m = m.mean(axis=2, keepdims=True); k = np.clip((m / g) ** .8, .22, 1.9)
    k = cv2.resize(k, (w, h), interpolation=cv2.INTER_LINEAR); o = f * k; y = o.mean(axis=2, keepdims=True)
    o = y * .45 + o * .55                                                                                    # 色を半分落とす
    o = o * np.array([1.16, .92, .74], np.float32) * .98 + np.array([13, 7, 3], np.float32)                   # 青い月明かり（BGR）
    o = np.where(o > 92, 92 + (o - 92) * .35, o)                                                              # 灯そのものの光を抑える
    cv2.imwrite(b, np.clip(o, 0, 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 82]); print(b, os.path.getsize(b) // 1024, 'KB')
