// v477：油小路と七条の辻（f12、絵 b16.jpg＝src/gemini/aburanokoji_src.jpg を 1146×1997 に）。1マス80cm、31×64マス。node tools/abura_map.js
// 座標は b16.jpg の画素（＝盤の座標）。
const fs = require('fs'), M = require('../mapdata_node.js'), W = require('./wallkit.js');
const HX = Object.assign({}, M.f7.hex, { cols: 31, rows: 64, W: 1146, H: 1998, scale_cm: 80, k: 1.5 });
const C = M.grid.cols, R = M.grid.rows, N = C * R;
const cx = i => HX.origin[0] + (i % C) * HX.HW + (Math.floor(i / C) % 2 ? HX.HW / 2 : 0), cy = i => HX.origin[1] + Math.floor(i / C) * HX.S * 1.5;
const box = (t, n, x0, y0, x1, y1, w = 1, tall = 0) => ({ t, n, w, tall, in: (x, y) => x >= x0 && x < x1 && y >= y0 && y < y1 });
const A = [
  box('neighbor', '町家の屋根', -99, -99, 9999, 9999, 0, 1),
  box('street', '油小路通', 455, -99, 700, 9999), box('street', '七条通', -99, 785, 9999, 1045),
  box('street', '軒下', 415, -99, 455, 460), box('street', '軒下', 700, -99, 735, 455), box('street', '軒下', 415, 1080, 455, 9999), box('street', '軒下', 690, 1100, 725, 1540), // 縁台や樽のある軒先（通れる）
  box('neighbor', '自身番', 708, 600, 840, 760, 0, 1),
  box('garden', '本光寺の境内', 735, 1580, 1146, 1997), box('neighbor', '本光寺の堂', 1000, 1680, 9999, 1950, 0, 1), box('neighbor', '題目石塔', 860, 1650, 920, 1710, 0, 0),
  box('street', '山門', 690, 1630, 735, 1925)
];
const H = [];
for (let i = 0; i < N; i++) { if (i % C >= HX.cols || Math.floor(i / C) >= HX.rows) { H.push(['void', '盤の外', null, null, 0]); continue; }
  let a = null; for (const r of A) if (r.in(cx(i), cy(i))) a = r;
  H.push([a.t, a.n, a.w ? null : a.n, a.tall ? 'tall' : null, a.w]); }
const G = [];
W.Vy(G, 'wall', 735, 1560, 1997, [['door', 1680, 1880]]);   // 本光寺の土塀と山門
M.f12 = { hex: HX, A: [], G, H };
const js = JSON.stringify(M);
fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js); fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
const c = {}; H.forEach(h => { const n = h[1] + (h[4] ? '' : '×'); c[n] = (c[n] || 0) + 1; }); console.log(JSON.stringify(c), G.length);
