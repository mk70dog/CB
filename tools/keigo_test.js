// v921：勝海舟の警護の決まりと、アプリ AI の札を見る（対局はしない）。node tools/keigo_test.js
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js'), L = E.L2I; let bad = 0; const ok = (c, t) => { if (!c) { bad++; console.log('だめ', t); } };
const mk = (pos = {}, seed = 5) => { const st = E.scenario('keigo'); st.seed = seed; st.temax = 4; st.judge = 'fuda'; E.prep(st); for (const u of st.units) if (u.side === 'mima' && !(u.short in pos)) { if (pos._only) { u.wt = 1; u.out = u.esc = true; } } for (const [n, [h, d, s]] of Object.entries(pos).filter(x => x[0] !== '_only')) { const u = st.units.find(x => x.short === n); delete u.wt; u.out = u.esc = false; u.i = L(h); u.dir = d; if (s) u.stance = s; } st.deployed = true; E.kgStart(st); E.useOpen(st); return st; };
// 人数：4〜6人・種で決まる・黒岩はいつもいる
{ const C = {}; for (let s = 1; s <= 60; s++) { const a = mk({}, s), b = mk({}, s), n = a.units.filter(u => u.side === 'mima' && !u.wt).length; C[n] = (C[n] || 0) + 1; ok(n >= 4 && n <= 6 && n === a.kg.n, '人数' + n); ok(!a.units[4].wt, '黒岩'); ok(JSON.stringify(a.units.map(u => !!u.wt)) === JSON.stringify(b.units.map(u => !!u.wt)), '同じ種'); E.deploy(a, 'mima', E.rng(s)); const P = a.units.filter(u => !u.out).map(u => u.i); ok(new Set(P).size === P.length, '重なり'); ok(a.units.filter(u => u.side === 'mima' && !u.wt).every(u => a.deploy.mima.includes(u.i)), '置ける所'); } console.log('人数のくじ', C); }
// 勝：斬らない・走らない・萎縮しない・萎縮させない
{ const st = mk({ _only: 1, 勝: ['T8', 3], 黒岩: ['T6', 0] }), k = st.units[0]; for (const a of [{ c: 'cut', t: '胴' }, { c: 'thrust' }, { c: 'run' }, { c: 'fumi', s: 'l' }]) ok(!E.canAdd(st, k, [], a), '勝の' + a.c); ok(!E.canAdd(st, k, [{ c: 'fwd', s: 'l' }], { c: 'run' }), '走る'); for (const a of [{ c: 'block' }, { c: 'parry' }, { c: 'mikawa' }, { c: 'tr' }]) ok(E.canAdd(st, k, [], a), '勝が使えない' + a.c); ok(!E.ishukuBy(st, k), '萎縮'); ok(!E.canAdd(st, k, [{ c: 'mikawa' }], { c: 'mikawa' }), '2回目'); }
// 身をかわす：1つ外して1マス下がる。2つ目は当たる所まで進む
{ let n = 0; for (const [dir, nm] of [[3, '正面'], [0, '背後']]) for (const a of [{ c: 'cut', t: '胴' }, { c: 'thrust' }]) { const st = mk({ _only: 1, 勝: ['T8', dir], 黒岩: ['T7', 0] }), i0 = st.units[0].i, r = E.resolveTurn(st, { 0: [{ c: 'mikawa' }, { c: 'wait' }], 4: [a] }, {}), e = r.ev.find(x => x.d && x.d.guard === '身をかわす'); ok(e && st.units[0].life === 5 && st.units[0].i !== i0, nm + a.c); if (e) n++; } console.log('身をかわす', n); }
// 勝ち負け
{ const st = mk({ _only: 1, 勝: ['D5', 4], 黒岩: ['V6', 0] }); E.resolveTurn(st, { 0: [{ c: 'fwd', s: 'l' }] }, {}); ok(st.over && st.over.win === 'tosa', '宿に入る ' + E.idOf(st.units[0].i) + JSON.stringify(st.over)); }
{ const st = mk({ _only: 1, 黒岩: ['V6', 0] }); st.units[4].out = true; E.resolveTurn(st, {}, {}); ok(st.over && st.over.win === 'tosa', '浪人みな'); }
{ const st = mk({ _only: 1, 黒岩: ['V6', 0] }); st.turn = 30; E.resolveTurn(st, {}, {}); ok(!st.over, "30巡で終わった"); st.turn = 36; E.resolveTurn(st, {}, {}); ok(st.over && st.over.win === "mima", "36巡"); }
// 暗さ
{ const st = mk({ _only: 1, 勝: ['AP7', 0], 黒岩: ['V6', 0], 以蔵: ['M15', 3] }), u = st.units[1]; ok(!E.canSee(u, 20, L('M11')), '暗い4マス先'); ok(E.canSee(u, 20, L('M13')), '2マス先'); }
console.log('だめ', bad);
