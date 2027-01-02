# 見本：置屋の2つの提灯を消し、船着場と石段に灯りを足す（ゲームは変えない）。python3 tools/akari_mihon2.py 出す先
import sys, os, numpy as np, cv2
sys.path.insert(0, 'tools'); import ponto_yoru as P
from PIL import Image, ImageDraw, ImageFont
O = sys.argv[1]; os.makedirs(O, exist_ok=True); KES = [(268, 347), (724, 452)]; NEW = [(1352, 1000), (1353, 2252)]
A = np.asarray(Image.open('b5.jpg').convert('RGB')).astype(np.float32); h, w = A.shape[:2]; f = w / 1525; al = P.AN[:]; A = P.kesu(A); P.AN[:] = [v for i, v in enumerate(al) if i not in P.HON_OFF]
def make(new):
  LP0 = P.LP[:]
  if new: P.LP[:] = [p for p in LP0 if p not in KES]
  M, lit, I, T = P.masks(w, h); yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); xx /= f; yy /= f
  if new:
    for x, y in NEW: lit = np.maximum(lit, (1.15 * np.exp(-((xx - x) ** 2 + (yy - y) ** 2) / 115 ** 2)).clip(0, 1)[..., None])
  B = A.copy()
  if new: # 新しい灯り：昼の色の河原なので、暖かい光を足す
    for x, y in NEW: g = np.exp(-((xx - x) ** 2 + (yy - y) ** 2) / 95 ** 2)[..., None]; B = B * (1 + g * np.float32((.95, .55, .12))) + g * np.float32((26, 13, 2))
    for x, y in KES: # もとの絵の提灯の光を弱める
      g = np.exp(-((xx - x) ** 2 + (yy - y) ** 2) / 105 ** 2)[..., None]; gr = B.mean(2, keepdims=True); B = B * (1 - .8 * g) + (gr * np.float32((.80, .82, .90)) * .62) * .8 * g
  C = B * (lit * np.float32((1.06, .97, .84)) + (1 - lit) * (I * np.float32(P.YAMI[1]) + (1 - I) * np.float32(P.YAMI[0])))
  C = P.maru(C); L = np.asarray(Image.open('art/maru_chochin.png')).astype(np.float32); n = L.shape[0] // 2; m = L[..., 3:] / 255
  def put(x, y, k): X, Y = int(x * f), int(y * f); a = C[Y - n:Y + n, X - n:X + n]; a[:] = a * (1 - m) + (L[..., :3] * k if k >= 1 else L[..., :3].mean(2, keepdims=True) * np.float32((.36, .33, .33))) * m
  if new:
    for x, y in KES: put(x + (8 if x == 724 else -8) / f, y, 0)
    for x, y in NEW: # 柱
      X, Y = int(x * f), int(y * f); im = Image.fromarray(np.clip(C, 0, 255).astype(np.uint8)); d = ImageDraw.Draw(im); d.line((X + 20, Y + 34, X + 2, Y - 2), fill=(40, 26, 16), width=9); d.ellipse((X + 12, Y + 26, X + 30, Y + 44), fill=(30, 20, 13)); C[:] = np.asarray(im); put(x, y, 1)
  P.LP[:] = LP0; return Image.fromarray(np.clip(C, 0, 255).astype(np.uint8))
a, b = make(0), make(1); F = next(x for x in os.popen('fc-list :lang=ja file').read().replace(':', '').split('\n') if x).strip(); fn = ImageFont.truetype(F, 40)
def pair(box, n, t):
  bx = [int(v * f) for v in box]; p, q = a.crop(bx), b.crop(bx); s = 900 / p.width; p, q = (i.resize((900, int(i.height * s))) for i in (p, q)); im = Image.new('RGB', (1820, p.height + 66), '#15100c'); im.paste(p, (0, 66)); im.paste(q, (920, 66)); d = ImageDraw.Draw(im); d.text((14, 8), t + '　いま', font=fn, fill='#efe2c2'); d.text((934, 8), '見本', font=fn, fill='#efe2c2'); im.save(f'{O}/{n}.png')
pair((130, 180, 880, 640), 'okiya', '置屋の両方の出入り口'); pair((1000, 830, 1525, 1250), 'funatsuki', '船着場'); pair((1000, 2050, 1525, 2408), 'ishidan', '石段')
