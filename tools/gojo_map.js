// v331：決闘の盤 f8＝雪の五条大橋（art/gojo_gemini_src.jpg → b13.jpg）。node tools/gojo_map.js
// v404：橋の幅を絵の板の幅（3マス）に合わせる（南の欄干の上の行は河原・川）
// 西から：町家の屋根・西の川端の道・石垣（はしごの所だけ下りられる）・雪の河原・鴨川・雪の河原・石垣・東の川端の道・屋根。まん中を東西に五条大橋
const fs = require('fs'), M = require('../mapdata_node.js');
const HX = M.f1.hex, C = M.grid ? M.grid.cols : HX.cols, R = M.grid ? M.grid.rows : HX.rows, N = C * R; // v412：マス目は盤ぜんぶで同じ（外は盤の外）
const cx = i => HX.origin[0] + (i % C) * HX.HW + (Math.floor(i / C) % 2 ? HX.HW / 2 : 0), cy = i => HX.origin[1] + Math.floor(i / C) * HX.S * 1.5;
const ox = x => x * 764 / 1449, oy = y => y * 1332 / 2576;
const rowY = r => HX.origin[1] + r * HX.S * 1.5, sy = y => { const r = Math.round((oy(y) - HX.origin[1]) / (HX.S * 1.5) - .5); return +((rowY(r) + rowY(r + 1)) / 2).toFixed(2); };
const sx = x => 31.5 + 18 * Math.round((ox(x) - 31.5) / 18);
const box = (t, n, x0, y0, x1, y1, w = 1, tall = 0) => [t, n, ox(x0), oy(y0), ox(x1), oy(y1), w, tall];
const A = [
  box('neighbor', '屋根', -99, -99, 9999, 9999, 0, 1),
  box('street', '川端の道', 165, -99, 285, 9999), box('street', '川端の道', 1160, -99, 1270, 9999),
  box('garden', '河原', 285, -99, 480, 9999), box('garden', '河原', 950, -99, 1160, 9999),
  box('neighbor', '鴨川', 480, -99, 950, 9999, 0, 0),
  box('street', '五条大橋', -99, 1160, 9999, 1350)
];
const H = [];
for (let i = 0; i < N; i++) { if (i % C >= HX.cols || Math.floor(i / C) >= HX.rows) { H.push(['void', '盤の外', null, null, 0]); continue; } let a = null; for (const r of A) if (cx(i) >= r[2] && cx(i) < r[4] && cy(i) >= r[3] && cy(i) < r[5]) a = r;
  H.push([a[0], a[1], a[6] ? null : a[1], a[7] ? 'tall' : null, a[6]]); }
const G = [], BT = sy(1160), BB = sy(1350);
const wallV = (x, gaps) => { const X = sx(x); let y = -10; for (const [g0, g1] of [...gaps.map(([a, b]) => [sy(a), sy(b)]), [BT, BB]].sort((p, q) => p[0] - q[0]).concat([[1340, 1340]])) { if (g0 > y) G.push(['wall', X, y, X, g0]); y = g1; } };
wallV(285, [[490, 630], [1800, 1930]]); wallV(1160, [[510, 670], [1720, 1870]]);
G.push(['wall', sx(285), BT, sx(1160), BT], ['wall', sx(285), BB, sx(1160), BB]); // 橋の欄干（橋から河原へは下りられない）
M.f8 = { hex: HX, A: [], G, H };
const js = JSON.stringify(M);
fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js); fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
