// Claude が片方を受け持って遊ぶための道具（画面なし）。
// node tools/play.js <場面> <自分の側> <手の記録.json> [種]
// 手の記録は巡ごとの配列。各巡は { "駒のid": [札...] } 。札は engine の形（{c:'fwd',s:'l'} など）か、
// {"goto":"X15"}（そのマスへ向かう動きの札を、時間の残りぶん並べる）、{"face":"X16"}（その向きへ回る）。
// これまでの手を最初からやり直して、いまの盤のようすを書き出す。相手は画面と同じ AI（近江屋・八木邸の土佐は先読みの AI）。
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js'); const fs = require('fs');
const [, , kind = 'omiya', me = 'mima', file = '/tmp/moves.json', seedArg = '7'] = process.argv;
const moves = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
const id = s => { const m = String(s).match(/^([A-Z]+)(\d+)$/); if (!m) return +s; let r = 0; for (const ch of m[1]) r = r * 26 + ch.charCodeAt(0) - 64; return (r - 1) * E.COLS + (+m[2] - 1); };
const st = E.scenario(kind, process.env.CFG ? JSON.parse(process.env.CFG) : undefined); st.seed = +seedArg; st.temax = +(process.env.TE || 4); st.judge = process.env.JUDGE || 'fuda'; /* v639：アプリのはじめと同じ（4手・札） */ const R = E.rng(+seedArg * 31 + 7), AIR = E.rng(+seedArg * 17 + 3);
if (st.deploy && !st.deployed) st.deployed = true;
const smart = u => !['omiya', 'yagi', 'yagi2'].includes(st.kind) || u.side === 'tosa';
const MV = [{ c: 'fwd', s: 'l' }, { c: 'fwd', s: 'r' }, { c: 'run' }, { c: 'tl' }, { c: 'tr' }, { c: 'stepl' }, { c: 'stepr' }, { c: 'about' }];
function expand(u, list) { const plan = [];
  for (const a of list) {
    if (a.goto) { const fl = a.fl != null ? a.fl : null, tgt = id(a.goto);
      const path = E.bfs(st, Object.assign({}, u, (() => { const s = E.applyPlan(st, u, plan); return { fl: s.fl, i: s.i, dir: s.dir }; })()), (f, i) => i === tgt && (fl == null || f === fl));
      for (let n = 0; n < 8 && path; n++) { const s = E.applyPlan(st, u, plan); if (s.i === tgt && (fl == null || s.fl === fl)) break;
        const k = path.findIndex(p => p[0] === s.fl && p[1] === s.i); const nx = path[k + 1]; if (!nx) break;
        let best = null; for (const c of MV) { if (!E.canAdd(st, u, plan, c)) continue; const t = E.applyPlan(st, u, plan.concat([c])); const j = path.findIndex(p => p[0] === t.fl && p[1] === t.i);
          const sc = (j > k ? j * 10 : -99) + (t.dir === E.dirTo(nx[1], (path[k + 2] || nx)[1]) ? 1 : 0) - (c.c === 'run' ? 0 : 0); if (j > k && (!best || sc > best[0])) best = [sc, c]; }
        if (!best) { const want = E.dirTo(s.i, nx[1]); const rel = (want - s.dir + 6) % 6; const c = rel === 3 ? { c: 'about' } : rel < 3 ? { c: 'tr' } : { c: 'tl' }; if (want < 0 || !E.canAdd(st, u, plan, c)) break; plan.push(c); continue; }
        plan.push(best[1]); }
      continue; }
    if (a.face) { const s = E.applyPlan(st, u, plan), want = E.angVert(s.i, id(a.face)); for (let n = 0; n < 3; n++) { const t = E.applyPlan(st, u, plan); if (t.dir === want) break; const rel = (want - t.dir + 6) % 6; const c = rel === 3 ? { c: 'about' } : rel < 3 ? { c: 'tr' } : { c: 'tl' }; if (!E.canAdd(st, u, plan, c)) break; plan.push(c); } continue; }
    if (E.canAdd(st, u, plan, a)) plan.push(a); else plan.push(Object.assign({ bad: 1 }, a)); }
  return plan.filter(a => !a.bad); }
