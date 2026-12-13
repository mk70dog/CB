global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js');
const kind = process.argv[2] || 'duel', smartSide = process.argv[3] || 'tosa', G = +process.argv[4] || 40;
const res = {}; const t0 = Date.now();
for (let g = 0; g < G; g++) { const st = E.scenario(kind); st.seed = g + 1; const R = E.rng(g * 31 + 7);
  while (!st.over) { const pl = {}; for (const u of st.units) pl[u.id] = u.side === smartSide ? E.aiSmart(st, u, R) : E.aiPlan(st, u, R); E.resolveTurn(st, pl, {}); E.checkOver && E.checkOver(st); }
  res[st.over.win] = (res[st.over.win] || 0) + 1; }
console.log(kind, 'smart=' + smartSide, res, ((Date.now() - t0) / G / 1000).toFixed(1) + 's/局');
