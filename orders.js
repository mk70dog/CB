// v549：「アプリAI＋クロード」— クロードは作戦（駒ごとの命令）だけ決め、細かい札はアプリの AI が出す。
// 画面（app.js / vs.js）と tools/strat.js の両方で使う。
// 命令： "ai" ・ {"go":"X15"} ・ {"hold":"X15","face":"Y16"} ・ {"hunt":"本間"} ・ {"cut":"芹沢"}（先回り）・ {"flee":"BB17"}（"fight":false で斬り合いを止める）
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
      if (o.cut) { // v564：先回り。相手が出口へ向かう道すじの上で、自分が先に着けそうなマスへ行き、相手の方を向いて待つ
        const v = st.units.find(x => x.side !== side && (x.short === o.cut || x.name === o.cut)); const w = v && alive(v) ? where(v) : null; if (!w) return ai(u);
        const P = E.bfs(st, Object.assign({}, v, { fl: w.fl, i: w.i }), (f, i) => exitAt(st, f, i)); if (!P || !P.length) return ai(u);
        let tgt = P[P.length - 1]; for (let k = 1; k < P.length; k++) { const c = P[k]; if (c[0] === u.fl && E.dist(u.i, c[1]) * 0.9 <= k) { tgt = c; break; } }
        const p = u.fl === tgt[0] && u.i === tgt[1] ? [] : walk(st, u, (f, i) => f === tgt[0] && i === tgt[1]); return faceTo(st, u, p, w.i); }
      if (o.flee) { const tgt = id(o.flee), bad = foes.map(where).filter(Boolean); return walk(st, u, (f, i) => i === tgt, i => bad.some(b => E.dist(i, b.i) <= 2)); }
      return ai(u); }
    // 逃げる側の出口（場面ごと）
    function exitAt(st, f, i) { const h = E.HXI[f] && E.HXI[f][i]; if (!h || !h.walk) return false; if (E.isExit(f, i)) return true;
      if (st.kind === 'yagi2') return E.EXITS[15].has(i); if (st.kind === 'yagi') return E.EXITS[3].has(i); if (st.kind === 'honma') return E.honmaExit(i);
      return h.area === 'exit'; }
    // v565：はじめの配置。{"土方":"AJ12"} または {"土方":{"at":"AJ12","face":"AH12"}}。置ける所（st.deploy[side]）の中だけ
    function place(st, side, pl) { const Z = st.deploy && st.deploy[side]; if (!Z) return [];
      const bad = [], K = (u, i) => u.fl + ':' + i, taken = new Set(st.units.filter(u => u.side === side).map(u => K(u, u.i)));
      for (const [k, v] of Object.entries(pl || {})) { const u = st.units.find(x => x.side === side && (x.short === k || x.name === k)); const c = id(typeof v === 'string' ? v : v.at);
        if (!u) { bad.push(`${k}：この側にいない`); continue; } if (!(E.zoneFor(st, u) || []).includes(c)) { bad.push(`${k}：${typeof v === 'string' ? v : v.at} には置けない`); continue; }
        if (u.stay) { bad.push(`${k}：置き場所は決まっている`); continue; }
        { const w = st.kind === 'aratame' && side === 'tosa' && st.units.find(x => x !== u && x.side === side && x.i === c); if (w) { w.i = u.i; u.i = c; continue; } } // v858：席の入れ替え
        if (taken.has(K(u, c)) && u.i !== c) { bad.push(`${k}：そこには駒がいる`); continue; }
        taken.delete(K(u, u.i)); u.i = c; taken.add(K(u, c)); const f = typeof v === 'object' && v.face ? id(v.face) : null;
        if (f != null) { const d = E.angVert(c, f); if (d != null) u.dir = d; } }
      if (E.pillows) E.pillows(st); return bad; }
    // 命令が正しいか（駒の名・マスの名）。まちがいの文を返す
    function check(st, side, orders) { const bad = []; const ok = c => /^[A-Z]+\d+$/.test(c) && id(c) >= 0 && id(c) < E.N;
      for (const [k, o] of Object.entries(orders || {})) { if (k === '配置') { const S = JSON.parse(JSON.stringify(st)); bad.push(...place(S, side, o)); if (st.turn !== 1) bad.push('配置：はじめの巡だけ'); continue; } const u = st.units.find(x => x.side === side && (x.short === k || x.name === k)); if (!u) { bad.push(`${k}：この側にいない`); continue; }
        if (o === 'ai' || o == null) continue; if (typeof o !== 'object') { bad.push(`${k}：命令が分からない`); continue; }
        for (const f of ['go', 'hold', 'face', 'flee']) if (o[f] != null && !ok(o[f])) bad.push(`${k}：${f} のマス ${o[f]} がない`);
        if ((o.hunt || o.cut) != null && !st.units.some(x => x.side !== side && (x.short === (o.hunt || o.cut) || x.name === (o.hunt || o.cut)))) bad.push(`${k}：相手 ${o.hunt || o.cut} がいない`);
        if (!['go', 'hold', 'hunt', 'flee', 'cut'].some(f => o[f] != null)) bad.push(`${k}：命令が分からない`); }
      return bad; }
    // 止まる所（クロードに作戦を聞く巡か）。mem は前に聞いたときの覚え
    function stopWhy(st, side, mem) { if (!mem) return 'はじめ';
      const hurt = st.units.filter(u => u.side === side).map(u => u.life + (u.out ? 'x' : '')).join();
      const seen = st.units.filter(v => v.side !== side && (st.last || {})[side + v.id] && !st.last[side + v.id].vague).map(v => v.id);
      const nw = seen.filter(x => !mem.seen.includes(x));
      if (nw.length) return '新しく見えた：' + nw.map(x => st.units[x].short).join('・');
      if (hurt !== mem.hurt) return '自分の側が傷を負った';
      const vis = new Set(E.visibleTo(st, side)), lost = (mem.vis || []).filter(x => !vis.has(x) && !st.units[x].out);
      if (lost.length) return '見えなくなった：' + lost.map(x => st.units[x].short).join('・');
      if (st.turn - mem.t >= (mem.vis && mem.vis.length ? 2 : 3)) return (mem.vis && mem.vis.length ? 2 : 3) + '巡たった';
      return ''; }
    function memo(st, side) { return { t: st.turn, hurt: st.units.filter(u => u.side === side).map(u => u.life + (u.out ? 'x' : '')).join(), seen: st.units.filter(v => v.side !== side && (st.last || {})[side + v.id] && !st.last[side + v.id].vague).map(v => v.id), vis: [...E.visibleTo(st, side)].filter(x => st.units[x].side !== side) }; }
    return { plan, check, stopWhy, memo, id, walk, faceTo, place };
  }
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else root.ORDmake = make;
})(this);
