// v845：AI が胆4以下で熊の胆を使う流れを、形を置いて確かめる（対局はしない）：node tools/kuma_ai_test.js
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js'); const id = s => { const m = s.match(/^([A-Z]+)(\d+)$/); let r = 0; for (const c of m[1]) r = r * 26 + c.charCodeAt(0) - 64; return (r - 1) * E.COLS + (+m[2] - 1); };
let s = 5; const R = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; let ng = 0;
const mk = (P, f) => { const st = E.scenario('sannin'); st.seed = 4; st.turn = 11; st.temax = 4; st.judge = 'fuda'; st.deployed = true; for (const u of st.units) { u.fl = 19; u.delay = 0; const p = P[u.short]; if (!p) { u.i = id(u.side === 'tosa' ? 'C' + (7 + u.id) : 'AH' + (u.id + 1)); u.dir = 0; continue; } u.i = id(p[0]); u.dir = p[1]; u.life = p[2]; } if (f) f(st); return st; };
const t = (n, st, who, want) => { const u = st.units.find(x => x.short === who), p = E.aiPlan(st, u, R), q = p.map(a => E.CARDS[a.c].n).join('→'), h = p.some(a => a.c === 'kuma'), k = p.some(a => a.kr), got = h ? (k ? '下がって飲む' : '飲む') : k ? '下がる' : 'ほか', ok = want.includes(got); if (!ok) ng++; console.log(ok ? '○' : '×', n, '：', got, '（' + q + '）', E.idOf(E.applyPlan(st, u, p).i)); return p; };
t('敵が遠い（10マス）', mk({ 宇野: ['V11', 4, 3], 黒岩: ['AC11', 4, 7], お艶: ['L11', 1, 6] }), '宇野', ['飲む']);
t('敵が4マス先', mk({ 宇野: ['T11', 4, 3], 黒岩: ['AC11', 4, 7], お艶: ['P11', 1, 6] }), '宇野', ['下がる', '下がって飲む']);
t('敵が1マス先・味方なし', mk({ 宇野: ['Q11', 4, 3], 黒岩: ['AC11', 4, 7], お艶: ['P11', 1, 6] }), '宇野', ['ほか']);
t('敵が2マス先・味方が相手', mk({ 宇野: ['R11', 4, 3], 赤松: ['Q11', 4, 6], 黒岩: ['AC11', 4, 7], お艶: ['P11', 1, 6] }), '宇野', ['下がる', '下がって飲む']);
t('もう2巡下がった', mk({ 宇野: ['T11', 4, 3], 黒岩: ['AC11', 4, 7], お艶: ['P11', 1, 6] }, st => st.units.find(u => u.short === '宇野').kr = 2), '宇野', ['ほか']);
t('金を持っている', mk({ 宇野: ['V11', 4, 3], 黒岩: ['AC11', 4, 7], お艶: ['L11', 1, 6] }, st => st.wn.by = st.units.find(u => u.short === '宇野').id), '宇野', ['ほか']);
t('胆が5', mk({ 宇野: ['V11', 4, 5], 黒岩: ['AC11', 4, 7], お艶: ['L11', 1, 6] }), '宇野', ['ほか']);
t('用心棒の側も', mk({ 宇野: ['AB11', 4, 6], 黒岩: ['AC11', 4, 7], お艶: ['N11', 1, 3] }), 'お艶', ['飲む']);
{ const st = mk({ 宇野: ['T11', 4, 3], 黒岩: ['AC11', 4, 7], お艶: ['P11', 1, 6] }), u = st.units.find(x => x.short === '宇野'); console.log('続けて流す（お艶は動かない）'); for (let n = 0; n < 4; n++) { const p = E.aiPlan(st, u, R), pl = {}; st.units.forEach(w => pl[w.id] = []); pl[u.id] = p; E.resolveTurn(st, pl, { react: () => null }); if (st.over) console.log('終わり', st.over); console.log('  ', p.map(a => E.CARDS[a.c].n).join('→'), E.idOf(u.i), '胆' + u.life, 'kr' + (u.kr || 0), 'kc' + (u.kc || 0)); st.turn++; } if (u.life !== 5) ng++; }
console.log(ng ? '×' + ng : 'すべてよし'); process.exit(ng ? 1 : 0);
