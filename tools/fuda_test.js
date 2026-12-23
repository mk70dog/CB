// 数札（v634）とさいころで、AI どうしの勝ちの割合をくらべる：node tools/fuda_test.js 場面 回数
global.MAPDATA = require(__dirname + '/../mapdata_node.js'); const E = require(__dirname + '/../engine.js');
const kind = process.argv[2] || 'omiya', runs = +process.argv[3] || 20;
for (const J of ['dice', 'fuda']) { const res = {}; let turns = 0, err = 0, hits = 0, atk = 0;
  for (let g = 0; g < runs; g++) { try { const st = E.scenario(kind); st.seed = 500 + g; st.judge = J; const R = E.rng(st.seed);
    while (!st.over && st.turn <= 20) { E.useOpen(st); const plans = {}; for (const u of st.units) if (!u.out) plans[u.id] = E.aiPlan(st, u, R); const r = E.resolveTurn(st, plans, Object.assign({ react: (s, u, v) => E.aiReact(s, u, v) }, process.env.RND ? { pick: (s, role, info, hand) => hand[Math.floor(R() * hand.length)] } : {})); if (r.pending) throw new Error('pending'); for (const e of r.ev) if (e.d && e.d.type === 'atk') { atk++; if (e.d.diff > 0) hits++; } E.checkOver(st); }
    const w = st.over ? st.over.win : 'none'; res[w] = (res[w] || 0) + 1; turns += st.turn; } catch (e) { err++; if (err < 2) console.log(e.stack.split('\n').slice(0, 3).join(' | ')); } }
  console.log(kind, J, JSON.stringify(res), 'turns', (turns / runs).toFixed(1), 'hit', (hits / Math.max(1, atk) * 100).toFixed(0) + '%', 'err', err); }
