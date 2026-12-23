// 背を見せる遅れ（v655）：前の3マス以内に見えている敵がいれば遅れない。すぐ後ろの敵は「前」に数えない。node tools/back_rule_test.js
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js'); let ok = 0, ng = 0, used = 0;
const chk = (n, a, b) => { (a === b) ? ok++ : (ng++, ng < 8 && console.log('NG', n, a, b)); };
for (const map of ['ponto', 'gojo', 'sakura']) for (let c = 0; c < E.N; c++) for (const dir of [0, 2, 3, 5]) {
  const st = E.scenario('duel', { map, tosa: ['ryoma'], mima: ['sasaki', 'okita'] }), fl = st.units[0].fl; st.temax = 4; E.setTemax(4);
  if (!E.inFl(fl, c) || !E.HXI[fl][c].walk) continue; const [u, back, f] = st.units; u.i = c; u.dir = dir;
  const at = (d, k) => { let i = c; for (let n = 0; n < k; n++) { i = E.NB[i * 6 + d]; if (i < 0 || !E.HXI[fl][i] || !E.HXI[fl][i].walk) return -1; } return i; };
  const D = [0, 1, 2, 3, 4, 5].map(d => { const i = E.NB[c * 6 + d]; return i < 0 ? [d, 999] : [d, Math.abs(E.relA(c, dir, i))]; }).filter(x => x[1] < 900).sort((a, b) => a[1] - b[1]); if (D.length < 6) continue;
  const B = D[5][0], F = D[0][0]; if (at(B, 2) < 0 || at(F, 4) < 0) continue; const mv = E.applyPlan(st, u, [{ c: 'fwd', s: 'l' }]); if (!mv || mv.i === c) continue; let far = -1; for (let i = 0; i < E.N; i++) if (E.inFl(fl, i) && E.HXI[fl][i].walk && E.dist(i, c) > 12) { far = i; break; } if (far < 0) continue;
  used++;
  for (const [n, bk, fr, late] of [['後ろ2だけ', 2, 0, true], ['すぐ後ろだけ', 1, 0, true], ['後ろ2・前3', 2, 3, false], ['すぐ後ろ・前2', 1, 2, false], ['後ろ2・前4', 2, 4, true]]) {
    back.i = at(B, bk); back.dir = E.angDir(back.i, c); f.i = fr ? at(F, fr) : far; f.dir = fr ? E.angDir(f.i, c) : 0; E.useOpen(st); if (!E.sees(back, u) || (fr && !E.sees(u, f))) continue;
    u.i = c; u.dir = dir; u.delay = 0; u.queue = null; const s2 = JSON.parse(JSON.stringify(st)); const r = E.resolveTurn(s2, { 0: [{ c: 'fwd', s: 'l' }], 1: [], 2: [] }, { react: () => null });
    if (s2.units[0].i !== c) chk(map + ' ' + E.idOf(c) + ' ' + n, r.ev.some(e => /背を向けて動いた/.test(e.t)), late); } }
console.log('場所', used, 'ok', ok, 'ng', ng);
