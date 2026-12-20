// v479：三条小橋 池田屋の一階（f14・b17.jpg）と二階（f15・b18.jpg）。絵は art/ikedaya1f・2f_gemini3_src.jpg を 1146×1997 にしたもの。
// 八畳の幅が約240画素＝1m 約67画素なので、盤は 770×1342（1マス80cm、21×43マス）。階段は一階と二階の同じ所（engine の STAIRS）。node tools/ikedaya_map.js
const fs = require('fs'), M = require('../mapdata_node.js'), W = require('./wallkit.js');
const s = 770 / 1146, HX = Object.assign({}, M.f7.hex, { cols: 21, rows: 43, W: 770, H: 1342, scale_cm: 80, k: 1.0 });
const C = M.grid.cols, R = M.grid.rows, N = C * R;
const cx = i => HX.origin[0] + (i % C) * HX.HW + (Math.floor(i / C) % 2 ? HX.HW / 2 : 0), cy = i => HX.origin[1] + Math.floor(i / C) * HX.S * 1.5;
const box = (t, n, x0, y0, x1, y1, w = 1, tall = 0) => ({ t, n, w, tall, in: (x, y) => x >= x0 * s && x < x1 * s && y >= y0 * s && y < y1 * s });
const dot = (n, x, y, r, tall = 0) => ({ t: 'neighbor', n, w: 0, tall, in: (X, Y) => Math.hypot(X - x * s, Y - y * s) <= r * s });
const STAIRS = [box('stairs', '階段', 690, 995, 762, 1240, 0, 1), box('stairs', '階段', 618, 1325, 692, 1560, 0, 1)];
const build = (A, G) => { const H = [];
  for (let i = 0; i < N; i++) { if (i % C >= HX.cols || Math.floor(i / C) >= HX.rows) { H.push(['void', '盤の外', null, null, 0]); continue; }
    let a = null; for (const r of A) if (r.in(cx(i), cy(i))) a = r;
    H.push([a.t, a.n, a.w ? null : a.n, a.tall ? 'tall' : null, a.w]); }
  return { hex: HX, A: [], G, H }; };
const S = v => v * s;
// 一階
const A1 = [
  box('neighbor', '隣の家', -99, -99, 9999, 9999, 0, 1),
  box('street', '裏の通り', 90, 350, 1050, 470),
  box('garden', '中庭', 150, 470, 600, 960), box('neighbor', '土蔵', 240, 480, 525, 690, 0, 1), dot('石灯籠', 250, 800, 25),
  box('doma', '裏の土間', 600, 470, 985, 960), dot('井戸', 762, 790, 40),
  box('wood', '縁側', 150, 960, 600, 992),
  box('tatami', '一階 西の間', 150, 992, 380, 1252), box('tatami', '一階 東の間', 380, 992, 600, 1252),
  box('tatami', '帳場', 150, 1262, 332, 1562), box('doma', '玄関の土間', 332, 1252, 600, 1600), box('tatami', '帳場', 150, 1252, 332, 1262),
  box('wood', '中廊下', 600, 960, 762, 1600), ...STAIRS,
  box('tatami', '奥の間', 762, 992, 985, 1262), box('tatami', '奥の小間', 762, 1262, 985, 1562),
  box('street', '三条通', -99, 1600, 9999, 9999)
];
const G1 = [];
W.Hy(G1, 'wall', S(470), S(90), S(1050), [['door', S(620), S(730)]]);
W.Hy(G1, 'wall', S(992), S(762), S(985));
W.Hy(G1, 'shoji', S(992), S(150), S(600)); W.Vy(G1, 'shoji', S(380), S(992), S(1252)); W.Hy(G1, 'shoji', S(1252), S(150), S(600));
W.Vy(G1, 'shoji', S(332), S(1262), S(1562)); W.Vy(G1, 'shoji', S(600), S(992), S(1252));
W.Vy(G1, 'shoji', S(762), S(992), S(1562)); W.Hy(G1, 'shoji', S(1262), S(762), S(985));
W.Hy(G1, 'wall', S(1600), S(90), S(1050), [['door', S(380), S(520)], ['door', S(620), S(700)]]);
// 二階
const A2 = [
  box('neighbor', '屋根', -99, -99, 9999, 9999, 0, 1),
  box('tatami', '二階 北西の間', 150, 992, 380, 1255), box('tatami', '二階 北の間', 380, 992, 600, 1255),
  box('tatami', '二階 南西の間', 150, 1255, 380, 1562), box('tatami', '二階 南の間（密会の座敷）', 380, 1255, 600, 1562),
  box('wood', '二階の廊下', 600, 960, 762, 1562), ...STAIRS,
  box('tatami', '二階 奥の間', 762, 992, 985, 1262), box('tatami', '二階 奥の小間', 762, 1262, 985, 1562),
  box('wood', '二階の縁', 150, 1562, 600, 1598)
];
const G2 = [];
W.Vy(G2, 'shoji', S(600), S(992), S(1562)); W.Vy(G2, 'shoji', S(380), S(992), S(1562)); W.Hy(G2, 'shoji', S(1255), S(150), S(600)); W.Hy(G2, 'shoji', S(1562), S(150), S(600));
W.Vy(G2, 'shoji', S(762), S(992), S(1562)); W.Hy(G2, 'shoji', S(1262), S(762), S(985));
M.f14 = build(A1, G1); M.f15 = build(A2, G2);
const js = JSON.stringify(M);
fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js); fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
for (const f of [M.f14, M.f15]) { const c = {}; f.H.forEach(h => { const n = h[1] + (h[4] ? '' : '×'); c[n] = (c[n] || 0) + 1; }); console.log(JSON.stringify(c), f.G.length); }
