// v305 試し：刀の届く範囲（REACH2）。決闘・乱戦の勝ち負けと、2マス先の当たり・構えごとの当たりを数える
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js');
const kind = process.argv[2] || 'duel', N = +(process.argv[3] || 200);
const res = {}, by = {}, far = { n: 0, hit: 0 }; let turns = 0, err = 0;
for (let g = 0; g < N; g++) { const st = E.scenario(kind, process.argv[4] ? JSON.parse(process.argv[4]) : undefined); st.seed = 1000 + g; const R = E.rng(g * 31 + 7);
  try { while (!st.over) { const plans = {}; st.units.forEach(u => plans[u.id] = E.aiPlan(st, u, R));
      const r = E.resolveTurn(st, plans, {}); for (const e of r.ev) { const d = e.d || {}; if (d.type !== 'atk') continue;
        const k = (d.aM || []).find(x => /^構え|切っ先/.test(x[0])), stc = st.units[d.att] ? st.units[d.att].stance : '?';
        by[stc] = by[stc] || { n: 0, hit: 0 }; by[stc].n++; if (d.res !== 'はずれ') by[stc].hit++;
        if (d.far >= 2) { const kk = d.far + 'マス' + (d.card || d.tech); far[kk] = far[kk] || [0, 0]; far[kk][0]++; if (d.res !== 'はずれ') far[kk][1]++; } } } }
  catch (e) { err++; if (err < 3) console.log(e.stack); }
  const w = st.over ? st.over.win : '?'; res[w] = (res[w] || 0) + 1; turns += st.turn - 1; }
console.log(kind, process.env.REACH2 === '1' ? '新' : '今', res, '平均ターン', (turns / N).toFixed(1), '構えごと（攻め数/当たり）', JSON.stringify(by), '切っ先', JSON.stringify(far), 'エラー', err);
