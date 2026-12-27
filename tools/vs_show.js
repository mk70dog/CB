// Claude との対戦（v449）：アプリが送った盤のようす（tNN_s.json）を読んで、Claude 向けに書き出す。
// node tools/vs_show.js <tNN_s.json>              盤のようす・出せる札
// node tools/vs_show.js <tNN_s.json> '<札のJSON>'   {"駒id":[札...]} がルールに合うか・動いたあとの場所（相手は動かない前提）
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js'); const fs = require('fs');
const [, , file, planArg] = process.argv; const B = JSON.parse(fs.readFileSync(file, 'utf8'));
const st = B.st.kind === 'duel' ? E.scenario('duel', B.cfg) : E.scenario(B.st.kind); Object.assign(st, JSON.parse(JSON.stringify(B.st))); st.seed = 1; if (st.obs) E.setObs(st.obs); // v463：決闘のほかのシナリオも // 盤の作り（障害物など）は scenario で、中身は送られてきたもの
const me = B.claude, H = u => (E.HXI[u.fl] || [])[u.i] || {};
const mine = st.units.filter(u => u.side === me && !u.out), foes = st.units.filter(u => u.side !== me && !u.out && !u.hidden), hid = st.units.filter(u => u.side !== me && !u.out && u.hidden);
const sp = u => (u.sp || []).map(k => `${E.CARDS[k].n}${u.spUsed && u.spUsed[k] ? '（使った' + u.spUsed[k] + '）' : ''}`).join('・');
const desc = u => `${u.id} ${u.name} ${u.fl}階 ${E.idOf(u.i)}${(E.HXI[u.fl] || [])[u.i] ? '（' + E.HXI[u.fl][u.i].name + '）' : ''} 向き${u.dir} ${u.stance}${u.armed ? '' : ' 刀なし'} 攻${u.atk + u.mods.atk}・守${u.def + u.mods.def} 胆${u.life}/${u.mor} 遅れ${u.delay || 0} 気${u.ki || 0}${u.misue != null ? ' 見据え→' + u.misue : ''}${sp(u) ? ' 特技:' + sp(u) : ''}${(u.tr || []).length ? ' 性質:' + u.tr.join('・') : ''}`;
// まわりの盤（6マス四方）。駒は 自分=大文字 相手=小文字、数字は向き
function area(c0) { const cc = c0 % E.COLS, rr = Math.floor(c0 / E.COLS), out = [];
  for (let r = rr - 5; r <= rr + 5; r++) { let line = (r % 2 ? '  ' : '') + String(r + 1).padStart(3) + ' ';
    for (let c = cc - 7; c <= cc + 7; c++) { const i = r * E.COLS + c; if (r < 0 || c < 0 || c >= E.COLS || r >= E.ROWS) { line += '    '; continue; }
      const u = st.units.find(v => !v.out && v.i === i && v.fl === mine[0].fl), t = E.terrAt(st, mine[0].fl, i);
      line += u ? (u.side === me ? 'C' : 'h') + u.dir + (u.side === me ? '* ' : '! ') : (t === 'block' || t === 'out' || t === 'wall' ? '### ' : t === 'cover' ? '%%% ' : ' .  '); }
    out.push(line); }
  return out.join('\n'); }
const MV = [{ c: 'fwd', s: 'l' }, { c: 'fwd', s: 'r' }, { c: 'run' }, { c: 'back', s: 'l' }, { c: 'back', s: 'r' }, { c: 'tr' }, { c: 'tl' }, { c: 'about' }, { c: 'sider' }, { c: 'sidel' }, { c: 'stepr' }, { c: 'stepl' },
  ...['上段', '中段', '下段', '八相'].map(s => ({ c: 'stance', s })), { c: 'wait' }, { c: 'fumi', s: 'l' }, { c: 'fumi', s: 'r' }, ...Object.keys(E.TECH).filter(t => t !== '突き').map(t => ({ c: 'cut', t })), { c: 'thrust' }, { c: 'lunge' },
  { c: 'block' }, { c: 'parry' }, { c: 'take' }, { c: 'open' }, { c: 'close' }, { c: 'kuma' }];
