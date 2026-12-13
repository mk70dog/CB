// 桜田門：配置を AI に任せた対戦。エラーが出ないことと、勝ちの割合
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js');
const n = +process.argv[2] || 200; let w = { tosa: 0, mima: 0 }, turns = 0, why = {}, ev = {};
for (let g = 0; g < n; g++) {
  const st = E.scenario('sakurada'); st.seed = 1000 + g; const R = E.rng(g * 31 + 7);
  E.deploy(st, 'tosa', R); E.deploy(st, 'mima', R); E.command(st);
  while (!st.over) { const plans = {}; for (const u of st.units) plans[u.id] = E.aiPlan(st, u, R);
    const r = E.resolveTurn(st, plans, { react: (s, u, v) => E.aiReact(s, u, v) });
    for (const e of r.ev) for (const k of ['濠に落ちた', '深い雪', '指揮が届かず']) if (e.t.includes(k)) ev[k] = (ev[k] || 0) + 1; }
  w[st.over.win]++; turns += st.turn - 1; why[st.over.why] = (why[st.over.why] || 0) + 1;
}
console.log(w, turns / n, why, ev);
