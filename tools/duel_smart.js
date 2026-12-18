// 決闘で AI の強さを比べる。使い方：node tools/duel_smart.js 場面 局数 A B（A=tosa側, B=mima側）
// 腕の指定：plain ／ smart:候補数:世界数（例 smart:14:6）。勝ち数は tosa側 / mima側 / 引き分け
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js');
const kind = process.argv[2] || 'duel', G = +process.argv[3] || 100, spec = { tosa: process.argv[4] || 'plain', mima: process.argv[5] || 'plain' };
const brain = (s, st, u, R) => { if (s === 'plain') return E.aiPlan(st, u, R); const [, n, k] = s.split(':'); return E.aiSmart(st, u, R, { n: +n || 14, k: +k || 6 }); };
const res = { tosa: 0, mima: 0, draw: 0 }; let turns = 0; const t0 = Date.now();
for (let g = 0; g < G; g++) { const st = E.scenario(kind); st.seed = 5000 + g; const R = E.rng(g * 31 + 7); let n = 0;
  while (!st.over && n++ < 40) { const pl = {}; for (const u of st.units) pl[u.id] = brain(spec[u.side], st, u, R); E.resolveTurn(st, pl, {}); E.checkOver && E.checkOver(st); }
  res[st.over ? st.over.win : 'draw'] = (res[st.over ? st.over.win : 'draw'] || 0) + 1; turns += st.turn - 1; }
console.log(kind, 'tosa=' + spec.tosa, 'mima=' + spec.mima, JSON.stringify(res), '平均ターン', (turns / G).toFixed(1), ((Date.now() - t0) / G / 1000).toFixed(2) + 's/局');
