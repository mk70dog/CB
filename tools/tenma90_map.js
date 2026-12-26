// 天満屋の盤 f18（一階）・f19（二階）を90cmの図面から作る。python3 tools/tenma90_cells.py && node tools/tenma90_map.js
const fs = require('fs'), M = require('../mapdata_node.js'), { V, Hz, kb } = require('./wallkit.js'), J = JSON.parse(fs.readFileSync('/tmp/tenma90_cells.json'));
const T = { w: 'wall', s: 'shoji', d: 'door', g: 'window', o: 'open' }, half = x => Math.abs(((x - 13.5) / 18) % 1) < .01 ? 1 : 0;
for (const fl of [0, 1]) { const G = [];
  for (const [k, x0, y0, x1, y1, op] of J['L' + fl]) x0 === x1 ? V(G, T[k], x0, kb(y0), kb(y1), op.map(([t, a, b]) => [T[t], kb(a), kb(b)])) : Hz(G, T[k], kb(y0), x0, x1, op.map(([t, a, b]) => [T[t], a + 9 * half(a), b - 9 * half(b)]));
  const k0 = 'f' + (18 + fl); if (!M[k0]) M[k0] = { hex: Object.assign({}, M.f14.hex) }; const f = M[k0]; f.G = G.filter(g => g[0] !== 'open'); f.H = J['H' + fl]; f.A = []; delete f.GO; Object.assign(f.hex, { cols: J.cols, rows: J.rows, W: J.W, H: J.HH, scale_cm: 90, k: 1 });
  const c = {}; f.H.forEach(h => { const k = h[1] + (h[4] ? '' : '×'); c[k] = (c[k] || 0) + 1; }); console.log(JSON.stringify(c), G.length); }
const js = JSON.stringify(M); fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js); fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
