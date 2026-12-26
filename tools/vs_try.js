// v482：Claude との対戦で、札を出す前に試す道具。自分の札の案を、相手のいろいろな手（AI の手をたくさん）とぶつけて1巡まわし、
//   どの手で傷を負うか・横や背後を取られるか・相手に傷を負わせられるかを数える。案は何通りでも並べて比べられる。
//   node tools/vs_try.js <tNN_s.json> '<案1>' ['<案2>' ...]      案は {"駒id":[札...]}。tools/vs.py が /tmp/vs/ に書き出した盤を使う
//   python3 tools/vs.py try '<案1>' ['<案2>' ...]                ↑と同じ（いちばん新しい巡の盤で）
// 相手の見えない駒は、最後に見た・聞いた所にいるものとして混ぜる（分からなければ入れない）。さいころは毎回ちがう種で振る。
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js'); const fs = require('fs');
const [, , file, ...cands] = process.argv; const B = JSON.parse(fs.readFileSync(file, 'utf8')), me = B.claude;
const HXEXIT = h => h.area === 'exit' || h.area === 'street';
const base = () => { const st = B.st.kind === 'duel' ? E.scenario('duel', B.cfg) : E.scenario(B.st.kind); Object.assign(st, JSON.parse(JSON.stringify(B.st))); if (st.kd) for (const sd of ['tosa', 'mima']) if (!st.kd[sd]) st.kd[sd] = Object.assign({}, st.kd[sd === 'tosa' ? 'mima' : 'tosa']); /* v721 から、相手の知っている戸は送られない。こちらの知っている戸で代わりにする */ if (st.obs) E.setObs(st.obs);
  const vis = E.visibleTo(st, me); // 八木邸では全部の駒に hidden が付くので、印ではなく、いま見えているかで決める（2026-12-25）
  for (const u of st.units) if (u.side !== me && !vis.has(u.id) && !u.out) { const l = (st.last || {})[me + u.id]; if (l && l.fl >= 0 && l.i >= 0 && !st.units.some(w => w !== u && !w.out && w.fl === l.fl && w.i === l.i)) { u.fl = l.fl; u.i = l.i; u.hidden = false; u.guess = true; } else { /* どこにいるか分からない敵：前は out にしていて、「2人倒した」で対局が終わっていた。遠くに立たせておく */ u.far = true; if (!(u.fl >= 0)) u.fl = (st.units.find(w => w.side === me && !w.out) || {}).fl; if (!(u.life > 0)) u.life = 5; const M = st.units.filter(w => w.side === me && !w.out && w.fl === u.fl); let b = -1, bd = -1; if (M.length) for (let i = 0; i < E.N; i++) { if (!E.HXI[u.fl][i].walk || !E.inFl(u.fl, i) || HXEXIT(E.HXI[u.fl][i]) || st.units.some(w => w !== u && !w.out && w.fl === u.fl && w.i === i)) continue; const d = Math.min(...M.map(w => E.dist(w.i, i))); if (d > bd) { bd = d; b = i; } } if (b >= 0) { u.i = b; u.dir = 0; u.hidden = true; } else u.out = true; } }
  return st; };
const S0 = base(), mine = S0.units.filter(u => u.side === me && !u.out), foes = S0.units.filter(u => u.side !== me && !u.out && !u.far);
// 相手の手：AI の手を種を変えて集める（同じ手は1つに）。ひと通りの「待つだけ」も入れる
const NF = 36, foePlans = [];
for (let k = 0; k < 160 && foePlans.length < NF; k++) { const st = base(), R = E.rng(1000 + k * 37), p = {};
  for (const u of st.units) if (u.side !== me && !u.out) { try { p[u.id] = E.aiPlan(st, u, R); } catch (e) { p[u.id] = []; } }
  const key = JSON.stringify(p); if (!foePlans.some(x => x.key === key)) foePlans.push({ key, p }); }
{ const p = {}; for (const u of foes) p[u.id] = [{ c: 'wait' }]; foePlans.push({ key: 'wait', p }); }
// v482：ダルマさんの手の帳面から、いまと同じくらいの間合い（±1マス）・同じ向き合いのときに出した札を、2倍の重みで混ぜる
let BOOK = []; try { if (process.env.VS_BOOK) BOOK = JSON.parse(fs.readFileSync(process.env.VS_BOOK, 'utf8')); } catch (e) {}
let nBook = 0;
for (const u of foes) { const near = mine.filter(c => c.fl === u.fl).sort((a, b) => E.dist(a.i, u.i) - E.dist(b.i, u.i))[0], d = near ? E.dist(near.i, u.i) : 99, face = near ? Math.abs(E.relA(u.i, u.dir, near.i)) <= 60.5 : false;
  const hits = BOOK.filter(b => Math.abs(b.d - d) <= 1 && b.face === face).slice(-20);
  for (const b of hits) { const st = base(), pl = []; for (const a of b.plan || []) if (E.canAdd(st, st.units[u.id], pl, a)) pl.push(a); if (!pl.length) continue;
    for (let w = 0; w < 2; w++) { const p = {}; for (const v of foes) p[v.id] = v.id === u.id ? pl : (foePlans[0] ? foePlans[0].p[v.id] : []); foePlans.push({ key: 'b' + nBook + w, p, book: true }); } nBook++; } }
