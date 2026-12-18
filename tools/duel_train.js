// 決闘の AI を鍛えるための対局場。AI「A」と「B」を、同じ人物どうし・陣営を入れ替えて2局ずつ打たせ、A の勝率を出す
// 使い方：node tools/duel_train.js '{"n":14,"k":6}' '{"n":40,"k":24}' 20
//   A・B は aiSmart の opt（"plain":true ならふつうの AI）。最後の数字は組数（1組＝人物ごとに陣営を入れ替えて2局）
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js');
const A = JSON.parse(process.argv[2] || '{}'), B = JSON.parse(process.argv[3] || '{"plain":true}'), G = +process.argv[4] || 10;
const PAIRS = (process.env.CHARS || 'hijikata,sasaki,nagakura,saito,okita,ryoma').split(',');
const MAP = process.env.MAP || 'kawara';
const play = (key, aSide, seed) => {
  const st = E.scenario('duel', { map: MAP, tosa: [key], mima: [key] }); st.seed = seed; const R = E.rng(seed * 31 + 7); let n = 0;
  while (!st.over && n++ < 40) { const pl = {};
    for (const u of st.units) { const o = u.side === aSide ? A : B; pl[u.id] = o.plain ? E.aiPlan(st, u, R) : E.aiSmart(st, u, R, o); }
    E.resolveTurn(st, pl, {}); E.checkOver(st); }
  return !st.over ? 'draw' : st.over.win === aSide ? 'A' : st.over.win === 'draw' ? 'draw' : 'B'; };
const res = { A: 0, B: 0, draw: 0 }, by = {}; const t0 = Date.now();
for (let g = 0; g < G; g++) for (const key of PAIRS) for (const side of ['tosa', 'mima']) {
  const r = play(key, side, 1 + g); res[r]++; by[key] = by[key] || { A: 0, B: 0, draw: 0 }; by[key][r]++; }
const tot = res.A + res.B + res.draw;
console.log('A', JSON.stringify(A), 'B', JSON.stringify(B), MAP);
console.log('A の勝ち', res.A, '負け', res.B, '分け', res.draw, `勝率 ${((res.A + res.draw / 2) / tot * 100).toFixed(1)}%`, `${((Date.now() - t0) / tot / 1000).toFixed(2)}s/局`);
console.log(Object.entries(by).map(([k, v]) => `${k} ${v.A}-${v.B}-${v.draw}`).join('  '));
