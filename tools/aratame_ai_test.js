// v866：長州の AI の札だけを確かめる（対局はしない）。いろいろな置き方で、客が襖を開けない・間者が新選組の正面に無防備で残らない
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js'); let n = 0, op = 0, bad = 0, kk = 0, fr = 0, mv = [0, 0], tot = [0, 0], bk = 0; const near = {};
for (let s = 1; s <= 400; s++) { const st = E.scenario('aratame'); st.seed = s; st.judge = 'fuda'; st.temax = 4; E.prep(st); st.deployed = true; const R = E.rng(s), IN = [...Array(E.N).keys()].filter(i => E.HXI[4][i] && E.HXI[4][i].walk && E.arIn(i)), used = new Set();
  for (const u of st.units) { if (u.wt) continue; let i; do i = IN[Math.floor(R() * IN.length)]; while (used.has(i)); used.add(i); u.fl = 4; u.i = i; u.dir = Math.floor(R() * 6); } st.ar.al = 1; E.useOpen(st);
  const F = st.units.filter(u => u.koe), A = E.rng(s * 7 + 1), V = E.visibleTo(st, 'tosa');
  for (const u of st.units.filter(u => u.kyaku)) { const p = E.aiSmart(st, u, A, {}), e = E.applyPlan(st, u, p), h = p.some(a => a.c === 'kakushi'), k = u.spy ? 1 : 0; n++; tot[k]++; if (e.i !== u.i) mv[k]++; if ((e.op || []).length) { op++; } if (h) kk++;
    if (k && F.some(w => V.has(w.id) && E.dist(w.i, e.i) === 1 && E.arIn(w.i) && Math.abs(E.relA ? E.relA(w.i, w.dir, e.i) : 99) <= 60.5)) { fr++; if (!h) bad++; } } }
console.log(`札 ${n}・襖を開けた ${op}・正面に残った間者 ${fr}（構えなし ${bad}）・隠し刀 ${kk}・動いた割合 客${(mv[0] / tot[0]).toFixed(2)} 間者${(mv[1] / tot[1]).toFixed(2)}`);