// 人のくせ：AI が選ばない手も混ぜる（前・横・回りこみ・向き・斬り・突きをでたらめに並べたもの 16 通り）
const RND = [{ c: 'fwd', s: 'l' }, { c: 'fwd', s: 'r' }, { c: 'run' }, { c: 'stepl' }, { c: 'stepr' }, { c: 'tl' }, { c: 'tr' }, { c: 'fumi', s: 'l' }, { c: 'fumi', s: 'r' }, { c: 'thrust' }, { c: 'block' }, { c: 'parry' }, ...Object.keys(E.TECH).filter(t => t !== '突き').map(t => ({ c: 'cut', t }))];
for (let k = 0; k < 16; k++) { const st = base(), R = E.rng(5000 + k * 13), p = {};
  for (const u of st.units) if (u.side !== me && !u.out) { const pl = []; for (let g = 0; g < 12 && E.planTime(pl) < (S0.temax || 4) - (u.delay || 0); g++) { const a = RND[Math.floor(R() * RND.length)]; if (E.canAdd(st, u, pl, a)) pl.push(a); } p[u.id] = pl; }
  foePlans.push({ key: 'r' + k, p }); }
const nm = id => (S0.units[id] || {}).short || id;
function run(myP, quick) { const res = { n: 0, hurt: 0, dmg: 0, out: 0, side: 0, back: 0, hit: 0, given: 0, kill: 0, worst: null, wv: -1e9, bad: [] };
  for (const { p } of (quick ? foePlans.filter((_, k) => k % 3 === 0) : foePlans)) for (let d = 0; d < (quick ? 1 : 3); d++) { const st = base(); st.seed = 7 + d * 101 + res.n; const plans = Object.assign({}, p, myP); st.units.forEach(u => { if (u.far) plans[u.id] = []; });
    const lb = {}; st.units.forEach(u => { lb[u.id] = u.life; });
    let r; try { r = E.resolveTurn(st, plans, { react: (s, u, v) => E.aiReact(s, u, v) }); } catch (e) { res.bad.push(String(e.message)); continue; }
    res.n++; let mineLoss = 0, foeLoss = 0, sideHit = 0, backHit = 0;
    for (const u of st.units) { const loss = (lb[u.id] || 0) - (u.life || 0); if (u.side === me) { mineLoss += Math.max(0, loss); if (u.out && lb[u.id] > 0) res.out++; } else { foeLoss += Math.max(0, loss); if (u.out && lb[u.id] > 0) res.kill++; } }
    for (const e of r.ev) { const D = e.d; if (!D || D.type !== 'atk') continue; const t = st.units[D.tgt]; if (!t || t.side !== me) continue; const am = (D.aM || []).map(x => x[0] || x);
      if (am.some(s => /横から/.test(s))) sideHit++; if (am.some(s => /背後から/.test(s))) backHit++; }
    if (mineLoss) res.hurt++; res.dmg += mineLoss; res.given += foeLoss; if (foeLoss) res.hit++; if (sideHit) res.side++; if (backHit) res.back++;
    const v = mineLoss * 2 - foeLoss + (sideHit + backHit) * 2; if (v > res.wv) { res.wv = v; res.worst = { p, loss: mineLoss, foeLoss, ev: r.ev.filter(e => e.d && (e.d.type === 'atk' || e.d.type === 'guard')).map(e => `${e.seg}手目 ${e.t}`).slice(0, 6) }; } }
  return res; }
