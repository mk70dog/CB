// 池田屋90cm：図面の道（/tmp/ikg.json）とゲームの道を1辺ずつくらべる。
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js'); const SU = process.argv[2] === 'sumi', TR = process.argv[2] === 'tera' || SU, FL = SU ? [9, 16] : TR ? [10, 12] : [13, 14]; /* tera＝寺田屋 */ E.scenario(SU ? 'sumiya' : TR ? 'hanaya' : 'ikedaya'); const P = JSON.parse(require('fs').readFileSync(SU ? '/tmp/ikg_sumi.json' : TR ? '/tmp/ikg_tera.json' : '/tmp/ikg.json')); const k = (f, i) => f + ':' + i, A = new Set(P.map(([u, v]) => k(u[0], u[1] * E.COLS + u[2]) + '>' + k(v[0], v[1] * E.COLS + v[2]))), B = new Set();
for (const f of FL) for (let i = 0; i < E.N; i++) if (E.HXI[f][i].walk && E.HXI[f][i].name !== '盤の外') for (let d = 0; d < 6; d++) { const t = E.stepTo(f, i, d); if (t) B.add(k(FL.indexOf(f), i) + '>' + k(FL.indexOf(t[0]), t[1])); }
const nm = s => s.split('>').map(x => { const [f, i] = x.split(':'); return '一二'[f] + E.idOf(+i) + E.HXI[FL[+f]][+i].name; }).join('→');
const a = [...A].filter(x => !B.has(x)), b = [...B].filter(x => !A.has(x)); console.log('図面', A.size, 'ゲーム', B.size, '図面だけ', a.length, a.slice(0, 12).map(nm).join(' / '), 'ゲームだけ', b.length, b.slice(0, 12).map(nm).join(' / '));
// 部屋どうしの口の広さ（通れる辺の数。階段は口の数）
const W = {}; for (const x of B) { const [u, v] = x.split('>').map(y => { const [f, i] = y.split(':'); return '一二'[f] + E.HXI[FL[+f]][+i].name; }); if (u < v) W[u + '－' + v] = (W[u + '－' + v] || 0) + 1; }
console.log(Object.entries(W).filter(([, n]) => n < 3).map(([a, n]) => a + n).join(' / ')); console.log('口の数', Object.keys(W).length);
