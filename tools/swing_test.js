// v878：刀の空振りの音（場所1マス・気配3マス）。node tools/swing_test.js
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js'); let bad = 0; const ok = (n, x, m = '') => { console.log(x ? 'よし' : 'だめ', n, x ? '' : m); if (!x) bad++; };
const I = (r, c) => r * E.COLS + c, C = I(31, 15);
// 刀を振る人（0）と、背中合わせに立つ敵（5）。ほかの人は遠くに置く
const run = (gap, p) => { const st = E.scenario('karakuri'); st.kk.al = 1; st.seed = 5; st.judge = 'fuda'; st.temax = 4; for (const u of st.units) { if (u.hd) { u.hd = 0; Object.assign(u, u.tru); } if (!u.yt) { u.saya = false; u.armed = true; u.stance = '中段'; u.npc = false; } }
  st.units.forEach((u, k) => { if (!u.yt) { u.i = I(4 + k * 2, 13); u.dir = 0; } }); let j = C; for (let n = 0; n < gap; n++) j = E.NB[j * 6 + 3]; const u = st.units[0], v = st.units[5]; u.i = C; u.dir = 0; v.i = j; v.dir = 3; for (const k of [1, 2, 3, 4, 6, 7, 8]) if (st.units[k]) { st.units[k].fl = 1; }
  st.last = {}; const r = E.resolveTurn(st, { 0: p }, E.rng(3)); return { L: st.last['mima0'], ev: r.ev.map(e => e.t), swg: st.units.some(w => 'swg' in w) }; };
const cut = [{ c: 'cut', t: '胴' }];
let r = run(1, cut); ok('1マスなら場所まで分かる（壁がなければ、姿で気づく）', r.L && !r.L.vague, r.ev); console.log('  ', r.ev.join(' / '));
r = run(2, cut); ok('2マスは気配だけ', r.L && r.L.vague === 1 && r.L.k === '刀を振る音', r.ev); console.log('  ', r.ev.join(' / '));
r = run(3, cut); ok('3マスは気配だけ', r.L && r.L.vague === 1, r.ev); r = run(4, cut); ok('4マスは聞こえない', !r.L && r.ev.some(t => /空を斬った/.test(t)), r.ev);
r = run(3, []); ok('何もしなければ音はない', !r.L); r = run(2, cut); ok('印が盤に残らない', !r.swg);
console.log('だめ', bad);
