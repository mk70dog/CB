// v882：密書を探せの見張り。動かない用心棒のところへ、見張りがちゃんと着いて斬りかかるか（対局はしない）。node tools/mihari_test.js [細かく]
global.MAPDATA = require('../mapdata_node.js'); const E = require(process.env.ENG || '../engine.js'), V = process.argv[2]; let bad = 0; const I = t => { for (let i = 0; i < E.N; i++) if (E.idOf(i) === t) return i; };
const wall = (fl, a, b) => { for (let d = 0; d < 6; d++) { const t = E.stepTo(fl, a, d); if (t && t[0] === fl && t[1] === b) return false; } return true; };
// 名・段（0〜2）・用心棒の場所・見張りの場所・その巡までに着く
const CASE = [
  ['堀 AK19・戸面 AK21（音だけ・壁ごし）', 1, [9, 'AK21', 'AK20'], { 堀: [9, 'AK19'], 島村: [9, 'H8'], 森: [9, 'AI11'], 赤松: [9, 'L26'] }, 5],
  ['堀 AB14・母屋木 AA14（騒ぎ・壁ごし）', 2, [9, 'AA14'], { 堀: [9, 'AB14'], 島村: [9, 'W16'], 森: [9, 'AE17'] }, 4],
  ['騒ぎ・敵は坪庭のわき T18', 2, [9, 'T18'], { 堀: [9, 'AF17'], 島村: [9, 'S25'], 森: [9, 'AN16'] }, 4],
  ['騒ぎ・敵は二階 AU17', 2, [16, 'AU17'], { 黒岩: [16, 'AU14'], 宇野: [16, 'AM18'], 堀: [9, 'AM19'], 森: [9, 'AM16'] }, 4],
  ['騒ぎ・敵は台所の隅 AQ10', 2, [9, 'AQ10'], { 堀: [9, 'AH18'], 森: [9, 'AN17'], 島村: [9, 'S23'] }, 5],
  ['騒ぎ・敵は客室 AG24', 2, [9, 'AG24'], { 堀: [9, 'AJ18'], 森: [9, 'AL13'], 島村: [9, 'P23'] }, 5],
  ['騒ぎ・敵は茶室 Y14', 2, [9, 'Y14'], { 堀: [9, 'AF17'], 森: [9, 'AL13'], 島村: [9, 'S20'] }, 5]];
for (const [nm, al, at, G, lim] of CASE) { let sum = [], worst = 0; for (let s = 1; s <= 4; s++) { const st = E.scenario('shinobi'); st.seed = s; st.judge = 'fuda'; st.temax = 4; E.prep(st); const u = st.units[0]; u.fl = at[0]; u.i = I(at[1]); u.life = 99; u.mor = 99; u.dir = 0; u.stance = '中段'; u.armed = true; for (const w of st.units) if (w.side === 'mima') { const g = G[w.short]; if (!g) { w.out = true; w.i = -1; continue; } w.fl = g[0]; w.i = I(g[1]); w.delay = 0; } { const w = st.units[1]; w.fl = 9; w.i = I('B3'); w.hid = 1; w.stay = true; }
    st.sn.al = al; st.sn.alT = st.sn.seenT = st.turn; st.last = { mima0: Object.assign({ fl: u.fl, i: at[2] ? I(at[2]) : u.i, heard: true, t: st.turn }, al < 2 ? { vague: 1, k: '足音' } : {}) }; let hit = 0; const tr = [];
    for (let t = 1; t <= 9 && !hit; t++) { if (al < 2 && t <= 3) st.last.mima0 = { fl: u.fl, i: at[2] ? I(at[2]) : u.i, heard: true, vague: 1, k: '足音', t: st.turn }; if (al === 2) { st.last.mima0 = Object.assign({}, st.last.mima0, { fl: u.fl, i: u.i, t: st.turn }); st.sn.seenT = st.turn; } const pl = { 0: [] }; for (const w of st.units) if (w.side === 'mima' && !w.out) pl[w.id] = E.aiSmart(st, w, E.rng(s * 100 + t * 10 + w.id)); const r = E.resolveTurn(st, pl, E.rng(s + t)); tr.push(st.units.filter(w => w.side === 'mima' && !w.out).map(w => w.short + (w.fl === 16 ? '二' : '') + E.idOf(w.i)).join(' ')); if (st.over) break;
      if (st.units.some(w => w.side === 'mima' && !w.out && w.fl === u.fl && (E.dist(w.i, u.i) <= 1 && !wall(u.fl, w.i, u.i) || /AQ10|AG24/.test(at[1]) && E.dist(w.i, u.i) === 2 && E.sees(w, u) /* v981：行き止まりの隅では、2マス先で受けて待つことがある */)) || r.ev.some(e => (e.d && e.d.type === 'atk' && e.d.tgt === 0) || /(堀|森|島村|赤松|宇野|黒岩).*(空を斬った|しのいだ)/.test(e.t))) hit = t; }
    sum.push(hit || '×'); worst = Math.max(worst, hit || 99); if (V && s === 1) console.log('  ', tr.join('\n   ')); }
  const ok = worst <= lim; if (!ok) bad++; console.log(ok ? 'よし' : 'だめ', nm, '着いた巡', sum.join(' '), `（${lim}巡まで）`); }
console.log('だめ', bad);
