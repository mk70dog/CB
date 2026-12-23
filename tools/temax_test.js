// 1巡の手数（5と4）で AI どうしの対局をくらべる：node tools/temax_test.js 回数 [場面,...]
global.MAPDATA = require(__dirname + '/../mapdata_node.js'); const E = require(__dirname + '/../engine.js');
const runs = +process.argv[2] || 20, kinds = (process.argv[3] || 'omiya,yagi,yagi2,ikedaya,hanaya,honma,sakurada,sanjo,sumiya,duel,brawl').split(',');
for (const k of kinds) for (const T of [5, 4]) { E.setTemax(T); const res = {}; let turns = 0, err = 0, atk = 0, hit = 0;
  for (let g = 0; g < runs; g++) { try { const st = E.scenario(k); st.seed = 900 + g; st.temax = T; st.judge = process.env.DICE ? 'dice' : 'fuda'; const R = E.rng(st.seed);
    while (!st.over && st.turn <= E.turnMax(st)) { E.useOpen(st); const plans = {}; for (const u of st.units) if (!u.out) plans[u.id] = E.aiPlan(st, u, R); const r = E.resolveTurn(st, plans, { react: (s, u, v) => E.aiReact(s, u, v) }); for (const e of r.ev) if (e.d && e.d.type === 'atk') { atk++; if (e.d.diff > 0) hit++; } E.checkOver(st); }
    const w = st.over ? st.over.win : 'draw'; res[w] = (res[w] || 0) + 1; turns += st.turn; } catch (e) { err++; if (err < 2) console.log(k, e.stack.split('\n').slice(0, 2).join(' | ')); } }
  console.log(k.padEnd(9), T + '手', JSON.stringify(res).padEnd(30), '巡', (turns / runs).toFixed(1), '斬り合い', (atk / runs).toFixed(1), '当たり', (hit / Math.max(1, atk) * 100).toFixed(0) + '%', err ? 'err ' + err : ''); }
