// v323：決闘の盤を2つ足す。f5＝先斗町（art/ponto_gemini_src.jpg）、f6＝河原町・高瀬川（art/kawara_gemini_src.jpg）。node tools/town_maps.js
// 絵（1449×2576）をそのまま盤の大きさ（b5.jpg・b6.jpg、1146×1997）にする。領分は絵から読んだ四角（盤の座標）。家の屋根は入れない・見通しもさえぎる
const fs = require('fs'), M = require('../mapdata_node.js');
const HX = M.f1.hex, C = HX.cols, R = HX.rows, N = C * R;
const cx = i => HX.origin[0] + (i % C) * HX.HW + (Math.floor(i / C) % 2 ? HX.HW / 2 : 0), cy = i => HX.origin[1] + Math.floor(i / C) * HX.S * 1.5;
const ox = x => x * 0.5272, oy = y => y * 0.5168; // 絵の座標 → 盤の座標
const box = (t, n, x0, y0, x1, y1, w = 1, tall = 0) => [t, n, ox(x0), oy(y0), ox(x1), oy(y1), w, tall];
const disk = (t, n, x, y, r = 40) => [t, n, ox(x - r), oy(y - r), ox(x + r), oy(y + r), 0, 0];
const build = A => { const H = [];
  for (let i = 0; i < N; i++) { let a = ['neighbor', '町家', 0, 0, 0, 0, 0, 1]; for (const r of A) if (cx(i) >= r[2] && cx(i) < r[4] && cy(i) >= r[3] && cy(i) < r[5]) a = r;
    H.push([a[0], a[1], a[6] ? null : a[1], a[7] ? 'tall' : null, a[6]]); }
  return { hex: HX, A: [], G: [], H }; };
// 先斗町：石だたみの細い通り。西の路地・中庭、東の中庭、南の大通り
M.f5 = build([
  box('street', '先斗町通', 600, -99, 835, 2410),
  box('garden', '路地', -99, 590, 600, 690),
  box('garden', '中庭', 860, 880, 1040, 1080), box('garden', '中庭', 400, 1250, 590, 1570), box('garden', '中庭', 860, 1180, 1110, 1580),
  box('garden', '路地', 380, 1950, 600, 2100), box('garden', '路地', 860, 1950, 1100, 2100),
  box('street', '四条通', -99, 2100, 9999, 2410)
]);
// 河原町（高瀬川）：西と東の道、まん中に川と橋。柳と石灯籠
M.f6 = build([
  box('street', '西の川端', 600, -99, 800, 2410), box('street', '東の川端', 1040, -99, 1180, 2150),
  box('neighbor', '高瀬川', 815, -99, 1035, 9999, 0, 0),
  box('street', '橋', 750, 1250, 1100, 1480), box('street', '東の路地', 1100, 1230, 9999, 1420),
  box('garden', '路地', -99, 590, 600, 690), box('garden', '中庭', 400, 1250, 590, 1570), box('garden', '路地', 380, 1950, 600, 2120),
  box('street', '三条通', -99, 2150, 815, 2400), box('street', '三条通', 1035, 2150, 9999, 2400),
  disk('garden', '柳', 785, 280), disk('garden', '柳', 1050, 580), disk('garden', '柳', 785, 1050), disk('garden', '柳', 785, 1770), disk('garden', '柳', 1060, 2060), disk('garden', '柳', 785, 2340),
  disk('garden', '石灯籠', 745, 1180, 25), disk('garden', '石灯籠', 745, 1520, 25)
]);
const js = JSON.stringify(M);
fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js);
fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
for (const k of ['f5', 'f6']) { const c = {}; M[k].H.forEach(h => { const n = h[1] + (h[4] ? '' : '×'); c[n] = (c[n] || 0) + 1; }); console.log(k, JSON.stringify(c)); }
