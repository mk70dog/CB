// 先斗町の新しい盤 f5 を図面から作る。python3 tools/ponto_cells.py && node tools/ponto_map.js [出力フォルダ（なければ本体）]
const fs = require('fs'), path = require('path'), M = require('../mapdata_node.js'), { V, Hz, kb } = require('./wallkit.js'), J = JSON.parse(fs.readFileSync('/tmp/ponto_cells.json'));
const OUT = process.argv[2] || path.join(__dirname, '..'), T = { w: 'wall', s: 'shoji', d: 'door', g: 'window', o: 'open' }, G = [];
for (const [k, x0, y0, x1, y1, op] of J.L) {
  if (Math.abs(x0 - x1) < .1) V(G, T[k], x0, kb(y0), kb(y1), op.map(([t, a, b]) => [T[t], kb(a), kb(b)]));
  else Hz(G, k === 'd' ? 'wall' : T[k], kb(y0), x0, x1, op.map(([t, a, b]) => [T[t], a, b])); } // 北の木戸は閉まっている＝壁
const f = M.f5; f.G = G.filter(g => g[0] !== 'open'); f.H = J.H; f.A = []; delete f.GO; Object.assign(f.hex, { cols: 31, rows: 58, W: 1147, H: 1812, scale_cm: 90 });
const js = JSON.stringify(M); fs.writeFileSync(path.join(OUT, 'mapdata_node.js'), 'module.exports=' + js); fs.writeFileSync(path.join(OUT, 'mapdata.js'), 'const MAPDATA=' + js + ';');
const c = {}; f.H.forEach(h => { const k = h[1] + (h[2] ? '・' + h[2] : '') + (h[4] ? '' : '×'); c[k] = (c[k] || 0) + 1; }); console.log(JSON.stringify(c), f.G.length);