const avail = u => MV.concat(foes.map(v => ({ c: 'misue', v: v.id })), (u.sp || []).map(c => ({ c }))).filter(a => E.CARDS[a.c] && E.canAdd(st, u, [], a));
if (!planArg) {
  console.log(`== 対局 ${B.gid}　${st.turn}巡目 / ${st.maxTurn || '∞'}　Claude＝${me}　（${B.cfg ? "盤 " + B.cfg.map : st.kind}、アプリ v${B.appv}）`);
  for (const u of st.units) { if (u.hidden && u.side !== me && !u.out) { const l = st.last[me + u.id]; if (l && l.heard) { const at = l.fl + '階 ' + E.idOf(l.i); /* 音の主はだれか分からない（画面と同じ） */ console.log(`  聞こえた：${l.vague ? l.k + '。この2マス以内のどこか ' : '足音など。この場所 '}${at}（${st.turn - l.t}巡前。だれかは分からない）`); console.log(`  相手 ${u.id} ${u.name} 見えない`); } else console.log(`  相手 ${u.id} ${u.name} 見えない${l ? '（最後に見た所 ' + l.fl + '階 ' + E.idOf(l.i) + '）' : ''}`); continue; }
    console.log((u.side === me ? '  自分 ' : '  相手 ') + (u.out ? u.name + (u.esc ? ' 逃げ切った' : ' 倒れた') : desc(u))); }
  if (st.kind !== 'duel') console.log(`  場面 ${st.kind}　${st.turn}巡 / ${st.maxTurn || '∞'}${st.goal != null ? '　行き先 ' + E.idOf(st.goal) : ''}`);
  for (const u of mine) for (const v of foes.filter(v => v.fl === u.fl)) console.log(`  ${u.short}→${v.short}：${E.dist(u.i, v.i)}マス　相手は自分の${E.zoneOf(u, v.i)}（角度${Math.round(E.relA(u.i, u.dir, v.i))}）　自分は相手の${E.zoneOf(v, u.i)}（角度${Math.round(E.relA(v.i, v.dir, u.i))}）`);
  for (const u of mine) { console.log(`  ${u.short} の時間：${(st.temax || 4) - (u.delay || 0)}（札の時の合計がこれまで）`); console.log('  出せる札（1枚目）：' + avail(u).map(a => JSON.stringify(a)).join(' ')); }
  if (mine[0] && st.kind === 'duel') console.log(area(mine[0].i));
  const ev = (st.log || []).slice(-14); if (ev.length) { console.log('-- さいごのできごと'); for (const e of ev) console.log('  ' + (e.t || e)); }
} else {
  const P = JSON.parse(planArg); let ok = true;
  for (const u of mine) { const p = P[u.id] || P[String(u.id)] || []; const bad = p.findIndex((a, k) => !E.canAdd(st, u, p.slice(0, k), a)); const s = E.applyPlan(st, u, p);
    if (bad >= 0 || !s.ok) { ok = false; console.log(`✗ ${u.short}：${bad >= 0 ? (bad + 1) + '枚目 ' + JSON.stringify(p[bad]) + ' が出せない' : '動きがルールに合わない'}`); continue; }
    console.log(`✓ ${u.short}：速さの合計 ${E.planTime(p)} / ${5 - (u.delay || 0)}　あと ${E.idOf(s.i)} 向き${s.dir} ${s.stance}`);
    for (const v of foes.filter(v => v.fl === s.fl)) console.log(`   ${v.short}（動かないとして）まで ${E.dist(s.i, v.i)}マス、相手は自分の${E.zoneOf(Object.assign({}, u, s), v.i)}`); }
  process.exit(ok ? 0 : 1);
}
