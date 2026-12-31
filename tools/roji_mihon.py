# 路地の盤の見本：長屋の盤の絵から床・地面・屋根の肌を借りて図面にはり、夜の暗さと立体の壁をかける。python3 tools/roji_mihon.py 出す先
import sys, math; O = sys.argv[1]; sys.argv = sys.argv[:1]
import cv2, numpy as np
from PIL import Image, ImageDraw, ImageFont
import nagaya2_art as NA, nagaya2_plan as N2, roji_plan as q, kabe90
P = 2.6; BW, BH = round(q.W * P), round(q.H * P); S = NA.base(); u = lambda v: int(round(v * P)); rng = np.random.default_rng(3)
cut = lambda x0, y0, x1, y1: S[u(y0):u(y1), u(x0):u(x1)].copy()
T = {'doma': cut(N2.X(25) + 12, N2.Y(37) + 14, N2.X(37) - 12, N2.Y(40) - 12), 'wood': cut(N2.X(41) + 12, N2.Y(35), N2.X(51) - 12, N2.Y(38) - 10), 'garden': cut(N2.X(44), N2.Y(22) + 2, N2.X(44) + 60, N2.Y(24) - 10), 'street': cut(N2.X(3), N2.Y(28) + 14, N2.X(17), N2.Y(31) - 12), 'roof': cut(60, 8, 760, N2.Y(8) - 14)}
def fill(t, h, w):
  a = T[t]; a = np.concatenate([a, a[:, ::-1]], 1); a = np.concatenate([a, a[::-1]], 0) if t != 'roof' else a; y = 0 if t in ('wood', 'roof') else int(rng.integers(a.shape[0])); x = int(rng.integers(a.shape[1])); a = np.roll(a, (-y, -x), (0, 1)); return np.tile(a, (h // a.shape[0] + 1, w // a.shape[1] + 1, 1))[:h, :w]
mx, my = N2.X(31) + 0, N2.Y(10); mat = cut(mx + 3, my + 13, mx + 69, my + 43)
def tatami(h, w):
  o = fill('wood', h, w) * .75; W0, H0 = w / P, h / P; nx, half, ny = int(W0 // 72), W0 % 72 >= 36, int(H0 // 36); ox, oy = (W0 - nx * 72 - half * 36) / 2, (H0 - ny * 36) / 2
  def put(x, y, a, b):
    m = mat if a >= b else np.rot90(mat); m = cv2.resize(m[u(1):-u(1), u(1):-u(1)] if False else m, (u(a), u(b)), interpolation=cv2.INTER_AREA).astype(float) * rng.uniform(.93, 1.05); y0, x0 = u(oy + y), u(ox + x); z = o[y0:y0 + u(b), x0:x0 + u(a)]; z[:] = m[:z.shape[0], :z.shape[1]]
    e = max(2, u(1.3)); c = np.array((52, 66, 44)); (z[:e], z[-e:]) if a >= b else 0
    if a >= b: z[:e] = c; z[-e:] = c
    else: z[:, :e] = c; z[:, -e:] = c
  for j in range(ny):
    for i in range(nx): put(72 * i, 36 * j, 72, 36)
  if half:
    for j in range(0, ny, 2): put(72 * nx, 36 * j, 36, 72 if j + 1 < ny else 36)
  return np.clip(o, 0, 255).astype(np.uint8)
C = fill('street', BH, BW)
for a, b, c, d in q.ROOF: y0, y1, x0, x1 = u(q.Y(b)), u(q.Y(d)), u(q.X(a)), u(q.X(c)); C[y0:y1, x0:x1] = fill('roof', y1 - y0, x1 - x0)
for n, ar, a, b, c, d, l in q.RM: y0, y1, x0, x1 = u(q.Y(b)), u(q.Y(d)), u(q.X(a)), u(q.X(c)); C[y0:y1, x0:x1] = tatami(y1 - y0, x1 - x0) if ar == 'tatami' else fill(ar, y1 - y0, x1 - x0)
# 庭：土に苔の色、ふちに茂みを少し
for n, ar, a, b, c, d, l in q.RM:
  if ar != 'garden': continue
  y0, y1, x0, x1 = u(q.Y(b)), u(q.Y(d)), u(q.X(a)), u(q.X(c)); z = C[y0:y1, x0:x1].astype(np.float32); gr = fill('street', y1 - y0, x1 - x0).astype(np.float32); no = cv2.resize(rng.random(((y1 - y0) // 60 + 2, (x1 - x0) // 60 + 2)).astype(np.float32), (x1 - x0, y1 - y0), interpolation=cv2.INTER_CUBIC)[..., None]; no = np.clip(no * 1.6 - .3, 0, 1)
  o = gr * (1 - no) + gr * np.float32((.62, .92, .74)) * no; h, w = o.shape[:2]
  for k in range(max(8, h * w // 60000)):
    r = int(rng.uniform(13, 21) * P); e = int(rng.integers(4)); cx, cy = ((r, rng.integers(r, h - r)), (w - r, rng.integers(r, h - r)), (rng.integers(r, w - r), r), (rng.integers(r, w - r), h - r))[e]; cx, cy = int(cx), int(cy)
    if n == 'おいなりさん': continue
    ax, ay = q.X(a) + cx / P, q.Y(b) + cy / P
    if any((abs(q.X(A) - ax) < r / P + 8 and q.Y(p0) - r / P < ay < q.Y(p1) + r / P) if A == B2 else (abs(q.Y(T0) - ay) < r / P + 8 and q.X(p0) - r / P < ax < q.X(p1) + r / P) for A, T0, B2, T1, op in q.WL for _k, p0, p1 in q.ops(op)): continue
    th = np.linspace(0, 2 * np.pi, 49)[:-1]; rr = r * (1 + .07 * np.sin(th * 11) + rng.uniform(-.04, .04, 48)); pg = np.stack([cx + rr * np.cos(th), cy + rr * np.sin(th)], 1).astype(np.int32); m = np.zeros((h, w), np.uint8)
    cv2.fillPoly(m, [pg + (5, 6)], 255); o *= 1 - .45 * (cv2.GaussianBlur(m, (0, 0), 5)[..., None] / 255.); m[:] = 0; cv2.fillPoly(m, [pg], 255, cv2.LINE_AA); lf = np.full((h, w, 3), (58, 92, 70), np.float32)
    for j in range(r * 2): x, y = int(cx + rng.normal() * r * .45), int(cy + rng.normal() * r * .45); cv2.ellipse(lf, (x, y), (9, 6), float(rng.uniform(0, 180)), 0, 360, [float(v) for v in np.array((62, 104, 80)) * rng.uniform(.65, 1.45)], -1, cv2.LINE_AA)
    o = o * (1 - m[..., None] / 255.) + lf * (m[..., None] / 255.); cv2.polylines(o, [pg], True, (22, 30, 22), 3, cv2.LINE_AA)
  C[y0:y1, x0:x1] = np.clip(o, 0, 255).astype(np.uint8)
# 置き物：長屋の絵から写す（井戸・かまど・桶・長持・鏡台・石灯籠）
def pick(x, y, r, s=None): r2 = s or r; return cut(x - r, y - r2, x + r, y + r2)
hc = lambda c, r: N2.hexc(c, r); PIC = {'井戸': (616, 560, 20, 20), 'かまど': (*hc(7, 27), 17, 17), '桶': (297, 625, 16, 16), '天水桶': (345.5, 1155.5, 15.5, 15.5), '長持': (*hc(5, 10), 18, 10), '鏡台': (*hc(15, 33), 18, 10), '石灯籠': (*hc(26, 22), 12, 12), '火鉢': (438, 559, 15.5, 15.5), '帳場机': (*hc(2, 36), 18, 10)}
for n, c, r, h in q.OB:
  x, y, a, b = PIC[n]; g = pick(x, y, a, b); X0, Y0 = q.hexc(c, r); x0, y0 = u(X0 - a), u(Y0 - b); z = C[y0:y0 + g.shape[0], x0:x0 + g.shape[1]]; m = np.zeros(z.shape[:2], np.uint8)
  if n in ('井戸', '桶', '天水桶', '火鉢'): cv2.circle(m, (m.shape[1] // 2, m.shape[0] // 2), u(a) - 3, 255, -1)
  else: m[2:-2, 2:-2] = 255
  m = cv2.GaussianBlur(m, (0, 0), 1.2)[..., None] / 255.; z[:] = (z * (1 - m) + g[:z.shape[0], :z.shape[1]] * m).astype(np.uint8)
# おいなりさん：社と鳥居（長屋の絵から）
def put(g, cx, cy, k):
  g = cv2.resize(g, None, fx=k, fy=k, interpolation=cv2.INTER_AREA); y0, x0 = u(cy) - g.shape[0] // 2, u(cx) - g.shape[1] // 2; C[y0:y0 + g.shape[0], x0:x0 + g.shape[1]] = g
sx, sy = N2.hexc(28, 20); put(cut(sx - 14, sy - 42, sx + 50, sy + 16), q.X(36.3), q.Y(12) + 2, .8)
# 夜
yy, xx = np.mgrid[0:BH:4, 0:BW:4].astype(np.float32); xx /= P; yy /= P; ins = np.zeros(xx.shape, np.float32); g = lambda x, y, s: np.exp(-((xx - x) ** 2 + (yy - y) ** 2) / (s * s)); lit = ins.copy(); IN = lambda z, e=0: (xx > q.X(z[2]) - e) & (xx < q.X(z[4]) + e) & (yy > q.Y(z[3]) - e) & (yy < q.Y(z[5]) + e)
for z in q.RM:
  if z[1] != 'garden': ins[IN(z)] = 1
for m, r in q.LAMP: lit = np.maximum(lit, g(13.5 + 18 * m, q.Y(r), 70) * (1 - ins))
for m, r in q.ANDON: x, y = 13.5 + 18 * m, q.Y(r); z = next(z for z in q.RM if q.X(z[2]) < x < q.X(z[4]) and q.Y(z[3]) < y < q.Y(z[5])); lit = np.maximum(lit, g(x, y, 100) * IN(z, 2))
up = lambda a: cv2.resize(cv2.blur(a, (3, 3)), (BW, BH)); C = NA.dark(C, 'イ', (up(lit), up(ins)))
im = kabe90.walls(Image.fromarray(C), q, P, q.HS, .46)
def glow(im):
  a = np.asarray(im).astype(np.float32)
  for m, r in q.LAMP:
    x, y = u(13.5 + 18 * m), u(q.Y(r)); cv2.circle(a, (x, y), u(8), (60, 30, 12), -1, cv2.LINE_AA); cv2.circle(a, (x, y), u(7), (255, 196, 92), -1, cv2.LINE_AA); cv2.circle(a, (x, y), u(3), (255, 240, 190), -1, cv2.LINE_AA)
  for m, r in q.ANDON:
    x, y = u(13.5 + 18 * m), u(q.Y(r)); s = u(7.5); cv2.rectangle(a, (x - s, y - s), (x + s, y + s), (70, 40, 18), -1); s = u(6); cv2.rectangle(a, (x - s, y - s), (x + s, y + s), (255, 214, 120), -1); cv2.line(a, (x - s, y), (x + s, y), (120, 70, 30), 2); cv2.line(a, (x, y - s), (x, y + s), (120, 70, 30), 2)
  return Image.fromarray(a.astype(np.uint8))
im = glow(im); im.save(f'{O}/roji.jpg', quality=90)
# 道すじと名を重ねた図
o = im.resize((round(q.W * 1.5), round(q.H * 1.5)), Image.LANCZOS).convert('RGBA'); L = Image.new('RGBA', o.size, (0, 0, 0, 0)); d = ImageDraw.Draw(L); k = 1.5; F = lambda n: ImageFont.truetype('fonts/ReggaeOne-Regular.ttf', n)
for r in range(q.ROWS):
  for c in range(q.COLS): x, y = q.hexc(c, r); p = [((x + 20.78 * math.sin(math.radians(60 * i))) * k, (y - 20.78 * math.cos(math.radians(60 * i))) * k) for i in range(7)]; d.line(p, fill=(230, 220, 190, 34), width=1)
pt = [((13.5 + 18 * m) * k, q.Y(r) * k) for m, r in q.ROUTE]
for (x0, y0), (x1, y1) in zip(pt, pt[1:]):
  n = math.hypot(x1 - x0, y1 - y0); t = 0
  while t < n: a, b = t / n, min(1, (t + 14) / n); d.line((x0 + (x1 - x0) * a, y0 + (y1 - y0) * a, x0 + (x1 - x0) * b, y0 + (y1 - y0) * b), fill=(255, 214, 90, 255), width=5); t += 25
x, y = pt[-1]; d.polygon([(x, y - 24), (x - 14, y + 4), (x + 14, y + 4)], fill=(255, 214, 90, 255))
def tag(x, y, t, n=20):
  f = F(n); w = d.textlength(t, font=f); d.rounded_rectangle((x - w / 2 - 8, y - n * .75, x + w / 2 + 8, y + n * .75), 6, fill=(21, 16, 12, 215), outline=(217, 201, 163, 255)); d.text((x, y), t, font=f, fill=(217, 201, 163), anchor='mm')
for n, ar, a, b, c, e, l in q.RM: l and tag((q.X(a) + q.X(c)) / 2 * k, (q.Y(b) + q.Y(e)) / 2 * k, l, 18)
tag(q.X(34) * k, q.Y(18.4) * k, '辻'); tag(q.X(17) * k, q.Y(43) * k, '始まり', 24); tag(q.X(23) * k, q.Y(1.6) * k, '← 行き先', 22)
Image.alpha_composite(o, L).convert('RGB').save(f'{O}/roji_zu.png')
