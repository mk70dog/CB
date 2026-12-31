// v905：三人の用心棒の AI（加勢・2組に分かれて挟む・後ろで詰まらない）。札だけを見る。対局はしない。node tools/nagaya_ai_test.js
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js'), L = E.L2I, id = E.idOf; let bad = 0; const ok = (n, x, m = '') => { console.log(x ? 'よし' : 'だめ', n, JSON.stringify(m)); if (!x) bad++; };
const mk = (pos, set = {}) => { const st = E.scenario('sannin'); st.seed = 5; st.temax = 4; st.judge = 'fuda'; E.prep(st); st.deployed = true; st.turn = 6; st.wn.tr = {}; for (const u of st.units) { const p = pos[u.short]; u.delay = 0; if (p) u.i = L(p); else { u.out = true; u.life = 0; u.i = L('AP1') + u.id; } } Object.assign(st.wn, set); return { st, f: n => st.units.find(u => u.short === n) }; };
const see = (st, u, w) => { for (let d = 0; d < 6; d++) { u.dir = d; if (E.visibleTo(st, u.side).has(w.id)) return true; } return false; };
const run = (st, u) => { const p = E.aiPlan(st, u, E.rng(3)), e = E.applyPlan(st, u, p); return { t: p.map(a => a.c + (a.s ? ':' + a.s : '')).join(','), i: e.i }; };
module.exports = { E, L, id, mk, see, run };
if (require.main !== module) return;
const st0 = mk({}).st; console.log(st0.units.map(u => u.id + u.short + u.side).join(' '), st0.wn.box.map(b => id(b.i) + b.c).join(' '));
{ // 加勢：母屋木が斬り合っている。お蝶は寄る、金にいちばん近い戸面は残る
  const { st, f } = mk({ 戸面: 'T3', 母屋木: 'Y14', お蝶: 'Y8', 島村: 'Y16' }); st.wn.box.forEach((b, k) => { b.c = k === 1 ? 'kin' : 'kara'; b.op = 0; }); const kin = st.wn.box[1].i; f('戸面').i = kin; for (let d = 0; d < 6; d++) if (E.NB[kin * 6 + d] >= 0 && E.stepTo ? E.stepTo(19, kin, d) : 0) { f('戸面').i = E.NB[kin * 6 + d]; break; }
  ok('母屋木から島村が見える', see(st, f('母屋木'), f('島村'))); const a = run(st, f('お蝶')), b = run(st, f('戸面')); ok('お蝶は加勢に寄る', E.dist(a.i, L('Y14')) < E.dist(L('Y8'), L('Y14')), [a.t, id(a.i)]); ok('戸面は金のそばに残る', E.dist(b.i, kin) <= 4, [b.t, id(b.i)]); }
{ // 挟む：お蝶の家に用心棒2人、空き家に浪人4人
  const { st, f } = mk({ 戸面: 'R4', 母屋木: 'T4', 島村: 'R6', 宇野: 'S7', 赤松: 'R8', 森: 'Q8', 黒岩: 'AP14' }); const M = ['島村', '宇野', '赤松', '森'].map(f).filter(Boolean); see(st, M[0], f('戸面')); st.last['mima1'] = { fl: 19, i: L('T4'), t: 6, heard: true }; E.wnStuck(st); ok('2組に分かれる', st.wn.pz && st.wn.pz.fk.length, st.wn.pz && { fk: st.wn.pz.fk, av: st.wn.pz.av.map(id) }); ok('用心棒には知らせない', !E.wnMask(st.wn, 'tosa').pz); const R = M.map(u => { const r = run(st, u); return [u.short, id(u.i), id(r.i), r.t]; }); console.log(R);
  if (st.wn.pz) for (const k of st.wn.pz.fk) { const u = st.units[k], P = [id(u.i)]; for (let t = 0; t < 8; t++) { const r = run(st, u); u.i = r.i; u.dir = E.applyPlan ? u.dir : 0; P.push(id(u.i)); } ok('回り込む人は着く', E.dist(u.i, f('戸面').i) <= 3 || E.dist(u.i, f('母屋木').i) <= 3, P); } }
console.log('だめ', bad);
