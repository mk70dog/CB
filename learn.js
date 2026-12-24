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
  function refresh() { if (typeof E === 'undefined' || !E.LEARN) return; const seen = new Set(), all = [];
    for (const r of shared.concat(load())) { const k = r.id || (r.kind + r.at); if (seen.has(k) || (typeof oldBoard === 'function' && oldBoard(r.kind, r.v))) continue; seen.add(k); all.push(r); }
    E.LEARN.recs = all; }
  function fetchShared() { try { if (location.protocol === 'file:') return; fetch('learn.json?t=' + Date.now(), { cache: 'no-store' }).then(r => r.ok ? r.json() : []).then(a => { shared = Array.isArray(a) ? a : []; refresh(); }).catch(() => {}); } catch (e) {} }
  // 巡のはじめ（計画を出す前）に呼ぶ。同じ巡は1回だけ
  function tick(st) { if (!st || st.kind === 'duel' || st.over) return; let g = GM.get(st); if (!g) GM.set(st, g = { id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), at: Date.now(), tr: [] });
    const t = Math.max(0, (st.turn || 1) - 1); if (g.tr.length > t) return; while (g.tr.length < t) g.tr.push(g.tr[g.tr.length - 1] || snap(st)); g.tr.push(snap(st)); }
  // 終わったときに呼ぶ
  function done(st) { const g = st && GM.get(st); if (!st || !st.over || !g || g.saved) return; g.tr.push(snap(st)); g.saved = true;
    const rec = { id: g.id, kind: st.kind, win: st.over.win, why: st.over.why, at: g.at, v: typeof APPV !== 'undefined' ? APPV : 0, tr: g.tr };
    const a = load(); a.push(rec); save(a); refresh();
    try { if (typeof lgTok === 'function' && lgTok() && typeof lgPut === 'function') { const d = new Date(g.at), z = n => String(n).padStart(2, '0');
      const path = `logs/learn/${d.getFullYear()}${z(d.getMonth() + 1)}${z(d.getDate())}-${z(d.getHours())}${z(d.getMinutes())}${z(d.getSeconds())}_${st.kind}_${g.id}.json`;
      lgPut(path, btoa(unescape(encodeURIComponent(JSON.stringify(rec))))).catch(() => {}); } } catch (e) {} }
  return { tick, done, refresh, fetchShared, load };
})();
if (typeof window !== 'undefined') window.addEventListener('load', () => { LRN.refresh(); LRN.fetchShared(); });
