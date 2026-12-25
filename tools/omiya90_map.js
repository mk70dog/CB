// 近江屋の盤 f1・f2 を90cmの図面から作る。python3 tools/omiya90_cells.py && node tools/omiya90_map.js
const fs = require('fs'), M = require('../mapdata_node.js'), { V, Hz, kb } = require('./wallkit.js'), J = JSON.parse(fs.readFileSync('/tmp/omiya90_cells.json'));
const T = { w: 'wall', s: 'shoji', d: 'door', g: 'window', o: 'open' }, half = x => Math.abs(((x - 13.5) / 18) % 1) < .01 ? 1 : 0; // 戸の端がマスの境のまん中に来るときは、半マス内へ（図面の点検と同じ通れる辺の数にする）
['f1', 'f2'].forEach((f, n) => { const G = [];
  for (const [k, x0, y0, x1, y1, op] of J.L[n]) {
    if (x0 === x1) V(G, T[k], x0, kb(y0), kb(y1), op.map(([t, a, b]) => [n === 1 && Math.abs(x0 - 445.5) < 1 ? 'wall' : T[t], kb(a), kb(b)])); // 押入の襖は開かない（壁と同じ）
    else Hz(G, T[k], kb(y0), x0, x1, op.map(([t, a, b]) => [T[t], a + 9 * half(a), b - 9 * half(b)])); }
  M[f].G = G.filter(g => g[0] !== 'open'); M[f].H = J.H[n]; M[f].A = []; delete M[f].GO;
  Object.assign(M[f].hex, { cols: J.cols, rows: J.rows, W: J.W, H: J.HH, scale_cm: 90, k: +(1.2 * 8 / 9).toFixed(4) }); });
const js = JSON.stringify(M); fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js); fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
for (const f of ['f1', 'f2']) { const c = {}; M[f].H.forEach(h => { const k = h[1] + (h[2] ? '・' + h[2] : '') + (h[4] ? '' : '×'); c[k] = (c[k] || 0) + 1; }); console.log(f, JSON.stringify(c), M[f].G.length); }
