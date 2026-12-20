// v412：木屋町（f7）を 1マス80cm に。絵（art/kiyamachi_gemini_src.jpg）を盤 1146×1998（いまの 1.5 倍）に広げ、マスは 31×64。node tools/kiyamachi_map80.js
// 壁の位置は v405 で絵から読んだ値（764 の盤の座標）を 1.5 倍して、いちばん近いマスの境に寄せる（tools/wallkit.js）
const fs = require('fs'), M = require('../mapdata_node.js'), W = require('./wallkit.js');
const K = 1.5, BWD = 1146, BHT = 1998, HX = Object.assign({}, M.f1.hex, { cols: 31, rows: 64, W: BWD, H: BHT, scale_cm: 80 });
const C = M.grid.cols, R = M.grid.rows, N = C * R;
const cx = i => HX.origin[0] + (i % C) * HX.HW + (Math.floor(i / C) % 2 ? HX.HW / 2 : 0), cy = i => HX.origin[1] + Math.floor(i / C) * HX.S * 1.5;
const ox = x => x * BWD / 1449, oy = y => y * BHT / 2576;      // 絵の画素 → 盤
const box = (t, n, x0, y0, x1, y1, w = 1, tall = 0) => [t, n, ox(x0), oy(y0), ox(x1), oy(y1), w, tall];
const bbox = (t, n, x0, y0, x1, y1, w = 1, tall = 0) => [t, n, x0, y0, x1, y1, w, tall];     // 盤の座標のまま
const s = v => v * K;
// 家：[西の x, 東の x, 上の y, 下の y, 西の戸 y0, y1]（v405 の値 ×1.5）
const HY = [[323, 678, 137, 366, 205, 290], [322, 486, 415, 640, 483, 563], [523, 692, 415, 642, 483, 563], [322, 486, 681, 940, 783, 851], [523, 692, 681, 940, 783, 851], [325, 618, 982, 1072, 1000, 1072], [325, 618, 1112, 1205, 1125, 1205]].map(a => a.map(s));
const HS = HY.map(([x0, x1, y0, y1, d0, d1]) => [W.vx(x0 - 4.5), W.vx(x1 + 4.5), W.kb(y0), W.kb(y1), W.kb(d0), W.kb(d1)]);
const A = [
  box('neighbor', '屋根', -99, -99, 9999, 9999, 0, 1),
  box('street', '雪の路地', 430, 230, 1390, 2440),
  box('street', '木屋町通', 430, -99, 600, 9999),
  box('neighbor', '高瀬川', 160, -99, 430, 9999, 0, 0),
  box('street', '橋', 140, 410, 450, 590),
  box('garden', '柳', 380, 150, 470, 320, 0), box('garden', '柳', 380, 690, 470, 850, 0), box('garden', '柳', 380, 1780, 470, 1950, 0),
  ...HS.map(([x0, x1, k0, k1], k) => bbox('tatami', `料理屋${'一二三四五六七'[k]}`, x0, W.rb(k0), x1, W.rb(k1))),
  ...[[W.vx(s(576)), HS[0][1], W.kb(s(231)), HS[0][3], 0], [W.vx(s(612)), HS[2][1], W.kb(s(530)), HS[2][3], 2], [W.vx(s(607)), HS[4][1], W.kb(s(788)), HS[4][3], 4]].map(([x0, x1, k0, k1, k]) => bbox('garden', `料理屋${'一二三四五六七'[k]}の中庭`, x0, W.rb(k0), x1, W.rb(k1)))
];
const H = [];
for (let i = 0; i < N; i++) { if (i % C >= HX.cols || Math.floor(i / C) >= HX.rows) { H.push(['void', '盤の外', null, null, 0]); continue; }
  let a = null; for (const r of A) if (cx(i) >= r[2] && cx(i) < r[4] && cy(i) >= r[3] && cy(i) < r[5]) a = r;
  H.push([a[0], a[1], a[6] ? null : a[1], a[7] ? 'tall' : null, a[6]]); }
const G = [];
HS.forEach(([X0, X1, k0, k1, da, db], k) => {
  W.Hz(G, 'wall', k0, X0, X1); W.Hz(G, 'wall', k1, X0, X1);
  W.V(G, 'wall', X0, k0, k1, [['door', da, db]]);                                   // 西の戸（通りへ）
  if (k === 0) { const kp = W.kb(s(231)), dk = [W.kb(s(231)), W.kb(s(262))]; W.V(G, 'wall', X1, k0, k1); W.V(G, 'wall', s(461), k0, k1, [['door', ...dk]]); W.Hz(G, 'shoji', kp, s(461), X1); W.V(G, 'shoji', s(576), k0, kp); W.V(G, 'shoji', s(576), kp, k1); }
  if (k === 1 || k === 3) { const kp = W.kb(s(k === 1 ? 532 : 818)); W.V(G, 'wall', X1, k0, k1); W.V(G, 'shoji', s(398), kp, k1); W.Hz(G, 'wall', kp, s(398), X1); }
  if (k === 2 || k === 4) { const kp = W.kb(s(k === 2 ? 530 : 788)), xg = W.vx(s(k === 2 ? 612 : 607)); W.V(G, 'wall', X1, k0, k1); W.V(G, 'shoji', s(585), k0, kp); W.Hz(G, 'shoji', kp, X0, X1, [['window', W.cn(xg, -1), W.cn(X1, 1)]]); W.V(G, 'shoji', xg, kp, k1); }
  if (k === 5 || k === 6) { const yc = s(k === 5 ? 1026 : 1151), d = [W.kb(yc - 23), W.kb(yc + 23)]; W.V(G, 'wall', s(483), k0, k1, [['door', ...d]]); W.V(G, 'wall', X1, k0, k1, [['shoji', ...d]]); }
});
M.f7 = { hex: HX, A: [], G, H };
const js = JSON.stringify(M);
fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js); fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
const c = {}; H.forEach(h => { const n = h[1] + (h[4] ? '' : '×'); c[n] = (c[n] || 0) + 1; }); console.log(JSON.stringify(c), G.length);
