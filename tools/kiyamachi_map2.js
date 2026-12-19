// v404：木屋町（f7）の壁を絵に合わせて引き直す。node tools/kiyamachi_map2.js
// 料理屋7軒：外の壁・西の戸のほか、台所と座敷の仕切り（戸・襖）、中庭（襖・格子窓）を絵のとおりに。六・七軒目の東は庭の小道（家ではない）
const fs = require('fs'), M = require('../mapdata_node.js'), W = require('./wallkit.js');
const HX = M.f1.hex, C = HX.cols, R = HX.rows, N = C * R;
const cx = i => HX.origin[0] + (i % C) * HX.HW + (Math.floor(i / C) % 2 ? HX.HW / 2 : 0), cy = i => HX.origin[1] + Math.floor(i / C) * HX.S * 1.5;
const ox = x => x * 764 / 1449, oy = y => y * 1332 / 2576, ix = x => x * 1449 / 764, iy = y => y * 2576 / 1332;
const box = (t, n, x0, y0, x1, y1, w = 1, tall = 0) => [t, n, ox(x0), oy(y0), ox(x1), oy(y1), w, tall];
// 家：[西の x, 東の x, 上の境, 下の境, 戸の境 a, b]（盤の座標と行の境）
const HS = [[319.5, 679.5, 3, 10, 6, 8], [319.5, 481.5, 12, 19, 15, 17], [517.5, 697.5, 12, 19, 15, 17], [319.5, 481.5, 20, 29, 24, 26], [517.5, 697.5, 20, 29, 24, 26], [319.5, 625.5, 30, 33, 31, 33], [319.5, 625.5, 34, 37, 35, 37]];
const A = [
  box('neighbor', '屋根', -99, -99, 9999, 9999, 0, 1),
  box('street', '雪の路地', 430, 230, 1390, 2440),
  box('street', '木屋町通', 430, -99, 600, 9999),
  box('neighbor', '高瀬川', 160, -99, 430, 9999, 0, 0),
  box('street', '橋', 140, 410, 450, 590),
  box('garden', '柳', 380, 150, 470, 320, 0), box('garden', '柳', 380, 690, 470, 850, 0), box('garden', '柳', 380, 1780, 470, 1950, 0),
  ...HS.map(([x0, x1, k0, k1], k) => box('tatami', `料理屋${'一二三四五六七'[k]}`, ix(x0), iy(W.rb(k0)), ix(x1), iy(W.rb(k1)))),
  ...[[571.5, 679.5, 6, 10, 0], [607.5, 697.5, 15, 19, 2], [607.5, 697.5, 24, 29, 4]].map(([x0, x1, k0, k1, k]) => box('garden', `料理屋${'一二三四五六七'[k]}の中庭`, ix(x0), iy(W.rb(k0)), ix(x1), iy(W.rb(k1))))
];
const H = [];
for (let i = 0; i < N; i++) { let a = null; for (const r of A) if (cx(i) >= r[2] && cx(i) < r[4] && cy(i) >= r[3] && cy(i) < r[5]) a = r;
  H.push([a[0], a[1], a[6] ? null : a[1], a[7] ? 'tall' : null, a[6]]); }
const G = [];
HS.forEach(([X0, X1, k0, k1, da, db], k) => {
  W.Hz(G, 'wall', k0, X0, X1); W.Hz(G, 'wall', k1, X0, X1);
  W.V(G, 'wall', X0, k0, k1, [['door', da, db]]);                                   // 西の戸（通りへ）
  if (k === 0) { W.V(G, 'wall', X1, k0, k1); W.V(G, 'wall', 463.5, k0, k1, [['door', 6, 7]]); W.Hz(G, 'shoji', 6, 463.5, X1); W.V(G, 'shoji', 571.5, k0, 6); W.V(G, 'shoji', 571.5, 6, k1); }
  if (k === 1 || k === 3) { const kp = k === 1 ? 15 : 25; W.V(G, 'wall', X1, k0, k1); W.V(G, 'shoji', 391.5, kp, k1); W.Hz(G, 'wall', kp, 391.5, X1); }
  if (k === 2 || k === 4) { const kp = k === 2 ? 15 : 24; W.V(G, 'wall', X1, k0, k1); W.V(G, 'shoji', 589.5, k0, kp); W.Hz(G, 'shoji', kp, X0, X1, [['window', 616.5, 706.5]]); W.V(G, 'shoji', 607.5, kp, k1); }
  if (k === 5 || k === 6) { const kr = k === 5 ? 31 : 35; W.V(G, 'wall', 481.5, k0, k1, [['door', kr, kr + 1]]); W.V(G, 'wall', X1, k0, k1, [['shoji', kr, kr + 1]]); }
});
M.f7 = { hex: HX, A: [], G, H };
const js = JSON.stringify(M);
fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js); fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
const c = {}; H.forEach(h => { const n = h[1] + (h[4] ? '' : '×'); c[n] = (c[n] || 0) + 1; }); console.log(JSON.stringify(c), G.length);
