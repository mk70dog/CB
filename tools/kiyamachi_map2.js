// ※ v412 から木屋町は tools/kiyamachi_map80.js（1マス80cm）。これは古い 20×42 の盤用で、もう流さない
// v404：木屋町（f7）の壁を絵に合わせて引き直す。node tools/kiyamachi_map2.js
// 料理屋7軒：外の壁・西の戸のほか、台所と座敷の仕切り（戸・襖）、中庭（襖・格子窓）を絵のとおりに。六・七軒目の東は庭の小道（家ではない）
const fs = require('fs'), M = require('../mapdata_node.js'), W = require('./wallkit.js');
const HX = M.f1.hex, C = HX.cols, R = HX.rows, N = C * R;
const cx = i => HX.origin[0] + (i % C) * HX.HW + (Math.floor(i / C) % 2 ? HX.HW / 2 : 0), cy = i => HX.origin[1] + Math.floor(i / C) * HX.S * 1.5;
const ox = x => x * 764 / 1449, oy = y => y * 1332 / 2576, ix = x => x * 1449 / 764, iy = y => y * 2576 / 1332;
const box = (t, n, x0, y0, x1, y1, w = 1, tall = 0) => [t, n, ox(x0), oy(y0), ox(x1), oy(y1), w, tall];
// v405：絵の座標（盤の座標で読んだ壁の位置）から、いちばん近いマスの境に寄せる。家：[西の x, 東の x, 上の y, 下の y, 西の戸 y0, y1]
const HY = [[323, 678, 137, 366, 205, 290], [322, 486, 415, 640, 483, 563], [523, 692, 415, 642, 483, 563], [322, 486, 681, 940, 783, 851], [523, 692, 681, 940, 783, 851], [325, 618, 982, 1072, 1000, 1072], [325, 618, 1112, 1205, 1125, 1205]];
const HS = HY.map(([x0, x1, y0, y1, d0, d1]) => [W.vx(x0 - 3), W.vx(x1 + 3), W.kb(y0), W.kb(y1), W.kb(d0), W.kb(d1)]);
const A = [
  box('neighbor', '屋根', -99, -99, 9999, 9999, 0, 1),
  box('street', '雪の路地', 430, 230, 1390, 2440),
  box('street', '木屋町通', 430, -99, 600, 9999),
  box('neighbor', '高瀬川', 160, -99, 430, 9999, 0, 0),
  box('street', '橋', 140, 410, 450, 590),
  box('garden', '柳', 380, 150, 470, 320, 0), box('garden', '柳', 380, 690, 470, 850, 0), box('garden', '柳', 380, 1780, 470, 1950, 0),
  ...HS.map(([x0, x1, k0, k1], k) => box('tatami', `料理屋${'一二三四五六七'[k]}`, ix(x0), iy(W.rb(k0)), ix(x1), iy(W.rb(k1)))),
  ...[[W.vx(576), HS[0][1], W.kb(231), HS[0][3], 0], [W.vx(612), HS[2][1], W.kb(530), HS[2][3], 2], [W.vx(607), HS[4][1], W.kb(788), HS[4][3], 4]].map(([x0, x1, k0, k1, k]) => box('garden', `料理屋${'一二三四五六七'[k]}の中庭`, ix(x0), iy(W.rb(k0)), ix(x1), iy(W.rb(k1))))
];
const H = [];
for (let i = 0; i < N; i++) { let a = null; for (const r of A) if (cx(i) >= r[2] && cx(i) < r[4] && cy(i) >= r[3] && cy(i) < r[5]) a = r;
  H.push([a[0], a[1], a[6] ? null : a[1], a[7] ? 'tall' : null, a[6]]); }
const G = [];
HS.forEach(([X0, X1, k0, k1, da, db], k) => {
  W.Hz(G, 'wall', k0, X0, X1); W.Hz(G, 'wall', k1, X0, X1);
  W.V(G, 'wall', X0, k0, k1, [['door', da, db]]);                                   // 西の戸（通りへ）
  if (k === 0) { const kp = W.kb(231); W.V(G, 'wall', X1, k0, k1); W.V(G, 'wall', 461, k0, k1, [['door', kp, kp + 1]]); W.Hz(G, 'shoji', kp, 461, X1); W.V(G, 'shoji', 576, k0, kp); W.V(G, 'shoji', 576, kp, k1); }
  if (k === 1 || k === 3) { const kp = W.kb(k === 1 ? 532 : 818); W.V(G, 'wall', X1, k0, k1); W.V(G, 'shoji', 398, kp, k1); W.Hz(G, 'wall', kp, 398, X1); }
  if (k === 2 || k === 4) { const kp = W.kb(k === 2 ? 530 : 788), xg = W.vx(k === 2 ? 612 : 607); W.V(G, 'wall', X1, k0, k1); W.V(G, 'shoji', 585, k0, kp); W.Hz(G, 'shoji', kp, X0, X1, [['window', W.cn(xg, -1), W.cn(X1, 1)]]); W.V(G, 'shoji', xg, kp, k1); }
  if (k === 5 || k === 6) { const yc = k === 5 ? 1026 : 1151, d = [W.kb(yc - 15), W.kb(yc + 15)]; W.V(G, 'wall', 483, k0, k1, [['door', ...d]]); W.V(G, 'wall', X1, k0, k1, [['shoji', ...d]]); }
});
M.f7 = { hex: HX, A: [], G, H };
const js = JSON.stringify(M);
fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js); fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
const c = {}; H.forEach(h => { const n = h[1] + (h[4] ? '' : '×'); c[n] = (c[n] || 0) + 1; }); console.log(JSON.stringify(c), G.length);
