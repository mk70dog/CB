// 祇園の白川：歩いて渡れる・走れない・水音　node tools/mizu_test.js
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js'), C = 31; let ng = 0; const ok = (t, c) => { console.log(c ? 'よし' : 'だめ', t); if (!c) ng++; };
const mk = (r, q) => { const st = E.scenario('dochu'); st.units.forEach((u, k) => { if (k !== 1) { u.i = k === 0 ? 5 * C + 25 : 50 * C + 10 + k; } }); const u = st.units[1]; u.i = r * C + q; u.dir = 0; for (let d = 0; d < 6; d++) { u.dir = d; const s = E.applyPlan(st, u, [{ c: 'fwd', s: 'l' }]); if (s.ok && Math.floor(s.i / C) > r) break; } return [st, u]; };
{ const [st, u] = mk(25, 10); const s = E.applyPlan(st, u, [{ c: 'fwd', s: 'l' }]); ok('縁側から白川へ下りられる', s.ok && E.wetAt(7, s.i)); ok('水に入ったら「走る」は置けない', !E.canAdd(st, u, [{ c: 'fwd', s: 'l' }], { c: 'run' }) && !E.canAdd(st, u, [{ c: 'fwd', s: 'l' }], { c: 'run', s: 'l' }));
  const p = [0, 1, 2, 3].map(k => ({ c: 'fwd', s: k & 1 ? 'r' : 'l' })), t = E.applyPlan(st, u, p); ok('4手で4マス進める（遅れない）', t.ok && E.dist(t.i, u.i) === 4 && !t.lag); }
{ const [st, u] = mk(51, 8); ok('道では「前へ」のあと走れる', E.canAdd(st, u, [{ c: 'fwd', s: 'l' }], { c: 'run', s: 'l' }) || E.canAdd(st, u, [{ c: 'fwd', s: 'l' }], { c: 'run' })); }
console.log('だめ', ng); process.exit(ng ? 1 : 0);
