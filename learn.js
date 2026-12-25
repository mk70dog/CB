// v617：対局から学ぶ AI（engine.js の LEARN・learnPlan）。
//  ・対局ごとに、巡のはじめの駒の場所（[階,マス] か null）を記録する。
//  ・終わったら記録を iPad に残し（cb_learn）、GitHub の鍵があれば logs 枝の logs/learn/ にも送る。
//  ・始めるときに、iPad の記録と learn.json（みんなの記録をまとめたもの。tools/learn.py で作る）を E.LEARN.recs に入れる。
var LRN = (function () {
  const KEY = 'cb_learn', MAX = 300;
  const snap = st => st.units.map(u => (u.out || u.life <= 0 || u.i < 0) ? null : [u.fl, u.i]);
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; } };
  const save = a => { try { localStorage.setItem(KEY, JSON.stringify(a.slice(-MAX))); } catch (e) {} };
  let shared = []; const GM = new WeakMap(); // 盤の状態（st）には入れない（2台の照らし合わせを変えないため）
  // v703 より前の「続きから」の記録は、はじめの巡が同じ場所の写しになっている。その分は学ばない
  function clean(r) { const T = r.tr || [], S = T.map(x => JSON.stringify(x)); let n = 0; while (n + 1 < S.length && S[n + 1] === S[0]) n++; return n >= 3 ? Object.assign({}, r, { tr: T.map((x, k) => k < n ? x.map(() => null) : x) }) : r; }
  function refresh() { if (typeof E === 'undefined' || !E.LEARN) return; const seen = new Set(), all = [];
    for (const r of shared.concat(load())) { const k = r.id || (r.kind + r.at); if (seen.has(k) || (typeof oldBoard === 'function' && oldBoard(r.kind, r.v))) continue; seen.add(k); all.push(clean(r)); }
    E.LEARN.recs = all; }
  function fetchShared() { try { if (location.protocol === 'file:') return; fetch('learn.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : []).then(a => { shared = Array.isArray(a) ? a : []; refresh(); }).catch(() => {}); } catch (e) {} }
  // 巡のはじめ（計画を出す前）に呼ぶ。同じ巡は1回だけ
  function tick(st) { if (!st || st.kind === 'duel' || st.over) return; let g = GM.get(st); if (!g) GM.set(st, g = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: Date.now(), tr: [], from: Math.max(0, (st.turn || 1) - 1) });
    const t = Math.max(0, (st.turn || 1) - 1); if (g.tr.length > t) return; while (g.tr.length < t) g.tr.push(g.tr[g.tr.length - 1] || snap(st)); g.tr.push(snap(st)); }
  // 終わったときに呼ぶ
  function done(st) { const g = st && GM.get(st); if (!st || !st.over || !g || g.saved) return; g.tr.push(snap(st)); g.saved = true;
    // v703：「続きから」で再開した対局は、再開する前の巡を見返しの記録（G.hist）で埋める。なければ空にする（いまの場所で埋めると、うその記録を学んでしまう）
    if (g.from) { const H = (typeof G !== 'undefined' && G && G.st === st && G.hist) || []; for (let k = 0; k < g.from; k++) { const h = H.find(x => x.t === k + 1); g.tr[k] = st.units.map((u, i) => { const p = h && h.pre[i]; return !p || p.out || p.life <= 0 || p.i < 0 ? null : [p.fl, p.i]; }); } }
    const rec = { id: g.id, kind: st.kind, win: st.over.win, why: st.over.why, at: g.at, v: typeof APPV !== 'undefined' ? APPV : 0, tr: g.tr };
    const a = load(); a.push(rec); save(a); refresh();
    try { if (typeof lgTok === 'function' && lgTok() && typeof lgPut === 'function') { const d = new Date(g.at), z = n => String(n).padStart(2, '0');
      const path = `logs/learn/${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}_${st.kind}_${g.id}.json`;
      lgPut(path, btoa(unescape(encodeURIComponent(JSON.stringify(rec))))).catch(() => {}); } } catch (e) {} }
  return { tick, done, refresh, fetchShared, load };
})();
if (typeof window !== 'undefined') window.addEventListener('load', () => { LRN.refresh(); LRN.fetchShared(); });
