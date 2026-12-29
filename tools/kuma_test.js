// v841 の「熊の胆の続き」を確かめる：node tools/kuma_test.js
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js'); const id = (r, c) => r * 31 + c - 1;
const base = () => { const st = E.scenario('ikedaya'); st.seed = 3; st.temax = 4; st.judge = 'fuda'; st.units.forEach(u => { u.fl = 14; u.delay = 0; u.stay = false; }); Object.assign(st.units[1], { fl: 13, i: id(41, 16), dir: 2, life: 4, mor: 6 }); return st; };
const turn = (st, p, f) => { const pl = {}; st.units.forEach(u => pl[u.id] = []); pl[1] = p; if (f) f(st.units[1]); const r = E.resolveTurn(st, pl, { react: () => null }), u = st.units[1]; console.log('  ', r.ev.filter(e => /稔麿/.test(e.t)).map(e => e.seg + e.t).join('／'), JSON.stringify({ life: u.life, delay: u.delay, kc: u.kc, lag: E.lagOf(u) })); return r; };
let ng = 0; const ck = (n, a, b) => { const ok = JSON.stringify(a) === JSON.stringify(b); if (!ok) ng++; console.log(ok ? '○' : '×', n, JSON.stringify(a)); }, K = () => ({ c: 'kuma' }), F = () => ({ c: 'fwd', s: 'r' });
let st = base(), u = st.units[1]; turn(st, [K()]); ck('遅れなし：3手で飲む', [u.life, u.kc || 0, u.delay], [5, 0, 0]);
st = base(); u = st.units[1]; turn(st, [F(), K()], u => u.delay = 1); ck('遅れ1：1手残る', [u.life, u.kc, u.delay], [4, 1, 1]);
ck('次の巡は3手まで置ける', [E.canAdd(st, u, [], { c: 'kuma' }), E.canAdd(st, u, [F(), F(), F()], F())], [false, false]); const i0 = u.i; turn(st, [F()]); ck('1手目で飲み終わり、つづけて動く', [u.life, u.kc, u.delay, E.dist(i0, u.i)], [5, 0, 0, 1]);
st = base(); u = st.units[1]; turn(st, [K()], u => u.delay = 3); ck('遅れ3：2手残る', [u.life, u.kc, u.delay], [4, 2, 2]); u.delay += 1; turn(st, []); ck('さらに遅れ1が付いても、遅れのあとに飲む', [u.life, u.kc, u.delay], [5, 0, 0]);
st = base(); u = st.units[1]; turn(st, [K()], u => u.delay = 3); u.delay += 3; turn(st, []); ck('遅れ3＋続き2：また1手残る', [u.life, u.kc, u.delay], [4, 1, 1]); turn(st, []); ck('その次で飲む', [u.life, u.kc], [5, 0]);
st = base(); u = st.units[1]; turn(st, [K()], u => u.delay = 3); u.life = 2; turn(st, []); ck('斬られたら、なくなる', [u.life, u.kc, u.delay, u.spUsed.kuma], [2, 0, 0, 1]);
console.log(ng ? '×' + ng : 'すべてよし'); process.exit(ng ? 1 : 0);
