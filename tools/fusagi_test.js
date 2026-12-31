// v916：敵にふさがれたら1手待ち、それでも空かなければ残りの動く札をやめて、その場で攻め・受けを出す。node tools/fusagi_test.js（札を決めて1巡だけ流す。対局はしない）
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js'), L = E.L2I; let ng = 0; const ok = (b, t) => { if (!b) ng++; console.log(b ? '○' : '×', t); };
// 祇園の盤（豪商の道中）の、広い通りで。A＝戸面、F＝森。A の前へ左の先に F を立たせる
const run = (pa, pf, o = {}) => { const st = E.scenario('dochu'); st.temax = 4; st.judge = 'fuda'; st.seed = 5; E.prep(st); E.dcSet(st, { dec: null, by: 1 }); st.deployed = true; E.dcStart(st); E.useOpen(st); const U = st.units, by = n => U.find(u => u.short === n), A = by('戸面'), F = by('森');
  for (const u of U) if (u !== A && u !== F) u.dir = 4, u.i = u.side === 'tosa' ? L('C' + (8 + u.id)) : L('BB' + (1 + u.id)); const a0 = L(o.at || 'AT3'); let d = 2; Object.assign(A, { i: a0, dir: d, stance: '中段', delay: 0 }); const j = E.NB[a0 * 6 + d]; Object.assign(F, { i: j, dir: o.fd ?? 5, stance: '中段', delay: 0 }); if (o.pre) o.pre(st, A, F);
  const r = E.resolveTurn(st, Object.fromEntries(U.map(u => [u.id, u === A ? pa : u === F ? pf : [{ c: 'wait' }]]))); return { st, A, F, a0, j, ev: r.ev, fr: r.frames, fs: r.ev.filter(e => e.d && e.d.type === 'fs'), at: k => { const f = r.frames.filter(f => f.seg === k).pop(); return f && f.units[A.id].i; } }; };
const f = s => ({ c: 'fwd', s }), W = { c: 'wait' }, cut = { c: 'cut', t: '胴' };
{ const r = run([f('l'), f('r'), { c: 'stance', s: '下段' }], [W, W, W, W]); ok(r.A.i === r.a0, '敵がどかない：横へずれず、その場にいる'); ok(r.fs.length === 2 && r.fs[0].seg === 1 && r.fs[1].seg === 2, '1手目に待ち、2手目にやめる ' + r.fs.map(e => e.seg + e.t).join('／')); ok(r.A.stance === '下段' && r.ev.some(e => e.seg === 3 && /下段に構えた/.test(e.t)), '3手目に、その先の構えが出る'); }
{ const r = run([f('l'), { c: 'thrust' }], [W, W, W, W]); ok(r.ev.some(e => e.seg === 3 && /戸面.*突き/.test(e.t)), '3手目に突きが出る：' + r.ev.filter(e => /突き/.test(e.t)).map(e => e.seg + e.t.slice(0, 30)).join('／')); }
{ const r = run([f('l'), f('l'), W, { c: 'stance', s: '下段' }], [{ c: 'back', s: 'r' }, W], { fd: 2 }); console.log('  ', r.ev.map(e => e.seg + e.t).join('／').slice(0, 200)); }
{ const r = run([f('l'), f('l'), { c: 'tr' }, { c: 'stance', s: '下段' }], [W, W, W, W], { pre: (st, A, F) => { F.dir = 2; } }); ok(r.fs.length === 2, '向き・構えは残る'); ok(r.A.dir === 3 && r.A.stance === '下段', '右を向く→下段まで出た'); }
{ // 1手目はふさがれ、同じ手のあとで敵が動き、2手目に進める
  const r = run([f('l'), f('l'), { c: 'tr' }, { c: 'stance', s: '下段' }], [W, W, W, W], { pre: (st, A, F) => { F.dir = 1; } }), q = run([f('l'), f('l'), { c: 'tr' }, { c: 'stance', s: '下段' }], [f('l'), f('l'), W, W], { fd: 2 }); console.log('  逃げる敵を追う', q.fs.map(e => e.seg + e.t).join('／') || 'ふさがれない', E.idOf(q.A.i)); 
  if (q.fs.length === 1) { ok(q.A.i !== q.a0, '空いたら進む'); ok(q.A.dir === 3 && q.A.stance === '中段', '1手ずれて、最後の札は出ない'); ok(q.ev.some(e => e.kind === 'late' && e.d.who === q.A.id), '「間に合わず」が出る'); } }
{ const r = run([f('l'), f('l'), { c: 'tr' }, { c: 'stance', s: '下段' }], [W, f('l'), W, W], { fd: 2 }); console.log('  2手目に敵がどく', r.fs.map(e => e.seg + e.t).join('／'), E.idOf(r.A.i), r.A.dir, r.A.stance); }
{ const r = run([{ c: 'stepr' }, { c: 'parry' }], [W, W, W, W], { pre: (st, A, F) => { A.dir = 0; } }); ok(r.A.i === r.a0 && r.fs.length === 2, '横に移動もふさがれる'); }
{ const r = run([{ c: 'back', s: 'l' }, W], [W, W, W, W], { pre: (st, A, F) => { A.dir = 4; } }); ok(r.A.i === r.a0 && r.fs.length === 2, '後ろへもふさがれる'); }
{ const go = o => run([f('l'), { c: 'run' }, W], [W, W, W, W], o), P = (st, A, F, D) => { let j = A.i; for (const d of D) j = E.NB[j * 6 + d]; F.i = j; }; let n = 0;
  for (const D of [[2, 3, 2], [2, 2, 3]]) { const r = go({ at: 'AO3', pre: (st, A, F) => P(st, A, F, D) }), k = E.dist(r.a0, r.A.i); console.log('  走る', D.join(), r.ev.filter(e => /戸面/.test(e.t)).map(e => e.seg + e.t).join('／'), k + 'マス'); if (k === 2 && r.fs.length === 1 && /途中で止まった/.test(r.fs[0].t)) n++; }
  ok(n > 0, '走る途中でふさがれたら、進んだ所で止まる'); }
console.log('だめ', ng);