if (process.env.LEARN) E.LEARN.recs = JSON.parse(fs.readFileSync(process.env.LEARN, 'utf8')); // v617：学んだ記録を読む
const TR = [], snapT = () => TR.push(st.units.map(u => (u.out || u.life <= 0 || u.i < 0) ? null : [u.fl, u.i]));
let last = null, rej = [];
for (const [t, mv] of moves.entries()) { if (st.over) break; const plans = {}, fixed = {};
  for (const u of st.units) if (u.side !== me) { plans[u.id] = smart(u) ? E.aiSmart(st, u, AIR, { fixed }) : E.aiPlan(st, u, AIR); fixed[u.id] = plans[u.id]; }
  if (process.env.SHOWAI) for (const u of st.units) if (u.side !== me && !u.out && u.life > 0) console.error(t + 1, u.short, u.fl, u.i, JSON.stringify(plans[u.id]));
  for (const u of st.units) if (u.side === me) { plans[u.id] = u.out ? [] : expand(u, mv[u.id] || []); }
  if (t === moves.length - 1) rej = st.units.filter(u => u.side === me).map(u => u.short + ':' + plans[u.id].map(a => a.c + (a.s ? ':' + a.s : '') + (a.t || '') + (a.v != null ? '@' + a.v : '')).join(','));
  snapT(); last = E.resolveTurn(st, plans, { react: () => null }); }
if (process.env.TRACE && st.over) { snapT(); fs.writeFileSync(process.env.TRACE, JSON.stringify({ id: 'p' + Date.now(), kind, win: st.over.win, why: st.over.why, at: Date.now(), tr: TR })); }
if (process.env.DUMP) fs.writeFileSync(process.env.DUMP, JSON.stringify({ claude: me, st, cfg: process.env.CFG ? JSON.parse(process.env.CFG) : undefined })); // v526：盤を絵にする元（python3 tools/vs_draw.py <DUMP> '' 出力.png。FL=階）
const H = (u) => E.HXI[u.fl][u.i];
console.log(`== ${kind} 自分=${me} 巡${st.turn}${st.over ? ' 終わり：' + st.over.why + '（' + st.over.win + '）' : ''}`);
if (last) { console.log('-- 前の巡の自分の札: ' + rej.join(' | ')); console.log('-- 前の巡のできごと'); for (const e of last.ev) console.log('  ' + e.seg + ' ' + e.t); }
const vis = new Set(E.visibleTo(st, me));
console.log('-- 駒');
for (const u of st.units) { const mine = u.side === me; if (!mine && !vis.has(u.id) && !u.out) { const l = st.last[me + u.id]; console.log(`  ${u.id} ${u.short} 見えない${l ? '（最後に見た所 ' + l.fl + '階' + E.idOf(l.i) + '）' : ''}`); continue; }
  console.log(`  ${u.id} ${u.short}${mine ? '*' : ''} ${u.out ? '倒れた' : `${u.fl}階 ${E.idOf(u.i)} ${H(u).name} 向き${u.dir} ${u.stance}${u.armed ? '' : ' 刀なし'} 胆${u.life}/${u.mor} 遅れ${u.delay || 0} 気${u.ki || 0}`}`); }
const mine = st.units.filter(u => u.side === me && !u.out);
for (const u of mine) { const foes = st.units.filter(v => v.side !== me && !v.out && vis.has(v.id) && v.fl === u.fl).map(v => `${v.short}:${E.dist(u.i, v.i)}マス/${E.zoneOf(v, u.i)}`); if (foes.length) console.log(`  ${u.short} から：${foes.join(' ')}`); }
