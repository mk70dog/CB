// v641：近江屋の盤 f1・f2 を図面（omiya_plan.py・omiya_cells.py）から作り直す。python3 tools/omiya_cells.py && node tools/omiya_map.js
const fs = require('fs'), M = require('../mapdata_node.js'), { V, Hz, kb } = require('./wallkit.js'), J = JSON.parse(fs.readFileSync('/tmp/omiya_cells.json'));
const T = { w: 'wall', s: 'shoji', d: 'door', g: 'window', o: 'open' };
['f1', 'f2'].forEach((f, n) => { const G = [];
  for (const [k, x0, y0, x1, y1, op] of J.L[n]) {
    if (x0 === x1) V(G, T[k], x0, kb(y0), kb(y1), op.map(([t, a, b]) => [n === 1 && x0 === 391.5 ? 'wall' : T[t], kb(a), kb(b)])); // 押入の襖は開かない（壁と同じ）
    else Hz(G, T[k], kb(y0), x0, x1, op.map(([t, a, b]) => [T[t], a, b])); }
  M[f].G = G.filter(g => g[0] !== 'open'); M[f].H = J.H[n]; M[f].A = []; delete M[f].GO; });
const js = JSON.stringify(M); fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js); fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
for (const f of ['f1', 'f2']) { const c = {}; M[f].H.forEach(h => { const k = h[1] + (h[2] ? '・' + h[2] : '') + (h[4] ? '' : '×'); c[k] = (c[k] || 0) + 1; }); console.log(f, JSON.stringify(c), M[f].G.length); }