const pct = (a, n) => n ? Math.round(100 * a / n) + '%' : '-';
console.log(`== ${B.gid} ${S0.turn}巡目　Claude＝${me}　相手の手 ${foePlans.length}通り×さいころ3回で試す（うちダルマさんの帳面から ${nBook}手×2）` + (S0.units.some(u => u.guess) ? '（見えない相手は最後に見た所にいるとして）' : ''));
// v483：'auto' と渡すと、プログラムが札の案をたくさん作って試し、点の良い5つを出す（Claude はその中から作戦に合うものを選ぶ・手直しする）
const score = r => (r.given - r.dmg * 1.5 - (r.side + r.back)) / (r.n || 1);
if (cands[0] === 'auto') { cands.length = 0; const pool = new Map(), RND2 = [{ c: 'fwd', s: 'l' }, { c: 'fwd', s: 'r' }, { c: 'run' }, { c: 'stepl' }, { c: 'stepr' }, { c: 'tl' }, { c: 'tr' }, { c: 'back', s: 'l' }, { c: 'back', s: 'r' }, { c: 'fumi', s: 'l' }, { c: 'fumi', s: 'r' }, { c: 'thrust' }, { c: 'block' }, { c: 'parry' }, { c: 'wait' }, ...['上段', '中段', '下段'].map(s => ({ c: 'stance', s })), ...Object.keys(E.TECH).filter(t => t !== '突き').map(t => ({ c: 'cut', t }))];
  for (let k = 0; k < 140; k++) { const st = base(), R = E.rng(9000 + k * 17), p = {};
    for (const u of st.units) if (u.side === me && !u.out) { if (k < 70) { try { p[u.id] = E.aiPlan(st, u, R); } catch (e) { p[u.id] = []; } } else { const pl = []; for (let g = 0; g < 14 && E.planTime(pl) < (S0.temax || 4) - (u.delay || 0); g++) { const a = RND2[Math.floor(R() * RND2.length)]; if (E.canAdd(st, u, pl, a)) pl.push(a); } p[u.id] = pl; } }
    pool.set(JSON.stringify(p), p); }
  const ranked = [...pool.values()].map(p => ({ p, sc: score(run(p, true)) })).sort((a, b) => b.sc - a.sc).slice(0, 5);
  console.log(`（プログラムが ${pool.size} 通り作って、ざっと試した上位5つ。くわしく試した結果↓。気に入った案は JSON をそのまま put に使える）`);
  ranked.forEach(x => cands.push(JSON.stringify(x.p))); }
cands.forEach((c, k) => { let P; try { P = JSON.parse(c); } catch (e) { console.log(`案${k + 1}：JSON が読めない`); return; }
  for (const u of mine) { const p = P[u.id] || P[String(u.id)] || []; const bad = p.findIndex((a, j) => !E.canAdd(S0, u, p.slice(0, j), a)); if (bad >= 0) { console.log(`案${k + 1}：${u.short}の${bad + 1}枚目 ${JSON.stringify(p[bad])} が出せない`); return; } }
  const myP = {}; for (const u of mine) myP[u.id] = P[u.id] || P[String(u.id)] || [];
  const r = run(myP), n = r.n;
  console.log(`\n案${k + 1}：${mine.map(u => `${u.short}=${myP[u.id].map(a => E.CARDS[a.c].n + (a.s ? '・' + a.s : '') + (a.t ? '・' + a.t : '')).join('→')}`).join('　')}`);
  console.log(`  自分が傷を負う ${pct(r.hurt, n)}（平均 胆−${(r.dmg / n).toFixed(1)}）　倒れる ${pct(r.out, n)}　横から斬られる ${pct(r.side, n)}　背後から ${pct(r.back, n)}`);
  console.log(`  相手に傷を負わせる ${pct(r.hit, n)}（平均 胆−${(r.given / n).toFixed(1)}）　倒す ${pct(r.kill, n)}　→ 点（大きいほど良い）${((r.given - r.dmg * 1.5 - (r.side + r.back) * 1) / n).toFixed(2)}`);
  console.log('  JSON ' + JSON.stringify(myP));
  if (r.worst) { console.log(`  いちばん悪い相手の手：${Object.entries(r.worst.p).map(([id, p]) => nm(+id) + '=' + p.map(a => E.CARDS[a.c] ? E.CARDS[a.c].n + (a.s ? '・' + a.s : '') + (a.t ? '・' + a.t : '') : a.c).join('→')).join('　')}（自分 胆−${r.worst.loss}・相手 胆−${r.worst.foeLoss}）`); r.worst.ev.forEach(s => console.log('    ' + s)); }
  if (r.bad.length) console.log('  （試せなかった回：' + r.bad.length + '）');
});
