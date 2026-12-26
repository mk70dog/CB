// 油小路の盤 f12（七条の辻）を90cmの図面から作る。python3 tools/abura90_cells.py && node tools/abura90_map.js
const fs = require('fs'), M = require('../mapdata_node.js'), { V, Hz, kb } = require('./wallkit.js'), J = JSON.parse(fs.readFileSync('/tmp/abura90_cells.json'));
const T = { w: 'wall', s: 'shoji', d: 'door', g: 'window', o: 'open' }, half = x => Math.abs(((x - 13.5) / 18) % 1) < .01 ? 1 : 0, G = [];
for (const [k, x0, y0, x1, y1, op] of J.L) x0 === x1 ? V(G, T[k], x0, kb(y0), kb(y1), op.map(([t, a, b]) => [T[t], kb(a), kb(b)])) : Hz(G, T[k], kb(y0), x0, x1, op.map(([t, a, b]) => [T[t], a + 9 * half(a), b - 9 * half(b)]));
const f = M.f12; f.G = G.filter(g => g[0] !== 'open'); f.H = J.H; f.A = []; delete f.GO; Object.assign(f.hex, { cols: J.cols, rows: J.rows, W: J.W, H: J.HH, scale_cm: 90, k: 1 });
// 行けないマス（塀と蔵のすき間など）は、入れないマスにする
{ global.MAPDATA = M; delete require.cache[require.resolve('../engine.js')]; const E = require('../engine.js'), fl = 11, s = [...Array(E.N).keys()].find(i => E.HXI[fl][i].name === '七条通' && E.HXI[fl][i].walk), S = new Set([s]), q = [s]; while (q.length) { const i = q.shift(); for (let d = 0; d < 6; d++) { const t = E.stepTo(fl, i, d); if (t && t[0] === fl && !S.has(t[1])) { S.add(t[1]); q.push(t[1]); } } } f.H.forEach((h, i) => { if (h[4] && !S.has(i)) h[4] = 0; }); delete require.cache[require.resolve('../engine.js')]; }
const js = JSON.stringify(M); fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js); fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
// 点検：行けない所・口の広さ
global.MAPDATA = M; const E = require('../engine.js'), fl = 11, W = {}, st0 = [...Array(E.N).keys()].find(i => E.HXI[fl][i].name === '七条通' && E.HXI[fl][i].walk), S = new Set([st0]), q = [st0];
while (q.length) { const i = q.shift(); for (let d = 0; d < 6; d++) { const t = E.stepTo(fl, i, d); if (!t || t[0] !== fl) continue; const a = E.HXI[fl][i].name, b = E.HXI[fl][t[1]].name; if (a < b) W[a + '－' + b] = (W[a + '－' + b] || 0) + 1; if (!S.has(t[1])) { S.add(t[1]); q.push(t[1]); } } }
console.log('歩ける', E.HXI[fl].filter(h => h.walk).length, '行ける', S.size, '行けない', E.HXI[fl].map((h, i) => h.walk && !S.has(i) ? E.idOf(i) + h.name : 0).filter(Boolean).join(' ')); console.log(Object.entries(W).map(([a, n]) => a + n).join(' / '));
