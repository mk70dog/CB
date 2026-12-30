// クロードは「作戦」だけ決め、細かい札はゲームの AI が出す（v547、ダルマさん 2026-12-21：クロードが毎巡指すと上限がすぐ尽きる）。
// node tools/strat.js <場面> <自分の側> <作戦.json> [種] [巡の上限]
// 作戦.json は決めた順の配列：[{ "at": 巡, "o": { "駒の名(short)": 命令 } }, ...]。巡 at から次の作戦までその命令で動く。
// 命令：
//   "ai"                     … ゲームの AI（先読みの強い AI）にまかせる（書かなければこれ）
//   {"go":"X15"}             … そのマスへ向かう。着いたら敵の来そうな方を向いて待つ
//   {"hold":"X15","face":"Y16"} … そのマスで、その向きを見て待つ
//   {"hunt":"本間"}           … その敵を追う（見えていれば今の所、見えなければ最後に見た所へ）
//   {"flee":"BB17"}          … そのマスへ逃げる（見えている敵の2マス以内を通らない）
// どの命令でも、見えている敵が「すぐそば〜前方2マス」に来たら、その巡はゲームの AI が斬り合いの札を出す（"go" などは "fight":false で止められる）。
// 止まる所（クロードが次の作戦を決める所）：3巡たった・新しい敵が見えた・自分の側が傷を負った・倒れた・勝負がついた。
// OPP=相手の作戦.json を付けると、相手もその作戦で動く（作戦どうしの対局）。
// 毎回、最初から同じ種でやり直す（手の記録はいらない）。出力は短い盤のようす。
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js'); const fs = require('fs'); const ORD = require('../orders.js')(E);
const [, , kind = 'honma', me = 'tosa', file = '/tmp/strat.json', seedArg = '7', capArg = '40'] = process.argv;
const plan = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
const id = s => { const m = String(s).match(/^([A-Z]+)(\d+)$/); if (!m) return +s; let r = 0; for (const ch of m[1]) r = r * 26 + ch.charCodeAt(0) - 64; return (r - 1) * E.COLS + (+m[2] - 1); };
const st = E.scenario(kind, process.env.CFG ? JSON.parse(process.env.CFG) : undefined); st.seed = +seedArg; st.temax = +(process.env.TE || 4); st.judge = process.env.JUDGE || 'fuda'; /* v639：アプリのはじめと同じ（4手・札） */
if (process.env.LEARN) E.LEARN.recs = JSON.parse(fs.readFileSync(process.env.LEARN, 'utf8')); // v617
const TR = [];
const AIR = E.rng(+seedArg * 17 + 3), MYR = E.rng(+seedArg * 7 + 11);
if (st.deploy && st.deploy[me === 'tosa' ? 'mima' : 'tosa'] && ['aratame', 'hikeshi', 'oshigari', 'serizawa', 'dochu', 'futatsu', 'sannin', 'kadowakashi', 'rikishi', 'shinobi'].includes(kind) && !process.env.FIXED) { if (E.prep) E.prep(st); E.deploy(st, me === 'tosa' ? 'mima' : 'tosa', E.rng(+seedArg * 31 + 5)); } // 2026-12-28：新しい場面は、アプリと同じく相手の置き場所をくじで決める（FIXED=1 でもとの場所）
if (st.deploy && !st.deployed) st.deployed = true;
const smart = u => !['omiya', 'yagi2'].includes(st.kind) || u.side === 'tosa';
const MV = [{ c: 'fwd', s: 'l' }, { c: 'fwd', s: 'r' }, { c: 'run' }, { c: 'tl' }, { c: 'tr' }, { c: 'stepl' }, { c: 'stepr' }, { c: 'about' }];
const alive = u => !u.out && u.life > 0;
// 道すじに沿って動く札を並べる（goal(fl,i) を満たすマスまで。avoid(i) のマスは通らない）
function walk(u, goal, avoid, noRun) { const plan = []; const s0 = { fl: u.fl, i: u.i, dir: u.dir };
  const av = new Set(); if (avoid) for (let i = 0; i < E.N; i++) if (avoid(i)) av.add(u.fl * E.N + i);
  const path = avoid && E.bfsAv ? E.bfsAv(st, Object.assign({}, u, s0), (f, i) => goal(f, i), av) || E.bfs(st, Object.assign({}, u, s0), (f, i) => goal(f, i)) : E.bfs(st, Object.assign({}, u, s0), (f, i) => goal(f, i));
  if (!path) return plan;
  for (let n = 0; n < 8; n++) { const s = E.applyPlan(st, u, plan); if (goal(s.fl, s.i)) break;
    const k = path.findIndex(p => p[0] === s.fl && p[1] === s.i); const nx = path[k + 1]; if (k < 0 || !nx) break;
    let best = null; for (const c of MV) { if (noRun && c.c === 'run') continue; if (!E.canAdd(st, u, plan, c)) continue; const t = E.applyPlan(st, u, plan.concat([c])); const j = path.findIndex(p => p[0] === t.fl && p[1] === t.i);
      if (j > k && (!best || j > best[0])) best = [j, c]; }
    if (!best) { const want = E.dirTo(s.i, nx[1]); if (want < 0) break; const rel = (want - s.dir + 6) % 6; const c = rel === 3 ? { c: 'about' } : rel < 3 ? { c: 'tr' } : { c: 'tl' }; if (!E.canAdd(st, u, plan, c)) break; plan.push(c); continue; }
    plan.push(best[1]); }
  return plan; }
