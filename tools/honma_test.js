global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js');
const res = {}, why = {}; let turns = 0, err = 0; const N0 = +(process.argv[2] || 40);
for (let g = 0; g < N0; g++) { const st = E.scenario('honma'); st.seed = 1000 + g; const R = E.rng(g * 31 + 7);
  try { while (!st.over) { const plans = {}; st.units.forEach(u => plans[u.id] = E.aiPlan(st, u, R)); E.resolveTurn(st, plans, { react: (s, u, v) => E.aiReact(s, u, v) }); } }
  catch (e) { err++; if (err < 3) console.log(e.stack); }
  res[st.over ? st.over.win : '?'] = (res[st.over ? st.over.win : '?'] || 0) + 1; why[st.over ? st.over.why : '?'] = (why[st.over ? st.over.why : '?'] || 0) + 1; turns += st.turn - 1; }
console.log(res, (turns / N0).toFixed(1), why, 'err', err);
