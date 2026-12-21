// v549：「アプリAI＋クロード」— クロードは作戦（駒ごとの命令）だけ決め、細かい札はアプリの AI が出す。
// 画面（app.js / vs.js）と tools/strat.js の両方で使う。
// 命令： "ai" ・ {"go":"X15"} ・ {"hold":"X15","face":"Y16"} ・ {"hunt":"本間"} ・ {"flee":"BB17"}（"fight":false で斬り合いを止める）
(function (root) {
  function make(E) {
    const MV = [{ c: 'fwd', s: 'l' }, { c: 'fwd', s: 'r' }, { c: 'run' }, { c: 'tl' }, { c: 'tr' }, { c: 'stepl' }, { c: 'stepr' }, { c: 'about' }];
    const alive = u => !u.out && u.life > 0;
    const id = s => { const m = String(s).match(/^([A-Z]+)(\d+)$/); if (!m) return +s; let r = 0; for (const ch of m[1]) r = r * 26 + ch.charCodeAt(0) - 64; return (r - 1) * E.COLS + (+m[2] - 1); };
    function walk(st, u, goal, avoid, noRun) { const plan = []; const s0 = { fl: u.fl, i: u.i, dir: u.dir };
      const av = new Set(); if (avoid) for (let i = 0; i < E.N; i++) if (avoid(i)) av.add(u.fl * E.N + i);
      const U = Object.assign({}, u, s0); const path = avoid && E.bfsAv ? E.bfsAv(st, U, goal, av) || E.bfs(st, U, goal) : E.bfs(st, U, goal);
      if (!path) return plan;
      for (let n = 0; n < 8; n++) { const s = E.applyPlan(st, u, plan); if (goal(s.fl, s.i)) break;
        const k = path.findIndex(p => p[0] === s.fl && p[1] === s.i); const nx = path[k + 1]; if (k < 0 || !nx) break;
        let best = null; for (const c of MV) { if (noRun && c.c === 'run') continue; if (!E.canAdd(st, u, plan, c)) continue; const t = E.applyPlan(st, u, plan.concat([c])); const j = path.findIndex(p => p[0] === t.fl && p[1] === t.i);
          if (j > k && (!best || j > best[0])) best = [j, c]; }
        if (!best) { const want = E.dirTo(s.i, nx[1]); if (want < 0) break; const rel = (want - s.dir + 6) % 6; const c = rel === 3 ? { c: 'about' } : rel < 3 ? { c: 'tr' } : { c: 'tl' }; if (!E.canAdd(st, u, plan, c)) break; plan.push(c); continue; }
        plan.push(best[1]); }
      return plan; }
    function faceTo(st, u, plan, cell) { for (let n = 0; n < 3; n++) { const t = E.applyPlan(st, u, plan); const want = E.angVert(t.i, cell); if (want == null || t.dir === want) break; const rel = (want - t.dir + 6) % 6; const c = rel === 3 ? { c: 'about' } : rel < 3 ? { c: 'tr' } : { c: 'tl' }; if (!E.canAdd(st, u, plan, c)) break; plan.push(c); } return plan; }
    // u の命令 o から札を作る。ai(u) はその側のアプリ AI の札
    function plan(st, u, o, ai) {
      const side = u.side, V = new Set(E.visibleTo(st, side)), foes = st.units.filter(v => v.side !== side && alive(v));
      const where = v => { if (V.has(v.id)) return { fl: v.fl, i: v.i, seen: true }; const l = (st.last || {})[side + v.id]; return l ? { fl: l.fl, i: l.i, seen: false } : null; };
      const near = foes.some(v => V.has(v.id) && v.fl === u.fl && E.dist(u.i, v.i) <= 2);
      if (!o || o === 'ai' || (near && o.fight !== false)) return ai(u);
      if (o.go || o.hold) { const tgt = id(o.go || o.hold); const p = u.i === tgt ? [] : walk(st, u, (f, i) => i === tgt);
        if (o.face) faceTo(st, u, p, id(o.face)); else { const f = foes.map(where).filter(Boolean)[0]; if (f && E.applyPlan(st, u, p).i === tgt) faceTo(st, u, p, f.i); }
        return p; }
      if (o.hunt) { const v = st.units.find(x => x.side !== side && (x.short === o.hunt || x.name === o.hunt)); const w = v && alive(v) ? where(v) : null; if (!w) return ai(u);
        return faceTo(st, u, walk(st, u, (f, i) => f === w.fl && E.dist(i, w.i) <= (w.seen ? 1 : 0)), w.i); }
      if (o.flee) { const tgt = id(o.flee), bad = foes.map(where).filter(Boolean); return walk(st, u, (f, i) => i === tgt, i => bad.some(b => E.dist(i, b.i) <= 2)); }
      return ai(u); }
    // 命令が正しいか（駒の名・マスの名）。まちがいの文を返す
    function check(st, side, orders) { const bad = []; const ok = c => /^[A-Z]+\d+$/.test(c) && id(c) >= 0 && id(c) < E.N;
      for (const [k, o] of Object.entries(orders || {})) { const u = st.units.find(x => x.side === side && (x.short === k || x.name === k)); if (!u) { bad.push(`${k}：この側にいない`); continue; }
        if (o === 'ai' || o == null) continue; if (typeof o !== 'object') { bad.push(`${k}：命令が分からない`); continue; }
        for (const f of ['go', 'hold', 'face', 'flee']) if (o[f] != null && !ok(o[f])) bad.push(`${k}：${f} のマス ${o[f]} がない`);
        if (o.hunt != null && !st.units.some(x => x.side !== side && (x.short === o.hunt || x.name === o.hunt))) bad.push(`${k}：追う相手 ${o.hunt} がいない`);
        if (!['go', 'hold', 'hunt', 'flee'].some(f => o[f] != null)) bad.push(`${k}：命令が分からない`); }
      return bad; }
    // 止まる所（クロードに作戦を聞く巡か）。mem は前に聞いたときの覚え
    function stopWhy(st, side, mem) { if (!mem) return 'はじめ';
      const hurt = st.units.filter(u => u.side === side).map(u => u.life + (u.out ? 'x' : '')).join();
      const seen = st.units.filter(v => v.side !== side && (st.last || {})[side + v.id]).map(v => v.id);
      const nw = seen.filter(x => !mem.seen.includes(x));
      if (nw.length) return '新しく見えた：' + nw.map(x => st.units[x].short).join('・');
      if (hurt !== mem.hurt) return '自分の側が傷を負った';
      if (st.turn - mem.t >= 3) return '3巡たった';
      return ''; }
    function memo(st, side) { return { t: st.turn, hurt: st.units.filter(u => u.side === side).map(u => u.life + (u.out ? 'x' : '')).join(), seen: st.units.filter(v => v.side !== side && (st.last || {})[side + v.id]).map(v => v.id) }; }
    return { plan, check, stopWhy, memo, id, walk, faceTo };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else root.ORDmake = make;
})(this);
