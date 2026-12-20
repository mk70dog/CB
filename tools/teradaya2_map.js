// v477：伏見 寺田屋の二階（f13、絵 b10.jpg）。一階（f11）と同じ大きさ・同じ縮尺。階段のマスは一階と同じ所（engine の STAIRS で一階とつなぐ）。node tools/teradaya2_map.js
const fs = require('fs'), M = require('../mapdata_node.js'), W = require('./wallkit.js');
const s = 716 / 1146, HX = Object.assign({}, M.f11.hex);
const C = M.grid.cols, R = M.grid.rows, N = C * R;
const cx = i => HX.origin[0] + (i % C) * HX.HW + (Math.floor(i / C) % 2 ? HX.HW / 2 : 0), cy = i => HX.origin[1] + Math.floor(i / C) * HX.S * 1.5;
const box = (t, n, x0, y0, x1, y1, w = 1, tall = 0) => ({ t, n, w, tall, in: (x, y) => x >= x0 * s && x < x1 * s && y >= y0 * s && y < y1 * s });
const A = [
  box('neighbor', '屋根', -99, -99, 9999, 9999, 0, 1),
  box('wood', '二階の廊下', 455, 485, 610, 1390),
  box('stairs', '階段', 448, 555, 545, 725), box('stairs', '階段', 448, 1125, 535, 1290),
  box('tatami', '二階 奥の間', 610, 490, 955, 770), box('tatami', '二階 中の間', 610, 770, 955, 1060), box('tatami', '二階 表の間（龍馬の部屋）', 610, 1060, 955, 1385)
];
const H = [];
for (let i = 0; i < N; i++) { if (i % C >= HX.cols || Math.floor(i / C) >= HX.rows) { H.push(['void', '盤の外', null, null, 0]); continue; }
  let a = null; for (const r of A) if (r.in(cx(i), cy(i))) a = r;
  H.push([a.t, a.n, a.w ? null : a.n, a.tall ? 'tall' : null, a.w]); }
const G = [], S = v => v * s;
W.Vy(G, 'shoji', S(610), S(490), S(1385));
W.Hy(G, 'shoji', S(770), S(610), S(955)); W.Hy(G, 'shoji', S(1060), S(610), S(955));
M.f13 = { hex: HX, A: [], G, H };
const js = JSON.stringify(M);
fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js); fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
const c = {}; H.forEach(h => { const n = h[1] + (h[4] ? '' : '×'); c[n] = (c[n] || 0) + 1; }); console.log(JSON.stringify(c), G.length);
