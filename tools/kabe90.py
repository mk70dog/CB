# 祇園・長屋の盤に、立体の壁（wall3d）を足す（ダルマさん 2026-12-31 12:29「立体になっていない」）。夜の暗さをかけたあとに呼ぶ。
# walls(絵, 図面の部品（gion90_plan か nagaya2_plan）, P, 家の範囲（m,段）, amb＝灯の届かない所の明るさ, seam)
import cv2, numpy as np, wall3d as W3
from PIL import Image
EN = {'桶', '井戸', '水がめ', '火鉢', '釜', '天水桶', 'つくばい'}
def walls(im, q, P, HS, amb=.42, seam=1, obj=(), at={}): # at＝図面と絵で場所のちがう置き物 {(列, 段): (x, y, 半径)}
  X, Y = q.X, q.Y; Q = lambda a, b, c, d: (X(a), Y(b), X(c), Y(d)); L = []
  for a, b, c, d, s in q.WL: L.append(('w', X(a), Y(b), X(c), Y(d), [(k, Y(p), Y(e)) if a == c else (k, X(p), X(e)) for k, p, e in q.ops(s)]))
  ob = []
  for n, c, r, h in q.OB:
    if n in ('桜', '柳', '松'): continue
    if (c, r) in at: x, y, w = at[c, r]; ob.append(('桶', x - w, y - w, x + w, y + w)); continue
    x, y = q.hexc(c, r); w, t = (17, 11) if n in ('飯台', '床几', '鏡台', '長持', '番台', '薪', '物干し', 'ごみ溜め', '帳場机', '三味線の台') else (16.5, 16.5); ob.append(('桶' if n in EN else n, x - w, y - t, x + w, y + t))
  ob += list(obj); lamps = []
  for m, r in q.ANDON: x, y = 13.5 + 18 * m, Y(r); ob.append(('行灯', x - 9, y - 9, x + 9, y + 9)); lamps.append((x, y, 92))
  for m, r in q.LAMP: x, y = 13.5 + 18 * m, Y(r); ob.append(('桶', x - 10, y - 11, x + 10, y + 11))
  # 置き物は、梁（壁のてっぺん）にかからない分だけ残す
  VX = [(a, min(b, d), max(b, d)) for _, a, b, c, d, _o in L if a == c]; HY = [(b, min(a, c), max(a, c)) for _, a, b, c, d, _o in L if b == d]; B = 4.2; O2 = []
  for n, x0, y0, x1, y1 in ob:
    cx_, cy_ = (x0 + x1) / 2, (y0 + y1) / 2
    for p, s, e in VX:
      if s < y1 and e > y0 and x0 - B < p < x1 + B: x0, x1 = (max(x0, p + B), x1) if p < cx_ else (x0, min(x1, p - B))
    for p, s, e in HY:
      if s < x1 and e > x0 and y0 - B < p < y1 + B: y0, y1 = (max(y0, p + B), y1) if p < cy_ else (y0, min(y1, p - B))
    if x1 - x0 > 3 and y1 - y0 > 3: O2.append((n, x0, y0, x1, y1))
  ob = O2; A = np.asarray(im).copy(); z = lambda v: int(round(v * P)); w = z(6)
  for _, a, b, c, d, op in L: # もとの絵の戸と格子は、まわりの床で消してから描く（ずれて二重に見えないように）
    for t, s, e in op:
      if t == 'o': continue
      s, e = z(s + 2), z(e - 2)
      if a == c: x = z(a); A[s:e, x - w:x] = A[s:e, x - 2 * w:x - w][:, ::-1]; A[s:e, x:x + w] = A[s:e, x + w:x + 2 * w][:, ::-1]
      else: y = z(b); A[y - w:y, s:e] = A[y - 2 * w:y - w, s:e][::-1]; A[y:y + w, s:e] = A[y + w:y + 2 * w, s:e][::-1]
  im = Image.fromarray(A); o = np.asarray(W3.draw(im, L, 0, 0, P, [Q(*h) for h in HS], ob, lamps, amb=amb, seam=seam)).copy(); H, W = o.shape[:2]
  for k, a, b, c, d, op in L: # 出入りする板戸は、橙がかった明るい色で見分ける（油小路と同じ）
    for t, s, v in op:
      if t != 'd': continue
      vt = a == c; e = [max(0, int(round(z * P))) for z in ((a - 9, s + 3.5, a + 9, v - 3.5) if vt else (s + 3.5, b - 9, v - 3.5, b + 9))]; u = o[e[1]:e[3], e[0]:e[2]]; h = u.astype(np.float32); w = round(3.4 * P); j = u.shape[1 if vt else 0] // 2; m = np.zeros(u.shape[:2], bool)
      if vt: m[:, j - w:j + w] = 1
      else: m[j - w:j + w] = 1
      m &= (h[:, :, 0] > h[:, :, 2] * 1.2) & (h.max(2) > 18); u[m] = np.clip(h[m] * np.float32([1.85, 1.55, 1.25]), 0, 255).astype(np.uint8)
  return Image.fromarray(o)
