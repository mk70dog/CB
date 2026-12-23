// v646：勝負札は12枚を使い切ってから切り直す。手札の枚数は 3×10・2・1 のくり返し、12枚ごとの中身はいつも同じか。node tools/fuda_cycle_test.js
global.MAPDATA = require(__dirname + '/../mapdata_node.js'); const E = require(__dirname + '/../engine.js'); let bad = 0, cyc = 0, picks = 0;
for (let g = 0; g < 40; g++) { const st = E.scenario(['yagi2', 'omiya', 'sanjo', 'hanaya'][g % 4]); st.temax = 4; st.seed = 77 + g; st.judge = 'fuda'; const R = E.rng(st.seed), S = { tosa: [], mima: [] };
  while (!st.over && st.turn <= 24) { E.useOpen(st); const plans = {}; for (const u of st.units) if (!u.out) plans[u.id] = E.aiPlan(st, u, R);
    E.resolveTurn(st, plans, { react: (s, u, v) => E.aiReact(s, u, v), pick: (s, role, info, hand) => { const n = S[s].length % 12, want = n < 10 ? 3 : 12 - n; if (hand.length !== want) { bad++; console.log('枚数', s, n, hand); } const c = hand[Math.floor(R() * hand.length)]; S[s].push(c); picks++; return c; } }); }
  for (const s of ['tosa', 'mima']) for (let k = 0; k + 12 <= S[s].length; k += 12) { cyc++; if (S[s].slice(k, k + 12).sort().join('') !== '122333444556') { bad++; console.log('中身', S[s].slice(k, k + 12)); } } }
console.log('出した札', picks, '使い切った回数', cyc, 'ちがい', bad);
