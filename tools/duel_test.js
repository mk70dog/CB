// 決闘・乱戦を（引数で場面） AI どうしで 200 回。勝ち負け・長さ・三すくみの出方を数える
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js');
const res = {}, ev = { 返し: 0, 気攻めで崩す: 0, 押す: 0, 踏み込み: 0, 当たり: 0, はずれ: 0 }; let turns = 0, err = 0;
for (let g = 0; g < 200; g++) {
  const st = E.scenario(process.argv[2] || 'duel'); st.seed = 1000 + g; const R = E.rng(g * 31 + 7);
  try { while (!st.over) { const plans = {}; st.units.forEach(u => plans[u.id] = E.aiPlan(st, u, R));
      const r = E.resolveTurn(st, plans, {}); for (const e of r.ev) { const d = e.d || {};
        if (d.type === 'oji') ev.返し++; if (d.type === 'seme') ev[d.res === 'break' ? '気攻めで崩す' : '押す']++;
        if (d.type === 'atk') { ev[d.res === 'はずれ' ? 'はずれ' : '当たり']++; if (d.aM.some(x => x[0] === '踏み込み')) ev.踏み込み++; } } } }
  catch (e) { err++; if (err < 3) console.log(e.stack); }
  res[st.over ? st.over.win : '?'] = (res[st.over ? st.over.win : '?'] || 0) + 1; turns += st.turn - 1;
}
console.log(res, '平均ターン', (turns / 200).toFixed(1), ev, 'エラー', err);