function faceTo(u, plan, cell) { for (let n = 0; n < 3; n++) { const t = E.applyPlan(st, u, plan); const want = E.angVert(t.i, cell); if (want == null || t.dir === want) break; const rel = (want - t.dir + 6) % 6; const c = rel === 3 ? { c: 'about' } : rel < 3 ? { c: 'tr' } : { c: 'tl' }; if (!E.canAdd(st, u, plan, c)) break; plan.push(c); } return plan; }
let cur = me; // いま命令を組んでいる側（OPP のときは相手の側も組む）
const foes = () => st.units.filter(v => v.side !== cur && alive(v));
const vis = () => new Set(E.visibleTo(st, cur));
const where = v => { const V = vis(); if (V.has(v.id)) return { fl: v.fl, i: v.i, seen: true }; const l = st.last[cur + v.id]; return l ? { fl: l.fl, i: l.i, seen: false } : null; };
let RR = MYR; const OPP = process.env.OPP ? JSON.parse(fs.readFileSync(process.env.OPP, 'utf8')) : null; // OPP＝相手の側も作戦で動かす（作戦どうしの対局）
const AI = (u, fixed) => smart(u) ? E.aiSmart(st, u, RR, { fixed }) : E.aiPlan(st, u, RR);
function orderPlan(u, o, fixed) { fixed = fixed || {};
  const V = vis(), near = foes().some(v => V.has(v.id) && v.fl === u.fl && E.dist(u.i, v.i) <= 2);
  if (!o || o === 'ai' || (near && o.fight !== false)) return AI(u, fixed);
  if (o.cut) return ORD.plan(st, u, o, v => AI(v, fixed)); // v564：先回り（orders.js）
  if (o.go || o.hold) { const tgt = id(o.go || o.hold); const p = u.i === tgt ? [] : walk(u, (f, i) => i === tgt);
    if (o.face) faceTo(u, p, id(o.face)); else { const f = foes().map(where).filter(Boolean)[0]; if (f && E.applyPlan(st, u, p).i === tgt) faceTo(u, p, f.i); }
    return p; }
  if (o.hunt) { const v = st.units.find(x => x.side !== cur && (x.short === o.hunt || x.name === o.hunt)); const w = v && alive(v) ? where(v) : null; if (!w) return AI(u, fixed);
    const p = walk(u, (f, i) => f === w.fl && E.dist(i, w.i) <= (w.seen ? 1 : 0)); return faceTo(u, p, w.i); }
  if (o.flee) { const tgt = id(o.flee), bad = foes().map(where).filter(Boolean); return walk(u, (f, i) => i === tgt, i => bad.some(b => E.dist(i, b.i) <= 2)); }
  return E.aiPlan(st, u, RR); }
