// v643：札を待って止まったときに先に見せる結果（part）が、最後の本当の結果の頭と同じか確かめる。node tools/fuda_part_test.js
global.MAPDATA = require(__dirname + '/../mapdata_node.js'); const E = require(__dirname + '/../engine.js');
const J = f => f.ev.filter(e => e.d && ['atk', 'guard', 'rx'].includes(e.d.type) || ['out', 'drop'].includes(e.kind)).map(e => e.t); let n = 0, bad = 0, moot = 0, multi = 0;
for (const kind of ['yagi2', 'omiya', 'brawl', 'hanaya', 'sanjo']) for (let g = 0; g < 12; g++) { const st = E.scenario(kind); st.temax = 4; st.seed = 900 + g; st.judge = 'fuda'; const R = E.rng(st.seed);
  while (!st.over && st.turn <= 10) { E.useOpen(st); const plans = {}; for (const u of st.units) if (!u.out) plans[u.id] = E.aiPlan(st, u, R); const picks = [], parts = [], react = {}; let K = 0, res;
    for (let z = 0; z < 60; z++) { let i = 0; const hook = (s, role, info, hand) => { const k = i++; if (picks[k] != null) return picks[k]; if (s !== 'mima') return picks[k] = E.aiFuda(st, s, role, info, hand); K = k; return null; }; res = E.resolveTurn(JSON.parse(JSON.stringify(st)), plans, { react, pick: hook }); if (!res.pending) break; if (res.part) parts.push([res.part.seg, J(res.part)]); if (res.pending.moot) moot++; picks[K] = res.pending.hand[0]; }
    let i = 0; res = E.resolveTurn(st, plans, { react, pick: () => picks[i++] });
    for (const [seg, L] of parts) { n++; if (L.length) multi++; const F = J(res.frames.find(f => f.seg === seg) || { ev: [] }); if (L.some((t, k) => t !== F[k])) { bad++; if (bad < 4) console.log(kind, g, st.turn, seg, L, F); } } } }
console.log('止まった回数', n, '先に見せた結果あり', multi, 'ちがい', bad, '相手がもう倒れた', moot);
