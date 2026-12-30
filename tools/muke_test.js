// v869：札「こっちを向け」と、後ろ向きの顔は見えないこと を確かめる
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js'); let ng = 0; const ok = (b, t) => { if (!b) ng++; console.log(b ? '○' : '×', t); }, L = s => (s.charCodeAt(0) - 65) * 31 + +s.slice(1) - 1, w = { c: 'wait' };
// 永倉 D24 向き3（正面＝D23・C24）。客 a は D23、b は C24
const mk = (da, db, spyA) => { const st = E.scenario('aratame'); st.seed = 5; st.judge = 'fuda'; st.temax = 4; E.arTeam(st, 'sml'); st.deployed = true; st.ar.al = 1; const U = st.units, S = U.filter(u => u.kyaku && u.spy), G = U.filter(u => u.kyaku && !u.spy), a = spyA ? S[0] : G[0], b = G[1]; U.filter(u => u.kyaku && u !== a && u !== b).forEach((u, i) => { u.i = L(['A21', 'A23', 'B21', 'E21'][i]); }); a.i = L('D23'); a.dir = da; b.i = L(db == null ? 'A24' : 'C24'); if (db != null) b.dir = db; U[6].i = L('D24'); U[6].dir = 3; U[7].i = L('G17'); return { st, a, b, n: U[6] }; };
const go = (X, pn, pa) => E.resolveTurn(X.st, Object.fromEntries(X.st.units.map(u => [u.id, u === X.n ? pn : u === X.a && pa ? pa : [w, w, w, w]])), { react: () => null }), T = r => r.ev.filter(e => e.d && ['muke', 'ura', 'rev'].includes(e.d.type)).map(e => e.seg + e.t).join(' / ');
let X, r; const M = { c: 'muke' }, B = { c: 'block' };
X = mk(0); r = go(X, [B, B, B, B]); ok(X.a.rev, '向き合えば分かる：' + T(r));
X = mk(3); r = go(X, [B, B, B, B]); ok(!X.a.rev, '後ろ向きは分からない：' + T(r));
X = mk(5); r = go(X, [B, B, B, B]); console.log('  向き5', T(r));
X = mk(3); r = go(X, [M, B, B, B]); ok(X.a.rev, '「こっちを向け」で分かる：' + T(r));
X = mk(3); r = go(X, [M, B, B, B], [w, { c: 'about' }, w]); ok(X.a.rev, '言われたあとは、また背を向けられない：' + T(r));
X = mk(3); r = go(X, [B, B, B, M], [w, w, w, w]); ok(X.a.rev, '4手目に言っても、その巡に分かる：' + T(r));
X = mk(3, 0); r = go(X, [B, B, B, B]); ok(!X.a.rev && X.b.rev, '後ろ向きの客は飛ばして、もう1人の顔を見る：' + T(r));
X = mk(3, 3); r = go(X, [{ c: 'muke', aim: X.b.id }, B, B, B]); ok(X.b.rev && !X.a.rev, '名を選んだ客が振り向く：' + T(r));
X = mk(3, null, 1); r = go(X, [w, w, M, B], [{ c: 'kakushi' }, w, w]); ok(X.a.rev && r.ev.some(e => e.seg === 3 && e.d && e.d.knife), '構えていた間者は、言われた手に抜く：' + T(r));
X = mk(3, null, 1); r = go(X, [B, B, B, B], [{ c: 'kakushi' }, w, w]); ok(!X.a.rev, '背を向けて構えた間者は、言われなければ抜かない：' + T(r));
X = mk(3); X.a.i = L('B22'); r = go(X, [M, B, B, B]); ok(/客はいなかった/.test(T(r)), '客がいないとき：' + T(r));
ok(!E.canAdd(X.st, X.a, [], M), '客には使えない'); { const st = E.scenario('ikedaya'); ok(!E.canAdd(st, st.units.find(u => u.side === 'mima'), [], M), 'ほかの場面では使えない'); }
console.log('だめ', ng);
