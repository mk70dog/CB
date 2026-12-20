// v404：先斗町（f5）の家の形と壁を絵に合わせて引き直す。node tools/ponto_map3.js
// 茶屋4軒：西の戸（通りへ）、帳場・台所と座敷の仕切り（襖）、東の縁側（手すり＝格子）。二軒目の東は物置の屋根（入れない）
const fs = require('fs'), M = require('../mapdata_node.js'), W = require('./wallkit.js');
const HX = M.f1.hex, C = M.grid ? M.grid.cols : HX.cols, R = M.grid ? M.grid.rows : HX.rows, N = C * R; // v412：マス目は盤ぜんぶで同じ（外は盤の外）
const cx = i => HX.origin[0] + (i % C) * HX.HW + (Math.floor(i / C) % 2 ? HX.HW / 2 : 0), cy = i => HX.origin[1] + Math.floor(i / C) * HX.S * 1.5;
const ox = x => x * 764 / 1449, oy = y => y * 1332 / 2576;
const box = (t, n, x0, y0, x1, y1, w = 1, tall = 0) => [t, n, ox(x0), oy(y0), ox(x1), oy(y1), w, tall];
const A = [
  box('neighbor', '屋根', -99, -99, 9999, 9999, 0, 1),
  box('street', '先斗町通', 440, -99, 610, 9999),
  box('street', '先斗町通', 600, 760, 1010, 925), box('street', '先斗町通', 600, 1820, 1010, 2100),
  box('garden', '路地', -99, 880, 450, 965), box('garden', '路地', -99, 1590, 450, 1665),
  box('garden', '河原', 600, 250, 1225, 2440), box('garden', '河原', 960, 2390, 1225, 2440),
  box('neighbor', '鴨川', 1225, -99, 9999, 9999, 0, 0),
  box('street', '四条通', 440, 2470, 610, 9999)
];
// 盤の座標の四角（x0〜x1、行の境 k0〜k1）で領分を上書き
const BX = [['tatami', '茶屋一', 319.5, 481.5, 3, 11, 1], ['engawa', '茶屋一の縁側', 481.5, 517.5, 7, 11, 1],
  ['tatami', '茶屋二', 319.5, 481.5, 14, 19, 1], ['garden', '茶屋二の坪庭', 319.5, 391.5, 14, 19, 1], ['neighbor', '物置の屋根', 481.5, 527.5, 15, 19, 0, 1],
  ['tatami', '茶屋三', 319.5, 481.5, 20, 29, 1], ['engawa', '茶屋三の縁側', 481.5, 517.5, 24, 29, 1],
  ['tatami', '茶屋四', 319.5, 481.5, 33, 37, 1], ['engawa', '茶屋四の縁側', 481.5, 517.5, 33, 37, 1]];
const H = [];
for (let i = 0; i < N; i++) { if (i % C >= HX.cols || Math.floor(i / C) >= HX.rows) { H.push(['void', '盤の外', null, null, 0]); continue; } let a = null; for (const r of A) if (cx(i) >= r[2] && cx(i) < r[4] && cy(i) >= r[3] && cy(i) < r[5]) a = r;
  let h = [a[0], a[1], a[6] ? null : a[1], a[7] ? 'tall' : null, a[6]];
  for (const [t, n, x0, x1, k0, k1, w, tall] of BX) if (cx(i) >= x0 && cx(i) < x1 && cy(i) > W.rb(k0) && cy(i) < W.rb(k1)) h = [t, n, w ? null : n, tall ? 'tall' : null, w];
  H.push(h); }
const G = [];
// 一軒目
W.Hz(G, 'wall', 3, 319.5, 481.5); W.V(G, 'wall', 319.5, 3, 11, [['door', 6, 8]]); W.V(G, 'wall', 481.5, 3, 7);
W.Hz(G, 'shoji', 7, 319.5, 481.5, [['door', 310.5, 364.5]]); W.Hz(G, 'wall', 7, 481.5, 517.5);
W.V(G, 'shoji', 373.5, 7, 11); W.V(G, 'shoji', 481.5, 7, 11); W.V(G, 'window', 517.5, 7, 11); W.Hz(G, 'wall', 11, 319.5, 517.5);
// 二軒目
W.Hz(G, 'wall', 14, 319.5, 481.5); W.Hz(G, 'wall', 19, 319.5, 481.5); W.V(G, 'wall', 319.5, 14, 19, [['door', 14, 16]]);
W.V(G, 'shoji', 391.5, 14, 19, [['door', 14, 15]]); W.Hz(G, 'shoji', 15, 391.5, 481.5); W.V(G, 'wall', 481.5, 14, 19, [['door', 14, 15]]);
// 三軒目
W.Hz(G, 'wall', 20, 319.5, 481.5); W.Hz(G, 'shoji', 24, 319.5, 481.5, [['door', 310.5, 364.5]]); W.Hz(G, 'wall', 24, 481.5, 517.5); W.Hz(G, 'wall', 29, 319.5, 517.5);
W.V(G, 'wall', 319.5, 20, 29, [['door', 23, 25]]); W.V(G, 'shoji', 373.5, 24, 29); W.V(G, 'wall', 481.5, 20, 29, [['shoji', 24, 29]]); W.V(G, 'window', 517.5, 24, 29);
// 四軒目
W.Hz(G, 'wall', 33, 319.5, 517.5); W.Hz(G, 'wall', 37, 319.5, 517.5); W.V(G, 'wall', 319.5, 33, 37, [['door', 35, 37]]);
W.V(G, 'wall', 481.5, 33, 37, [['shoji', 35, 37]]); W.V(G, 'window', 517.5, 33, 37);
M.f5 = { hex: HX, A: [], G, H };
const js = JSON.stringify(M);
fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js); fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
const c = {}; H.forEach(h => { const n = h[1] + (h[4] ? '' : '×'); c[n] = (c[n] || 0) + 1; }); console.log(JSON.stringify(c), G.length);