const cap = +capArg; let vis0 = [], newSeen = new Set(), lastStop = 0, log = [], seen0 = new Set(vis()), hurt0 = st.units.filter(u => u.side === me).map(u => u.life).join(), reason = '';
{ const f = plan.find(d => d.at === 1 && d.o && d.o['配置']); if (f) { const bad = ORD.place(st, me, f.o['配置']); if (bad.length) console.log('配置のまちがい：' + bad.join('、')); } } // v565
const decisionAt = t => ({ o: Object.assign({}, ...plan.filter(d => d.at <= t).map(d => d.o)) }); // 命令は、書き換えるまで続く
const lastAt = plan.length ? plan[plan.length - 1].at : 1;
while (!st.over && st.turn <= cap) { const t = st.turn;
  // 止まる所（最後の作戦より後だけ。NOSTOP=1 で止まらずに最後まで＝道の下見）
  if (!process.env.NOSTOP && (t > lastAt || !plan.length)) { const nw = [...newSeen], hurt = st.units.filter(u => u.side === me).map(u => u.life).join();
    if (!plan.length) { reason = 'はじめ'; break; }
    if (nw.length) { reason = '新しく見えた：' + nw.map(x => st.units[x].short).join('・'); break; }
    if (hurt !== hurt0) { reason = '自分の側が傷を負った'; break; }
    { const V = vis(), lost = vis0.filter(x => !V.has(x) && !st.units[x].out); if (lost.length) { reason = '見えなくなった：' + lost.map(x => st.units[x].short).join('・'); break; } }
    if (t - lastAt >= (vis0.length ? 2 : 3)) { reason = (vis0.length ? 2 : 3) + '巡たった'; break; } }
  if (t === lastAt) { seen0 = new Set([...vis(), ...st.units.filter(v => v.side !== me && st.last[me + v.id]).map(v => v.id)]); // 一度でも見た敵は「新しく見えた」にしない
    hurt0 = st.units.filter(u => u.side === me).map(u => u.life).join(); vis0 = [...vis()].filter(x => st.units[x].side !== me); }
  const d = decisionAt(t), O = Object.assign({}, (d && d.o) || {}), plans = {}, fixed = {};
  const OO = OPP ? Object.assign({}, ...OPP.filter(d => d.at <= t).map(d => d.o)) : null;
  cur = me === 'tosa' ? 'mima' : 'tosa'; RR = AIR;
  for (const u of st.units) if (u.side !== me) { plans[u.id] = !alive(u) ? [] : OO ? orderPlan(u, OO[u.short] || OO[u.name], { fixed }) : (smart(u) ? E.aiSmart(st, u, AIR, { fixed }) : E.aiPlan(st, u, AIR)); fixed[u.id] = plans[u.id]; }
  cur = me; RR = MYR;
  for (const u of st.units) if (u.side === me) plans[u.id] = alive(u) ? orderPlan(u, O[u.short] || O[u.name], {}) : [];
  TR.push(st.units.map(u => (u.out || u.life <= 0 || u.i < 0) ? null : [u.fl, u.i]));
  const lk = JSON.stringify(st.last);
  const r = E.resolveTurn(st, plans, { react: () => null });
  if (t >= lastAt) { const L0 = JSON.parse(lk); for (const v of st.units) if (v.side !== me && !seen0.has(v.id) && JSON.stringify(st.last[me + v.id]) !== JSON.stringify(L0[me + v.id])) newSeen.add(v.id); }
  if (t >= lastAt) for (const e of r.ev) if (/斬|当た|倒れ|受け|払|傷|見つけ|逃げ/.test(e.t)) log.push(`${t}巡${e.seg} ${e.t}`);
}
if (process.env.TRACE && st.over) { TR.push(st.units.map(u => (u.out || u.life <= 0 || u.i < 0) ? null : [u.fl, u.i])); fs.writeFileSync(process.env.TRACE, JSON.stringify({ id: 's' + Date.now(), kind, win: st.over.win, why: st.over.why, at: Date.now(), tr: TR })); }
if (st.over) reason = '終わり：' + st.over.why + '（' + st.over.win + (st.over.win === me ? '＝自分の勝ち' : '') + '）';
if (process.env.DUMP) fs.writeFileSync(process.env.DUMP, JSON.stringify({ claude: me, st, cfg: process.env.CFG ? JSON.parse(process.env.CFG) : undefined }));
const V = vis();
console.log(`== ${kind} 自分=${me} 巡${st.turn}　止まった訳：${reason}`);
if (log.length) { console.log('-- できごと'); for (const l of log.slice(-12)) console.log('  ' + l); }
console.log('-- 自分'); for (const u of st.units.filter(u => u.side === me)) console.log(`  ${u.short} ${u.out ? '倒れた' : `${E.idOf(u.i)} 向き${u.dir} ${u.stance} 胆${u.life}/${u.mor}`}`);
console.log('-- 敵'); for (const v of st.units.filter(u => u.side !== me)) { if (v.out) { console.log(`  ${v.short} 倒れた`); continue; } if (V.has(v.id)) console.log(`  ${v.short} ${E.idOf(v.i)} 見える 胆${v.life}/${v.mor}`); else { const l = st.last[me + v.id]; console.log(`  ${v.short} 見えない${l ? '（最後 ' + E.idOf(l.i) + '）' : ''}`); } }
