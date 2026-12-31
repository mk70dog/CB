// v864：三人の用心棒の罠は6つのうち5つ。くじ・置き方の検査・浪人から隠すこと を確かめる
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js'); const cnt = {}; let ng = 0; const ok = (b, t) => { if (!b) { ng++; console.log('だめ', t); } };
for (let s = 1; s <= 600; s++) { const st = E.scenario('sannin'); st.seed = s; st.temax = 4; st.judge = 'fuda'; E.prep(st); const U = E.wnUse(st.wn); U.forEach(k => cnt[k] = (cnt[k] || 0) + 1); const p = E.wnGet(st.wn);
  ok(U.length === 5 && new Set(U).size === 5, '数 ' + s); ok(st.wn.box.filter(b => b.c === 'kin').length === 1, '金 ' + s); ok(E.wnSet(st, JSON.parse(JSON.stringify(p))) && JSON.stringify(E.wnGet(st.wn)) === JSON.stringify(p), '往復 ' + s);
  const m = JSON.stringify(E.wnMask(st.wn, 'mima')); ok(!/"c":"/.test(m) && !JSON.parse(m).df && !Object.keys(JSON.parse(m).tr).length, 'もれ ' + m);
  const t = Object.keys(p.t)[0], q = JSON.parse(JSON.stringify(p)); delete q.t[t]; ok(!E.wnSet(st, q), '4つで通った'); }
console.log(cnt, 'だめ', ng);
