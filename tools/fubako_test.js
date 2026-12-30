// v876：密書を探せの「？」。node tools/fubako_test.js（見ていない部屋の文箱が、先に分かってしまわないか）
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js'); let bad = 0; const ok = (n, x) => { console.log(x ? 'よし' : 'だめ', n); if (!x) bad++; };
const mk = () => { const st = E.scenario('shinobi'); st.seed = 5; st.judge = 'fuda'; st.temax = 4; E.prep(st); E.deploy(st, 'tosa', E.rng(5)); const S = st.sn, C = E.snCand(); S.box[0] = Object.assign({}, C[0][0]); S.box[1] = Object.assign({}, C[1][1]); S.real = 2; S.bk = [0, 0, 0]; S.pk = C.map(G => G.map(() => 0)); for (const u of st.units) if (u.side === 'mima') { u.out = true; u.i = -1; } return st; };
const run = (st, p) => { const pl = {}; for (const u of st.units) pl[u.id] = []; pl[1] = p; E.resolveTurn(st, pl); };
const at = (c, to) => { let b = null; for (let d = 0; d < 6; d++) { const t = E.stepTo(c.fl, c.i, d); if (t && t[0] === c.fl) { b = t[1]; break; } } return b; };
const put = (st, c, see) => { const u = st.units[1]; u.fl = c.fl; u.i = at(c); u.dir = E.angVert(u.i, c.i); if (!see) u.dir = (u.dir + 3) % 6; };
let st = mk(); put(st, E.snCand()[0][1], 1); run(st, []); ok('十畳をのぞくと、十畳の「？」は消える', st.sn.pk[0][1] === 1); ok('見ていない松の間は「？」のまま', !st.sn.bk[0] && !st.sn.pk[0][0]);
put(st, E.snCand()[0][0], 1); run(st, []); ok('松の間を見ると文箱が分かる', st.sn.bk[0] === 1);
st = mk(); put(st, E.snCand()[0][0], 1); run(st, []); ok('先に文箱を見つけても、十畳の「？」は残る', st.sn.bk[0] === 1 && !st.sn.pk[0][1]);
put(st, E.snCand()[0][1], 1); run(st, []); ok('そのあと十畳を見ると消える', st.sn.pk[0][1] === 1);
st = mk(); put(st, E.snCand()[0][0], 0); run(st, [{ c: 'saga' }]); ok('見ていなくても、すぐそばで探せば開く', st.sn.bk[0] === 1 && st.sn.box[0].op === 1);
console.log('だめ', bad);
// v882：壁の外からは、文箱に手が届かない
{ let b2 = 0; const st = mk(); for (const c of E.snCand().flat()) for (let d = 0; d < 6; d++) { const j = E.NB[c.i * 6 + d]; if (j < 0 || !E.HXI[c.fl][j] || !E.HXI[c.fl][j].walk || !E.inFl(c.fl, j)) continue; E.useOpen(st); const same = E.HXI[c.fl][j].name === E.HXI[c.fl][c.i].name, r = E.snBox(st, { side: 'tosa' }, { fl: c.fl, i: j }); if (!!r !== same) { b2++; console.log(c.nm, E.idOf(j), E.HXI[c.fl][j].name, !!r); } } console.log(b2 ? 'だめ' : 'よし', '文箱は部屋の中からだけ手が届く', b2); process.exitCode = b2 ? 1 : 0; }
