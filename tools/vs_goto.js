// vs.py の盤で {"駒番号":[{"goto":"AH10"},{"face":"AG11"}, 札…]} を札の列にする：node tools/vs_goto.js 盤.json '<案>'（play.js の expand と同じ）
global.MAPDATA = require(__dirname + '/../mapdata_node.js'); const E = require(__dirname + '/../engine.js'); const fs = require('fs');
const b = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), st = b.st, spec = JSON.parse(process.argv[3]); E.useOpen && E.useOpen(st);
const id = s => { const m = String(s).match(/^([A-Z]+)(\d+)$/); if (!m) return +s; let r = 0; for (const ch of m[1]) r = r * 26 + ch.charCodeAt(0) - 64; return (r - 1) * E.COLS + (+m[2] - 1); };
const MV = [{ c: 'fwd', s: 'l' }, { c: 'fwd', s: 'r' }, { c: 'run' }, { c: 'tl' }, { c: 'tr' }, { c: 'stepl' }, { c: 'stepr' }, { c: 'about' }];
function expand(u, list) { const plan = [];
  for (const a of list) {
    if (a.goto) { const fl = a.fl != null ? a.fl : null, tgt = id(a.goto);
      const path = E.bfs(st, Object.assign({}, u, (() => { const s = E.applyPlan(st, u, plan); return { fl: s.fl, i: s.i, dir: s.dir }; })()), (f, i) => i === tgt && (fl == null || f === fl));
      for (let n = 0; n < 8 && path; n++) { const s = E.applyPlan(st, u, plan); if (s.i === tgt && (fl == null || s.fl === fl)) break;
        const k = path.findIndex(p => p[0] === s.fl && p[1] === s.i); const nx = path[k + 1]; if (!nx) break;
        let best = null; for (const c of MV) { if (!E.canAdd(st, u, plan, c)) continue; const t = E.applyPlan(st, u, plan.concat([c])); const j = path.findIndex(p => p[0] === t.fl && p[1] === t.i);
          const lastSlow = plan.length && ['stepl', 'stepr', 'back'].includes(plan[plan.length - 1].c), slow = ['stepl', 'stepr', 'back'].includes(c.c); const sc = (j > k ? j * 10 : -99) + (t.dir === E.dirTo(nx[1], (path[k + 2] || nx)[1]) ? 1 : 0) - (slow ? (lastSlow ? 15 : 2) : 0); if (j > k && (!best || sc > best[0])) best = [sc, c]; }
        if (!best) { const want = E.dirTo(s.i, nx[1]); const rel = (want - s.dir + 6) % 6; const c = rel === 3 ? { c: 'about' } : rel < 3 ? { c: 'tr' } : { c: 'tl' }; if (want < 0 || !E.canAdd(st, u, plan, c)) break; plan.push(c); continue; }
        plan.push(best[1]); }
      continue; }
    if (a.face) { for (let n = 0; n < 3; n++) { const t = E.applyPlan(st, u, plan), want = E.angVert(t.i, id(a.face)); if (t.dir === want) break; const rel = (want - t.dir + 6) % 6; const c = rel === 3 ? { c: 'about' } : rel < 3 ? { c: 'tr' } : { c: 'tl' }; if (!E.canAdd(st, u, plan, c)) break; plan.push(c); } continue; }
    if (E.canAdd(st, u, plan, a)) plan.push(a); }
  return plan; }
const out = {}; for (const [k, l] of Object.entries(spec)) out[k] = expand(st.units[+k], l);
console.log(JSON.stringify(out));
