// v865：軽い技（突き・片手面・小手）を続けると2枚目から2手。置ける枚数と、解決で出る手を確かめる
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js'); let ng = 0; const ok = (b, t) => { if (!b) ng++; console.log(b ? '○' : '×', t); };
const T = { c: 'thrust' }, K = { c: 'cut', t: '片手面' }, D = { c: 'cut', t: '胴' }, S = s => ({ c: 'stance', s }), st = E.scenario('teradaya'); st.temax = 4; st.judge = 'fuda';
const u = Object.assign(st.units.find(x => x.armed && !x.fist && x.side === 'mima'), { delay: 0 }), t = p => p.reduce((n, a, k) => n + E.cT(p, k), 0);
for (const [n, p, w] of [['突→突', [T, T], 3], ['突→胴', [T, D], 3], ['胴→突', [D, T], 3], ['突→下段→突', [T, S('下段'), T], 3], ['突→突→突', [T, T, T], 5], ['片手面→片手面', [K, K], 3], ['踏み込む→突→突', [{ c: 'fumi' }, T, T], 4], ['踏み込む→胴', [{ c: 'fumi' }, D], 2], ['槍突→槍突', [{ c: 'thrust', y: 1 }, { c: 'thrust', y: 1 }], 3], ['三段突き→突', [{ c: 'sandan' }, T], 2], ['後ろ→後ろ', [{ c: 'back', s: 'l' }, { c: 'back', s: 'l' }], 3]]) ok(t(p) === w, `${n} ${t(p)}手`);
const n = (s, a) => { u.stance = s; const p = []; while (p.length < 9 && E.canAdd(st, u, p, a)) p.push(a); return p.length; }; ok(n('中段', T) === 2, '突き 1巡 ' + n('中段', T) + '枚'); u.stance = '中段'; ok(E.canAdd(st, u, [T, T], { c: 'parry' }), '突→突→払う は置ける');
console.log('だめ', ng);
