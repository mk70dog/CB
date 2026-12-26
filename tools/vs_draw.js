// v483：Claude との対戦で、盤のようすを絵にするための元（JSON）を出す。python3 tools/vs_draw.py が絵にする。
//   node tools/vs_draw.js <tNN_s.json> ['<札の案>']   案を渡すと、その札で動いたあとの場所・向きも描く（相手は動かないとして）
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js'); const fs = require('fs');
const [, , file, planArg] = process.argv; const B = JSON.parse(fs.readFileSync(file, 'utf8')), me = B.claude;
const st = B.st.kind === 'duel' ? E.scenario('duel', B.cfg) : E.scenario(B.st.kind); Object.assign(st, JSON.parse(JSON.stringify(B.st))); if (st.obs) E.setObs(st.obs);
const P = planArg ? JSON.parse(planArg) : {};
const ahead = (i, dir) => { let b = -1, ba = 1e9; for (let j = 0; j < E.N; j++) { if (E.dist(i, j) !== 2) continue; const a = Math.abs(E.relA(i, dir, j)); if (a < ba) { ba = a; b = j; } } return b; };
const mine = st.units.filter(u => u.side === me && !u.out && u.fl >= 0), fl = process.env.FL ? +process.env.FL : (mine[0] || st.units.find(u => !u.out && u.fl >= 0)).fl;
const units = st.units.filter(u => !u.out && u.fl === fl && u.i >= 0).map(u => { const o = { id: u.id, name: u.short || u.name, side: u.side === me ? 'me' : 'foe', i: u.i, x: E.cx(u.i), y: E.cy(u.i), dir: u.dir, f: ahead(u.i, u.dir), stance: u.stance, life: u.life, mor: u.mor, armed: u.armed, guess: !!u.guess };
  o.fx = E.cx(o.f); o.fy = E.cy(o.f);
  const p = P[u.id] || P[String(u.id)]; if (p && u.side === me) { const s = E.applyPlan(st, u, p); if (s.ok !== false && s.fl === fl) { o.ax = E.cx(s.i); o.ay = E.cy(s.i); const f2 = ahead(s.i, s.dir); o.afx = E.cx(f2); o.afy = E.cy(f2); o.as = s.stance; } }
  return o; });
const last = st.units.filter(u => u.side !== me && !u.out && u.hidden).map(u => { const l = (st.last || {})[me + u.id]; return l && l.fl === fl ? { name: l.heard ? (l.k || '足音') : u.short || u.name, x: E.cx(l.i), y: E.cy(l.i), heard: !!l.heard } : null; }).filter(Boolean);
const cells = []; for (let i = 0; i < E.N; i++) { if (!E.inFl(fl, i)) continue; const h = E.HXI[fl][i]; let v = 0; for (const u of mine) if (E.canSee(u, fl, i)) v = 1;
  let fv = 0; for (const u of st.units) if (u.side !== me && !u.out && !u.hidden && u.fl === fl && E.canSee(u, fl, i)) fv = 1;
  cells.push([i, E.cx(i), E.cy(i), h.walk ? 1 : 0, v, fv, E.idOf(i)]); }
const G = (E.F[fl].G || []).filter(g => ['wall', 'window', 'door', 'shoji'].includes(g[0]));
console.log(JSON.stringify({ fl, W: E.F[fl].hex.W, H: E.F[fl].hex.H, S: E.F[fl].hex.S, turn: st.turn, units, last, cells, G }));
