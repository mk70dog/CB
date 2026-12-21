// v540：クロード対クロード（審判つき）。両方の側の手を1つの記録から読み、指定した側から見える盤だけを書き出す。
//   node tools/duo.js <場面> <見る側 tosa|mima> <記録.json> [種]
//   記録は巡ごとの配列。各巡は {"tosa":{"駒のid":[札...]}, "mima":{...}}（札の書き方は tools/play.js と同じ。goto・face も使える）
//   できごとは、自分の駒の名前が出てくるものだけ出す（見えない相手のことは出さない）。DUMP=ファイル で盤を書き出す（vs_draw.py・vs_try.js に使える）
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js'); const fs = require('fs');
const [, , kind = 'honma', me = 'tosa', file = '/tmp/duo.json', seedArg = '7'] = process.argv;
const moves = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
const id = s => { const m = String(s).match(/^([A-Z]+)(\d+)$/); if (!m) return +s; let r = 0; for (const ch of m[1]) r = r * 26 + ch.charCodeAt(0) - 64; return (r - 1) * E.COLS + (+m[2] - 1); };
const st = E.scenario(kind); st.seed = +seedArg; if (st.deploy && !st.deployed) st.deployed = true;
const MV = [{ c: 'fwd', s: 'l' }, { c: 'fwd', s: 'r' }, { c: 'run' }, { c: 'tl' }, { c: 'tr' }, { c: 'stepl' }, { c: 'stepr' }, { c: 'about' }];
function expand(u, list) { const plan = [];
  for (const a of list) {
    if (a.goto) { const tgt = id(a.goto);
      const path = E.bfs(st, Object.assign({}, u, (() => { const s = E.applyPlan(st, u, plan); return { fl: s.fl, i: s.i, dir: s.dir }; })()), (f, i) => i === tgt);
      for (let n = 0; n < 8 && path; n++) { const s = E.applyPlan(st, u, plan); if (s.i === tgt) break;
        const k = path.findIndex(p => p[0] === s.fl && p[1] === s.i); const nx = path[k + 1]; if (!nx) break;
        let best = null; for (const c of MV) { if (!E.canAdd(st, u, plan, c)) continue; const t = E.applyPlan(st, u, plan.concat([c])); const j = path.findIndex(p => p[0] === t.fl && p[1] === t.i);
          const sc = (j > k ? j * 10 : -99) + (t.dir === E.dirTo(nx[1], (path[k + 2] || nx)[1]) ? 1 : 0); if (j > k && (!best || sc > best[0])) best = [sc, c]; }
        if (!best) { const want = E.dirTo(s.i, nx[1]); const rel = (want - s.dir + 6) % 6; const c = rel === 3 ? { c: 'about' } : rel < 3 ? { c: 'tr' } : { c: 'tl' }; if (want < 0 || !E.canAdd(st, u, plan, c)) break; plan.push(c); continue; }
        plan.push(best[1]); }
      continue; }
    if (a.face) { for (let n = 0; n < 3; n++) { const t = E.applyPlan(st, u, plan), want = E.angVert(t.i, id(a.face)); if (t.dir === want) break; const rel = (want - t.dir + 6) % 6; const c = rel === 3 ? { c: 'about' } : rel < 3 ? { c: 'tr' } : { c: 'tl' }; if (!E.canAdd(st, u, plan, c)) break; plan.push(c); } continue; }
    if (E.canAdd(st, u, plan, a)) plan.push(a); }
  return plan; }
let last = null, used = '';
for (const [t, mv] of moves.entries()) { if (st.over) break; const plans = {};
  for (const u of st.units) plans[u.id] = u.out ? [] : expand(u, ((mv[u.side] || {})[u.id]) || []);
  if (t === moves.length - 1) used = st.units.filter(u => u.side === me).map(u => u.short + ':' + plans[u.id].map(a => a.c + (a.s ? ':' + a.s : '') + (a.t || '')).join(',')).join(' | ');
  last = E.resolveTurn(st, plans, { react: () => null }); }
if (process.env.DUMP) { const V = new Set(E.visibleTo(st, me)), d = JSON.parse(JSON.stringify(st)); // 見えない相手は hidden にして位置を消す（vs_draw・vs_try は最後に見た所を使う）
  for (const u of d.units) if (u.side === me) u.hidden = false; else if (!u.out && !V.has(u.id)) { const l = (d.last || {})[me + u.id]; u.hidden = true; u.i = l ? l.i : 0; u.fl = l ? l.fl : u.fl; u.plan = []; }
  for (const k of Object.keys(d.last || {})) if (!k.startsWith(me)) delete d.last[k];
  fs.writeFileSync(process.env.DUMP, JSON.stringify({ claude: me, st: d })); }
const H = u => E.HXI[u.fl][u.i], mineN = st.units.filter(u => u.side === me).flatMap(u => [u.name, u.short]);
console.log(`== ${kind} 自分=${me} 巡${st.turn}${st.over ? ' 終わり：' + st.over.why + '（' + st.over.win + '）' : ''}`);
if (last) { console.log('-- 前の巡の自分の札: ' + used); console.log('-- 前の巡のできごと（自分の駒が出てくるものだけ）');
  for (const e of last.ev) if (mineN.some(n => e.t.includes(n)) || (me === 'mima' ? e.t.startsWith('刺客が') : false)) console.log('  ' + e.seg + ' ' + e.t); }
const vis = new Set(E.visibleTo(st, me));
console.log('-- 駒');
for (const u of st.units) { const mine = u.side === me; if (!mine && !vis.has(u.id) && !u.out) { const l = st.last[me + u.id]; console.log(`  ${u.id} ${u.short} 見えない${l ? '（最後に見た所 ' + E.idOf(l.i) + '）' : ''}`); continue; }
  console.log(`  ${u.id} ${u.short}${mine ? '*' : ''} ${u.out ? '倒れた' : `${E.idOf(u.i)} ${H(u).name} 向き${u.dir} ${u.stance}${u.armed ? '' : ' 刀なし'} 胆${u.life}/${u.mor} 遅れ${u.delay || 0} 気${u.ki || 0}${u.drunk ? ' 酔い' + u.drunk : ''}`}`); }
for (const u of st.units.filter(u => u.side === me && !u.out)) { const foes = st.units.filter(v => v.side !== me && !v.out && vis.has(v.id) && v.fl === u.fl).map(v => `${v.short}:${E.dist(u.i, v.i)}マス/${E.zoneOf(v, u.i)}`); if (foes.length) console.log(`  ${u.short} から：${foes.join(' ')}`); }
