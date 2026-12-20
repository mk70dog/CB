// v427：ダルマさんが盤の編集で作った木屋町（logs/20261220-121234_v424_map）を、新しい絵（v426）に合わせて直して入れる。
//   node tools/kiyamachi_fix426.js 送られた map.json
const fs = require('fs'), path = require('path');
const S0 = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const M = require('../mapdata_node.js'); M.f7.H = S0.f7.H; M.f7.G = S0.f7.G;
global.MAPDATA = M; delete require.cache[require.resolve('../engine.js')]; const E = require('../engine.js');
const fl = 6, H = E.HXI[fl], C = E.COLS;
const id = s => { const m = s.match(/([A-Z]+)(\d+)/); let r = 0; for (const ch of m[1]) r = r * 26 + ch.charCodeAt(0) - 64; return (r - 1) * C + (+m[2] - 1); };
const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const X = (a, b, c, d) => cr(a, b, c) * cr(a, b, d) < 0 && cr(c, d, a) * cr(c, d, b) < 0;
const IP = (a, b, c, d) => { const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], den = r[0] * s[1] - r[1] * s[0], t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den; return [a[0] + t * r[0], a[1] + t * r[1]]; };
const T = v => +v.toFixed(2);
function setEdge(i, j, type) { // 盤の編集の「さかい目」と同じ：そこをまたぐ線を切って、さかい目に1本置く
  const A = [E.cx(i), E.cy(i)], B = [E.cx(j), E.cy(j)], G2 = [];
  for (const g of M.f7.G) { const Cc = [g[1], g[2]], D = [g[3], g[4]]; if (!X(A, B, Cc, D)) { G2.push(g); continue; }
    const P = IP(A, B, Cc, D), L = Math.hypot(D[0] - Cc[0], D[1] - Cc[1]), u = [(D[0] - Cc[0]) / L, (D[1] - Cc[1]) / L], gap = 10.5;
    const e1 = [P[0] - u[0] * gap, P[1] - u[1] * gap], s2 = [P[0] + u[0] * gap, P[1] + u[1] * gap];
    if ((e1[0] - Cc[0]) * u[0] + (e1[1] - Cc[1]) * u[1] > 1) G2.push([g[0], Cc[0], Cc[1], T(e1[0]), T(e1[1])]);
    if ((D[0] - s2[0]) * u[0] + (D[1] - s2[1]) * u[1] > 1) G2.push([g[0], T(s2[0]), T(s2[1]), D[0], D[1]]); }
  const Mi = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = [-(B[1] - A[1]) / L, (B[0] - A[0]) / L], h = E.S * .5;
  G2.push([type, T(Mi[0] - n[0] * h), T(Mi[1] - n[1] * h), T(Mi[0] + n[0] * h), T(Mi[1] + n[1] * h)]); M.f7.G = G2; }
const edges = (pa, pb) => { const o = []; for (let i = 0; i < E.N; i++) for (let d = 0; d < 6; d++) { const j = E.NB[i * 6 + d]; if (j < 0 || !H[i].walk || !H[j].walk) continue; if (pa(i) && pb(j)) o.push([i, j]); } return o; };
const nm = n => i => H[i].name === n, row = (r, cs) => i => Math.floor(i / C) === r && cs.includes(i % C);
let n = 0; const put = (L, t) => L.forEach(([i, j]) => { setEdge(i, j, t); n++; });
// 1. 一・二・四軒目の西の入り口（光る障子）
for (const h of ['料理屋一', '料理屋二', '料理屋四']) put(edges(nm(h), nm('木屋町通')), 'shoji');
// 2. 五軒目の座敷と中庭のあいだ（障子）
put(edges(nm('料理屋五'), nm('料理屋五の中庭')), 'shoji');
// 3. 六・七軒目の、あいだの路地に面した障子（絵の明かりの所）。v424 の盤ですでに戸・襖のある所もそろえて障子に
const R = s => id(s + '1') / C | 0;
put(edges(row(R('AY'), [15, 20, 21, 22, 23]), row(R('AZ'), [14, 15, 16, 19, 20, 21, 22, 23, 24])), 'shoji');
put(edges(row(R('BB'), [14, 20, 21, 22, 23]), row(R('BA'), [13, 14, 15, 19, 20, 21, 22, 23, 24])), 'shoji');
put(edges(row(R('BF'), [21, 22, 23]), row(R('BG'), [20, 21, 22, 23, 24])), 'shoji');
const js = JSON.stringify(M);
fs.writeFileSync(path.join(__dirname, '../mapdata_node.js'), 'module.exports=' + js); fs.writeFileSync(path.join(__dirname, '../mapdata.js'), 'const MAPDATA=' + js + ';');
console.log('edges set', n, 'lines', M.f7.G.length);
