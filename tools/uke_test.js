// v952：正面（前の120度・線の上も）・横・後ろ（後ろの120度・線の上も）が、ほんとうの攻めでも決まりどおりか。1手だけ解く（対局はしない）。node tools/uke_test.js
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js'); let bad = 0, n = 0; const T = {};
const ang = (i, d, j) => { const a = (x, y) => Math.atan2(y, x) * 180 / Math.PI, r = a(E.cx(j) - E.cx(i), E.cy(j) - E.cy(i)) - E.FA(d); return Math.abs(((r % 360) + 540) % 360 - 180); };
for (const guard of [1, 0]) for (let vd = 0; vd < 6; vd++) for (let ud = 0; ud < 6; ud++) for (const spear of [1, 0]) {
  const at = E.L2I('H27'), fl = 4; for (let j = 0; j < E.N; j++) { const d = E.dist(at, j); if (!d || d > 3 || !E.inFl(fl, j) || !E.HXI[fl][j].walk) continue;
    const st = E.scenario('hikeshi', 7); st.judge = 'fuda'; const u = st.units.find(w => w.short === '留吉'), v = st.units.find(w => w.short === '源太'); st.units.forEach(w => { w.delay = 0; w.wt = 0; if (w !== u && w !== v) { w.out = true; w.esc = true; } });
    Object.assign(u, { fl, i: j, dir: ud, stance: '中段', tr: spear ? ['yari'] : [] }); Object.assign(v, { fl, i: at, dir: vd, stance: '中段', life: 9, mor: 9 }); E.visibleTo(st, u.side);
    const pl = {}; st.units.forEach(w => pl[w.id] = []); pl[u.id] = [{ c: 'thrust' }]; if (guard) pl[v.id] = [{ c: 'parry' }]; const l = st.log.length; E.resolveTurn(st, pl, { react: () => null });
    const e = st.log.slice(l).find(e => e.d && ['atk', 'guard'].includes(e.d.type) && e.d.att === u.id); if (!e) continue; n++;
    const a = ang(at, vd, j), z = a <= 60.5 ? '正面' : a < 119.5 ? '横' : '後ろ', s = JSON.stringify(e.d), got = e.d.type === 'guard' ? '受けた' : /背後から/.test(s) ? '後ろ' : /横から/.test(s) ? '横' : '正面', want = guard && z === '正面' ? '受けた' : z;
    const k = `${guard ? '払う' : '受けなし'} ${spear ? '槍' : '刀'} 距離${d} ${Math.round(a)}度 → ${got}`; T[k] = (T[k] || 0) + 1; if (got !== want) { bad++; if (bad < 8) console.log('ちがう', k, 'はず', want, s.slice(0, 300)); } } }
Object.keys(T).sort().forEach(k => console.log(k, T[k])); console.log('見た数', n, 'だめ', bad);
