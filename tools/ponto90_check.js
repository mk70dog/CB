// 先斗町（1マス90cm）の点検：戸口・縁側の口ごとに、別々のマスで通り抜けられる人数を数える。node tools/ponto90_check.js
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js'), fl = 4, md = MAPDATA.f5;
const nm = i => E.HXI[fl][i].name, walk = i => E.HXI[fl][i].walk, X = (i) => [E.cx(i), E.cy(i)];
const seg = (a, b, c, d) => { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
const pairs = new Map(); for (let i = 0; i < E.N; i++) if (walk(i)) for (let d = 0; d < 6; d++) { const j = E.NB[i * 6 + d]; if (j < 0 || j < i || !walk(j) || nm(i) === nm(j)) continue; const t = E.stepTo(fl, i, d); if (!t) continue;
  const g = md.G.filter(g => ['door', 'shoji'].includes(g[0]) && seg(X(i), X(j), [g[1], g[2]], [g[3], g[4]]))[0]; const k = [nm(i), nm(j)].sort().join(' ⇔ ') + (g ? '｜' + (g[0] === 'door' ? '板戸' : '障子') + Math.round(Math.hypot(g[3] - g[1], g[4] - g[2]) / .4) + 'cm@' + Math.round(g[1]) + ',' + Math.round(g[2]) : '｜開いた口'); if (!pairs.has(k)) pairs.set(k, []); pairs.get(k).push([i, j]); }
// 開いた口は、離れた所にあるものを別々に数える
const out = []; for (const [k, P] of pairs) { const G = []; for (const p of P) { const g = G.find(g => g.some(q => E.dist(q[0], p[0]) <= 2)); g ? g.push(p) : G.push([p]); }
  for (const g of G) { let best = 0; const L = g; const rec = (n, used) => { best = Math.max(best, used.size / 2); for (let m = n; m < L.length; m++) if (!used.has(L[m][0]) && !used.has(L[m][1])) { used.add(L[m][0]); used.add(L[m][1]); rec(m + 1, used); used.delete(L[m][0]); used.delete(L[m][1]); } }; if (L.length < 14) rec(0, new Set()); else best = 9; out.push([best, g.length, k, E.idOf(g[0][0])]); } }
out.sort((a, b) => a[0] - b[0]); console.log('せまい口（1人ずつ）'); out.filter(o => o[0] < 2).forEach(o => console.log(' ', o[3], o[2], '辺' + o[1])); console.log('2人以上', out.filter(o => o[0] >= 2 && !/開いた口/.test(o[2])).map(o => `${o[3]} ${o[2]}:${o[0]}人`).join(' / '));
module.exports = { out };
