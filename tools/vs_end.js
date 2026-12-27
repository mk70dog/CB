// 札の案を盤にあてて、動き終わりの場所・向き・見えている敵までの距離を出す：node tools/vs_end.js 盤.json '<案>'（案の札は短い字でもよい："fl run fl tr"。vs.py put 用の JSON も出す）
global.MAPDATA = require(__dirname + '/../mapdata_node.js'); const E = require(__dirname + '/../engine.js'), fs = require('fs');
const b = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), st = b.st, P = JSON.parse(process.argv[3]), D = ['東南東', '南', '西南西', '西北西', '北', '東北東']; E.useOpen && E.useOpen(st);
const X = { fl: ['fwd', 'l'], fr: ['fwd', 'r'], rl: ['run', 'l'], rr: ['run', 'r'], bl: ['back', 'l'], br: ['back', 'r'], ul: ['fumi', 'l'], ur: ['fumi', 'r'], tr: ['tr'], tl: ['tl'], ab: ['about'], sl: ['stepl'], sr: ['stepr'], W: ['wait'], T: ['thrust'], B: ['block'], Y: ['parry'], op: ['open'], run: ['run', 'l'] };
const ST = { jo: '上段', chu: '中段', ge: '下段', ha: '八相' }, CU = { men: '面', kesa: '袈裟', do: '胴', kote: '小手' };
const card = w => typeof w !== 'string' ? w : ST[w] ? { c: 'stance', s: ST[w] } : CU[w] ? { c: 'cut', t: CU[w] } : X[w] ? Object.assign({ c: X[w][0] }, X[w][1] ? { s: X[w][1] } : {}) : { c: w }, out = {};
for (const k in P) { const u = st.units[+k], L = typeof P[k] === 'string' ? P[k].split(/\s+/).filter(Boolean).map(card) : P[k], pl = []; let bad = '';
  for (const a of L) if (E.canAdd(st, u, pl, a)) pl.push(a); else { bad = ' ×出せない：' + JSON.stringify(a); break; }
  const s = E.applyPlan(st, u, pl); out[k] = pl; const F = st.units.filter(v => v.side !== u.side && !v.out && v.fl === s.fl && v.i >= 0).map(v => v.short + E.dist(s.i, v.i)).join(' ');
  console.log(u.short, E.idOf(s.i), D[s.dir], '時' + s.t, '遅れ' + (s.lagT || []).join('・'), F + bad); }
console.log(JSON.stringify(out));
