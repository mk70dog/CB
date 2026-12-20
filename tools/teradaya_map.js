// v477：伏見 寺田屋の一階（f11、絵 b9.jpg）。絵は畳1枚の幅が約65画素＝1m 約72画素なので、盤は 716×1248（1マス80cm、20×40マス）。node tools/teradaya_map.js
// 座標は絵の画素で書き、s 倍して盤の座標にする。二階（b10）はまだ（階段は上がれない）。
const fs = require('fs'), M = require('../mapdata_node.js'), W = require('./wallkit.js');
const s = 716 / 1146, HX = Object.assign({}, M.f7.hex, { cols: 20, rows: 40, W: 716, H: 1248, scale_cm: 80, k: 0.94 });
const C = M.grid.cols, R = M.grid.rows, N = C * R;
const cx = i => HX.origin[0] + (i % C) * HX.HW + (Math.floor(i / C) % 2 ? HX.HW / 2 : 0), cy = i => HX.origin[1] + Math.floor(i / C) * HX.S * 1.5;
const box = (t, n, x0, y0, x1, y1, w = 1, tall = 0) => ({ t, n, w, tall, in: (x, y) => x >= x0 * s && x < x1 * s && y >= y0 * s && y < y1 * s });
const dot = (n, x, y, r, tall = 1) => ({ t: 'neighbor', n, w: 0, tall, in: (X, Y) => Math.hypot(X - x * s, Y - y * s) <= r * s });
const A = [
  box('neighbor', '隣の家', -99, -99, 9999, 9999, 0, 1),
  box('garden', '裏庭', 175, 105, 955, 480), box('neighbor', '物置', 770, 160, 925, 315, 0, 1), dot('井戸', 620, 290, 38, 0), dot('石灯籠', 312, 300, 18, 0),
  box('doma', '土間', 175, 480, 400, 1390), box('neighbor', '竈', 195, 640, 300, 830, 0, 0),
  box('wood', '板の間', 400, 480, 610, 1310), box('stairs', '階段（二階へは行かない）', 448, 555, 545, 725, 0, 1), box('stairs', '階段（二階へは行かない）', 448, 1125, 535, 1290, 0, 1),
  box('tatami', '奥の間', 610, 490, 955, 770), box('tatami', '中の間', 610, 770, 955, 1060), box('tatami', '表の間', 610, 1060, 955, 1300),
  box('wood', '店先', 400, 1300, 955, 1390),
  box('street', '浜通り', -99, 1390, 9999, 1600), box('street', '石段', 245, 1590, 435, 1690), box('wood', '船着き場', 135, 1690, 525, 1800),
  box('neighbor', '濠川', -99, 1600, 245, 9999, 0, 0), box('neighbor', '濠川', 435, 1600, 9999, 1690, 0, 0), box('neighbor', '濠川', -99, 1800, 9999, 9999, 0, 0), box('neighbor', '濠川', 525, 1690, 9999, 1800, 0, 0)
];
const H = [];
for (let i = 0; i < N; i++) { if (i % C >= HX.cols || Math.floor(i / C) >= HX.rows) { H.push(['void', '盤の外', null, null, 0]); continue; }
  let a = null; for (const r of A) if (r.in(cx(i), cy(i))) a = r;
  H.push([a.t, a.n, a.w ? null : a.n, a.tall ? 'tall' : null, a.w]); }
const G = [], S = v => v * s;
W.Hy(G, 'wall', S(480), S(175), S(610), [['door', S(225), S(335)]]);   // 裏庭と土間・板の間（土間に裏口）
W.Hy(G, 'shoji', S(490), S(610), S(955));                             // 奥の間の北（裏庭へ）
W.Vy(G, 'shoji', S(610), S(490), S(1300));                            // 板の間と座敷
W.Hy(G, 'shoji', S(770), S(610), S(955)); W.Hy(G, 'shoji', S(1060), S(610), S(955)); W.Hy(G, 'shoji', S(1300), S(610), S(955)); // 座敷の仕切り
W.Hy(G, 'wall', S(1390), S(175), S(955), [['door', S(265), S(400)], ['door', S(430), S(600)]]); // 表（土間口と店の入口）
M.f11 = { hex: HX, A: [], G, H };
const js = JSON.stringify(M);
fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js); fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
const c = {}; H.forEach(h => { const n = h[1] + (h[4] ? '' : '×'); c[n] = (c[n] || 0) + 1; }); console.log(JSON.stringify(c), G.length);
