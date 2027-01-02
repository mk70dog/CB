// 斬合 v0.1 ゲームエンジン（画面とは独立。同じ種と同じ計画なら、どの端末でも同じ結果になる）
'use strict';
const ENG = (() => {
  const F = [MAPDATA.f1, MAPDATA.f2, MAPDATA.f3, MAPDATA.f4, MAPDATA.f5, MAPDATA.f6, MAPDATA.f7, MAPDATA.f8, MAPDATA.f9, MAPDATA.f10, MAPDATA.f11, MAPDATA.f12, MAPDATA.f13, MAPDATA.f14, MAPDATA.f15, MAPDATA.f16, MAPDATA.f17, MAPDATA.f18, MAPDATA.f19, MAPDATA.f20, MAPDATA.f21].filter(Boolean); // v920：f21＝路地（勝海舟の警護のための盤） // v717：f18・f19＝天満屋 // v689：f17＝角屋の二階 // v613：f16＝八木邸（新） // v479：f14・f15＝池田屋 // v470：f10＝角屋、v477：f11＝寺田屋一階、f12＝油小路 // v328：f7＝木屋町、v331：f8＝五条大橋、v334：f9＝荒れ神社 // v323：f5＝先斗町、f6＝河原町（高瀬川）
  const HX = F[0].hex, HW = HX.HW, S = HX.S, OX = HX.origin[0], OY = HX.origin[1], COLS = MAPDATA.grid ? MAPDATA.grid.cols : HX.cols, ROWS = MAPDATA.grid ? MAPDATA.grid.rows : HX.rows; // v412：マス目は盤ぜんぶで同じ 31×64。盤ごとの広さは F[fl].hex.cols・rows（外は「盤の外」）
  const o20 = i => Math.floor(i / 20) * COLS + i % 20; // v412：むかしの 20列の番号を新しい番号に
  // v430：盤ごとの広さ k（1マス80cm にするため絵を k 倍にした）。むかしの 20列の盤の行・列 → いまの盤のマス（k 倍した所のマス）
  const KF = fl => (F[fl] && F[fl].hex.k) || 1;
  const rc = (fl, r, c) => { const k = KF(fl); return hexAt(k * (OX + c * HW + (r & 1 ? HW / 2 : 0)), k * (OY + r * 1.5 * S)); };
  const ro = (fl, i) => rc(fl, Math.floor(i / 20), i % 20); // むかしの 20列の番号 → いまの盤
  // 決闘の始めの2か所：盤が k 倍になっても、ふたりの間はむかしと同じマス数にする（まん中に寄せる。歩けるマスを選ぶ）
  const duo = (fl, r1, c1, r2, c2) => { const k = KF(fl), P = (r, c) => [k * (OX + c * HW + (r & 1 ? HW / 2 : 0)), k * (OY + r * 1.5 * S)], A = P(r1, c1), B = P(r2, c2), m = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2];
    const at = q => { const x = m[0] + (q[0] - m[0]) / k, y = m[1] + (q[1] - m[1]) / k; let b = hexAt(x, y); if (!HXI[fl][b].walk) { let bd = 1e9; for (let j = 0; j < N; j++) if (HXI[fl][j].walk) { const d = Math.hypot(cx(j) - x, cy(j) - y); if (d < bd) { bd = d; b = j; } } } return b; };
    return { a: at(A), b: at(B) }; };
  const at90 = (fl, id) => { let r = 0; const m = /^([A-Z]+)(\d+)$/.exec(id); for (const ch of m[1]) r = r * 26 + ch.charCodeAt(0) - 64; return (r - 1) * COLS + +m[2] - 1; }; // 'W11' → マスの番号
  const kn = (fl, n) => Math.max(1, Math.round(n * KF(fl) * KF(fl))); // 広さ（マスの数）を k² 倍
  const inFl = (fl, i) => { const h = F[fl].hex; return i % COLS < h.cols && Math.floor(i / COLS) < h.rows; };
  const N = COLS * ROWS;
  const cx = i => OX + (i % COLS) * HW + ((Math.floor(i / COLS) & 1) ? HW / 2 : 0);
  const cy = i => OY + Math.floor(i / COLS) * 1.5 * S;
  const idOf = i => { let r = Math.floor(i / COLS) + 1, s = ''; while (r) { const m = (r - 1) % 26; s = String.fromCharCode(65 + m) + s; r = Math.floor((r - 1) / 26); } return s + (i % COLS + 1); };
  function hexAt(x, y) {
    const r0 = Math.round((y - OY) / (1.5 * S)); let best = -1, bd = 1e9;
    for (let r = r0 - 1; r <= r0 + 1; r++) { if (r < 0 || r >= ROWS) continue;
      const c0 = Math.round((x - OX - ((r & 1) ? HW / 2 : 0)) / HW);
      for (let c = c0 - 1; c <= c0 + 1; c++) { if (c < 0 || c >= COLS) continue; const i = r * COLS + c, d = (cx(i) - x) ** 2 + (cy(i) - y) ** 2; if (d < bd) { bd = d; best = i; } } }
    return best;
  }
  // 方向 0=東 1=南東 2=南西 3=西 4=北西 5=北東（画面上：右・右下・左下・左・左上・右上）
  const NB = new Int32Array(N * 6).fill(-1);
  for (let i = 0; i < N; i++) for (let d = 0; d < 6; d++) {
    const a = d * Math.PI / 3, x = cx(i) + HW * Math.cos(a), y = cy(i) + HW * Math.sin(a), j = hexAt(x, y);
    if (j >= 0 && Math.hypot(cx(j) - x, cy(j) - y) < 6) NB[i * 6 + d] = j;
  }
  const dirTo = (a, b) => { for (let d = 0; d < 6; d++) if (NB[a * 6 + d] === b) return d; return -1; };
  // 向き：dir（0〜5）はマスの角（頂点）。角度は dir*60+30°。正面の2マスは、辺 dir（左前）と dir+1（右前）
  const FA = f => f * 60 + 30;
  const relA = (i, f, j) => { const a = Math.atan2(cy(j) - cy(i), cx(j) - cx(i)) * 180 / Math.PI; return ((a - FA(f)) % 360 + 540) % 360 - 180; };
  const angVert = (a, b) => { const t = Math.atan2(cy(b) - cy(a), cx(b) - cx(a)) * 180 / Math.PI; return ((Math.round((t - 30) / 60) % 6) + 6) % 6; };
  const fdir = (f, sd) => sd === 'l' ? f : (f + 1) % 6, bdir = (f, sd) => sd === 'l' ? (f + 4) % 6 : (f + 3) % 6, other = sd => sd === 'l' ? 'r' : 'l';
  const angDir = (a, b) => { const t = Math.atan2(cy(b) - cy(a), cx(b) - cx(a)); return ((Math.round(t / (Math.PI / 3)) % 6) + 6) % 6; };
  function dist(a, b) { // マス距離（odd-r → cube）
    const toC = i => { const r = Math.floor(i / COLS), c = i % COLS, x = c - (r - (r & 1)) / 2; return [x, r, -x - r]; };
    const p = toC(a), q = toC(b); return Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2]));
  }
  function segX(a, b, c, d) {
    const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]);
    const o1 = o(a, b, c), o2 = o(a, b, d), o3 = o(c, d, a), o4 = o(c, d, b);
    return (o1 * o2 < 0) && (o3 * o4 < 0);
  }
  const HXI = F.map(f => f.H.map(h => ({ area: h[0], name: h[1], obs: h[2], tall: h[3] === 'tall', low: h[3] === 'low', walk: !!h[4] })));
  // v693（ダルマさん 2026-12-25）：2マス先への攻めは、間のマスを通る。机など低くて入れない物ごしは突きだけ、高い物・決闘の置き物ごしは何も届かない（どの盤も同じ）
  const overOK = (fl, m, th) => { const h = HXI[fl][m]; if (/^積んだ(醤油樽|薪)$/.test(h.name)) return false; /* 樽の山は段ちがいなので、2マス先（樽ごし）には届かない */ if (fl !== 1 && XOBS.has(m)) return false; return h.walk || (h.low && !!th); };
  // 近江屋の二階の小物（座布団・膳・鍋・火鉢・屏風・文机・刀掛け）は使わない（ダルマさん 2026-12-24）。刀のある所は印で出る。行灯は盤のデータ（H）で入れない
  const PROPS = [];
  const CLUTTER = new Map(PROPS.filter(o => o.slow).map(o => [o.i, o.t]));
  const y90 = (r, q) => r * COLS + q + 2; // 八木邸（90cm・v661）：図面 tools/yagi90_plan.py の [段, 列] → マス（盤は西へ2マスずらしてある）
  const YCLUTTER = new Map([[y90(7, 5), '文机']]); // 八木邸：芹沢は文机につまずいた（刀傷のすぐ南）
  const YCLUTTER2 = new Map([[9 * COLS + 6, '文机']]); // v613：八木邸（新）の中の間
  const clutterOf = fl => fl === 1 ? CLUTTER : fl === 3 ? YCLUTTER : fl === 15 ? YCLUTTER2 : null;
  const isYg = k => k === 'yagi' || k === 'yagi2', ygF = st => st.kind === 'yagi2' ? 15 : 3; // v613：八木邸（新）は盤だけちがう同じ場面
  const SN = (st, sd) => st.kind === 'keigo' ? (sd === 'tosa' ? '警護' : '浪人') : st.kind === 'serizawa' ? (sd === 'tosa' ? '店の側' : '芹沢側') : st.kind === 'duel' ? (sd === 'tosa' ? '東' : '西') : isYg(st.kind) ? (sd === 'tosa' ? '芹沢側' : '刺客') : st.kind === 'honma' ? (sd === 'tosa' ? '本間' : '刺客') : ['sumiya', 'ikedaya'].includes(st.kind) ? (sd === 'tosa' ? '志士' : '新選組') : st.kind === 'sanjo' ? (sd === 'tosa' ? '肥後の浪士' : '新選組') : st.kind === 'aratame' ? (sd === 'tosa' ? '長州の間者' : '新選組') : st.kind === 'hikeshi' ? (sd === 'tosa' ? '辰五郎の一家' : '名張屋の一家') : st.kind === 'oshigari' ? (sd === 'tosa' ? '浪士' : '店の側') : st.kind === 'dochu' ? (sd === 'tosa' ? '用心棒' : '浪士') : st.kind === 'sannin' ? (sd === 'tosa' ? '三人の用心棒' : '浪人') : st.kind === 'kadowakashi' ? (sd === 'tosa' ? '戸面と母屋木' : '名張屋の一家') : st.kind === 'futatsu' ? (sd === 'tosa' ? '名張屋の一家' : '会津小鉄の一家') : st.kind === 'karakuri' ? (sd === 'tosa' ? '用心棒' : '浪士') : st.kind === 'rikishi' ? (sd === 'tosa' ? '壬生浪士組' : '力士') : st.kind === 'shinobi' ? (sd === 'tosa' ? '用心棒' : '見張りの浪人') : st.kind === 'hanaya' ? (sd === 'tosa' ? '三浦方' : '海援隊') : st.kind === 'abura' ? (sd === 'tosa' ? '御陵衛士' : '新選組') : st.kind === 'teradaya' ? (sd === 'tosa' ? '龍馬方' : '捕り方') : sd === 'tosa' ? '土佐側' : '見廻組';
  // 階段：階段のマスは二階の盤に置き、ふつうに歩いて上り下りする（v158）。v288：階段を2か所に（つながったマスの組ごとに1本）
  //   奥の階段：一階は北から入り、二階の南の口に出る（v289）。表の階段（坪庭の西）：一階は西から入り、二階は東へ出る（v291）。
  const mkStair = (LO, HI, btFn, wide) => { /* wide：幅2マスの階段。下の口も2マス（90cmの近江屋） */ if (!F[LO] || !F[HI]) return { lo: LO, hi: HI, flights: [], cells: [], foot: [], top: [], bot: -1, f0: { cells: [], bot: -1, bots: [], foot: [], top: [] } }; const all = []; for (let i = 0; i < N; i++) if (HXI[LO][i].area === 'stairs' && HXI[HI][i].area === 'stairs') all.push(i); /* v477：階段は階の組ごと（近江屋 0・1、寺田屋 10・12） */
    for (const i of all) { HXI[LO][i].walk = false; HXI[HI][i].walk = true; }
    const groups = [], seen = new Set(); for (const i0 of all) { if (seen.has(i0)) continue; const g = [i0]; seen.add(i0);
      for (let h = 0; h < g.length; h++) for (let d = 0; d < 6; d++) { const j = NB[g[h] * 6 + d]; if (j >= 0 && all.includes(j) && !seen.has(j)) { seen.add(j); g.push(j); } } groups.push(g); }
    const ymid = groups.length > 1 ? groups.map(g => g.reduce((t, c) => t + cy(c), 0) / g.length).sort((p, q) => p - q).reduce((p, q, k, A) => k ? (A[0] + A[A.length - 1]) / 2 : p, 0) : 1e9; // v292：2本のうち南の方が表の階段
    const flights = groups.map(cells => { const my = cells.reduce((t, c) => t + cy(c), 0) / cells.length;
      // 下の口の向き b・上の口の向き t（盤の上の向き）。表の階段（南の方）：一階は西から入り、二階は東へ出る（v291 で 16:33 の形に戻した）。奥の階段（東）：一階は北から入り、二階は南へ出る（v289・290 ダルマさん）
      const [b, t] = btFn(my, ymid), dot = (i, v) => cx(i) * v[0] + cy(i) * v[1];
      const straight = (c, j, v) => { const ax = cx(j) - cx(c), ay = cy(j) - cy(c); return (ax * v[0] + ay * v[1]) / Math.hypot(ax, ay) > .95; };
      const bot = cells.reduce((p, c) => dot(c, b) > dot(p, b) ? c : p), bmin = Math.min(...cells.map(c => dot(c, b))); // 上の端＝下の口からいちばん遠い段
      const near = (fl, L, v, from) => { const nm = new Set(L.filter(j => from.some(c => dist(c, j) === 1 && straight(c, j, v))).map(j => HXI[fl][j].name)); return nm.size ? L.filter(j => nm.has(HXI[fl][j].name)) : L; };
      const bots = wide ? cells.filter(c => dot(c, b) >= dot(bot, b) - HW * .6) : [bot]; let feet = [], tops = []; const tc = cells.filter(c => dot(c, b) <= bmin + HW * .6);
      for (const c of bots) for (let d = 0; d < 6; d++) { const j = NB[c * 6 + d]; if (j >= 0 && !all.includes(j) && !feet.includes(j) && HXI[LO][j].walk && dot(j, b) > dot(c, b) + 1) feet.push(j); } // 一階：下の口に外側から接するマス
      for (const c of tc) for (let d = 0; d < 6; d++) { const j = NB[c * 6 + d]; if (j >= 0 && !all.includes(j) && !tops.includes(j) && HXI[HI][j].walk && (HXI[HI][j].area !== 'roof' || /^(北の土間の屋根|奥の棟の屋根)$/.test(HXI[HI][j].name)) && dot(j, t) > dot(c, t) + 1) tops.push(j); } // 二階：上の端の段に外側から接するマス
      feet = near(LO, feet, b, bots); tops = near(HI, tops, t, tc); // 口の真正面のマスと同じ部屋のマスだけ（ちがう部屋からは入れない）
      const d0 = tops.length ? dirTo(tc.find(c => dist(c, tops[0]) === 1), tops[0]) : 0, d1 = feet.length ? dirTo(bots.find(c => dist(c, feet[0]) === 1), feet[0]) : 3;
      return { cells, bot, bots, tc, foot: feet, top: tops, dirUp: (d0 + 3) % 6, dirDn: d1 }; });
    flights.sort((a, b) => b.cells.reduce((t, c) => t + cx(c), 0) / b.cells.length - a.cells.reduce((t, c) => t + cx(c), 0) / a.cells.length); // 奥の階段（東）を先に（AI の持ち場は STAIR.foot[0]・top[0]）
    const f0 = flights[0] || { cells: [], bot: -1, bots: [], foot: [], top: [] };
    return { lo: LO, hi: HI, flights, cells: all, foot: flights.flatMap(f => f.foot), top: flights.flatMap(f => f.top), bot: f0.bot, f0 }; };
  const STAIR = mkStair(0, 1, (my, ymid) => my > ymid ? [[0, 1], [0, -1]] : [[0, -1], [0, 1]] /* v693：表の階段は一階は南から上がり、二階は北の板の間へ出る。北の土間の外に積んだ醤油樽（flights[0]）は裏庭（北）から昇り、屋根（南）へ出る */, true);
  const STAIRS = [STAIR, mkStair(10, 12, (my, ymid) => my < ymid ? [[0, -1], [0, 1]] : [[0, 1], [0, -1]] /* v671：寺田屋（90cm）。裏の階段（北）は裏口から上がって二階の板の間へ南に出る、表の階段（南）は店の土間から上がって板の間へ北に出る */, true), mkStair(13, 14, () => [[0, 1], [0, -1]] /* v479：池田屋。どちらも南から上がって北へ出る。v669：90cmの盤は幅2マス */, true), mkStair(9, 16, () => [[0, -1], [0, 1]] /* v689：角屋。どちらも西（盤の上）から上がって東（下）へ出る */, true), mkStair(17, 18, (my, ymid) => my < ymid ? [[0, -1], [0, 1]] : [[0, 1], [0, -1]] /* v717：天満屋。北は裏庭の積んだ薪（裏庭から昇って奥の棟の屋根へ）、南は玄関の土間から上がって踊り場へ出る階段 */, true)];
  for (const f of STAIRS[2].flights) f.foot = f.foot.filter(i => HXI[13][i].name !== '通り土間'); STAIRS[2].foot = STAIRS[2].flights.flatMap(f => f.foot); // 表の階段は表の間から上がる（柱の角を斜めに抜けない）
  for (const S of [STAIRS[1], STAIRS[3], STAIRS[4]]) { for (const f of S.flights) { const xs = f.cells.map(cx), lo = Math.min(...xs) - 1, hi = Math.max(...xs) + 1; f.foot = f.foot.filter(i => cx(i) > lo && cx(i) < hi); f.top = f.top.filter(i => cx(i) > lo && cx(i) < hi); } S.foot = S.flights.flatMap(f => f.foot); S.top = S.flights.flatMap(f => f.top); } // v671：寺田屋。口の幅の中のマスだけ（壁の角を斜めに抜けない）
  for (const f of STAIR.flights) f.foot = f.foot.filter(j => f.bots.some(c => dist(c, j) === 1 && !F[0].G.some(g => (g[0] === 'wall' || g[0] === 'window') && segX([cx(c), cy(c)], [cx(j), cy(j)], [g[1], g[2]], [g[3], g[4]])))); // v693：壁のむこう（東の板の間）からは階段に入れない
  // v693（ダルマさん 2026-12-25 17:57）：近江屋の裏の樽は R17（屋根のそば）→R16→Q17（裏庭へ）の3段。この順にしか進めない
  { const T = ['R17', 'R16', 'Q17'].map(t => { for (let i = 0; i < N; i++) if (idOf(i) === t) return i; }), f = STAIR.flights.find(f => T.every(i => f.cells.includes(i)) && HXI[1][T[0]].name === '積んだ醤油樽');
    if (f) { const nb = (fl, i, ok) => [0, 1, 2, 3, 4, 5].map(d => NB[i * 6 + d]).filter(j => j >= 0 && !f.cells.includes(j) && HXI[fl][j].walk && ok(j)); f.chain = T; f.bot = T[2]; f.bots = [T[2]]; f.tc = [T[0]]; f.top = nb(1, T[0], j => HXI[1][j].name === '北の土間の屋根'); f.foot = nb(0, T[2], j => cy(j) < cy(T[2]) - 1); STAIR.foot = STAIR.flights.flatMap(g => g.foot); STAIR.top = STAIR.flights.flatMap(g => g.top); } }
  const pairOf = fl => STAIRS.find(S => S.cells.length && (S.lo === fl || S.hi === fl)), upOf = fl => { const S = STAIRS.find(S => S.cells.length && S.lo === fl); return S ? S.hi : -1; };
  const flightIn = (S, i) => S.flights.find(f => f.cells.includes(i));
  const flightOf = i => STAIR.flights.find(f => f.cells.includes(i));
  // 二階の盤で、階段のマスと外がつながるのは、その階段の上の口（top）だけ。下の口は一階の foot と portal でつながる
  const stairEdgeOK = (fl, i, d, j) => { const S = STAIRS.find(S => S.hi === fl); if (!S || !S.cells.length) return true; const fa = flightIn(S, i), fb = flightIn(S, j); if (fa === fb) return !fa || !fa.chain || Math.abs(fa.chain.indexOf(i) - fa.chain.indexOf(j)) === 1; if (fa && fb) return false; const f = fa || fb, out = fa ? j : i, cell = fa ? i : j; return f.top.includes(out) && f.tc.includes(cell); }; // 上の口は、上の端の段からだけ
  const portal = (fl, i, j) => { const S = pairOf(fl); if (!S) return -1; if (fl === S.lo) { const f = flightIn(S, j); return f && f.bots.includes(j) && f.foot.includes(i) ? S.hi : -1; } const f = flightIn(S, i); return f && f.bots.includes(i) && f.foot.includes(j) ? S.lo : -1; };
  const MOVE = F.map((_, fl) => { const m = new Uint8Array(N * 6), G = F[fl].G;
    for (let i = 0; i < N; i++) for (let d = 0; d < 6; d++) { const j = NB[i * 6 + d]; if (j < 0) continue;
      const A = [cx(i), cy(i)], B = [cx(j), cy(j)]; let ok = HXI[fl][j].walk && HXI[fl][i].walk && stairEdgeOK(fl, i, d, j);
      if (ok) for (const g of G) if ((g[0] === 'wall' || g[0] === 'window') && segX(A, B, [g[1], g[2]], [g[3], g[4]])) { ok = false; break; }
      m[i * 6 + d] = ok ? 1 : 0; }
    return m; });
  // 決闘の場の置き物（樽・大八車・柳）：通れず、向こうも見えない。一階だけ
  const XOBS = new Map();
  const SN_EYE = 4; let SNEYE = 0; /* 密書を探せ：騒ぎになるまで、見張りの浪人には提灯の明かりの4マス先までしか見えない */ let LOCKG = null; // v817：密書を探せの出口の錠（null＝錠のない場面）
  const gateOf = (fl, i, j) => { if (fl !== 9) return ''; const a = HXI[9][i].name, b = HXI[9][j].name, h = n => a === n || b === n; return h('主庭') && h('裏木戸の外') ? '裏' : h('門口') && h('揚屋町の通り') ? '表' : ''; };
  const mvOK = (fl, i, d) => { const j = NB[i * 6 + d]; return !!MOVE[fl][i * 6 + d] && !(LOCKG && j >= 0 && fl === 9 && LOCKG[gateOf(fl, i, j)]) && !(fl !== 1 && XOBS.has(j)); };
  // 一歩：行き先の [階, マス]（階段の下の口では階が変わる）。行けなければ null
  // v717（ダルマさん 2026-12-26 07:42）：天満屋の二階の、手すりのついた窓（窓の線をまたぐ所）から、一階の中庭（池のほとり）へ飛び下りられる。「前へ」だけ・遅れ2・下りるだけ（戻れない）
  const DROP = new Map(); if (F[17] && F[18]) for (let i = 0; i < N; i++) if (HXI[18][i].walk && HXI[18][i].area !== 'roof' && HXI[18][i].area !== 'stairs') for (let d = 0; d < 6; d++) { const j = NB[i * 6 + d]; if (j < 0 || HXI[18][j].name !== '中庭（下）' || !HXI[17][j].walk) continue;
    const X = F[18].G.filter(g => segX([cx(i), cy(i)], [cx(j), cy(j)], [g[1], g[2]], [g[3], g[4]])); if (X.length && X.every(g => g[0] === 'window')) DROP.set(i * 6 + d, j); }
  const DROPF = new Set([...DROP.keys()].map(k => Math.floor(k / 6))), isDrop = (fl, i, d) => fl === 18 && DROP.has(i * 6 + d);
  const stepTo = (fl, i, d) => { const j = NB[i * 6 + d]; if (j < 0) return null; const p = portal(fl, i, j); return p >= 0 ? [p, j] : mvOK(fl, i, d) ? [fl, j] : isDrop(fl, i, d) ? [17, j] : null; };
  function xobsBlocks(fl, a, b) { if (fl === 1 || !XOBS.size) return false; const k = a * N + b, c = xobsC.get(k); if (c !== undefined) return c; let v = xobsRay(a, b); if (v && dist(a, b) === 2 && [0, 1, 2, 3, 4, 5].some(d => { const m = NB[a * 6 + d]; return m >= 0 && dist(m, b) === 1 && !XOBS.has(m) && cutOK(fl, a, m) && cutOK(fl, m, b); })) v = false; /* v923 */ xobsC.set(k, v); return v; }
  const xobsC = new Map(); for (const m of ['clear', 'set', 'delete']) { const f = XOBS[m]; XOBS[m] = function (...z) { xobsC.clear(); return f.apply(this, z); }; } // v909：置き物が変わるまで覚えておく（速くするため。答えは同じ）
  function xobsRay(a, b) { const A = [cx(a), cy(a)], B = [cx(b), cy(b)], n = Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]) / 6);
    for (let t = 1; t < n; t++) { const h = hexAt(A[0] + (B[0] - A[0]) * t / n, A[1] + (B[1] - A[1]) * t / n); if (h !== a && h !== b && XOBS.has(h)) return true; } return false; }
  // 斬りが届くか（壁・戸・障子・格子をはさむと斬れない）
  const CUT = F.map((_, fl) => { const m = new Uint8Array(N * 6), G = F[fl].G;
    for (let i = 0; i < N; i++) for (let d = 0; d < 6; d++) { const j = NB[i * 6 + d]; if (j < 0) continue;
      const A = [cx(i), cy(i)], B = [cx(j), cy(j)]; let ok = true;
      for (const g of G) if (segX(A, B, [g[1], g[2]], [g[3], g[4]])) { ok = false; break; }
      m[i * 6 + d] = ok ? 1 : 0; }
    return m; });
  // 上段に構えられないマス：天井が低い所と、襖・障子・戸の敷居の上（鴨居がある）。小太刀の人は平気
  const LOW = F.map((_, fl) => { const m = new Uint8Array(N), G = F[fl].G;
    for (let i = 0; i < N; i++) { if (/天井が低い/.test(HXI[fl][i].name || '')) m[i] = 1;
      if (['street', 'garden', 'roof', 'engawa', 'exit'].includes(HXI[fl][i].area)) continue;
      for (let d = 0; d < 6 && !m[i]; d++) { const j = NB[i * 6 + d]; if (j < 0) continue; const A = [cx(i), cy(i)], B = [cx(j), cy(j)];
        for (const g of G) if ((g[0] === 'shoji' || g[0] === 'door') && segX(A, B, [g[1], g[2]], [g[3], g[4]])) { m[i] = 1; break; } } }
    return m; });
  const lowC = (fl, i, u) => !(u && u.kodachi) && !!LOW[fl][i];
  // 襖・障子：はじめは閉まっている（通れるが、見えず、斬れない）。人が通り抜けたマスの境は開く（見通せて、斬れる）
  // v656（ダルマさん 2026-12-23）：扉（板戸）も襖・障子と同じ。閉まっていて、開けると遅れ1、通ったあとは開いたまま
  const isTo = g => g[0] === 'shoji' || g[0] === 'door';
  const SHO = F.map((_, fl) => { const m = new Uint8Array(N * 6), G = F[fl].G;
    for (let i = 0; i < N; i++) for (let d = 0; d < 6; d++) { const j = NB[i * 6 + d]; if (j < 0) continue;
      const A = [cx(i), cy(i)], B = [cx(j), cy(j)];
      for (const g of G) if (isTo(g) && segX(A, B, [g[1], g[2]], [g[3], g[4]])) { m[i * 6 + d] = 1; break; } }
    return m; });
  // 開けた物の名（戸か襖か）
  const toName = (fl, i, j) => { const A = [cx(i), cy(i)], B = [cx(j), cy(j)]; for (const g of F[fl].G) if (g[0] === 'shoji' && segX(A, B, [g[1], g[2]], [g[3], g[4]])) return '襖'; return '戸'; };
  const okey = (fl, a, b) => fl + ':' + Math.min(a, b) + ':' + Math.max(a, b);
  let OPEN = new Set(), OPENS = '';
  let DARKF = -1; /* v573：灯が消えた階（花屋町）。その階では2マス先までしか見えない */
  const TD_P = +((typeof process !== 'undefined' && process.env && process.env.TD_P) || 3);
  let EXK = ''; // v674：いま遊んでいる場面（寺田屋の夜は、脱出が裏の車町通だけ）
  // v684（ダルマさん 2026-12-25：イ）：戸の開け閉めは、見た（1）か聞いた（2）側だけが知っている。st.kd[側]＝その側が「開いている」と思っている戸。
  // VIEW に側を入れると、計画中の計算（手数・行けるマス・視線）はその側の知っている戸だけで数える。解決と AI は本当の戸で数える（VIEW＝null）
  let VIEW = null; const openOf = st => VIEW && st && st.kd && st.kd[VIEW] ? Object.keys(st.kd[VIEW]) : (st && st.open) || [];
  const withTruth = f => (...a) => { const v = VIEW; VIEW = null; try { return f(...a); } finally { VIEW = v; } };
  const PKC = {}, panelOf = k => PKC[k] || (PKC[k] = (() => { const [f, a, b] = k.split(':').map(Number); return panelKeys(f, a, b); })());
  // それぞれの側から見えている戸は、本当のとおりに直す（どちらかのマスが見えれば、その戸は見えている）
  function kdSync(st) { if (!st.kd) return; const now = new Set(st.open || []); for (const side of ['tosa', 'mima']) { const K = st.kd[side], M = st.units.filter(u => u.side === side && alive(u)), done = new Set();
      for (const k of new Set([...now, ...Object.keys(K)])) { if (done.has(k)) continue; const [f, a, b] = k.split(':').map(Number); if (!M.some(u => u.fl === f && (canSee(u, f, a) || canSee(u, f, b)))) continue; for (const q of panelOf(k)) { done.add(q); if (now.has(q)) K[q] = 1; else delete K[q]; } } } }
  // u が戸を開け閉めした：同じ側はみな知る。相手は、音の届く範囲（rng0）にいれば知る。返すのは相手の知り方（0 知らない・2 聞いた）
  function kdHear(st, u, before, nz) { const was = new Set(before), now = new Set(st.open || []), op = [...now].filter(k => !was.has(k)), cl = [...was].filter(k => !now.has(k)); if (!op.length && !cl.length) return null;
    const foe = u.side === 'tosa' ? 'mima' : 'tosa', h = st.units.some(w => w.side === foe && alive(w) && hearLv(st, w, u.fl, u.i, nz) === 2); // 場所まで分かったときだけ
    if (!st.kd) return null;
    for (const k of op) { st.kd[u.side][k] = 1; if (h && !st.kd[foe][k]) st.kd[foe][k] = 2; } for (const k of cl) { delete st.kd[u.side][k]; if (h) delete st.kd[foe][k]; } return { foe, h: h ? 2 : 0, shut: !op.length }; }
  function useOpen(st) { wc(st); if (st) TEMAX = st.temax || 4; LOCKG = st && st.sn ? st.sn.lock : null; SNEYE = st && st.sn && st.sn.al < 2 ? SN_EYE : 0; DARKF = st && st.kind === 'hanaya' && st.turn >= (st.lamp || 99) ? 18 : -1; if (st) EXK = st.kind; const k = st ? openOf(st).join(',') : ''; if (k === OPENS) return dcOpen(st); OPENS = k; OPEN = new Set(k ? k.split(',') : []); { let c = losKeep.get(k); if (c) losKeep.delete(k); else c = [F.map(() => new Map()), new Map()]; losKeep.set(k, c); if (losKeep.size > 24) losKeep.delete(losKeep.keys().next().value); [losCache, airCache] = c; } dcOpen(st); }
  const isOpen = (fl, i, j) => OPEN.has(okey(fl, i, j));
  const cutOK = (fl, i, j) => { const d = dirTo(i, j); return d >= 0 && (!!CUT[fl][i * 6 + d] || (!!SHO[fl][i * 6 + d] && isOpen(fl, i, j))); };
  // 通った戸（1枚）にかかる辺の鍵ぜんぶ
  function panelKeys(fl, i, j) { const out = [okey(fl, i, j)]; const pan = (a, b) => { const A = [cx(a), cy(a)], B = [cx(b), cy(b)]; for (const [gi, g] of F[fl].G.entries()) { if (!isTo(g)) continue; /* その辺が通る障子の、何枚目の戸か */
          const dx = B[0] - A[0], dy = B[1] - A[1], ex = g[3] - g[1], ey = g[4] - g[2], den = dx * ey - dy * ex; if (!den) continue;
          const t = ((g[1] - A[0]) * ey - (g[2] - A[1]) * ex) / den, w = ((g[1] - A[0]) * dy - (g[2] - A[1]) * dx) / den; if (t <= 0 || t >= 1 || w <= 0 || w >= 1) continue;
          const n = Math.max(1, Math.round(Math.hypot(ex, ey) / 36)); return gi + ':' + Math.min(n - 1, Math.floor(w * n)); } return null; };
      const me = pan(i, j); /* v444：通った戸（1枚）にかかる辺は、ぜんぶ開いたことにする */
      if (me) for (const a of [i, j]) for (let e = 0; e < 6; e++) { const b = NB[a * 6 + e]; if (b < 0) continue;
        for (const [p, q] of [[a, b], ...[0, 1, 2, 3, 4, 5].map(f => [NB[a * 6 + f], NB[b * 6 + f]])]) { if (p < 0 || q < 0 || p == null || q == null) continue; const dd = dirTo(p, q); if (dd < 0 || !SHO[fl][p * 6 + dd]) continue; const kk = okey(fl, p, q); if (!out.includes(kk) && pan(p, q) === me) out.push(kk); } } return out; }
  const oryoSafe = (st, v) => st.kind === 'teradaya' && !!v.fist; // v674：捕り方は、お龍を斬らない
  // v674：寺田屋の夜は、裏庭と裏の家の間の戸が閉ざされている。打ち破るのに TD_P 手（史実：龍馬たちは裏の家の戸を破って抜けた）。ほかの戸は1手
  const bkDoor = (st, fl, i, j) => st.kind === 'teradaya' && fl === 10 && [i, j].some(k => HXI[fl][k].name === '裏庭') && [i, j].some(k => /^裏の家/.test(HXI[fl][k].name));
  const doorPen = (st, fl, i, j) => bkDoor(st, fl, i, j) ? TD_P : 1, doorSay = (st, fl, i, j) => bkDoor(st, fl, i, j) ? `打ち破った（${TD_P}手かかる）` : '開けた';
  // v689（ダルマさん 2026-12-25：ア）：閉まった戸を通るときは、その手で開け、次の手で通る。手前から開けるだけの札（open）は、目の前（左前・右前）の戸を開ける
  const frontDoors = (fl, i, dir) => [(dir + 0) % 6, (dir + 1) % 6].filter(d => NB[i * 6 + d] >= 0 && SHO[fl][i * 6 + d] && MOVE[fl][i * 6 + d]);
  // v886（ダルマさん 2026-12-30 16:47「イ」）：開ける・閉じる・戸を通る一歩は、いまいるマスに接する戸を、向きに関係なく全部動かす。寺田屋の裏の戸（打ち破る）だけは、正面か通るときに1枚ずつ
  const sideDoors = (st, fl, i) => [0, 1, 2, 3, 4, 5].filter(d => NB[i * 6 + d] >= 0 && SHO[fl][i * 6 + d] && mvOK(fl, i, d) && !bkDoor(st, fl, i, NB[i * 6 + d]) && !(st.kk && !st.kk.al && (HXI[11][i].area !== HXI[11][NB[i * 6 + d]].area || kkShopAt(i) !== kkShopAt(NB[i * 6 + d]))) /* からくり錠：約束の間は、店の表を開けない */);
  const cardDoors = (st, fl, i, dir) => { const A = sideDoors(st, fl, i), F = frontDoors(fl, i, dir).filter(d => mvOK(fl, i, d)); return [...F, ...A.filter(d => !F.includes(d))]; };
  const shutDoors = (st, fl, i, thr) => { const A = sideDoors(st, fl, i), d = thr && thr[1] === i ? dirTo(i, thr[0]) : -1; return d >= 0 && SHO[fl][i * 6 + d] && !A.includes(d) ? [d, ...A] : A; }; // 打ち破った戸は、通った直後だけ閉じられる（前と同じ）
  function openShoji(st, fl, i, j, one) { const d0 = dirTo(i, j); if (d0 < 0 || !SHO[fl][i * 6 + d0]) return false; if (st.open && st.open.includes(okey(fl, i, j))) return false; openOne(st, fl, i, j); if (!one) for (const d of sideDoors(st, fl, i)) openOne(st, fl, i, NB[i * 6 + d]); return true; }
  function openOne(st, fl, i, j) { const d = dirTo(i, j); if (d < 0 || !SHO[fl][i * 6 + d]) return false; const k = okey(fl, i, j);
    if (!st.open) st.open = []; if (st.open.includes(k)) return false; st.open.push(k);
    for (const kk of panelKeys(fl, i, j)) if (!st.open.includes(kk)) st.open.push(kk);
    useOpen(st); return true; }
  // v660：戸・襖・障子を、1手で閉じる（v886 から、接する戸を全部・いつでも）。向こうに敵が立っていても閉じられる
  function closeShoji(st, fl, i, j) { const k = okey(fl, i, j); if (!st.open || !st.open.includes(k)) return false; const P = new Set(panelKeys(fl, i, j)); st.open = st.open.filter(x => !P.has(x)); useOpen(st); return true; }
  const losKeep = new Map(); let losCache = F.map(() => new Map()), airCache = new Map(); losKeep.set('', [losCache, airCache]); /* v909：戸の開き方ごとに、見通しの覚え書きを24通りまで取っておく（手ごわい AI は、戸の開き方のちがう先を何度も行き来する） */ // airCache＝上の階と下の庭の見通し。戸の開け閉めで変わるので、いっしょに捨てる（v717。前は残っていて、2台で結果がずれることがあった）
  // v923（ダルマさん 2027-01-01 11:07「各盤でlosが問題なく判定できるか確認」。点検は tools/los_check.js）：
  //   すぐそば＝壁ごしには見えない（戸のはしと壁の境目を線が通るときも）。2マス先＝間のマスを通って刀の届く道があれば必ず見える。
  //   遠く＝線が開いた戸のはしの柱の角をちょうど通って止まったときは、線を2か8.5（約20cm）ずらして見て、通れば見える
  function los(fl, a, b) {
    if (a === b) return true; if (a > b) { const t = a; a = b; b = t; } const k = a * N + b, c = losCache[fl].get(k); if (c !== undefined) return c; const D = dist(a, b); let ok = false;
    if (D === 1) { const d = dirTo(a, b), X = F[fl].G.filter(g => g[0] !== 'window' && segX([cx(a), cy(a)], [cx(b), cy(b)], [g[1], g[2]], [g[3], g[4]])); ok = !X.length || (!!SHO[fl][a * 6 + d] && OPEN.has(okey(fl, a, b))); } // v670：開いた戸の両側の二人は、必ず見える（通れて、斬れるので）
    else { LOSJ = false; ok = losRay(fl, a, b, 0, 0); const jb = LOSJ; if (!ok && D === 2) for (let d = 0; d < 6 && !ok; d++) { const m = NB[a * 6 + d]; if (m >= 0 && dist(m, b) === 1 && !HXI[fl][m].tall && cutOK(fl, a, m) && cutOK(fl, m, b)) ok = true; }
      if (!ok && jb) { const dx = cx(b) - cx(a), dy = cy(b) - cy(a), L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L; ok = [2, -2, 8.5, -8.5].some(z => losRay(fl, a, b, nx * z, ny * z)); } }
    losCache[fl].set(k, ok); return ok; }
  let LOSJ = false; // 止まったのが、開いた戸のはしの柱の角か
  function losJamb(fl, g, A, B) { const ex = g[3] - g[1], ey = g[4] - g[2], dx = B[0] - A[0], dy = B[1] - A[1], den = dx * ey - dy * ex; if (!den) return false; const t = ((g[1] - A[0]) * ey - (g[2] - A[1]) * ex) / den, px = A[0] + dx * t, py = A[1] + dy * t;
    return F[fl].G.some(D => { if (!isTo(D)) return false; const L = Math.hypot(D[3] - D[1], D[4] - D[2]); if (!L) return false; const s = Math.hypot(px - D[1], py - D[2]) <= 1.6 ? 1 : Math.hypot(px - D[3], py - D[4]) <= 1.6 ? -1 : 0; if (!s) return false; const ux = (D[3] - D[1]) / L * s, uy = (D[4] - D[2]) / L * s, qx = (s > 0 ? D[1] : D[3]) + ux * 9, qy = (s > 0 ? D[2] : D[4]) + uy * 9;
      for (const o of [6, 12]) { const i = hexAt(qx - uy * o, qy + ux * o), j = hexAt(qx + uy * o, qy - ux * o); if (i >= 0 && j >= 0 && i !== j && dist(i, j) === 1 && SHO[fl][i * 6 + dirTo(i, j)]) return OPEN.has(okey(fl, i, j)); } return false; }); }
  function losRay(fl, a, b, ox, oy) { const A = [cx(a) + ox, cy(a) + oy], B = [cx(b) + ox, cy(b) + oy];
    for (const g of F[fl].G) if (g[0] !== 'window' && segX(A, B, [g[1], g[2]], [g[3], g[4]])) { if (OPEN.size && (isTo(g) ? openCross(fl, g, A, B) : g[0] === 'wall' && openEdge(fl, g, A, B))) continue; if (!ox && !oy) LOSJ = OPEN.size > 0 && losJamb(fl, g, A, B); return false; }
    const n = Math.ceil(Math.hypot(B[0] - A[0], B[1] - A[1]) / 6); for (let t = 1; t < n; t++) { const h = hexAt(A[0] + (B[0] - A[0]) * t / n, A[1] + (B[1] - A[1]) * t / n); if (h !== a && h !== b && h >= 0 && HXI[fl][h].tall) return false; }
    return true; }
  // 見通しの線が襖の線と交わる所の両側のマスの境が開いているか
  function openCross(fl, g, A, B) { const x1 = g[1], y1 = g[2], x2 = g[3], y2 = g[4], dx = B[0] - A[0], dy = B[1] - A[1], ex = x2 - x1, ey = y2 - y1;
    const den = dx * ey - dy * ex; if (!den) return false; const t = ((x1 - A[0]) * ey - (y1 - A[1]) * ex) / den; const px = A[0] + dx * t, py = A[1] + dy * t;
    const L = Math.hypot(ex, ey);
    // v670：縦の戸の線は、マスの境から左右に9ずれている。6だけ離れた2点では同じマスになり、開いた戸を左右に見通せなかった。戸の境が見つかるまで12も試す
    for (const o of [6, 12]) { const nx = -ey / L * o, ny = ex / L * o, a = hexAt(px + nx, py + ny), b = hexAt(px - nx, py - ny); if (a < 0 || b < 0 || a === b || dist(a, b) !== 1 || !SHO[fl][a * 6 + dirTo(a, b)]) continue; return OPEN.has(okey(fl, a, b)); }
    return false; }
  // v743（ダルマさん 2026-12-26 16:50）：開いた戸のはしと壁の境目を、線がちょうど通るとき（戸と壁は1だけ重ねて引いてある）は、開いた戸の側と見る。前は壁と見て、正面2マス先で刀は届くのに「見えない」になり、萎縮しなかった
  function openEdge(fl, g, A, B) { const ex = g[3] - g[1], ey = g[4] - g[2], dx = B[0] - A[0], dy = B[1] - A[1], den = dx * ey - dy * ex; if (!den) return false;
    const t = ((g[1] - A[0]) * ey - (g[2] - A[1]) * ex) / den, px = A[0] + dx * t, py = A[1] + dy * t; if (Math.min(Math.hypot(px - g[1], py - g[2]), Math.hypot(px - g[3], py - g[4])) > 1.6) return false; // 壁のはしだけ
    for (const D of F[fl].G) { if (!isTo(D)) continue; const L = Math.hypot(D[3] - D[1], D[4] - D[2]); if (!L) continue; const ux = (D[3] - D[1]) / L, uy = (D[4] - D[2]) / L; if (Math.abs(ux * ey - uy * ex) > .01 * Math.hypot(ex, ey)) continue; // 同じ向きの戸
      const s = Math.hypot(px - D[1], py - D[2]) <= 1.6 ? 1 : Math.hypot(px - D[3], py - D[4]) <= 1.6 ? -1 : 0; if (!s) continue;
      const qx = px + ux * 6 * s, qy = py + uy * 6 * s; for (const o of [6, 12]) { const a = hexAt(qx - uy * o, qy + ux * o), b = hexAt(qx + uy * o, qy - ux * o); if (a < 0 || b < 0 || a === b || dist(a, b) !== 1 || !SHO[fl][a * 6 + dirTo(a, b)]) continue; if (OPEN.has(okey(fl, a, b))) return true; break; } }
    return false; }
  const stairDest = () => null; // 階段の札は v158 で廃止
  const isStairs = (fl, i) => STAIRS.some(S => S.hi === fl && S.cells.includes(i)); // 階段の上にいる（守り−2、振り返る・後ろへは時間＋1）
  const outdoor = (fl, i) => ['street', 'garden', 'roof', 'engawa', 'exit'].includes(HXI[fl][i].area);

  // ---- 乱数（同じ種なら同じ結果） ----
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const d6 = R => 1 + Math.floor(R() * 6);
  // v634 数札（ダルマさん 2026-12-23）：設定で「札」にすると、さいころのかわりに側ごとの山から札を出す。
  // 山は 一・六が1枚、二・五が2枚、三・四が3枚の12枚（v636。はじめは一〜五の9枚）。手札は3枚。斬り合いのたびに、攻めと守りが手から1枚ずつ出す（小さいほど良い・一は会心／紙一重）。
  // 出した札は捨て札へ。手札は3枚まで山から引く。山がなくなったら捨て札を切り直す。
  // 人が選ぶ札は hooks.pick（app）が返す。まだ選んでいなければ resolveTurn は止まり、{ pending } を返す（app は選ばせて、巡の始めからやり直す）。
  const FUDA_DECK = [1, 2, 2, 3, 3, 3, 4, 4, 4, 5, 5, 6]; /* v638：1巡の手数（はじめは5。setTemax で4にもできる） */ let TEMAX = 4; /* v636：一〜六（一・六1枚、二・五2枚、三・四3枚）。まん中はさいころと同じ 3.5 */ let FHOOK = null, PF = null;
  function fudaShuffle(st, s, cards) { const f = st.fuda[s], R = rng(((st.seed ^ (s === 'tosa' ? 40503 : 32586)) + f.n++ * 7919) >>> 0); for (let i = cards.length - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)); [cards[i], cards[j]] = [cards[j], cards[i]]; } f.d = cards; }
  function fudaDraw(st, s) { const f = st.fuda[s]; while (f.h.length < 3) { if (!f.d.length) { /* v646（ダルマさん 2026-12-23）：山が尽きたら補充しない。手札を使い切って12枚そろったら、切り直して3枚引く。出した札の記録も消す */ if (f.h.length || !f.u.length) break; const u = f.u; f.u = []; f.log = []; fudaShuffle(st, s, u); } f.h.push(f.d.shift()); } }
  function fudaSide(st, s) { st.fuda = st.fuda || {}; if (!st.fuda[s]) { st.fuda[s] = { d: [], h: [], u: [], n: 0, log: [] }; fudaShuffle(st, s, FUDA_DECK.slice()); fudaDraw(st, s); } return st.fuda[s]; }
  function fudaPlay(st, s, c) { const f = fudaSide(st, s); let k = f.h.indexOf(c); if (k < 0) k = 0; c = f.h[k]; f.h.splice(k, 1); f.u.push(c); f.log.push(c); fudaDraw(st, s); return c; }
  // ゲームの AI の札：相手の札は 三 前後と見て、段（はずれ・皮一枚・肉まで・骨まで）が良くなる札を選ぶ。小さい札は取っておきたいので、使うと少し減点
  function aiFuda(st, s, role, info, hand) { const base = info.am - info.dm, tier = x => x <= 0 ? -1 : x <= 2 ? 0 : x <= 5 ? 1 : 2; let best = hand[0], bs = -1e9;
    for (const c of [...new Set(hand)]) { let sc = 0; for (const o of [2, 3, 4, 4, 5]) { let t = tier(role === 'a' ? base + o - c : base + c - o); if (st.crit && c === 1) t = role === 'a' ? Math.min(2, t + 1) : Math.max(-1, t - 1); sc += (role === 'a' ? t : -t) / 4; } sc -= (3.5 - c) * (role === 'a' ? 0.3 : 0.12); if (sc > bs) { bs = sc; best = c; } } return best; }
  function fudaPick(st, s, role, info) { const f = fudaSide(st, s), hand = f.h.slice(); let c = FHOOK ? FHOOK(s, role, info, hand) : aiFuda(st, s, role, info, hand); if (c == null) { const o = st.fuda[s === 'tosa' ? 'mima' : 'tosa']; throw { fudaPend: Object.assign({ side: s, role, hand, left: f.d.length, log: f.log.slice(), olog: o ? o.log.slice() : [] }, info) }; } return fudaPlay(st, s, c); }
  // 中のさいころの値（大きいほど良い）にして返す：札 c → 7−c
  function fudaPair(st, u, v, info, sh) { /* sh＝なぎ払い：攻めの札は1枚を2人に使う */ const ca = sh && sh.c != null ? sh.c : fudaPick(st, u.side, 'a', info); if (sh) sh.c = ca; const cd = fudaPick(st, v.side, 'd', info); return [7 - ca, 7 - cd]; }
  // ---- 手傷札（v612・ダルマさん 2026-12-22：紙で作る形をアプリでも同じに）。かすり・軽傷・重傷の3つの山（各18枚）。段が決まったら、その段の山から1枚だけめくる。山は混ぜない ----
  // 狙＝狙いどおり（面→頭・袈裟→肩・小手→利き腕・胴/突き/短筒→胴・逆袈裟→脚）、背＝後ろから斬ったとき（それ以外は胴）、鴨居＝家の中で上段から斬ったとき（それ以外は胴）
  const DECKS = [{ 狙: 5, 刀: 2, 胴: 1, 脚: 2, 肩: 2, 腕: 1, 頭: 1, 背: 1, 鴨居: 1, 草履: 1, くしゃみ: 1 }, { 狙: 9, 刀: 1, 胴: 2, 脚: 1, 肩: 1, 腕: 1, 頭: 1, 背: 1, 鴨居: 1 }, { 狙: 10, 刀: 1, 胴: 1, 脚: 1, 肩: 1, 腕: 1, 頭: 1, 背: 1, 鴨居: 1 }].map(c => Object.entries(c).flatMap(([k, n]) => Array(n).fill(k)));
  // めくった札は対局が終わるまで戻さない（st.rcUsed）。山が尽きたら切り直す。x は 0〜1 の乱数
  function drawCard(st, x, t) { const U = st.rcUsed || (st.rcUsed = [[], [], []]), D = DECKS[t]; if (U[t].length >= D.length) U[t] = []; const left = D.map((_, i) => i).filter(i => !U[t].includes(i)), i = left[Math.min(left.length - 1, Math.floor(x * left.length))]; U[t].push(i); return { t, n: i + 1, k: D[i] }; }
  const spOf = a => a.c === 'cut' && LIGHT.includes(a.t) ? 2 : CARDS[a.c].sp; // v341：小手は速2（ほかの斬りは速3）

  // ---- カード ----
  const CARDS = {
    fwd: { n: '前へ', t: 1, sp: 3, k: 'move', d: '正面の角の左前か右前のマスへ1つ（すり足・気を保つ）' },
    run: { n: '走る', t: 1, sp: 4, k: 'move', d: '「前へ」のすぐあとだけ。正面の角の方へまっすぐ2マス（左前・右前と1つずつ。味方がいれば避ける順で）。気は0' },
    back: { n: '後ろへ', t: 1, sp: 4, k: 'move', d: '向きを変えずに、左後ろか右後ろへ1マス下がる。後ろへ・横に移動を続けて置くと、2枚目からは2手かかる' },
    tr: { n: '右を向く', t: 1, sp: 3, k: 'turn', d: '右へ60°' },
    tl: { n: '左を向く', t: 1, sp: 3, k: 'turn', d: '左へ60°' },
    about: { n: '振り返る', t: 2, sp: 4, k: 'turn', d: '180°。気は0' },
    stance: { n: '構える', t: 1, sp: 4, k: 'stance', d: '構えを選ぶ。上段と下段は直接変えられず、中段を通る' },
    misue: { n: '見据える', t: 1, sp: 4, k: 'stance', d: '見えている相手を1人選んで見据える。気＋1（上限3）。気はその相手を打つときだけ攻めに足す。相手が見えなくなる・ほかの相手を打つ・走る・振り返ると気は0' }, // v332：気をためるのは「見据える」だけ
    cut: { n: '斬る', t: 2, sp: 3, k: 'atk', d: '前の相手を斬る。出せる技は構えで決まる。重い技（面・袈裟・胴・逆袈裟）は時2。軽い技（上段の片手面・八相の小手）は時1・速2・攻め−1で、外す・しのがれると遅れ1。軽い技（突きも）を続けて置くと、2枚目からは2手かかる' },
    thrust: { n: '突き', t: 1, sp: 3, k: 'atk', d: '速いが攻め−1。空を突く・しのがれると遅れ1（中段・下段）。突き・片手面・小手を続けて置くと、2枚目からは2手かかる' },
    block: { n: '鎬で受ける', t: 1, sp: 1, k: 'def', d: '上の受け。刀の鎬で、正面から来た面・片手面・袈裟・胴・小手を止める' }, // v348：受けは上下2枚。相手の構えを読んで選ぶ
    parry: { n: '払う', t: 1, sp: 1, k: 'def', d: '下の受け。正面から来た逆袈裟・突きを止める' },
    take: { n: '刀を取る', t: 2, sp: 4, k: 'etc', d: 'すぐそばにある刀を取る（中段になる）' },
    open: { n: '開ける', t: 1, sp: 4, k: 'etc', d: 'いまいるマスに接する戸を、全部開ける（中へは入らない）' }, // v689（ダルマさん 2026-12-25 14:33）
    close: { n: '閉じる', t: 1, sp: 4, k: 'etc', d: 'いまいるマスに接する開いた戸を、全部閉める' }, // v660
    wait: { n: '待つ', t: 1, sp: 5, k: 'etc', d: '何もしない。1手あける' }, // v518：「待つ」と「息を整える」を分けた（ダルマさん）
    kane: { n: '金を奪う', t: 2, sp: 4, k: 'etc', d: '1マス先かすぐそばの金箱を取る。持つと走れない（押し借りの芹沢側だけ）' }, // v777
    hikizu: { n: '引きずる', t: 2, sp: 4, k: 'etc', d: '1マス先の倒れた見張りをつかみ、左後ろか右後ろへ1マス下がる（盤の光るマスを押して選ぶ）。倒れた人は、自分がいたマスへ動く。戸面は1手。階段では使えない' }, // v883（ダルマさん 2026-12-30 15:16「ア」・15:36「実施」）：密書を探せの用心棒だけ
    koishi: { n: '小石', t: 1, sp: 4, k: 'etc', uses: 2, d: '前方120度の2〜8マス先で、見える所へ小石を投げる（盤の光るマスを押して選ぶ）。落ちた音で、敵を引きよせる' }, // v822（ダルマさん 2026-12-28 22:36「1」）
    yobu: { n: '呼びこむ', t: 1, sp: 4, k: 'etc', uses: 2, d: '声を上げて、浪士を自分の方へ引きよせる。声は12マス先まで届き、壁ごしでも居場所が伝わる。アプリAIの浪士は近い2人までが向かう。正体はばれない（頭巾をかぶった2人だけ・1人1ゲームに2回）' }, // v913
    akari: { n: '提灯', t: 1, sp: 4, k: 'etc', d: '提灯の灯を消す。消えているときは、つける。つけると6マス先まで見えるが、灯りの中の人は遠くの敵からも見える。消すと、暗い所は2マス先までしか見えない（提灯を持つ人だけ・何度でも）' }, // v906
    hiku: { n: '縄を引く', t: 1, sp: 4, k: 'etc', d: '4マス以内にある薪（押し借りでは醤油樽）の山の縄を引いて、3マスへ崩す。そこにいる人は胆−2・遅れ1（用心棒だけ・1ゲームに1回）' }, // v835
    saga: { n: '探す', t: 2, sp: 4, k: 'etc', d: '文箱（すぐそばか足もと）を開けて、密書を探す。落ちている密書もこれで拾う（密書を探せの用心棒）。三人の用心棒では、浪人がこれで米びつを開ける。落ちた金は、どちらの側もこれで拾う' }, // v817
    muke: { n: 'こっちを向け', t: 1, sp: 2, k: 'etc', d: '1マス先の正面の客1人を、自分の方へ向かせる。その客は、この巡はもう向きを変えられない。隠し刀を構えた間者は、振り向きざまに斬りかかる（この手は受けられない）。何度でも使える（賭場改めの新選組だけ）' }, // v869（ダルマさん 2026-12-30 10:57「実施」）
    ugokuna: { n: '動くな', t: 1, sp: 2, k: 'etc', uses: 1, d: '4マス以内の客は、壁ごしでも、この巡はその場から動けない。放免された客も止まる。間者の隠し刀は止まらない（賭場改めの永倉と斎藤だけ・1ゲームに1回）' }, // v853・v858（ダルマさん 2026-12-30「イ 簡単にする」）
    kuma: { n: '熊の胆', t: 3, sp: 5, k: 'etc', uses: 1, d: '気付け薬を飲む。3手かかり、そのあいだ何もできない。3手目の終わりに、胆が5まで戻る（もとの胆が5より低い人は、もとの胆まで）。飲み終わる前に斬られると、こぼして薬はなくなる。遅れで飲み終わらなかったときは、次の巡のはじめに続きを飲む。傷は治らない。1ゲームに1回' }, // v723（ダルマさん 2026-12-26 10:38）：「息を整える」をやめて、かわりに入れた
    nuku: { n: '抜く', t: 1, sp: 1, k: 'etc', d: '鞘から刀を抜いて中段に構える。約束の間に抜くと、約束が破れて斬り合いになる。先に抜いた側は、その巡の最初の攻めが攻め＋2（からくり錠）' }, // v870
    kae: { n: '取り替える', t: 1, sp: 4, k: 'etc', d: '鍵と頭巾の男を取り替える。鍵の渡し役と頭巾の男が1マス先で向かい合い、同じ巡に両方がこの札を出すと成り立つ。鍵はいちばん近い浪士の手に渡り、頭巾の男は渡し役について来る（からくり錠）' },
    tashi: { n: '確かめる', t: 2, sp: 4, k: 'etc', d: '用心棒は、1マス先の正面の頭巾の男が大和屋かどうかを見る。浪士は、受け取った鍵が本物かどうかを見る。にせ物なら、その場で約束が破れる（からくり錠）' },
    tsure: { n: '連れて行く', t: 1, sp: 4, k: 'etc', d: '1マス先かすぐそばの大和屋を連れて行く。大和屋は後ろをついて来る。連れている間は走れない。敵が連れている間は奪えない（からくり錠）' },
    kagi: { n: '鍵を拾う', t: 1, sp: 4, k: 'etc', d: '足もとかすぐそばに落ちている鍵を拾う（からくり錠）' },
    fumi: { n: '踏み込む', t: 1, sp: 3, k: 'move', d: '左前か右前（札で選ぶ）へ1歩出る。すぐあとに攻めの札を置くと、その攻めは時1になり、攻め＋1（踏み込む＋攻め＝時2）。最後の手には置けない。ただし中段で構える相手は守り＋1' }, // v350：移動の札になった
    stepr: { n: '右横に移動', t: 1, sp: 4, k: 'move', d: '向きは変えずに、右の真横へ1マス動く。後ろへ・横に移動を続けて置くと、2枚目からは2手かかる' },
    stepl: { n: '左横に移動', t: 1, sp: 4, k: 'move', d: '向きは変えずに、左の真横へ1マス動く。後ろへ・横に移動を続けて置くと、2枚目からは2手かかる' },
    // 特技（その人だけの札）。uses：1ゲームの回数（なければ1巡に1回）
    tanzutsu: { n: '短筒', t: 1, sp: 1, k: 'atk', x: 1, uses: 2, d: '5マス以内の、見えている正面の相手を撃つ。攻撃力の代わりに5で、相手の守りと比べる（判定は斬り合いと同じ。4マス以上は−1、その手に動いている相手は−1）。受けでは止まらない。外すと遅れ1。1ゲームに2回' },
    nukiuchi: { n: '抜き打ち', t: 1, sp: 1, k: 'atk', x: 1, d: '鞘から抜きざまに斬る。中段か下段からだけ（中段は小手、下段は逆袈裟）。巡のはじめの攻め（その巡でまだ攻めていないとき）にだけ使える。攻め＋2。何度でも。1マス先でも近すぎにならない' }, // v507：1ゲーム1回 → 毎巡のはじめの攻めだけ（ダルマさん）
    sandan: { n: '三段突き', t: 1, sp: 3, k: 'atk', x: 1, d: '受けを破る。中段から、続けて三度突く。鎬で受ける・払うでは止まらない。しのがれても次を突く（2本目は攻め−1、3本目は−2）。当たればそこで終わり。1巡に1回' }, // v767（ダルマさん 2026-12-27「特徴がわかりやすいほうが使いやすい」）：1手・受けを破る
    katate: { n: '片手打ち', t: 1, sp: 4, k: 'atk', x: 1, d: '刀のまま遠間へ。上段か八相から、片手で伸ばして2マス先の3マスに届く（ふつうの刀は真正面の1マスだけ。槍は3マス先まで）。1手で出せるが、同じ手の中ではいちばんあと（速4）。攻め−1。1巡に1回' }, // v770：槍＝3マス先まで、片手打ち＝刀で2マス先の横まで、と言い分ける
    kodachi: { n: '小太刀', t: 1, sp: 1, k: 'atk', x: 1, d: 'ふところに入る。中段か下段から、1マス先の相手へ1手で入って斬る（中段は小手、下段は逆袈裟）。1マス先なら攻め＋1。1巡に1回' }, // v770（ダルマさん 2026-12-27「実施」）：時2→時1
    mikawa: { n: '身をかわす', t: 1, sp: 1, k: 'def', x: 1, uses: 1, d: 'この手から巡の終わりまでに来た攻めを、1つだけ外して1マス下がる。どこから、どの技で来ても外せる。1ゲームに1回' }, // v921（ダルマさん 2027-01-01 10:22「おk」）：勝海舟
    mikiri: { n: '見切り', t: 1, sp: 1, k: 'def', x: 1, d: '下段で待ち、正面から来たどの技も紙一重でかわす。かわされた相手は遅れ3。1巡に1回' },
    nito: { n: '二刀受け', t: 2, sp: 1, k: 'def', x: 1, d: '二刀で受けて、小刀で斬り返す。2手のあいだ、正面から来た面・袈裟・胴を受け止め、止めたらその手に相手の胴を斬り返す（攻め−1）。1巡に1回' }, // v516：服部武雄
    kotengu: { n: '小天狗', t: 1, sp: 2, k: 'atk', x: 1, d: 'どの構えからでも一手で斬る。技は構えで決まる（上段は面・八相は袈裟・中段は小手・下段は逆袈裟）。抜き打ちより遅く、突きより速い。1巡に1回。1マス先でも近すぎにならない' }, // v518：伊庭八郎（伊庭の小天狗）
    shodachi: { n: '初太刀', t: 2, sp: 3, k: 'atk', x: 1, uses: 1, d: '構えの技で斬る。攻め＋2。1ゲームに1回。止められたりかわされたりすると、二の太刀がない（次の巡の終わりまで守り−1）' }, // v519：中村半次郎・藤堂平助（性質から札に）
    rikioshi: { n: '力押し', t: 2, sp: 3, k: 'atk', x: 1, d: '上段から面。鎬で受けられても、受けた側も遅れ2（払う・かわすで止められたときはふつう）。1巡に1回。1マス先でも近すぎにならない' }, // v519：榊原鍵吉・島田魁（怪力を札に）
    bou: { n: '棒で打つ', t: 2, sp: 3, k: 'atk', x: 1, d: '樫の棒で、1マス先か、真正面の2マス先の相手を打つ（刀と同じ間合い）。攻め＋2。当たると胆−3・相手は遅れ1・気0（手傷札はめくらない）。「鎬で受ける」「払う」で止めても、手がしびれて遅れ1。1巡に1回' }, // v798：大坂の力士
    harite: { n: '張り手', t: 1, sp: 2, k: 'atk', x: 1, d: '素手で、1マス先の相手の顔を張る。攻め＋2。「鎬で受ける」「払う」では止まらない。当たると胆−2・相手は遅れ1・気0（手傷札はめくらない）。1巡に1回' }, // v718（ダルマさん 2026-12-26 09:11）：山田藤吉（もと力士）
    taiatari: { n: '体当たり', t: 2, sp: 4, k: 'atk', x: 1, d: '素手で、1マス先の相手へぶつかる。攻め＋2。当たると胆−1・相手は遅れ2で、1マス後ろへ押し、空いたマスへ入る。後ろが壁や人なら押せずに胆−2。下り階段なら転げ落ちて胆−2。「鎬で受ける」で止まる。1巡に1回' },
    tobasu: { n: '突き飛ばす', t: 1, sp: 2, k: 'atk', x: 1, uses: 3, d: '1マス先の敵を、その場で後ろ向きにする。相手は遅れ1。正面から「鎬で受ける」で受けられると、相手は何も起きず、自分が遅れ2（「払う」では防がれない）。勝負札はめくらない。刀を抜いていなくても使える。1ゲームに3回' }, // v874（ダルマさん 2026-12-30 13:03「イ」・13:37「ア3」）：戸面雁之助。「押し出す」と入れ替え
    nagi: { n: 'なぎ払い', t: 2, sp: 3, k: 'atk', x: 1, d: '前の2人をまとめて斬る。どの構えからでも、左前と右前の1マス先にいる敵を、両方とも胴で斬る（攻めはどちらも−1）。攻めの勝負札は1枚だけ出し、敵は1人ずつ守りの札を出す。「鎬で受ける」で止まるのは、受けた人の分だけ。1巡に1回' }, // v874：芹沢鴨
    shikomi: { n: '仕込み', t: 1, sp: 1, k: 'atk', x: 1, uses: 1, d: '三味線に隠した仕込み刀で斬る。構えていなくても、1マス先の相手へ1手で斬れる。攻め＋2（女が刀を持っているとは思っていない）。1ゲームに1回' }, // v789（ダルマさん 2026-12-28）：謎の女・お蝶
    kakushi: { n: '隠し刀', t: 1, sp: 1, k: 'atk', x: 1, uses: 1, d: '隠していた刀を抜きざまに斬る。1マス先の相手へ。攻め＋2。正面に相手がいなければ懐で構えて待ち、この巡に顔を見られる直前に抜く。抜かなければ、次の巡にまた使える。使うと正体がばれ、遅れ1（賭場改めの間者だけ・1ゲームに1回）' }, // v853・v858
    ikkatsu: { n: '鬼の一喝', t: 1, sp: 2, k: 'atk', x: 1, uses: 1, d: '大声でどなりつける。前方2マス以内の、見えている敵1人がひるんで遅れ1。勝負札はめくらない（受けでは止まらない）。1ゲームに1回' }, // v856（ダルマさん 2026-12-29 23:17「実施」）：来島又兵衛
    metsu: { n: '砂かけ目潰し', t: 1, sp: 1, k: 'atk', x: 1, uses: 3, d: '砂を投げる。1マス先の相手は目が見えず、遅れ2。同じ相手に2回目からは遅れ1。勝負札はめくらない（受けでは止まらない）。1ゲームに3回' }, // v777：用心棒の小男・母屋木冨三郎
    kabuto: { n: '兜割り', t: 2, sp: 3, k: 'atk', x: 1, d: '上段から面を割る。攻め＋2。1巡に1回' }
  };
  const TECH = { '面': ['上段'], '袈裟': ['八相'], '逆袈裟': ['下段'], '胴': ['中段'], '小手': ['八相'], '片手面': ['上段'], '突き': ['中段', '下段'] }; // v779：上段の軽い技は片手面（ダルマさん「上段から小手は変」→ア）。v778（ダルマさん 2026-12-28）：どの構えも重い技（時2）と軽い技（時1・攻め−1）。上段＝面・片手面、八相＝袈裟・小手、中段＝胴・突き、下段＝逆袈裟・突き。小手は鎬で受けるで止まる // v215：八相（鴨居の下の上段）は袈裟と小手
  const STOPS = { block: ['面', '袈裟', '胴', '小手', '片手面'], parry: ['逆袈裟', '突き'], dodge: ['面', '突き', '胴'], retreat: ['面', '小手', '突き'], mikiri: ['面', '袈裟', '逆袈裟', '胴', '小手', '片手面', '突き'], nito: ['面', '袈裟', '胴', '小手', '片手面'] };
  const LIGHT = ['小手', '片手面']; // v779：軽い技（時1・攻め−1・外すと遅れ1）
  const PENALTY = { block: 2, parry: 2, dodge: 2, retreat: 0, mikiri: 3, nito: 2 }; // v276：受けで止めたら、斬った側は遅れ2（見切りは3）
  const TECH_PART = { '短筒': '胴', '面': '頭', '袈裟': '肩', '逆袈裟': '脚', '胴': '胴', '小手': '利き腕', '片手面': '頭', '突き': '胴' };
  const beats = { '上段': '中段', '八相': '中段', '中段': '下段', '下段': '上段' }, beatsV = (a, b) => beats[a] === b || (a === '下段' && b === '八相'); // 下段は上段にも八相にも強い
  // 手傷札 [部位, 重み, [かすり], [軽傷], [重傷]]  各欄 = [結果, 遅れ, ひと言, 効果]
  const RESULTS = [
    ['頭', 3, ['かすり', 1, '髷が飛ぶ'], ['軽傷', 2, '額を割られ血が目に入る', { atk: -1 }], ['重傷', 3, '眉間を深く斬られる']],
    ['利き腕', 4, ['かすり', 1, '袖が裂ける'], ['軽傷', 2, '小手を斬られる', { atk: -1 }], ['重傷', 3, '刀を落とす', { drop: 1 }]],
    ['胴', 6, ['かすり', 0, '着物が裂ける'], ['軽傷', 2, '脇腹を斬られる'], ['重傷', 4, '袈裟懸けに深く斬られる']],
    ['脚', 4, ['かすり', 1, 'すねをかすめる'], ['軽傷', 2, '足を斬られる（走れない）', { norun: 1 }], ['重傷', 3, '膝をつく', { def: -2 }]],
    ['肩', 4, ['かすり', 1, '肩口をかすめる'], ['軽傷', 2, '肩から背へ斬られる'], ['重傷', 3, '肩を割られる', { atk: -2 }]],
    ['背', 2, ['かすり', 1, '羽織が裂ける'], ['軽傷', 2, '背中を斬られる'], ['重傷', 4, '背から深く斬られる']],
    ['刀', 3, ['はずれ', 1, '刀と刀がぶつかる'], ['かすり', 1, '刃が鍔元で止まる'], ['軽傷', 2, '押し切られて指を斬る', { atk: -1 }]],
    ['鴨居', 2, ['はずれ', 1, '切っ先が鴨居に食い込む', { self: 1 }], ['はずれ', 2, '刀が鴨居に食い込んで抜けない', { self: 2 }], ['かすり', 1, '鴨居をかすめて浅く当たる']],
    // v668（ダルマさん 2026-12-24「手傷札に少しユーモア、ドジを追加」）：ドジの札。皮一枚の山に1枚ずつ（傷なし）。短筒のときは胴に当たる
    ['草履', 0, ['はずれ', 1, '草履が脱げてつまずく', { self: 1 }]],
    ['くしゃみ', 0, ['はずれ', 1, '二人そろって動きが止まる', { self: 1, both: 1 }]]
  ];
  const DOJI = ['草履', 'くしゃみ'];
  // v668：皮一枚のひと言の下に出す、おかしな一言（倒れる一太刀では出さない）。巡・手・人・札の番号で決めるので、2台でも同じ
  const JOKES = { 頭: ['頭が急に涼しい', '明日から外を歩けない', '床屋の手間がはぶけた', '髷はあとで拾おう'], 利き腕: ['おろしたてだったのに', '風通しがよくなった', '縫うのは自分だ', '片袖だけ短い'], 胴: ['一張羅なのに', 'へそが見えた', 'あとでしかられる', '腹が減っていて助かった'], 脚: ['弁慶でも泣く所だ', '蚊に刺されたことにする', '痛くないと言い張る', 'その場で三度はねた'], 肩: ['肩こりが治った', '虫が止まったかと思った', '襟の形が新しくなった'], 背: ['借り物である', '背中が急に寒い', '本人だけ気づいていない'], 刀: ['手がしびれたが顔には出さない', '研ぎ代がまたかかる', '二人とも目が合ってしまった'], 鴨居: ['家の主人が泣いている', '鴨居は何も悪くない', '大工を呼んでくれ'], 草履: ['草履だけ先に行った', '足袋が片方よごれた', '見なかったことにしてほしい'], くしゃみ: ['だれかが噂をしている', 'へっくしょい', '続きはそのあとで'], 弾: ['耳がきいんと鳴る', '弾は高いのに'] };
  const jokeOf = (st, k, seg, u, v, n) => { const L = JOKES[k]; return L ? L[(st.turn * 7 + seg * 3 + u.id * 5 + v.id + n) % L.length] : ''; };

  // ---- 駕籠の行き先（桜田門の方）。巡の終わりに、浪士がとなりにいなければ1歩進む ----
  // 行列は桜田門の橋の前（SHIFT 行ぶん北）。GOAL は橋のたもと
  const SHIFT = 0, GOAL = rc(2, 4, 10), KAGO_STEPS = Math.round(3 * KF(2)); // v430：盤が k 倍なので駕籠の歩みも k 倍。v326：行き先は北の桜田門。駕籠は1巡に3歩まで進む
  // v452：桜田門外の変は、盤の「脱出」マス（桜田門の入り口）に駕籠が着いたら彦根藩の勝ち（脱出マスがなければ GOAL）
  const atGoal = (st, i) => i === st.goal || (st.kind === 'sakurada' && EXITS[2].size > 0 && EXITS[2].has(i));
  function moveKago(st, say, frames) { for (let s = 0; s < KAGO_STEPS; s++) if (moveKago1(st, say, frames, s) === false) break; }
  function moveKago1(st, say, frames, s) {
    const k = st.units.find(u => u.kago); if (st.goal == null || !k || k.out || atGoal(st, k.i)) return;
    // かついで進めるのは、刀を持った護衛が2マス以内にいるときだけ
    if (!st.units.some(w => w !== k && w.side === k.side && !w.out && w.armed && dist(w.i, k.i) <= Math.round(2 * KF(2)))) { if (!s) say('護衛が離れて、駕籠は進めない', 5, 'info'); return false; }
    if (st.units.some(w => w.side !== k.side && !w.out && dist(w.i, k.i) === 1)) { if (!s) say('浪士に取りつかれて、駕籠は動けない', 5, 'info'); return false; }
    const path = kagoPath(st, k); if (!path) { if (!s) say('道がふさがって、駕籠は動けない', 5, 'info'); return false; }
    k.dir = dirTo(k.i, path[1][1]); k.i = path[1][1]; st.ryomaHint = { fl: 2, i: k.i };
    const left = kagoPath(st, k); say(left ? `駕籠が桜田門の方へ進んだ（あと${left.length - 1}歩）` : '駕籠が桜田門に入った', 5, 'info');
    const f = frames[frames.length - 1]; if (f) { f.units[k.id].i = k.i; f.units[k.id].dir = k.dir; } }
  function kagoPath(st, k) { if (atGoal(st, k.i)) return null; const busy = new Set(st.units.filter(w => w !== k && !w.out).map(w => w.i)); const prev = new Map([[k.i, null]]), q = [k.i];
    while (q.length) { const i = q.shift(); if (atGoal(st, i)) { const path = []; for (let x = i; x !== null; x = prev.get(x)) path.unshift([2, x]); return path; }
      for (let d = 0; d < 6; d++) { const j = NB[i * 6 + d]; if (j < 0 || prev.has(j) || !mvOK(2, i, d) || (busy.has(j) && !atGoal(st, j))) continue; prev.set(j, i); q.push(j); } }
    return null; }

  // ---- 地形（桜田門）：有利な場所と不利な場所 ----
  // moat=濠端（傷を受けると落ちる） deep=深い雪（踏み込むと1手遅れる） ice=凍った地面（攻め・守り−1）
  // mud=ぬかるみ（守り−1） back=壁ぎわ（背後を取られない） high=雪の山（攻め・守り＋1）
  function sakuradaTerr(units) {
    const T = {}, H2 = HXI[2], used = new Set(units.map(u => u.i)), at = (r, c) => rc(2, r, c);
    const nbs = i => [0, 1, 2, 3, 4, 5].map(d => NB[i * 6 + d]).filter(j => j >= 0);
    const free = i => i >= 0 && H2[i].walk && !XOBS.has(i) && !used.has(i);
    const grow = (seed, n) => { n = kn(2, n); const out = [], q = [seed]; while (q.length && out.length < n) { const i = q.shift(); if (out.includes(i) || !free(i)) continue; out.push(i); q.push(...nbs(i)); } return out; };
    const mark = (list, t) => { for (const i of list) if (!T[i]) T[i] = t; };
    const all = [...Array(N).keys()].filter(free);
    mark(all.filter(i => nbs(i).some(j => H2[j].name === '桜田濠')), 'moat');
    mark([...grow(at(25, 4), 5), ...grow(at(30, 15), 5), ...grow(at(26, 16), 3)], 'deep'); // v325：新しい盤の雪の広場
    mark([...grow(at(25, 11), 3), ...grow(at(31, 6), 3)], 'ice');
    // v326：ぬかるみはなくした（雪の盤で色が浮くため）
    mark(all.filter(i => H2[i].name === '雪の広場' && nbs(i).filter(j => /藩邸|石垣|番所/.test(H2[j].name)).length >= 2), 'back');
    mark([...grow(at(24, 6), 2), ...grow(at(24, 14), 2), ...grow(at(30, 2), 3), ...grow(at(31, 17), 3)], 'high');
    return T;
  }
  const terrAt = (st, fl, i) => (st.terr && fl === (st.tfl ?? 2) ? st.terr[i] : null) || null;
  const isRoof = (st, fl, i) => st.kind === 'omiya' && fl === 1 && HXI[1][i] && HXI[1][i].name === '飯塚家の屋根'; // v261：屋根の瓦は足場が悪い（走れない・踏み込むと遅れ1）
  // v693：積んだ醤油樽を昇るときは、1マスごとに1手遅れる（降りるときは遅れない）
  const taruAt = (fl, i) => (fl === 1 && HXI[1][i].name === '積んだ醤油樽') || (fl === 18 && HXI[18][i].name === '積んだ薪') /* v717：天満屋の裏庭の薪も、樽と同じ */, taruNm = fl => fl >= 17 ? '薪' : '樽', taruUp = (f0, i0, f1, i1) => taruAt(f1, i1) && (f0 < f1 || (f1 === 1 && taruAt(f0, i0) && ((STAIR.flights[0] || {}).chain || []).indexOf(i1) < ((STAIR.flights[0] || {}).chain || []).indexOf(i0)));
  const roofDeep = (st, fl, i) => isRoof(st, fl, i) && roofGate().every(g => dist(g, i) >= 3); // 物干しから3マス以上奥＝逃げ切り
  const wetAt = (fl, i) => fl === 7 && HXI[7][i].name === '白川' || fl === 19 && HXI[19][i].name === '銭湯の湯船', noRun = (st, fl, i) => soft(st, fl, i) || wetAt(fl, i); // 祇園の白川（ダルマさん 2026-12-30 23:40・23:58「実施」）：浅いので歩いて渡れるが、走れない。水音は遠くまで聞こえる
  const soft = (st, fl, i) => ['deep', 'mud'].includes(terrAt(st, fl, i)) || isRoof(st, fl, i); // 深い雪・ぬかるみ：走れない。踏み込むと1手遅れる
  const TVAL = { high: 2, back: .5, deep: -1.5, mud: -2, ice: -2, moat: -2 }; // AI が立ちたい場所
  const tval = (st, fl, i) => TVAL[terrAt(st, fl, i)] || 0;
  // 指揮：隊長から6マス以上離れた駒は、次の巡の動き出しが1遅れる。隊長がいなくなったら、味方が2マス以内にいない駒が遅れる
  function command(st) { const out = []; if (!st.command) return out;
    for (const u of st.units) { u.nocmd = false; if (u.out || u.kago || u.lead) continue;
      const L = st.units.find(l => l.side === u.side && l.lead && !l.out);
      const ok = L ? dist(u.i, L.i) <= 5 : st.units.some(w => w !== u && w.side === u.side && !w.out && !w.kago && dist(w.i, u.i) <= 2);
      if (!ok) { u.nocmd = true; u.delay += 1; out.push(u); } }
    return out; }
  // v662（ダルマさん 2026-12-24「刺客は北側・南側、振り分けを自由」）：八木邸の AI の刺客は、北と南の人数を対局ごとに変える。n＝北の人数
  const YSPLIT = [2, 2, 2, 2, 1, 1, 3, 3, 4, 0];
  function yagiSplit(st, R, n) { if (n == null) n = YSPLIT[Math.floor(R() * YSPLIT.length)]; const M = st.units.filter(u => u.side === 'mima'), O = M.slice(); for (let k = O.length - 1; k > 0; k--) { const j = Math.floor(R() * (k + 1)); [O[k], O[j]] = [O[j], O[k]]; }
    const Nn = [[3, 5], [3, 9], [3, 6], [3, 8]], Ss = [[22, 9], [22, 10], [22, 2], [22, 8]].map(t => t); let a = 0, b = 0; for (const u of O) { const north = a < n, t = north ? Nn[a++] : Ss[b++]; u.i = y90(...t); u.dir = north ? 1 : 4; } }
  // v682（ダルマさん 2026-12-25 11:06）：近江屋のはじめの配置。駒ごとに置ける所がちがう（deploy.per[駒の番号]）。龍馬・中岡＝表の八畳（v700。前は奥の八畳）、藤吉＝一階の中廊下か店の間、見廻組＝店先の土間か、裏庭の裏木戸のそば（奥の階段まで今までと同じくらい遠い L・M の段だけ）
  const OZ = {}; function omiyaZones() { if (!OZ.per) { const z = (f, ns, ok) => [...Array(N).keys()].filter(i => HXI[f][i] && HXI[f][i].walk && inFl(f, i) && ns.includes(HXI[f][i].name) && (!ok || ok(i)));
      const up = z(1, ['表の八畳']), dn = z(0, ['中廊下', '店の間']), front = z(0, ['店先の土間']), rear = z(0, ['裏庭'], i => /^[LM]\d/.test(idOf(i))), m = front.concat(rear); /* v702（ダルマさん 2026-12-25 23:14）：4人とも、表と裏のどちらにも置ける（v693 では渡辺だけだった）。ゲームの AI は今までどおり裏へ1人か0人（OREAR） */ Object.assign(OZ, { per: { 0: up, 1: up, 2: dn, 3: m, 4: m, 5: m, 6: m }, front, rear }); }
    return JSON.parse(JSON.stringify({ tosa: [...new Set(OZ.per[0].concat(OZ.per[2]))], mima: OZ.per[3], per: OZ.per })); }
  // その駒を置けるマス（なければ null＝置く場所は決まっている）
  const zoneFor = (st, u) => !st.deploy ? null : st.kk ? kkZone(st, u) : u.kawa && st.deploy.kawa ? st.deploy.kawa : st.deploy.per ? st.deploy.per[u.id] || null : st.deploy[u.side] || null;
  // AI が近江屋の側のとき。見廻組は裏へ回る人数、土佐は座る所と藤吉の居場所を、対局ごとに少し変える
  const OREAR = (typeof process !== 'undefined' && process.env && process.env.OREAR) ? process.env.OREAR.split('').map(Number) : [2, 2, 2, 2, 2, 2, 2, 1, 1, 3]; // v703（ダルマさん 2026-12-25「龍馬でやったら簡単に勝てた」）：裏へは2人が多め。渡辺が樽の下、もう1人が裏木戸をふさぐ
  function omiyaDeploy(st, side, R, n) { const per = st.deploy.per, used = new Set(), key = u => u.fl * N + u.i, pick = (u, L) => { const c = L.filter(i => !used.has(u.fl * N + i)); if (c.length) u.i = c[Math.floor(R() * c.length)]; used.add(key(u)); };
    if (side === 'mima') { if (n == null) n = OREAR[Math.floor(R() * OREAR.length)]; const M = st.units.filter(u => u.side === 'mima'), rear = M.slice(M.length - n), f0 = STAIR.flights[0].foot[0], g0 = omiyaGate(); // 裏へ回るのは、うしろの番号から（渡辺がはじめ）
      const fr = OZ.front.slice().sort((a, b) => dist(a, M[0].i) - dist(b, M[0].i) || a - b), rr = OZ.rear.slice().sort((a, b) => dist(a, g0) - dist(b, g0) || a - b); for (const u of M) { const L = rear.includes(u) ? rr : fr; u.i = L.find(i => !used.has(i)); used.add(u.i); u.dir = rear.includes(u) ? angVert(u.i, f0) : 4; } return; }
    const [a, b, c] = st.units, nr = (Z, k) => Z.filter(i => dist(i, st.items[k].i) <= 1); used.add(key(a)); /* 龍馬は床の間の正面のまま（1マスずれるだけで、AI の龍馬は逃げ出しが間に合わず、勝ちが27%に落ちる） */ pick(b, nr(per[1], 1)); const ft = STAIR.flights.slice().sort((x, y) => cy(y.bot) - cy(x.bot))[0].foot; pick(c, per[2].filter(i => ft.includes(i))); c.dir = 1; } // 藤吉は表の階段の上り口（離れると足止めにならず、AI の土佐の勝ちが15%に落ちる）
  // v680（ダルマさん 2026-12-25：イ）：芹沢側は、家の中の4部屋のどこにでも寝かせられる（文机の H8 は除く）。刀は枕元へいっしょに動く
  const YPRI = { 奥の間: 3, 中の間: 1 };
  const YROOM = ['奥の間', '中の間', '西の部屋'], /* v738（ダルマさん 2026-12-26 16:01）：寝る部屋は、奥の2部屋（奥の間・西の部屋）と東の中の部屋（中の間）の3つ。四の部屋はやめた */ yagiZone = () => { const o = []; for (let i = 0; i < N; i++) if (HXI[3][i].walk && inFl(3, i) && YROOM.includes(HXI[3][i].name) && idOf(i) !== 'H8') o.push(i); return o; };
  // 枕元の刀の場所。駒の場所だけから決める（2台・クロード対戦で、どの端末でも同じになるように）
  function pillows(st) { if (st.kind !== 'yagi' || !st.deploy || !st.deploy.tosa || !st.items || st.items.length < 3) return; const U = st.units.slice(0, 3), used = new Set(U.map(u => u.i));
    U.forEach((u, k) => { const it = st.items[k]; if (!it || u.armed) return; const rm = HXI[3][u.i].name, c = (k === 1 ? [1, 2, 0, 3, 5, 4] : [2, 1, 3, 0, 4, 5]).map(d => NB[u.i * 6 + d]).find(j => j >= 0 && HXI[3][j].walk && HXI[3][j].name === rm && !used.has(j) && st.deploy.tosa.includes(j)); it.fl = 3; it.i = c == null ? u.i : c; used.add(it.i); }); }
  // AI が芹沢側のとき：部屋を対局ごとに変える（o 奥の間・n 中の間・w 西の部屋・s 四の部屋。芹沢・平山・平間の順）
  const YFORM = ['oon', 'oon', 'nnn', 'nnn', 'www', 'www', 'non', 'ooo', 'wwo', 'onn'];
  function yagiSleep(st, R, f) { f = f || YFORM[Math.floor(R() * YFORM.length)]; const Z = st.deploy.tosa, nm = { o: '奥の間', n: '中の間', w: '西の部屋', s: '四の部屋' }, used = new Set();
    st.units.slice(0, 3).forEach((u, k) => { const c = Z.filter(i => HXI[3][i].name === nm[f[k]] && !used.has(i) && ![0, 1, 2, 3, 4, 5].some(d => used.has(NB[i * 6 + d]))), L = c.length ? c : Z.filter(i => HXI[3][i].name === nm[f[k]] && !used.has(i)); u.i = L[Math.floor(R() * L.length)]; used.add(u.i); u.dir = Math.floor(R() * 6); });
    pillows(st); }
  // 刺客の AI の見当：見えていない芹沢側は、最後に見た・聞いた所にいるものとする。手がかりのない芹沢は、まだ見ていない寝所のうち、自分にいちばん近い所にいるものとして探す
  // v795：縛られた人（bound）は斬れないので、相手の側の AI には「盤にいない」ことにして考えさせる（囲んで空振りを続けていた）。マスはふさがったまま（tcell）
  function tiedView(st, u) { if (st.__tied || !['hikeshi', 'kadowakashi', 'shinobi', 'aratame', 'karakuri'].includes(st.kind)) return null; const T = st.units.filter(w => alive(w) && (w.nt || (w.yt && w.side !== u.side) || (w.kyaku && u.side === 'mima' && (arFree(w) || arNo(w))) || (w.bound && w.side !== u.side))); if (!T.length) return null;
    const b = Object.assign({}, st, { __tied: true, tcell: T.map(w => w.fl * N + w.i), last: Object.assign({}, st.last) }); b.units = st.units.map(w => T.includes(w) ? Object.assign({}, w, { fl: -1 }) : w); for (const w of T) delete b.last[u.side + w.id];
    const V = visibleTo(st, u.side), k = st.units.filter(w => w.side !== u.side && !w.bound && alive(w) && !T.includes(w)).map(w => { if (V.has(w.id)) return w; const l = st.last[u.side + w.id]; return l && !l.gone && !l.cold ? l : null; }).filter(Boolean).sort((a, c) => (a.fl === u.fl ? dist(a.i, u.i) : 99) - (c.fl === u.fl ? dist(c.i, u.i) : 99))[0]; if (k) b.ryomaHint = { fl: k.fl, i: k.i }; /* 行き先は、いちばん近い敵の所（人質の所へ戻らない） */ return b; }
  // ---- v817・v822：密書を探せ（ダルマさん 2026-12-28 22:28 に筋を変えた）。夜中の3時、閉店後の暗い角屋 f9・f16。戸面と母屋木が、見張りの浪人に気づかれないように密書を探して持ち出す。どちらかが倒れると、お蝶が助けに来る ----
  // st.sn = { al:0 静か・1 怪しむ・2 騒ぎ, box:[{fl,i,nm,op}], real, by, at, got, lock:{表}, know:2, wp:{}, seenT 騒ぎのあと最後に見られた巡, help お蝶が来た巡 }
  const SN_CRY = 3, SN_UP = '宇野', SN_CALM = 3, SN_GS = { 裏: 'E14', 表: 'AY4' };
  // v981（ダルマさん 2027-01-03 00:56〜01:32「ok」）：文箱は1つで、必ず密書が入っている。候補の部屋は毎回2か所（二階に1つ・一階に1つ）で、全部の部屋からくじ。[階, 隅のマス, 画面の名, 絵を壁の内側へ寄せる分 x,y, 盤の部屋の名（画面の名とちがうとき）]
  const SN_ROOM = [[9, 'F23', '松の間', 4, 3], [9, 'T19', '松の間の八畳', 9, -3, '松の間　八畳'], [9, 'T30', '松の間の十二畳', -8, -4, '松の間　十二畳'], [9, 'Y24', '松の間の十畳', -13, -4, '松の間　十畳'], [9, 'AA17', '茶室', -9, -4], [9, 'AB12', '水屋', 6, 4], [9, 'AG24', '客室', -9, 5], [9, 'AQ10', '台所', 0, 0], [9, 'BD24', '網代の間', -8, -4], [9, 'BD7', '仲居部屋', 9, -3], [9, 'BD11', '女部屋', 9, -3], [9, 'AX17', '女仕事部屋', -9, 4],
    [16, 'X12', '青貝の間', 4, 4], [16, 'AA23', '桧垣の間', -9, 4], [16, 'AG8', '梅の間', 6, 4], [16, 'AJ11', '囲の間', 9, -3], [16, 'AQ8', '八景の間', 5, 0], [16, 'AN11', '孔雀の間', 9, 4], [16, 'AN15', '三畳', 6, 4], [16, 'AT11', '馬の間', 11, -3], [16, 'AU12', '草花の間', 6, 4], [16, 'BD24', '緞子の間', -8, -4], [16, 'BD1', '扇の間', 6, -3], [16, 'BD7', '御簾の間の奥', 9, -3, '御簾の間　奥'], [16, 'BD17', '御簾の間の口', -9, -3, '御簾の間　口']];
  // 見張りの見回りの道（v981：6人とも、部屋の中ものぞく。宇野と赤松が二階）。どこから・どちら回りかは種から（S.wp・S.wd）
  const SN_WAY = { 島村: [[9, 'S14'], [9, 'L8'], [9, 'E16'], [9, 'Y14']], 堀: [[9, 'AI18'], [9, 'W18'], [9, 'S21'], [9, 'K26']], 森: [[9, 'AO13'], [9, 'AE9'], [9, 'AD14'], [9, 'AI22']], 黒岩: [[9, 'AT13'], [9, 'AZ21'], [9, 'BA9'], [9, 'BA12']], 宇野: [[16, 'AH17'], [16, 'AD20'], [16, 'AA14'], [16, 'AP9']], 赤松: [[16, 'AS18'], [16, 'AZ21'], [16, 'BB13'], [16, 'AW13']] };
  // v830（ダルマさん 2026-12-29 06:48〜07:36「ok」）：戸の灯り。はじめは裏も表も閂。密書を取ると、くじで決めた片方（S.door）が開き、会津小鉄の子分が灯りをともす。どちらの側も、戸の内側のマスがだれかの視野に入ると分かる（S.kd＝{tosa,mima}、値は見た戸の名）
  const SN_GI = {}; const snGateIn = nm => SN_GI[nm] || (SN_GI[nm] = [...Array(N).keys()].filter(i => HXI[9][i] && HXI[9][i].walk && inFl(9, i) && HXI[9][i].name === (nm === '裏' ? '主庭' : '門口') && [0, 1, 2, 3, 4, 5].some(d => { const j = NB[i * 6 + d]; return j >= 0 && HXI[9][j].walk && gateOf(9, i, j) === nm; })));
  const snExit = nm => { const I = new Set(snGateIn(nm)); return [...Array(N).keys()].filter(i => HXI[9][i] && HXI[9][i].walk && inFl(9, i) && !I.has(i) && [0, 1, 2, 3, 4, 5].some(d => { const j = NB[i * 6 + d]; return j >= 0 && I.has(j) && gateOf(9, i, j) === nm; })); };
  // 文箱の候補の部屋（S.cd＝SN_ROOM の番号2つ）。S.pk[0][候補]＝用心棒が部屋に入った、S.bk[0]＝文箱のある部屋が分かった（片方に入れば、もう片方も分かる）。S.cd・S.box は見張りの側に渡さない
  const snCand = S => [(S && S.cd || []).map(k => { const [fl, id, nm, , , rm] = SN_ROOM[k]; return { fl, i: L2I(id), nm, rm: rm || nm }; })];
  const snXY = b => { const e = SN_ROOM.find(x => x[0] === b.fl && L2I(x[1]) === b.i) || [0, 0, 0, 0, 0]; return [cx(b.i) + e[3], cy(b.i) + e[4]]; }; // 絵を描く所
  function snLook(st) { const S = st.sn, C = snCand(S)[0], own = st.units.filter(u => u.side === 'tosa' && alive(u) && !u.hid);
    C.forEach((c, j) => { if (!S.pk[0][j] && own.some(u => u.fl === c.fl && (HXI[u.fl][u.i] || {}).name === c.rm)) S.pk[0][j] = 1; }); if (S.pk[0].some(x => x)) S.bk[0] = 1; // v981：のぞくだけでは分からない。部屋に入ると分かる
    if (S.got) for (const sd of ['tosa', 'mima']) if (!S.kd[sd]) for (const nm of sd === 'mima' ? [S.door] : ['裏', '表']) /* 見張りは、灯りのともった戸を見たときだけ気づく */ if (st.units.some(u => u.side === sd && alive(u) && !u.hid && snGateIn(nm).some(i => canSee(u, 9, i)))) { S.kd[sd] = nm; break; } }
  // v880（ダルマさん 2026-12-30 15:00「実施」）：小石は、前方120度・2〜8マス先・見通せるマスへ。落とす所は札の a.at（盤を押して選ぶ）。前は「正面の4マス先」だけ
  const SN_STONE = 8, SN_THROW = 8;
  // v961：小石は本間精一郎暗殺の本間も使える（1ゲーム3回）。刺客の側には、足音と見分けのつかない音に聞こえる
  const STONE_R = st => st.kind === 'honma' ? 7 : SN_STONE, useN = (st, c) => c === 'koishi' && st && st.kind === 'honma' ? 3 : (CARDS[c] || {}).uses;
  function snStones(st, u, s) { const L = []; if (!(st.sn || st.kind === 'honma') || u.side !== 'tosa') return L; for (let j = 0; j < N; j++) { const d = dist(s.i, j); if (d < 2 || d > SN_THROW || !inFl(s.fl, j) || !HXI[s.fl][j].walk || Math.abs(relA(s.i, s.dir, j)) > 60.5 || !los(s.fl, s.i, j)) continue; L.push(j); } return L; }
  // 落ちる所：選んだマス。届かなくなっていれば、そのいちばん近く。選んでいなければ、正面のいちばん遠く。投げられなければ -1
  function snStone(st, u, s, at) { const L = snStones(st, u, s); if (!L.length) return -1; if (at != null && L.includes(at)) return at; const v = j => { const r = Math.abs(relA(s.i, s.dir, j)), d = dist(s.i, j); return at != null ? dist(at, j) * 100 + r : (r > 8 ? 1e4 : 0) + (SN_THROW - d) * 100 + r; }; let b = L[0]; for (const j of L) if (v(j) < v(b)) b = j; return b; }
  // 探せる物：1＝落ちている密書、箱＝まだ開けていない文箱
  // v882（ダルマさんのログ 2026-12-30 15:18）：じかに手の届く所（同じマスか、壁・閉まった戸をはさまない1マス）。前は壁ごしでも、見張りが「着いた」と数えて止まり、文箱も壁の外から開けられた
  const snTouch = (fl, i, k) => fl === k.fl && (i === k.i || (dist(i, k.i) === 1 && cutOK(fl, i, k.i)));
  function snBox(st, u, s) { const S = st.sn; if (!S || u.side !== 'tosa' || S.by != null) return null; if (S.at && snTouch(s.fl, s.i, S.at)) return 1; if (S.got) return null; const nr = b => snTouch(s.fl, s.i, b); return S.box.find(b => !b.op && nr(b)) || (snCand(S).some((G, k) => G.some((c, j) => !S.pk[k][j] && nr(c))) ? 2 : null); } // 2＝まだのぞいていない部屋（あるかどうか分からない）
  // 声を立てさせずに倒せるか：まだ騒ぎになっておらず、一家のだれにも見られていないか、相手が目つぶしで見えない
  const snQuiet = (st, u, v) => !!st.sn && st.sn.al < 2 && u.side === 'tosa' && v.side === 'mima' && (u.hidden || (!!v.snB && v.delay > 0));
  // 音：用心棒は忍び足。戸面は体が大きいので少し響く。走る・斬り合いはそのまま
  const snNz = (st, u, n, c) => !st.sn || u.side !== 'tosa' || c === 'run' ? n : u.name === '戸面雁之助' ? [Math.min(n[0], 2), Math.min(n[1], 5), n[2]] : [Math.min(n[0], 1), Math.min(n[1], 3), n[2]];
  const snDrop = (st, seg, say) => { const S = st.sn, c = S && S.by != null ? st.units[S.by] : null; if (c && c.out) { S.by = null; S.at = { fl: c.fl, i: c.i }; say(`${c.name}の持っていた密書が落ちた`, seg, 'drop'); } };
  function snPrep(st) { const S = st.sn; if (S.lot) { return; } S.lot = 1; const R = rng(Math.imul((st.seed >>> 0) + 817, 2654435761) >>> 0), pk = L => L[Math.floor(R() * L.length)];
    const no = f => SN_ROOM.map((r, k) => k).filter(k => SN_ROOM[k][0] === f); S.cd = [pk(no(16)), pk(no(9))]; const r = SN_ROOM[S.cd[R() < .5 ? 0 : 1]]; S.box = [{ fl: r[0], i: L2I(r[1]), nm: r[2] }]; S.real = 0; S.door = R() < .5 ? '裏' : '表'; S.wd = {};
    for (const u of st.units) { const W = SN_WAY[u.short]; if (!W || u.side !== 'mima') continue; S.wp[u.id] = Math.floor(R() * W.length); S.wd[u.id] = R() < .5 ? 1 : W.length - 1; } snLook(st); }
  // 見張りの AI が始める前に置く所：台所の中に、2マス以上ばらけて（v981）
  function snDeploy(st, side, R) { const Z = st.deploy[side], used = []; for (const u of st.units.filter(u => u.side === side && !u.stay)) { const c = [3, 2, 1].map(r => Z.filter(i => used.every(j => dist(i, j) >= r))).find(L => L.length) || Z; u.i = c[Math.floor(R() * c.length)]; used.push(u.i); u.dir = side === 'tosa' ? 3 : Math.floor(R() * 6); } }
  // 手の終わり：見つけた一家の者は、次の巡の SN_CRY 手目の終わりに声を上げる（倒す・姿を消す・突き飛ばす、で取り消し。遅れ・目つぶしは、その分おそくなるだけ）。騒ぎは、SN_CALM 巡のあいだだれも見られなければ静まる
  function snSeg(st, seg, say) { const S = st.sn, U = st.units; for (const w of U) if (w.side === 'mima' && w.out && w.i >= 0 && U.some(g => g.side === 'mima' && alive(g) && canSee(g, w.fl, w.i))) (S.fd = S.fd || {})[w.id] = [w.fl, w.i]; /* v883：見張りの側が見つけた、倒れた仲間の場所 */ snDrop(st, seg, say); for (const id of visibleTo(st, 'mima')) if (st.last['mima' + id]) st.last['mima' + id].t = st.turn;
    for (const g of U) { if (g.side !== 'mima') continue; if (!alive(g)) { g.saw = 0; continue; } if (!(g.delay > 0)) g.snB = 0; if (S.al === 2) { g.saw = 0; continue; } if (g.stay || g.snB) continue;
      const t = U.find(w => w.side === 'tosa' && alive(w) && sees(g, w)), b = t ? null : U.find(w => w.side === 'mima' && w.out && w.i >= 0 && canSee(g, w.fl, w.i));
      if (!t && !b) { g.saw = 0; continue; } g.saw = (g.saw || 0) + 1; if (g.saw === 1) { g.sawT = st.turn; g.sawW = b ? '' : t.short || t.name; say(b ? `${g.name}が倒れた仲間に気づいた` : `${g.name}が${t.name}に気づいた`, seg, 'see'); }
      if (st.turn > g.sawT && seg >= SN_CRY && !(g.delay > 0)) { S.al = 2; S.alT = S.seenT = st.turn; S.who = g.short; S.why = [g.sawT, g.sawW]; /* v879：いつ・だれに気づいたか（空＝倒れた仲間） */ say(`${g.name}が大声を上げた。灯がともり、角屋じゅうが騒ぎになる`, seg, 'heavy'); if (t) for (const w of U) if (w.side === 'tosa' && alive(w) && sees(g, w)) st.last['mima' + w.id] = { fl: w.fl, i: w.i, heard: true, t: st.turn }; break; } }
    if (S.al === 2) { if (visibleTo(st, 'mima').size) S.seenT = st.turn; else if (seg === TEMAX && st.turn - S.seenT >= SN_CALM) { S.al = 1; useOpen(st); say('見張りが用心棒を見失った。灯が消えて、騒ぎが静まった', seg, 'see'); } }
    // 倒れた人のかわりに、お蝶（仲居部屋から）、つぎに小鉄の子分（灯りの戸の内側。密書の前なら台所の土間）が来る。S.heir[来た人]＝だれのかわりか（協力の受け持ちが移る）
    if (seg === TEMAX) { S.fq = S.fq || []; for (const w of U) if (w.side === 'tosa' && w.out && !S.fq.includes(w.id)) S.fq.push(w.id);
      while (S.help < 2 && S.fq.length > S.help) { const w = U.find(x => x.side === 'tosa' && x.stay && !x.out); if (!w) break; S.heir = S.heir || {}; S.heir[w.id] = S.fq[S.help]; S.help++; w.stay = false; w.hid = 0; w.delay = 0;
        if (w.short === '子分' && S.got) { const G = snGateIn(S.door), c = [...Array(N).keys()].filter(i => HXI[9][i] && HXI[9][i].walk && HXI[9][i].name === HXI[9][G[0]].name && !U.some(x => x !== w && alive(x) && x.fl === 9 && x.i === i)).sort((a, b) => Math.min(...G.map(g => dist(g, a))) - Math.min(...G.map(g => dist(g, b))) || a - b)[0]; w.fl = 9; w.i = c; w.dir = angVert(c, L2I('X15')); }
        say(w.short === '子分' ? `${w.name}が飛び出してきた` : `${w.name}が仲居部屋から助けに来た`, seg); } }
    if (S.al === 0 && U.some(w => w.side === 'tosa' && alive(w) && st.last['mima' + w.id] && !st.last['mima' + w.id].gone)) S.al = 1;
    if (S.nz && (st.turn - S.nz.t > 2 || U.some(g => g.side === 'mima' && alive(g) && snTouch(g.fl, g.i, S.nz)))) S.nz = null; snLook(st); // 見に行って、何もいなければ忘れる
    if (S.al === 1 && !S.nz && !U.some(w => w.side === 'tosa' && alive(w) && st.last['mima' + w.id] && !st.last['mima' + w.id].gone && !(st.turn - (st.last['mima' + w.id].t || st.turn) > 3)) && !U.some(g => g.saw)) S.al = 0;
  }
  // v980（ダルマさん 2027-01-03 00:03「あ」・00:54「ok」。対局 20270102-235804：見つけた森が向きを変えて見失い、声が上がらなかった）：見つけた見張りは、声を上げるまで相手から目を離さない。受けずに正面に見て待ち、3マス以上離れていれば、見える所を通って2マスまで寄る。still＝倒れた仲間なので寄らない
  const SNW = new WeakSet(); // 見て待つ札（構えを変えて打つ、に直さない）
  function snWatch(st, u, g, still) { const p = [], see = s => canSee(Object.assign({}, u, { fl: s.fl, i: s.i, dir: s.dir }), u.fl, g); if (g != null) { if (!still) for (let z = 0; z < 2; z++) { const s = applyPlan(st, u, p); if (dist(s.i, g) <= 2) break; const c = ['l', 'r'].map(x => ({ c: 'fwd', s: x })).filter(a => canAdd(st, u, p, a)).map(a => ({ a, e: applyPlan(st, u, p.concat([a])) })).filter(o => o.e.ok !== false && o.e.i !== s.i && dist(o.e.i, g) < dist(s.i, g) && !occupied(st, o.e.fl, o.e.i, u) && see(o.e)).sort((x, y) => Math.abs(relA(x.e.i, x.e.dir, g)) - Math.abs(relA(y.e.i, y.e.dir, g)) || x.e.i - y.e.i)[0]; if (!c) break; p.push(c.a); } const q = faceTo(st, u, p.slice(), g); if (q.length <= 4 && see(applyPlan(st, u, q))) p.splice(0, p.length, ...q); } while (p.length < 4 && canAdd(st, u, p, { c: 'wait' })) p.push({ c: 'wait' }); const r = p.length ? p : [{ c: 'wait' }]; SNW.add(r); return r; }
  // 見張りの AI。静かなうちは決まった道を見回り、音がすれば近い1人が見に行く。騒ぎになったら、分からない敵には出口を固める。null＝ふつうの AI
  function snPlan(st, u) { if (!alive(u) || u.fl < 0) return [{ c: 'wait' }]; if (u.stay) return [{ c: 'wait' }]; if (u.side === 'tosa') return snTosa(st, u); const S = st.sn; const V = visibleTo(st, 'mima');
    const K = st.units.filter(w => w.side === 'tosa' && alive(w)).map(w => { if (V.has(w.id)) return S.al === 2 || sees(u, w) ? { fl: w.fl, i: w.i, v: 1 } : null; /* v820：声が上がるまでは、見つけた本人しか知らない */ const l = st.last['mima' + w.id]; return l && !l.gone && !l.cold && l.i >= 0 && st.turn - (l.t || st.turn) <= (S.al === 2 ? 5 : 2) ? { fl: l.fl, i: l.i, v: 0 } : null; }).filter(Boolean);
    const at = (w, k) => (k.fl === w.fl ? 0 : 20) + dist(k.i, w.i), k0 = K.slice().sort((a, b) => at(u, a) - at(u, b))[0]; if (k0 && k0.v && sees(u, { fl: k0.fl, i: k0.i, side: 'tosa' })) { if (S.al === 2 && dist(u.i, k0.i) >= 3) { /* v981：騒ぎのとき、離れた相手を見たまま受けて止まっていた。見えていれば、2マスまで寄って受ける */ const p = walkPlan(st, u, (f, j) => f === k0.fl && dist(j, k0.i) <= 2 && !occupied(st, f, j, u), null, [], 3); if (p.length) { const g = { c: u.stance === '下段' ? 'parry' : 'block' }; while (p.length < 4 && canAdd(st, u, p, g)) p.push(Object.assign({}, g)); return p; } } return S.al === 2 || dist(u.i, k0.i) <= 1 ? null : snWatch(st, u, k0.i); } if (S.al < 2 && u.saw) { const b = st.units.find(w => w.side === 'mima' && w.out && w.i >= 0 && canSee(u, w.fl, w.i)); if (b) return snWatch(st, u, b.fl === u.fl ? b.i : null, 1); }
    const M = st.units.filter(w => w.side === 'mima' && alive(w) && !w.stay), fin = p => { while (p.length < 4 && canAdd(st, u, p, { c: 'wait' })) p.push({ c: 'wait' }); return p.length ? p : [{ c: 'wait' }]; };
    const go = (fl, i, r, max) => { const p = walkPlan(st, u, (f, j) => f === fl && dist(j, i) <= r && !occupied(st, f, j, u), null, [], max); return p.length ? fin(p) : null; }, goT = (k, max) => { const p = walkPlan(st, u, (f, j) => snTouch(f, j, k) && !occupied(st, f, j, u), null, [], max); return p.length ? fin(p) : null; };
    if (k0) { const n = S.al === 2 ? 4 : k0.v ? 2 : 1, near = M.filter(w => S.al === 2 || !w.lead).sort((a, b) => at(a, k0) - at(b, k0) || a.id - b.id).slice(0, n); if (near.includes(u)) { const p = goT(k0, 4) || (snTouch(u.fl, u.i, k0) ? null : go(k0.fl, k0.i, 2, 4)); if (p) return p; return fin(faceTo(st, u, [], k0.i)); } }
    if (S.nz && S.al < 2 && !u.lead && u.fl === S.nz.fl && dist(u.i, S.nz.i) <= SN_STONE && M.filter(w => !w.lead && w.fl === S.nz.fl).sort((a, b) => dist(a.i, S.nz.i) - dist(b.i, S.nz.i) || a.id - b.id).slice(0, 2).includes(u)) { const p = goT(S.nz, 4); if (p) return p; }
    if (S.al === 2) { const n = M.indexOf(u), kg = S.kd.mima && S.door, g = kg ? (n % 3 < 2 ? SN_GS[kg] : null) : n % 3 === 0 ? SN_GS.裏 : n % 3 === 1 ? SN_GS.表 : null; if (g) { const p = go(9, L2I(g), 1, 4); if (p) return p; return fin(faceTo(st, u, [], L2I(g === SN_GS.裏 ? 'M12' : 'AT5'))); } }
    if (S.kd.mima && !u.lead && u.fl === 9 && M.filter(w => !w.lead && w.fl === 9).sort((a, b) => dist(a.i, L2I(SN_GS[S.door])) - dist(b.i, L2I(SN_GS[S.door])) || a.id - b.id).slice(0, 2).includes(u)) { const g = SN_GS[S.door], p = go(9, L2I(g), 1, 4); if (p) return p; return fin(faceTo(st, u, [], L2I(g === SN_GS.裏 ? 'M12' : 'AT5'))); } // v830：灯りに気づいたら、近い2人が戸の前を固める
    const W = SN_WAY[u.short], nx = k => (k + ((S.wd || {})[u.id] || 1)) % W.length; if (!W) { const p = go(9, L2I('AI18'), 2, 3); return p || fin([{ c: 'tr' }]); }
    const k1 = S.wp[u.id] || 0, [F, id] = W[k1], g = L2I(id); if (u.fl === F && dist(u.i, g) <= 1) { const n = W[nx(k1)]; return fin(n[0] === F ? faceTo(st, u, [], L2I(n[1])) : []); }
    return go(F, g, 1, 3) || fin([{ c: 'tr' }]); }
  function snWalk(st) { const S = st.sn; for (const u of st.units) { const W = SN_WAY[u.short]; if (u.side !== 'mima' || !alive(u) || !W) continue; const k = S.wp[u.id] || 0; if (u.fl === W[k][0] && dist(u.i, L2I(W[k][1])) <= 1) S.wp[u.id] = (k + ((S.wd || {})[u.id] || 1)) % W.length; } }
  // 用心棒をアプリが動かすとき：手分けして文箱を探し、見つけたら裏木戸へ。だれにも見られていない敵が目の前にいれば倒す
  // v969（ダルマさん 2027-01-02 17:37〜17:44「ok」・見本イ）：計画の札ごとに、どこで・どんな音が出るか [{fl,i,n:[場所まで,気配だけ,音の名]}]。画面の「足音」の範囲。下の resolveTurn の noisy と同じ決まり（**音の決まりを変えたら、ここも直す**）
  // 札がないときは、いまの場所から歩いた場合。hid＝見えていない敵（いないものとして数える）
  function noiseList(st, u, plan, hid) { const dk = u.drunk > 0 ? 2 : 1, out = [], top = L => L.reduce((x, y) => y[1] > x[1] ? y : x), put = (L, s, c) => { const n = snNz(st, u, top(L).map((v, k) => k < 2 ? v * dk : v), c); out.push({ fl: s.fl, i: s.i, n: [nzCut(st, n[0]), nzCut(st, n[1]), n[2]] }); };
    if (!plan.length) { const L = [NOISE.fwd]; if (isStairs(u.fl, u.i)) L.push(NZ.stair); else if (wetAt(u.fl, u.i)) L.push(NZ.mizu); if (wnHold(st, u)) L.push(NZ.kin); put(L, u, 'fwd'); return out; }
    for (let k = 0; k < plan.length; k++) { const a = plan[k], p = applyPlan(st, u, plan, k), s = applyPlan(st, u, plan, k + 1); if (!s.ok) break; const mv = s.fl !== p.fl || s.i !== p.i, op = (s.op || []).length > (p.op || []).length;
      if (CARDS[a.c].k === 'atk' && a.c !== 'muke') { if (a.c === 'ikkatsu') continue; const hit = atkCells(st, u, a, p, hid).some(([f, i]) => st.units.some(w => w.side !== u.side && alive(w) && !(hid && hid(w)) && w.fl === f && w.i === i)), bare = !!BARE[a.c] || !!u.fist; /* 見えている敵に届けば斬り合い、届かなければ空振り */
        if (a.c === 'tanzutsu') put([NZ.gun], p, a.c); else if (hit) { const n = st.sn ? [6, 12, '斬り合い'] : bare ? NZ.bare : NZ.fight; out.push({ fl: p.fl, i: p.i, n: [nzCut(st, n[0]), nzCut(st, n[1]), n[2]] }); } else if (!bare && a.c !== 'tobasu') out.push({ fl: p.fl, i: p.i, n: [nzCut(st, NZ.swing[0]), nzCut(st, NZ.swing[1]), NZ.swing[2]] }); continue; }
      if (!NOISE[a.c] || !(mv || op || NZ_STILL.includes(a.c))) continue; const L = [NOISE[a.c]]; if (op) { if (mv) put([NZ.open], p, a.c); /* 通るために開けるときは、先に元のマスで戸の音、次の手で足音 */ else L.push(NZ.open); }
      if (mv && isDrop(p.fl, p.i, dirTo(p.i, s.i))) L.push(NZ.drop); else if (mv && (isStairs(s.fl, s.i) || isStairs(p.fl, p.i) || taruAt(s.fl, s.i) || taruAt(p.fl, p.i))) L.push(NZ.stair); else if (mv && (wetAt(s.fl, s.i) || wetAt(p.fl, p.i))) L.push(NZ.mizu); if (mv && wnHold(st, u)) L.push(NZ.kin); put(L, s, a.c); }
    return out; }
  function snTosa(st, u) { const S = st.sn, V = visibleTo(st, 'tosa'), F = st.units.filter(w => w.side === 'mima' && alive(w) && V.has(w.id) && w.fl === u.fl), n = F.filter(w => dist(w.i, u.i) <= 3).sort((a, b) => dist(a.i, u.i) - dist(b.i, u.i))[0];
    if (n && (S.al === 2 || sees(n, u))) return null; const ok = p => p.length ? p : null, cut = p => { for (const t of ['胴', '面', '袈裟', '逆袈裟']) if (canAdd(st, u, p, { c: 'cut', t })) { p.push({ c: 'cut', t }); return p; } return null; };
    if (n) { const p = walkPlan(st, u, (fl, i) => fl === n.fl && dist(i, n.i) === 1 && !occupied(st, fl, i, u), null, [], 2); faceTo(st, u, p, n.i); const c = cut(p); if (c) return c; }
    if (snBox(st, u, u) && canAdd(st, u, [], { c: 'saga' })) return [{ c: 'saga' }];
    const M = st.units.filter(w => w.side === 'tosa' && alive(w) && !w.stay), to = (fl, i, r) => { const p = walkPlan(st, u, (f, j) => f === fl && dist(j, i) <= r && !occupied(st, f, j, u), null); return ok(p); }, toT = k => ok(walkPlan(st, u, (f, j) => snTouch(f, j, k) && !occupied(st, f, j, u), null)); /* v882 */
    if (S.at) { const p = toT(S.at); if (p) return p; }
    if (S.by == null && !S.got) { const B = snCand(S).flatMap((G, k) => S.bk[k] ? (S.box[k].op ? [] : [S.box[k]]) : G.filter((c, j) => !S.pk[k][j])), d = (w, b) => (w.fl === b.fl ? 0 : 30) + dist(w.i, b.i), b = u === M[0] || B.length < 2 ? B[0] : B[B.length - 1]; if (b) { const p = toT(b); if (p) return p; } }
    if (S.got) { if (S.kd.tosa) { const ex = new Set(snExit(S.door)), p = walkPlan(st, u, (fl, i) => fl === 9 && ex.has(i), null); if (p.length) return p; }
      else { const len = (w, g) => (bfs(st, w, (f, j) => f === 9 && dist(j, L2I(g)) <= 1) || { length: 999 }).length, c = S.by != null ? st.units[S.by] : M[0], near = c && len(c, SN_GS.裏) <= len(c, SN_GS.表) ? '裏' : '表', g = SN_GS[u === c ? near : near === '裏' ? '表' : '裏']; const p = to(9, L2I(g), 1); if (p) return p; } }
    return to(9, L2I(u === M[0] ? 'AC18' : 'S17'), 1) || [{ c: 'wait' }]; }
  // ---- v835：三人の用心棒の罠（ダルマさん 2026-12-29）。盤は長屋 f20 ----
  // st.wn = { box:[{i,nm,c:'kin'|'kara'|'nezu',op}], tr:{ dobu,nawa,yuka,maki:{i,dn}, to:{n,i,dn} }, by 金を持つ人, at 落ちた金のマス, got }
  // v891：罠のしくみは、長屋（NAGA）と、押し借り（SZ・近江屋の一階）で同じ物を使う。WC＝いまの盤の設定。wc(盤) で切り替える（S.k が 'sz' なら押し借り）
  const NAGA = { fl: 19 }, SZ = { fl: 0 }, SZ_K = ['nawa', 'yuka', 'maki', 'to'], SZ_KIN = 'N10'; let WC = NAGA; const wc = st => { if (st && st.wn) WC = st.wn.k === 'sz' ? SZ : NAGA; };
  const WN_BOX = [['桶屋', 'U6'], ['お蝶', 'S2'], ['婆さん', 'S10']], WN_NM = { dobu: 'どぶ板', nawa: '井戸の縄', yuka: '落とし床', nezu: '大鼠取り', maki: '薪の山', to: '倒れる戸' }, WN_K = ['dobu', 'nawa', 'yuka', 'maki', 'to'], WN_GATE = ['AJ11', 'AJ12', 'D27', 'D28', 'E28'], /* 長屋の盤（2026-12-31 作り直し・31×42） */ NG_ST = ['路地', 'どぶ板', '奥の路地', '裏露地', '抜け裏', '行き止まり', '抜け道', '井戸端'], NG_OUT = ['表の通り', '裏の通り'];
  // 家の戸（木戸と厠はのぞく）：{ k:その戸にかかる辺の鍵, i:家の中のマス, x, y }
  const nagaDoors = () => F[WC.fl].G.filter(g => g[0] === 'door').map(g => { const k = [], C = [], vt = g[1] === g[3]; for (let i = 0; i < N; i++) { if (!HXI[WC.fl][i].walk || !inFl(WC.fl, i)) continue; for (let d = 0; d < 6; d++) { const j = NB[i * 6 + d]; if (j < 0 || !SHO[WC.fl][i * 6 + d] || !HXI[WC.fl][j].walk) continue; const x1 = cx(i), y1 = cy(i), x2 = cx(j), y2 = cy(j);
      if (vt) { const y = y1 + (y2 - y1) * (g[1] - x1) / ((x2 - x1) || 1); if ((x1 - g[1]) * (x2 - g[1]) >= 0 || y < g[2] - 1 || y > g[4] + 1) continue; } else { const x = x1 + (x2 - x1) * (g[2] - y1) / ((y2 - y1) || 1); if ((y1 - g[2]) * (y2 - g[2]) >= 0 || x < Math.min(g[1], g[3]) - 1 || x > Math.max(g[1], g[3]) + 1) continue; }
      const q = okey(WC.fl, i, j); if (!k.includes(q)) k.push(q); if (HXI[WC.fl][i].area !== 'street' && !C.includes(i)) C.push(i); } }
    const mx = (g[1] + g[3]) / 2, my = (g[2] + g[4]) / 2; return { k, c: C, i: C.sort((a, b) => Math.hypot(cx(a) - mx, cy(a) - my) - Math.hypot(cx(b) - mx, cy(b) - my) || a - b)[0], x: mx, y: my, h: vt ? 0 : 1 }; }).filter(d => d.k.length && d.c.length && HXI[WC.fl][d.i].name !== '厠');
  // 押し借り：店の中の戸・襖を、1枚ずつ（店先の土間より外の戸はのぞく）
  const szDoors = () => { const seen = new Set(), L = []; for (let i = 0; i < N; i++) { const h = HXI[0][i]; if (!h || !h.walk || !inFl(0, i)) continue; for (let d = 0; d < 3; d++) { const j = NB[i * 6 + d]; if (j < 0 || !SHO[0][i * 6 + d] || !HXI[0][j].walk || !szIn(i) || !szIn(j)) continue; const k0 = okey(0, i, j); if (seen.has(k0)) continue; const k = [...new Set([k0, ...panelKeys(0, i, j)])]; k.forEach(q => seen.add(q)); const E2 = k.map(q => q.split(':').slice(1).map(Number)), C = [...new Set(E2.flat())]; L.push({ k, c: C, i: Math.min(...C), x: E2.reduce((t, e) => t + (cx(e[0]) + cx(e[1])) / 2, 0) / E2.length, y: E2.reduce((t, e) => t + (cy(e[0]) + cy(e[1])) / 2, 0) / E2.length }); } } return L; };
  const SZ_IN = ['土蔵の中', '裏庭', '土間', '通り庭', '奥の間（八畳）', '板の間', '中の間', '中廊下', '店の間'], szIn = i => !!HXI[0][i] && SZ_IN.includes(HXI[0][i].name);
  const wnDoors = () => WC.d || (WC.d = WC === SZ ? szDoors() : nagaDoors());
  // 罠ごとの置けるマス（戸は、戸の番号）。木戸のすぐ内側には置けない
  function wnZones() { if (WC.z) return WC.z; if (WC === SZ) return WC.z = szZones(); const Z = { dobu: [], nawa: [], yuka: [], maki: [], to: wnDoors().map((_, n) => n) }, bx = WN_BOX.map(b => L2I(b[1])), gt = WN_GATE.map(L2I);
    for (let i = 0; i < N; i++) { const h = HXI[WC.fl][i]; if (!h.walk || !inFl(WC.fl, i) || bx.includes(i) || NG_OUT.includes(h.name) || gt.some(g => dist(g, i) <= 1)) continue; if (h.name === 'どぶ板') Z.dobu.push(i); if (h.name !== 'どぶ板' && NG_ST.includes(h.name) || h.name === '稲荷社') Z.nawa.push(i); if (h.area === 'tatami' || h.area === 'doma') Z.yuka.push(i);
      if (h.name !== 'どぶ板' && NG_ST.includes(h.name) && [0, 1, 2, 3, 4, 5].some(d => !stepTo(WC.fl, i, d)) && wnFall(i).length === 3) Z.maki.push(i); } return WC.z = Z; }
  // 押し借り：縄は土の所（通り庭・裏庭・土間）、落とし床は板と畳、樽の山は壁ぎわ。蔵の金箱のマスには置けない
  function szZones() { const Z = { nawa: [], yuka: [], maki: [], to: wnDoors().map((_, n) => n) }, kb = L2I(SZ_KIN); for (let i = 0; i < N; i++) { const h = HXI[0][i]; if (!h || !h.walk || !inFl(0, i) || i === kb || !szIn(i)) continue; const doma = ['通り庭', '裏庭', '土間'].includes(h.name); if (doma) Z.nawa.push(i); else Z.yuka.push(i); if (['通り庭', '裏庭', '土間', '土蔵の中', '店の間', '板の間'].includes(h.name) && [0, 1, 2, 3, 4, 5].some(d => !stepTo(0, i, d)) && szFall(i).length === 3) Z.maki.push(i); } return Z; }
  const szFall = i => [i].concat([0, 1, 2, 3, 4, 5].map(d => stepTo(0, i, d)).filter(t => t && t[0] === 0 && HXI[0][t[1]].name === HXI[0][i].name).map(t => t[1]).sort((a, b) => szOpen(b) - szOpen(a) || a - b).slice(0, 2)), szOpen = i => [0, 1, 2, 3, 4, 5].filter(d => stepTo(0, i, d)).length;
  // 薪が崩れる3マス：薪の山と、路地のまん中よりの2マス
  const wnFall = i => WC === SZ ? szFall(i) : [i].concat([0, 1, 2, 3, 4, 5].map(d => stepTo(WC.fl, i, d)).filter(t => t && NG_ST.includes(HXI[WC.fl][t[1]].name)).map(t => t[1]).sort((a, b) => ngOpen(b) - ngOpen(a) || a - b).slice(0, 2)), ngOpen = i => [0, 1, 2, 3, 4, 5].filter(d => stepTo(WC.fl, i, d)).length;
  const wnGet = S => ({ t: Object.fromEntries(WN_K.filter(k => S.tr[k]).map(k => [k, k === 'to' ? S.tr.to.n : S.tr[k].i])), c: S.box.map(b => b.c) });
  // 置き方を入れる（正しくなければ、いまのまま）。2台では、この形を送り合う
  // v864（ダルマさん 2026-12-30 08:32〜08:46「実施」）：罠は6つのうち4つだけ。st.wn.tr には選んだ罠だけを入れる。大鼠取りは米びつの中身 nezu（選ばなければ、空が2つ）
  const WN_N = 5 /* 広い盤になったので、4つから5つに（ダルマさん 2026-12-31 11:22） */, wnUse = S => WN_K.filter(k => S.tr[k]).concat(S.box.some(b => b.c === 'nezu') ? ['nezu'] : []);
  function wnSet(st, p) { wc(st); const S = st.wn, Z = wnZones();
    if (S && S.k === 'sz') { if (!p || !p.t || SZ_K.some(k => !Z[k].includes(p.t[k])) || SZ_K.some(k => !szFar(p.t, k, p.t[k]))) return false; S.tr = {}; for (const k of SZ_K) S.tr[k] = k === 'to' ? { n: p.t.to, i: wnDoors()[p.t.to].i, dn: 0 } : { i: p.t[k], dn: 0 }; return true; } // v891：4つとも使う
    if (!S || !p || !p.t || !Array.isArray(p.c)) return false; const U = WN_K.filter(k => p.t[k] != null), I = U.filter(k => k !== 'to').map(k => p.t[k]), c = p.c.slice().sort().join(); if (!['kara,kin,nezu', 'kara,kara,kin'].includes(c) || U.length + (c === 'kara,kin,nezu' ? 1 : 0) !== WN_N || U.some(k => !Z[k].includes(p.t[k])) || new Set(I).size < I.length) return false;
    S.tr = {}; for (const k of U) S.tr[k] = k === 'to' ? { n: p.t.to, i: wnDoors()[p.t.to].i, dn: 0 } : { i: p.t[k], dn: 0 }; S.box = WN_BOX.map((b, k) => ({ i: L2I(b[1]), nm: b[0], c: p.c[k], op: 0 })); return true; }
  function wnPrep(st) { wc(st); const S = st.wn; if (S.lot) return; S.lot = 1; if (S.k === 'sz') return szPrep(st); const R = rng(Math.imul((st.seed >>> 0) + 835, 2654435761) >>> 0), pk = L => L[Math.floor(R() * L.length)], Z = wnZones(), c = ['kin', 'kara', 'nezu']; for (let k = 2; k > 0; k--) { const j = Math.floor(R() * (k + 1)); [c[k], c[j]] = [c[j], c[k]]; }
    const row = i => Math.floor(i / COLS), bx = WN_BOX.map(b => L2I(b[1])), hs = i => HXI[WC.fl][i].name.replace('の土間', ''), H = bx.map(hs), D = wnDoors(), t = {}, used = new Set(), one = (k, f) => { const L = Z[k].filter(i => f(i) && ![...used].some(q => dist(q, i) < 4)); t[k] = pk(L.length ? L : Z[k].filter(i => !used.has(i))); used.add(t[k]); };
    const ura = R() < .25; one('dobu', i => row(i) >= 24 && row(i) <= 33); one('maki', i => HXI[WC.fl][i].name === '路地' && row(i) >= 24 && row(i) <= 33); one('nawa', i => ura ? ['抜け裏', '井戸端'].includes(HXI[WC.fl][i].name) : HXI[WC.fl][i].name === '奥の路地' && i % COLS >= 2 && row(i) >= 11 || HXI[WC.fl][i].name === '路地' && row(i) >= 24 && i % COLS < 16); one('yuka', i => H.includes(hs(i)) && !bx.some(b => dist(b, i) > 0 && dist(b, i) < 1)); t.to = pk(Z.to.filter(n => H.includes(hs(D[n].i)) || R() < .3)) ?? Z.to[0]; S.df = Object.assign({}, t); /* 5つの罠の、はじめの場所（あとから仕掛けるとき、ここに置く） */
    const A = WN_K.concat('nezu'); while (A.length > WN_N) A.splice(Math.floor(R() * A.length), 1); for (const k of WN_K) if (!A.includes(k)) delete t[k]; if (!A.includes('nezu')) c[c.indexOf('nezu')] = 'kara'; wnSet(st, { t, c }); }
  const wnSnap = S => ({ dn: Object.fromEntries(WN_K.map(k => [k, S.tr[k] ? S.tr[k].dn : 0])), op: S.box.map(b => b.op), by: S.by, at: S.at, got: S.got, kn: S.kn ? Object.assign({}, S.kn) : null });
  // v904（ダルマさん 2026-12-31 12:03〜12:11「実施」）：落ちた金は、用心棒も拾える。持った人（wnHold）は、走れず・中段だけ・動くと金の音。浪人は、見えている間だけだれが持っているか分かる（S.kn＝浪人の知っていること {by, at}。at は最後に落ちていた所で、見に行くまで分からない）
  const wnHold = (st, u) => !!(st.wn && st.wn.k !== 'sz' && st.wn.by === u.id);
  const wnSide = (S, sd) => sd === 'mima' && S.got && S.kn ? { by: S.kn.by, at: S.kn.at, q: S.kn.by == null && S.kn.at == null } : { by: S.by, at: S.at };
  function wnKnow(st) { const S = st.wn, U = st.units; if (!S.got) return; const c = S.by != null ? U[S.by] : null, k = S.kn || {}; if (!c || c.side === 'mima') { S.kn = { by: c ? c.id : null, at: c ? null : S.at }; if (!c) S.lk = S.at; return; }
    if (visibleTo(st, 'mima').has(c.id)) { S.kn = { by: c.id, at: null }; S.lk = c.i; return; } const at = k.at != null && !U.some(w => w.side === 'mima' && alive(w) && w.fl === WC.fl && (w.i === k.at || canSee(w, WC.fl, k.at))) ? k.at : null; S.kn = { by: null, at }; }
  function wnTake(st, u) { const S = st.wn; S.by = u.id; S.at = null; u.norun = true; if (u.armed && u.stance !== '中段') u.stance = '中段'; u.queue = (u.queue || []).filter(a => a.c !== 'stance' && !(a.c === 'cut' && TECH[a.t] && !TECH[a.t].includes('中段')) && !(a.c === 'katate')); } // 中段では出せない札は外す
  // 側から見える分だけ：浪人には、まだ働いていない罠と、開けていない米びつの中身を入れない
  const wnMask = (S, cl) => cl === 'tosa' ? (S && S.pz ? Object.assign({}, S, { pz: null }) : S) : Object.assign({}, S, wnSide(S, 'mima'), { df: null, tr: Object.fromEntries(WN_K.filter(k => S.tr[k] && S.tr[k].dn).map(k => [k, S.tr[k]])), box: S.box.map(b => b.op ? b : Object.assign({}, b, { c: null })) });
  // AI に見せる盤。用心棒は、自分たちの罠のマスをふさがったマスとして避ける
  function wnView(st, u) { wc(st); if (st.sn && u.side === 'mima' && !st.__wv) return Object.assign({}, st, { __wv: 1, sn: Object.assign({}, st.sn, { cd: null, box: [{ fl: -9, i: -1, nm: '' }], pk: [[0, 0]], bk: [0] }) }); /* v981：見張りの AI は、文箱の候補を使わない */ if (!st.wn || st.__wv) return st; return Object.assign({}, st, { __wv: 1 }, u.side === 'mima' ? { wn: wnMask(st.wn, 'mima') } : { tcell: (st.tcell || []).concat(['dobu', 'nawa', 'yuka'].filter(k => st.wn.tr[k] && !st.wn.tr[k].dn && st.wn.tr[k].i !== u.i).map(k => WC.fl * N + st.wn.tr[k].i)) }); }
  // 開けられる米びつ（浪人だけ）。1＝落ちている金
  function wnBox(st, u, s) { const S = st.wn; if (!S || S.k === 'sz' || s.fl !== WC.fl || s.kin) return null; const hand = i => i === s.i || dist(i, s.i) <= 1 && !!stepTo(WC.fl, s.i, dirTo(s.i, i)); if (S.by != null && (u.side === 'tosa' || st.units[S.by].side === 'mima')) return null; if (S.at != null && hand(S.at)) return 1; return u.side === 'mima' && S.box.find(b => !b.op && hand(b.i)) || null; }
  const wnTell = (st, u) => { st.last[(u.side === 'tosa' ? 'mima' : 'tosa') + u.id] = { fl: u.fl, i: u.i, heard: true, t: st.turn }; }; // 音で、居場所が知れる
  function wnHit(st, u, k, i, seg, say, t, dl, hp) { u.delay += dl; u.ki = 0; u.mis = null; if (hp) u.life = Math.max(0, u.life - hp); const no = [hp ? `胆−${hp}` : '', dl ? `遅れ${dl}` : ''].filter(Boolean).join('・'); say(`${u.name}が${t}${no ? `（${no}）` : ''}`, seg, 'wana', { type: 'wana', k, u: u.id, i }); wnTell(st, u);
    if (u.life <= 0) { u.out = true; say(`${u.name}は倒れた`, seg, 'out'); } }
  // マスに入った（歩いた・押し出された）
  function wnStep(st, u, i, seg, say) { const T = st.wn.tr; if (u.fl !== WC.fl) return false; for (const k of ['dobu', 'nawa', 'yuka']) { const t = T[k]; if (!t || t.dn || t.i !== i) continue; t.dn = 1; u.i = i;
      if (k === 'dobu') wnHit(st, u, k, i, seg, say, 'どぶ板を踏み、はね上がった板が顔に当たった', 1, 1); else if (k === 'yuka') wnHit(st, u, k, i, seg, say, '落とし床を踏み抜いて、腰まではまった', 2, 0); else { u.hang = 1; wnHit(st, u, k, i, seg, say, `${WC === SZ ? '仕掛けた' : '井戸の'}縄に足をくくられて、宙づりになった`, 4, 0); } return true; } return false; }
  function wnMove(st, u, p0, mid, op0, seg, say) { if (!alive(u)) return; const at = u.i, was = new Set(op0), d = st.wn.tr.to; if (d && !d.dn && (st.open || []).some(q => !was.has(q) && wnDoors()[d.n].k.includes(q))) { d.dn = 1; wnHit(st, u, 'to', d.i, seg, say, '戸を開けると、戸板ごと倒れてきた。下敷きになった', 2, 0); }
    if (WC.fl * N + at === p0 || !alive(u)) return; if (mid >= 0 && mid !== at && wnStep(st, u, mid, seg, say)) return; wnStep(st, u, at, seg, say); }
  function wnMakiFall(st, u, seg, say) { const t = st.wn.tr.maki; if (!t || t.dn || u.side !== 'tosa' || dist(t.i, u.i) > 4) { say(`${u.name}は縄を引いたが、${WC === SZ ? '樽' : '薪'}はもう崩れていた`, seg, 'info'); return; } t.dn = 1; const L = wnFall(t.i), V = st.units.filter(w => alive(w) && w.fl === WC.fl && L.includes(w.i));
    if (!V.length) say(`${u.name}が縄を引いた。${WC === SZ ? '醤油樽' : '薪'}の山が崩れたが、だれもいなかった`, seg, 'wana', { type: 'wana', k: 'maki', i: t.i }); for (const w of V) wnHit(st, w, 'maki', t.i, seg, say, `崩れてきた${WC === SZ ? '醤油樽' : '薪'}の山に巻きこまれた`, 1, 2); }
  function wnOpen(st, u, seg, say) { const S = st.wn, b = wnBox(st, u, u); if (!b) { say(`${u.name}は何も見つけられなかった`, seg, 'info'); return; } if (b === 1) { wnTake(st, u); say(`${u.name}が落ちていた金を拾った`, seg, u.side === 'tosa' ? 'info' : 'drop', { type: 'kin', u: u.id }); return; } /* 用心棒が拾ったことは、見えていなければ浪人の記録に出ない（info＋logWho） */
    b.op = 1; if (b.c === 'nezu') wnHit(st, u, 'nezu', b.i, seg, say, `${b.nm}の家の米びつを開け、大鼠取りに手をはさまれた`, 2, 0); else if (b.c === 'kin') { S.got = 1; wnTake(st, u); say(`${u.name}が${b.nm}の家の米びつから金を見つけた`, seg, 'drop', { type: 'kin', u: u.id }); } else say(`${u.name}が${b.nm}の家の米びつを開けた。空だった`, seg, 'drop', { type: 'kara', u: u.id }); }
  // 手のはじめ：宙づりの人は、仲間がすぐそばに来るか、4手たつと下りられる
  function wnFree(st, seg, say) { for (const u of st.units) { if (!u.hang) continue; if (!alive(u) || !(lagOf(u) > 0)) { if (alive(u)) say(`${u.name}は縄をほどいて下りた`, seg, 'info'); u.hang = 0; continue; } const f = st.units.find(w => w !== u && alive(w) && w.side === u.side && !w.hang && w.fl === u.fl && dist(w.i, u.i) === 1); if (f) { u.hang = 0; u.delay = 0; say(`${f.name}が縄を切って、${u.name}を下ろした`, seg, 'info'); } } }
  function wnSeg(st, seg, say) { if (st.kind === 'serizawa') { const K = st.kane, w = K.by != null ? st.units[K.by] : null; if (w && !alive(w)) { K.fl = w.fl; K.i = w.i; K.by = null; w.norun = false; say(`${w.name}のかついでいた金箱が落ちた`, seg, 'drop', { type: 'kin0', u: w.id, i: w.i }); } return; } const S = st.wn, c = S.by != null ? st.units[S.by] : null; if (c && !alive(c)) { S.by = null; S.at = c.i; c.norun = false; say(`${c.name}の持っていた金が落ちた`, seg, 'drop', { type: 'kin0', u: c.id }); } wnKnow(st); }
  // 用心棒を AI が動かすとき：1人は金のある家、ほかは別々の家に
  function wnDeploy(st, R) { const S = st.wn, hs = i => HXI[WC.fl][i].name.replace('の土間', ''), bad = new Set(['dobu', 'nawa', 'yuka'].filter(k => S.tr[k]).map(k => S.tr[k].i).concat(S.box.map(b => b.i))), Z = st.deploy.tosa.filter(i => HXI[WC.fl][i].area === 'tatami' && !bad.has(i)), g = S.box.find(b => b.c === 'kin').i, M = st.units.filter(u => u.side === 'tosa'), o = Math.floor(R() * 3), hn = new Set();
    M.forEach((_, k) => { const u = M[(k + o) % 3], L = Z.filter(i => k === 0 ? hs(i) === hs(g) && dist(i, g) <= 3 : !hn.has(hs(i)) && hs(i) !== hs(g)); u.fl = WC.fl; u.i = L[Math.floor(R() * L.length)]; hn.add(hs(u.i)); u.dir = angVert(u.i, L2I('X14')); }); }
  // ---- v891：押し借り（芹沢鴨） ----
  const SZ_GAP = 4, szAt = (k, v) => k === 'to' ? wnDoors()[v].i : v, szFar = (t, k, v) => SZ_K.every(q => q === k || dist(szAt(q, t[q]), szAt(k, v)) >= SZ_GAP); // v907（ダルマさん 2026-12-31 14:24「実施」）：罠どうしは4マス以上離す（くじと同じ）
  function szPrep(st) { const R = rng(Math.imul((st.seed >>> 0) + 891, 2654435761) >>> 0), Z = wnZones(), D = wnDoors(), nm = i => HXI[0][i].name, pk = L => L[Math.floor(R() * L.length)], used = [], one = (k, f) => { const A = Z[k].filter(i => !used.some(q => dist(q, i) < 4)), L = A.filter(f), v = pk(L.length ? L : A); used.push(v); return v; }, t = {};
    t.nawa = one('nawa', i => nm(i) === '通り庭'); t.yuka = one('yuka', i => ['中廊下', '中の間'].includes(nm(i))); t.maki = one('maki', i => nm(i) === '裏庭'); const dz = Z.to.filter(n => D[n].c.some(i => nm(i) === '土蔵の中')).concat(Z.to.filter(n => D[n].c.some(i => nm(i) === '奥の間（八畳）') && D[n].c.some(i => nm(i) !== '奥の間（八畳）'))), df = L => L.filter(n => !used.some(q => dist(q, D[n].i) < 4)); t.to = pk(df(dz).length ? df(dz) : df(Z.to)) ?? Z.to[0]; wnSet(st, { t, c: [] }); }
  // v907：店の AI の持ち場。1人は蔵の中（戸の方を向く）、もう1人は蔵の戸の近くの裏庭。どちらがどちらかは種で決まる
  let _szG = null; const szDoorD = () => _szG || (_szG = floodD(0, [L2I('R9')], 6)), szCell = new Set(['O9', 'O10', 'P9', 'P10']), szBoth = st => { const t = (st.wn.tr || {}).to; return (st.seed >>> 3) % 2 === 0 || !!(t && !t.dn && dist(t.i, L2I('Q10')) <= 1); } /* 2人とも蔵の中から始める回（蔵の戸に罠があるときは、いつも） */, szKeep = (st, u) => u.short !== '以蔵' && (szBoth(st) || (u.short === '戸面') === ((st.seed >>> 2) % 2 === 0)), szIns = i => szCell.has(idOf(i)), szPost = (st, u) => szKeep(st, u) ? szIns : i => HXI[0][i].name === '裏庭' && szDoorD().has(i) && szDoorD().get(i) >= 3;
  function szDeploy(st, R) { const bad = new Set(['nawa', 'yuka'].map(k => (st.wn.tr[k] || {}).i)), nm = i => HXI[0][i].name, kb = L2I(SZ_KIN), Z = st.deploy.tosa.filter(i => !bad.has(i)), G = [0, 1].map(k => Z.filter(szPost(st, st.units[k]))); for (let k = 0; k < 2; k++) { const u = st.units[k], G1 = G[k].filter(i => !st.units.slice(0, k).some(w => w.i === i)), L = G1.length ? G1 : Z; u.fl = 0; u.i = L[Math.floor(R() * L.length)]; u.dir = angVert(u.i, L2I(szKeep(st, u) ? 'T9' : 'U7')); } }
  // 巡の終わり：戸面か母屋木が倒れたか、金箱を取られていたら、以蔵が裏庭の奥（誓願寺の側）から入る。つぎの巡から動ける
  function szIzo(st, tell) { const k = st.units.find(u => u.wt), D = st.units.filter(u => u.side === 'tosa' && u !== k && u.out); if (!k || !D.length && !(st.kane && st.kane.got)) return; const g = [...Array(N).keys()].filter(i => HXI[0][i] && HXI[0][i].name === '誓願寺の境内' && HXI[0][i].walk && inFl(0, i)), H = floodD(0, g, 60), L = [...Array(N).keys()].filter(i => HXI[0][i] && HXI[0][i].walk && inFl(0, i) && HXI[0][i].name === '裏庭' && H.has(i) && !st.units.some(w => alive(w) && w.fl === 0 && w.i === i) && !SZ_K.some(q => q !== 'to' && st.wn.tr[q] && !st.wn.tr[q].dn && st.wn.tr[q].i === i)).sort((a, b) => H.get(a) - H.get(b) || a - b); if (!L.length) return;
    k.wt = 0; k.out = false; k.esc = false; k.fl = 0; k.i = L[0]; k.dir = angVert(k.i, L2I(SZ_KIN)); k.delay = 0; st.sz.heir = { [k.id]: D.length ? D[0].id : 1 }; tell('番頭に呼ばれた岡田以蔵が、裏庭から現れた', 'see', { type: 'izo', u: k.id, by: D.length ? D[0].id : null }); /* v907：金箱を取られたときも来る。だれも倒れていなければ、母屋木を受け持つ人が動かす */ }
  // AI。芹沢側＝まとまって蔵へ入り、金箱を持った人を守って出る。店の側＝蔵と奥の間で受け、金箱を持った人を追う
  function szPlan(st, u) { if (!alive(u)) return [{ c: 'wait' }]; const K = st.kane, me = u.side, V = visibleTo(st, me), M = st.units.filter(w => w.side === me && alive(w)), Fo = st.units.filter(w => w.side !== me && alive(w)), D = floodD(0, [u.i], 60), wk = i => D.has(i) ? D.get(i) : 99, F = Fo.filter(w => V.has(w.id) && w.fl === 0).sort((a, b) => wk(a.i) - wk(b.i) || a.id - b.id), n = F[0], nd = n ? wk(n.i) : 99, free = i => !occupied(st, 0, i, u), c = K.by != null ? st.units[K.by] : null, kn = w => { if (V.has(w.id)) return w.i; const l = st.last[me + w.id]; return l && !l.gone && !l.cold && l.fl === 0 && l.i >= 0 ? l.i : -1; };
    const g = { c: u.stance === '下段' ? 'parry' : 'block' }, fin = p => { while (p.length < 6 && canAdd(st, u, p, { c: 'wait' })) p.push({ c: 'wait' }); return p.length ? p : [{ c: 'wait' }]; }, keep = i => { const p = i >= 0 ? faceTo(st, u, [], i) : []; while (p.length < 4 && canAdd(st, u, p, g)) p.push(Object.assign({}, g)); return p.length ? p : fin([]); }, ok = p => p.some(a => MOVEC.has(a.c)) ? p : null, go = (f, av) => ok(chWalk(st, u, (fl, i) => fl === 0 && f(i) && free(i), av)), touch = (i, j) => i === j || dist(i, j) === 1 && !!stepTo(0, i, dirTo(i, j));
    if (u.hang || lagOf(u) >= 4) return fin([]);
    if (me === 'tosa') { const t = (st.wn.tr || {}).maki; if (t && !t.dn && dist(t.i, u.i) <= 4) { const L = wnFall(t.i); if (F.some(w => L.includes(w.i)) && !M.some(w => L.includes(w.i)) && canAdd(st, u, [], { c: 'hiku' })) return [{ c: 'hiku' }].concat(nd <= 2 ? [Object.assign({}, g)] : []); }
      const kf = Fo.map(kn).filter(i => i >= 0 && wk(i) <= 12), al = !M.some(w => w !== u && wk(w.i) <= 3); /* v907：蔵の外で1人のまま敵が2人以上来たら、蔵の中の仲間の所へ戻る */
      if (!c && !K.got && u.short !== '以蔵' && !szIns(u.i) && nd > 1 && al && kf.length >= 2 && M.some(w => w !== u && szIns(w.i))) { const av = new Set(Fo.map(kn).filter(i => i >= 0).flatMap(i => [i, ...[0, 1, 2, 3, 4, 5].map(d => (stepTo(0, i, d) || [])[1]).filter(x => x != null && x !== u.i)])), q = bfsAv(st, u, (fl, i) => fl === 0 && szIns(i) && free(i), av); if (q && q.length <= 12) { const p = go(szIns, av); if (p) return p; } }
      if (nd <= 3) return null; { const f = F.find(w => HXI[0][w.i].name === '土蔵の中'); if (f && HXI[0][u.i].name === '土蔵の中') { const p = go(i => dist(i, f.i) <= 1); if (p) return p; } } { const p = chHelp(st, u, F, M); if (p) return p; } /* v907：斬り合っている仲間に加勢 */
      if (c && kn(c) >= 0) { const P = bfs(st, Object.assign({}, c, { i: kn(c), fl: 0 }), (fl, i) => fl === 0 && st.exitC.includes(i)) || []; for (let q = 1; q < P.length; q++) if (wk(P[q][1]) <= q) { const p = P[q][1] === u.i ? keep(kn(c)) : go(i => i === P[q][1]); if (p) return p; break; } const p = go(i => dist(i, kn(c)) <= 1); if (p) return p; } /* v907：金箱を持った人の先へ回る */
      if (c && kn(c) < 0) { const p = go(i => i === L2I('AJ7')); if (p) return p; }
      const near = Fo.map(kn).filter(i => i >= 0).sort((a, b) => wk(a) - wk(b) || a - b)[0]; if ((u.short === '以蔵' || c) && near != null) { const p = go(i => dist(i, near) <= 1); if (p) return p; }
      const post = K.by != null ? null : u.short === '以蔵' ? (i => dist(i, K.i) <= 2) : K.got ? (i => dist(i, K.i) <= 2) : szPost(st, u); if (post && !post(u.i)) { const p = go(post); if (p) return p; } return chKeep(st, u, V) || fin(faceTo(st, u, [], L2I(szKeep(st, u) ? 'T9' : 'U7'))); }
    const ex = new Set(st.exitC); if (c === u) { if (F.some(w => dist(w.i, u.i) === 1 && frontArc(u, w))) return null; return go(i => ex.has(i)) || null; }
    const h = M.find(w => w !== u && w.hang); if (h && nd > 2 && wk(h.i) <= 10 && M.filter(w => w !== h && w !== c && !w.hang).sort((a, b) => dist(a.i, h.i) - dist(b.i, h.i) || a.id - b.id)[0] === u) { const p = go(i => touch(i, h.i)); if (p) return p; }
    const DK = floodD(0, [K.i], 80), dk = w => DK.has(w.i) ? DK.get(w.i) : 99, T = M.filter(w => !w.lead || M.length === 1).sort((a, b) => dk(a) - dk(b) || a.id - b.id)[0], kOK = p => canAdd(st, u, p, { c: 'kane' });
    const held = !c && u === T && nd >= 2 && F.filter(w => wk(w.i) <= 3).every(w => M.some(x => x !== u && dist(x.i, w.i) <= 1)); // 近くの敵を仲間が受け持っていれば、金箱へ急ぐ
    if (nd <= 3 && !held) return null; { const p = held ? null : chHelp(st, u, F, M); if (p) return p; }
    const alt = Math.max(0, ...M.map(w => w.alt || 0)), way = ((st.seed >>> 3) + alt) % 2, nmw = way ? ['中の間', '中廊下', '奥の間（八畳）'] : ['通り庭'], av = new Set([...Array(N).keys()].filter(i => HXI[0][i] && nmw.includes(HXI[0][i].name))); // 家の中か、通り庭か。4人とも同じ道を行く
    if (c) { const P = new Set(((bfs(st, c, (fl, i) => fl === 0 && ex.has(i)) || []).slice(1, 5)).map(t => t[1])); if (wk(c.i) > 2 || P.has(u.i)) { const p = go(i => dist(i, c.i) <= 2 && !P.has(i), new Set([...P])); if (p) return p; } return keep(n ? n.i : Fo.map(kn).filter(i => i >= 0)[0] ?? -1); }
    if (u.lead && u !== T) { // v907：頭は先頭に立たない。蔵の外で待ち、用心棒が見えたら（仲間が先に出ていれば）前に出る
      const kz = i => HXI[0][i].name === '土蔵の中', fr = M.filter(w => w !== u && !w.hang), in1 = fr.some(w => kz(w.i)); if (n && nd <= 9 && fr.some(w => dist(w.i, n.i) <= dist(u.i, n.i))) { const p = go(i => dist(i, n.i) <= 1 && (in1 || !kz(i)), in1 ? av : new Set([...av, ...[...Array(N).keys()].filter(i => HXI[0][i] && kz(i))])); if (p) return p; }
      const lim = Math.max(5, Math.min(...fr.map(dk), 99) + 3); if (dk(u) <= lim) return keep(n ? n.i : -1); const p = go(i => (DK.has(i) ? DK.get(i) : 99) <= lim && !kz(i), av) || go(i => (DK.has(i) ? DK.get(i) : 99) <= lim && !kz(i)); return p ? p.slice(0, Math.max(1, Math.min(4, dk(u) - lim + 1))) : keep(n ? n.i : -1); }
    if (u === T && kOK([])) return [{ c: 'kane' }];
    const back = Math.max(...M.filter(w => w !== u && !w.hang && !(lagOf(w) >= 3)).map(dk), 0); if (dk(u) < back - 5 && dk(u) > 3) return keep(n ? n.i : -1); // 1人だけ先へ行かない
    const p = u === T ? go(i => touch(i, K.i), av) || go(i => touch(i, K.i)) : go(i => (DK.has(i) ? DK.get(i) : 99) <= 3, av); if (p) { if (u === T && planTime(p) <= 2) { const s = applyPlan(st, u, p); if (s && s.ok !== false && kOK(p)) p.push({ c: 'kane' }); } return p; }
    return keep(n ? n.i : -1); }
  // AI。null＝ふつうの AI（斬り合い）
  // v844（ダルマさん 2026-12-29 19:24「実施」）：桶屋の米びつへ向かう組は、2人とも（種が偶数）か1人だけ（奇数）、木戸の路地をよけて、飯屋の中を抜けて表の路地へ回る（新しい盤）。同じマスで2巡止まったら（u.alt）、道と米びつを替え、倒れた人もよける
  let _wnR = null; const wnRoji = () => _wnR || (_wnR = [...Array(N).keys()].filter(i => HXI[WC.fl][i] && ['路地', 'どぶ板'].includes(HXI[WC.fl][i].name) && Math.floor(i / COLS) >= L2I('AA1') / COLS && Math.floor(i / COLS) < L2I('AK1') / COLS).map(i => WC.fl * N + i));
  function wnDetour(st, u, to) { const alt = u.alt || 0; if (u.lead || st.wn.by === u.id) return []; const back = HXI[WC.fl][to].name === '桶屋' && (!((st.seed || 0) % 2) || u.id % 2 === 1) !== (alt % 2 === 1), here = u.fl * N + u.i;
    return (back && !wnRoji().includes(here) ? wnRoji() : []).concat(alt ? st.units.filter(w => !alive(w) && w.fl === WC.fl && w.i !== u.i).map(w => w.fl * N + w.i) : []); }
  // v905（ダルマさん 2026-12-31 12:29「実施」。クロードが両方の側で指して分かったこと）：せまい口の先に用心棒が2人以上いたら、浪人は2組に分かれる。S.pz＝{t 決めた巡, f ねらう人, fk 回り込む人たち, av 正面の道のマス}。浪人の見えている物だけで決める
  function wnPincer(st) { const S = st.wn; if (!S || S.k === 'sz') return; const U = st.units, V = visibleTo(st, 'mima'), Fo = U.filter(w => w.side === 'tosa' && alive(w) && V.has(w.id) && w.fl === WC.fl), M = U.filter(w => w.side === 'mima' && alive(w) && !w.lead && !w.hang && S.by !== w.id); if (S.pz && (st.turn - S.pz.t > 7 || !alive(U[S.pz.f]) || S.pz.fk.every(i => !alive(U[i])))) S.pz = null; if (S.pz || M.length < 3) return;
    const At = U.filter(w => w.side === 'tosa' && alive(w)).map(w => { const l = st.last['mima' + w.id]; return V.has(w.id) && w.fl === WC.fl ? [w.id, w.i] : l && !l.vague && l.fl === WC.fl && st.turn - l.t <= 1 ? [w.id, l.i] : null; }).filter(Boolean), f = Fo.find(w => At.some(([k, i]) => k !== w.id && dist(i, w.i) <= 3)); if (!f) return; // もう1人は、いま見えるか、直前の巡に見聞きした人
    const D = floodD(WC.fl, [f.i], 40), d = w => D.has(w.i) ? D.get(w.i) : 99, L = M.slice().sort((a, b) => d(a) - d(b) || a.id - b.id), h = L[0], near = (fl, i) => fl === WC.fl && dist(i, f.i) === 1 && !!stepTo(WC.fl, i, dirTo(i, f.i)), p = (bfs(st, h, near) || []).map(t => t[1]); if (p.length < 2) return;
    const av = p.concat(L.filter(w => d(w) <= d(h) + 1).map(w => w.i)), AV = new Set(av.map(i => WC.fl * N + i)), fk = L.slice(Math.ceil(L.length / 2)).filter(w => d(w) > 2 && !av.includes(w.i)).filter(w => { const q = bfsAv(st, w, near, AV); return q && q.length <= 34; }); if (fk.length) S.pz = { t: st.turn, f: f.id, fk: fk.map(w => w.id), av }; }
  function wnStuck(st) { if (st.wn) wnPincer(st); for (const u of st.units) { if (u.side !== 'mima' || !alive(u)) continue; if (u.lead) { if (!st.wn) { const V = visibleTo(st, 'mima'), D = floodD(u.fl, [u.i], 4), k = st.units.filter(w => alive(w) && w.side !== u.side && !w.bound && w.fl === u.fl && V.has(w.id) && D.has(w.i)).sort((a, b) => D.get(a.i) - D.get(b.i) || a.id - b.id)[0]; if (k) u.eye = { i: k.i, t: st.turn }; } continue; } /* v851：頭は、近くで見た敵の場所を覚えておく */ const D = floodD(u.fl, [u.i], 2), near = st.units.some(w => alive(w) && w.side !== u.side && !w.bound && w.fl === u.fl && D.has(w.i)); if (u.stkI !== u.i || near || u.hang || u.delay > 1 || (st.wn && st.wn.by === u.id)) { u.stk = 0; u.stkI = u.i; continue; } if (++u.stk >= 2) { u.stk = 0; u.alt = (u.alt || 0) + 1; } } }
  const ngExits = () => WC.x || (WC.x = floodD(WC.fl, [...Array(N).keys()].filter(i => inFl(WC.fl, i) && HXI[WC.fl][i].walk && NG_OUT.includes(HXI[WC.fl][i].name)), 80)); // 表の通りか裏の通りまでの道の長さ
  function wnPlan(st, u) { if (!alive(u)) return [{ c: 'wait' }]; const S = st.wn, V = visibleTo(st, u.side), M = st.units.filter(w => w.side === u.side && alive(w)), Fo = st.units.filter(w => w.side !== u.side && alive(w)), free = i => !occupied(st, WC.fl, i, u), fin = p => { while (p.length < 6 && canAdd(st, u, p, { c: 'wait' })) p.push({ c: 'wait' }); return p.length ? p : [{ c: 'wait' }]; };
    const av = new Set((st.tcell || []).concat(M.filter(w => w !== u && dist(w.i, u.i) <= 2).map(w => w.fl * N + w.i))) /* 近くの味方は、待たずによけて通る */, go = (i, r, max = 4) => { const at = r ? j => dist(j, i) <= r : j => j === i || dist(j, i) === 1 && !!stepTo(WC.fl, j, dirTo(j, i)); /* r＝0：壁ごしでなく、じかに手の届くマス */ if (at(u.i)) return null; const v = u.side === 'mima' ? new Set([...av, ...wnDetour(st, u, i)]) : av, gl = (f, j) => f === WC.fl && at(j) && free(j), pa = v.size ? bfsAv(st, u, gl, v) : null, pb = pa ? bfs(st, u, gl) : null, p = walkPlan(st, u, gl, pa && !(pb && pa.length > pb.length + 8) ? v : null, [], max); /* v844：よける道が9マス以上遠回りなら、まっすぐ行く */ return p.length ? p : null; }, K = Fo.map(w => { if (V.has(w.id)) return { w, i: w.i, v: 1 }; const l = st.last[u.side + w.id]; return l && !l.gone && !l.cold && l.i >= 0 && !l.vague ? { w, i: l.i, v: 0 } : null; }).filter(Boolean).sort((a, b) => dist(a.i, u.i) - dist(b.i, u.i) || a.w.id - b.w.id), n = K.find(k => k.v);
    if (u.side === 'mima') { const c0 = S.by != null ? st.units[S.by] : null, c = c0 && c0.side === 'mima' ? c0 : null;
      if (c === u) { if (Fo.some(w => V.has(w.id) && dist(w.i, u.i) === 1 && frontArc(u, w))) return null; const gl = (f, i) => f === WC.fl && NG_OUT.includes(HXI[WC.fl][i].name) && free(i), v = new Set(M.filter(w => w !== u && dist(w.i, u.i) <= 2).map(w => w.fl * N + w.i)), pa = bfsAv(st, u, gl, v), pb = pa && bfs(st, u, gl), p = walkPlan(st, u, gl, pa && !(pb && pa.length > pb.length + 8) ? v : null); return p.length ? p : null; }
      const B0 = S.box.filter(b => !b.op), sgOK = p => canAdd(st, u, p, { c: 'saga' }), dup = M.some(w => w !== u && w.id < u.id && !(w.delay > 1) && wnBox(st, w, w) && wnBox(st, w, w) === wnBox(st, u, u));
      if (!u.hang && !(n && dist(n.i, u.i) <= 1) && !dup && sgOK([])) return [{ c: 'saga' }]; // v844：米びつ（落ちた金）に手が届き、すぐそばに敵がいなければ、先に探す
      if (!u.hang && !u.lead && n && dist(n.i, u.i) >= 2 && dist(n.i, u.i) <= 3) for (const b of B0.slice().sort((a, b) => dist(a.i, u.i) - dist(b.i, u.i))) { if (dist(b.i, u.i) >= dist(n.i, u.i)) break; const p = go(b.i, 0, 2); if (p && sgOK(p)) return p.concat([{ c: 'saga' }]); } // v844：敵より近い米びつを、この巡のうちに開けられるなら、開ける
      if (u.lead && M.length > 1 && !c && n && dist(n.i, u.i) === 3) { const p = faceTo(st, u, [], n.i), g = { c: u.stance === '下段' ? 'parry' : 'block' }; while (p.length < 4 && canAdd(st, u, p, g)) p.push(Object.assign({}, g)); return fin(p); } // v844：黒岩は、自分からは詰めない
      const hold = i => { const p = faceTo(st, u, [], i), g = { c: u.stance === '下段' ? 'parry' : 'block' }; while (p.length < 4 && canAdd(st, u, p, g)) p.push(Object.assign({}, g)); return fin(p); }, nb = (f, j) => (fl, i) => fl === WC.fl && free(i) && dist(i, j) === 1 && !!stepTo(WC.fl, i, dirTo(i, j));
      if (S.pz && !u.lead && !u.hang && !(n && dist(n.i, u.i) <= 2)) { const f = K.find(k => k.w.id === S.pz.f), t = f ? f.i : st.units[S.pz.f] && st.last['mima' + S.pz.f] ? st.last['mima' + S.pz.f].i : -1; // v905：2組に分かれて挟む
        if (t >= 0) { const AV = new Set(S.pz.av.concat(M.filter(w => w !== u).map(w => w.i)).filter(i => i !== u.i).map(i => WC.fl * N + i)), rest = w => { const q = bfsAv(st, w, (fl, i) => fl === WC.fl && dist(i, t) === 1 && !!stepTo(WC.fl, i, dirTo(i, t)), AV); return q ? q.length : 99; };
          if (S.pz.fk.includes(u.id)) { const q = bfsAv(st, u, nb(0, t), AV), p = q ? walkPlan(st, u, nb(0, t), AV) : []; if (p.length) return p; }
          else if (st.turn - S.pz.t <= 5 && S.pz.fk.some(i => { const w = st.units[i]; return alive(w) && !w.hang && rest(w) > 5 && rest(w) < 99; })) return hold(n ? n.i : t); } }
      if (n && !u.lead && !u.hang && dist(n.i, u.i) > 2 && M.some(w => w !== u && dist(w.i, n.i) <= 2)) { const al = new Set(M.filter(w => w !== u).map(w => w.i)), p0 = bfs(st, u, nb(0, n.i)); // v905：前の人で口がふさがっていたら、後ろで待たずに別の口へ
        if (!p0 || p0.slice(1).some(t => al.has(t[1]))) { const AV = new Set([...al].map(i => WC.fl * N + i)), q = bfsAv(st, u, nb(0, n.i), AV); if (q && q.length <= (p0 ? p0.length : 6) + 24) { const p = walkPlan(st, u, nb(0, n.i), AV); if (p.length) return p; } } }
      if (n && dist(n.i, u.i) <= (u.lead ? 2 : 3)) return null;
      if (u.hang || u.delay >= 4) return fin([]); const h = M.find(w => w !== u && w.hang); if (h && !u.lead && dist(h.i, u.i) <= 8 && M.filter(w => w !== h && !w.lead).sort((a, b) => dist(a.i, h.i) - dist(b.i, h.i) || a.id - b.id)[0] === u) { const p = go(h.i, 1); if (p) return p; }
      if (u.lead && st.turn < 10 && M.length > 3) return fin(faceTo(st, u, [], n ? n.i : L2I('AJ11'))); // 黒岩は、10巡目までは表の通りで待つ
      if (S.at != null && M.filter(w => !w.lead).sort((a, b) => dist(a.i, S.at) - dist(b.i, S.at) || a.id - b.id).slice(0, 2).includes(u)) { if (canAdd(st, u, [], { c: 'saga' })) return [{ c: 'saga' }]; const p = go(S.at, 0); if (p) return p; }
      if (c) { const X = ngExits(), xd = i => X.has(i) ? X.get(i) : 99, P = new Set((bfs(st, c, (f, i) => f === WC.fl && NG_OUT.includes(HXI[WC.fl][i].name)) || []).slice(1, 9).map(t => t[1])); // 金を持った人の行く先をふさがない：出口に近い側にいる人は、先に立って4マス先まで出る（せまい戸口で詰まったため）
        if (P.has(u.i) || xd(u.i) < xd(c.i)) { const at = i => i !== u.i && free(i) && xd(i) <= Math.max(0, xd(c.i) - 4) && xd(i) < xd(u.i), p = P.has(u.i) || xd(u.i) > xd(c.i) - 4 ? walkPlan(st, u, (f, i) => f === WC.fl && at(i), new Set(M.filter(w => w !== u).map(w => w.fl * N + w.i)), [], 4) : []; return p.length ? p : fin(faceTo(st, u, [], n ? n.i : L2I('AI11'))); }
        const p = go(c.i, 2); return p || fin([]); }
      if (S.got && S.at == null && !u.lead) { // v904：金は用心棒の手に。見えている持ち主 → 金の音 → いちばん近い敵 → 最後に見た所と米びつの家を探す
        const kl = Fo.map(w => ({ w, l: st.last['mima' + w.id] })).filter(k => k.l && k.l.kin && !k.l.gone && k.l.i >= 0 && st.turn - (k.l.t || 0) <= 3).sort((a, b) => (b.l.t || 0) - (a.l.t || 0) || a.w.id - b.w.id)[0];
        const near = i => [...Array(N).keys()].filter(j => HXI[WC.fl][j].walk && inFl(WC.fl, j) && dist(i, j) <= 2).sort((a, b) => dist(a, i) - dist(b, i) || a - b)[0], T = [c0 ? c0.i : -1, kl ? near(kl.l.i) : -1, K.length ? K[0].i : -1].filter(i => i >= 0);
        for (const i of T) { const p = go(i, dist(i, u.i) > 2 && i !== (c0 && c0.i) ? 1 : 0); if (p) return p; }
        const H = [S.lk].concat(S.box.map(b => b.i)).filter(i => i != null), p = H.length && go(H[(u.id + Math.floor(st.turn / 3)) % H.length], 1); return p || fin(faceTo(st, u, [], n ? n.i : L2I('W14'))); }
      if (u.lead && M.length > 1) { const f = M.filter(w => w !== u).sort((a, b) => dist(a.i, u.i) - dist(b.i, u.i) || a.id - b.id)[0], p = n && dist(n.i, u.i) <= 5 ? null : go(f.i, 3); return p || fin(faceTo(st, u, [], n ? n.i : f.i)); } // v844：黒岩は手下の3マス後ろから付いていき、米びつは手下に任せる
      const B = B0; if (B.length) { const W = M.filter(w => !w.lead || M.length === 1), k = Math.floor(W.indexOf(u) / 2) + (u.alt || 0), b = B[Math.max(0, k) % B.length]; if (canAdd(st, u, [], { c: 'saga' })) return M.some(w => w !== u && w.id < u.id && !(w.delay > 1) && wnBox(st, w, w) && wnBox(st, w, w) === wnBox(st, u, u)) ? fin(faceTo(st, u, [], n ? n.i : L2I('Z11'))) : [{ c: 'saga' }];
        const p = go(b.i, 0); if (p) { if (p.length < 4) { const s = applyPlan(st, u, p); if (s && s.ok !== false && canAdd(st, u, p, { c: 'saga' })) p.push({ c: 'saga' }); } return p; } }
      if (K.length) { const p = go(K[0].i, 0); if (p) return p; } return null; }
    // 用心棒
    const mk = S.tr.maki, pull = mk && !mk.dn && canAdd(st, u, [], { c: 'hiku' }) && K.some(k => k.v && wnFall(mk.i).includes(k.i)) && !M.some(w => wnFall(mk.i).includes(w.i)) && M.filter(w => dist(w.i, mk.i) <= 4).sort((a, b) => a.id - b.id)[0] === u; if (pull) return fin([{ c: 'hiku' }]);
    if (n && dist(n.i, u.i) <= 2) return null; const cr0 = S.by != null ? st.units[S.by] : null, cr = cr0 && cr0.side === 'mima' ? cr0 : null; // cr＝金を持って逃げる浪人
    if (cr0 && !cr) { const g = { c: 'block' }, hold = i => { const p = i >= 0 ? faceTo(st, u, [], i) : []; while (p.length < 4 && canAdd(st, u, p, g)) p.push(Object.assign({}, g)); return fin(p); }, inn = i => ['tatami', 'doma', 'wood'].includes(HXI[WC.fl][i].area); // v904：金を持った人は、近くの家の中で待って受ける（動くと金の音がする）。ほかの人は2マス以内に付く
      if (cr0 === u) { if (!inn(u.i) && !(n && dist(n.i, u.i) <= 5)) { const D = floodD(WC.fl, [u.i], 20), b = [...D.keys()].filter(i => inn(i) && free(i) && !av.has(WC.fl * N + i)).sort((a, b) => D.get(a) - D.get(b) || a - b)[0], p = b != null ? walkPlan(st, u, (f, i) => f === WC.fl && i === b, av) : []; if (p.length) return p; } return K.length && dist(K[0].i, u.i) <= 7 ? hold(K[0].i) : fin([]); }
      const p = go(cr0.i, 2); if (p) return p; return n && dist(n.i, u.i) <= 4 ? null : K.length && dist(K[0].i, u.i) <= 7 ? hold(K[0].i) : fin([]); }
    const caught = K.find(k => (k.w.delay >= 2 || k.w.hang) && dist(k.i, u.i) <= 8);
    if (caught) { if (dist(caught.i, u.i) <= 2 && caught.v) return null; const p = go(caught.i, 0); if (p) return p; }
    if (cr) { const kc = K.find(k => k.w === cr), G0 = L2I(kc && dist(kc.i, L2I('E28')) < dist(kc.i, L2I('AJ11')) ? 'F28' : 'AI11') /* 金を持った人に近い方の木戸 */, near = M.slice().sort((a, b) => dist(a.i, G0) - dist(b.i, G0) || a.id - b.id)[0], p = near === u ? go(G0, 1) : go((K.find(k => k.w === cr) || { i: G0 }).i, 1); return p || (n ? null : fin(faceTo(st, u, [], cr.i))); }
    { const Dm = floodD(WC.fl, [u.i], 24), G = S.box.find(b => b.c === 'kin' && !b.op), wd = (i, j) => (floodD(WC.fl, [i], 40).get(j) ?? 99); // v905：斬り合っている仲間に加勢する。まだ金が米びつにあれば、いちばん近い1人だけは残る（金の家が襲われているときは、みな行く）
      const T = M.filter(w => w !== u).map(w => { const f = K.filter(k => k.v && dist(k.i, w.i) <= 2 && wd(w.i, k.i) <= 3).sort((a, b) => dist(a.i, w.i) - dist(b.i, w.i) || a.w.id - b.w.id)[0]; return f && Dm.has(w.i) ? { w, f, d: Dm.get(w.i) } : null; }).filter(Boolean).sort((a, b) => a.d - b.d || a.w.id - b.w.id)[0];
      if (T && !u.hang) { const keep = G && M.length > 1 && M.slice().sort((a, b) => wd(a.i, G.i) - wd(b.i, G.i) || a.id - b.id)[0] === u && wd(T.f.i, G.i) > 6; if (!keep) { const p = go(T.f.i, 0) || go(T.w.i, 2); if (p) return p; } } }
    if (S.at != null) { const D = floodD(WC.fl, [S.at], 60), w = M.filter(w => !w.hang && !(lagOf(w) >= 3)).sort((a, b) => (D.get(a.i) ?? 99) - (D.get(b.i) ?? 99) || a.id - b.id)[0]; if (w === u) { if (canAdd(st, u, [], { c: 'saga' })) return [{ c: 'saga' }]; const p = go(S.at, 0); if (p) { if (p.length < 4 && canAdd(st, u, p, { c: 'saga' })) p.push({ c: 'saga' }); return p; } } const p = go(S.at, 1); return p || (n ? null : fin([])); } // v904：いちばん近い人が拾う
    if (n && dist(n.i, u.i) <= 4 && !u.lead) return null; return fin(K.length ? faceTo(st, u, [], K[0].i) : []); }
  // ---- 二つの一家の提灯と AI（v825） ----
  const CH_RM = { tosa: '茶屋三', mima: '土蔵の賭場' }, CH_NM = { tosa: '名張屋', mima: '会津小鉄' }, _chz = {};
  const chZone = sd => _chz[sd] || (_chz[sd] = new Set([...Array(N).keys()].filter(i => HXI[4][i] && HXI[4][i].walk && inFl(4, i) && HXI[4][i].name === CH_RM[sd])));
  // 巡の終わり：陣地に敵だけがいると灯が消え（1）、つぎの巡の終わりも敵だけなら掛け替えられる（2）。味方がいれば、またともる。だれもいなければ、ともっている
  function chTick(st, say) { for (const sd of ['tosa', 'mima']) { const Z = chZone(sd), I = st.units.filter(u => alive(u) && u.fl === 4 && Z.has(u.i)), own = I.some(u => u.side === sd), foe = I.some(u => u.side !== sd), o = st.ch[sd], n = foe && !own ? o + 1 : 0; st.ch[sd] = n; if (n === o) continue;
      say(n === 1 ? `${CH_NM[sd]}の提灯の灯が消えた（陣地に敵だけがいる）` : n >= 2 ? `${CH_NM[sd]}の提灯が掛け替えられた` : `${CH_NM[sd]}の提灯に、また灯がともった`, 5, 'info'); } }
  // 目的地へ、外では走りながら歩く
  function chWalk(st, u, goal, avoid) { const plan = [];
    for (let n = 0; n < 8 && planTime(plan) < TEMAX; n++) { const s = applyPlan(st, u, plan); if (s.ok === false || goal(s.fl, s.i)) break; const sim = Object.assign({}, u, { fl: s.fl, i: s.i, dir: s.dir }), near2 = st.units.filter(w => w !== u && alive(w) && w.side === u.side && w.fl === s.fl && dist(w.i, s.i) <= 2).map(w => w.fl * N + w.i); let path = (avoid && bfsAv(st, sim, goal, avoid)) || bfs(st, sim, goal); if (!path || path.length < 2) break;
      if (near2.includes(path[1][0] * N + path[1][1])) path = (avoid && bfsAv(st, sim, goal, new Set([...avoid, ...near2]))) || bfsAv(st, sim, goal, new Set(near2)) || path; // 仲間が前をふさいでいたら、よけて通る（すれちがえずに止まらない）
      if (path.length > 2 && plan.length && plan[plan.length - 1].c === 'fwd') { const run = ['l', 'r'].map(x => ({ c: 'run', s: x })).find(a => { if (!canAdd(st, u, plan, a)) return false; const t = applyPlan(st, u, plan.concat([a])); return t.ok !== false && t.i === path[2][1]; }); if (run) { plan.push(run); continue; } }
      const ni = path[1][1], d = dirTo(s.i, ni), sd = d === s.dir ? 'l' : d === (s.dir + 1) % 6 ? 'r' : null;
      if (sd) { const a = { c: 'fwd', s: sd }; if (occupied(st, path[1][0], ni, u) || !canAdd(st, u, plan, a)) { if (!occupied(st, path[1][0], ni, u) && canAdd(st, u, plan, { c: 'open' })) { plan.push({ c: 'open' }); continue; } plan.push({ c: 'wait' }); continue; } plan.push(a); continue; }
      const r1 = (d - s.dir + 6) % 6, r2 = (d + 5 - s.dir + 6) % 6, rot = x => Math.min(x, 6 - x), rel = rot(r1) <= rot(r2) ? r1 : r2, tc = rel === 3 ? { c: 'about' } : { c: rel < 3 ? 'tr' : 'tl' }; if (!canAdd(st, u, plan, tc)) break; plan.push(tc); }
    return plan; }
  // v890（ダルマさん 2026-12-30 19:34「実施」。対局 20261230-174614：5人がまとまらず、1人ずつ倒れた）
  // chBack＝陣地の外で、味方が近くにいないまま敵2人以上に寄られたら、前を向いたまま味方か陣地の方へ下がり、受ける
  function chBack(st, u, F, M, Z) { if (u.lead || Z.has(u.i)) return null; const D = floodD(u.fl, [u.i], 4), wk = w => D.has(w.i) ? D.get(w.i) : 99, near = F.filter(w => wk(w) <= 3); if (near.length < 2 || M.some(w => w !== u && wk(w) <= 3)) return null;
    if (near.some(w => dist(w.i, u.i) === 1 && (w.life <= 2 || lagOf(w) >= 2))) return null; // あと少しで倒せる・相手が動けない
    const H = floodD(u.fl, [...Z], 60), al = M.filter(w => w !== u && !w.lead).map(w => w.i), A = al.length ? floodD(u.fl, al, 60) : new Map(), sc = i => Math.min(H.has(i) ? H.get(i) : 99, A.has(i) ? A.get(i) + 1 : 99), gap = i => Math.min(...near.map(w => dist(w.i, i))), plan = [];
    for (let k = 0; k < 2; k++) { const s = applyPlan(st, u, plan), c = ['l', 'r'].map(x => ({ c: 'back', s: x })).filter(a => canAdd(st, u, plan, a)).map(a => ({ a, e: applyPlan(st, u, plan.concat([a])) })).filter(o => o.e.ok !== false && !occupied(st, u.fl, o.e.i, u) && sc(o.e.i) < sc(s.i) && gap(o.e.i) >= gap(s.i)).sort((x, y) => sc(x.e.i) - sc(y.e.i) || gap(y.e.i) - gap(x.e.i))[0]; if (!c) break; plan.push(c.a); }
    if (!plan.length) return null; const g = { c: u.stance === '下段' ? 'parry' : 'block' }; while (plan.length < 6 && canAdd(st, u, plan, g)) plan.push(Object.assign({}, g)); return plan; }
  // chHelp＝歩いて6マス以内の味方が斬り合っていたら、回り道をやめて加勢する。その敵のそばへ行けなければ、敵の方を向いて控える
  function chHelp(st, u, F, M) { const D = floodD(u.fl, [u.i], 8), wk = i => D.has(i) ? D.get(i) : 99, hot = []; for (const w of M) { if (w === u || wk(w.i) > 6) continue; const R = floodD(u.fl, [w.i], 2); for (const f of F) if (R.has(f.i) && !hot.includes(f)) hot.push(f); } if (!hot.length) return null;
    hot.sort((a, b) => wk(a.i) - wk(b.i) || a.id - b.id); const T = new Set(hot.flatMap(f => [0, 1, 2, 3, 4, 5].map(d => stepTo(u.fl, f.i, d)).filter(t => t && t[0] === u.fl && cutOK(u.fl, f.i, t[1]) && !occupied(st, u.fl, t[1], u) && wk(t[1]) <= 8).map(t => t[1])));
    if (T.size && !T.has(u.i)) { const p = chWalk(st, u, (fl, i) => fl === u.fl && T.has(i)); if (p.some(a => MOVEC.has(a.c))) return p; }
    const p = faceTo(st, u, [], hot[0].i), g = { c: u.stance === '下段' ? 'parry' : 'block' }; while (p.length < 4 && canAdd(st, u, p, g)) p.push(Object.assign({}, g)); return p.length ? p : null; }
  // chKeep＝陣地の中で、敵の姿か音が8マス以内（2巡のうち）なら、来る道の方を向いて受けて待つ
  function chKeep(st, u, V) { const K = st.units.filter(w => w.side !== u.side && alive(w)).map(w => { if (V.has(w.id)) return w.fl === u.fl ? w.i : -1; const l = st.last[u.side + w.id]; return l && !l.gone && !l.cold && l.fl === u.fl && l.i >= 0 && st.turn - (l.t || 0) <= 2 ? l.i : -1; }).filter(i => i >= 0 && dist(i, u.i) <= 8).sort((a, b) => dist(a, u.i) - dist(b, u.i) || a - b); if (!K.length) return null;
    const P = floodD(u.fl, [K[0]], 24); let at = K[0], b = 1e9; for (const [i, n] of floodD(u.fl, [u.i], 3)) if (n && P.has(i) && (P.get(i) < b || (P.get(i) === b && i < at))) { b = P.get(i); at = i; }
    const p = faceTo(st, u, [], at), g = { c: u.stance === '下段' ? 'parry' : 'block' }; while (p.length < 4 && canAdd(st, u, p, g)) p.push(Object.assign({}, g)); return p.length ? p : null; }
  // AI（どちらの側も）：親分と1〜2人が陣地に残り、ほかは二手に分かれて相手の陣地へ。灯が消えたら近い2人が戻る。相手の陣地に敵がいなければ居座る。null＝ふつうの AI（斬り合い）
  function chPlan(st, u) { if (st.kind !== 'futatsu' || !st.ch || !alive(u) || u.fl !== 4) return null; const sd = u.side, op = sd === 'tosa' ? 'mima' : 'tosa', Z = chZone(sd), X = chZone(op), V = visibleTo(st, sd), M = st.units.filter(w => w.side === sd && alive(w));
    const F = st.units.filter(w => w.side === op && alive(w) && V.has(w.id)).sort((a, b) => dist(a.i, u.i) - dist(b.i, u.i) || a.id - b.id), n = F[0], nd = n ? dist(n.i, u.i) : 99, home = Z.has(u.i), free = i => !occupied(st, 4, i, u);
    const R0 = st.units.filter(w => w.side === sd && !w.lead), h = (Math.floor((st.seed || 0) / 7) + (sd === 'tosa' ? 0 : 3)) % 60, ord = R0.map((_, k) => R0[(k + h) % R0.length]).filter(alive), en = st.units.filter(w => w.side === op && alive(w)).length, lose = M.length < en /* v890：人数で負けたら、残りは全員で陣地を守る */, late = st.turn >= 14 && !lose, g = lose ? ord.length : late ? 0 /* 14巡目から、人数で負けていなければ、守りの人も攻めに出る */ : ord.length >= 4 ? 1 + (h % 3 === 0 ? 1 : 0) : ord.length === 3 ? 1 : 0, D = ord.slice(0, g), def = u.lead || D.includes(u);
    const stand = look => { const p = look != null ? faceTo(st, u, [], look) : []; while (p.length < 6 && canAdd(st, u, p, { c: 'wait' })) p.push({ c: 'wait' }); return p.length ? p : null; }, ok = p => p.length ? p : null;
    const inZ = F.filter(w => Z.has(w.i)), own = M.some(w => Z.has(w.i)), far = w => dist(w.i, [...Z][Z.size >> 1]);
    { const p = chBack(st, u, F, M, Z); if (p) return p; }
    if (n && nd <= (def ? 2 : 3)) return null;
    if (home && inZ.length) return null;
    if (!home && (st.ch[sd] === 1 || (inZ.length && !own)) && M.slice().sort((a, b) => far(a) - far(b) || a.id - b.id).slice(0, 2).includes(u)) { const p = ok(chWalk(st, u, (fl, i) => Z.has(i) && free(i))); if (p) return p; }
    if (def) { if (!home) { const p = ok(chWalk(st, u, (fl, i) => Z.has(i) && free(i))); if (p) return p; } return chKeep(st, u, V) || stand(n ? n.i : L2I(sd === 'tosa' ? 'AK18' : D.indexOf(u) === 0 ? 'AU8' : 'AM8')); }
    if (X.has(u.i)) { const e = F.filter(w => X.has(w.i)); return e.length ? null : stand(n ? n.i : null); }
    { const p = chHelp(st, u, F, M); if (p) return p; }
    const A = ord.slice(g), side2 = A.indexOf(u) % 2 === 1, nm = sd === 'tosa' ? ['AN8', 'AN9', 'AM9', 'AM10'].map(L2I) : [...Array(N).keys()].filter(i => HXI[4][i] && ['茶屋三の台所', '茶屋三の前土間'].includes(HXI[4][i].name)), av = side2 ? new Set(nm.map(i => 4 * N + i)) : null;
    const mid = [...X][X.size >> 1], dx = w => dist(w.i, mid), O2 = A.filter(w => w !== u); // 1人ずつ踏み込まない：近くで、ほかの攻め手がそろうのを待つ
    if (dx(u) <= 8 && (st.turn < 10 || (late && st.turn < 19)) && !A.some(w => X.has(w.i)) && O2.some(w => dx(w) > 10)) return stand(n ? n.i : mid);
    return ok(chWalk(st, u, (fl, i) => X.has(i) && free(i), av)); }
  // v956（ダルマさん 2027-01-02 00:19「ok」。クロードが両方の側で指した：芹沢が1人で店の外へ出た・力士がばらばらに入って入口で詰まった）：大坂の力士乱闘の AI。null＝ふつうの AI（斬り合い）
  // 浪士組＝畳の部屋の奥に5人で固まって待つ（芹沢はいちばん奥）。力士＝台所の組と表の組に分かれ、そろってから同じ巡に踏み込む
  const RK_POST = [{ 芹沢: 'AN23', 沖田: 'AM22', 山南: 'AN21' }, { 芹沢: 'AO22', 沖田: 'AN22', 山南: 'AN21' }], RK_K = ['AG21', 'AG22', 'AG23', 'AG20'], RK_D = ['AK18', 'AJ17', 'AK17', 'AL17'];
  const rkIn = i => i >= 0 && HXI[4][i] && /^茶屋三(の前土間|の縁側)?$/.test(HXI[4][i].name), _rkD = {}, rkD = L => _rkD[L.join()] || (_rkD[L.join()] = floodD(4, L.map(L2I), 90));
  function rkPlan(st, u) { if (st.kind !== 'rikishi' || !alive(u) || u.fl !== 4) return null; const V = visibleTo(st, u.side), M = st.units.filter(w => w.side === u.side && alive(w)), F = st.units.filter(w => w.side !== u.side && alive(w) && V.has(w.id)), D0 = floodD(4, [u.i], 30), wk = i => D0.has(i) ? D0.get(i) : 99;
    const fin = p => { for (const c of ['block', 'parry', 'wait']) while (p.length < 4 && canAdd(st, u, p, { c })) p.push({ c }); return p.length ? p : null; }, near = F.slice().sort((a, b) => wk(a.i) - wk(b.i) || a.id - b.id)[0];
    if (near && wk(near.i) <= 3) return null;
    if (u.side === 'tosa') { const P = RK_POST[(st.seed || 0) % RK_POST.length], g = L2I(P[u.short]), hot = F.slice().sort((a, b) => wk(a.i) - wk(b.i) || a.id - b.id)[0];
      if (!u.lead && hot && M.some(w => w !== u && dist(w.i, hot.i) <= 2) && wk(hot.i) <= 6) return null; // 仲間が斬り合っていれば加勢する
      const p = u.i === g ? [] : chWalk(st, u, (f, i) => f === 4 && (i === g || dist(i, g) <= 1 && HXI[4][i].name === '茶屋三' && !!occupied(st, 4, g, u) && !occupied(st, 4, i, u)));
      const K = near ? [near.i] : st.units.filter(w => w.side !== 'tosa' && alive(w)).map(w => st.last['tosa' + w.id]).filter(l => l && !l.gone && !l.cold && l.fl === 4 && l.i >= 0 && rkIn(l.i) && st.turn - (l.t || 0) <= 2).map(l => l.i).sort((a, b) => dist(a, u.i) - dist(b, u.i) || a - b); return fin(faceTo(st, u, p, K.length ? K[0] : L2I('AK22'))); }
    const dk = rkD(RK_K), dd = rkD(RK_D), at = (D, i) => D.has(i) ? D.get(i) : 60, A = [], B = []; for (const w of M.slice().sort((a, b) => Math.min(at(dk, a.i), at(dd, a.i)) - Math.min(at(dk, b.i), at(dd, b.i)) || a.id - b.id)) { const k = at(dk, w.i) <= at(dd, w.i) + 3; (k && A.length < 4 || B.length >= 4 ? A : B).push(w); } // 近い人から、近い方の組へ（4人まで）
    const mine = A.includes(u) ? A : B, D = mine === A ? dk : dd, C = (mine === A ? RK_K : RK_D).map(L2I), late = A.filter(w => at(dk, w.i) > 1).length + B.filter(w => at(dd, w.i) > 1).length;
    const go = st.turn >= 8 || M.some(w => rkIn(w.i)) || F.some(f => M.some(w => dist(f.i, w.i) <= 5)) || late <= (st.turn >= 6 ? 1 : 0);
    if (!go) { if (C.includes(u.i)) return fin(faceTo(st, u, [], L2I('AK22'))); const p = chWalk(st, u, (f, i) => f === 4 && C.includes(i) && !occupied(st, 4, i, u)); return fin(p.length ? p : []); }
    const L = near ? [near.i] : st.units.filter(w => w.side === 'tosa' && alive(w)).map(w => st.last['mima' + w.id]).filter(l => l && !l.gone && !l.cold && !l.vague && l.fl === 4 && l.i >= 0).map(l => l.i).sort((a, b) => wk(a) - wk(b) || a - b), tg = L.length ? L[0] : L2I('AM22'), T = floodD(4, [tg], 30);
    if (!near && at(T, u.i) <= 1) return null; const used = new Set(M.filter(w => w !== u).map(w => 4 * N + w.i)), ok = (f, i) => f === 4 && at(T, i) >= 1 && at(T, i) <= Math.min(3, at(T, u.i) - 1) && rkIn(i) && !occupied(st, 4, i, u); // 仲間をよけて、別の口からでも回る
    const p = chWalk(st, u, ok, bfsAv(st, u, ok, used) ? used : null); return p.length ? fin(faceTo(st, u, p, tg)) : null; }
  // v959（ダルマさん 2027-01-02 11:12「実施」。クロードが両方の側で指した：刺客が1巡目から潜む所を出て、持ち場で立ったまま1人ずつ倒れた）：本間精一郎暗殺の刺客の AI。null＝ふつうの AI（斬り合い）
  // 追う4人（新兵衛・以蔵・平井・島村）は、潜む所で待ち、本間が近づいたら2人以上で出る。見失ったら抜け道の口を見張る。弘瀬・田辺は四条通の手前に残る。本間の場所は、見えたか聞こえた所だけを使う
  const HM_S = { 5: 'BB16', 6: 'BB17' }, HM_K = { 5: 'BD28', 6: 'BB17' }, HM_Wt = { 5: 'BD4', 6: 'BD5' }, HM_LOST = { 1: ['BA20', 'BA24'], 2: ['AC20', 'AC24'], 3: ['U12', 'U15'], 4: ['AW5', 'AS5'] }, HM_AMB = { 1: 'AK16', 2: 'AC17', 3: 'U15', 4: 'U15' }, _hmD = {}, hmD = L => _hmD[L.join()] || (_hmD[L.join()] = floodD(4, L.map(L2I), 99));
  // v961：st.last には「いつ見たか」が入らないので、見た所は st.hm に覚える（see＝刺客が本間を、sk＝本間が刺客を。相手の側・クロードには渡さない）。vg＝気配（小石かもしれない）
  // v972（ダルマさん 2027-01-02 19:52「ア イ OK」）：本間を見失ったら、2人1組（平井と以蔵。倒れていれば次の人）で、最後に見聞きした所から順に探して回る。HM_SP＝のぞく所、S.wp＝刺客がのぞいた巡（刺客だけの覚え書き。本間の側・クロードには渡さない）
  const HM_SP = ['C17', 'F5', 'K5', 'H11', 'I19', 'N21', 'G27', 'P27', 'V3', 'AA11', 'X21', 'Y27', 'AG4', 'AG9', 'AF22', 'AL21', 'AH27', 'AS4', 'AU9', 'AS27', 'AX21'], hmSp3 = {}, hmNear = i => hmSp3[i] || (hmSp3[i] = floodD(4, [i], 2));
  // v977（ダルマさん 2027-01-02 21:41・赤枠と青線の写真）：始める前に置ける所。v979（23:27）から、本間＝置屋の中だけ（HM_ZO。裏庭は外。HM_ZN は本間の AI が隠れる北の4軒）、刺客＝旅籠の北の路地（U の段）から南のどこでも（川・舟・脱出のマスは外）
  const HM_ZN = ['賭場の前土間', '賭場', '賭場の縁側', '茶屋一の台所', '茶屋一の前土間', '茶屋一', '茶屋一の縁側', '置屋 店の間', '置屋 六畳', '置屋の通り土間'], HM_Z = f => { const o = []; for (let i = 0; i < N; i++) if (HXI[4][i] && HXI[4][i].walk && inFl(4, i) && f(HXI[4][i], i)) o.push(i); return o; }, HM_ZO = HM_ZN.filter(n => /^置屋/.test(n)), HM_ZT = () => HM_Z(h => HM_ZO.includes(h.name)), HM_ZM = () => HM_Z((h, i) => Math.floor(i / COLS) >= 20 && !/^(浅瀬|高瀬川|高瀬舟)$/.test(h.name) && !honmaExit(i));
  // 刺客の AI の置き方（毎回くじ）：通りで挟む・河原を見張る・河原へ前に出る・木屋町通を見張る。「置く所>見る所」。見る所は st.hm.amb に覚える（本間の側には渡さない）
  const HM_SET = [{ 1: 'AK13>AK16', 2: 'AC21>AC17', 3: 'U11>U15', 4: 'U10>U15' }, { 1: 'AC25>AC27', 2: 'AC22>AC25', 3: 'U11>U15', 4: 'U10>U15' }, { 1: 'V26>T26', 2: 'V27>T27', 3: 'U12>U15', 4: 'U11>U15' }, { 1: 'AK13>AK16', 2: 'AC21>AC17', 3: 'U8>U6', 4: 'U9>U6' }];
  function hmSet(st, R) { const P = HM_SET[Math.floor(R() * HM_SET.length)]; st.hm = Object.assign({}, st.hm, { amb: {} }); for (const k in P) { const [a, b] = P[k].split('>').map(L2I), u = st.units[k]; u.i = a; u.dir = angVert(a, b); st.hm.amb[k] = b; } }
  function hmDeploy(st, R) { const u = st.units[0], g = HM_ZO.filter(n => !/通り土間/.test(n)), nm = g[Math.floor(R() * g.length)], Z = HM_Z(h => h.name === nm); u.i = Z[Math.floor(R() * Z.length)]; const s = L2I('I16'); u.dir = angVert(u.i, s); } // 本間の AI：部屋を1つ選び、通りの方を向く
  function hmHunt(st, u, M, k, go, look) { const P = [3, 2, 4, 1].map(id => M.find(w => w.id === id)).filter(Boolean).slice(0, 2); if (!P.includes(u)) return null; const W = (st.hm || {}).wp || {}, b = k.i >= 0 ? k.i : L2I('I16'), t0 = k.i >= 0 ? st.turn - k.age : 0, B = floodD(4, [b], 99), F = P.map(w => floodD(4, [w.i], 99)), at = (D, i) => D.has(i) ? D.get(i) : 99;
    const all = [b].concat(HM_SP.map(L2I)), far = i => at(B, i) <= 5 * (st.turn - t0) + 5, near = i => Math.max(...F.map(D => at(D, i))), L = all.filter(i => far(i) && !((W[i] || -1) > t0)).sort((x, y) => at(B, x) + .7 * near(x) - at(B, y) - .7 * near(y) || x - y), g = L.length ? L[0] : all.slice().sort((x, y) => (W[x] || 0) - (W[y] || 0) || near(x) - near(y) || x - y)[0];
    const G = floodD(4, [g], 99), mine = at(G, u.i), mate = P.find(w => w !== u); if (mate && at(G, mate.i) - mine > 4 && at(F[P.indexOf(mate)], u.i) > 3) return look([], g); // 先の人は、相方が追いつくまで待つ
    return go(i => at(G, i) <= (mate && at(G, mate.i) < mine ? 2 : 1), g); }
  function hmSeg(st) { const S = st.hm = st.hm || {}; S.see = S.see || {}; S.sk = S.sk || {}; S.wp = S.wp || {}; { const k = hmAt(st), Q = HM_SP.map(L2I); if (k.i >= 0) Q.push(k.i); for (const g of Q) if (st.units.some(w => w.side === 'mima' && alive(w) && w.fl === 4 && hmNear(g).has(w.i))) S.wp[g] = st.turn; } for (const id of visibleTo(st, 'mima')) S.see[id] = [st.units[id].i, st.turn]; for (const id of visibleTo(st, 'tosa')) S.sk[id] = [st.units[id].i, st.turn]; }
  const hmLast = (st, sd, id) => { const l = st.last[sd + id], m = ((st.hm || {})[sd === 'mima' ? 'see' : 'sk'] || {})[id], h = l && l.t != null && l.heard && !l.gone && l.fl === 4 && l.i >= 0 ? { i: l.i, age: st.turn - l.t, vg: !!l.vague } : null, e = m ? { i: m[0], age: st.turn - m[1] } : null; return h && (!e || h.age <= e.age) ? h : e; };
  const hmAt = st => { const h = st.units[0]; return visibleTo(st, 'mima').has(0) ? { i: h.i, age: 0 } : hmLast(st, 'mima', 0) || { i: -1, age: 99 }; };
  const hmWest = k => { if (k.i < 0 || k.age > 3 || k.vg) return false; /* 気配だけでは、四条通の手前を離れない */ const g = L => { const D = hmD(L); return D.has(k.i) ? D.get(k.i) : 99; }; return g(['BF3', 'BF4', 'BF5', 'BE1']) + 4 < g(['BE16', 'BE17', 'BE18', 'BE31']); };
  // v963（ダルマさん 2027-01-02 15:07「あ」・15:12「ok」）：河原から四条通へ石段で上がれる。本間が河原へ回ったのを見たら（聞いた場所でも。気配だけでは動かない）、弘瀬は石段の上（HM_K）で待つ
  const hmRiver = st => { const k = hmAt(st), m = ((st.hm || {}).see || {})[0], rv = i => i >= 0 && /^(河原|浅瀬|桟橋)$/.test(HXI[4][i].name); if (k.i >= 0 && !k.vg && k.age <= 8 && (!k.age && visibleTo(st, 'mima').has(0) || rv(k.i))) return rv(k.i); /* v979：音だけでは石段を離れない（ダルマさんの対局 20270102-231516 で、そばに落ちた小石の音に釣られて石段を空けた） */ return m && st.turn - m[1] <= 8 ? rv(m[0]) : st.turn >= 7; /* 7巡たっても行方が分からなければ、石段を見張る（水ぎわを走られると、だれにも見えずに橋へ抜けた） */ };
  // v965（ダルマさん 2027-01-02 16:39「実施」・ア）：仲間が近くに来るまで、1人で本間に近づかない（3局とも、先に倒れた1人は仲間より先に着いていた）。hmSolo＝本間から歩いて6マス以内の刺客が1人だけ。逃げ道まで8マス以内・本間が遅れているか傷が深いときは、1人でも行く
  const HM_OUT = ['BE16', 'BE17', 'BE18', 'BF3', 'BF4', 'BF5', 'BE1', 'BE31'];
  const hmSolo = st => { const k = hmAt(st), h = st.units[0]; if (k.i < 0 || !alive(h)) return false; const X = hmD(HM_OUT), D = floodD(4, [k.i], 6); return (X.has(k.i) ? X.get(k.i) : 99) > 8 && !(k.age === 0 && (lagOf(h) >= 2 || h.life <= 2)) && st.units.filter(w => w.side === 'mima' && alive(w) && D.has(w.i)).length < 2; };
  // 前を向いたまま、仲間の方へ2マスまで下がって受ける。下がれなければその場で受ける
  function hmBack(st, u, M, h) { const al = M.filter(w => w !== u && !HM_S[w.id]).map(w => w.i), A = al.length ? floodD(4, al, 60) : new Map(), sc = i => A.has(i) ? A.get(i) : 99, p = faceTo(st, u, [], h.i); for (let z = 0; z < 2; z++) { const s = applyPlan(st, u, p), c = ['l', 'r'].map(x => ({ c: 'back', s: x })).filter(a => canAdd(st, u, p, a)).map(a => ({ a, e: applyPlan(st, u, p.concat([a])) })).filter(o => o.e.ok !== false && o.e.i !== s.i && !occupied(st, 4, o.e.i, u) && dist(o.e.i, h.i) > dist(s.i, h.i)).sort((x, y) => sc(x.e.i) - sc(y.e.i) || x.e.i - y.e.i)[0]; if (!c) break; p.push(c.a); }
    const g = { c: u.stance === '下段' ? 'parry' : 'block' }; while (p.length < 4 && canAdd(st, u, p, g)) p.push(Object.assign({}, g)); return p.length ? p : null; }
  // ウ：木屋町通へ回ったのを見たら、見失っても5巡は弘瀬・田辺を西に残す（前は気配だけになるたびに戻った）
  const hmWestM = st => { const k = hmAt(st), m = ((st.hm || {}).see || {})[0]; if (k.i >= 0 && !k.vg && k.age <= 3) return hmWest(k); return !!m && st.turn - m[1] <= 5 && hmWest({ i: m[0], age: 0 }); };
  const hmWestE = st => { const m = ((st.hm || {}).see || {})[0]; return !!m && st.turn - m[1] <= 5 && hmWest({ i: m[0], age: 0 }); }; // 姿を見て、西へ回ったと分かっている
  const hmHold = st => { const r = hmRiver(st); return hmWestM(st) ? r && !hmWestE(st) ? { 5: HM_K[5], 6: HM_Wt[6] } : HM_Wt : r ? HM_K : HM_S; };
  function hmPlan(st, u) { if (u.side !== 'mima' || !alive(u) || u.fl !== 4 || !alive(st.units[0])) return null; const AMB = () => ((st.hm || {}).amb || {})[u.id] ?? L2I(HM_AMB[u.id]), LO = u.id === 1 && hmWestM(st) ? ['AZ5', 'AU5'] : HM_LOST[u.id]; /* v972：本間が木屋町通へ回っている間は、新兵衛も西へ（四条通を行ったり来たりしていた） */ const h = st.units[0], k = hmAt(st), M = st.units.filter(w => w.side === 'mima' && alive(w)), D = k.i >= 0 ? floodD(4, [k.i], 99) : new Map(), wk = w => D.has(w.i) ? D.get(w.i) : 99, row = i => Math.floor(i / COLS);
    const fin = p => { const g = { c: u.stance === '下段' ? 'parry' : 'block' }; while (p.length < 4 && canAdd(st, u, p, g)) p.push(Object.assign({}, g)); if (!p.length && canAdd(st, u, p, { c: 'wait' })) p.push({ c: 'wait' }); return p; }, look = (p, j) => fin(faceTo(st, u, p, j));
    const av = new Set(M.filter(w => w !== u).map(w => 4 * N + w.i)), go = (ok, j) => { const f = (fl, i) => fl === 4 && ok(i) && !occupied(st, 4, i, u), q = bfsAv(st, u, f, av), q0 = bfs(st, u, f), p = f(4, u.i) ? [] : chWalk(st, u, f, q && q0 && q.length <= q0.length + 5 ? av : null); return look(p, j); } /* 仲間をよけて遠回りしすぎない */, to = (t, j) => go(i => i === L2I(t), j);
    const mate = n => M.some(w => w !== u && wk(w) <= n);
    const solo = hmSolo(st); if (solo && !HM_S[u.id] && (!k.age || k.age <= 1 && !k.vg) && wk(u) <= 4) return wk(u) <= 1 ? null : hmBack(st, u, M, { i: k.i }); /* 見えていなくても、場所まで聞こえていれば */
    // v972：本間の道の先にいる人。4マス以内に仲間がいなければ、自分からは寄らない：9マスより近ければ道の先（10マス前）へ下がり、そうでなければその場で待つ。もっと前（本間の近く）に仲間が1人でいれば、そこへ合流する
    if (!HM_S[u.id] && k.i >= 0 && k.age <= 2 && !k.vg && (st.turn >= 7 || HXI[4][k.i].name !== '先斗町通') && wk(u) > 4) { const X = hmD(HM_OUT), x = i => X.has(i) ? X.get(i) : 99, b = x(k.i), ahead = w => x(w.i) < b - 2 && wk(w) + x(w.i) <= b + 4;
      if (ahead(u) && b > 9) { const U0 = floodD(4, [u.i], 60), ud = i => U0.has(i) ? U0.get(i) : 99; if (!M.some(w => w !== u && ud(w.i) <= 4)) { const f = M.filter(w => w !== u && !HM_S[w.id] && ahead(w) && wk(w) < wk(u)).sort((a, c) => wk(a) - wk(c) || a.id - c.id)[0];
        if (f) return go(i => dist(i, f.i) <= 2 && D.has(i) && D.get(i) >= wk(f), k.i); if (wk(u) >= 9) return look([], k.i);
        const C = [...D].filter(([i, n]) => n >= 10 && n <= 14 && n + x(i) <= b + 1 && !occupied(st, 4, i, u) && ud(i) <= 8).sort((p, q) => ud(p[0]) - ud(q[0]) || p[0] - q[0])[0]; return C ? go(i => i === C[0], k.i) : look([], k.i); } } }
    if (solo && !HM_S[u.id] && k.age <= 2 && D.has(u.i) && wk(u) <= 12 && !mate(wk(u) + 2)) return wk(u) <= 5 ? look([], k.i) : go(i => D.has(i) && D.get(i) >= 5 && D.get(i) <= Math.max(6, wk(u) - 2), k.i); // 近づきすぎずに、仲間を待つ
    if (!k.age && wk(u) <= 3) return mate(5) || wk(u) <= 1 || lagOf(h) >= 2 ? null : look([], k.i); // 1人では斬りかからない（すぐそばに来られたら斬り合う）
    const help = !k.age && M.some(w => w !== u && wk(w) <= 2);
    if (HM_S[u.id] && !(u.id === 5 && help && wk(u) <= 10)) { const G = hmHold(st); return to(G[u.id], k.age <= 2 && wk(u) <= 14 ? k.i : L2I(G[u.id] === HM_Wt[u.id] ? 'AX5' : G[u.id] === HM_K[5] ? 'BC28' : 'AX17')); }
    const H = M.filter(w => !HM_S[w.id]).sort((a, b) => wk(a) - wk(b) || a.id - b.id), low = M.length < 6 || k.i >= 0 && (row(k.i) >= row(L2I('U10')) - 3 || !k.vg && (st.turn >= 7 || HXI[4][k.i].name !== '先斗町通')); /* v972：北のほうでも、場所が分かれば追う（前は待つだけで、北へ大回りすれば安全だった） */
    if (u.id >= 3 && !help && k.age <= 2 && /路地/.test(HXI[4][u.i].name) && Math.abs(row(u.i) - row(L2I('U11'))) <= 1 && HXI[4][k.i].name === '先斗町通' && row(k.i) <= row(L2I('U10')) + 1 && M.length === 6) return look([], AMB()); // 北の路地の2人は、本間が前を通り過ぎるまで出ない（後ろから斬る）
    if (k.vg && k.age <= 2 && !(H.indexOf(u) <= 1 && wk(u) <= 20) && (st.turn >= 7 || M.length < 6 || ((((st.hm || {}).see || {})[0] || [0, 99])[1] < st.turn - 3))) return to(LO[0], L2I(LO[1])); // 姿を見ないまま音だけ続くときは、残りの2人は逃げ道の口へ
    if (k.vg && k.age <= 2 && !(H.indexOf(u) <= 1 && wk(u) <= 20)) return look([], dist(u.i, L2I(LO[0])) <= 1 ? L2I(LO[1]) : AMB()); // 気配だけなら、近い2人までが見に行く
    if (k.vg && k.age <= 2 && wk(u) > 2) { const r = mate(wk(u) + 2) && !(solo && wk(u) <= 7 && !mate(7)) ? 2 : 5; return wk(u) <= r ? look([], k.i) : go(i => D.has(i) && D.get(i) <= r, k.i); }
    if (k.age <= 2 && (low || H.filter(w => wk(w) <= 12).length >= 2) || help && u.id === 5) { const n = H.indexOf(u), str = HXI[4][k.i].name === '先斗町通';
      const X = hmD(['BE16', 'BE17', 'BE18', 'BF3', 'BF4', 'BF5', 'BE1', 'BE31']), U0 = floodD(4, [u.i], 60), b = X.has(k.i) ? X.get(k.i) : 99, C = [...D].filter(([i, n2]) => n2 >= 2 && X.has(i) && n2 + X.get(i) <= b + 1 && U0.has(i) && U0.get(i) <= n2 * .8 && !occupied(st, 4, i, u)).sort((x, y) => (u.id === 1 && !str ? U0.get(x[0]) - U0.get(y[0]) : 0) || x[1] - y[1] || U0.get(x[0]) - U0.get(y[0]) || x[0] - y[0])[0]; // 逃げ道の先で先に着ける所があれば、そこへ（前から寄る）。通りの外なら、新兵衛はいちばん近い所で前をふさいで待つ
      if (C && !(u.id >= 3 && str && wk(u) <= 12) && (n > 1 || C[1] <= 8 || u.id === 1 && !str) && !(wk(u) <= 4 && !k.age)) return go(i => i === C[0], k.i);
      if (n <= 1 || help) { if (k.age && wk(u) <= 1) return look([], k.i); const r = mate(wk(u) + 2) || help ? 1 : 4; if (wk(u) <= r) return look([], k.i); return go(i => D.has(i) && D.get(i) >= r && D.get(i) <= Math.max(r + 1, Math.min(wk(u) - 1, r + 1)), k.i); } // 近い2人が追う。仲間がいなければ間をあけてついて行く
      return go(i => D.has(i) && D.get(i) >= 1 && D.get(i) <= 2, k.i); }
    if (k.age > 2 && (k.i >= 0 || st.turn >= 9)) { const q = hmHunt(st, u, M, k, go, look); if (q) return q; }
    if (k.i >= 0 && k.age > 2 || st.turn >= 7 && k.age > 2 || M.length < 6) return to(LO[0], L2I(LO[1]));
    return look([], AMB()); }
  // v960（ダルマさん 2027-01-02 11:46「実施」。本間の AI が待ち伏せへまっすぐ走りこみ、5巡で倒れた）：本間の AI。道（通り・河原・木屋町通）を局ごとに選び、路地の口の手前では走らずに受けて進み、近くに刺客が見えたら道を選び直す。null＝ふつうの AI（斬り合い）
  // u.__hr＝選んだ道（刺客の AI には渡さない＝teamView で消す）。hmCost＝出口までの遠さ（選んだ道は半分に、見えている刺客のそばと路地の口は遠く数える）
  const HM_RT = { street: /^先斗町通$/, river: /^(河原|浅瀬|桟橋)$/, west: /^木屋町通$/ }, HM_MOUTH = ['U15', 'AC18', 'AK16', 'BA18'], hmOuts = ['BE16', 'BE17', 'BE18', 'BF3', 'BF4', 'BF5', 'BE1', 'BE31'];
  const hmSeen = (st, u) => { const V = visibleTo(st, 'tosa'); return st.units.filter(w => w.side === 'mima' && alive(w)).map(w => { if (V.has(w.id)) return { w, i: w.i, v: 1 }; const l = hmLast(st, 'tosa', w.id); return l && !l.vg && l.age <= 2 ? { w, i: l.i, v: 0 } : null; }).filter(Boolean); };
  // v977（ダルマさん 2027-01-02 22:24「ア OK」）：本間の AI。①2人以上が近ければ、先に着けるせまい所か家の中へ逃げて別の道へ ②1人だけで来た刺客は、よけずに斬り合う（2人倒せば勝ち） ③路地の口をもっと避け、始めた家に近い河原・木屋町通を多く選ぶ ④見失わせたら小石
  const hmNearK = (st, u, K, n) => { const D = floodD(4, [u.i], n); return K.filter(k => D.has(k.i)); }, hmOne = (st, u, K) => K.length === 1 && u.life >= 4 && hmNearK(st, u, K, 6).length === 1;
  function hmRef(st, u, C, K) { const T = hmNearK(st, u, K, 6); if (T.length < 2) return -1; const F = floodD(4, T.map(k => k.i), 30), D = floodD(4, [u.i], 10); let b = -1, bv = 1e9; for (const [i, n] of D) { const f = F.has(i) ? F.get(i) : 30; if (f - n < 1 || n < 2 || !C.has(i)) continue; let o = 0; for (let d = 0; d < 6; d++) { const t = stepTo(4, i, d); if (t && t[0] === 4) o++; } const v = .35 * C.get(i) + .8 * Math.max(0, o - 2) - 1.2 * Math.min(6, f - n) - (T.every(k => !los(4, k.i, i)) ? 3 : 0) + .3 * n; if (v < bv) { bv = v; b = i; } } return b; }
  const hmEar = st => st.units.filter(w => w.side === 'mima' && alive(w)).map(w => hmLast(st, 'tosa', w.id)).filter(l => l && l.vg && l.age <= 3).map(l => l.i);
  function hmCost(st, u, rt) { const one = hmOne(st, u, hmSeen(st, u)), D0 = floodD(4, [u.i], 14), pen = new Map(), up = (i, x) => pen.set(i, Math.max(pen.get(i) || 0, x)); for (const k of hmSeen(st, u)) if (D0.has(k.i)) { const wk = (k.w.id >= 5 ? .4 : 1) * (u.__hr && u.__hr.go >= st.turn || one ? .2 : 1); for (const [i, n] of floodD(4, [k.i], 5)) up(i, wk * (n <= 2 ? 9 : 3)); } for (const m of HM_MOUTH) for (const [i, n] of floodD(4, [L2I(m)], 2)) up(i, n > 1 ? .3 : n ? .8 : 1.5); for (const [j, t] of (u.__hr || {}).mem || []) if (st.turn - t <= 9) for (const [i, n] of floodD(4, [j], 4)) up(i, n <= 2 ? 7 : 3); /* ふさがれた所は、しばらく覚えておく */ for (const g of hmEar(st)) for (const [i, n] of floodD(4, [g], 4)) up(i, n <= 2 ? 3 : 1.5); /* 気配だけの音も、よける */
    const LT0 = hmFixed(), C = new Map(), B = [], put = (i, c) => { if (C.has(i) && C.get(i) <= c) return; C.set(i, c); (B[Math.round(c * 2)] = B[Math.round(c * 2)] || []).push([i, c]); }; for (const t of hmOuts) put(L2I(t), 0);
    for (let b = 0; b < B.length; b++) for (let q = 0; B[b] && q < B[b].length; q++) { const [i, c] = B[b][q]; if (C.get(i) < c) continue; const w = (HM_RT[rt].test(HXI[4][i].name) ? .5 : 1) + (pen.get(i) || 0) + (LT0.has(i) ? .2 : 0); /* 灯りの中は、なるべく通らない */ for (let d = 0; d < 6; d++) { const t = stepTo(4, i, d); if (t && t[0] === 4) put(t[1], c + w); } } return C; }
  const hmPath = (C, i) => { const P = [i]; for (let n = 0; n < 99 && C.get(i) > 0; n++) { let b = -1; for (let d = 0; d < 6; d++) { const t = stepTo(4, i, d); if (t && t[0] === 4 && C.has(t[1]) && (b < 0 || C.get(t[1]) < C.get(b))) b = t[1]; } if (b < 0 || C.get(b) >= C.get(i)) break; P.push(i = b); } return P; };
  const hmInit = (st, u, R) => u.__hr = u.__hr || { r: ['street', 'river', 'west'][Math.floor(R() * 3)], p: {}, hide: st.turn === 1 && R() < .5 ? 5 + Math.floor(R() * 5) : 0 };
  const hmRoute = (st, u, R) => { const H = hmInit(st, u, R); { const q = H.p = H.p || {}; q[st.turn] = u.i; if (!(H.go >= st.turn) && st.turn > 6 && q[st.turn - 3] != null && dist(q[st.turn - 3], u.i) <= 3) H.go = st.turn + 4; } /* 行きつ戻りつしたら、しばらくは刺客をよけずに進む */ const C = hmCost(st, u, H.r), P = hmPath(C, u.i), hit = hmSeen(st, u).some(k => dist(k.i, u.i) <= 12 && k.w.id < 5); if (hit) { const n = k => P.filter(i => HM_RT[k].test(HXI[4][i].name)).length, b = ['street', 'river', 'west'].sort((x, y) => n(y) - n(x))[0]; if (b !== H.r && n(b) > 8) H.r = b; } return { C, P }; };
  function hmGoTo(st, u, g) { const av = new Set(st.units.filter(w => w !== u && alive(w) && visibleTo(st, 'tosa').has(w.id)).map(w => 4 * N + w.i)), p = chWalk(st, u, (fl, i) => fl === 4 && i === g, av); if (!p || !p.length) return null; const e = applyPlan(st, u, p), a = { c: u.stance === '下段' ? 'parry' : 'block' }; if (e.i === g) { const K = hmSeen(st, u).sort((x, y) => dist(x.i, g) - dist(y.i, g))[0]; if (K) { const q = faceTo(st, u, p, K.i); if (q) p.splice(0, p.length, ...q); } } while (p.length < 4 && canAdd(st, u, p, a)) p.push(Object.assign({}, a)); return p; }
  function hmRun(st, u, R) { if (st.kind !== 'honma' || u.side !== 'tosa' || !alive(u) || u.fl !== 4) return null; const K = hmSeen(st, u), D = floodD(4, [u.i], 9), wk = k => D.has(k.i) ? D.get(k.i) : 99; const ref = K.length > 1 ? hmRef(st, u, hmCost(st, u, (u.__hr || { r: 'river' }).r), K) : -1; if (K.some(k => wk(k) <= 1) || ref < 0 && K.some(k => wk(k) <= 3)) return null;
    if (ref >= 0) { const H = hmInit(st, u, R), nm = HXI[4][K[0].i].name; H.mem = (H.mem || []).filter(x => st.turn - x[1] <= 9).concat(K.map(k => [k.i, st.turn])); if (HM_RT[H.r].test(nm)) H.r = { street: 'river', river: 'west', west: 'street' }[H.r]; /* ふさがれた道はやめる */ const q = hmGoTo(st, u, ref); if (q) return q; if (K.some(k => wk(k) <= 3)) return null; }
    { const H = hmInit(st, u, R); // ⑤2回に1回は、家の中の暗いせまい所で足音を待つ。音が近づくか、決めた巡が来たら、音のない道へ出る
      if (st.turn <= H.hide) { const E0 = K.map(k => k.i).concat(hmEar(st)), in0 = HM_ZN.includes(HXI[4][u.i].name); if (!in0 || E0.some(g => dist(g, u.i) <= 9)) H.hide = -1; else { if (H.den == null) { const nm = HXI[4][u.i].name, F0 = hmFixed(); let bv = 99; for (const [i, n] of floodD(4, [u.i], 6)) { if (!HM_ZN.includes(HXI[4][i].name) || F0.has(i)) continue; let o = 0; for (let d = 0; d < 6; d++) { const t = stepTo(4, i, d); if (t && t[0] === 4) o++; } const v = o + .2 * n; if (v < bv) { bv = v; H.den = i; } } if (H.den == null) H.hide = -1; }
          if (H.den != null && H.hide > 0) { const q = u.i === H.den ? [] : hmGoTo(st, u, H.den); if (q) { faceTo(st, u, q, L2I('I16')); const a = { c: u.stance === '下段' ? 'parry' : 'block' }; while (q.length < 4 && canAdd(st, u, q, a)) q.push(Object.assign({}, a)); return q; } H.hide = -1; } } } }
    const { C, P } = hmRoute(st, u, R), far = P.slice(0, 6), M = HM_MOUTH.map(L2I), at = i => C.has(i) ? C.get(i) : 999, chase = K.some(k => wk(k) <= 9 && at(k.i) > at(u.i)), care = !K.some(k => k.v && wk(k) <= 8) && (far.some(i => M.some(m => dist(m, i) <= 3)) || !chase && Math.floor(u.i / COLS) >= 12) /* 追われていなければ、南では3マスずつ歩いて受ける */, p = []; let n = 0;
    { const H = u.__hr, L = st.turn >= 2 && !(st.turn - (H.st || -9) < 3) && canAdd(st, u, [], { c: 'koishi' }) ? snStones(st, u, u) : []; if (L.length) { const Q = P.slice(0, 9), m = j => Math.min(...Q.map(i => dist(i, j))), b = L.slice().sort((x, y) => m(y) - m(x) || x - y)[0], far2 = L.filter(j => dist(j, u.i) >= 7)[0]; // v961：小石。道が通りからそれるときは、行かない方へ投げて進む。路地の口の手前では、先へ投げて様子を見る
      if (hmFixed().has(u.i)) { /* 灯りの中では、投げるのを見られる */ } else if (m(b) >= 4 && HXI[4][u.i].name === '先斗町通') { p.push({ c: 'koishi', at: b }); H.st = st.turn; } else if (K.length && !K.some(k => k.v) && K.every(k => wk(k) >= 4) && m(b) >= 3) { p.push({ c: 'koishi', at: b }); H.st = st.turn; } else if (care && !H.pk && far2 != null) { p.push({ c: 'koishi', at: far2 }); H.st = H.pk = st.turn; const g = { c: u.stance === '下段' ? 'parry' : 'block' }; while (p.length < 4 && canAdd(st, u, p, g)) p.push(Object.assign({}, g)); return p; } } }
    for (let z = 0; z < 8 && planTime(p) < TEMAX && !(care && n >= 3); z++) { const s = applyPlan(st, u, p), c0 = at(s.i); if (!c0) break; let b = null;
      for (const a of [{ c: 'run', s: 'l' }, { c: 'run', s: 'r' }, { c: 'fwd', s: 'l' }, { c: 'fwd', s: 'r' }]) { if (care && a.c === 'run' || !canAdd(st, u, p, a)) continue; const e = applyPlan(st, u, p.concat([a])); if (e.ok === false || e.i === s.i || occupied(st, 4, e.i, u)) continue; if (at(e.i) < c0 && (!b || at(e.i) < b[0])) b = [at(e.i), a]; }
      if (b) { p.push(b[1]); n++; continue; } let g = -1, gd = 0; for (let d = 0; d < 6; d++) { const t = stepTo(4, s.i, d); if (t && t[0] === 4 && !occupied(st, 4, t[1], u) && at(t[1]) < c0 && (g < 0 || at(t[1]) < at(g))) { g = t[1]; gd = d; } } if (g < 0) break;
      if (gd === s.dir || gd === (s.dir + 1) % 6) { if (aiOpen(st, u, p, { c: 'fwd', s: gd === s.dir ? 'l' : 'r' }) && canAdd(st, u, p, { c: 'open' })) { p.push({ c: 'open' }); continue; } break; }
      const r1 = (gd - s.dir + 6) % 6, r2 = (gd + 5 - s.dir + 6) % 6, rot = x => Math.min(x, 6 - x), rel = rot(r1) <= rot(r2) ? r1 : r2, tc = { c: rel === 3 ? 'about' : rel < 3 ? 'tr' : 'tl' }; if (!canAdd(st, u, p, tc)) break; p.push(tc); }
    if (care) { const s = applyPlan(st, u, p), k = P.indexOf(s.i), g = k >= 0 ? P[Math.min(P.length - 1, k + 4)] : -1; if (g >= 0 && g !== s.i) { const q = faceTo(st, u, p.slice(), g); if (q.length <= 4) p.splice(0, p.length, ...q); } } /* 終わりは、進む先を正面に見る */
    const gd = { c: u.stance === '下段' ? 'parry' : 'block' }; while (p.length < 4 && canAdd(st, u, p, gd)) p.push(Object.assign({}, gd)); return p.length ? p : null; }
  // v795：人質の見張り。敵に気づくまでは持ち場で待ち、ときどき向きを変える。頭は人質から2マス以内にいて、敵が4マス以内に来るまで離れない。null＝ふつうの AI
  // v845（ダルマさん 2026-12-29 19:39「実施」）：胆が4以下なら、熊の胆で整えてから攻め直す。どの場面も、どちらの側の AI も
  // floodD＝src からの歩いた遠さ（同じ階・壁はよける・戸は通れる）。kr＝下がった巡の印（解決のとき u.kr に数える。2巡まで）
  function floodD(fl, src, max) { const D = new Map(src.map(i => [i, 0])), q = src.slice(); for (let h = 0; h < q.length; h++) { const i = q[h], n = D.get(i); if (n >= max) continue; for (let d = 0; d < 6; d++) { const t = stepTo(fl, i, d); if (t && t[0] === fl && !D.has(t[1])) { D.set(t[1], n + 1); q.push(t[1]); } } } return D; }
  function kumaPlan(st, u) { if (!alive(u) || !(u.life <= 4) || !(u.life < kumaTo(u)) || (u.spUsed || {}).kuma || u.kc > 0 || u.bound || u.hang || u.kago || u.npc || u.stay || u.merchant || u.fl < 0) return null;
    if ((st.wn && st.wn.by === u.id && u.side === 'mima') || (st.sn && st.sn.by === u.id) || (st.kane && st.kane.by === u.id)) return null; // 金・密書を持って逃げている
    const V = visibleTo(st, u.side), K = st.units.filter(w => w.side !== u.side && alive(w) && !w.bound && !w.npc && !w.merchant).map(w => { if (V.has(w.id)) return { w, fl: w.fl, i: w.i, v: 1 }; const l = st.last[u.side + w.id]; return l && !l.gone && !l.cold && !l.vague && l.i >= 0 ? { w, fl: l.fl, i: l.i, v: 0 } : null; }).filter(k => k && k.fl === u.fl);
    const F = floodD(u.fl, K.map(k => k.i), 12), far = i => F.has(i) ? F.get(i) : 99, drink = p => canAdd(st, u, p, { c: 'kuma' });
    if (far(u.i) >= 6) { if (!drink([])) return null; const p = [{ c: 'kuma' }]; if (K.length) { const n = K.slice().sort((a, b) => dist(a.i, u.i) - dist(b.i, u.i) || a.w.id - b.w.id)[0]; faceTo(st, u, p, n.i); } return p; }
    if ((u.kr || 0) >= 2) return null;
    const nr = floodD(u.fl, [u.i], 2), N2 = K.filter(k => k.v && nr.has(k.i)); /* v851：壁の向こうの敵は数えない */ if (N2.some(k => dist(k.i, u.i) === 1 && k.w.life <= 2)) return null; // あと少しで倒せる
    if (N2.some(k => !(lagOf(k.w) >= 2 || k.w.hang || st.units.some(w => w !== u && w.side === u.side && alive(w) && w.fl === u.fl && !w.bound && dist(w.i, k.i) === 1 && reachOK(st, w, k.w, 'sword'))))) return null; /* v851：壁ごしの味方は、引き受けていない */ // 前方の敵を、味方が引き受けているか、敵が遅れているときだけ
    const S = floodD(u.fl, [u.i], 8); let t = -1, b = 1e9; for (const [i, n] of S) { if (!n || far(i) < 6 || n >= far(i) || occupied(st, u.fl, i, u)) continue; const v = n * 10 - Math.min(far(i), 12); if (v < b || (v === b && i < t)) { b = v; t = i; } } if (t < 0) return null;
    const av = new Set(K.flatMap(k => [k.i, ...[0, 1, 2, 3, 4, 5].map(d => NB[k.i * 6 + d]).filter(j => j >= 0)]).filter(j => j !== u.i).map(j => u.fl * N + j)), p = chWalk(st, u, (f, i) => f === u.fl && i === t, av); while (p.length && p[p.length - 1].c === 'wait') p.pop(); if (!p.some(a => MOVEC.has(a.c))) return null;
    const s = applyPlan(st, u, p); if (!s || s.ok === false || far(s.i) < far(u.i)) return null; if (far(s.i) >= 6 && drink(p)) p.push({ c: 'kuma' }); p[0] = Object.assign({}, p[0], { kr: 1 }); return p; }
  const GUARDK = ['hikeshi', 'kadowakashi'];
  // v851：見張りの頭は、歩いて3マス以内に見えている敵から目を離して終わる札を出さない。その方を向いて受ける
  function leadHold(st, u, p) { if (!u.lead || !p || !GUARDK.includes(st.kind) || u.side !== 'mima' || !alive(u)) return p; const V = visibleTo(st, 'mima'), D = floodD(u.fl, [u.i], 3), k = st.units.filter(w => alive(w) && w.side !== u.side && !w.bound && w.fl === u.fl && V.has(w.id) && D.has(w.i)).sort((a, b) => D.get(a.i) - D.get(b.i) || a.id - b.id)[0]; if (!k) return p;
    const q = applyPlan(st, u, p); if (q && q.ok !== false && canSee(Object.assign({}, u, { fl: q.fl, i: q.i, dir: q.dir }), k.fl, k.i)) return p; const h = faceTo(st, u, [], k.i), g = { c: u.stance === '下段' ? 'parry' : 'block' }; while (h.length < 4 && canAdd(st, u, h, g)) h.push(Object.assign({}, g)); return h.length ? h : p; }
  // v970（ダルマさん 2027-01-02 17:20「ア イ ウ OK」。クロードが両方の側で指した：新選組は反対の口の2人がその場で受けているだけ、衛士は東西に割れて1人ずつ挟まれた）：油小路の AI。null＝ふつうの AI（斬り合い・まだ見えない）
  // 逃げ口は、西・東・北・南と路地3つ。イ：衛士は、近くて手薄な口を1つ選び、みなでそこへ（abGo）。ア：新選組は、衛士の向かう口が分かったら（abTo）、口の側の人は間をあけて前をふさぎ、ほかはみな先回りか加勢に走る
  let _abX = null; const abX = () => { if (_abX) return _abX; const G = {}; for (let i = 0; i < N; i++) if (inFl(11, i) && HXI[11][i].walk && isExit(11, i)) { const r = Math.floor(i / COLS), q = i % COLS, k = r === 0 ? 'N' : q > 2 && q < COLS - 2 ? 'S' : (q <= 2 ? 'W' : 'E') + (r < 24 ? '1' : r > 40 ? '2' : ''); (G[k] = G[k] || []).push(i); } return _abX = Object.entries(G).map(([k, L]) => ({ k, D: floodD(11, L, 99) })); };
  const abAt = (D, i) => D.has(i) ? D.get(i) : 99, abKnown = (st, side) => { const V = visibleTo(st, side); return st.units.filter(w => w.side !== side && alive(w)).map(w => { if (V.has(w.id)) return { w, i: w.i, v: 1 }; const l = st.last[side + w.id]; return l && !l.gone && !l.cold && l.fl === 11 && l.i >= 0 ? { w, i: l.i, v: 0, vg: !!l.vague } : null; }).filter(Boolean); };
  const abAvg = (D, L) => L.reduce((n, i) => n + abAt(D, i), 0) / Math.max(1, L.length);
  function abGo(st) { const M = st.units.filter(w => w.side === 'tosa' && alive(w)).map(w => w.i), K = abKnown(st, 'tosa'); return abX().map((g, n) => { const a = abAvg(g.D, M), B = K.filter(k => abAt(g.D, k.i) < a); return { k: g.k, D: g.D, a, c: a + B.reduce((v, k) => v + (k.vg ? 1.5 : 3), 0) + Math.max(0, B.length - 2) * 3 + (((st.seed || 0) + n * 3) % 5) * .2 }; }).sort((x, y) => x.c - y.c)[0]; } // 口までの遠さ＋その口の側にいると分かっている敵の数
  function abTo(st) { const K = abKnown(st, 'mima').filter(k => !k.vg); if (K.length < 2) return null; const P = K.map(k => k.i), L = abX().map(g => ({ k: g.k, D: g.D, a: abAvg(g.D, P) })).sort((x, y) => x.a - y.a), op = L[1]; if (op.a - L[0].a < 3) return null; const g = L[0], f = K.slice().sort((a, b) => abAt(g.D, a.i) - abAt(g.D, b.i) || a.w.id - b.w.id)[0]; return { g, f, K }; } // f＝先頭の衛士
  // 前をふさぐ人：衛士のほうが多いあいだは、衛士の道の上で6〜8マス先に立ち、寄られた分だけ下がる（口まで5マスを切ったら斬り合う。そのあいだに、ほかの人が追いつく）
  const abBlock = (st, u, T) => { if (u.side !== 'mima' || !alive(u) || !T) return null; const DF = floodD(11, [T.f.i], 12), xf = abAt(T.g.D, T.f.i), n = st.units.filter(w => w.side === 'mima' && alive(w) && DF.has(w.i) && DF.get(w.i) <= 5).length, e = T.K.filter(k => DF.has(k.i) && DF.get(k.i) <= 4).length; return abAt(T.g.D, u.i) < xf && xf > 5 && n < e && n < 3 ? DF : null; };
  function abPlan(st, u) { if (!alive(u) || u.fl !== 11 || !u.armed) return null; const U0 = floodD(11, [u.i], 60), wd = i => U0.has(i) ? U0.get(i) : 99, V = visibleTo(st, u.side), E0 = st.units.filter(w => w.side !== u.side && alive(w) && V.has(w.id)).sort((a, b) => wd(a.i) - wd(b.i) || a.id - b.id)[0];
    const g1 = { c: u.stance === '下段' ? 'parry' : 'block' }, fin = (p, j) => { if (j != null) faceTo(st, u, p, j); while (p.length < 4 && canAdd(st, u, p, g1)) p.push(Object.assign({}, g1)); return p.length ? p : null; }, go = (ok, j, S = st) => { const av = new Set(S.units.filter(w => w !== u && alive(w) && (w.side === u.side || V.has(w.id))).map(w => 11 * N + w.i)), f = (fl, i) => fl === 11 && ok(i) && !occupied(S, 11, i, u), q = bfsAv(S, u, f, av); if (!q) return null; const p = chWalk(S, u, f, av); return p.length ? fin(p, j) : null; };
    if (u.side === 'tosa') { if (lagOf(u) >= 4) return null; if (E0 && wd(E0.i) <= 2) return null; const G = abGo(st), d = abAt(G.D, u.i); if (isExit(11, u.i)) return null; if (E0 && wd(E0.i) <= 8 && d < G.a - 4) return fin([], E0.i); /* 先へ出すぎない */ const s2 = Object.assign({}, st, { units: st.units.map(w => w !== u && w.side === 'tosa' && alive(w) && abAt(G.D, w.i) < d && lagOf(w) <= lagOf(u) ? Object.assign({}, w, { out: true, esc: true }) : w) }); /* 前の人もいっしょに進むので、その後ろへ付いて行く */ return go(i => abAt(G.D, i) === 0, null, s2); }
    const T = abTo(st); if (!T) return null; const DF = abBlock(st, u, T), xf = abAt(T.g.D, T.f.i);
    if (DF) { const r = DF.has(u.i) ? DF.get(u.i) : 99; if (r <= 1) return null; const line = i => DF.has(i) && DF.get(i) >= 6 && DF.get(i) <= 8 && DF.get(i) + abAt(T.g.D, i) <= xf + 1; if (line(u.i)) return fin([], T.f.i); if (r < 4) { const p = faceTo(st, u, [], T.f.i); for (let z = 0; z < 2; z++) { const s = applyPlan(st, u, p), c = ['l', 'r'].map(x => ({ c: 'back', s: x })).filter(a => canAdd(st, u, p, a)).map(a => ({ a, e: applyPlan(st, u, p.concat([a])) })).filter(o => o.e.ok !== false && o.e.i !== s.i && !occupied(st, 11, o.e.i, u) && (DF.get(o.e.i) || 9) > (DF.get(s.i) || 9)).sort((x, y) => abAt(T.g.D, x.e.i) - abAt(T.g.D, y.e.i) || x.e.i - y.e.i)[0]; if (!c) break; p.push(c.a); } return fin(p); }
      return go(line, T.f.i) || fin([], T.f.i); }
    if (E0 && wd(E0.i) <= 3) return null; if (abAt(T.g.D, u.i) < xf && wd(T.f.i) <= 6) return null;
    const R0 = floodD(11, [T.f.i], 40); let b = null; for (const [i, tk] of R0) { if (tk < 2 || tk + abAt(T.g.D, i) > xf + 1 || occupied(st, 11, i, u)) continue; const me = wd(i), s = (me - tk) * 2 + me * .3; if (!b || s < b[0]) b = [s, i, me - tk]; }
    const c = b && b[2] <= 5 ? go(i => i === b[1], T.f.i) : null; if (c) return c; const k = T.K.slice().sort((x, y) => wd(x.i) - wd(y.i) || x.w.id - y.w.id)[0]; return go(i => dist(i, k.i) <= 1, k.i); }
  function guardPlan(st, u) { { const kp = kumaPlan(st, u); if (kp) return kp; } if (st.kind === 'rikishi') return rkPlan(st, u); if (st.kind === 'honma') return hmPlan(st, u); if (st.kind === 'abura') return abPlan(st, u); if (st.wn) return st.wn.k === 'sz' ? szPlan(st, u) : wnPlan(st, u); if (st.sn) return snPlan(st, u); if (st.ch) return chPlan(st, u); if (st.kk) return kkPlan(st, u); if (!['hikeshi', 'kadowakashi'].includes(st.kind) || u.side !== 'mima' || !alive(u)) return null; const h = st.units.find(w => w.bound && alive(w) && w.side !== u.side); if (!h) return null;
    const F = st.units.filter(w => w.side !== u.side && !w.bound && alive(w)), V = visibleTo(st, u.side), K = F.map(w => { if (V.has(w.id)) return w; const l = st.last[u.side + w.id]; return l && !l.gone && !l.cold ? l : null; }).filter(Boolean);
    // v851（ダルマさん 2026-12-29 20:53「実施」）：近さは歩く道の長さで見る。見えていて3マス以内なら斬り合い、離れていれば（壁の向こうも）回り込む。頭は見失っても、すぐには背を見せない
    const D = floodD(u.fl, [u.i], 30), wd = k => k.fl === u.fl && D.has(k.i) ? D.get(k.i) : 99, n = K.slice().sort((a, b) => wd(a) - wd(b))[0], keep = i => { const p = faceTo(st, u, [], i), g = { c: u.stance === '下段' ? 'parry' : 'block' }; while (p.length < 4 && canAdd(st, u, p, g)) p.push(Object.assign({}, g)); return p.length ? p : null; };
    if (n && V.has(n.id) && wd(n) <= 3) return null;
    if (u.lead && n && wd(n) <= 4) return keep(n.i);
    if (u.lead && u.eye && st.turn - u.eye.t <= 2 && (!n || wd(n) > 4) && u.eye.i !== u.i) return keep(u.eye.i);
    if (K.length && !u.lead) { const dk = w => { const f = floodD(w.fl, [w.i], 30); return Math.min(...K.map(k => k.fl === w.fl && f.has(k.i) ? f.get(k.i) : 99)); }, go = st.units.filter(w => w.side === u.side && !w.lead && alive(w)).sort((a, b) => dk(a) - dk(b) || a.id - b.id).slice(0, 2); if (go.includes(u)) { const D2 = floodD(n.fl, [n.i], 2), gl = (fl, i) => fl === n.fl && D2.has(i) && i !== n.i && !occupied(st, fl, i, u), al = st.units.filter(w => w !== u && w.side === u.side && alive(w) && dist(w.i, u.i) <= 2).map(w => w.fl * N + w.i), av = new Set(al), p0 = (u.alt || 0) % 2 ? bfs(st, u, gl) : null; if (p0 && p0.length > 2) av.add(p0[1][0] * N + p0[1][1]); /* 2巡止まったら、別の道 */ const pa = av.size ? bfsAv(st, u, gl, av) : null, pb = pa ? bfs(st, u, gl) : null, p = walkPlan(st, u, gl, pa && !(pb && pa.length > pb.length + 12) ? av : null); if (p.length) { const s = applyPlan(st, u, p); return s.ok !== false && s.fl === n.fl && D2.has(s.i) ? faceTo(st, u, p, n.i) : p; } return null; } } // 近い2人だけが向かい、残りは人質の部屋を離れない
    if ((u.lead || K.length) && !(u.fl === h.fl && dist(u.i, h.i) <= 2)) { const p = walkPlan(st, u, (fl, i) => fl === h.fl && dist(i, h.i) <= 2 && dist(i, h.i) > 0 && !occupied(st, fl, i, u), null); if (p.length) return p; }
    const near = K.filter(k => k.fl === u.fl).sort((a, b) => dist(a.i, u.i) - dist(b.i, u.i))[0], p = near ? faceTo(st, u, [], near.i) : (st.turn + u.id) % 3 === 0 && canAdd(st, u, [], { c: 'tr' }) ? [{ c: 'tr' }] : []; while (p.length < 6 && canAdd(st, u, p, { c: 'wait' })) p.push({ c: 'wait' }); return p.length ? p : null; }
  function yagiGuess(st, u) { if (st.kind !== 'yagi' || u.side !== 'mima' || st.__bel || !st.deploy || !st.deploy.tosa) return null; const vis = visibleTo(st, 'mima'); if (st.units.every(v => v.side === 'mima' || !alive(v) || vis.has(v.id))) return null;
    const b = JSON.parse(JSON.stringify(st)); b.__bel = true; b.bod = bodies(st); /* いないことにした人を、倒れた人と数えない */ const seen = new Set(st.srch || []);
    for (const v of b.units) { if (v.side === 'mima' || !alive(v) || vis.has(v.id) || (v.id === 0 && st.found)) continue; /* いちど見つけた芹沢は、今までどおり追い続ける */ const l = (st.last || {})['mima' + v.id], busy = i => b.units.some(w => w !== v && alive(w) && w.fl === 3 && w.i === i);
      if (l && !l.gone && l.i >= 0 && !busy(l.i)) { v.fl = l.fl; v.i = l.i; continue; }
      if (v.id !== 0) { v.out = true; continue; }
      let from = u.i, c = []; // まだ見ていない部屋（6割も見ていない所）を、近くにいる味方と組んで順に当たる。いちばん怪しいのは奥の間、つぎは中の間
      { const grp = st.units.filter(w => w.side === 'mima' && alive(w) && dist(w.i, u.i) <= 6), best = YROOM.map(nm => { const Z = st.deploy.tosa.filter(i => HXI[3][i].name === nm), F2 = Z.filter(i => !seen.has(i) && !busy(i)), mid = Z.slice().sort((x, y) => Z.reduce((t, j) => t + dist(x, j) - dist(y, j), 0) || x - y)[0];
          return { F2, mid, ok: F2.length > Z.length * .4, sc: grp.reduce((t, w) => t + dist(w.i, mid), 0) / grp.length - (YPRI[nm] || 0) }; }).filter(r => r.ok).sort((x, y) => x.sc - y.sc)[0]; if (best) { c = best.F2; from = best.mid; } }
      if (l && l.gone || !c.length) { from = l ? l.i : u.i; const M = st.units.filter(w => w.side === 'mima' && alive(w)); c = []; for (let i = 0; i < N; i++) if (HXI[3][i].walk && inFl(3, i) && HXI[3][i].area !== 'street' && !busy(i) && !M.some(w => canSee(w, 3, i))) c.push(i); }
      if (c.length) { v.fl = 3; v.i = c.sort((x, y) => dist(x, from) - dist(y, from) || x - y)[0]; } }
    return b; }
  // v749：油小路の新選組（AI）の隠れ場所。東の口（島田・大石）と西の口（原田・宮川）を閉じる組と、辻へ出る2人（永倉・山崎）。毎局、3通りずつから選ぶ
  const AB_HIDE = /* v970：北と南の端は遠いので、東（島田・大石・永倉）と西（原田・宮川・山崎）へ3人ずつ */ { 永倉: [['AL26', 'AK25'], ['AA25', 'AB24'], ['AM24', 'AK25']], 山崎: [['AM7', 'AK7'], ['AA8', 'AB8'], ['Z8', 'AB8']], 島田: [['AA24', 'AB24'], ['AA25', 'AB24'], ['Z24', 'AB24']], 大石: [['AL25', 'AK25'], ['AM25', 'AK25'], ['AL26', 'AK25']], 原田: [['AL7', 'AK7'], ['AM7', 'AK7'], ['AM8', 'AK8']], 宮川: [['AA9', 'AB9'], ['Z9', 'AB9'], ['Z8', 'AB8']] };
  const AB_SET = [{ 藤堂: ['AF19', 'AG21'], 服部: ['AF18', 'AG20'], 毛内: ['AG19', 'AH21'], 篠原: ['AE18', 'AF20'], 鈴木: ['AE19', 'AF21'] }, { 藤堂: ['AF12', 'AE10'], 服部: ['AF13', 'AE11'], 毛内: ['AG13', 'AF11'], 篠原: ['AE14', 'AD12'], 鈴木: ['AE13', 'AD11'] }];
  function aburaHide(st, R) { const used = new Set(); for (const u of st.units) if (u.side === 'mima' && AB_HIDE[u.short]) { const L = AB_HIDE[u.short], k = Math.floor(R() * L.length); for (let t = 0; t < L.length; t++) { const [a, b] = L[(k + t) % L.length].map(L2I); if (used.has(a)) continue; used.add(a); u.i = a; u.dir = angVert(a, b); break; } } }
  // 開始前の配置（AI の側）：浪士は隊長の近くに集まって駕籠を向き、護衛は駕籠のまわりで外を向く
  // v761：角屋。志士（AI）は丹波屋と桂を同じ座敷に、ほかの3人は別々の座敷に置く。新選組（AI）は門口のどこかに置く（藤堂は裏の道のまま）
  const SUM_ROOMS = ['青貝の間', '桧垣の間', '梅の間', '囲の間', '八景の間', '孔雀の間', '三畳', '馬の間', '草花の間', '緞子の間', '扇の間', '御簾の間　奥', '御簾の間　口'];
  const SUM_Z = (f, nm) => [...Array(N).keys()].filter(i => HXI[f][i] && HXI[f][i].walk && inFl(f, i) && HXI[f][i].name === nm);
  function sumiyaDeploy(st, side, R) { const mine = st.units.filter(u => u.side === side && !u.stay), used = new Set(), pick = L => { const c = L.filter(i => !used.has(i)); const i = c.length ? c[Math.floor(R() * c.length)] : L[0]; used.add(i); return i; };
    const faceIn = (u, L) => { const mx = L.reduce((a, i) => a + cx(i), 0) / L.length, my = L.reduce((a, i) => a + cy(i), 0) / L.length; let b = L[0]; for (const i of L) if (Math.hypot(cx(i) - mx, cy(i) - my) < Math.hypot(cx(b) - mx, cy(b) - my)) b = i; u.dir = b === u.i ? u.dir : angVert(u.i, b); };
    if (side === 'mima') { for (const u of mine) { u.i = pick(st.deploy.mima); u.dir = angVert(u.i, L2I('AZ4')); } return; }
    const rooms = SUM_ROOMS.slice(); for (let k = rooms.length - 1; k > 0; k--) { const j = Math.floor(R() * (k + 1)); [rooms[k], rooms[j]] = [rooms[j], rooms[k]]; }
    mine.forEach((u, k) => { const L = SUM_Z(16, rooms[u.merchant || u.lead ? 0 : k - 1]); u.fl = 16; u.i = pick(L); faceIn(u, L); }); }
  function deploy(st, side, R) {
    if (st.kind === 'yagi' && side === 'mima' && st.deploy && st.deploy.mima) return yagiSplit(st, R);
    if (st.kind === 'omiya' && st.deploy && st.deploy.per) return omiyaDeploy(st, side, R);
    if (st.kind === 'yagi' && side === 'tosa' && st.deploy && st.deploy.tosa) return yagiSleep(st, R);
    if (st.kind === 'abura' && side === 'mima' && st.deploy && st.deploy.mima) return aburaHide(st, R);
    if (st.kind === 'abura' && side === 'tosa' && st.deploy && st.deploy.tosa) { const P = AB_SET[Math.floor(R() * 9973) % 2]; for (const u of st.units) if (P[u.short]) { const [a, b] = P[u.short].map(L2I); u.i = a; u.dir = angVert(a, b); } return; } // v970・イ：衛士の AI は、東か西のどちらかへ固まって始める
    if (st.kind === 'sumiya' && st.deploy && st.deploy[side]) return sumiyaDeploy(st, side, R);
    if (st.kind === 'honma') return side === 'tosa' ? hmDeploy(st, R) : hmSet(st, R);
    if (st.kind === 'serizawa') return side === 'tosa' ? szDeploy(st, R) : undefined;
    if (st.sn) return snDeploy(st, side, R); // v981
    if (st.wn && side === 'tosa') return wnDeploy(st, R);
    if (st.kk) return kkAuto(st, side, R); // v870
    if (st.dc) return dcDeploy(st, side, R); // v906
    if (st.kg) return kgDeploy(st, side, R); // v921
    if (['aratame', 'hikeshi', 'oshigari', 'dochu', 'futatsu', 'sannin', 'kadowakashi', 'rikishi', 'shinobi'].includes(st.kind) && st.deploy && st.deploy[side]) { const Z = st.deploy[side], used = new Set(st.units.filter(u => u.side !== side).map(u => u.i)), M = st.units.filter(u => u.side === side && !u.stay && !u.wt); // v771：置ける所の中に、ばらばらに
      for (const u of M) { let c = (zoneFor(st, u) || Z).filter(i => !used.has(i)); if (st.ch && u.lead) c = c.filter(i => chZone(side).has(i)); /* v825：親分は陣地の中 */ if (!c.length) break; u.i = c[Math.floor(R() * c.length)]; used.add(u.i); } return; }
    if (!st.deploy || !st.deploy[side] || ['abura', 'yagi', 'yagi2', 'ikedaya', 'sanjo', 'hanaya', 'teradaya'].includes(st.kind)) return; const kago = st.units.find(u => u.kago), Z = st.deploy[side]; // v565：八木邸の AI の刺客は、はじめの置き場所（北2人・南2人）のまま
    const mine = st.units.filter(u => u.side === side && !u.kago).sort((a, b) => (b.lead ? 1 : 0) - (a.lead ? 1 : 0));
    const taken = new Set(st.units.filter(u => u.side !== side || u.kago).map(u => u.i));
    for (const u of mine) {
      let c = Z.filter(i => !taken.has(i) && !['moat', 'deep', 'mud'].includes(st.terr[i]));
      if (side !== 'tosa') c = c.filter(i => dist(i, kago.i) >= 2); // 浪士は範囲内のどこにでも置く（勝ち負けがほぼ五分になる）
      if (!c.length) c = Z.filter(i => !taken.has(i));
      u.i = c[Math.floor(R() * c.length)]; taken.add(u.i);
      u.dir = side === 'tosa' ? angVert(u.i, kago.i) : angVert(kago.i, u.i);
    }
  }

  // ---- シナリオ：近江屋 ----
  function findHex(fl, pred) { for (let i = 0; i < N; i++) if (pred(HXI[fl][i], i)) return i; return -1; }
  // 決闘の人物（v213）。a 攻・d 守・m 胆・rx 反応。剣客札（pc/rsNN）の数字
  const ROSTER = {
    ryoma: { name: '坂本龍馬', short: '龍馬', a: 5, d: 4, m: 8, rx: 2, o: { sp: ['tanzutsu'] } },
    sasaki: { name: '佐々木只三郎', short: '佐々木', a: 6, d: 5, m: 9, rx: 1, o: { kodachi: true, sp: ['kodachi'] } },
    imai: { name: '今井信郎', short: '今井', a: 6, d: 4, m: 8, rx: 1, o: { sp: ['katate'] } },
    katsurah: { name: '桂早之助', short: '桂早', a: 6, d: 4, m: 8, rx: 1, o: { kodachi: true, sp: ['kodachi'] } },
    okita: { name: '沖田総司', short: '沖田', a: 7, d: 5, m: 9, /* v505：病のことから胆6 → v764（ダルマさん 2026-12-27「ア」）：どの場面も胆7 */ rx: 1, o: { pic: 'yg04', sp: ['sandan'] } },
    hijikata: { name: '土方歳三', short: '土方', a: 6, d: 5, m: 9, rx: 1, o: { pic: 'yg03' } },
    harada: { name: '原田左之助', short: '原田', a: 6, d: 4, m: 8, rx: 1, o: { pic: 'yg06', tr: ['yari'] } },
    serizawa: { name: '芹沢鴨', short: '芹沢', a: 7, d: 5, m: 10, rx: 2, o: { pic: 'yg00', sp: ['nagi'] } },
    nagakura: { name: '永倉新八', short: '永倉', a: 7, d: 5, m: 9, rx: 1, o: { pic: 'rs00', sp: ['mikiri'] } },
    saito: { name: '斎藤一', short: '斎藤', a: 7, d: 4, m: 9, rx: 1, o: { pic: 'rs01', sp: ['nukiuchi'] } },
    kogoro: { name: '桂小五郎', short: '桂', a: 7, d: 5, m: 8, rx: 1, o: { pic: 'rs02' } },
    takechi: { name: '武市半平太', short: '武市', a: 6, d: 5, m: 9, rx: 2, o: { pic: 'rs03' } },
    izo: { name: '岡田以蔵', short: '以蔵', a: 7, d: 3, m: 8, rx: 1, o: { pic: 'rs04', tr: ['hitokiri'] } },
    shinbei: { name: '田中新兵衛', short: '新兵衛', a: 6, d: 4, m: 10, rx: 1, o: { pic: 'rs05', tr: ['hitokiri'] } },
    gensai: { name: '河上彦斎', short: '彦斎', a: 7, d: 3, m: 9, rx: 1, o: { pic: 'rs06', sp: ['nukiuchi'] } },
    hanjiro: { name: '中村半次郎', short: '半次郎', a: 7, d: 4, m: 10, rx: 1, o: { pic: 'rs07', sp: ['shodachi'] } },
    otani: { name: '男谷精一郎', short: '男谷', a: 8, d: 6, m: 7, rx: 1, o: { pic: 'rs08', sp: ['mikiri'] } },
    sakakibara: { name: '榊原鍵吉', short: '榊原', a: 7, d: 5, m: 9, rx: 2, o: { pic: 'rs09', sp: ['kabuto'] } }, // v770：榊原は兜割りだけ（力押しは島田）
    tesshu: { name: '山岡鉄舟', short: '鉄舟', a: 7, d: 6, m: 10, rx: 2, o: { pic: 'rs10' } },
    iba: { name: '伊庭八郎', short: '伊庭', a: 7, d: 5, m: 9, rx: 1, o: { pic: 'rs11', sp: ['kotengu'] } },
    kondo: { name: '近藤勇', short: '近藤', a: 6, d: 5, m: 10, rx: 1, o: { pic: 'rs12' } },
    inoue: { name: '井上源三郎', short: '井上', a: 5, d: 5, m: 9, rx: 2, o: { pic: 'rs13' } }, // v228：天然理心流免許、六番組長。温厚で頑固
    deishu: { name: '高橋泥舟', short: '泥舟', a: 6, d: 6, m: 9, rx: 2, o: { pic: 'rs14', tr: ['yari'] } }, // v230：自得院流の槍の名手（海内無双）、講武所槍術師範。鉄舟の義兄
    yakuro: { name: '斎藤弥九郎', short: '弥九郎', a: 7, d: 5, m: 7, rx: 2, o: { pic: 'rs15' } }, // v232：神道無念流・練兵館を開く。「力の斎藤」
    yoshimura: { name: '吉村貫一郎', short: '吉村', a: 6, d: 5, m: 9, rx: 2, o: { pic: 'rs16' } }, // v232：北辰一刀流・神道流、新選組の撃剣師範
    tani: { name: '谷三十郎', short: '谷', a: 5, d: 5, m: 8, rx: 2, o: { pic: 'rs17' } }, // v232：直心流・種田流槍術、新選組七番組長
    daizen: { name: '戸面雁之助', short: '戸面', a: 6, d: 5, m: 9, rx: 1, o: { pic: 'rs64', sp: ['tobasu'] } }, // v777（ダルマさん 2026-12-28）：作り話の用心棒の2人組。越後の脱藩浪人の大男
    oen: { name: 'お蝶', short: 'お蝶', a: 5, d: 4, m: 8, rx: 1, o: { pic: 'rs82', sp: ['shikomi'] } }, // v789：戸面と母屋木の仲間の謎の女。門付けの三味線弾き
    gennai: { name: '母屋木冨三郎', short: '母屋木', a: 5, d: 5, m: 8, rx: 1, o: { pic: 'rs65', sp: ['metsu'] } }, // 戸面の相棒。片目の小男
    shimada: { name: '島田魁', short: '島田', a: 5, d: 6, m: 9, rx: 2, o: { pic: 'rs18', sp: ['rikioshi'] } }, // v234：心形刀流、新選組二番組伍長。怪力の巨漢
    oishi: { name: '大石鍬次郎', short: '大石', a: 7, d: 4, m: 8, rx: 2, o: { pic: 'rs19', tr: ['hitokiri'] } }, // v234：「人斬り鍬次郎」、新選組の監察
    niimi: { name: '新見錦', short: '新見', a: 6, d: 5, m: 8, rx: 2, o: { pic: 'rs20' } }, // v236：神道無念流免許皆伝、壬生浪士組の局長の一人（芹沢派）
    matsubara: { name: '松原忠司', short: '松原', a: 5, d: 6, m: 8, rx: 2, o: { pic: 'rs21' } }, // v237：関口流柔術、新選組四番組長「今弁慶」
    hattori: { name: '服部武雄', short: '服部', a: 7, d: 5, m: 10, rx: 2, o: { pic: 'rs22', sp: ['nito'] } }, // v237：二刀流、御陵衛士。油小路で奮戦
    ito: { name: '伊東甲子太郎', short: '伊東', a: 6, d: 5, m: 8, rx: 2, o: { pic: 'rs23' } }, // v240：御陵衛士の盟主。指揮
    todo: { name: '藤堂平助', short: '藤堂', a: 6, d: 5, m: 8, rx: 2, o: { pic: 'rs24', sp: ['shodachi'] } }, // v240：魁先生
    shinohara: { name: '篠原泰之進', short: '篠原', a: 6, d: 6, m: 9, rx: 2, o: { pic: 'rs25' } }, // v241：柔術・槍、御陵衛士。油小路を生きのびた
    nakaoka: { name: '中岡慎太郎', short: '中岡', a: 4, d: 4, m: 8, rx: 2 }, // v493：近江屋の人も決闘で選べるように（顔と札は近江屋の om の札）
    tokichi: { name: '山田藤吉', short: '藤吉', a: 2, d: 3, m: 7, rx: 3, o: { armed: false, stance: 'なし', fist: true, sp: ['harite', 'taiatari'] } }, // 龍馬の従僕、素手
    watanabe: { name: '渡辺篤', short: '渡辺', a: 5, d: 4, m: 8, rx: 2 },
    takahashi: { name: '高橋安次郎', short: '高橋', a: 4, d: 4, m: 5, rx: 2 },
    doi: { name: '土肥仲蔵', short: '土肥', a: 3, d: 3, m: 5, rx: 2 },
    sakurai: { name: '桜井大三郎', short: '桜井', a: 3, d: 3, m: 5, rx: 2 },
    monai: { name: '毛内有之助', short: '毛内', a: 4, d: 5, m: 8, rx: 2, o: { pic: 'rs26' } }, // v494：御陵衛士。新選組の文学師範。油小路で討死
    suzuki: { name: '鈴木三樹三郎', short: '鈴木', a: 5, d: 5, m: 8, rx: 2, o: { pic: 'rs27' } }, // v495：伊東の弟。九番組長、御陵衛士。油小路を逃れた
    kano: { name: '加納鷲雄', short: '加納', a: 6, d: 5, m: 8, rx: 2, o: { pic: 'rs28' } }, // v496：北辰一刀流、御陵衛士。油小路を逃れた
    toyama: { name: '富山弥兵衛', short: '富山', a: 5, d: 5, m: 8, rx: 2, o: { pic: 'rs29' } }, // v497：薩摩の人、御陵衛士。油小路を逃れた
    miyabe: { name: '宮部鼎蔵', short: '宮部', a: 5, d: 6, m: 9, rx: 2, o: { pic: 'rs30' } }, // v498：肥後勤王党。池田屋で倒れる
    ota: { name: '太田市之進', short: '太田', a: 7, d: 5, m: 8, rx: 1, o: { pic: 'rs94', sp: ['rikioshi'] } }, // v854（ダルマさん 2026-12-29 22:49）：長州。のちの御堀耕助。神道無念流・斎藤弥九郎道場の塾頭
    kijima: { name: '来島又兵衛', short: '来島', a: 6, d: 5, m: 10, rx: 1, o: { pic: 'rs95', tr: ['yari'], sp: ['ikkatsu'] } }, // v856：長州。遊撃隊の総督。「鬼来島」
    yoshida: { name: '吉田稔麿', short: '稔麿', a: 6, d: 4, m: 8, rx: 2, o: { pic: 'rs31' } }, // v498：松下村塾四天王。池田屋で倒れる
    mochizuki: { name: '望月亀弥太', short: '望月', a: 5, d: 5, m: 8, rx: 2, o: { pic: 'rs32' } }, // v499：土佐、勝の海軍塾。池田屋で倒れる
    yamazaki: { name: '山崎烝', short: '山崎', a: 5, d: 5, m: 9, rx: 2, o: { pic: 'rs41' } }, // v568：新選組の監察。池田屋の夜
    otaka: { name: '大高忠兵衛', short: '大高', a: 6, d: 4, m: 8, rx: 2, o: { pic: 'rs42' } }, // v568：播磨の志士。池田屋の夜
    kunieda: { name: '国枝大二郎', short: '国枝', a: 5, d: 4, m: 8, rx: 2, o: { pic: 'rs43' } }, // v570：小説「三条磧乱刃」の新入り隊士（作り話の人）
    sugano: { name: '菅野平兵衛', short: '菅野', a: 6, d: 5, m: 9, rx: 2, o: { pic: 'rs44' } }, // v570：同じ小説の肥後の浪士（作り話の人）
    hikoroku: { name: '後家鞘の彦六', short: '彦六', a: 7, d: 5, m: 9, rx: 1, o: { pic: 'rs46', sp: ['nukiuchi'] } }, // v573：小説「花屋町の襲撃」の居合の達人（のちの土居通夫）
    nakai: { name: '中井庄五郎', short: '中井', a: 6, d: 4, m: 8, rx: 1, o: { pic: 'rs47', sp: ['nukiuchi'] } }, // v573：十津川郷士。天満屋で討死
    mutsu: { name: '陸奥陽之助', short: '陸奥', a: 4, d: 4, m: 9, rx: 2, o: { pic: 'rs48' } }, // v573：海援隊。のちの陸奥宗光
    miura: { name: '三浦休太郎', short: '三浦', a: 3, d: 4, m: 7, rx: 2, o: { pic: 'rs49' } }, // v573：紀州藩の公用人
    kitazoe: { name: '北添佶摩', short: '北添', a: 5, d: 4, m: 8, rx: 2, o: { pic: 'rs33' } }, // v500：土佐勤王党。池田屋で倒れる
    miyoshi: { name: '三吉慎蔵', short: '三吉', a: 7, d: 5, m: 9, rx: 2, o: { pic: 'rs34', tr: ['yari'] } }, // v501：長府藩士、宝蔵院流の槍。寺田屋で龍馬と戦う
    oryo: { name: 'お龍', short: 'お龍', a: 1, d: 3, m: 8, rx: 2, o: { pic: 'rs35', armed: false, stance: 'なし', fist: true } } // v501：寺田屋の養女、楢崎龍。戦わない人（素手）
  };
  const L2I = t => { const m = /^([A-Z]+)(\d+)$/.exec(t); let r = 0; for (const ch of m[1]) r = r * 26 + ch.charCodeAt(0) - 64; return (r - 1) * COLS + (+m[2] - 1); };
  const xyI = (x, y) => { const r = Math.round((y - 28.5) / (S * 1.5)), c = Math.round((x - 22.5 - (r % 2 ? 18 : 0)) / 36); return r * COLS + c; }; // v477：盤の座標 → マス
  // 決闘の盤。a・b は東と西の人を置く中心
  // v740（ダルマさん 2026-12-26 16:16）：チャンバラで選べる場所は、いまシナリオで遊べる盤だけ。off:1 は一覧に出さない（前の保存は開ける）。シナリオに使うようになったら off を外す
  const DUEL_MAPS = {
    kawara: Object.assign({ off: 1, t: '河原町（高瀬川）', fl: 5 }, duo(5, 10, 9, 25, 9)), // v323：高瀬川の盤に（前は近江屋の前の通り）
    jinja: Object.assign({ off: 1, t: '竹やぶの荒れ神社', fl: 8 }, duo(8, 13, 10, 37, 10)),
    gion: { t: '祇園・白川（夜桜）', fl: 7, a: 24 * COLS + 2, b: 34 * COLS + 2 }, // 90cmの盤（31×58）。大和橋の北と南。前の五条の盤は使わない
    nagaya: { t: '京の長屋（冬の夜）', fl: 19, a: L2I('N17'), b: L2I('X18') }, // v903：90cmの盤（31×42）。井戸端の北と南
    roji: { t: '寺町の路地（春の夜）', fl: 20, a: L2I('T18'), b: L2I('T4') }, // v920：90cmの盤（20×44）。井戸の辻と、路地の西の端
    kiyamachi: { off: 1, t: '木屋町（雪の夜）', fl: 6, a: 15 * COLS + 10, b: 38 * COLS + 12 }, // v412：1マス80cm の盤（31×64）。前と同じ通りの場所
    ponto: { t: '先斗町（月夜）', fl: 4, a: L2I('U17'), b: L2I('AD16') }, // v652：新しい盤（31×58）
    pontoyuki: { t: '先斗町（雪の夜）', fl: 4, a: L2I('U17'), b: L2I('AD16') },
    sakura: Object.assign({ t: '外桜田の通り', fl: 2 }, duo(2, 15, 10, 25, 10)),
    yagi: { t: '八木邸', fl: 3, a: y90(10, 9), b: y90(22, 9) },
    yagi2: { off: 1, t: '八木邸（新）', fl: 15, a: 5 * COLS + 5, b: 13 * COLS + 4 }, // v613
    teradaya: { t: '伏見 寺田屋', fl: 10, flb: 12, a: 37 * COLS + 9, b: 36 * COLS + 9 }, // v671：90cmの盤。西は一階の店の土間、東は二階の雪の間から
    abura: { t: '油小路（七条の辻・月夜）', fl: 11, a: L2I('AB15'), b: L2I('AK16') }, // v749：90cmの盤
    ikedaya: { t: '三条小橋 池田屋', fl: 13, flb: 14, a: 37 * COLS + 10, b: 35 * COLS + 8 }, // v479：西は一階の玄関の土間、東は表の二階の八畳から（v669：90cmの盤）
    sumiya: { t: '島原 角屋（臥龍松の庭）', fl: 9, a: L2I('R6'), b: L2I('H15') } // v689：90cmの盤
  };
  // v464：決闘の始めの間合いを10マス（約8m）ほどに。二人の間の線の上で、歩けて道がつながるマスへ寄せる
  const pullIn = (m, n = 10) => { const fl = m.fl; if (dist(m.a, m.b) <= n) return; const ax = cx(m.a), ay = cy(m.a), bx = cx(m.b), by = cy(m.b);
    const near = (x, y) => { let b = -1, bd = 1e9; for (let j = 0; j < N; j++) if (HXI[fl][j].walk && inFl(fl, j)) { const d = Math.hypot(cx(j) - x, cy(j) - y); if (d < bd) { bd = d; b = j; } } return b; };
    for (let t = 0; t < .5; t += .01) { const a = near(ax + (bx - ax) * t, ay + (by - ay) * t), b = near(bx + (ax - bx) * t, by + (ay - by) * t); if (a >= 0 && b >= 0 && dist(a, b) <= n && bfsOK(fl, a, b)) { m.a = a; m.b = b; return; } } };
  const bfsOK = (fl, a, b) => { if (a === b) return true; const seen = new Set([a]), q = [a]; while (q.length) { const i = q.shift(); for (let d = 0; d < 6; d++) { const j = NB[i * 6 + d]; if (j < 0 || seen.has(j) || !mvOK(fl, i, d)) continue; if (j === b) return true; seen.add(j); q.push(j); } } return false; };
  for (const k in DUEL_MAPS) if (DUEL_MAPS[k].flb == null) pullIn(DUEL_MAPS[k]);
  const TEST_NEAR_STAIRS = false; // true にすると見廻組を一階の階段の近くから始める（試し用）
  const ENVN = (k, d) => +((typeof process !== 'undefined' && process.env && process.env[k]) || d), IKE_H = ENVN('IKE_H', 40), OSH_D = ENVN('OSH_D', 8), IKE_N = ENVN('IKE_N', 2), SJ_E = ENVN('SJ_E', 3), SJ_P = ENVN('SJ_P', 1.2), SAN_H = ENVN('SAN_H', 20), AB_N = ENVN('AB_N', 4), AB_L = ENVN('AB_L', 3), AB_D = ENVN('AB_D', 3), HAN_D = ENVN('HAN_D', 2), HAN_K = ENVN('HAN_K', 4), TD_D = ENVN('TD_D', 40), TD_L = ENVN('TD_L', 4), TD_O = ENVN('TD_O', 0), HAN_L = ENVN('HAN_L', 3), SAN_D = ENVN('SAN_D', 5); // v568：池田屋（土方の着く遅れ・逃げ切る人数）
  // v786（ダルマさん 2026-12-28）：シナリオの人物の剣客札（Gemini の絵）。場面と名前で札を決める（同じ名前の別人がいるため）
  const SC_PIC = { rikishi: { 熊川熊次郎: 'rs85', '力士 一': 'rs86', '力士 二': 'rs87', '力士 三': 'rs88', '力士 四': 'rs89', '力士 五': 'rs90', '力士 六': 'rs91' }, oshigari: { 島村伝蔵: 'rs66', 黒岩源八郎: 'rs67', 堀辰之助: 'rs68', 森喜三次: 'rs70' }, hikeshi: { 新門辰五郎: 'rs69', '子分 新吉': 'rs71', '辰五郎の子分 亀吉': 'rs72', 名張屋新蔵: 'rs73' }, aratame: { 小鉄の子分: 'rs74' }, futatsu: { 名張屋新蔵: 'rs73', 小鉄の子分: 'rs74', 黒岩源八郎: 'rs67', 赤松兵庫: 'rs83' }, dochu: { 島村伝蔵: 'rs66', 黒岩源八郎: 'rs67', 堀辰之助: 'rs68', 森喜三次: 'rs70' }, keigo: { 島村伝蔵: 'rs66', 黒岩源八郎: 'rs67', 堀辰之助: 'rs68', 森喜三次: 'rs70', 赤松兵庫: 'rs83', 宇野十蔵: 'rs84' }, karakuri: { 黒岩源八郎: 'rs67', 赤松兵庫: 'rs83', 宇野十蔵: 'rs84' }, sannin: { 島村伝蔵: 'rs66', 黒岩源八郎: 'rs67', 堀辰之助: 'rs68', 森喜三次: 'rs70', 赤松兵庫: 'rs83', 宇野十蔵: 'rs84' }, kadowakashi: { 名張屋新蔵: 'rs73' },
    shinobi: { 島村伝蔵: 'rs66', 黒岩源八郎: 'rs67', 堀辰之助: 'rs68', 森喜三次: 'rs70', 赤松兵庫: 'rs83', 宇野十蔵: 'rs84' },
    teradaya: { 村瀬主水: 'rs75', 木田半蔵: 'rs76', 奥野伝八: 'rs77', 沼田権六: 'rs78', 留吉: 'rs79', 佐川庄助: 'rs80', 弥市: 'rs81' } };
  function prep(st) { if (st.kind === 'aratame') return arPrep(st); if (st.sn) return snPrep(st); if (st.wn) return wnPrep(st); if (st.kg) return kgPrep(st); } // 始める前に、種から決めること（2台でも同じ）
  function scenario(kind = 'omiya', cfg) { const w0 = WC; WC = kind === 'serizawa' ? SZ : NAGA; let s; try { s = scenario0(kind, cfg); } finally { WC = w0; } { const pm = SC_PIC[kind]; if (pm) for (const u of s.units) if (pm[u.name]) u.pic = pm[u.name]; } if (s.dice == null) s.dice = 1; if (s.crit == null) s.crit = true; if (!s.kd) { const o = Object.fromEntries((s.open || []).map(k => [k, 1])); s.kd = { tosa: Object.assign({}, o), mima: Object.assign({}, o) }; } return s; } // v266：ふつうはさいころ1つ・出目は小さいほど良い・1は会心／紙一重
  function scenario0(kind = 'omiya', cfg) {
    const P = (name, side, fl, i, dir, a, d, m, rx, opt = {}) => Object.assign({ name, side, fl, i, dir, atk: a, def: d, mor: m - 2, life: m - 2, rx, stance: '中段', armed: true, ki: 0, delay: 0, wounds: 0, out: false, mods: { atk: 0, def: 0 }, norun: false, lead: 0, rxUsed: false }, opt);
    if (kind === 'duel') { // 決闘（v213）：盤と人物を選ぶ。東（tosa）と西（mima）に1〜5人ずつ。cfg = { map, tosa:[key], mima:[key] }
      const c = Object.assign({ map: 'kawara', tosa: ['ryoma'], mima: ['sasaki'] }, cfg || {}), M = DUEL_MAPS[c.map] || DUEL_MAPS.kawara;
      let terr = null, base = null;
      if (c.map === 'sakura') { base = scenario('sakurada'); terr = {}; for (const k in base.terr) if (['moat', 'back'].includes(base.terr[k])) terr[k] = base.terr[k]; } // 雪の地形は使わない
      else if (isYg(c.map)) { XOBS.clear(); }
      else if (M.fl >= 4) { XOBS.clear(); }
      else { XOBS.clear(); [[34, 9, '大八車'], [34, 10, '大八車'], [36, 8, '天水桶'], [36, 12, '天水桶'], [33, 6, '柳'], [37, 15, '柳'], [33, 13, '天水桶']].forEach(([rr, cc, k]) => XOBS.set(rr * COLS + cc, k)); }
      const fl = M.fl, used = new Set(), U = [];
      const spots = (a, n, fl) => { const out = []; const cand = []; for (let i = 0; i < N; i++) if (HXI[fl][i].walk && !XOBS.has(i) && !used.has(fl * N + i) && !(STAIRS.some(S => S.hi === fl && S.cells.includes(i))) && (!M.area || M.area(HXI[fl][i]))) cand.push(i);
        cand.sort((x, y) => dist(x, a) - dist(y, a) || Math.abs(cy(x) - cy(a)) - Math.abs(cy(y) - cy(a)) || x - y);
        for (const i of cand) { if (out.length >= n) break; if (!bfsOK(fl, a, i)) continue; out.push(i); used.add(fl * N + i); } return out; };
      for (const [sd, a, foe, f2] of [['tosa', M.a, M.b, fl], ['mima', M.b, M.a, M.flb != null ? M.flb : fl]]) { const keys = (c[sd] || []).filter(k => ROSTER[k]).slice(0, 5), at = spots(a, keys.length, f2);
        keys.forEach((k, n) => { const R0 = ROSTER[k]; U.push(P(R0.name, sd, f2, at[n], angDir(at[n], foe), R0.a, R0.d, R0.m, R0.rx, Object.assign({ short: R0.short, key: k }, R0.o || {}))); }); }
      U.forEach((u, k) => { u.id = k; if (u.kodachi === undefined && (u.sp || []).includes('kodachi')) u.kodachi = true; });
      if (terr) for (const u of U) delete terr[u.i];
      return Object.assign({ kind, map: c.map, cfg: c, obs: [...XOBS].map(([i, k]) => ({ i, k })), units: U, items: [], turn: 1, maxTurn: 0, seed: 0, log: [], last: {}, over: null, ryomaHint: { fl, i: M.b } }, terr ? { terr, tfl: fl } : {});
    }
    if (kind === 'sakurada') { // 桜田門外の変：雪の朝、浪士が井伊大老の駕籠を襲う
      const at = (rr, c) => rc(2, rr, c); XOBS.clear(); Object.entries({}).forEach(([i, k]) => XOBS.set(+i, k));
      const F2 = (n, sd, i, dir, a, d, m, rx, o = {}) => Object.assign(P(n, sd, 2, i, dir, a, d, m, rx, o), { norun: true });
      const U = [
        F2('関鉄之介', 'tosa', at(24, 3), 1, 5, 4, 8, 2, { short: '関', lead: true, pic: 'sk00' }),
        F2('森五六郎', 'tosa', at(24, 17), 1, 6, 4, 8, 2, { short: '森', pic: 'sk01' }),
        F2('黒沢忠三郎', 'tosa', at(25, 2), 1, 5, 4, 7, 2, { short: '黒沢', pic: 'sk02' }),
        F2('有村次左衛門', 'tosa', at(25, 18), 2, 6, 4, 8, 2, { short: '有村', pic: 'sk03' }),
        F2('稲田重蔵', 'tosa', at(26, 1), 0, 5, 4, 7, 2, { short: '稲田', pic: 'sk04' }),
        F2('広岡子之次郎', 'tosa', at(26, 19), 2, 5, 3, 7, 2, { short: '広岡', pic: 'sk05' }),
        F2('井伊直弼', 'mima', at(28, 10), 4, 0, 4, 9, 3, { short: '井伊', kago: true, armed: false, stance: 'なし', pic: 'sk06' }),
        F2('河西忠左衛門', 'mima', at(27, 9), 4, 6, 5, 9, 2, { short: '河西', pic: 'sk07', sp: ['nito'] }),
        F2('永田太郎兵衛', 'mima', at(27, 11), 4, 5, 5, 8, 2, { short: '永田', pic: 'sk08', sp: ['nito'] }),
        F2('日下部三郎右衛門', 'mima', at(25, 10), 4, 5, 4, 8, 2, { short: '日下部', fukuro: true, armed: false, stance: 'なし', pic: 'sk09' }),
        F2('小河原秀之丞', 'mima', at(26, 9), 4, 4, 4, 8, 3, { short: '小河原', fukuro: true, armed: false, stance: 'なし', pic: 'sk10' }),
        F2('加田九郎太', 'mima', at(26, 11), 4, 4, 4, 7, 3, { short: '加田', fukuro: true, armed: false, stance: 'なし', pic: 'sk11' }),
        F2('沢村軍六', 'mima', at(29, 9), 4, 4, 4, 7, 3, { short: '沢村', fukuro: true, armed: false, stance: 'なし', pic: 'sk12' }),
        F2('越石源次郎', 'mima', at(30, 10), 4, 4, 4, 7, 3, { short: '越石', fukuro: true, armed: false, stance: 'なし', pic: 'sk13' })
      ];
      const T0 = sakuradaTerr(U), north = i => i - SHIFT * COLS, terr = {};
      // 雪・氷・ぬかるみ・雪の山は行列と一緒に北へ。濠ぎわ・壁ぎわ・物陰は盤の絵に合わせてそのまま
      for (const k in T0) if (T0[k] === 'moat') terr[k] = T0[k];
      for (const k in T0) if (['deep', 'ice', 'mud', 'high'].includes(T0[k])) { const j = north(+k); if (j >= 0 && HXI[2][j].walk && !XOBS.has(j) && !terr[j]) terr[j] = T0[k]; }
      for (const k in T0) if (T0[k] === 'back' && !terr[k]) terr[k] = T0[k];
      for (const u of U) if (u.side === 'mima') u.i = north(u.i);
      for (const u of U) delete terr[u.i];
      delete terr[GOAL];
      // 屋台はマス数ぶんを通れなくする。地形は先に決めて、屋台の下だけ消し、まわりを物陰にする（偶数の行を起点に並べる）
      // v188：盤の絵（b3）に描きこんだ番所・松・小さな木の場所（盤の座標）から、通れないマスを決める。屋台はなくした
      const inR = (x0, x1, y0, y1) => i => cx(i) >= x0 && cx(i) <= x1 && cy(i) >= y0 && cy(i) <= y1, inC = (x, y, r) => i => Math.hypot(cx(i) - x, cy(i) - y) <= r;
      const near = (x, y) => i => { let b = -1, bd = 1e9; for (let j = 0; j < N; j++) if (HXI[2][j].walk) { const d = Math.hypot(cx(j) - x, cy(j) - y); if (d < bd) { bd = d; b = j; } } return i === b; };
      const pick = f => { const out = []; for (let i = 0; i < N; i++) if (HXI[2][i].walk && f(i)) out.push(i); return out; };
      const stalls = []; // v325：新しい盤では番所・櫓・木は盤のデータ（通れないマス）にした
      for (const s of stalls) for (const i of s.cells) { XOBS.set(i, s.tree ? '木' : s.n === 'banshou' ? '番所' : '屋台'); delete terr[i]; }
      // 3対5（井伊を含む。盤が読める人数に）。地形は14人ぶんの立ち位置をよけて決めてから、人を減らす
      const V = U.filter(u => ['関', '森', '有村', '井伊', '河西', '永田', '日下部', '小河原'].includes(u.short));
      V.forEach((u, k) => { u.id = k; if (u.short === '河西') u.lead = true; });
      const kago = V.find(u => u.kago), zone = (a, b) => { const out = []; for (let i = 0; i < N; i++) { const h = HXI[2][i], d = dist(i, kago.i); if (h.walk && !XOBS.has(i) && i !== kago.i && i !== GOAL && d >= a && d <= b) out.push(i); } return out; };
      return { kind, obs: [...XOBS].map(([i, k]) => ({ i, k })), units: V, items: [], turn: 1, maxTurn: 0, seed: 0, log: [], last: {}, over: null, ryomaHint: { fl: 2, i: kago.i }, goal: GOAL, terr, stalls, leaderMorale: true, command: true, deploy: { tosa: zone(Math.round(4 * KF(2)), Math.round(13 * KF(2))).filter(i => HXI[2][i].name === '雪の広場' && cy(i) <= KF(2) * (OY + 27 * 1.5 * S)), mima: zone(1, Math.round(4 * KF(2))).filter(i => HXI[2][i].name === '雪の広場') } }; // v325：浪士は広場の北側（橋の口の左右）に、護衛は駕籠のまわりに
    }
    if (kind === 'honma') { // v324：本間精一郎の暗殺（文久二年閏八月二十日 夜、木屋町・先斗町）。本間ひとりを刺客が待ち伏せる
      XOBS.clear(); const at = (rr, c) => rc(4, rr, c), R0 = k => ROSTER[k];
      const goal = L2I('BB17'), // v330：新しい先斗町の盤に合わせて置き直し
        H = (nm, sd, i, foe, a, d, m, rx, o) => P(nm, sd, 4, i, angDir(i, foe), a, d, m, rx, o);
      const U = [
        H('本間精一郎', 'tosa', L2I('J12') /* v979（ダルマさん 2027-01-02 23:27）：置屋の中から始まる */, L2I('J15'), 6, 5, 9, 2, { short: '本間', pic: 'rs36' })/* v967（ダルマさん 2027-01-02 17:15「本間　はじめの遅れをなくす」）：酔い（始めの2巡、2歩まで・攻め守り−1・足音2倍）をやめた */,
        H(R0('shinbei').name, 'mima', L2I('AK13'), L2I('AK16'), R0('shinbei').a, R0('shinbei').d, R0('shinbei').m, 1, Object.assign({ short: R0('shinbei').short }, R0('shinbei').o)),
        H(R0('izo').name, 'mima', L2I('AC21'), L2I('AC17'), /* v472：新しい絵で茶屋三と四のあいだが家になったので、茶屋二と三のあいだの抜け道に潜む */ R0('izo').a, R0('izo').d, R0('izo').m, 1, Object.assign({ short: R0('izo').short, lead: 1 }, R0('izo').o)),
        H('平井収二郎', 'mima', L2I('U11'), L2I('U15'), /* v586：北の路地は U の1列だけになった */ 5, 4, 7, 2, { short: '平井', pic: 'rs37' }),
        H('島村衛吉', 'mima', L2I('U10'), L2I('U15'), 6, 4, 8, 2, { short: '島村', pic: 'rs38' }),
        H('弘瀬健太', 'mima', L2I('AZ16') /* v961：提灯の光の外 */, L2I('AC17'), 5, 3, 7, 2, { short: '弘瀬', pic: 'rs39' }),
        H('田辺豪次郎', 'mima', L2I('AZ17'), L2I('AC17'), 5, 3, 7, 2, { short: '田辺', pic: 'rs40' })
      ];
      U.forEach((u, k) => { u.id = k; });
      return { kind, obs: [], units: U, items: [], turn: 1, maxTurn: 0, /* v489：逃げる場面は巡の制限なし */ seed: 0, log: [], last: {}, over: null, ryomaHint: { fl: 4, i: L2I('I16') }, deploy: { tosa: HM_ZT(), mima: HM_ZM() } }; /* v430：盤が k 倍なので巡も k 倍 */
    }
    if (kind === 'brawl') { // 乱戦：河原町通。新選組2人と浪人3人が出会う
      const at = id => at90(0, id); // 90cmの盤：河原町通は石畳 AQ・溝 AR・土の道 AS〜AU
      XOBS.clear(); [['AS11', '大八車'], ['AS12', '大八車'], ['AU10', '天水桶'], ['AU15', '天水桶'], ['AQ8', '柳'], ['AU18', '柳'], ['AQ15', '天水桶']].forEach(([id, k]) => XOBS.set(at(id), k));
      const U = [
        P('浪人 黒木弥十郎', 'tosa', 0, at('AS5'), 0, 5, 4, 7, 2, { short: '黒木', pic: null }),
        P('浪人 赤松源吾', 'tosa', 0, at('AT6'), 0, 5, 3, 7, 2, { short: '赤松', pic: null }),
        P('浪人 柴田小平太', 'tosa', 0, at('AU5'), 0, 4, 4, 6, 3, { short: '柴田', pic: null }),
        P('沖田総司', 'mima', 0, at('AS18'), 3, 7, 5, 9, 1, { short: '沖田', pic: 'yg04', sp: ['sandan'] }),
        P('永倉新八', 'mima', 0, at('AT17'), 3, 6, 5, 9, 1, { short: '永倉', pic: 'rs00', sp: ['mikiri'] })
      ];
      U.forEach((u, k) => { u.id = k; });
      return { kind, obs: [...XOBS].map(([i, k]) => ({ i, k })), units: U, items: [], turn: 1, maxTurn: 0, seed: 0, log: [], last: {}, over: null, ryomaHint: { fl: 0, i: U[0].i }, maxTurn: 15 };
    }
    const SUMIYA_D = ENVN('SUMIYA_D', 7), SUM_S = ((typeof process !== 'undefined' && process.env && process.env.SUM_S) || 'BE4,BF3,BF5').split(',');
    if (kind === 'sumiya') { // v470：島原 角屋「刀は玄関に」（作り話）。志士が豪商と密談しているところへ、新選組が見回りと称して刀を持ったまま上がり込む。v689：90cmの盤（一階 f10・二階 f17）。密談は二階の青貝の間、刀は一階の帳場の刀箪笥
      XOBS.clear(); const c = L2I, R0 = k => ROSTER[k];
      const ros = (k, sd, fl, id, look, o = {}) => { const r = R0(k); return P(r.name, sd, fl, c(id), angDir(c(id), c(look)), r.a, r.d, r.m, sd === 'tosa' ? 2 : 1, Object.assign({ short: r.short }, r.o, o)); };
      const bare = { armed: false, stance: 'なし' };
      const U = [
        P('豪商 丹波屋', 'tosa', 16, c('AB14'), angDir(c('AB14'), c('Z14')), 2, 2, 6, 3, { short: '丹波屋', pic: 'rs57', merchant: true, armed: false, stance: 'なし' }),
        ros('kogoro', 'tosa', 16, 'Y13', 'AA14', { lead: 1 }), ros('takechi', 'tosa', 16, 'Z15', 'AB14'), /* v761（ダルマさん 2026-12-27）：刀は角屋の小僧が二階へ届けた。志士は5人とも二階で、刀を持って始める。置き場所は始める前に選ぶ（相手には見えない） */
        ros('hanjiro', 'tosa', 16, 'AD13', 'AB14'), ros('shinbei', 'tosa', 16, 'AD15', 'AB14'),
        ros('nagakura', 'mima', 9, SUM_S[0], 'AZ4', { lead: 1 }), ros('saito', 'mima', 9, SUM_S[1], 'AZ4'),
        ros('harada', 'mima', 9, SUM_S[2], 'AZ4'), ros('todo', 'mima', 9, 'A14', 'C14', { delay: SUMIYA_D, stay: true })
      ];
      U.forEach((u, k) => { u.id = k; });
      const ZT = SUM_ROOMS.flatMap(nm => SUM_Z(16, nm)), ZM = SUM_Z(9, '門口');
      return { kind, obs: [], units: U, items: [], turn: 1, seed: 0, log: [], last: {}, over: null, ryomaHint: { fl: 16, i: U[0].i }, maxTurn: 0, deploy: { tosa: ZT, mima: ZM } };
    }
    if (kind === 'sanjo') { // v570：河原の助太刀（作り話）。司馬遼太郎「三条磧乱刃」の筋を借りた。井上と国枝が二人だけで肥後の浪士の宿へ斬り込み、両方に助太刀が来る。盤は先斗町と鴨川の河原（f5）
      XOBS.clear(); const c = t => { for (let i = 0; i < N; i++) if (idOf(i) === t) return i; };
      const ros = (k, sd, at, look, o = {}) => { const r = ROSTER[k]; return P(r.name, sd, 4, c(at), angDir(c(at), c(look)), r.a, r.d, r.m, sd === 'tosa' ? 2 : 1, Object.assign({ short: r.short }, r.o, o)); };
      const H = (nm, sh, at, a, d, m, pic = null) => P(nm, 'tosa', 4, c(at), angDir(c(at), c('S28')), a, d, m, 2, { short: sh, pic, delay: SAN_D });
      const U = [ros('sugano', 'tosa', 'M22', 'M19', { stay: true, lead: 1 }), H('隈部小平太', '隈部', 'AF27', 6, 4, 8, 'rs45'), H('田尻源内', '田尻', 'AG28', 5, 5, 8, 'rs55'), H('蒲池弥一郎', '蒲池', 'AF29', 5, 4, 8, 'rs56'),
        ros('inoue', 'mima', 'J16', 'J19', { lead: 1 }), ros('kunieda', 'mima', 'L16', 'L19'), ros('okita', 'mima', 'AK7', 'AK11', { stay: true, delay: SAN_H }), ros('harada', 'mima', 'AK8', 'AK12', { stay: true, delay: SAN_H })];
      U.forEach((u, k) => { u.id = k; });
      const ZT = [], ZM = []; for (let i = 0; i < N; i++) { const h = HXI[4][i], r = Math.floor(i / COLS), q = i % COLS; if (!h.walk || !inFl(4, i)) continue;
        if (h.name === '河原' && r >= 30 && r <= 36 && q >= 25) ZT.push(i); if ((h.name === '先斗町通' && r >= 5 && r <= 17 && q <= 16) || (h.name === '河原' && r >= 6 && r <= 15 && q >= 26)) ZM.push(i); }
      return { kind, obs: [], units: U, items: [], turn: 1, seed: 0, log: [], last: {}, over: null, ryomaHint: { fl: 4, i: c('M22') }, maxTurn: 0, deploy: { tosa: ZT, mima: ZM } };
    }
    if (kind === 'shinobi') { // v817・v822：密書を探せ。角屋の盤（一階 9・二階 16）。お蝶は裏の道で控えていて、戸面か母屋木が倒れると来る
      XOBS.clear(); const c = L2I, ro = (k, at, o = {}) => { const r = ROSTER[k]; return P(r.name, 'tosa', k === 'oen' ? 9 : 16, c(at), k === 'oen' ? angDir(c(at), c('O16')) : 3, r.a, r.d, r.m, 2, Object.assign({ short: r.short, yojinbo: 1 }, r.o, o)); };
      const g = (nm, sh, fl, at, a, d, m, o = {}) => P(nm, 'mima', fl, c(at), 0, a, d, m, 1, Object.assign({ short: sh, pic: null }, o));
      const U = [ro('daizen', 'V15', { lead: 1 }), ro('gennai', 'V16'), ro('oen', 'BA10', { stay: true, hid: 1, delay: 999 }), P('小鉄の子分', 'tosa', 9, c('AM4'), 0, 5, 4, 8, 2, { short: '子分', pic: 'rs74', stay: true, hid: 1, delay: 999 }),
        g('黒岩源八郎', '黒岩', 9, 'AK12', 6, 5, 9, { lead: 1 }), g('島村伝蔵', '島村', 9, 'AE10', 5, 4, 8), g('堀辰之助', '堀', 9, 'AH14', 5, 4, 8), g('森喜三次', '森', 9, 'AO13', 5, 5, 8), g('赤松兵庫', '赤松', 9, 'AL15', 6, 4, 8), g('宇野十蔵', '宇野', 9, 'AG16', 5, 4, 8, { tr: ['yari'] })];
      U.forEach((u, k) => { u.id = k; });
      const W = i => HXI[9][i].walk && inFl(9, i), A = [...Array(N).keys()], ex = snExit('裏').concat(snExit('表'));
      const ZT = A.filter(i => W(i) && HXI[9][i].name === '台所'), ZU = A.filter(i => HXI[16][i] && HXI[16][i].walk && inFl(16, i) && HXI[16][i].name === '露台'); // v981（ダルマさん 2027-01-03 00:56 の写真）：用心棒は二階の露台、浪人は一階の台所から
      return { kind, obs: [], units: U, items: [], turn: 1, seed: 0, log: [], last: {}, over: null, ryomaHint: { fl: 9, i: c('AI18') }, maxTurn: 0, exitC: ex, deploy: { tosa: ZU, mima: ZT, fl: { tosa: 16, mima: 9 } },
        sn: { al: 0, cd: [12, 0], box: [{ fl: 9, i: c('F23'), nm: '松の間' }], real: 0, by: null, at: null, got: 0, lock: { 裏: 1, 表: 1 }, door: '裏', help: 0, kd: { tosa: 0, mima: 0 }, pk: [[0, 0]], bk: [0], wp: {}, wd: {} } };
    }
    if (kind === 'sannin' || kind === 'kadowakashi') { // v790（ダルマさん 2026-12-28「イ　ウ」）：用心棒の2人組と、謎の女お蝶の場面（作り話）
      XOBS.clear(); const c = (r, q) => r * COLS + q;
      const mk = fl => (nm, sh, sd, at, look, a, d, m, o = {}) => P(nm, sd, fl, c(...at), angDir(c(...at), c(...look)), a, d, m, sd === 'tosa' ? 2 : 1, Object.assign({ short: sh, pic: null }, o));
      const ro = (pp, k, sd, at, look, o = {}) => { const r = ROSTER[k]; return pp(r.name, r.short, sd, at, look, r.a, r.d, r.m, Object.assign({ yojinbo: 1 }, r.o, o)); };
      if (kind === 'sannin') { // 三人の用心棒（v835・ダルマさん 2026-12-29 09:23〜12:12）：戸面と母屋木の住む長屋（盤 f20＝階19）。黒岩が、三人に横取りされた金を取り返しに来る。三人は罠を仕掛けて待つ
        const pp = mk(WC.fl), at = id => { const i = L2I(id); return [Math.floor(i / COLS), i % COLS]; }, U = [ro(pp, 'daizen', 'tosa', at('V7'), at('X7'), { lead: 1 }), ro(pp, 'gennai', 'tosa', at('Q11'), at('O11')), ro(pp, 'oen', 'tosa', at('R3'), at('P3')),
          pp('黒岩源八郎', '黒岩', 'mima', at('AN12'), at('AK12'), 6, 5, 9, { lead: 1 }), pp('島村伝蔵', '島村', 'mima', at('AL11'), at('AJ11'), 5, 4, 8), pp('堀辰之助', '堀', 'mima', at('AL12'), at('AJ12'), 5, 4, 8),
          pp('森喜三次', '森', 'mima', at('AM9'), at('AK9'), 5, 5, 8), pp('赤松兵庫', '赤松', 'mima', at('AM14'), at('AK13'), 6, 4, 8), pp('宇野十蔵', '宇野', 'mima', at('AN9'), at('AK9'), 5, 4, 8, { tr: ['yari'] })];
        U.forEach((u, k) => { u.id = k; }); const ZT = [], ZM = [], bx = WN_BOX.map(b => L2I(b[1])), gt = L2I('AK11');
        for (let i = 0; i < N; i++) { const h = HXI[WC.fl][i]; if (!h.walk || !inFl(WC.fl, i) || bx.includes(i)) continue; if (/^(tatami|doma|wood|engawa)$/.test(h.area)) ZT.push(i); /* v973（ダルマさん 2027-01-02 20:49〜20:54「1 OK」）：用心棒を置けるのは建物の中だけ（路地・井戸端・どぶ板・稲荷社・湯船は不可） */ else if (h.name === '表の通り' && dist(i, gt) <= 7) ZM.push(i); }
        return { kind, obs: [], units: U, items: [], turn: 1, seed: 0, log: [], last: {}, over: null, ryomaHint: { fl: WC.fl, i: L2I('T6') }, maxTurn: 0, dark: true, deploy: { tosa: ZT, mima: ZM }, exitC: ['AK11', 'AK12', 'C28', 'C29'].map(L2I), wn: { box: [], tr: {}, by: null, at: null, got: 0 } };
      }
      // かどわかし：八木邸の盤（f3）。名張屋の一家にさらわれたお蝶を、戸面と母屋木が雨の夜に助け出す。お蝶は縛られている（すぐそばに味方が立つと縄が解ける）
      const pp = mk(3), U = [ro(pp, 'oen', 'tosa', [9, 11], [9, 9], { bound: true, stance: 'なし' }), ro(pp, 'daizen', 'tosa', [24, 20], [24, 16], { lead: 1 }), ro(pp, 'gennai', 'tosa', [25, 20], [25, 16]),
        pp('名張屋新蔵', '新蔵', 'mima', [10, 12], [10, 10], 6, 5, 10, { lead: 1 }), pp('名張屋の子分 源太', '源太', 'mima', [14, 10], [16, 10], 5, 4, 8, { pic: 'rs62' }), pp('名張屋の子分 与七', '与七', 'mima', [18, 7], [20, 7], 5, 4, 8, { pic: 'rs61' }), pp('名張屋の子分 猪之助', '猪之助', 'mima', [9, 6], [9, 8], 5, 4, 8, { pic: 'rs63' })];
      U.forEach((u, k) => { u.id = k; });
      const W = i => HXI[3][i] && HXI[3][i].walk && inFl(3, i), ex = [...Array(N).keys()].filter(i => W(i) && ((HXI[3][i].name === '門' && i % COLS >= 20) || Math.floor(i / COLS) === 0));
      const Zm = [...Array(N).keys()].filter(i => W(i) && ['西の部屋', '奥の間', '四の部屋', '中の間', '土間', '内玄関', '縁側', '本玄関'].includes(HXI[3][i].name) && !U.some(u => u.i === i));
      return { kind, obs: [], units: U, items: [], turn: 1, seed: 0, log: [], last: {}, over: null, ryomaHint: { fl: 3, i: U[0].i }, maxTurn: 0, rain: true, dark: true, exitC: ex, deploy: { mima: Zm } };
    }
    if (kind === 'keigo') { // v921：勝海舟の警護（ダルマさん 2027-01-01 10:09〜10:22「おk」。決まったことの全部は docs/irai_katsu.md）。寺町の路地（fl 20）
      XOBS.clear(); const pp = (nm, sh, sd, at, look, a, d, m, o = {}) => P(nm, sd, 20, L2I(at), angDir(L2I(at), L2I(look)), a, d, m, sd === 'tosa' ? 2 : 1, Object.assign({ short: sh, pic: null }, o)), ro = (k, at, look, o = {}) => { const q = ROSTER[k]; return pp(q.name, q.short, 'tosa', at, look, q.a, q.d, q.m, Object.assign({}, q.o, o)); };
      const U = [pp('勝海舟', '勝', 'tosa', 'AP7', 'AN8', 0, 5, 7, { pic: 'rs96', kt: 1, norun: true, sp: ['mikawa'] }), ro('izo', 'AO9', 'AM10', { lead: 1 }), ro('daizen', 'AO8', 'AM9', { yojinbo: 1 }), ro('gennai', 'AQ7', 'AO7', { yojinbo: 1 }),
        pp('黒岩源八郎', '黒岩', 'mima', 'I6', 'K8', 6, 5, 9, { lead: 1 }), pp('島村伝蔵', '島村', 'mima', 'AA16', 'AA18', 5, 4, 8), pp('堀辰之助', '堀', 'mima', 'V6', 'T6', 5, 4, 8), pp('森喜三次', '森', 'mima', 'Q5', 'S5', 5, 5, 8), pp('赤松兵庫', '赤松', 'mima', 'J13', 'L13', 6, 4, 8), pp('宇野十蔵', '宇野', 'mima', 'AB12', 'AD12', 5, 4, 8, { tr: ['yari'] })];
      U.forEach((u, k) => { u.id = k; }); const W = [...Array(N).keys()].filter(i => inFl(20, i) && HXI[20][i] && HXI[20][i].walk), nm = i => HXI[20][i].name, T0 = U.slice(0, 4).map(u => u.i);
      return { kind, obs: [], units: U, items: [], turn: 1, seed: 0, log: [], last: {}, over: null, ryomaHint: { fl: 20, i: U[0].i }, maxTurn: 0, dark: true, exitC: W.filter(i => nm(i) === '宿の玄関'), deploy: { tosa: W.filter(i => nm(i) === '表の通り' && dist(i, L2I('AP7')) <= 3), mima: W.filter(i => !/^宿の|通り$|^路地$|^辻$/.test(nm(i)) && Math.min(...T0.map(t => dist(i, t))) > 6) }, kg: { n: 6 } };
    }
    if (kind === 'dochu' || kind === 'futatsu') { // v788（ダルマさん 2026-12-28「ア　ウ」）：用心棒の2人組の場面（作り話）
      XOBS.clear(); const c = (r, q) => r * COLS + q;
      const mk = fl => (nm, sh, sd, at, look, a, d, m, o = {}) => P(nm, sd, fl, c(...at), angDir(c(...at), c(...look)), a, d, m, sd === 'tosa' ? 2 : 1, Object.assign({ short: sh, pic: null }, o));
      const yo = (pp, sd, at, look, o = {}) => ['daizen', 'gennai'].map((k, n) => { const r = ROSTER[k]; return pp(r.name, r.short, sd, at[n], look[n], r.a, r.d, r.m, Object.assign({ yojinbo: 1 }, r.o, o)); });
      if (kind === 'dochu') { // 豪商の道中：祇園の盤（fl 7・ダルマさん 2026-12-30 23:40「実施」。前は五条）。北の茶屋から、縄手通の南の端へ
        const pp = mk(7), U = [pp('豪商 大和屋庄兵衛', '大和屋', 'tosa', [10, 12], [10, 8], 2, 2, 6, { pic: 'rs93', merchant: true, armed: false, stance: 'なし' }),
          ...yo(pp, 'tosa', [[11, 10], [12, 12]], [[11, 6], [12, 8]]),
          pp('黒岩源八郎', '黒岩', 'mima', [41, 2], [32, 2], 6, 5, 9, { lead: 1 }), pp('島村伝蔵', '島村', 'mima', [43, 3], [34, 3], 5, 4, 8), pp('堀辰之助', '堀', 'mima', [35, 24], [28, 24], 5, 4, 8), pp('森喜三次', '森', 'mima', [50, 8], [44, 3], 5, 5, 8)];
        U[1].lead = 1; U.forEach((u, k) => { u.id = k; });
        const W = i => HXI[7][i] && HXI[7][i].walk && inFl(7, i);
        const ex = [...Array(N).keys()].filter(i => W(i) && Math.floor(i / COLS) >= 56 && i % COLS <= 5), Zm = [...Array(N).keys()].filter(i => W(i) && Math.floor(i / COLS) >= 31 && !U.some(u => u.i === i));
        return { kind, obs: [], units: U, items: [], turn: 1, seed: 0, log: [], last: {}, over: null, maxTurn: 0, dark: true, exitC: ex, deploy: { mima: Zm }, dc: { by: 1, on: 1, dec: null } };
      }
      // 二つの一家（v825 で作り直し・ダルマさん 2026-12-28 23:15〜23:41「ok」）：先斗町の盤（f4）。名張屋は茶屋三、会津小鉄は土蔵の賭場が陣地。5人対5人。相手の親分を倒すか、相手の提灯を掛け替えれば勝ち
      const a = L2I, w = (nm, sh, sd, at, look, x, y, z, o = {}) => P(nm, sd, 4, a(at), angDir(a(at), a(look)), x, y, z, sd === 'tosa' ? 2 : 1, Object.assign({ short: sh, pic: null }, o));
      const yj = (k, at) => { const r = ROSTER[k]; return w(r.name, r.short, 'mima', at, 'AM16', r.a, r.d, r.m, Object.assign({ yojinbo: 1 }, r.o)); };
      const U = [w('名張屋新蔵', '新蔵', 'tosa', 'AK23', 'AK18', 6, 5, 10, { lead: 1 }), w('名張屋の子分 源太', '源太', 'tosa', 'AM22', 'AM17', 5, 4, 8, { pic: 'rs62' }), w('名張屋の子分 与七', '与七', 'tosa', 'AF21', 'AF17', 5, 4, 8, { pic: 'rs61' }), w('黒岩源八郎', '黒岩', 'tosa', 'AK19', 'AK16', 6, 5, 9), w('赤松兵庫', '赤松', 'tosa', 'AN19', 'AN16', 6, 4, 8),
        w('会津小鉄', '小鉄', 'mima', 'AQ8', 'AN8', 6, 5, 10, { lead: 1, pic: 'rs58' }), w('小鉄の子分', '子分', 'mima', 'AS8', 'AU8', 5, 4, 8), w('小鉄の代貸 文吉', '文吉', 'mima', 'AN9', 'AK9', 5, 5, 8, { pic: 'rs92' }), yj('daizen', 'AU13'), yj('gennai', 'AV12')];
      U.forEach((u, k) => { u.id = k; });
      const Z = nm => [...Array(N).keys()].filter(i => HXI[4][i] && HXI[4][i].walk && inFl(4, i) && nm.includes(HXI[4][i].name) && !U.some(u => u.i === i));
      return { kind, obs: [], units: U, items: [], turn: 1, seed: 0, log: [], last: {}, over: null, ryomaHint: { fl: 4, i: a('AL23') }, maxTurn: 0, dark: true, ch: { tosa: 0, mima: 0 }, deploy: { tosa: Z(['茶屋三', '茶屋三の台所', '茶屋三の前土間']), mima: Z(['土蔵の賭場', '蔵の庭']) } };
    }
    if (kind === 'rikishi') { // v798（ダルマさん 2026-12-28 13:18・13:24「ア」・13:28「作り話やそれに近い記述は入れない」）：大坂の力士乱闘（文久三年六月三日）。史料に残ることだけで組む：居合わせた8人のうち3人（斎藤は腹痛。v957・v958 で平山・永倉を外した）、脇差だけ、力士は樫の棒、名の残る力士は熊川熊次郎だけ
      XOBS.clear(); const c = (r, q) => r * COLS + q, pp = (nm, sh, sd, at, look, a, d, m, o = {}) => P(nm, sd, 4, c(...at), angDir(c(...at), c(...look)), a, d, m, sd === 'tosa' ? 1 : 2, Object.assign({ short: sh, pic: null }, o));
      const ro = (k, at, look, o = {}) => { const r = ROSTER[k]; return pp(r.name, r.short, 'tosa', at, look, r.a, r.d, r.m, Object.assign({}, r.o, { wakiz: 1 }, o)); }, bo = { armed: false, stance: 'なし', fist: true, bou: 1, sp: ['bou', 'taiatari'] };
      const U = [ro('serizawa', [36, 22], [36, 17], { lead: 1 }), pp('山南敬助', '山南', 'tosa', [37, 21], [36, 17], 5, 4, 8, { pic: 'yg05', wakiz: 1 }), ro('okita', [35, 21], [35, 17]), // v957・v958（ダルマさん 2027-01-02 10:11・10:12）：浪士組は芹沢・沖田・山南の3人（平山・永倉を外した）
       
        pp('熊川熊次郎', '熊川', 'mima', [27, 16], [34, 16], 5, 4, 11, Object.assign({ lead: 1 }, bo)),
        ...[[26, 15], [28, 15], [25, 16], [45, 15], [46, 15], [47, 16]].map((at, k) => pp('力士 ' + '一二三四五六'[k], '力士' + '一二三四五六'[k], 'mima', at, [37, 16], 4, 3, 10, bo))];
      U.forEach((u, k) => { u.id = k; });
      const Zt = [...Array(N).keys()].filter(i => HXI[4][i] && HXI[4][i].walk && inFl(4, i) && ['茶屋三', '茶屋三の前土間', '茶屋三の縁側'].includes(HXI[4][i].name)), Zm = [...Array(N).keys()].filter(i => HXI[4][i] && HXI[4][i].walk && inFl(4, i) && HXI[4][i].name === '先斗町通' && Zt.every(j => dist(i, j) >= 4) && Zt.some(j => dist(i, j) <= 12));
      return { kind, obs: [], units: U, items: [], turn: 1, seed: 0, log: [], last: {}, over: null, ryomaHint: { fl: 4, i: U[0].i }, maxTurn: 0, dark: true, deploy: { tosa: Zt, mima: Zm } };
    }
    if (kind === 'serizawa') { // v891（ダルマさん 2026-12-30 20:33〜22:11「実施」）：押し借り。近江屋の一階を醤油屋に使う。芹沢たち4人が蔵の金箱をねらう。店の側は用心棒2人と罠。1人が倒れると、番頭が呼びに走った以蔵が来る
      XOBS.clear(); const pp = (nm, sh, sd, at, look, a, d, m, o = {}) => P(nm, sd, 0, L2I(at), angDir(L2I(at), L2I(look)), a, d, m, sd === 'mima' ? 2 : 1, Object.assign({ short: sh, pic: null }, o));
      const ro = (k, sd, at, look, o = {}) => { const q = ROSTER[k]; return pp(q.name, q.short, sd, at, look, q.a, q.d, q.m, Object.assign({}, q.o, o)); };
      const U = [ro('daizen', 'tosa', 'AD11', 'AH11', { lead: 1 }), ro('gennai', 'tosa', 'Y10', 'AC10'),
        ro('serizawa', 'mima', 'AN12', 'AJ12', { lead: 1 }), ro('niimi', 'mima', 'AN14', 'AJ14'), pp('平山五郎', '平山', 'mima', 'AO10', 'AK10', 5, 4, 8, { pic: 'yg01' }), pp('平間重助', '平間', 'mima', 'AO16', 'AK16', 5, 4, 7, { pic: 'yg02' }),
        ro('izo', 'tosa', 'L17', 'N13', { wt: 1, out: true, esc: true })];
      U.forEach((u, k) => { u.id = k; }); U[6].i = -1; const W = i => HXI[0][i] && HXI[0][i].walk && inFl(0, i), all = [...Array(N).keys()].filter(W), kb = L2I(SZ_KIN);
      const ZT = all.filter(i => ['奥の間（八畳）', '中の間', '中廊下', '板の間', '通り庭', '裏庭', '土間', '土蔵の中'].includes(HXI[0][i].name) && Math.floor(i / COLS) <= 33 && i !== kb), ZM = all.filter(i => HXI[0][i].name === '店先の土間');
      return { kind, obs: [], units: U, items: [], turn: 1, seed: 0, log: [], last: {}, over: null, ryomaHint: { fl: 0, i: kb }, maxTurn: 0, dark: true, kane: { fl: 0, i: kb, by: null }, exitC: all.filter(i => HXI[0][i].name === '河原町通' && (i % COLS <= 2 || i % COLS >= 21)), deploy: { tosa: ZT, mima: ZM }, sz: {}, wn: { k: 'sz', box: [], tr: {}, by: null, at: null, got: 0 } };
    }
    if (kind === 'oshigari') { // v777（ダルマさん 2026-12-28）：押し借り（作り話）。近江屋の盤（一階）。攘夷を名乗る浪士が夜の商家に押し入る。店の用心棒2人が守り、新選組が駆けつける
      XOBS.clear(); const c = (r, q) => r * COLS + q;
      const pp = (nm, sh, sd, at, look, a, d, m, o = {}) => P(nm, sd, 0, c(...at), angDir(c(...at), c(...look)), a, d, m, sd === 'tosa' ? 2 : 1, Object.assign({ short: sh, pic: null }, o));
      const ros = (k, sd, at, look, o = {}) => { const r = ROSTER[k]; return pp(r.name, r.short, sd, at, look, r.a, r.d, r.m, Object.assign({}, r.o, o)); };
      const D = OSH_D, U = [
        pp('黒岩源八郎', '黒岩', 'tosa', [39, 11], [35, 11], 6, 5, 9, { lead: 1 }), pp('島村伝蔵', '島村', 'tosa', [40, 9], [36, 9], 5, 4, 8), pp('堀辰之助', '堀', 'tosa', [39, 13], [35, 13], 5, 4, 8), pp('森喜三次', '森', 'tosa', [40, 15], [36, 15], 5, 5, 8),
        ros('daizen', 'mima', [29, 10], [33, 10]), ros('gennai', 'mima', [24, 9], [28, 9]),
        ros('nagakura', 'mima', [43, 21], [43, 11], { lead: 1, stay: true, delay: D }), ros('harada', 'mima', [43, 1], [43, 11], { stay: true, delay: D }), ros('inoue', 'mima', [44, 21], [43, 11], { stay: true, delay: D })];
      U.forEach((u, k) => { u.id = k; });
      const Zm = [...Array(N).keys()].filter(i => HXI[0][i] && HXI[0][i].walk && ['奥の間（八畳）', '中の間', '中廊下', '板の間', '通り庭'].includes(HXI[0][i].name) && Math.floor(i / COLS) <= 33 && !U.some(u => u.i === i));
      return { kind, obs: [], units: U, items: [], turn: 1, seed: 0, log: [], last: {}, over: null, ryomaHint: { fl: 0, i: c(35, 15) }, maxTurn: 0, dark: true, kane: { fl: 0, i: c(35, 15), by: null }, deploy: { mima: Zm } };
    }
    if (kind === 'aratame' || kind === 'hikeshi') { // v771（ダルマさん 2026-12-27）：先斗町の盤の賭場を使う2つの場面（作り話）
      XOBS.clear(); const c = L2I;
      const ros = (k, sd, at, look, o = {}) => { const r = ROSTER[k]; return P(r.name, sd, 4, c(at), angDir(c(at), c(look)), r.a, r.d, r.m, sd === 'tosa' ? 2 : 1, Object.assign({ short: r.short }, r.o, o)); };
      const pp = (nm, sh, sd, at, look, a, d, m, o = {}) => P(nm, sd, 4, c(at), angDir(c(at), c(look)), a, d, m, sd === 'tosa' ? 2 : 1, Object.assign({ short: sh, pic: null }, o));
      const Z = nm => [...Array(N).keys()].filter(i => HXI[4][i] && HXI[4][i].walk && inFl(4, i) && nm.includes(HXI[4][i].name));
      if (kind === 'aratame') { // 賭場改め：土蔵の賭場の客6人のうち2人が長州の間者。新選組4人と会津小鉄の一家2人が踏み込む
        // v853（ダルマさん 2026-12-29 21:42「新撰組が多すぎて緊張感がない」→ 21:48「OK」）：踏み込むのは永倉と斎藤だけ。客6人のうち3人が間者（1人が頭）。だれが間者かは arPrep が種から決める
        const bare = { armed: false, stance: 'なし', kyaku: true };
        // v858・v861（ダルマさん 2026-12-30 01:05「実施」）：北の座敷の中だけの勝負。逃げ口も頭もない。長州は6人とも動かし、不意打ちで永倉か斎藤を倒す。新選組は永倉と斎藤の2人だけ（v862）
        const K = ['一', '二', '三', '四', '五', '六'], at = ['B21', 'C21', 'D21', 'B23', 'C24', 'D23']; // 座布団の6席（固定）。だれがどこに座るかは、長州の側が決める
        const U = K.map((k, n) => pp('客' + k, '客' + k, 'tosa', at[n], n < 3 ? 'C23' : 'C21', 5, 4, 8, Object.assign({ pic: 'rs60' }, bare)));
        U.push(ros('nagakura', 'mima', 'G17', 'B17', { lead: 1, koe: 1 }), ros('saito', 'mima', 'H16', 'B17', { koe: 1 }), Object.assign(pp('会津小鉄', '小鉄', 'mima', 'C25', 'C23', 6, 5, 10, { pic: 'rs58' }), { i: 0, out: true, esc: true, wt: 1 })); // v863（ダルマさん 08:10）：小鉄は、永倉か斎藤が倒れて2巡たつと縁側から駆けつける。wt＝まだ来ていない（来るまでは out・esc で、盤にも数にも出さない）
        arRole(U, [4]);
        U.forEach((u, k) => { u.id = k; });
        const row = i => Math.floor(i / COLS);
        return { kind, obs: [], units: U, items: [], turn: 1, seed: 0, log: [], last: {}, over: null, ryomaHint: { fl: 4, i: c('C22') }, maxTurn: 0, exitC: [], homeC: ['A16', 'A17', 'A18', 'B16', 'B17'].map(c), ar: { al: 0 }, deploy: { tosa: at.map(c), mima: Z(['先斗町通']).filter(i => row(i) >= 5 && row(i) <= 11) } };
      }
      // 江戸の火消し：名張屋新蔵の一家に捕まった子分を、新門辰五郎の一家が連れ戻す。鳶口は槍のように届く。逃げ道は河原の桟橋
      const tobi = { tr: ['yari'] };
      const U = [pp('新門辰五郎', '辰五郎', 'tosa', 'Y30', 'T28', 6, 5, 10, Object.assign({ lead: 1, pic: 'rs09' }, tobi)), pp('辰五郎の子分 亀吉', '亀吉', 'tosa', 'Y29', 'T28', 5, 4, 8, Object.assign({}, tobi)), pp('辰五郎の子分 留吉', '留吉', 'tosa', 'Z30', 'T28', 5, 4, 8, Object.assign({ pic: 'rs59' }, tobi)),
        pp('子分 新吉', '新吉', 'tosa', 'C22', 'C20', 4, 4, 8, { armed: false, stance: 'なし', bound: true }),
        pp('名張屋新蔵', '新蔵', 'mima', 'C21', 'C25', 6, 5, 10, { lead: 1, pic: 'rs45' }), pp('名張屋の子分 源太', '源太', 'mima', 'D23', 'D25', 5, 4, 8, { pic: 'rs62' }), pp('名張屋の子分 与七', '与七', 'mima', 'C19', 'C25', 5, 4, 8, { pic: 'rs61' }), pp('名張屋の子分 猪之助', '猪之助', 'mima', 'B25', 'H27', 5, 4, 8, { pic: 'rs63' })];
      U.forEach((u, k) => { u.id = k; });
      return { kind, obs: [], units: U, items: [], turn: 1, seed: 0, log: [], last: {}, over: null, ryomaHint: { fl: 4, i: c('C22') }, maxTurn: 0, exitC: Z(['桟橋']), deploy: { mima: Z(['賭場', '賭場の前土間', '賭場の縁側']) } };
    }
    if (kind === 'hanaya') { // v573：花屋町の襲撃（天満屋事件・慶応三年十二月七日）。二階の酒宴に、龍馬の仇討ちの海援隊・陸援隊が斬り込む。はじめは寺田屋の盤を借りていた
      // v717（ダルマさん 2026-12-26）：天満屋の盤（一階 17・二階 18）。奥の八畳に三浦、手前の八畳に新選組
      XOBS.clear(); const c = (r, q) => r * COLS + q;
      const put = (nm, sh, sd, fl, at, look, a, d, m, rx, o = {}) => P(nm, sd, fl, c(...at), angDir(c(...at), c(...look)), a, d, m, rx, Object.assign({ short: sh, pic: null }, o));
      const ros = (k, sd, fl, at, look, o = {}) => { const r = ROSTER[k]; return put(r.name, r.short, sd, fl, at, look, r.a, r.d, r.m, sd === 'tosa' ? 2 : 1, Object.assign({}, r.o, o)); };
      const D = HAN_D, U = [
        ros('miura', 'tosa', 18, [28, 7], [30, 7], { lead: 1, delay: D }), ros('saito', 'tosa', 18, [32, 8], [32, 10], { delay: D }), ros('oishi', 'tosa', 18, [34, 8], [34, 10], { delay: D }),
        put('宮川信吉', '宮川', 'tosa', 18, [29, 9], [29, 11], 5, 4, 8, 2, { delay: D, pic: 'rs50' }), put('梅戸勝之進', '梅戸', 'tosa', 18, [33, 7], [33, 9], 5, 5, 8, 2, { delay: D, pic: 'rs51' }),
        ros('mutsu', 'mima', 17, [39, 11], [37, 11], { lead: 1 }), ros('hikoroku', 'mima', 17, [38, 10], [36, 10]), ros('nakai', 'mima', 17, [38, 12], [36, 12]),
        put('沢村惣之丞', '惣之丞', 'mima', 17, [4, 13], [6, 13], 5, 4, 8, 2, { pic: 'rs52' }), put('岩村精一郎', '岩村', 'mima', 17, [4, 14], [6, 14], 5, 4, 7, 2, { pic: 'rs53' }), put('大江卓', '大江', 'mima', 17, [39, 10], [37, 10], 4, 4, 7, 2, { pic: 'rs54' })
      ];
      U.forEach((u, k) => { u.id = k; });
      const ZT = [], ZM = []; for (let i = 0; i < N; i++) { const h = HXI[18][i], g = HXI[17][i], r = Math.floor(i / COLS), q = i % COLS;
        if (h.walk && inFl(18, i) && h.area === 'tatami') ZT.push(i); if (g.walk && inFl(17, i) && ((g.name === '油小路通' && r <= 43 && q >= 5 && q <= 16) || g.name === '玄関の土間' || g.name === '裏庭' || (g.name === '裏の路地' && q >= 11 && q <= 17))) ZM.push(i); }
      return { kind, obs: [], units: U, items: [], turn: 1, seed: 0, log: [], last: {}, over: null, ryomaHint: { fl: 18, i: c(28, 7) }, maxTurn: 0, lamp: HAN_K, deploy: { tosa: ZT, mima: ZM } };
    }
    if (kind === 'teradaya') { // v674：寺田屋の夜（慶応二年正月二十四日の未明）。もとは龍馬の手紙と三吉慎蔵の日記。伏見奉行所の捕り方が囲み、風呂場のお龍が裏の階段から二階の龍馬と三吉に知らせる。捕り方の名は伝わらないので作った名
      XOBS.clear(); const c = t => { for (let i = 0; i < N; i++) if (idOf(i) === t) return i; };
      const put = (nm, sh, sd, fl, at, look, a, d, m, rx, o = {}) => P(nm, sd, fl, c(at), angDir(c(at), c(look)), a, d, m, rx, Object.assign({ short: sh, pic: null }, o));
      const ros = (k, sd, fl, at, look, o = {}) => { const r = ROSTER[k]; return put(r.name, r.short, sd, fl, at, look, r.a, r.d, r.m, 2, Object.assign({}, r.o, o)); };
      const Y = { tr: ['yari'] }, U = [
        put('坂本龍馬', '龍馬', 'tosa', 12, 'AB15', 'AB13', 5, 4, 8, 2, { pic: undefined, lead: 1, delay: TD_D, sp: ['tanzutsu'] }), ros('miyoshi', 'tosa', 12, 'AC14', 'AC12', { delay: TD_D }), ros('oryo', 'tosa', 10, 'Q16', 'Q14', { delay: TD_O }),
        put('村瀬主水', '村瀬', 'mima', 10, 'AQ11', 'AO11', 5, 4, 8, 2, { lead: 1 }), put('木田半蔵', '木田', 'mima', 10, 'AP12', 'AN12', 5, 4, 7, 2), put('奥野伝八', '奥野', 'mima', 10, 'AP11', 'AN11', 4, 4, 7, 2),
        put('沼田権六', '権六', 'mima', 10, 'AP10', 'AN10', 4, 3, 7, 2, Y), put('佐川庄助', '庄助', 'mima', 10, 'AP13', 'AN13', 4, 3, 7, 2, Y), put('留吉', '留吉', 'mima', 10, 'AQ13', 'AO13', 3, 4, 6, 2), put('弥市', '弥市', 'mima', 10, 'AQ10', 'AO10', 3, 4, 6, 2)
      ];
      U.forEach((u, k) => { u.id = k; });
      const ZT = [], ZM = []; for (let i = 0; i < N; i++) { const h = HXI[12][i], g = HXI[10][i], q = i % COLS;
        if (h.walk && inFl(12, i) && h.area === 'tatami') ZT.push(i); if (g.walk && inFl(10, i) && g.name === '浜通り' && q >= 3 && q <= 19) ZM.push(i); if (g.walk && inFl(10, i) && g.name === '風呂場') ZT.push(i); }
      return { kind, obs: [], units: U, items: [], turn: 1, seed: 0, log: [], last: {}, over: null, ryomaHint: { fl: 12, i: c('AB15') }, maxTurn: 0, awake: false, deploy: { tosa: ZT, mima: ZM } };
    }
    if (kind === 'karakuri') { // v870（ダルマさん 2026-12-30 11:19〜11:39「実施」）：からくり錠。油小路の盤で、鍵と人質の取り替え。決まりは docs/irai_karakuri.md
      XOBS.clear(); const c = (r, q) => r * COLS + q, pp = (nm, sh, sd, at, look, a, d, m, o = {}) => P(nm, sd, 11, c(...at), angVert(c(...at), c(...look)), a, d, m, sd === 'tosa' ? 2 : 1, Object.assign({ short: sh, pic: null, armed: false, saya: true, stance: 'なし' }, o)), ro = (k, at, o = {}) => { const r = ROSTER[k]; return pp(r.name, r.short, 'tosa', at, [31, 15], r.a, r.d, r.m, Object.assign({ yojinbo: 1 }, r.o, o)); };
      const U = [ro('daizen', [22, 14], { lead: 1 }), ro('gennai', [24, 15]), ro('oen', [22, 16]), pp('小鉄の代貸 文吉', '文吉', 'tosa', [21, 15], [31, 15], 5, 5, 8, { pic: 'rs92' }),
        pp('黒岩源八郎', '黒岩', 'mima', [41, 15], [31, 15], 6, 5, 9, { lead: 1 }), pp('赤松兵庫', '赤松', 'mima', [41, 13], [31, 15], 6, 4, 8), pp('宇野十蔵', '宇野', 'mima', [42, 16], [31, 15], 5, 4, 8, { tr: ['yari'] }),
        pp('', '', 'mima', [42, 14], [31, 15], 5, 4, 8), pp('', '', 'mima', [39, 15], [31, 15], 5, 4, 8)];
      U.forEach((u, k) => { u.id = k; }); const Z = f => [...Array(N).keys()].filter(i => HXI[11][i] && HXI[11][i].walk && inFl(11, i) && HXI[11][i].name === '油小路通' && f(Math.floor(i / COLS)));
      const st = { kind, obs: [], units: U, items: [], turn: 1, seed: 0, log: [], last: {}, over: null, ryomaHint: { fl: 11, i: c(31, 15) }, maxTurn: 0, exitC: Z(r => r <= 5).concat(Z(r => r >= 58)), deploy: { tosa: Z(r => r >= 14 && r <= 25), mima: Z(r => r >= 38 && r <= 49) }, kk: { al: 0, xch: 0, key: { by: 0, at: null }, fk: null, fol: null, am: {}, heir: { 7: 8 } } }; // heir＝協力では、頭巾の男を受け持つ人が、残りの1人（堀）も受け持つ
      kkSet(st, 'tosa', { wt: 1, fake: 1, by: 0, am: { 2: 'そば屋', 3: '酒屋' } }); kkSet(st, 'mima', { dbl: 1, hide: '油屋', am: { 6: '仏具屋' } }); return st;
    }
    if (kind === 'abura') { // v749：油小路事件（慶応三年十一月十八日の夜・ダルマさん 2026-12-26「ア」＝5人 対 6人。21:42「ア」＝4人逃げれば衛士、2人倒せば新選組の勝ち）。伊東甲子太郎の亡骸を引き取りに来た御陵衛士を、辻のまわりの店に隠れた新選組が囲む
      XOBS.clear(); const c = L2I, K = c('AF15'), B = c('AF16'); XOBS.set(K, '駕籠'); XOBS.set(B, '伊東の亡骸');
      const ros = (k, sd, at, look, o = {}) => { const r = ROSTER[k]; return P(r.name, sd, 11, c(at), angVert(c(at), c(look)), r.a, r.d, r.m, sd === 'tosa' ? 2 : 1, Object.assign({ short: r.short }, r.o, o)); };
      const D = { delay: AB_D }, U = [
        ros('todo', 'tosa', 'AH16', 'AF16', D), ros('hattori', 'tosa', 'AD16', 'AF16', D), ros('monai', 'tosa', 'AF18', 'AF16', D), ros('shinohara', 'tosa', 'AF13', 'AF15', D), ros('suzuki', 'tosa', 'AE17', 'AF16', D),
        ros('nagakura', 'mima', 'W13', 'X14', { lead: 1 }), ros('yamazaki', 'mima', 'AQ13', 'AQ14'), ros('shimada', 'mima', 'AA24', 'AB24'), ros('oishi', 'mima', 'AL25', 'AK25'), ros('harada', 'mima', 'AL7', 'AK7'),
        P('宮川信吉', 'mima', 11, c('AA9'), angVert(c('AA9'), c('AB9')), 5, 4, 8, 1, { short: '宮川', pic: 'rs50' })
      ];
      U.forEach((u, k) => { u.id = k; });
      const ZT = [], ZM = []; for (let i = 0; i < N; i++) { const h = HXI[11][i]; if (!h.walk || !inFl(11, i) || XOBS.has(i)) continue; const d = Math.min(dist(i, K), dist(i, B)); if (h.area === 'street' && h.name !== '路地' && d <= 3) ZT.push(i); if (h.area !== 'street' || h.name === '路地' && !EXITS[11].has(i)) ZM.push(i); }
      return { kind, obs: [...XOBS].map(([i, k]) => ({ i, k })), units: U, items: [], turn: 1, seed: 0, log: [], last: {}, over: null, ryomaHint: { fl: 11, i: c('AG16') }, maxTurn: 0, need: AB_N, deploy: { tosa: ZT, mima: ZM } };
    }
    if (kind === 'ikedaya') { // v568：池田屋の夜（元治元年六月五日）。二階で密会する志士5人が、斬り込みを抜けて通りの端へ逃げる。司馬遼太郎「池田屋異聞」から、山崎と大高の因縁を借りた
      XOBS.clear(); const c = t => { for (let i = 0; i < N; i++) if (idOf(i) === t) return i; };
      const ros = (k, sd, fl, at, look, o = {}) => { const r = ROSTER[k]; return P(r.name, sd, fl, c(at), angDir(c(at), c(look)), r.a, r.d, r.m, sd === 'tosa' ? 2 : 1, Object.assign({ short: r.short }, r.o, o)); };
      const U = [
        /* v669（ダルマさん 2026-12-24「イ」）：志士は奥の二階（八畳と四畳）に集まっている */
        ros('miyabe', 'tosa', 14, 'L10', 'L12', { delay: 3 }), ros('yoshida', 'tosa', 14, 'L12', 'L10', { delay: 3 }), ros('kitazoe', 'tosa', 14, 'M15', 'O15', { delay: 2 }),
        ros('mochizuki', 'tosa', 14, 'N9', 'L11', { delay: 3 }), ros('otaka', 'tosa', 14, 'N11', 'L11', { delay: 3, feud: 5 }),
        ros('yamazaki', 'mima', 13, 'L10', 'O13', { stay: true, feud: 4 }),
        ros('kondo', 'mima', 13, 'AN10', 'AL10'), ros('okita', 'mima', 13, 'AN11', 'AL11'), ros('nagakura', 'mima', 13, 'AN12', 'AL12'), ros('todo', 'mima', 13, 'C8', 'E8'),
        ros('hijikata', 'mima', 13, 'AO1', 'AO5', { stay: true, delay: IKE_H })
      ];
      U.forEach((u, k) => { u.id = k; });
      const Z = []; for (let i = 0; i < N; i++) { const h = HXI[13][i], r = Math.floor(i / COLS), q = i % COLS; if (h.walk && inFl(13, i) && q >= 5 && q <= 15 && (r === 39 || r === 2)) Z.push(i); }
      return { kind, obs: [], units: U, items: [], turn: 1, seed: 0, log: [], last: {}, over: null, ryomaHint: { fl: 14, i: c('L11') }, maxTurn: 0, need: IKE_N, deploy: { tosa: null, mima: Z } };
    }
    if (isYg(kind)) { // 芹沢鴨暗殺：雨の夜、八木邸の奥の間。寝込みを刺客が襲う（1マス＝半畳）
      XOBS.clear(); const Y2 = kind === 'yagi2', YF = Y2 ? 15 : 3, yi = (o, r, c) => Y2 ? r * COLS + c : y90(...o); // v613：八木邸（新）は A4 の小さい盤
      const U = [
        P('芹沢鴨', 'tosa', YF, yi([9, 8], 4, 6), 1, 7, 5, 10, 2, { short: '芹沢', armed: false, stance: 'なし', drunk: 3, delay: 3, sleep: true, pic: 'yg00', sp: ['nagi'] }),
        P('平山五郎', 'tosa', YF, yi([10, 10], 6, 7), 1, 4, 4, 7, 2, { short: '平山', armed: false, stance: 'なし', drunk: 3, delay: 3, sleep: true, pic: 'yg01' }),
        P('平間重助', 'tosa', YF, yi([15, 10], 5, 1), 1, 5, 4, 7, 2, { short: '平間', armed: false, stance: 'なし', drunk: 3, delay: 3, sleep: true, pic: 'yg02' }),
        P('土方歳三', 'mima', YF, yi([22, 9], 14, 3), 4, 6, 5, 9, 1, { short: '土方', lead: 1, pic: 'yg03' }),
        P('沖田総司', 'mima', YF, yi([22, 10], 14, 4), 4, 7, 5, 9, 1, { short: '沖田', pic: 'yg04', sp: ['sandan'] }),
        P('山南敬助', 'mima', YF, yi([3, 5], 0, 2), 1, 5, 4, 8, 2, { short: '山南', pic: 'yg05' }),
        P('原田左之助', 'mima', YF, yi([3, 9], 0, 6), 1, 6, 4, 8, 1, { short: '原田', pic: 'yg06', tr: ['yari'] })
      ];
      U.forEach((u, k) => { u.id = k; });
      const items = [{ fl: YF, i: yi([10, 8], 5, 5), what: '芹沢の刀（枕元）' }, { fl: YF, i: yi([11, 10], 7, 6), what: '平山の刀（枕元）' }, { fl: YF, i: yi([16, 10], 6, 1), what: '平間の刀（枕元）' }];
      const terr = {}; for (let i = 0; i < N; i++) if (HXI[YF][i].area === 'garden' && HXI[YF][i].walk && HXI[YF][i].name !== '門') terr[i] = 'mud'; // 土砂降りで庭はぬかるみ
      // v565（ダルマさん 2026-12-22）：刺客は、建物の北と南の2マス外（金・青のマス）のどこにでも置ける。4人の分け方は自由。はじめは北2人・南2人
      const BLD = new Set(['縁側', '西の部屋', '奥の間', '④の部屋', '中の間', '玄関の間', '式台', '本玄関', '土間', '次の間', '通り口', '押入', 'かまど', '南の縁側', '四の部屋', '内玄関', '脇玄関', '床の間', '床脇', '階段（二階へは行かない）']), bld = [];
      for (let i = 0; i < N; i++) if (BLD.has(HXI[YF][i].name)) bld.push(i);
      const rowOf = i => Math.floor(i / COLS), r0 = Math.min(...bld.map(rowOf)), r1 = Math.max(...bld.map(rowOf)), Z = [];
      for (let i = 0; i < N; i++) { const h = HXI[YF][i]; if (!h.walk || BLD.has(h.name) || (rowOf(i) >= r0 && rowOf(i) <= r1)) continue; let m = 99; for (const j of bld) { const d = dist(i, j); if (d < m) m = d; if (m < 2) break; } if (m === 2) Z.push(i); }
      const near = (i0, north) => Z.filter(i => (rowOf(i) < r0) === north).sort((a, b) => dist(a, i0) - dist(b, i0));
      const used = new Set(); for (const u of U.slice(3)) { const north = rowOf(u.i) < r0, c = near(u.i, north).find(i => !used.has(i)); if (c != null) { used.add(c); u.i = c; u.dir = north ? 1 : 4; } }
      for (const u of U) delete terr[u.i];
      return { kind, obs: [], units: U, items, turn: 1, seed: 0, log: [], last: {}, over: null, ryomaHint: { fl: YF, i: U[0].i }, terr, tfl: YF, rain: true, dark: true, maxTurn: 0, deploy: { mima: Z, tosa: Y2 ? null : yagiZone() } };
    }
    XOBS.clear(); const free = new Set();
    const pickNear = (fl, area, nearPred, n = 1) => { const out = []; for (let i = 0; i < N && out.length < n; i++) { const h = HXI[fl][i]; if (h.name === area && h.walk && !free.has(fl * N + i) && nearPred(i)) { free.add(fl * N + i); out.push(i); } } return out; };
    const adjTo = (fl, test) => i => { for (let d = 0; d < 6; d++) { const j = NB[i * 6 + d]; if (j >= 0 && test(HXI[fl][j], j)) return true; } return false; };
    const toko = at90(1, 'AK13'), nkS = at90(1, 'AL8'); // v700（ダルマさん 2026-12-25 22:37）：始めの部屋は、二階のいちばん南の表の八畳。龍馬の刀は右の壁ぎわ、中岡の刀は左の壁ぎわ
    const rI = at90(1, 'AK12'), nI = at90(1, 'AK9'); // 座卓をはさんで、龍馬は右、中岡は左に座る
    const stairsI = STAIR.foot[0];
    let mI = [];
    if (TEST_NEAR_STAIRS) { // 試作テスト用：見廻組を階段の近くから始める
      const cand = []; for (let i = 0; i < N; i++) { const h = HXI[0][i], d = dist(i, stairsI); if (h.walk && h.name === '台所の板の間' && d >= 2 && d <= 4) cand.push([d, i]); }
      cand.sort((a, b) => a[0] - b[0] || a[1] - b[1]); mI = cand.slice(0, 4).map(x => x[1]);
    } else { // v315：見廻組は表の土間のいちばん手前の列に、仕切りの西（入口の側）で横に並ぶ。渡辺はいちばん西（左）
      let r0 = -1; for (let r = ROWS - 1; r >= 0 && r0 < 0; r--) for (let c = 0; c < COLS; c++) if (HXI[0][r * COLS + c].name === '店先の土間' && HXI[0][r * COLS + c].walk) { r0 = r; break; }
      let i = r0 * COLS; while (HXI[0][i].name !== '店先の土間') i++;
      const side = (a, b) => { const d = dirTo(a, b); return d >= 0 && mvOK(0, a, d) && HXI[0][b].walk && /^店/.test(HXI[0][b].name); };
      while (i % COLS > 0 && side(i, i - 1)) i--;
      const row = [i]; while (row.length < 4 && i % COLS < COLS - 1 && side(i, i + 1)) row.push(++i);
      if (row.length === 4) mI = [row[1], row[2], row[3], row[0]];
      else for (let r = ROWS - 1; r >= 0 && mI.length < 4; r--) for (let c = 0; c < COLS && mI.length < 4; c++) { const j = r * COLS + c; const h = HXI[0][j]; if (h.name === '店先の土間' && h.walk && dist(j, stairsI) > 0) mI.push(j); } }
    const mD = i => TEST_NEAR_STAIRS ? angVert(i, stairsI) : 4;
    // 藤吉は店の間で取り次ぐ（見廻組のいちばん近く）
    // v302：藤吉は手前（中廊下）の階段の上り口に立って、見廻組の来る方を向く
    const frontFl = STAIR.flights.slice().sort((a, b) => cy(b.bot) - cy(a.bot))[0];
    let tI = TEST_NEAR_STAIRS ? stairsI : frontFl.foot[0];
    const U = [
      P('坂本龍馬', 'tosa', 1, rI, angVert(rI, toko) /* v307：床の間の刀が前に来る向き */, 5, 4, 8, 2, { armed: false, stance: 'なし', short: '龍馬', sp: ['tanzutsu'] }), // v287：近江屋でも短筒（寺田屋で撃った S&W。近江屋の夜に持っていたかは確かめられていない）
      P('中岡慎太郎', 'tosa', 1, nI, angVert(nI, nkS), 4, 4, 8, 2, { armed: false, stance: 'なし', short: '中岡' }),
      P('山田藤吉', 'tosa', 0, tI, TEST_NEAR_STAIRS ? 1 : angVert(tI, mI[0]), 2, 3, 7, 3, { armed: false, stance: 'なし', short: '藤吉', fist: true, sp: ['harite', 'taiatari'] }),
      P('佐々木只三郎', 'mima', 0, mI[0], mD(mI[0]), 6, 5, 9, 1, { lead: 1, short: '佐々木', kodachi: true, sp: ['kodachi'] }),
      P('今井信郎', 'mima', 0, mI[1], mD(mI[1]), 6, 4, 8, 1, { short: '今井', sp: ['katate'] }),
      P('桂早之助', 'mima', 0, mI[2], mD(mI[2]), 6, 4, 8, 1, { short: '桂', kodachi: true, sp: ['kodachi'] }),
      P('渡辺篤', 'mima', 0, mI[3], mD(mI[3]), 5, 4, 8, 2, { short: '渡辺' })
    ];
    U.forEach((u, k) => { u.id = k; });
    { const gp = omiyaGate(); if (gp != null && !TEST_NEAR_STAIRS) { const w = U[6]; w.i = gp; w.dir = angVert(gp, STAIR.flights[0].foot[0]); } } /* v434：渡辺は始めから裏木戸の内側で見張る（ダルマさん：見張りを置く） */
    const items = [{ fl: 1, i: toko, what: '龍馬の刀（右の壁ぎわ）' }, { fl: 1, i: nkS, what: '中岡の刀（左の壁ぎわ）' }];
    cutRoof();
    return Object.assign({ kind, units: U, items, turn: 1, maxTurn: 0, seed: 0, log: [], last: {}, over: null, ryomaHint: { fl: 1, i: rI } }, TEST_NEAR_STAIRS ? {} : { deploy: omiyaZones() });
  }
  const kiCap = u => u.armed ? 3 : 0; // v223：反応をなくし、気の上限は全員3
  const alive = u => !u.out;
  function occupied(st, fl, i, except) { return !!(st.tcell && st.tcell.includes(fl * N + i)) || st.units.some(u => alive(u) && u !== except && u.fl === fl && u.i === i); }

  // ---- 計画のシミュレーション（計画中のプレビューと妥当性チェック） ----
  // v666（ダルマさん 2026-12-24）：予定を立てるとき、味方が先に開ける戸は開いているものとして数える。PRE[駒の id] = { 戸の鍵: [[開く手, 閉じる手], …] }。画面（app の preDoors）だけが入れる
  let PRE = null; const setPre = p => { PRE = p; };
  const preOpen = (u, k, at) => !!(PRE && PRE[u.id] && at != null && (PRE[u.id][k] || []).some(([a, b]) => a < at && at < b));
  // その予定で、どの戸を何手目に開け、何手目に閉じるか
  function doorTimes(st, u, plan) { const out = {}; let s = { fl: u.fl, i: u.i, dir: u.dir, stance: u.stance, armed: u.armed, thr: u.thr || null, ok: true }, t = u.delay || 0;
    for (let k = 0; k < plan.length; k++) { const at = t + (s.lag || 0) + planTime(plan.slice(0, k + 1)), n0 = new Set(s.op || []), c0 = (s.cl || []).length, r = stepSim(st, u, s, plan[k]); if (!r) break;
      for (const key of r.op || []) if (!n0.has(key)) { const [f, a, b] = key.split(':').map(Number); for (const kk of panelKeys(f, a, b)) (out[kk] = out[kk] || []).push([at, 99]); }
      for (const kk of (r.cl || []).slice(c0)) for (const iv of out[kk] || []) if (iv[1] === 99) iv[1] = at;
      s = r; }
    return out; }
  function applyPlan(st, u, plan, upto) { // 盤上の他の人は考えない
    let s = { fl: u.fl, i: u.i, dir: u.dir, stance: u.stance, armed: u.armed, thr: u.thr || null, ok: true, path: [[u.fl, u.i]] };
    for (let k = 0; k < (upto ?? plan.length); k++) { if (PRE) s.at = (u.delay || 0) + (s.lag || 0) + planTime(plan.slice(0, k + 1)); const r = stepSim(st, u, s, plan[k]); if (!r) { s.ok = false; break; } s = r; s.path = s.path.concat([[s.fl, s.i]]); }
    return s;
  }
  // 回り込み：いちばん近い相手との間合いを保って、右（時計回り）か左へ1マス
  function sideHex(st, u, fl, i, sign) { const vis = visibleTo(st, u.side); const v = st.units.filter(x => x.side !== u.side && alive(x) && x.fl === fl && vis.has(x.id)).sort((a, b) => dist(i, a.i) - dist(i, b.i))[0]; if (!v) return -1; // 回る：見えている敵がいなければ使えない
    const ang = j => Math.atan2(cy(j) - (v ? cy(v.i) : cy(i)), cx(j) - (v ? cx(v.i) : cx(i))), d0 = v ? dist(i, v.i) : 0;
    let best = null; for (let d = 0; d < 6; d++) { const j = NB[i * 6 + d]; if (j < 0 || !mvOK(fl, i, d)) continue;
      if (v) { if (dist(j, v.i) !== d0 || j === v.i) continue; let da = ang(j) - ang(i); da = Math.atan2(Math.sin(da), Math.cos(da)); if (da * sign <= 0) continue; if (!best || Math.abs(da) < Math.abs(best.da)) best = { j, da }; }
    }
    return best ? best.j : -1; }
  // 横に移動：向きは変えずに真横のマスへ（右＝向きの角度＋90°）
  const stepHex = (fl, i, dir, sign) => { const d = (dir + (sign > 0 ? 2 : 5)) % 6, j = NB[i * 6 + d]; return j >= 0 && mvOK(fl, i, d) ? j : -1; };
  // 決闘では、向きはいつも自動で相手の方へ
  const faceFoe = (st, u, n) => { return; // v9 から向きは手で（回り込みと斜め前を入れたため）
    if (st.kind !== 'duel') return; const v = st.units.find(x => x.side !== u.side && alive(x)); if (v) n.dir = angDir(n.i, v.i); };
  function lungeSide(st, u, fl, i, f) { const v = st.units.filter(x => x.side !== u.side && alive(x) && x.fl === fl).sort((a, b) => dist(i, a.i) - dist(i, b.i))[0]; if (!v) return 'r';
    const at = sd => NB[i * 6 + fdir(f, sd)], dd = sd => at(sd) < 0 ? 99 : dist(at(sd), v.i), open = sd => at(sd) >= 0 && mvOK(fl, i, fdir(f, sd)) && !occupied(st, fl, at(sd), u);
    const a = dd('l') < dd('r') ? 'l' : 'r', b = a === 'l' ? 'r' : 'l'; return !open(a) && open(b) && dd(b) < dist(i, v.i) ? b : a; } // ふさがっていたら、近づけるもう一方へ
  // 走る順：右前→左前が基本。ふさがっていて、左前→右前の方が先へ進めるなら入れ替える（着くマスは同じ）
  function runFirst(st, u, fl, i, dir) { const reach = first => { let k = i, n = 0; for (const sd of [first, other(first)]) { const d = fdir(dir, sd), j = NB[k * 6 + d]; if (j < 0 || !mvOK(fl, k, d) || occupied(st, fl, j, u)) break; k = j; n++; if (noRun(st, fl, k)) break; } return n; };
    return reach('l') > reach('r') ? 'l' : 'r'; }
  // v696（ダルマさん 2026-12-25「倒れた人のマスは＋1手で侵入」）：先に1手またいで、次の手で入る。その巡に倒れたばかりの人は、次の巡から数える（st.bod＝巡の始めに倒れていた人のマス。解決のあいだだけ）
  const bodies = st => { const o = new Set(); for (const v of st.units) if (v.out && !v.esc && v.i >= 0 && terrAt(st, v.fl, v.i) !== 'moat') o.add(v.fl * N + v.i); return [...o]; };
  const bodyAt = (st, fl, i) => st.bod ? st.bod.includes(fl * N + i) : st.units.some(v => v.out && !v.esc && v.fl === fl && v.i === i && terrAt(st, fl, i) !== 'moat');
  function stepSim(st, u, s, a) {
    let bp = 0, bq = 0, drop = 0, up = 0; // drop＝窓から飛び下りた（遅れ2） // 倒れた人をまたぐ手（bp＝札の前、bq＝走る2歩目）
    const c = CARDS[a.c]; const n = Object.assign({}, s), thr0 = n.thr; n.thr = null; n.go = false; /* v756：go＝「前へ」で進んだすぐあと（つぎの手で走れる） */ /* thr＝いま通ったばかりの戸 [もとのマス, いまのマス] */ faceFoe(st, u, n);
    if (u.bound && ['hikeshi', 'kadowakashi'].includes(st.kind) && a.c !== 'wait') return null; // v771：縛られている間は待つだけ
    if (a.c === 'ugokuna' && !(st.kind === 'aratame' && u.koe && !(u.spUsed || {}).ugokuna && !s.vk)) return null; if (a.c === 'ugokuna') n.vk = 1; // v853
    if (a.c === 'muke' && !(st.kind === 'aratame' && u.side === 'mima')) return null; // v869
    if (a.c === 'kane' && !((st.kind === 'oshigari' && u.side === 'tosa' || st.kind === 'serizawa' && u.side === 'mima') && st.kane && st.kane.by == null && st.kane.fl === s.fl && dist(st.kane.i, s.i) <= 1 && (st.kind === 'oshigari' || st.kane.i === s.i || stepTo(s.fl, s.i, dirTo(s.i, st.kane.i))))) return null; // v777・v891（壁ごしには取れない）
    if (a.c === 'yobu') { if (!(st.dc && u.hd && st.dc.go) || ((u.spUsed || {}).yobu || 0) + (s.yb || 0) >= 2) return null; n.yb = (s.yb || 0) + 1; } // v913：替え玉と豪商（どちらも頭巾の男に見えるので、2人とも使える。替え玉だけにすると、声で正体がばれる）
    if (a.c === 'akari') { if (!(st.dc && st.dc.by === u.id)) return null; n.ak = !(s.ak ?? st.dc.on); } // v906
    if (a.c === 'koishi') { if (snStone(st, u, s) < 0 || ((u.spUsed || {}).koishi || 0) + (s.ks || 0) >= useN(st, 'koishi')) return null; n.ks = (s.ks || 0) + 1; } if (a.c === 'saga' && !(st.wn ? wnBox(st, u, s) : snBox(st, u, s))) return null; if (a.c === 'saga' && st.wn && wnBox(st, u, s) === 1) { n.kin = 1; if (n.armed) n.stance = '中段'; } if (a.c === 'hiku' && !(st.wn && u.side === 'tosa' && st.wn.tr && st.wn.tr.maki && !st.wn.tr.maki.dn && dist(st.wn.tr.maki.i, s.i) <= 4)) return null; // v817・v835
    if (['nuku', 'kae', 'tashi', 'tsure', 'kagi'].includes(a.c) && !st.kk) return null; if (st.kk && !kkCan(st, u, n, a)) return null; // v870
    let hb = null; if (a.c === 'hikizu') { hb = hkBody(st, u, s); if (!hb || !a.q !== (u.name !== '戸面雁之助') || (a.s !== 'l' && a.s !== 'r')) return null; } // v883
    let door = 0, pre = 0, doorN = '襖'; // 閉まった襖・障子・戸を開けると1手遅れ（同じ襖は一度だけ）
    const isOp = k => (openOf(st).includes(k) && !(n.cl || []).includes(k)) || (n.op || []).includes(k) || (preOpen(u, k, s.at) && !(n.cl || []).includes(k)); // その手のとき、戸が開いているか
    const opSim = k => { if (isOp(k)) return; const [f, p, q] = k.split(':').map(Number), P = panelKeys(f, p, q); n.op = (n.op || []).concat(P.filter(x => !(n.op || []).includes(x))); n.cl = (n.cl || []).filter(x => !P.includes(x)); };
    const cross = j => { n.thr = null; const d = dirTo(n.i, j); if (d < 0 || !SHO[n.fl][n.i * 6 + d]) return; n.thr = [n.i, j]; const k = okey(n.fl, n.i, j); if ((openOf(st).includes(k) && !(n.cl || []).includes(k)) || (n.op || []).includes(k) || (preOpen(u, k, s.at) && !(n.cl || []).includes(k))) return; const LL = [j, ...sideDoors(st, n.fl, n.i).map(q => NB[n.i * 6 + q])]; for (const q of LL) opSim(okey(n.fl, n.i, q)); if (n.i === i0) pre += doorPen(st, n.fl, n.i, j); else door += doorPen(st, n.fl, n.i, j); doorN = toName(n.fl, n.i, j); };
    const mv = d => { const t = stepTo(n.fl, n.i, d); if (!t) return false; if (isDrop(n.fl, n.i, d)) { if (a.c !== 'fwd') return false; drop = 1; } if (taruUp(n.fl, n.i, t[0], t[1])) up++; if (bAt(t[0], t[1])) { if (n.i === i0) bp++; else bq++; } if (t[0] === n.fl) cross(t[1]); else n.thr = null; n.fl = t[0]; n.i = t[1]; return true; };
    const onS = isStairs(n.fl, n.i), bAt = (f, i) => { if (!s.bd) return bodyAt(st, f, i); const k = f * N + i; return Object.values(s.bd).includes(k) || st.units.some(w => w.out && !w.esc && !(w.id in s.bd) && w.fl === f && w.i === i && bodyAt(st, f, i)); }; /* v883：計画の中で引きずった人の場所 */
    const i0 = n.i;
    switch (a.c) {
      case 'open': { const shut = cardDoors(st, n.fl, n.i, n.dir).map(d => okey(n.fl, n.i, NB[n.i * 6 + d])).filter(k => !isOp(k)); if (!shut.length) return null; for (const k of shut) { const [f, p, q] = k.split(':').map(Number); door = Math.max(door, doorPen(st, f, p, q) - 1); opSim(k); } doorN = '戸'; break; }
      case 'fwd': if (!mv(fdir(n.dir, a.s))) return null; break;
      case 'fumi': if (!mv(fdir(n.dir, a.s || lungeSide(st, u, n.fl, n.i, n.dir)))) return null; break; /* v442：踏み込むは左前・右前を選べる（s なしは敵に近いほう） */
      case 'run': { if (!s.go) return null; /* v756（ダルマさん 2026-12-27 00:24・00:32）：「走る」は、すぐ前の札が「前へ」のときだけ（だから1巡に2枚まで） */ const f = runFirst(st, u, n.fl, n.i, n.dir); if (u.norun || n.kin || (st.dark && !outdoor(n.fl, n.i)) || noRun(st, n.fl, n.i) || !mv(fdir(n.dir, f))) return null; if (!noRun(st, n.fl, n.i)) mv(fdir(n.dir, other(f))); break; }
      case 'back': if (!mv(bdir(n.dir, a.s))) return null; break;
      case 'hikizu': { const f0 = n.fl; if (!mv(bdir(n.dir, a.s)) || n.fl !== f0 || isStairs(n.fl, n.i)) return null; n.bd = Object.assign({}, s.bd, { [hb.id]: f0 * N + i0 }); break; }
      case 'tr': n.dir = (n.dir + 1) % 6; break;
      case 'tl': n.dir = (n.dir + 5) % 6; break;
      case 'about': n.dir = (n.dir + 3) % 6; break;
      case 'stance': if (wnHold(st, u) || n.kin) return null; if (!n.armed || !canShift(n.stance, a.s)) return null; n.stance = a.s === '上段' && lowC(n.fl, n.i, u) ? '八相' : a.s; break;
      case 'cut': if (!n.armed || u.fist || !TECH[a.t] || !TECH[a.t].includes(n.stance)) return null; break;
      case 'thrust': if (!n.armed || !['中段', '下段'].includes(n.stance)) return null; break;
      case 'block': case 'parry': case 'nito': if (!n.armed) return null; break;
      case 'stepr': case 'stepl': { const j = stepHex(n.fl, n.i, n.dir, a.c === 'stepr' ? 1 : -1); if (j < 0) return null; if (bAt(n.fl, j)) bp++; cross(j); n.i = j; break; }
      case 'katate': if (!n.armed || u.fist || !['上段', '八相'].includes(n.stance)) return null; if (!REACH2 && !st.units.some(v => alive(v) && v.side !== u.side && v.fl === n.fl && dist(n.i, v.i) === 1 && frontArc(n, v))) mv(fdir(n.dir, lungeSide(st, u, n.fl, n.i, n.dir))); break;
      case 'kodachi': if (!n.armed || u.fist || !['中段', '下段'].includes(n.stance)) return null; break;
      case 'nukiuchi': if (!n.armed || u.fist || !['中段', '下段'].includes(n.stance)) return null; break; // v523：中段・下段からだけ（ダルマさん）
      case 'shodachi': if (!n.armed || u.fist || !['上段', '八相', '中段', '下段'].includes(n.stance)) return null; break;
      case 'shikomi': if (st.kk && u.saya && !n.armed) { n.armed = true; n.stance = '中段'; n.nk = 1; break; } /* v870：鞘のない三味線からは、抜く手がいらない */ if (u.fist || !n.armed) return null; break;
      case 'nuku': n.armed = true; n.stance = '中段'; n.nk = 1; break;
      case 'kakushi': if (!u.fukuro || u.rev || n.armed) return null; n.armed = true; n.stance = '中段'; break; // v853
      case 'tobasu': case 'metsu': case 'ikkatsu': if (u.fist) return null; break;
      case 'nagi': if (u.fist || !n.armed || !['上段', '八相', '中段', '下段'].includes(n.stance)) return null; break;
      case 'rikioshi': if (!n.armed || u.fist || !TECH['面'] || !TECH['面'].includes(n.stance)) return null; break;
      case 'kotengu': if (!n.armed || u.fist || !['上段', '八相', '中段', '下段'].includes(n.stance)) return null; break;
      case 'harite': case 'taiatari': if (!u.fist) return null; break;
      case 'bou': if (!u.bou) return null; break;
      case 'mikiri': if (!n.armed || n.stance !== '下段') return null; break;
      case 'sandan': if (!n.armed || n.stance !== '中段') return null; break;
      case 'kabuto': if (!n.armed || n.stance !== '上段') return null; break;
      case 'close': { const L = shutDoors(st, n.fl, n.i, thr0).map(d => okey(n.fl, n.i, NB[n.i * 6 + d])).filter(isOp); if (!L.length) return null; for (const k of L) { const [f, p, q] = k.split(':').map(Number), P = panelKeys(f, p, q); n.op = (n.op || []).filter(x => !P.includes(x)); n.cl = (n.cl || []).concat(P.filter(x => !(n.cl || []).includes(x))); } break; }
      case 'take': if (n.armed || !(u.fukuro || st.items.some(it => it.fl === n.fl && dist(it.i, n.i) <= 1))) return null; n.armed = true; n.stance = '中段'; break;
    }
    if (n.stance === '上段' && lowC(n.fl, n.i, u)) n.stance = '八相'; else if (n.stance === '八相' && !lowC(n.fl, n.i, u)) n.stance = '上段'; // v215：鴨居の下では上段は八相に
    if (!c) return null; n.go = a.c === 'fwd' && n.i !== i0 && !drop && !up && !noRun(st, n.fl, n.i); n.lagT = []; n.pre = pre + bp; n.dn = pre + bp + bq + (a.c === 'open' ? 0 : door); if (pre) { n.lag = (n.lag || 0) + pre; for (let q = 0; q < pre; q++) n.lagT.push(doorN); } if (bp + bq) { n.lag = (n.lag || 0) + bp + bq; for (let q = 0; q < bp + bq; q++) n.lagT.push('またぐ'); } if (drop) { n.lag = (n.lag || 0) + 2; n.lagT.push('飛び下り', '飛び下り'); } for (let q = 0; q < up; q++) { n.lag = (n.lag || 0) + 1; n.lagT.push('昇る'); } if (MOVES.includes(a.c) && n.i !== i0 && soft(st, n.fl, n.i)) { n.lag = (n.lag || 0) + 1; n.lagT.push(isRoof(st, n.fl, n.i) ? '屋根' : terrAt(st, n.fl, n.i) === 'mud' ? '泥' : '雪'); } if (door) { n.lag = (n.lag || 0) + door; for (let q = 0; q < door; q++) n.lagT.push(doorN); }
    if (onS && (a.c === 'about' || a.c === 'back')) { n.lag = (n.lag || 0) + 1; n.lagT.push('階段'); }
    if (a.c === 'kakushi') { n.lag = (n.lag || 0) + 1; n.lagT.push('遅れ'); } // v853
    if (st.kk && n.i !== i0 && !kkIn(st, u, n, n.i)) return null; // v870
    if (u.kyaku && !u.npc && !u.rev && n.i !== i0 && !arIn(n.i)) return null; // v861：賭場改めの客は、座敷（土間・縁側もふくむ）から出られない。v863：正体のばれた間者は、外へも追える（新選組だけが外で熊の胆を飲めてしまうため）
    faceFoe(st, u, n); return n;
  }
  // v883：引きずれる人＝1マス先（左前・右前）の倒れた見張り。壁・閉まった戸ごしは不可。s＝計画の中の自分（s.bd＝もう引きずった人の場所）
  const hkPos = (s, w) => s.bd && w.id in s.bd ? s.bd[w.id] : w.fl * N + w.i;
  function hkBody(st, u, s) { if (!st.sn || u.side !== 'tosa' || isStairs(s.fl, s.i)) return null; for (const x of ['l', 'r']) { const t = stepTo(s.fl, s.i, fdir(s.dir, x)); if (!t || t[0] !== s.fl || isStairs(t[0], t[1]) || !(cutOK(s.fl, s.i, t[1]) && !(s.cl || []).includes(okey(s.fl, s.i, t[1])) || (s.op || []).includes(okey(s.fl, s.i, t[1])) && !!SHO[s.fl][s.i * 6 + fdir(s.dir, x)])) continue; const w = st.units.find(v => v.side === 'mima' && v.out && !v.esc && v.i >= 0 && hkPos(s, v) === t[0] * N + t[1]); if (w) return w; } return null; }
  const MOVES = ['fumi', 'fwd', 'back', 'run', 'stepr', 'stepl', 'katate'];
  // v484：2マスまで。v255→v256：萎縮。巡の終わりに、となりの敵の正面（左右60°）にいると、次の巡の動き出しが1手遅れる。正面どうしで向き合っていて、攻＋胆が相手と同じか上なら、その相手には萎縮しない
  const STEPS = ['fwd', 'back', 'run', 'stepr', 'stepl'];
  const nerve = u => u.atk + ((u.mods && u.mods.atk) || 0) + (u.life ?? 0);
  function ishukuBy(st, u) { if (!alive(u) || u.nt || u.yt || u.kago || u.bou /* v958（ダルマさん 2027-01-02 10:11）：棒を持つ力士は萎縮しない */ || (u.kyaku && !u.armed) /* v861：刀を抜いていない客は萎縮しない */ || u.kt /* v921（ダルマさん 2027-01-01 10:13） */ || (u.tr && u.tr.includes('hitokiri'))) return null; // v284：人斬りは萎縮しない
    for (const w of st.units) { if (w.side === u.side || !alive(w) || w.kago || w.fist || w.kt || !w.armed || !near(u, w) || dist(w.i, u.i) > 2 || (w.fl === u.fl && (dist(w.i, u.i) === 1 ? !cutOK(u.fl, w.i, u.i) : !(los(u.fl, w.i, u.i) && !xobsBlocks(u.fl, w.i, u.i)))) || !frontArc(w, u)) continue; // v484：萎縮は2マス（一足一刀の間合い）まで。2マス先は間に壁や物がないこと
      if (frontArc(u, w) && nerve(u) >= nerve(w)) continue; /* v678（ダルマさん 2026-12-25）：同じなら、どちらも萎縮しない */ return w; }
    return null; }
  // v743（ダルマさん 2026-12-26 17:52「う」）：駒の窓の「剣気のくらべ」。2マス以内の敵ごとに、萎縮するか・しないならその訳。ishukuBy と同じ順で見る
  function ishukuList(st, u, vis) { if (!alive(u) || u.nt || u.yt || u.kago || (u.kyaku && !u.armed)) return []; const L = [];
    for (const w of st.units) { if (w.side === u.side || !alive(w) || w.kago || w.fist || w.kt || !near(u, w) || dist(w.i, u.i) > 2 || (vis && w.side !== vis.side && !vis.ids.has(w.id))) continue;
      const d = dist(w.i, u.i), him = nerve(w), me = nerve(u), face = frontArc(u, w), seen = w.fl !== u.fl || (d === 1 ? cutOK(u.fl, w.i, u.i) : los(u.fl, w.i, u.i) && !xobsBlocks(u.fl, w.i, u.i));
      const why = !w.armed ? 'sword' : !seen ? 'wall' : !frontArc(w, u) ? 'front' : face && me >= him ? 'strong' : u.kt ? 'kt' : u.bou ? 'bou' : u.tr && u.tr.includes('hitokiri') ? 'hito' : '';
      L.push({ w, d, me, him, face, why, on: !why }); }
    return L.sort((a, b) => (b.on - a.on) || a.d - b.d || a.w.id - b.w.id); }
  // v695：萎縮の訳。w＝相手、face＝向き合っているか、me・him＝攻＋胆
  const ishukuWhy = (st, u) => { const w = st.units[u.ishukuW]; return w ? { w, face: frontArc(u, w), me: nerve(u), him: nerve(w) } : null; };
  // v739（ダルマさん 2026-12-26 16:07「ア」）：横に移動も、後ろへと同じ（横向きのまま続けて動けば、背を見せる不利なしに前へと同じ速さで逃げられた）。後ろへと横に移動をまぜても、続けば2手
  const SLOWM = c => c === 'back' || c === 'stepl' || c === 'stepr';
  // v865（ダルマさん 2026-12-30 09:08〜09:11「イ」「実施」）：軽い技（突き・片手面・小手。槍の突きも）を続けると、2枚目からは2手（まぜても同じ）。間にほかの札が入れば1手に戻る。三段突きなどの特別札は数えない
  const LT = a => !!a && (a.c === 'thrust' || a.c === 'cut' && LIGHT.includes(a.t));
  const cT = (plan, k) => LT(plan[k]) ? (k > 0 && LT(plan[k - 1]) ? 2 : 1) : CARDS[plan[k].c].k === 'atk' && k > 0 && plan[k - 1].c === 'fumi' ? 1 : k > 0 && SLOWM(plan[k].c) && SLOWM(plan[k - 1].c) ? 2 : plan[k].c === 'hikizu' && plan[k].q ? 1 : CARDS[plan[k].c].t; /* v883：戸面だけ1手（札の q） */ // v350：踏み込むのすぐあとの攻めは時1。v585：後ろへを続けると、2枚目からは時2
  const planTime = plan => plan.reduce((t, a, k) => t + cT(plan, k), 0);
  const kumaTo = u => Math.min(5, u.mor); // 熊の胆で戻る所
  // v841（ダルマさん 2026-12-29 18:37「実施」・イ）：遅れで飲み終わらなかった熊の胆は、次の巡のはじめに続きを飲む。u.kc＝残りの手（u.delay の中に数え、遅れのあとに飲む）、u.kl＝飲みはじめの胆
  const lagOf = u => Math.max(0, (u.delay || 0) - (u.kc || 0)); // 熊の胆の続きを除いた、ほんとうの遅れ
  const kcDrop = (u, seg, say) => { if (!(u.kc > 0) || !(u.life < u.kl)) return; u.delay = lagOf(u); u.kc = 0; say(`${u.name}は斬られて、熊の胆を飲みそこねた`, seg, 'info'); };
  function canAdd(st, u, plan, a) { TEMAX = st.temax || 4;
    if (u.out) return false; if (!CARDS[a.c]) return false; /* v522：やめた札は CARDS から消した */ if (u.kago && a.c !== 'wait') return false; if (u.kt && (CARDS[a.c].k === 'atk' || ['run', 'fumi', 'misue'].includes(a.c))) return false; /* v921：勝海舟は斬らない・走らない */ if (a.c === 'kuma' && (!(u.life > 0 && u.life < kumaTo(u)) || (u.spUsed || {}).kuma || plan.some(x => x.c === 'kuma'))) return false; /* v723：熊の胆は1人1局1回 */ if (a.c === 'tanzutsu' && st.rain) return false;
    if (CARDS[a.c].x) { if (!(u.sp || []).includes(a.c)) return false; const inPlan = plan.filter(x => x.c === a.c).length;
      if (a.c === 'nukiuchi' && plan.some(x => CARDS[x.c].k === 'atk')) return false; // v507：抜き打ちは巡のはじめの攻めだけ
      if (CARDS[a.c].uses ? inPlan + ((u.spUsed || {})[a.c] || 0) >= CARDS[a.c].uses : inPlan >= 1) return false; }
    const s = applyPlan(st, u, plan); if (!s.ok) return false;
    if (a.c === 'misue') { const t = st.units[a.v]; if (!u.armed || !t || !alive(t) || t.side === u.side || !near(s, t) || !sees(Object.assign({}, u, { fl: s.fl, i: s.i, dir: s.dir }), t)) return false; }
    if (planTime(plan) + (s.lag || 0) + cT(plan.concat([a]), plan.length) > TEMAX - (u.delay || 0)) return false;
    if (a.c === 'fumi' && planTime(plan) + (s.lag || 0) + 2 > TEMAX - (u.delay || 0)) return false; // v407：踏み込むは、あとに攻め（時1）を置ける所だけ（最後の手には置けない）
    if (u.drunk > 0 && MOVES.includes(a.c) && plan.filter(x => MOVES.includes(x.c)).length >= 2) return false; // 酔って足がもつれる：1巡に2歩まで
    if (PRE) s.at = (u.delay || 0) + (s.lag || 0) + planTime(plan) + cT(plan.concat([a]), plan.length);
    const nx = stepSim(st, u, s, a); if (!nx) return false;
    return !nx.dn || planTime(plan) + (s.lag || 0) + cT(plan.concat([a]), plan.length) + nx.dn <= TEMAX - (u.delay || 0); /* v689：戸を開けて通るところまで、この巡に入ること */
  }

  // ---- 視線 ----
  // 視野：正面180°（隣のマスは気配で分かる）
  function inArc(u, i, half = 90.5) { if (i === u.i) return true; const a = Math.atan2(cy(i) - cy(u.i), cx(i) - cx(u.i)) * 180 / Math.PI, f = FA(u.dir); let d = Math.abs(((a - f) % 360 + 540) % 360 - 180); return d <= half; }
  // v710（ダルマさん 2026-12-26 01:04「ア」）：近江屋の屋根・物干し・樽の上と、裏庭（外）の人は、おたがいに見える。見えるだけで、刀・短筒・剣気は同じ階だけ
  // 線の上を、上の階の外のマスが続く間は上の階の見通しで、そこから先は下の階の見通しで調べる
  // v717：天満屋も同じ（屋根・薪の上・手すりの窓ぎわと、裏庭・中庭）。上の階 fu、下の階 fu−1。灯が消えた二階の座敷は、外からも2マス先まで
  const airUp = (fu, i) => HXI[fu][i] && HXI[fu][i].walk && (/^(積んだ醤油樽|北の土間の屋根|物干し|積んだ薪|奥の棟の屋根|渡り廊下の屋根|露台)$/.test(HXI[fu][i].name) || (fu === 18 && DROPF.has(i))), airLo = (f, i) => HXI[f][i] && (f !== 9 || HXI[9][i].name === '主庭') /* v721（ダルマさん 2026-12-26 09:53）：角屋は、二階の露台と主庭だけ */ && HXI[f][i].walk && inFl(f, i) && outdoor(f, i) && !['street'].includes(HXI[f][i].area);
  const AIRL = { 1: 0, 18: 17, 16: 9 }, airPair = (a, b) => AIRL[a] === b; // 上の階 → 下の階
  const airOut = i => { const h = HXI[9][i]; return !h.tall && (h.name === '主庭' || !h.walk && h.area === 'garden'); }; // 角屋：露台からの線は、ずっと主庭の上を通ること（座敷や屋根の下は通さない）
  function airLos(fu, a, b) { const L = AIRL[fu], k = (fu * N + a) * N + b, c = airCache.get(k); if (c !== undefined) return c; let ok = false; // a＝上のマス、b＝下のマス
    if (airUp(fu, a) && airLo(L, b)) { const n = Math.max(1, Math.ceil(Math.hypot(cx(b) - cx(a), cy(b) - cy(a)) / 4)); let e = a, f = b, down = false; ok = true;
      for (let t = 1; t <= n && ok; t++) { const h = hexAt(cx(a) + (cx(b) - cx(a)) * t / n, cy(a) + (cy(b) - cy(a)) * t / n); if (h < 0 || h === e) continue; if (!down && airUp(fu, h)) { e = h; continue; } if (fu === 16) { if (h !== b && !airOut(h)) ok = false; if (!down) { down = true; f = h; } continue; } if (!down) { down = true; f = h; if (h !== b && !airLo(L, h) && !(HXI[L][h] && !HXI[L][h].tall)) ok = false; break; } }
      ok = ok && los(fu, a, e) && los(L, f, b); }
    airCache.set(k, ok); return ok; }
  const darkAt = (fl, i) => fl === DARKF && !outdoor(fl, i); // 灯が消えても、屋根の上（外）は変わらない
  function canSee(u, fl, i) { if (DCL && dist(u.i, i) > 2 && !DCL.has(i)) return false; /* v906：暗い所は2マス先まで */ if (SNEYE && u.side === 'mima' && dist(u.i, i) > SNEYE) return false; if (u.fl !== fl) return (crossD(u, { fl, i }) > 0 || (airPair(u.fl, fl) && airLos(u.fl, u.i, i)) || (airPair(fl, u.fl) && airLos(fl, i, u.i) && (!darkAt(fl, i) || dist(u.i, i) <= 2))) && (dist(u.i, i) <= 1 || inArc(u, i, 90.5)); return u.fl === fl && (!darkAt(fl, i) || dist(u.i, i) <= 2) && los(fl, u.i, i) && !xobsBlocks(fl, u.i, i) && (dist(u.i, i) <= 1 || inArc(u, i, 90.5)); } // v461：どの場面も前の180°（決闘などの「まわり300°」をやめた）
  // v640 挟み撃ち：v を u と w が挟んでいるか（w は刀を持った u の味方・v から2マス以内・v が視界の中・v から見て u と w が120°以上ひらく）
  const pinAng = (c, a, b) => { const x1 = cx(a) - cx(c), y1 = cy(a) - cy(c), x2 = cx(b) - cx(c), y2 = cy(b) - cy(c); return Math.acos(Math.max(-1, Math.min(1, (x1 * x2 + y1 * y2) / Math.hypot(x1, y1) / Math.hypot(x2, y2)))) * 180 / Math.PI; };
  function pinchOK(st, v, u, w) { return w !== u && !w.kt && w.side === u.side && alive(w) && (w.bou || (w.armed && !w.fist)) && !w.kago && w.fl === v.fl && dist(w.i, v.i) <= 2 && sees(w, v) && pinAng(v.i, u.i, w.i) >= 119.5; }
  // 盤の印：v を挟んでいる2人（刀を持ち、2マス以内で、v が視界の中）。なければ null
  function pinchBy(st, v) { if (!alive(v) || v.kago) return null; const F = st.units.filter(w => w.side !== v.side && !w.kt && alive(w) && (w.bou || (w.armed && !w.fist)) && !w.kago && w.fl === v.fl && dist(w.i, v.i) <= 2 && sees(w, v));
    for (let a = 0; a < F.length; a++) for (let b = a + 1; b < F.length; b++) if (pinAng(v.i, F[a].i, F[b].i) >= 119.5) return [F[a], F[b]]; return null; }
  function sees(u, v) { return alive(u) && alive(v) && !u.hid && !v.hid && canSee(u, v.fl, v.i); }
  // v725（ダルマさん 2026-12-26「夜のほとんど無音の中だと、ちょっとしたことでも聞こえる」）：音は [場所まで分かるマス, 気配だけ分かるマス, 何の音]。気配は「この丸（2マス以内）のどこか」とだけ分かる
  const NOISE = { fwd: [3, 7, '足音'], back: [3, 7, '足音'], stepr: [3, 7, '足音'], stepl: [3, 7, '足音'], take: [3, 7, '物音'], close: [3, 7, '戸の音'], fumi: [5, 10, '足音'], stairs: [5, 10, '足音'], stairs2: [5, 10, '足音'], hikizu: [3, 7, '足音'], run: [7, 14, '走る音'], open: [7, 14, '戸の音'], about: [1, 3, '物音'], tr: [1, 3, '物音'], tl: [1, 3, '物音'] }, NZ_STILL = ['take', 'open', 'close', 'tr', 'tl', 'about'],
    NZ = { mizu: [7, 14, '水音'], kin: [5, 10, '金の音'], stair: [5, 10, 'きしむ音'], open: [7, 14, '戸の音'], drop: [8, 16, '飛び下りる音'], bare: [8, 16, '組み打ち'], fight: [10, 20, '斬り合い'], swing: [1, 3, '刀を振る音'], gun: [999, 999, '銃声'] };
  const quietBy = st => st.rain || st.kind === 'sakurada' ? 2 : 1, nzCut = (st, r) => r >= 999 ? r : Math.floor(r / quietBy(st)); // 雨と雪は半分
  // 聞こえ方：2 場所まで・1 気配だけ・0 聞こえない。ちがう階は半分の距離まで、気配だけ（どちらかが階段にいれば、1短いだけで同じに聞こえる）
  function hearLv(st, w, fl, i, nz) { const e = nzCut(st, nz[0]), g = nzCut(st, nz[1]), d = dist(w.i, i); if (w.fl === fl) return d <= e ? 2 : d <= g ? 1 : 0; if (isStairs(fl, i) || isStairs(w.fl, w.i)) return d <= e - 1 ? 2 : d <= g - 1 ? 1 : 0; return d <= Math.floor(g / 2) ? 1 : 0; }
  // 気配の丸のまん中：本当の場所から1〜2マスずらす。乱数は斬り合いのものと分ける（2台で同じになる）
  function blurAt(st, v, side, seg) { const o = st.last[side + v.id]; if (o && o.vague && !o.gone && o.fl === v.fl && o.t >= st.turn - 1 && dist(o.i, v.i) <= 2) return o.i; // まだ同じ丸の中なら動かさない
    const L = []; for (let j = 0; j < N; j++) { const d = dist(v.i, j); if (d >= 1 && d <= 2 && inFl(v.fl, j) && HXI[v.fl][j] && HXI[v.fl][j].walk) L.push(j); }
    return L.length ? L[Math.floor(rng(Math.imul((st.seed >>> 0) ^ (st.turn * 15731 + seg * 7879 + v.id * 389 + (side === 'tosa' ? 1 : 2)), 2654435761) >>> 0)() * L.length)] : v.i; }
  // v970（ダルマさん 2027-01-02 17:20「ア イ ウ OK」・ウ）：油小路の店に隠れた新選組は、その店の表の戸が1枚でも開くか、衛士が店へ入るまで、格子ごしには見えない
  const abShop = i => { const m = /^(そば屋|酒|仏具屋|油屋)/.exec((HXI[11][i] || {}).name || ''); return m ? m[1] : null; }; let _abD = null;
  const abDoors = () => { if (_abD) return _abD; _abD = {}; for (let i = 0; i < N; i++) { const a = abShop(i); if (!a) continue; for (let d = 0; d < 6; d++) { const j = NB[i * 6 + d]; if (j >= 0 && SHO[11][i * 6 + d] && abShop(j) !== a) (_abD[a] = _abD[a] || new Set()).add(okey(11, i, j)); } } return _abD; };
  const abHid = (st, v) => { if (st.kind !== 'abura' || v.side !== 'mima' || v.fl !== 11) return false; const a = abShop(v.i); return !!a && !(st.open || []).some(k => abDoors()[a].has(k)) && !st.units.some(u => u.side === 'tosa' && alive(u) && abShop(u.i) === a); };
  function visibleTo(st, side) { useOpen(st); const vis = new Set(); for (const v of st.units) if (v.side !== side && !(v.nt && side === 'mima') && !(st.kk && !st.kk.al && kkShopAt(v.i)) /* v870：約束の間、店に隠れた人は格子ごしにも見えない */ && !(side === 'tosa' && abHid(st, v)) && alive(v) && st.units.some(u => u.side === side && !u.yt && sees(u, v))) vis.add(v.id); return vis; }

  // v585：背を向けて動く。3マス以内に「自分の正面180°の外にいて、相手からは見えている」敵がいると、前へ・横に移動・走るのたびに1手遅れる
  const BACK_D = 3, BACK_M = ['fwd', 'stepl', 'stepr', 'run'];
  // v655（ダルマさん 2026-12-23）：3マス以内に見えている敵が前にいるときは、後ろの敵に背を見せて動いても遅れない（向き合っているので、逃げる動きではない）
  let BACK_X = true; const engaged = (st, u, list) => (list || st.units).some(v => v.side !== u.side && alive(v) && !v.kago && !v.nt && !v.yt && v.fl === u.fl && dist(v.i, u.i) <= BACK_D && inArc(u, v.i, 90.5) && canSee(u, v.fl, v.i)); // すぐ後ろの敵は「前」に数えない
  const backFoe = (st, u, list) => u.nt || (st.kk && !st.kk.al) || (BACK_X && engaged(st, u, list)) ? null : (list || st.units).find(v => v.side !== u.side && alive(v) && !v.kago && !v.nt && !v.yt && v.fl === u.fl && dist(v.i, u.i) <= BACK_D && !inArc(u, v.i, 90.5) && inArc(v, u.i, 90.5) && canSee(v, u.fl, u.i)) || null;
  // 計画の中で、背を向けて動くことになる札（いま味方から見えている敵だけで数える）。画面の注意書きに使う
  function backWarn(st, u, plan) { const vis = visibleTo(st, u.side), L = st.units.filter(v => vis.has(v.id)); if (!L.length) return null;
    for (let k = 0; k < plan.length; k++) { if (!BACK_M.includes(plan[k].c)) continue; const s = applyPlan(st, u, plan, k), v = backFoe(st, Object.assign({}, u, { fl: s.fl, i: s.i, dir: s.dir }), L); if (v) return v; } return null; }

  // 最後に見た（聞いた）マスが味方から見えて、そこに相手がいなければ「？」を消す。AI の記憶は残すので、印だけ付ける
  // v795：新しい場面の攻める側の AI。気づいた敵（いちばん近い1人）へ向かう
  function hintView(st, u) { if (st.__hint || u.side !== 'mima' || !['sannin', 'dochu', 'keigo', 'futatsu', 'oshigari', 'serizawa', 'rikishi', 'shinobi', 'karakuri'].includes(st.kind) || !alive(u)) return null; const V = visibleTo(st, 'mima');
    const K = st.units.filter(w => w.side !== 'mima' && alive(w) && !w.npc && !w.yt && w.fl >= 0).map(w => { if (V.has(w.id)) return { v: w, fl: w.fl, i: w.i }; const l = st.last['mima' + w.id]; return l && !l.gone && !l.cold && l.i >= 0 ? { v: w, fl: l.fl, i: l.i } : null; }).filter(Boolean);
    const at = k => (k.fl === u.fl ? 0 : 20) + dist(k.i, u.i); let h = null;
    if (!['sannin', 'shinobi', 'karakuri', 'dochu', 'keigo'].includes(st.kind) && K.some(k => k.v.id === 0)) return null; if ((st.dc || st.kg) && K.length) { const pr = k => at(k) - (k.v.hd || k.v.merchant || k.v.kt ? 1.5 : 0); h = K.sort((a, b) => pr(a) - pr(b))[0]; } else if (K.length) h = K.sort((a, b) => at(a) - at(b))[0];
    return h ? Object.assign({}, st, { __hint: h, ryomaHint: { fl: h.fl, i: h.i } }) : null; }
  function yagiSeen(st) { if (st.kind !== 'yagi' || !st.deploy || !st.deploy.tosa) return; const S0 = new Set(st.srch || []), M = st.units.filter(u => u.side === 'mima' && alive(u) && u.fl === 3); for (const i of st.deploy.tosa) if (!S0.has(i) && M.some(u => canSee(u, 3, i))) S0.add(i); st.srch = [...S0]; if (!st.found && visibleTo(st, 'mima').has(0)) st.found = true; } // v680：刺客がもう見た寝所
  function markGone(st) { useOpen(st); for (const side of ['tosa', 'mima']) for (const v of st.units) { const l = st.last[side + v.id];
    if (l && l.vague) { const M = st.units.filter(u => u.side === side && alive(u)), saw = j => M.some(u => canSee(u, l.fl, j)); if (l.gone || !saw(l.i)) continue; if (l.t < st.turn) l.cold = true; /* AI は、まん中を見ていなければ、もう探さない */
      let all = true; for (let j = 0; j < N && all; j++) if (dist(l.i, j) <= 2 && inFl(l.fl, j) && HXI[l.fl][j] && HXI[l.fl][j].walk && !saw(j)) all = false; if (all) l.gone = true; continue; } // 丸の中を全部見て、いなければ消す
    if (l && !(v.fl === l.fl && v.i === l.i) && st.units.some(u => u.side === side && alive(u) && canSee(u, l.fl, l.i))) l.gone = true; } }

  // ---- 解決 ----
  // 動く殺陣札の行き先（最初の一歩）。動かない札は -1
  // 行き先（階もふくめて fl*N+i。v202：階段を上る一歩も見る。前は同じ階のとなりしか見ず、階段の上の味方が先に動くのを待てなかった）
  function moveTarget(st, u, a) { const at = d => { const t = stepTo(u.fl, u.i, d); return t ? t[0] * N + t[1] : -1; };
    if (a.c === 'fwd') return at(fdir(u.dir, a.s)); if (a.c === 'back' || a.c === 'hikizu') return at(bdir(u.dir, a.s));
    if (a.c === 'run') return at(fdir(u.dir, runFirst(st, u, u.fl, u.i, u.dir)));
    if (a.c === 'stepr' || a.c === 'stepl') { const j = stepHex(u.fl, u.i, u.dir, a.c === 'stepr' ? 1 : -1); return j < 0 ? -1 : u.fl * N + j; } return -1; }
  const posOf = w => w.fl * N + w.i;
  // 計画の手ごとの居場所（1〜最後の手の終わり）。盤上の他の人は考えない
  function segPath(st, u, plan) { TEMAX = st.temax || 4; const out = []; let k = 0, s = applyPlan(st, u, plan, 0), n = null; const end = () => { if (k >= plan.length) return 99; n = applyPlan(st, u, plan, k + 1); return n.ok ? (u.delay || 0) + planTime(plan.slice(0, k + 1)) + (s.lag || 0) + (n.pre || 0) : 99; };
    let e = end(); for (let seg = 1; seg <= TEMAX; seg++) { while (e <= seg) { s = n; k++; e = end(); } out.push([s.fl, s.i]); } /* v689：遅れと、戸を開ける手も数える */
    return out; }
  function resolveTurn(st, plans, hooks = {}) { FHOOK = hooks.pick || null; const v0 = VIEW; VIEW = null; try { return resolveTurn0(st, plans, hooks); } catch (e) { if (e && e.fudaPend) return { pending: e.fudaPend, frames: PF ? PF.frames : [], ev: PF ? PF.ev : [], part: PF ? PF.part : null }; throw e; } finally { FHOOK = null; VIEW = v0; delete st.bod; } }
  function logWho(st, ev, seg) { if (!st.kd) return; const vis = { tosa: visibleTo(st, 'mima'), mima: visibleTo(st, 'tosa') }; vis.npc = vis.mima; for (const e of ev) { if (e.w != null || (seg && e.seg !== seg) || /^(see|hear|wana|hit|graze|wound|heavy|guard|out|drop|esc)$/.test(e.kind) || (e.d && ['atk', 'guard', 'rx', 'late'].includes(e.d.type))) continue; const w = st.units.find(u => e.t.startsWith(u.name) || (u.nm0 && e.t.startsWith(u.nm0))); if (w) { e.w = w.id; e.z = (seg && !w.hidden) || vis[w.side].has(w.id) ? 1 : 0; } } }
  function resolveTurn0(st, plans, hooks) { dcStart(st); kgStart(st); useOpen(st); ARNOW = {};
    const R = rng((st.seed * 7919 + st.turn * 104729) >>> 0);
    const ev = []; const say = (t, seg, kind = 'info', d = null) => { ev.push({ seg, t, kind, d }); };
    const U = st.units; st.bod = bodies(st);
    if (st.kind === 'aratame') { plans = Object.assign({}, plans); for (const u of U) if (u.npc && alive(u)) plans[u.id] = npcPlan(st, u); } // v771：ふつうの客は、どちらの側も動かさない（2台でも同じ札になる）
    if (st.kk) { plans = Object.assign({}, plans); for (const u of U) if (u.npc) plans[u.id] = [{ c: 'wait' }]; } // v870
    U.forEach(u => { const pl = (plans[u.id] || []).filter(a => CARDS[a.c]); if (pl.some(a => a.kr)) u.kr = (u.kr || 0) + 1; /* v845 */ /* やめた札（CARDS にない札）は解決しない */ u.queue = pl.map((a, k) => Object.assign({ prog: 0, tt: cT(pl, k), fumiAtk: k > 0 && pl[k - 1].c === 'fumi' && CARDS[a.c].k === 'atk' }, a)); u.guard = null; u.rxUsed = false; u.nitoDone = false; u.lagN = -lagOf(u); u.late = null; u.gait = false; });
    const seen0 = { tosa: visibleTo(st, 'tosa'), mima: visibleTo(st, 'mima') };
    const frames = []; PF = { ev, frames, part: null };
    const snap = (seg, now) => ({ seg, open: (st.open || []).slice(), kd: st.kd ? { tosa: Object.assign({}, st.kd.tosa), mima: Object.assign({}, st.kd.mima) } : null, units: U.map(u => ({ fl: u.fl, i: u.i, dir: u.dir, out: u.out, esc: u.esc, stance: u.stance, armed: u.armed, ki: u.ki, mis: u.mis, wounds: u.wounds, life: u.life, am: u.mods.atk, dm: u.mods.def, guard: u.guard || null, now: ARNOW[seg + ':' + u.id] || now[u.id] || null, saw: u.saw, rev: !!u.rev, krev: !!u.krev, frz: u.frz === st.turn, sd: st.kk ? u.side : undefined, hd: st.kk || st.dc ? !!u.hd : undefined })), dc: st.dc ? { by: st.dc.by, on: st.dc.on } : undefined, kk: st.kk ? kkSnap(st.kk) : undefined, sn: st.sn ? { al: st.sn.al, who: st.sn.who, fd: Object.assign({}, st.sn.fd), why: st.sn.why, saw: U.some(u => u.side === 'mima' && alive(u) && u.saw > 0), op: st.sn.box.map(b => b.op ? 1 : 0), got: st.sn.got, help: st.sn.help, kd: Object.assign({}, st.sn.kd), pk: st.sn.pk.map(a => a.slice()), bk: st.sn.bk.slice(), at: st.sn.at, lock: Object.assign({}, st.sn.lock), by: st.sn.by } : undefined, ch: st.ch ? Object.assign({}, st.ch) : undefined, wn: st.wn ? wnSnap(st.wn) : undefined, kn: st.kane ? Object.assign({}, st.kane) : undefined, sk: seg + '.' + fsub, ev: ev.filter(e => e.seg === seg).slice(fcut) });
    // v891（ダルマさん 2026-12-30 20:24「駒の演出のタイミングがずれている？」→ 22:11「実施」）：1手の中も、速さの順に見せる。斬り合いや突き飛ばしのあとに動く人がいる手は、そこで再生のコマを分ける（fsub＝何コマ目、fcut＝もう見せた出来事の数。sk＝手とコマの印）。解決の中身は変えない
    let fsub = 0, fcut = 0; const HITS = ['atk', 'guard', 'reachx', 'tobasu'];
    for (let seg = 1; seg <= TEMAX; seg++) {
      const done = [], noisy = [], now = {}; fsub = fcut = 0;
      { const vt = visibleTo(st, 'tosa'), vm = visibleTo(st, 'mima'); for (const u of U) u.hidden = !(u.side === 'tosa' ? vm : vt).has(u.id); } // この手の始めに相手から見えていない＝物陰
      if (['hikeshi', 'kadowakashi'].includes(st.kind)) for (const u of U) if (u.bound && alive(u)) { const f = U.find(w => w !== u && alive(w) && w.side === u.side && w.fl === u.fl && dist(w.i, u.i) === 1); if (f) { u.bound = false; say(`${f.name}が${u.name}の縄を解いた`, seg, 'info'); } } // v771
      if (st.wn) wnFree(st, seg, say);
      for (const u of U) { if (!alive(u)) continue; faceFoe(st, u, u); u.guard = null; u.nowC = null; if (u.rush > 0) u.rush--;
        u.lagSeg = 0; kcDrop(u, seg, say); if (u.kc > 0) { u.delay = Math.max(u.delay || 0, u.kc); if (u.delay === u.kc) { u.delay--; u.kc--; u.gait = false; u.nowC = 'kuma'; now[u.id] = { c: 'kuma', more: u.kc > 0 }; if (!u.kc) done.push([u, { c: 'kuma', l0: u.kl, prog: 3, tt: 3 }]); continue; } }
        if (u.delay > 0) { u.gait = false; /* v756：遅れて休むと、つぎの「走る」は走れない */ u.delay--; u.lagSeg = seg; u.lagN = (u.lagN || 0) + 1; continue; } // v406：遅れて札のない手（守り−1）
        if (u.queue[0] && u.queue[0].c === 'kuma' && u.queue[0].prog && u.life < u.queue[0].l0) { u.queue.shift(); say(`${u.name}は斬られて、熊の胆を飲みそこねた`, seg, 'info'); } // v723
        const a = u.queue[0]; if (!a) continue; if (a.c === 'kuma' && !a.prog) { a.l0 = u.life; say(`${u.name}は熊の胆を飲みはじめた`, seg, 'info'); } if (!a.prog && CARDS[a.c].uses) { u.spUsed = Object.assign({}, u.spUsed); u.spUsed[a.c] = (u.spUsed[a.c] || 0) + 1; } a.prog++; u.nowC = a.c; if (a.c === 'nito') u.guard = 'nito'; /* v516：二刀受けは2手のあいだ受ける */ now[u.id] = { c: a.c, s: a.s, t: a.t, more: a.prog < (a.tt || CARDS[a.c].t) };
        if (a.prog >= (a.tt || CARDS[a.c].t)) { u.queue.shift(); done.push([u, a]); } }
      // 速さの順。同じ速さの斬りは同時（相打ちあり）
      // 行き先に、この手のうちにあとから動く味方がいるなら、その味方と同じ順番まで待つ（横移動の先の味方が前へ出るときなど）
      const esp = new Map(done.map(([u, a]) => [u, spOf(a)]));
      for (let rep = 0; rep < 3; rep++) for (const [u, a] of done) { if (CARDS[a.c].k !== 'move') continue; const j = moveTarget(st, u, a); if (j < 0) continue;
        const m = done.find(([w, b]) => w !== u && w.side === u.side && posOf(w) === j && CARDS[b.c].k === 'move'); if (m && esp.get(m[0]) > esp.get(u)) esp.set(u, esp.get(m[0])); }
      const tie = new Map(done.map(([u]) => [u, R()])); // v717：同じ速さの順は、先に1人ずつ引いた乱数で決める。並べ替えの中で乱数を引くと、ブラウザの並べ替えの作りしだいで引く回数が変わり、2台で結果がずれた
      done.sort((x, y) => esp.get(x[0]) - esp.get(y[0]) || tie.get(x[0]) - tie.get(y[0]));
      const groups = []; for (const d of done) { const sp = esp.get(d[0]); if (!groups.length || groups[groups.length - 1].sp !== sp) groups.push({ sp, list: [] }); groups[groups.length - 1].list.push(d); }
      for (const g of groups) {
        const atks = [], E0 = ev.filter(e => e.seg === seg); if (g.list.some(([u, a]) => alive(u) && ['move', 'turn'].includes(CARDS[a.c].k)) && E0.slice(fcut).some(e => e.d && HITS.includes(e.d.type))) { frames.push(snap(seg, now)); fsub++; fcut = E0.length; }
        // 動く順：行き先にいる味方も同じときに動くなら、その味方を先に（縦に並んだ行進が詰まらない）
        const acts = g.list.filter(([u, a]) => alive(u) && CARDS[a.c].k !== 'atk'), order = [];
        for (const [u, a] of g.list) if (alive(u) && CARDS[a.c].k === 'atk') { u.thr = null; atks.push([u, a]); }
        while (acts.length) { let k = acts.findIndex(([u, a]) => { const j = moveTarget(st, u, a); return j < 0 || !acts.some(([w]) => w !== u && posOf(w) === j); }); if (k < 0) k = 0; order.push(acts.splice(k, 1)[0]); }
        for (const [u, a] of order) { if (!alive(u) || arStop(st, u, a)) continue;
          // 味方にふさがれたら、その一歩はなくさず、次の手へ持ち越す。v708（ログ 2026-12-26 00:06）：続きの札も移動なら、道が空くまで待つ（一歩だけ捨てて残りを進めると、横へずれていた）。続きが斬る・受けるなどの札なら1回まで
          const j = moveTarget(st, u, a), mate = j >= 0 && st.units.find(w => w !== u && alive(w) && w.side === u.side && posOf(w) === j);
          if (mate && (!a.carried || !u.queue.length || ['move', 'turn'].includes(CARDS[u.queue[0].c].k))) { const again = a.carried; a.carried = true; a.prog = (a.tt || CARDS[a.c].t) - 1; u.queue.unshift(a); if (!again) say(`${u.name}は${mate.name}に道をふさがれて、ひと息待った`, seg); continue; }
          const p0 = u.fl * N + u.i; u.opened = false; const op0 = (st.open || []).slice(), ev0 = ev.length, dk = u.drunk > 0 ? 2 : 1, nzOf = n => snNz(st, u, [n[0] * dk, n[1] * dk, n[2]], a.c), wm = st.wn && a.c === 'run' ? NB[u.i * 6 + fdir(u.dir, runFirst(st, u, u.fl, u.i, u.dir))] : -1; try { doAction(st, u, a, seg, say, R); } catch (e) { if (e && e.fudaPend) { e.fudaPend.moot = false; PF.part = snap(seg, now); } throw e; } /* v869：「こっちを向け」で間者が斬りかかり、人の札を待つとき */ if (st.wn) wnMove(st, u, p0, wm, op0, seg, say); if (st.ar && !st.ar.al && u.koe && u.opened && st.units.some(w => w.kyaku && alive(w) && dist(w.i, u.i) <= AR_EAR)) { arWake(st); say('戸の音に、賭場の客が気づいた。ざわめきが広がる', seg, 'info'); }// v853
          if (st.kd && st.kd[u.side]) { const kh = kdHear(st, u, op0, nzOf(a.c === 'close' ? NOISE.close : NZ.open)); if (kh) for (const e of ev.slice(ev0)) if (/(開けた|打ち破った|閉じた)/.test(e.t)) e.d = { type: 'dr', by: u.id, h: kh.h, shut: kh.shut }; }
{ const pf = Math.floor(p0 / N), pi = p0 % N, mv = u.fl * N + u.i !== p0; if (NOISE[a.c] && (mv || u.opened || NZ_STILL.includes(a.c))) { const L = [NOISE[a.c]]; if (u.opened) L.push(NZ.open);
            if (mv && isDrop(pf, pi, dirTo(pi, u.i))) L.push(NZ.drop); else if (mv && (isStairs(u.fl, u.i) || isStairs(pf, pi) || taruAt(u.fl, u.i) || taruAt(pf, pi))) L.push(NZ.stair); else if (mv && (wetAt(u.fl, u.i) || wetAt(pf, pi))) L.push(NZ.mizu); if (mv && wnHold(st, u)) L.push(NZ.kin);
            noisy.push([u, nzOf(L.reduce((x, y) => y[1] > x[1] ? y : x))]); } } }
        // v346：2マス離れて向き合った二人が同じときに踏み込んだら、どちらも動かずにその場で相打ち（位置は二人とも元のまま）
        for (const [u, a] of atks) a.mutual = null;
        for (const [u, a] of atks) if (a.mutual != null && u.id < a.mutual) say(`${u.name}と${st.units[a.mutual].name}が同時に踏み込んだ。どちらも出られず、その場で打ち合う`, seg, 'info');
        /* v643（ダルマさん 2026-12-23）：人の札を待って止まるときは、もう札のそろった斬り合いの結果を先に出し（part）、app がそれを見せてから次の札を選ばせる。写しの盤でだけ起きるので、本当の結果は変わらない */
        const wp0 = st.wn ? U.map(posOf) : null, pending = [], run = pending; let k0 = 0, hook = FHOOK;
        try { for (const [u, a] of atks) { const f = attack(st, u, a, seg, say, R); if (f) run.push(f); } for (; k0 < run.length;) run[k0++](); }
        catch (e) { if (!e || !e.fudaPend) throw e; FHOOK = () => { throw { stop: 1 }; }; try { for (; k0 < run.length;) run[k0++](); } catch (x) { if (!x || !x.stop) { if (!x || !x.fudaPend) throw x; } } FHOOK = hook;
          const T = U[e.fudaPend.tgt]; e.fudaPend.moot = !!(T && !alive(T)); PF.part = snap(seg, now); throw e; }
        if (wp0) for (const u of U) if (alive(u) && posOf(u) !== wp0[u.id]) wnStep(st, u, u.i, seg, say); // v835：押し出された人も、罠にかかる
      }
      if (st.ar && seg === TEMAX) try { arFace(st, seg, say, R); } catch (e) { if (e && e.fudaPend) { e.fudaPend.moot = false; PF.part = snap(seg, now); } throw e; } // v858：1マス先の正面の客の顔が分かる
      // 斬り合いの音：当たる・受ける・しのぐ。短筒は盤ぜんぶに響く
      for (const e of ev) if (e.seg === seg && e.d && (e.d.type === 'atk' || e.d.type === 'guard')) { if (e.d.card === '短筒') noisy.push([U[e.d.att], NZ.gun]); else if (st.sn) for (const id of [e.d.att, e.d.tgt]) noisy.push([U[id], [6, 12, '斬り合い']]); else for (const id of [e.d.att, e.d.tgt]) noisy.push([U[id], e.d.bare ? NZ.bare : NZ.fight]); }
      for (const u of U) if (u.swg) { delete u.swg; noisy.push([u, NZ.swing]); } // v878：刀の空振り（ダルマさん 2026-12-30 14:21「実施」）
      // 音：見えていない相手の音が、近くの敵に伝わる。同じ人の音は、いちばん大きいものだけ
      const loud = new Map(), told = {}; for (const [v, n] of noisy) if (alive(v) && (!loud.has(v) || loud.get(v)[1] < n[1])) loud.set(v, n);
      for (const [v, n] of loud) if (!v.nt) for (const side of ['tosa', 'mima']) { if (side === v.side || st.units.some(u => u.side === side && sees(u, v))) continue;
        let lv = 0, who = null; for (const w of U) if (w.side === side && alive(w) && !w.yt) { const l = hearLv(st, w, v.fl, v.i, n); if (l > lv || (l && l === lv && w.fl === v.fl && who.fl !== v.fl)) { lv = l; who = w; } } if (!lv) continue;
        { const L0 = st.wn && st.last[side + v.id]; if (lv !== 2 && L0 && !L0.vague && L0.t === st.turn && L0.fl === v.fl && L0.i === v.i) continue; } // v835：罠にかかって場所の分かった人を、気配に戻さない
        st.last[side + v.id] = lv === 2 ? { fl: v.fl, i: v.i, heard: true, t: st.turn } : { fl: v.fl, i: blurAt(st, v, side, seg), heard: true, vague: 1, k: n[2], t: st.turn }; if (n[2] === '金の音') st.last[side + v.id].kin = 1;
        if (!told[side] || told[side][0] < lv) told[side] = [lv, `${SN(st, side)}が${who.fl === v.fl ? lv === 2 ? '' : '遠くの' : v.fl > who.fl ? '上の階の' : '下の階の'}${n[2]}を聞いた（${who.name}）`]; }
      for (const u of U) if (u.stn != null) { const j = u.stn, nz = NOISE.fwd; delete u.stn; if (loud.has(u) || U.some(w => w.side !== u.side && sees(w, u))) continue; let lv = 0, who = null; for (const w of U) if (w.side !== u.side && alive(w)) { const l = hearLv(st, w, u.fl, j, nz); if (l > lv) { lv = l; who = w; } } if (!lv) continue; const sd = who.side; // v961：小石の音は、落ちた所の足音として伝わる（投げるのを見られていれば、だまされない）
        st.last[sd + u.id] = lv === 2 ? { fl: u.fl, i: j, heard: true, t: st.turn } : { fl: u.fl, i: blurAt(st, { id: u.id, fl: u.fl, i: j }, sd, seg), heard: true, vague: 1, k: nz[2], t: st.turn }; if (!told[sd] || told[sd][0] < lv) told[sd] = [lv, `${SN(st, sd)}が${lv === 2 ? '' : '遠くの'}${nz[2]}を聞いた（${who.name}）`]; }
      for (const side of ['tosa', 'mima']) if (told[side]) say(told[side][1], seg, 'hear'); /* v657：同じ手に何人の音を聞いても、知らせは1行 */
      // 新しく見えた敵（RXで行動を入れ替えられる）
      for (const side of ['tosa', 'mima']) { const now = visibleTo(st, side);
        for (const id of now) if (!seen0[side].has(id) && !U[id].nt) { const v = U[id];
          say(`${SN(st, side)}が${v.name}を見つけた`, seg, 'see', st.dc && side === 'mima' && v.hd ? { type: 'mi', who: id, nw: !((st.dc.see || {})[id] && st.turn - st.dc.see[id][1] <= 3) } : null); // v913：nw＝しばらく見られていなかった
          /* v223：身構え（見つけたら行動を入れ替える）はなくした */ }
        seen0[side] = now; }
      for (const side of ['tosa', 'mima']) for (const id of visibleTo(st, side)) st.last[side + id] = { fl: U[id].fl, i: U[id].i };
      for (const u of U) if (u.mis != null && (!alive(u) || !alive(U[u.mis]) || !near(u, U[u.mis]) || !sees(u, U[u.mis]))) { if (u.ki && alive(u)) say(`${u.name}は${U[u.mis].name}を見失った（気0）`, seg, 'info'); u.mis = null; u.ki = 0; } // v332：見えなくなると見据えは消える
      if (st.kk) kkSeg(st, seg, say); if (st.sn) snSeg(st, seg, say); if (st.wn) wnSeg(st, seg, say); if (st.dc) dcSeg(st, seg, say); if (st.kg) kgSeg(st); if (st.kind === 'honma') hmSeg(st); if (st.ar) { arSeg(st, seg, say); const L = U.filter(u => u.kyaku && arDim(st, u.id)).flatMap(u => u.nm0 ? [u.name, u.nm0] : [u.name]); for (const e of ev) if (e.seg === seg && !e.dm) { const h = L.filter(n => e.t.includes(n)); if (h.length) e.dm = h; } } // v817・v835・v853
      if (st.kind === 'ikedaya' || st.kind === 'abura') for (const u of U) if (u.side === 'tosa' && alive(u) && isExit(u.fl, u.i)) { u.out = true; u.esc = true; say(`${u.name}が夜の町へ逃げ切った`, seg, 'esc'); } // v568
      if (st.kind === 'teradaya' && !st.awake) { const o = U[2], up = o.fl === 12 && alive(o); if (up || o.out || U.some(w => w.side === 'mima' && alive(w) && w.fl === 12)) { st.awake = true; for (const w of [U[0], U[1]]) w.delay = 0; say(up ? 'お龍が二階へ駆け上がって知らせた。龍馬と三吉が身構えた' : '物音で、龍馬と三吉が気づいた', seg, 'see'); } } // v674
      // v685（ダルマさん 2026-12-25）：見えていない人の動きを、相手の記録に出さないための印。w＝動いた人、z＝相手から見えていたか（手の始めか終わりに）
      logWho(st, ev, seg);
      if (st.kd) { kdSync(st); for (const e of ev) if (e.seg === seg && e.d && e.d.type === 'dr' && e.d.h !== 1) { const w = U[e.d.by], foe = w.side === 'tosa' ? 'mima' : 'tosa'; if (now && U.some(x => x.side === foe && sees(x, w))) e.d.h = 1; } } // 開けた人が見えていれば、記録にも出す
      markGone(st); yagiSeen(st); if (st.sn && seg === TEMAX) snWalk(st);
      frames.push(snap(seg, now));
      st.tick = (st.tick || 0) + 1; if (checkOver(st)) break;
    }
    // v654（ダルマさん 2026-12-23：ア）：遅れのために間に合わなかった札を知らせる（札は次の巡へ持ち越さない）
    if (!st.over) for (const u of U) { const q = (u.queue || []).filter(a => a.c !== 'wait' && !(a.c === 'kuma' && a.prog)); if (!alive(u) || !q.length || !(u.lagN > 0)) continue;
      const w = q.map(a => a.c === 'cut' ? a.t : a.c === 'stance' ? a.s + 'の構え' : CARDS[a.c].n).join('・'); u.late = { w, n: u.lagN }; say(`${u.name}の${w}は間に合わなかった（遅れ${u.lagN}）`, TEMAX, 'late', { type: 'late', who: u.id, n: (u.queue || []).length }); if (frames.length) frames[frames.length - 1].ev.push(ev[ev.length - 1]); }
    const kn0 = {}; if (!st.over) for (const u of U) { if (!alive(u)) continue; kcDrop(u, TEMAX, say); const a = (u.queue || [])[0]; if (!a || a.c !== 'kuma' || !a.prog) continue; // v841：飲みかけの熊の胆
      if (u.life < a.l0) { say(`${u.name}は斬られて、熊の胆を飲みそこねた`, TEMAX, 'info'); continue; }
      kn0[u.id] = a.tt - a.prog; u.kl = a.l0; say(`${u.name}は熊の胆を飲みきれなかった。次の巡のはじめに続きを飲む（あと${kn0[u.id]}手）`, TEMAX, 'info'); }
    // 巡の終わり：遅れは半分に
    for (const u of U) { if (!alive(u)) continue; if (!(st.sn && u.stay) && !u.hang) u.delay = Math.floor(lagOf(u) / 2) + (u.kc || 0); if (kn0[u.id]) { u.kc = kn0[u.id]; u.delay += u.kc; } if (u.drunk > 0 && !--u.drunk) say(`${u.name}の酔いが醒めた`, 5, 'info'); }
    if (!st.over) moveKago(st, say, frames);
    if (st.ch && !st.over) chTick(st, say);
    if (st.kk && !st.over && !st.kk.al && !st.kk.xch && st.turn >= KK_MAX) { const n0 = ev.length; kkBreak(st, null, `${KK_MAX}巡たっても取り替えが済まない。しびれを切らして、約束は破れた！`, TEMAX, say); if (frames.length) { frames[frames.length - 1].ev.push(...ev.slice(n0)); frames[frames.length - 1].kk = kkSnap(st.kk); } }
    if (st.kind === 'serizawa' && !st.over) szIzo(st, (t, k, d) => { say(t, TEMAX, k, d); if (frames.length) frames[frames.length - 1].ev.push(ev[ev.length - 1]); });
    if (st.ar && !st.over) arKote(st, (t, k, d) => { say(t, TEMAX, k, d); if (frames.length) frames[frames.length - 1].ev.push(ev[ev.length - 1]); });
    if (st.kind === 'hanaya' && !st.over && st.turn === st.lamp - 1) say('行灯が吹き消された。二階は暗闇で、2マス先までしか見えない', 5, 'info'); // v573
    { // v550：千日手。盤の形（場所・向き・構え・命）が前の巡とまったく同じなら数える。3巡同じなら、AI は前と同じ札をやめて動く（repFix）
      const sig = U.map(u => u.out ? 'x' : `${u.fl},${u.i},${u.dir},${u.stance},${u.life},${u.armed ? 1 : 0}`).join('|');
      if ((st.wn || GUARDK.includes(st.kind)) && !st.over) wnStuck(st); st.rep = sig === st.repSig ? (st.rep || 0) + 1 : 0; st.repSig = sig; st.lastPl = {}; for (const u of U) st.lastPl[u.id] = JSON.stringify(plans[u.id] || []); }
    st.turn++; checkOver(st);
    if (!st.over) for (const u of command(st)) say(`${u.name}は指揮が届かず、次の動き出しが遅れる`, 5, 'info');
    for (const u of U) { const w = st.over ? null : ishukuBy(st, u); u.ishukuW = w ? w.id : null; u.ishukuNo = null; if (w) { u.delay += 1; say(`${u.name}は${w.name}の剣気に萎縮した（次の巡の動き出しが遅れ1）`, 5, 'info'); } else if (!st.over && u.tr && u.tr.includes('hitokiri')) { const w2 = ishukuBy(st, Object.assign({}, u, { tr: [] })); if (w2) { u.ishukuNo = w2.id; say(`${u.name}は人斬り。${w2.name}の剣気にも萎縮しない`, 5, 'info'); } } } // v256：萎縮は巡のはじめ、どの動作も1手遅れる
    logWho(st, ev, 0); // 巡の終わりの知らせ（萎縮・酔いなど）
    st.log.push(...ev.map(e => Object.assign({ turn: st.turn - 1 }, e)));
    return { ev, frames };
  }
  // v916（ダルマさん 2026-12-31 20:46「敵にふさがれたら予定していた行動をずらして実施する」→ 20:49「ok」）：動く先に敵がいて進めないとき、その札を捨てない（捨てて残りを進めると横へずれた）。1手だけ待って、次の手でもう一度。それでもふさがれていたら、残りの動く札をやめて、その先の攻め・受け・構え・向きをその場で出す
  const foeIn = (st, u, d) => { const t = stepTo(u.fl, u.i, d); return t && st.units.find(w => w !== u && alive(w) && w.side !== u.side && w.fl === t[0] && w.i === t[1]) || null; };
  const foeSay = (st, u, w, seg, say, t) => { const z = visibleTo(st, u.side).has(w.id); say(`${u.name}は${z ? w.name : '見えないだれか'}に道をふさがれて、${t}`, seg, 'info', { type: 'fs', who: u.id, by: z ? w.id : null }); }; // 見えていない敵の名は出さない
  function foeStop(st, u, a, d, seg, say) { const w = foeIn(st, u, d); if (!w) return false;
    if (!a.fs) { a.fs = 1; a.go = 0; /* 足が止まったので、「走る」は「前へ」になる */ a.prog = (a.tt || CARDS[a.c].t) - 1; u.lagN = (u.lagN || 0) + 1; u.queue.unshift(a); foeSay(st, u, w, seg, say, 'ひと息待った'); }
    else { u.queue = u.queue.filter(b => CARDS[b.c].k !== 'move'); foeSay(st, u, w, seg, say, '動くのをやめた'); } return true; }
  function doAction(st, u, a, seg, say, R) { if (a.c === 'run' && !a.go) { if (u.gait && !(u.delay > 0) && !wnHold(st, u)) a.go = 1; else { a.s = runFirst(st, u, u.fl, u.i, u.dir); a.c = 'fwd'; say(`${u.name}は足が止まって走れない（1マスだけ進む）`, seg, 'info'); } } /* v756：前の手の「前へ」から続いていないと走れず、「前へ」になる */ u.gait = false;
    if (u.hd && st.dc && !u.merchant && (CARDS[a.c].k === 'atk' || CARDS[a.c].x || ['stance', 'block', 'parry'].includes(a.c))) u.nk = 1; // v906：替え玉が刀を使った
    const bv = BACK_M.includes(a.c) && !u.kago ? backFoe(st, u) : null, b0 = posOf(u);
    doAction0(st, u, a, seg, say, R); if (bv && posOf(u) !== b0 && alive(u)) { u.delay += 1; say(`${u.name}は敵に背を向けて動いた（1手遅れ）`, seg, 'info', { type: 'bk', who: u.id }); }
    u.gait = a.c === 'fwd' && posOf(u) !== b0 && !(u.delay > 0);
    if (u.stance === '上段' && lowC(u.fl, u.i, u)) { u.stance = '八相'; say(`${u.name}は鴨居が低く、上段から八相に構えた`, seg); } else if (u.stance === '八相' && !lowC(u.fl, u.i, u)) { u.stance = '上段'; say(`${u.name}は鴨居の下を出て、八相から上段に構えた`, seg); } }
  // 追い斬り：となりの敵に背を向けて離れると、その敵がすぐ一太刀斬れる（敵の方を向いたまま下がれば斬られない）。倒れたら動けない
  function doAction0(st, u, a, seg, say, R) {
    const c = CARDS[a.c];
    const mv = d => { const t = stepTo(u.fl, u.i, d), dr = isDrop(u.fl, u.i, d); if (!t || (dr && a.c !== 'fwd')) return false; const j = t[1]; if (u.kyaku && !u.npc && !u.rev && !arIn(j)) return false; if (occupied(st, t[0], j, u)) { const w = st.units.find(x => alive(x) && x !== u && x.fl === t[0] && x.i === j); if (w && w.side !== u.side && t[0] === u.fl && openShoji(st, u.fl, u.i, j)) { u.opened = true; u.delay += 1; say(`${u.name}が${toName(u.fl, u.i, j)}を開けると、すぐ前に${w.name}がいた（1手遅れ）`, seg, 'info'); } return false; } /* v570：閉まった戸の向こうに敵が立っていても、戸は開く（両方が戸の前で動けなくなっていた） */ if (t[0] === u.fl && openShoji(st, u.fl, u.i, j)) { u.opened = true; u.delay += doorPen(st, u.fl, u.i, j); say(`${u.name}は${toName(u.fl, u.i, j)}を${doorSay(st, u.fl, u.i, j)}`, seg, 'info'); } u.thr = t[0] === u.fl && SHO[u.fl][u.i * 6 + dirTo(u.i, j)] ? [u.i, j] : null; if (taruUp(u.fl, u.i, t[0], j)) up++; if (dr) { u.delay += 2; say(`${u.name}は窓の手すりを越えて、中庭へ飛び下りた（2手遅れ）`, seg); } else if (t[0] !== u.fl) say(taruAt(t[0], j) || taruAt(u.fl, u.i) ? `${u.name}は積んだ${taruNm(u.fl)}${t[0] > u.fl ? 'に取りついた' : 'から裏庭へ降りた'}` : `${u.name}は階段を${t[0] > u.fl ? '上り始めた' : '下りきった'}`, seg); u.fl = t[0]; u.i = j; return true; };
    let up = 0; const onS = isStairs(u.fl, u.i);
    const i0 = u.i, thr0 = u.thr; u.thr = null;
    // v689：閉まった戸を通る一歩は、この手で開けて、次の手で通る。o＝次の手に続ける札
    const openFirst = (d, o) => { const t = stepTo(u.fl, u.i, d), j = NB[u.i * 6 + d]; if (!t || t[0] !== u.fl || !SHO[u.fl][u.i * 6 + d] || isOpen(u.fl, u.i, j)) return false; const w = st.units.find(x => alive(x) && x.side !== u.side && x.fl === u.fl && x.i === j), pen = doorPen(st, u.fl, u.i, j), nm = toName(u.fl, u.i, j), sy = doorSay(st, u.fl, u.i, j);
      openShoji(st, u.fl, u.i, j); u.opened = true; say(`${u.name}は${nm}を${sy}${w ? `。すぐ前に${w.name}がいた` : ''}`, seg, 'info'); u.delay += pen - 1; u.lagN = (u.lagN || 0) + 1; u.queue.unshift(o); return true; };
    // v696：倒れた人のマスへ入る一歩は、この手でまたぎ、次の手で入る（上に誰か立っていれば、またがない）
    const stride = (d, o) => { const t = stepTo(u.fl, u.i, d); if (o.over || !t || !bodyAt(st, t[0], t[1]) || occupied(st, t[0], t[1], u)) return false; const w = st.units.find(x => x.out && !x.esc && x.fl === t[0] && x.i === t[1]); say(`${u.name}は倒れた${w ? w.name : '人'}をまたぐ（1手多くかかる）`, seg, 'info'); u.lagN = (u.lagN || 0) + 1; u.queue.unshift(Object.assign(o, { over: 1, prog: (o.tt || CARDS[o.c].t) - 1 })); return true; };
    { const d1 = a.c === 'fwd' ? fdir(u.dir, a.s) : a.c === 'fumi' ? fdir(u.dir, a.s || lungeSide(st, u, u.fl, u.i, u.dir)) : a.c === 'back' || (a.c === 'hikizu' && hkBody(st, u, u)) ? bdir(u.dir, a.s) : a.c === 'stepr' ? (u.dir + 2) % 6 : a.c === 'stepl' ? (u.dir + 5) % 6 : a.c === 'run' && !noRun(st, u.fl, u.i) && !(st.dark && !outdoor(u.fl, u.i)) ? fdir(u.dir, runFirst(st, u, u.fl, u.i, u.dir)) : -1;
      if (d1 >= 0 && openFirst(d1, Object.assign(a, { prog: (a.tt || c.t) - 1 }))) return;
      if (d1 >= 0 && stride(d1, a)) return;
      if (d1 >= 0 && a.c !== 'hikizu' && foeStop(st, u, a, d1, seg, say)) return; }
    switch (a.c) {
      case 'fwd': if (!mv(fdir(u.dir, a.s))) say(`${u.name}は進めない`, seg); break;
      case 'fumi': if (!mv(fdir(u.dir, a.s || lungeSide(st, u, u.fl, u.i, u.dir)))) say(`${u.name}は踏み込めない`, seg); else say(`${u.name}は踏み込んだ`, seg); break;
      case 'run': { if (noRun(st, u.fl, u.i)) { say(wetAt(u.fl, u.i) ? `${u.name}は水の中で走れない` : `${u.name}は足元が悪くて走れない`, seg); break; } if (st.dark && !outdoor(u.fl, u.i)) { say(`${u.name}は暗くて走れない`, seg); break; } u.ki = 0; u.mis = null; const f = runFirst(st, u, u.fl, u.i, u.dir); if (!mv(fdir(u.dir, f)) || noRun(st, u.fl, u.i) || (!openFirst(fdir(u.dir, other(f)), { c: 'fwd', s: other(f), prog: 0, tt: 1 }) && !stride(fdir(u.dir, other(f)), { c: 'fwd', s: other(f), tt: 1 }) && !mv(fdir(u.dir, other(f))))) { const w = u.i !== i0 && foeIn(st, u, fdir(u.dir, other(f))); if (w) foeSay(st, u, w, seg, say, '途中で止まった'); else say(`${u.name}は途中で止まった`, seg); } break; }
      case 'back': mv(bdir(u.dir, a.s)); break;
      case 'hikizu': { const w = hkBody(st, u, u), f0 = u.fl, t = w && stepTo(u.fl, u.i, bdir(u.dir, a.s)); if (!w || !t || t[0] !== f0 || isStairs(t[0], t[1]) || !mv(bdir(u.dir, a.s)) || u.i === i0) { say(`${u.name}は引きずれなかった`, seg, 'info'); break; } const k0 = w.fl * N + w.i; w.fl = f0; w.i = i0; if (st.bod) st.bod = st.bod.filter(k => k !== k0 || st.units.some(v => v !== w && v.out && !v.esc && v.fl * N + v.i === k)).concat(f0 * N + i0); say(`${u.name}が倒れた${w.name}を引きずった`, seg, 'info'); break; } // v883
      case 'tr': u.dir = (u.dir + 1) % 6; break;
      case 'tl': u.dir = (u.dir + 5) % 6; break;
      case 'about': u.dir = (u.dir + 3) % 6; u.ki = 0; u.mis = null; break;
      case 'wait': break;
      case 'mikawa': u.kw = st.turn; break;
      case 'kuma': if (u.life < (a.l0 ?? u.life)) say(`${u.name}は斬られて、熊の胆を飲みそこねた`, seg, 'info'); else if (u.life < kumaTo(u)) { const w = u.life; u.life = kumaTo(u); say(`${u.name}は熊の胆を飲んだ（胆 ${w} → ${u.life}）`, seg, 'info', { type: 'breath', u: u.id, life: u.life }); } break;
      case 'stance': if (wnHold(st, u)) { say(`${u.name}は金を抱えていて、構えを変えられない`, seg, 'info'); break; } if (u.armed && !canShift(u.stance, a.s)) say(`${u.name}は${u.stance}から${a.s}へは直接構えられない`, seg); else if (u.armed) { u.stance = a.s; say(`${u.name}は${a.s}に構えた`, seg, 'ki'); } break;
      case 'misue': { const t = st.units[a.v]; if (!u.armed || !t || !alive(t) || !near(u, t) || !sees(u, t)) { say(`${u.name}は見据える相手を見失った`, seg); break; }
        if (u.mis !== t.id) u.ki = 0; u.mis = t.id; u.ki = Math.min(kiCap(u), u.ki + 1); say(`${u.name}は${t.name}を見据えた（気${u.ki}）`, seg, 'ki', { type: 'misue', who: u.id, tgt: t.id }); break; }
      case 'block': case 'parry': case 'mikiri': case 'nito': u.guard = a.c; break;
      case 'stepr': case 'stepl': { const j = stepHex(u.fl, u.i, u.dir, a.c === 'stepr' ? 1 : -1); if (j >= 0 && !occupied(st, u.fl, j, u)) { if (openShoji(st, u.fl, u.i, j)) { u.opened = true; u.delay += doorPen(st, u.fl, u.i, j); say(`${u.name}は${toName(u.fl, u.i, j)}を${doorSay(st, u.fl, u.i, j)}`, seg, 'info'); } u.thr = SHO[u.fl][u.i * 6 + dirTo(u.i, j)] ? [u.i, j] : null; u.i = j; } else if (alive(u)) say(`${u.name}は横に動けない`, seg); break; }
      case 'open': { const D = cardDoors(st, u.fl, u.i, u.dir).filter(d => !isOpen(u.fl, u.i, NB[u.i * 6 + d])); if (!D.length) { say(`${u.name}のまわりの戸は、もう開いていた`, seg, 'info'); break; } const j0 = NB[u.i * 6 + D[0]], nm = toName(u.fl, u.i, j0), pen = Math.max(...D.map(d => doorPen(st, u.fl, u.i, NB[u.i * 6 + d]))), sy = doorSay(st, u.fl, u.i, j0); for (const d of D) openShoji(st, u.fl, u.i, NB[u.i * 6 + d], 1); u.opened = true; u.delay += pen - 1; say(`${u.name}は手前から${nm}を${sy}`, seg, 'info'); break; }
      case 'close': { const D = shutDoors(st, u.fl, u.i, thr0).filter(d => isOpen(u.fl, u.i, NB[u.i * 6 + d])); if (!D.length) { say(`${u.name}のまわりに、閉じる戸はなかった`, seg, 'info'); break; } const nm = toName(u.fl, u.i, NB[u.i * 6 + D[0]]); for (const d of D) closeShoji(st, u.fl, u.i, NB[u.i * 6 + d]); say(`${u.name}は${nm}を閉じた`, seg, 'info'); break; }
      case 'koishi': { const j = snStone(st, u, u, a.at); if (j < 0) { say(`${u.name}は小石を投げられなかった`, seg, 'info'); break; } if (!st.sn) { u.stn = j; say(`${u.name}が小石を投げた`, seg); break; } st.sn.nz = { fl: u.fl, i: j, t: st.turn }; say(`${u.name}が小石を投げた`, seg);
        const w = st.units.filter(g => g.side === 'mima' && alive(g) && g.fl === u.fl && dist(g.i, j) <= SN_STONE); if (w.length) { say(`${w[0].name}が物音を聞いた`, seg, 'hear'); if (st.sn.al === 0) st.sn.al = 1; } else st.sn.nz = null; break; }
      case 'hiku': wnMakiFall(st, u, seg, say); break;
      case 'yobu': dcCall(st, u, seg, say); break; // v913
      case 'akari': if (st.dc && st.dc.by === u.id) { st.dc.on = st.dc.on ? 0 : 1; say(`${u.name}は提灯の灯を${st.dc.on ? 'つけた' : '消した'}`, seg, 'info', { type: 'ak', who: u.id }); useOpen(st); } break;
      case 'saga': { if (st.wn) { wnOpen(st, u, seg, say); break; } const b = snBox(st, u, u), S = st.sn; if (b === 2) {  say(`${u.name}は文箱を見つけられなかった`, seg, 'info'); break; } if (!b) { say(`${u.name}は何も見つけられなかった`, seg, 'info'); break; }
        if (b === 1) { S.by = u.id; S.at = null; say(`${u.name}が密書を拾った`, seg, 'info', { type: 'sg' }); break; } b.op = 1; S.bk[S.box.indexOf(b)] = 1;
        if (S.box.indexOf(b) === S.real) { S.by = u.id; S.got = 1; S.lock[S.door] = 0; say(`${u.name}が${b.nm}の文箱から密書を見つけた`, seg, 'info', { type: 'sg' }); } else say(`${u.name}が${b.nm}の文箱を開けた。密書はない`, seg, 'info'); break; } // v817
      case 'kane': { const K = st.kane; if (!K || K.by != null || K.fl !== u.fl || dist(K.i, u.i) > 1) { say(`${u.name}は金包みを取れなかった`, seg, 'info'); break; } K.by = u.id; u.norun = true; if (st.kind === 'serizawa') say(`${u.name}が${K.got ? '落ちていた金箱を拾った' : '蔵の金箱を奪った'}`, seg, 'drop', { type: 'kin', u: u.id, i: u.i }); else say(`${u.name}が${K.got ? '落ちていた' : '金箱の'}金包みを奪った`, seg, 'drop'); K.got = 1; break; } // v777
      case 'nuku': case 'kae': case 'tashi': case 'tsure': case 'kagi': kkAct(st, u, a, seg, say); break; // v870
      case 'ugokuna': arCall(st, u, seg, say); break; // v853
      case 'muke': arTurn(st, u, a, seg, say, R); break; // v869
      case 'take': { if (u.fukuro && !u.armed && u.kyaku) { const nm = u.name, big = arBare(u); say(`${nm}は隠していた刀を抜いた。長州の間者だ！${big}`, seg, 'take', { type: 'rev', u: u.id, spy: 1, nm }); break; }
        if (u.fukuro && !u.armed) { u.armed = true; u.fukuro = false; u.stance = '中段'; say(`${u.name}は柄袋を外して刀を抜いた`, seg, 'take'); break; } const k = st.items.findIndex(it => it.fl === u.fl && dist(it.i, u.i) <= 1); if (k >= 0 && !u.armed) { u.armed = true; u.stance = '中段'; say(`${u.name}は${st.items[k].what}を取った`, seg, 'take'); st.items.splice(k, 1); } break; }
    }
    if (MOVES.includes(a.c) && u.i !== i0 && clutterOf(u.fl) && clutterOf(u.fl).has(u.i)) { u.delay += 1; say(`${u.name}は${clutterOf(u.fl).get(u.i)}に${u.fl === 3 || u.fl === 15 ? 'つまずいた' : '足を取られた'}`, seg); }
    if (up) { u.delay += up; say(`${u.name}は${taruNm(u.fl)}をよじ昇った（${up}手遅れ）`, seg); }
    if (MOVES.includes(a.c) && u.i !== i0 && soft(st, u.fl, u.i)) { u.delay += 1; say(`${u.name}は${isRoof(st, u.fl, u.i) ? '屋根の瓦' : terrAt(st, u.fl, u.i) === 'mud' ? 'ぬかるみ' : '深い雪'}に足を取られた`, seg); }
    if (onS && (a.c === 'about' || a.c === 'back')) { u.delay += 1; say(`${u.name}は階段の上で足をそろえた（1手遅れ）`, seg); }
  }
  const hasTr = (u, t) => !!(u && u.tr && u.tr.includes(t)); // いつも効く性質（槍・初太刀・怪力・人斬り）
  function frontArc(u, v) { return Math.abs(relA(u.i, u.dir, v.i)) <= 60.5; }
  function fromBehind(att, tgt) { return Math.abs(relA(tgt.i, tgt.dir, att.i)) >= 119.5; }
  // v952（ダルマさん 2027-01-01 22:38「120度ギリギリオンラインまで受けられる」・22:48「ア　後ろは逆の120度」→ 22:58「実施」）：正面＝前の120度（線の上も）・背後＝後ろの120度（線の上も）・横＝残りの左右60度ずつ。前は 正面60度・背後180度
  const zoneOf = (v, i) => { const r = Math.abs(relA(v.i, v.dir, i)); return r <= 60.5 ? '正面' : r < 119.5 ? '横' : '背後'; };
  const canShift = (a, b) => { a = a === '八相' ? '上段' : a; b = b === '八相' ? '上段' : b; return !((a === '上段' && b === '下段') || (a === '下段' && b === '上段')); }; // 上段と下段は中段を通る
  const bestTech = u => ({ 上段: '面', 八相: '袈裟', 中段: '小手', 下段: '逆袈裟' })[u.stance] || '面';
  let LAGPEN = -1; // v406：遅れて札のない手に斬られると守り−1（ダルマさん：−1で様子見）
  function attack(st, u, a, seg, say, R, ex = {}) {
    if (a.c === 'tanzutsu') return shoot(st, u, seg, say, R, a.aim);
    if (BARE[a.c]) return bare(st, u, a, seg, say, R);
    if (a.c === 'nagi' && !ex.nagi) return nagi(st, u, a, seg, say, R); if (a.c === 'tobasu') return tobasu(st, u, a, seg, say, R); // v874
    if (a.c === 'metsu') return metsu(st, u, a, seg, say); if (a.c === 'ikkatsu') return ikkatsu(st, u, a, seg, say);
    if (a.c === 'kakushi') { if (u.rev || !u.fukuro) return null; if (!st.units.some(v => alive(v) && v.side !== u.side && v.fl === u.fl && dist(v.i, u.i) === 1 && frontArc(u, v) && reachOK(st, u, v, 'sword'))) { u.kwait = st.turn; u.spUsed = Object.assign({}, u.spUsed, { kakushi: 0 }); /* v860：抜かなければ、次の巡にまた使える */ return null; } /* v858：いなければ、懐で構えて待つ */ const nm = u.name, big = arBare(u); arWake(st); u.delay += 1; /* 抜きざまの一太刀のあとは、体勢を直すのに1手 */ say(`${nm}が、隠していた刀を抜いて斬りかかった。長州の間者だ！${big}`, seg, 'take', { type: 'rev', u: u.id, spy: 1, nm, knife: 1 }); } // v853
    if (st.kk && a.c === 'shikomi' && u.saya) kkDraw(st, u, seg, say);
    if (!u.armed || u.fist) return null;
    if (a.c === 'katate' && !REACH2) { // 正面に相手がいなければ一歩踏み込む（v305 試し：片手打ちは踏み込まずに2マス先の3マスへ届く）
      const adj = st.units.some(v => alive(v) && v.side !== u.side && v.fl === u.fl && dist(u.i, v.i) === 1 && frontArc(u, v));
      a.held = adj ? { fl: u.fl, i: u.i, d: fdir(u.dir, lungeSide(st, u, u.fl, u.i, u.dir)) } : null; // 正面に相手がいて踏み込めなかった。倒せば、そのまま踏み込む
      if (!adj) { const d = fdir(u.dir, lungeSide(st, u, u.fl, u.i, u.dir)), j = NB[u.i * 6 + d]; if (j >= 0 && mvOK(u.fl, u.i, d) && !occupied(st, u.fl, j, u)) { if (openShoji(st, u.fl, u.i, j)) { u.opened = true; u.delay += doorPen(st, u.fl, u.i, j); say(`${u.name}は${toName(u.fl, u.i, j)}を${doorSay(st, u.fl, u.i, j)}`, seg, 'info'); } u.i = j; if (soft(st, u.fl, j) || (u.fl === 1 && CLUTTER.has(j))) u.delay += 1; } } }
    const tech = a.c === 'thrust' || a.c === 'sandan' ? '突き' : a.c === 'kabuto' ? '面' : ['katate', 'kodachi', 'nukiuchi', 'kotengu', 'shodachi'].includes(a.c) ? bestTech(u) : a.c === 'kakushi' || a.c === 'nagi' ? '胴' : a.c === 'shikomi' ? (u.stance === 'なし' ? '胴' : bestTech(u)) : a.c === 'rikioshi' ? '面' : a.t, nth = ex.nth || 1;
    // 槍（いつも効く性質）：突きは2マス先にも届く。まん中のマスが空いていて、襖・壁ごしでないこと
    const yari = hasTr(u, 'yari') && (a.c === 'thrust' || a.c === 'sandan'), rkind = yari ? 'yari' : a.c === 'katate' && REACH2 ? 'katate' : 'sword';
    const cand = st.units.filter(v => alive(v) && v.side !== u.side && !oryoSafe(st, v) && !arFree(v) && !(arNo(v) && a.aim !== v.id) /* v853：まだ改めていない客は、名を選んだときだけ斬れる */ && !v.bound && !v.nt && !v.yt && near(u, v) && (!['shikomi', 'kakushi', 'nagi'].includes(a.c) || dist(u.i, v.i) === 1) /* v834：仕込みは1マス先だけ（説明のとおりに直した） */ && (reachOK(st, u, v, rkind, tech === '突き') || a.mutual === v.id) && frontArc(u, v) && (!ex.only || v === ex.only) && (a.mutual == null || a.mutual === v.id));
    if (!cand.length) { u.swg = 1; /* v878：空振りの音 */ if (nth === 1) { // v769（ダルマさん 2026-12-27「ア」）：前に人がいて届かなかったときは、だれがじゃまをしたかを言う（盤に点線と赤い×）
        const bv = st.units.find(v => alive(v) && !v.yt && v.side !== u.side && v.fl === u.fl && !arFree(v) && !(arNo(v) && a.aim !== v.id) && !oryoSafe(st, v) && near(u, v) && frontArc(u, v) && (!ex.only || v === ex.only) && reachOK(Object.assign({}, st, { units: [u, v] }), u, v, rkind, tech === '突き'));
        const bw = bv && st.units.filter(w => alive(w) && w !== u && w !== bv && w.fl === u.fl && dist(w.i, u.i) < dist(bv.i, u.i) && dist(w.i, bv.i) < dist(u.i, bv.i)).sort((x, y) => dist(x.i, u.i) - dist(y.i, u.i))[0];
        if (bw) say(`${u.name}の${CARDS[a.c].x ? CARDS[a.c].n : tech}は、${bw.name}が前にいて${bv.name}に届かない`, seg, 'miss', { type: 'reachx', att: u.id, tgt: bv.id, by: bw.id, ally: bw.side === u.side });
        else say(`${u.name}の${CARDS[a.c].x ? CARDS[a.c].n : tech}は空を斬った`, seg, 'miss'); }
      if (a.c === 'thrust' || (a.c === 'cut' && LIGHT.includes(tech))) u.delay += 1; return null; }
    cand.sort((x, y) => ((y.id === a.aim) - (x.id === a.aim)) || (x.life - y.life) || (x.id - y.id)); let v = cand[0]; // v667：ねらう相手（a.aim）に届けばその敵、なければ胆の少ない敵（とどめ）を先に
    // 身代わり：井伊を狙った攻めは、となりの護衛（刀を持つ）が受ける
    let sub = false;
    if (v.kago) { const g = st.units.filter(w => w !== v && w.side === v.side && alive(w) && w.armed && w.fl === v.fl && dist(w.i, v.i) === 1).sort((x, y) => y.life - x.life)[0];
      if (g) { say(`${g.name}が${v.name}の身代わりに入る`, seg, 'guard'); v = g; sub = true; } }
    if (snQuiet(st, u, v)) return () => { if (!alive(u) || !alive(v)) return; v.life = 0; v.out = true; u.snQ = seg; say(`${u.name}が${v.name}を、声も立てさせずに倒した`, seg); snDrop(st, seg, say); }; // v817
    if (v.kw === st.turn) { v.kw = null; return () => { if (!alive(u) || !alive(v)) return; const t = kgBack(st, u, v), f0 = HXI[v.fl][v.i].name; if (t >= 0) { v.i = t; v.thr = null; } u.ki = 0; if (a.c === 'thrust' || (a.c === 'cut' && LIGHT.includes(tech))) u.delay += 1; say(`${v.name}が身をかわして、${u.name}の${tech}を外した${t >= 0 ? '（1マス下がる）' : ''}`, seg, 'guard', { type: 'guard', att: u.id, tgt: v.id, tech, guard: '身をかわす', pen: a.c === 'thrust' || (a.c === 'cut' && LIGHT.includes(tech)) ? 1 : 0, tr: [] }); }; } // v921
    const zone = sub ? '正面' : zoneOf(v, u.i);
    // 受けで止まるか
    const pierce = a.c === 'sandan' && v.guard !== 'mikiri'; // v348：小太刀・兜割りも、読みが合えば止まる。v767：三段突きは受けを破る（見切りだけは止まる）
    if (pierce && nth === 1 && v.guard && !u.hidden && zone === '正面' && STOPS[v.guard] && STOPS[v.guard].includes(tech)) say(`${u.name}の三段突きが、${v.name}の${CARDS[v.guard].n}を破る`, seg, 'info');
    if (v.guard && !u.hidden && !pierce && zone === '正面' && STOPS[v.guard].includes(tech)) { // v258：受けが効くのは正面（v952：前の120度・線の上も）から来た斬りだけ
      return () => { if (!alive(u) || !alive(v)) return; if (a.c === 'sandan') { say(`${v.name}が${CARDS[v.guard].n}で${u.name}の${nth}本目の突きを止めた`, seg, 'guard', { type: 'guard', att: u.id, tgt: v.id, tech, guard: CARDS[v.guard].n, pen: 0 }); u.ki = 0; const f = attack(st, u, a, seg, say, R, { only: v, nth: nth + 1 }); if (f) f(); return; }
        const pen = ex.nagi && ex.nagi.pen ? 0 : PENALTY[v.guard]; if (ex.nagi) ex.nagi.pen = 1; /* なぎ払い：2人に受けられても、遅れは1人分 */ u.delay += pen; u.ki = 0;
        const gtr = []; if (a.c === 'shodachi') gtr.push(['a', '初太刀', '止められた 二の太刀がない（守り−1）']); if (a.c === 'rikioshi' && v.guard === 'block') gtr.push(['a', '力押し', '受けた側も遅れ2']);
        if (a.c === 'shodachi') { u.niUntil = st.turn + 1; say(`${u.name}の初太刀は止められた。二の太刀がない（次の巡の終わりまで守り−1）`, seg, 'info'); } u.firstCut = true;
        if (a.c === 'rikioshi' && v.guard === 'block') { v.delay += 2; say(`${u.name}の力押し。鎬で受けた${v.name}も手がしびれた（遅れ2）`, seg, 'info'); } // v514：怪力は面だけ。鎬で受けた側も遅れ2（払う・かわすなら相手だけ遅れ2のまま）
        say(`${v.name}が${CARDS[v.guard].n}で${u.name}の${tech}を止めた`, seg, 'guard', { type: 'guard', att: u.id, tgt: v.id, tech, guard: CARDS[v.guard].n, pen, tr: gtr });
        if (v.guard === 'nito' && !v.nitoDone && alive(u) && alive(v)) { v.nitoDone = true; const f = attack(st, v, { c: 'cut', t: '胴', nitoC: 1 }, seg, say, R, { only: u }); if (f) { say(`${v.name}は二刀で受けて、小刀で${u.name}の胴へ斬り返す`, seg, 'info'); f(); } } // v516：二刀受けの斬り返し（1巡に1回）
        };
    }
    const tu = terrAt(st, u.fl, u.i), tv = terrAt(st, v.fl, v.i);
    const behind = !sub && fromBehind(u, v) && tv !== 'back';
    const aM = [['攻撃力', u.atk]], dM = [['守備力', v.def]], P0 = (L, t, x, c = true) => { if (c && x) L.push([t, x]); };
    P0(aM, '二刀の斬り返し（小刀）', -1, !!a.nitoC); P0(aM, '傷', u.mods.atk); P0(aM, '酒に酔っている', -1, u.drunk > 0); P0(aM, '脇差だけ', -1, !!u.wakiz); P0(aM, '気', u.mis === v.id ? u.ki : 0); P0(aM, '突き', -1, a.c === 'thrust'); P0(aM, 'なぎ払い', -1, a.c === 'nagi'); P0(aM, `${tech}（軽い技）`, -1, a.c === 'cut' && LIGHT.includes(tech)); P0(aM, '相手が構えていない', 2, !v.saya && !v.guard && v.stance === 'なし' && !v.bou); P0(aM, '背後から', 2, behind); P0(aM, '踏み込み', 1, a.c === 'lunge' || !!a.fumiAtk); P0(aM, '片手打ち', -1, a.c === 'katate'); P0(aM, '近すぎ（1マス先）', -1, dist(u.i, v.i) === 1 && u.armed && !u.fist && ['cut', 'kabuto', 'shodachi'].includes(a.c) /* v635：抜き打ち・力押し・小天狗は近くても強い（近すぎなし） */ && !['小手', '胴'].includes(tech) && !u.kodachi && !a.nitoC); P0(aM, '近間の' + tech, 1, dist(u.i, v.i) === 1 && ['小手', '胴'].includes(tech) && a.c === 'cut' && !a.nitoC); /* v524：小手・胴は近間（1マス先）に向く。ふつうの斬るだけ攻め＋1（特別札には乗せない。ダルマさん） */ P0(aM, '小太刀（近間に強い）', 1, dist(u.i, v.i) === 1 && !!u.kodachi && ['cut', 'nukiuchi'].includes(a.c)); /* v464：1マス80cm。2マス（1.6m）が一足一刀の間合い、1マス先は近すぎ */ P0(aM, '抜き打ち', 2, a.c === 'nukiuchi'); P0(aM, '仕込み', 2, a.c === 'shikomi'); P0(aM, '隠し刀', 2, a.c === 'kakushi'); P0(aM, '兜割り', 2, a.c === 'kabuto'); P0(aM, `三段突きの${nth}本目`, 1 - nth, a.c === 'sandan' && nth > 1); P0(aM, '横から', 1, zone === '横'); P0(aM, '物陰から不意打ち', 1, !!u.hidden);
    if (beatsV(u.stance, v.stance)) P0(aM, `構え（${u.stance}は${v.stance}に強い）`, u.stance === '中段' ? 0 : 2) /* v701（ダルマさん 2026-12-25 22:57）：上段→中段・下段→上段（八相）は＋2（v699 では＋3）、中段→下段は0 */; else if (beatsV(v.stance, u.stance)) aM.push([`構え（${u.stance}は${v.stance}に弱い）`, -1]);
    // v215：構えの持ち味。上段は面が重いが胴・小手に隙、中段は踏み込みを剣先で止める、下段は返しが鋭い
    P0(aM, '上段からの面', 1, u.stance === '上段' && tech === '面' && a.c !== 'kabuto'); P0(aM, '八相からの袈裟', 1, u.stance === '八相' && tech === '袈裟'); // v778 /* v699：上段の隙（胴で守り−1）はやめた */
    P0(dM, '中段の剣先（踏み込みを止める）', 1, v.stance === '中段' && !!a.fumiAtk);
    P0(dM, '傷', v.mods.def); P0(dM, '酒に酔っている', -1, v.drunk > 0); P0(dM, '駕籠の中', 4, !!v.kago); P0(dM, '遅れて札なし', LAGPEN, !!LAGPEN && v.lagSeg === seg); P0(dM, '刀を持っていない', -2, !v.armed && !v.bou); P0(dM, '階段を駆けた直後', -2, v.rush > 0); P0(dM, '階段の上', -2, isStairs(v.fl, v.i));
    // いつも効く性質
    if (st.kk && st.kk.fst && !st.kk.fst.used && st.kk.fst.sd === u.side && st.kk.fst.t === st.turn) { P0(aM, '先に抜いた', 2); st.kk.fst.used = 1; } // v870
    P0(aM, '因縁の相手', 1, u.feud != null && u.feud === v.id); // v568：山崎と大高
    P0(aM, '初太刀', 2, a.c === 'shodachi'); P0(aM, '槍が狭い所でつかえる', -1, hasTr(u, 'yari') && !!LOW[u.fl][u.i]);
    P0(dM, '二の太刀がない', -1, v.niUntil != null && st.turn <= v.niUntil);
    P0(aM, '雪の山の上から', 2, tu === 'high'); P0(aM, '凍った足場', -2, tu === 'ice');
    P0(dM, '雪の山', 2, tv === 'high'); P0(dM, 'ぬかるみ', -2, tv === 'mud'); P0(dM, '凍った足場', -2, tv === 'ice');
    // 挟み撃ち（v640・ダルマさん 2026-12-23）：相手から2マス以内に刀を持った味方がもう1人いて、相手から見て自分と反対側（120°以上）。自分も味方も、相手が視界の中
    P0(aM, '挟み撃ち', 1, !sub && sees(u, v) && st.units.some(w => pinchOK(st, v, u, w)));
    const am = aM.reduce((t, x) => t + x[1], 0), dm = dM.reduce((t, x) => t + x[1], 0);
    // v283：効いた「いつも効く性質」を判定の画面に出す [側, 性質, 効き目, 修正の行, 一言]
    const trL = []; if (aM.some(x => x[0] === '初太刀')) trL.push(['a', '初太刀', '最初の一太刀 攻め＋2', '初太刀']);
    if (aM.some(x => x[0] === '因縁の相手')) trL.push(['a', '因縁', `${v.name}だけには負けられない 攻め＋1`, '因縁の相手']);
    if (aM.some(x => x[0] === '槍が狭い所でつかえる')) trL.push(['a', '槍', '狭くてつかえる 攻め−1', '槍が狭い所でつかえる']);
    if (yari && dist(u.i, v.i) >= 2) trL.push(['a', '槍', `${dist(u.i, v.i)}マス先の相手に届いた`, null, `槍：間に${dist(u.i, v.i) - 1}マスあけた所から突いた`]);
    if (dM.some(x => x[0] === '二の太刀がない')) trL.push(['d', '初太刀', '二の太刀がない 守り−1', '二の太刀がない']);
    const rcX = R(); // v612：どの札をめくるか（段が決まってから、その段の山で使う）
    const FD = st.judge === 'fuda' ? fudaPair(st, u, v, { seg, att: u.id, tgt: v.id, tech, am, dm, aM, dM, tr: trL }, ex.nagi) : null, one = FD ? true : st.dice === 1, a1 = FD ? FD[0] : d6(R), a2 = one ? 0 : d6(R), d1 = FD ? FD[1] : d6(R), d2 = one ? 0 : d6(R), /* v266：st.dice=1 ならさいころ1つ */ ar = a1 + a2, dr = d1 + d2, diff0 = ar + am - (dr + dm), crit = st.crit && one && a1 === 6 /* 小さいほど良い目で1＝会心（一段上げる） */, guardC = st.crit && one && d1 === 6 /* 守る側の1＝紙一重（一段下げる） */, t0 = diff0 <= 0 ? -1 : diff0 <= 2 ? 0 : diff0 <= 5 ? 1 : 2, t1 = Math.max(-1, Math.min(2, t0 + (crit ? 1 : 0) - (guardC ? 1 : 0))), diff = t1 === t0 ? diff0 : [0, 1, 3, 6][t1 + 1];
    const kiUsed = u.mis === v.id ? u.ki : 0; u.ki = 0; if (u.mis !== v.id) u.mis = null; // v332：ほかの相手を打つと見据えは消える
    return () => {
      if (!alive(v)) return; const first = a.c === 'shodachi'; u.firstCut = true;
      
      const D = { type: 'atk', att: u.id, tgt: v.id, far: dist(u.i, v.i), tech, card: CARDS[a.c].x ? CARDS[a.c].n : null, ar, am, dr, dm, aM, dM, diff, aD: [a1, a2], dD: [d1, d2], mode: FD ? 'fuda' : 'dice', one, crit: !!crit, guardC: !!guardC, diff0, tr: trL };
      if (diff <= 0 && first) { u.niUntil = st.turn + 1; say(`${u.name}の初太刀はかわされた。二の太刀がない（次の巡の終わりまで守り−1）`, seg, 'info'); }
      if (diff <= 0) { say(`${u.name}の${a.c === 'sandan' ? `${nth}本目の` : ''}${tech}を${v.name}がしのいだ（攻め${one ? am - (7 - a1) : ar + am} 対 守り${one ? dm - (7 - d1) : dr + dm}）`, seg, 'miss', Object.assign(D, { res: 'はずれ' })); if (a.c === 'thrust' || (a.c === 'cut' && LIGHT.includes(tech))) u.delay += 1; if (a.c === 'sandan' && nth < 3) { const f = attack(st, u, a, seg, say, R, { only: v, nth: nth + 1 }); if (f) f(); } return; }
      // 手傷札
      // 手傷札の、その段の欄で当たる所を決める
      const tier = diff <= 2 ? 0 : diff <= 5 ? 1 : 2, rc = D.rc = drawCard(st, rcX, tier), cell = rc.k, aim = TECH_PART[tech] || '胴';
      const part = cell === '狙' ? aim : cell === '腕' ? '利き腕' : cell === '背' ? (behind ? '背' : '胴') : cell === '鴨居' ? (!u.kodachi && u.stance === '上段' && !outdoor(u.fl, u.i) ? '鴨居' : '胴') : cell;
      const card = RESULTS.find(x => x[0] === part) || RESULTS[2]; D.tier = tier; D.cell = cell;
      const row = card[diff <= 2 ? 2 : diff <= 5 ? 3 : 4]; const [res, dl, txt, eff = {}] = row, jk = tier === 0 && (res === 'はずれ' || v.life > DMG[res]) ? jokeOf(st, card[0], seg, u, v, rc.n) : '';
      say(`${u.name}の${tech}が${v.name}に${DOJI.includes(card[0]) ? '当たる前に' : '当たった'}「${card[0]}」${DOJI.includes(card[0]) ? '傷なし' : RNM[res] || res}：${txt}${jk ? '。' + jk : ''}（攻め${one ? am - (7 - a1) : ar + am} 対 守り${one ? dm - (7 - d1) : dr + dm}）`, seg, res === '重傷' ? 'heavy' : res === '軽傷' ? 'wound' : 'graze', Object.assign(D, { part: card[0], res, txt, jk, dl, wnd: res === '重傷' ? 2 : res === '軽傷' ? 1 : 0 }));
      if (eff.self) { u.delay += eff.self; if (eff.both) v.delay += eff.both; return; }
      v.delay += dl; if (res === 'はずれ') return;
      const over = res === '重傷' && crit && !guardC && diff0 > 5 ? 2 : 0; D.over = over; if (over) say(`会心。${v.name}は致命傷（胆−2 増えて −8）`, seg, 'heavy'); // v279：重傷で会心なら致命傷
      v.life = Math.max(0, v.life - DMG[res] - over); D.life = v.life; if (arGuest(v)) arHurt(st, u, v, seg, say); if (res === 'かすり' && v.life > 0) return;
      v.ki = 0; if (res !== 'かすり') v.wounds += res === '重傷' ? 2 : 1;
      if (eff.atk) v.mods.atk += eff.atk; if (eff.def) v.mods.def += eff.def; if (eff.norun) v.norun = true;
      if (eff.drop && v.armed) { v.armed = false; v.stance = 'なし'; st.items.push({ fl: v.fl, i: v.i, what: v.name + 'の刀' }); say(`${v.name}は刀を落とした`, seg, 'drop'); }
      if (v.life <= 0) { v.out = true; say(`${v.name}は倒れた`, seg, 'out');
        leaderDown(st, v, seg, say, R); return; }
      if (terrAt(st, v.fl, v.i) === 'moat') { v.out = true; say(`${v.name}は濠に落ちた`, seg, 'out');
        leaderDown(st, v, seg, say, R); return; }
    };
  }
  // v718（ダルマさん 2026-12-26 09:11）：素手の技（張り手・体当たり）。当たるかどうかだけを勝負札（さいころ）で決め、手傷札はめくらない。stop＝これで止まる受け、hp＝減る胆、dl＝遅れ
  const BARE = { bou: { stop: ['block', 'parry', 'mikiri'], hp: 3, dl: 1 }, harite: { stop: ['mikiri'], hp: 2, dl: 1 }, taiatari: { stop: ['block', 'mikiri'], hp: 1, dl: 2 } };
  function bare(st, u, a, seg, say, R) {
    const B = BARE[a.c], tech = CARDS[a.c].n;
    const cand = st.units.filter(v => alive(v) && v.side !== u.side && !v.kago && dist(u.i, v.i) <= (a.c === 'bou' ? 2 : 1) /* v958：棒は長い＝刀と同じ間合い（2マス先まで） */ && near(u, v) && reachOK(st, u, v, 'sword')).sort((x, y) => ((y.id === a.aim) - (x.id === a.aim)) || (x.life - y.life) || (x.id - y.id)), v = cand[0];
    if (!v) { say(`${u.name}の${tech}は空を切った`, seg, 'miss'); return null; }
    const zone = zoneOf(v, u.i), tu = terrAt(st, u.fl, u.i), tv = terrAt(st, v.fl, v.i), behind = fromBehind(u, v) && tv !== 'back';
    if (v.guard && !u.hidden && zone === '正面' && B.stop.includes(v.guard)) return () => { if (!alive(u) || !alive(v)) return; const pen = PENALTY[v.guard]; u.delay += pen; u.ki = 0; say(`${v.name}が${CARDS[v.guard].n}で${u.name}の${tech}を止めた`, seg, 'guard', { type: 'guard', att: u.id, tgt: v.id, tech, guard: CARDS[v.guard].n, pen, tr: [] }); if (a.c === 'bou' && v.guard !== 'mikiri') { v.delay += 1; say(`${v.name}は手がしびれた（遅れ1）`, seg, 'info'); } };
    const aM = [['攻撃力', u.atk], [tech, 2]], dM = [['守備力', v.def]], P0 = (L, t, x, c = true) => { if (c && x) L.push([t, x]); };
    P0(aM, '傷', u.mods.atk); P0(aM, '酒に酔っている', -1, u.drunk > 0); P0(aM, '脇差だけ', -1, !!u.wakiz); P0(aM, '相手が構えていない', 2, !v.saya && !v.guard && v.stance === 'なし' && !v.bou); P0(aM, '背後から', 2, behind); P0(aM, '横から', 1, zone === '横'); P0(aM, '踏み込み', 1, !!a.fumiAtk); P0(aM, '物陰から不意打ち', 1, !!u.hidden); P0(aM, '雪の山の上から', 2, tu === 'high'); P0(aM, '凍った足場', -2, tu === 'ice');
    P0(aM, '挟み撃ち', 1, sees(u, v) && st.units.some(w => pinchOK(st, v, u, w)));
    P0(dM, '中段の剣先（踏み込みを止める）', 1, v.stance === '中段' && !!a.fumiAtk); P0(dM, '傷', v.mods.def); P0(dM, '酒に酔っている', -1, v.drunk > 0); P0(dM, '遅れて札なし', LAGPEN, !!LAGPEN && v.lagSeg === seg); P0(dM, '刀を持っていない', -2, !v.armed && !v.bou); P0(dM, '階段の上', -2, isStairs(v.fl, v.i)); P0(dM, '二の太刀がない', -1, v.niUntil != null && st.turn <= v.niUntil);
    P0(dM, '雪の山', 2, tv === 'high'); P0(dM, 'ぬかるみ', -2, tv === 'mud'); P0(dM, '凍った足場', -2, tv === 'ice');
    const am = aM.reduce((t, x) => t + x[1], 0), dm = dM.reduce((t, x) => t + x[1], 0);
    const FD = st.judge === 'fuda' ? fudaPair(st, u, v, { seg, att: u.id, tgt: v.id, tech, am, dm, aM, dM, tr: [] }) : null, one = FD ? true : st.dice === 1, a1 = FD ? FD[0] : d6(R), a2 = one ? 0 : d6(R), d1 = FD ? FD[1] : d6(R), d2 = one ? 0 : d6(R);
    const ar = a1 + a2, dr = d1 + d2, diff0 = ar + am - (dr + dm), crit = st.crit && one && a1 === 6, guardC = st.crit && one && d1 === 6, t0 = diff0 <= 0 ? -1 : diff0 <= 2 ? 0 : diff0 <= 5 ? 1 : 2, t1 = Math.max(-1, Math.min(2, t0 + (crit ? 1 : 0) - (guardC ? 1 : 0))), diff = t1 === t0 ? diff0 : [0, 1, 3, 6][t1 + 1];
    return () => {
      if (!alive(v) || !alive(u)) return;
      const D = { type: 'atk', bare: 1, att: u.id, tgt: v.id, tech, ar, am, dr, dm, aM, dM, diff, diff0, crit, guardC, aD: [a1, a2], dD: [d1, d2], mode: FD ? 'fuda' : 'dice', one }, sc = `（攻め${one ? am - (7 - a1) : ar + am} 対 守り${one ? dm - (7 - d1) : dr + dm}）`;
      if (diff <= 0) { say(`${u.name}の${tech}を${v.name}がしのいだ${sc}`, seg, 'miss', Object.assign(D, { res: 'はずれ' })); return; }
      const P = a.c === 'taiatari' ? shove(st, u, v) : null, hp = P && P.hard ? 2 : B.hp, txt = a.c === 'harite' ? '頬を張られて、目がくらむ' : a.c === 'bou' ? '樫の棒で打ちすえられる' : { wall: '押しつけられて、背中を打つ', man: '後ろの人にぶつかる', fall: '階段を転げ落ちる', drop: '窓から中庭へ転げ落ちる', push: 'はじき飛ばされて、1マス下がる', stay: 'よろめく' }[P.k];
      v.life = Math.max(0, v.life - hp); v.delay += B.dl; v.ki = 0; v.mis = null;
      say(`${u.name}の${tech}が${v.name}に当たった：${txt}${sc}`, seg, 'wound', Object.assign(D, { res: 'かすり', hp, dl: B.dl, txt, life: v.life }));
      if (v.life <= 0) { v.out = true; say(`${v.name}は倒れた`, seg, 'out'); leaderDown(st, v, seg, say, R); }
      if (P && P.to) { const old = [v.fl, v.i]; v.fl = P.to[0]; v.i = P.to[1]; v.thr = null; const t = stepTo(u.fl, u.i, dirTo(u.i, old[1])); if (t && t[0] === old[0] && t[1] === old[1] && !occupied(st, old[0], old[1], u) && !(v.out && v.fl === old[0] && v.i === old[1])) { u.fl = old[0]; u.i = old[1]; u.thr = null; }
      }
      if (alive(v) && terrAt(st, v.fl, v.i) === 'moat') { v.out = true; say(`${v.name}は濠に落ちた`, seg, 'out'); leaderDown(st, v, seg, say, R); }
    };
  }
  // v874：なぎ払い（芹沢鴨）。左前と右前の敵を、それぞれ胴で斬る
  function nagi(st, u, a, seg, say, R) { const sh = {}, V = u.armed ? st.units.filter(v => alive(v) && v.side !== u.side && !oryoSafe(st, v) && !arFree(v) && !(arNo(v) && a.aim !== v.id) && !v.bound && !v.nt && !v.yt && near(u, v) && dist(u.i, v.i) === 1 && reachOK(st, u, v, 'sword') && frontArc(u, v)).sort((x, y) => relA(u.i, u.dir, x.i) - relA(u.i, u.dir, y.i) || x.id - y.id) : [];
    if (!V.length) return attack(st, u, a, seg, say, R, { nagi: sh }); if (V.length > 1) say(`${u.name}が、${V.map(v => v.name).join('と')}をまとめてなぎ払う`, seg, 'info'); const F = V.map(v => attack(st, u, a, seg, say, R, { only: v, nagi: sh })).filter(Boolean); return F.length ? () => { for (const f of F) f(); } : null; }
  // v980（ダルマさん 2027-01-03 00:32〜00:54「ok」）：突き飛ばす（戸面雁之助）。1マス先の敵を、その場で後ろ向きにして遅れ1。正面から「鎬で受ける」で受けられると、相手は何も起きず、こちらが遅れ2。前の「2マス飛ばす・ぶつかる・階段から落ちる」はやめた
  const tobasuStop = (u, v) => v.guard === 'block' && !u.hidden && zoneOf(v, u.i) === '正面';
  function turnAway(v, i) { const r = d => Math.abs(relA(v.i, d, i)), b = Math.max(...[0, 1, 2, 3, 4, 5].map(r)); if (r(v.dir) > b - 1) return v.dir; const o = (v.dir + 3) % 6; return r(o) > b - 1 ? o : [1, 5, 2, 4].map(k => (v.dir + k) % 6).find(d => r(d) > b - 1); } // i に背を向ける向き
  function tobasu(st, u, a, seg, say, R) {
    const v = st.units.filter(w => alive(w) && w.side !== u.side && !w.bound && !w.nt && !w.yt && !w.kago && !oryoSafe(st, w) && !arFree(w) && !(arNo(w) && a.aim !== w.id) && w.fl === u.fl && dist(u.i, w.i) === 1 && frontArc(u, w) && reachOK(st, u, w, 'sword')).sort((x, y) => ((y.id === a.aim) - (x.id === a.aim)) || (x.life - y.life) || (x.id - y.id))[0];
    if (!v) { say(`${u.name}の突き飛ばしは、空を切った`, seg, 'miss'); return null; } const stop = tobasuStop(u, v);
    return () => { if (!alive(u) || !alive(v)) return; if (stop) { u.delay += 2; u.ki = 0; say(`${v.name}が鎬で受けて、${u.name}の突き飛ばしをこらえた（${u.short || u.name}が遅れ2）`, seg, 'guard', { type: 'tobasu', att: u.id, tgt: v.id, stop: 1 }); return; }
      v.ki = 0; v.mis = null; v.thr = null; v.gait = false; if (st.kk && st.kk.fol === v.id) st.kk.fol = null; /* 大和屋から手が離れる */ v.dir = turnAway(v, u.i); v.delay += 1; if (st.sn && st.sn.al < 2) v.saw = 0; /* 気づいたことは取り消し。すぐそばは後ろでも分かるので、まだいれば気づき直して、声は次の巡の3手目 */ say(`${u.name}が${v.name}を突き飛ばした。${v.short || v.name}は後ろを向いた（遅れ1）`, seg, 'wound', { type: 'tobasu', att: u.id, tgt: v.id }); }; }
  // v856：鬼の一喝（来島又兵衛）。前方2マス以内の見えている敵1人をひるませる。判定なしで遅れ1。選んでいなければ、いちばん近い敵
  function ikkatsu(st, u, a, seg, say) {
    const v = st.units.filter(w => alive(w) && w.side !== u.side && !w.bound && !w.nt && !w.yt && !w.kago && !arFree(w) && !(arNo(w) && a.aim !== w.id) && w.fl === u.fl && dist(u.i, w.i) <= 2 && frontArc(u, w) && sees(u, w)).sort((x, y) => ((y.id === a.aim) - (x.id === a.aim)) || dist(x.i, u.i) - dist(y.i, u.i) || (x.id - y.id))[0];
    if (!v) { say(`${u.name}の一喝が響いたが、前方2マス以内に敵はいなかった`, seg, 'miss'); return null; }
    return () => { if (!alive(u) || !alive(v)) return; v.delay += 1; v.ki = 0; v.mis = null; say(`${u.name}の一喝！ ${v.name}はひるんだ（遅れ1）`, seg, 'wound', { type: 'metsu', att: u.id, tgt: v.id }); };
  }
  // v777・v833：砂かけ目潰し（母屋木冨三郎）。1マス先の相手に砂を投げる。判定なしで遅れ2（同じ相手に2回目からは1）
  function metsu(st, u, a, seg, say) {
    const v = st.units.filter(w => alive(w) && w.side !== u.side && !w.bound && !w.nt && !w.yt && !(w.kyaku && w.rev && !w.spy) && w.fl === u.fl && dist(u.i, w.i) === 1 && frontArc(u, w) && reachOK(st, u, w, 'sword')).sort((x, y) => ((y.id === a.aim) - (x.id === a.aim)) || (x.id - y.id))[0];
    if (!v) { say(`${u.name}の砂かけ目潰しは、だれにも当たらなかった`, seg, 'miss'); return null; }
    return () => { if (!alive(u) || !alive(v)) return; const k = v.suna && v.suna[u.id] ? 1 : 2; v.suna = Object.assign({}, v.suna, { [u.id]: 1 }); /* v833（ダルマさん 2026-12-29 09:36）：同じ相手に2回目からは遅れ1 */ v.delay += k; v.ki = 0; v.mis = null; if (st.sn) v.snB = 1; say(`${u.name}が砂を投げた。${v.name}は${k === 1 ? '目をかばったが、砂が入った' : '目が見えない'}（遅れ${k}）`, seg, 'wound', { type: 'metsu', att: u.id, tgt: v.id }); };
  }
  // 体当たりで押す先。k＝押した形、to＝行き先 [階, マス]（なければ動かない）、hard＝胆−2
  function shove(st, u, v) { let d = dirTo(u.i, v.i); // 1人幅の階段はマスがジグザグなので、まっすぐ後ろが壁なら、段に沿った斜め後ろへ
    if (d >= 0 && !stepTo(v.fl, v.i, d)) for (const e of [(d + 1) % 6, (d + 5) % 6]) { const q = stepTo(v.fl, v.i, e); if (q && (isStairs(v.fl, v.i) || isStairs(...q))) { d = e; break; } }
    const j = d < 0 ? -1 : NB[v.i * 6 + d], t = d < 0 ? null : stepTo(v.fl, v.i, d), S = pairOf(v.fl), free = (f, i) => !occupied(st, f, i, v);
    if (!t || (t[0] === v.fl && SHO[v.fl][v.i * 6 + d] && !isOpen(v.fl, v.i, j))) return { k: 'wall', hard: 1 };
    if (isDrop(v.fl, v.i, d)) return free(...t) ? { k: 'drop', to: t, hard: 1 } : { k: 'man', hard: 1 };
    const f = S && (flightIn(S, t[1]) || flightIn(S, v.i)), on = isStairs(v.fl, v.i), onT = isStairs(...t);
    if (f && v.fl === S.lo && t[0] === S.hi) return { k: 'wall', hard: 1 }; // 下にいる人を、上り階段へ押しつける
    if (f && v.fl === S.hi && (t[0] === S.lo || onT)) { const low = i => Math.min(...f.bots.map(b => dist(i, b))), down = t[0] === S.lo || !on || low(t[1]) < low(v.i);
      if (down) { const L = f.foot.filter(i => free(S.lo, i)).sort((a, b) => dist(a, t[1]) - dist(b, t[1]) || a - b); if (L.length) return { k: 'fall', to: [S.lo, L[0]], hard: 1 }; return free(...t) ? { k: 'fall', to: t, hard: 1 } : { k: 'man', hard: 1 }; } }
    if (!free(...t)) return { k: 'man', hard: 1 };
    if (isExit(...t)) return { k: 'stay' }; // 逃げ口へは押し出さない
    return { k: 'push', to: t }; }
  // v948：攻め札の届くマス（計画中の画面だけ。対局の判定は attack・bare・nagi・tobasu・metsu・ikkatsu・shoot のまま。届く決まりを変えたら、ここも見る）。s＝その札を出すときの場所（applyPlan の答え）。見えていない敵（hid）は、いないものとして数える。返すのは [階, マス] の並び
  const NEAR1 = ['shikomi', 'kakushi', 'nagi', 'tobasu', 'metsu', 'harite', 'taiatari'];
  function atkCells(st0, u0, a, s, hid) { if (!CARDS[a.c] || CARDS[a.c].k !== 'atk' || !s || s.fl < 0) return []; const u = Object.assign({}, u0, { fl: s.fl, i: s.i, dir: s.dir }), st = Object.assign({}, st0, { units: st0.units.filter(w => w !== u0 && !(hid && hid(w))).concat([u]) }), out = [], gun = a.c === 'tanzutsu', yell = a.c === 'ikkatsu', R0 = gun ? 5 : 3;
    const th = a.c === 'thrust' || a.c === 'sandan' || a.t === '突き', kind = hasTr(u, 'yari') && (a.c === 'thrust' || a.c === 'sandan') ? 'yari' : a.c === 'katate' ? 'katate' : 'sword', S = pairOf(u.fl), fls = S ? [S.lo, S.hi] : [u.fl], add = gun || yell ? [] : (s.op || []).filter(k => !OPEN.has(k));
    for (const k of add) OPEN.add(k); // この並びで、先に自分が開ける戸
    try { for (const f of fls) for (let i = 0; i < N; i++) { const d = dist(u.i, i); if (!d || d > R0 || !HXI[f] || !HXI[f][i] || !HXI[f][i].walk || !inFl(f, i)) continue; const v = { fl: f, i }; if (!near(u, v) || !frontArc(u, v)) continue;
      if (gun || yell ? (yell ? d <= 2 && f === u.fl : true) && canSee(u, f, i) : (!NEAR1.includes(a.c) || d === 1) && reachOK(st, u, v, kind, th)) out.push([f, i]); } } finally { for (const k of add) OPEN.delete(k); }
    return out; }
  // 短筒：見えている正面の相手を撃つ（受け・返しは効かない）
  const SHOT_MV = ['fwd', 'run', 'back', 'stepl', 'stepr', 'fumi'];
  function shoot(st, u, seg, say, R, aim) {
    const cand = st.units.filter(v => alive(v) && v.side !== u.side && !oryoSafe(st, v) && near(u, v) && dist(u.i, v.i) <= 5 && frontArc(u, v) && sees(u, v)).sort((x, y) => ((y.id === aim) - (x.id === aim)) || dist(u.i, x.i) - dist(u.i, y.i) || (x.life - y.life));
    if (!cand.length) { say(`${u.name}の短筒は撃つ相手がいない（弾は残った）`, seg, 'miss'); u.spUsed.tanzutsu--; return null; }
    const v = cand[0], tv = terrAt(st, v.fl, v.i);
    const aM = [['短筒', 5]], dM = [['守備力', v.def]], P0 = (L, t, x, c = true) => { if (c && x) L.push([t, x]); };
    P0(aM, '傷', u.mods.atk); P0(aM, '遠い（4マス以上）', -1, dist(u.i, v.i) >= 4); P0(aM, '動いている相手', -1, SHOT_MV.includes(v.nowC)); /* v656（ダルマさん 2026-12-23） */ P0(dM, '傷', v.mods.def); P0(dM, '階段の上', -2, isStairs(v.fl, v.i));
    const am = aM.reduce((t, x) => t + x[1], 0), dm = dM.reduce((t, x) => t + x[1], 0);
    const rcX = R();
    const FD = st.judge === 'fuda' ? fudaPair(st, u, v, { seg, att: u.id, tgt: v.id, tech: '短筒', am, dm, aM, dM, tr: [] }) : null, one = FD ? true : st.dice === 1, a1 = FD ? FD[0] : d6(R), a2 = one ? 0 : d6(R), d1 = FD ? FD[1] : d6(R), d2 = one ? 0 : d6(R), /* v266：st.dice=1 ならさいころ1つ */ ar = a1 + a2, dr = d1 + d2, diff = ar + am - (dr + dm), tech = '短筒';
    return () => {
      if (!alive(v) || !alive(u)) return; say(`銃声が響いた（${u.name}の短筒、のこり${2 - u.spUsed.tanzutsu}発）`, seg, 'info');
      const D = { type: 'atk', att: u.id, tgt: v.id, tech, card: '短筒', ar, am, dr, dm, aM, dM, diff, aD: [a1, a2], dD: [d1, d2], mode: FD ? 'fuda' : 'dice', one };
      if (diff <= 0) { say(`${u.name}の短筒は${v.name}をそれた（攻め${one ? am - (7 - a1) : ar + am} 対 守り${one ? dm - (7 - d1) : dr + dm}）`, seg, 'miss', Object.assign(D, { res: 'はずれ' })); u.delay += 1; return; }
      const tier = diff <= 2 ? 0 : diff <= 5 ? 1 : 2, rc = D.rc = drawCard(st, rcX, tier), cl = rc.k, pt = cl === '腕' ? '利き腕' : ['狙', '刀', '背', '鴨居', ...DOJI].includes(cl) ? '胴' : cl; // 弾は刀で受けられない
      const card = RESULTS.find(x => x[0] === pt) || RESULTS[2]; D.tier = tier; D.cell = cl;
      const [res, dl, txt0, eff = {}] = card[diff <= 2 ? 2 : diff <= 5 ? 3 : 4], txt = res === 'かすり' ? '弾がかすめる' : txt0, jk = res === 'かすり' && v.life > DMG[res] ? jokeOf(st, '弾', seg, u, v, rc.n) : '';
      say(`${u.name}の短筒が${v.name}に${DOJI.includes(card[0]) ? '当たる前に' : '当たった'}「${card[0]}」${DOJI.includes(card[0]) ? '傷なし' : RNM[res] || res}：${txt}${jk ? '。' + jk : ''}（攻め${one ? am - (7 - a1) : ar + am} 対 守り${one ? dm - (7 - d1) : dr + dm}）`, seg, res === '重傷' ? 'heavy' : res === '軽傷' ? 'wound' : 'graze', Object.assign(D, { part: card[0], res, txt, jk, dl, wnd: res === '重傷' ? 2 : res === '軽傷' ? 1 : 0 }));
      v.delay += dl; v.life = Math.max(0, v.life - DMG[res]); D.life = v.life; if (res === 'かすり' && v.life > 0) return;
      v.ki = 0; if (res !== 'かすり') v.wounds += res === '重傷' ? 2 : 1;
      if (eff.atk) v.mods.atk += eff.atk; if (eff.def) v.mods.def += eff.def; if (eff.norun) v.norun = true;
      if (eff.drop && v.armed) { v.armed = false; v.stance = 'なし'; st.items.push({ fl: v.fl, i: v.i, what: v.name + 'の刀' }); say(`${v.name}は刀を落とした`, seg, 'drop'); }
      if (v.life <= 0) { v.out = true; say(`${v.name}は倒れた`, seg, 'out'); leaderDown(st, v, seg, say, R); return; } };
  }
  // 特別ルール：指揮役が倒れたら、それが見えていた味方は胆−1（1より下にはならない）。st.leaderMorale のシナリオだけ（v167→v223）
  function leaderDown(st, v, seg, say, R) { if (!v.lead || !st.leaderMorale) return; const ws = st.units.filter(w => w !== v && w.side === v.side && alive(w) && canSee(w, v.fl, v.i));
    if (ws.length) say(`指揮役の${v.name}が倒れ、${ws.map(w => w.short || w.name).join('・')}が動揺した（胆−1）`, seg, 'info');
    for (const w of ws) w.life = Math.max(1, w.life - 1); }
  const RNM = { はずれ: 'はずれ', かすり: '皮一枚', 軽傷: '肉まで', 重傷: '骨まで' }; // v618（ダルマさん 2026-12-23）：当たり具合の呼び名。中の名前（かすり・軽傷・重傷）はそのまま
  const DMG = { かすり: 2, 軽傷: 4, 重傷: 6 }; // v223：胆はライフ。かすり−2・軽傷−4・重傷−6、0で倒れる
  const TURN_MAX = 30; /* v881：24→30（ダルマさん 2026-12-30 15:17） */ // v725（ダルマさん 2026-12-26）：1巡4手だけにしたので、どの場面も24巡で引き分け
  const TURN_K = { keigo: 36 }; /* v924（ダルマさん 2027-01-01 11:55「36に変更」）：勝海舟の警護だけ36巡 */ const turnMax = st => st && TURN_K[st.kind] || TURN_MAX; // v725：1巡4手だけ。巡は TURN_MAX
  function checkOver(st) {
    if (st.over) return st.over; const U = st.units, ryoma = U[0];
    if (st.kind === 'duel') { const side = sd => U.filter(u => u.side === sd), down = sd => side(sd).every(u => u.out), nm = sd => side(sd).length === 1 ? side(sd)[0].name : (sd === 'tosa' ? '東' : '西') + 'が全員';
      if (down('tosa') && down('mima')) return st.over = { win: 'draw', why: '相打ち' };
      if (down('tosa')) return st.over = { win: 'mima', why: `${nm('tosa')}倒れた` }; if (down('mima')) return st.over = { win: 'tosa', why: `${nm('mima')}倒れた` };
      if (st.turn > turnMax(st)) return st.over = { win: 'draw', why: `${turnMax(st)}巡で決着つかず` }; return null; }
    if (st.kind === 'sakurada') { const ii = U.find(u => u.kago), ronin = U.filter(u => u.side === 'tosa');
      if (ii.out) return st.over = { win: 'tosa', why: '井伊大老を討ち取った' };
      if (st.goal != null && atGoal(st, ii.i)) return st.over = { win: 'mima', why: '駕籠が桜田門にたどり着いた' };
      if (ronin.every(u => u.out)) return st.over = { win: 'mima', why: '浪士が全員倒れるか逃げ出した' };
      if (st.turn > turnMax(st)) return st.over = { win: 'draw', why: `${turnMax(st)}巡で決着つかず` }; return null; }
    if (st.kind === 'honma') { const h = U[0];
      if (h.out) return st.over = { win: 'mima', why: '本間精一郎を討ち取った' };
      if (honmaExit(h.i)) return st.over = { win: 'tosa', why: Math.floor(h.i / COLS) === 57 ? '本間が木屋町通の南へ逃げ切った' : /橋/.test(HXI[h.fl][h.i].name) ? '本間が橋を渡って逃げ切った' : '本間が四条通へ逃げ切った' };
      if (U.filter(u => u.side === 'mima' && (u.out)).length >= 2) return st.over = { win: 'tosa', why: '刺客が2人倒れて、引き上げた' };
      if (st.maxTurn && st.turn > st.maxTurn) return st.over = { win: 'tosa', why: `${st.maxTurn}巡生き延びた（騒ぎで人が集まった）` }; if (!st.maxTurn && st.turn > turnMax(st)) return st.over = { win: 'draw', why: `${turnMax(st)}巡で決着つかず` }; return null; }
    if (st.kind === 'brawl') { const down = sd => U.filter(u => u.side === sd).every(u => u.out);
      if (down('tosa') && down('mima')) return st.over = { win: 'draw', why: '両方とも倒れた' };
      if (down('tosa')) return st.over = { win: 'mima', why: '浪人が全員倒れるか逃げ出した' };
      if (down('mima')) return st.over = { win: 'tosa', why: '新選組が全員倒れるか逃げ出した' };
      if (st.turn > turnMax(st)) return st.over = { win: 'draw', why: `${turnMax(st)}巡で決着つかず` }; return null; }
    if (st.kind === 'sannin') { const hd = U.find(u => u.short === '黒岩'), c = st.wn.by != null ? U[st.wn.by] : null, down = sd => U.filter(u => u.side === sd && u.out).length; // v790・v835
      if (down('tosa') >= 2) return st.over = { win: 'mima', why: '用心棒を2人討ち取った' };
      if (hd.out) return st.over = { win: 'tosa', why: '浪人の頭の黒岩が倒れて、一味は逃げ散った' };
      if (down('mima') >= 4) return st.over = { win: 'tosa', why: '浪人を4人倒した。残りは逃げ散った' };
      if (c && c.side === 'mima' && alive(c) && c.fl === WC.fl && NG_OUT.includes(HXI[WC.fl][c.i].name)) return st.over = { win: 'mima', why: `${c.short}が金を持って${HXI[WC.fl][c.i].name === '裏の通り' ? '裏木戸' : '木戸'}を出た` };
      if (st.turn > turnMax(st)) return st.over = { win: 'tosa', why: `${turnMax(st)}巡たって夜が明けた。三人は長屋を守りきった` }; return null; }
    if (st.kind === 'shinobi') { const ex = new Set(snExit(st.sn.door)), c = st.sn.by != null ? U[st.sn.by] : null; // v817・v830
      if (c && alive(c) && c.fl === 9 && ex.has(c.i)) return st.over = { win: 'tosa', why: `${c.short}が密書を持って角屋の外へ出た` };
      if (U.filter(u => u.side === 'tosa').every(u => u.out)) return st.over = { win: 'mima', why: '用心棒の側をみな倒した' };
      if (st.turn > turnMax(st)) return st.over = { win: 'mima', why: `${turnMax(st)}巡たって店の者が起き出した。密書は持ち出せなかった` }; return null; }
    if (st.kind === 'kadowakashi') { const o = U[0], ex = new Set(st.exitC || []), sz = U.find(u => u.short === '新蔵'); // v790
      if (alive(o) && !o.bound && ex.has(o.i)) return st.over = { win: 'tosa', why: 'お蝶を屋敷の外へ連れ出した' };
      if (o.out) return st.over = { win: 'mima', why: 'お蝶を討ち取った' };
      if (U.filter(u => u.yojinbo && u !== o).every(u => u.out)) return st.over = { win: 'mima', why: '戸面と母屋木を2人とも倒した' };
      if (sz.out) return st.over = { win: 'tosa', why: '名張屋新蔵が倒れて、一家は逃げ散った' };
      if (st.turn > turnMax(st)) return st.over = { win: 'draw', why: `${turnMax(st)}巡で決着つかず` }; return null; }
    if (st.kk) { const a = U[0], b = U[4], K = st.kk, n = sd => U.filter(u => u.side === sd && u.out && !u.yt).length; // v870
      if (a.out && b.out) return st.over = { win: 'draw', why: '頭が二人とも倒れた' };
      if (b.out) return st.over = { win: 'tosa', why: '頭の黒岩が倒れて、浪士は逃げ散った' }; if (a.out) return st.over = { win: 'mima', why: '戸面が倒れて、用心棒は引き上げた' };
      if (n('mima') >= 3 && n('tosa') >= 3) return st.over = { win: 'draw', why: 'どちらも3人倒れた' };
      if (n('mima') >= 3) return st.over = { win: 'tosa', why: '浪士を3人倒した' }; if (n('tosa') >= 3) return st.over = { win: 'mima', why: '用心棒を3人倒した' };
      const y = U.find(u => u.yt), k = K.key.by != null ? U[K.key.by] : null, h = K.al ? (K.fol != null ? U[K.fol] : null) : K.xch && y && y.id === 8 ? U[K.got] : null;
      if (k && h && k.side === h.side && kkExit(k.side, y.i)) return st.over = { win: k.side, why: `大和屋と本物の鍵を、${k.side === 'tosa' ? '北' : '南'}の端まで運んだ` };
      if (st.turn > turnMax(st)) return st.over = { win: 'draw', why: `${turnMax(st)}巡で決着つかず` }; return null; }
    if (st.kind === 'keigo') { const k = U[0]; // v921
      if (k.out) return st.over = { win: 'mima', why: '勝海舟を討ち取った' };
      if (k.fl === 20 && (st.exitC || []).includes(k.i)) return st.over = { win: 'tosa', why: '勝海舟を、無事に宿へ送り届けた' };
      if (U.every(u => u.side !== 'mima' || u.out)) return st.over = { win: 'tosa', why: '待ち伏せの浪人を、みな倒した' };
      if (st.turn > turnMax(st)) return st.over = { win: 'mima', why: '夜が明けても、勝海舟は宿に着かなかった' }; return null; }
    if (st.kind === 'dochu') { const m = U[0], ex = new Set(st.exitC || []), hd = U.find(u => u.short === '黒岩'); // v788
      if (alive(m) && m.fl === 7 && ex.has(m.i)) return st.over = { win: 'tosa', why: '豪商を伏見街道へ送り届けた' };
      if (m.out) return st.over = { win: 'mima', why: '豪商の大和屋を討ち取った' };
      if (hd.out) return st.over = { win: 'tosa', why: '頭の黒岩が倒れて、浪士は逃げ散った' };
      if (U.filter(u => u.yojinbo).every(u => u.out)) return st.over = { win: 'mima', why: '用心棒を2人とも倒した' };
      if (st.turn > turnMax(st)) return st.over = { win: 'mima', why: '夜が明けても、豪商は伏見に着かなかった' }; return null; }
    if (st.kind === 'futatsu') { const a = U.find(u => u.short === '新蔵'), b = U.find(u => u.short === '小鉄'), C = st.ch || {}; // v825
      if (a.out && b.out) return st.over = { win: 'draw', why: '親分が二人とも倒れた' };
      if (b.out) return st.over = { win: 'tosa', why: '会津小鉄を討ち取った' }; if (a.out) return st.over = { win: 'mima', why: '名張屋新蔵を討ち取った' };
      if (C.tosa >= 2 && C.mima >= 2) return st.over = { win: 'draw', why: '両方の提灯が掛け替えられた' };
      if (C.mima >= 2) return st.over = { win: 'tosa', why: '会津小鉄の提灯を、名張屋の提灯に掛け替えた' }; if (C.tosa >= 2) return st.over = { win: 'mima', why: '名張屋の提灯を、会津小鉄の提灯に掛け替えた' };
      if (st.turn > turnMax(st)) return st.over = { win: 'draw', why: `${turnMax(st)}巡で決着つかず` }; return null; }
    if (st.kind === 'rikishi') { const R0 = U.filter(u => u.side === 'mima'); // v798
      if (U[0].out) return st.over = { win: 'mima', why: '芹沢鴨が倒れた' }; if (U.filter(u => u.side === 'tosa' && u.out).length >= 2) return st.over = { win: 'mima', why: '壬生浪士組が2人倒れた' };
      if (R0.filter(u => u.out).length >= 4) return st.over = { win: 'tosa', why: '力士が4人倒れて、残りは逃げ去った' };
      if (st.turn > turnMax(st)) return st.over = { win: 'draw', why: `${turnMax(st)}巡で決着つかず` }; return null; }
    if (st.kind === 'serizawa') { const K = st.kane, ca = K.by != null ? U[K.by] : null, iz = U.find(u => u.short === '以蔵'), end = iz.wt ? '。以蔵が駆けつけた時には、もう終わっていた' : ''; // v891
      if (ca && !alive(ca)) { K.fl = ca.fl; K.i = ca.i; K.by = null; ca.norun = false; }
      if (ca && alive(ca) && (st.exitC || []).includes(ca.i) && ca.fl === 0) return st.over = { win: 'mima', why: `${ca.short}が金箱をかついで、河原町通へ消えた` };
      if (U.find(u => u.short === '芹沢').out) return st.over = { win: 'tosa', why: `深手を負った芹沢が、仲間にかつがれて引き上げた${end}` };
      if (!iz.wt && U.filter(u => u.side === 'tosa').every(u => u.out)) return st.over = { win: 'mima', why: '止める者がいなくなり、金箱を持ち出された' };
      if (st.turn > turnMax(st)) return st.over = { win: 'tosa', why: `${turnMax(st)}巡たって夜が明けた。金箱を守りきった${end}` }; return null; }
    if (st.kind === 'oshigari') { const K = st.kane, ca = K && K.by != null ? U[K.by] : null, hd = U.find(u => u.short === '黒岩'); // v777
      if (ca && !alive(ca)) { K.fl = ca.fl; K.i = ca.i; K.by = null; ca.norun = false; }
      if (ca && alive(ca) && ca.fl === 0 && isExit(0, ca.i) && Math.floor(ca.i / COLS) <= 10) return st.over = { win: 'tosa', why: `${ca.name}が金包みを持って誓願寺へ逃げた` };
      if (hd.out) return st.over = { win: 'mima', why: '浪士の頭の黒岩を討ち取った' };
      if (U.filter(u => u.side === 'tosa').every(u => u.out)) return st.over = { win: 'mima', why: '浪士をみな討ち取った' };
      if (U.filter(u => u.side === 'mima' && !u.stay).every(u => u.out) && U.filter(u => u.side === 'mima').filter(u => u.out).length >= 3) return st.over = { win: 'tosa', why: '用心棒と新選組を3人倒した' };
      if (st.turn > turnMax(st)) return st.over = { win: 'mima', why: `${turnMax(st)}巡たって夜が明けた。浪士は金を持ち出せなかった` }; return null; }
    if (st.kind === 'aratame') { const D = U.filter(u => u.koe && u.out), hm = new Set(st.homeC || []); // v861：座敷の中だけの勝負
      for (const u of U) if (u.npc && alive(u) && u.fl === 4 && hm.has(u.i)) { u.out = true; u.esc = true; }
      if (st.ar.bad) return st.over = { win: 'tosa', why: `新選組が罪のない客（${st.ar.bad}）を斬り倒した` };
      if (D.length === 2) return st.over = { win: 'tosa', why: `${D.map(u => u.name).join('と')}が倒れた` };
      { const S = U.filter(u => u.spy); if (S.every(u => u.out)) return st.over = { win: 'mima', why: `長州の間者${S.length > 1 ? S.length + '人' : ''}をみな討ち取った（${S.map(u => u.name).join('・')}）` }; }
      if (st.turn > turnMax(st)) return st.over = { win: 'draw', why: `${turnMax(st)}巡で決着つかず` }; return null; }
    if (st.kind === 'hikeshi') { const ex = new Set(st.exitC || []), sk = U.find(u => u.short === '新吉'), ta = U.find(u => u.short === '辰五郎'), sz = U.find(u => u.short === '新蔵');
      if (alive(sk) && ex.has(sk.i)) return st.over = { win: 'tosa', why: '新吉を桟橋の舟まで連れ戻した' };
      if (sk.out) return st.over = { win: 'mima', why: '新吉を討ち取った' }; if (ta.out) return st.over = { win: 'mima', why: '新門辰五郎を討ち取った' };
      if (sz.out) return st.over = { win: 'tosa', why: '名張屋新蔵が倒れて、一家が引き上げた' };
      if (st.turn > turnMax(st)) return st.over = { win: 'draw', why: `${turnMax(st)}巡で決着つかず` }; return null; }
    if (st.kind === 'sumiya') { const m = U[0];
      if (m.out) return st.over = { win: 'mima', why: '豪商の丹波屋を討ち取った' };
      if (isExit(m.fl, m.i)) return st.over = { win: 'tosa', why: '豪商を裏木戸から逃がした' };
      if (U.filter(u => u.side === 'tosa' && !u.merchant && u.out).length >= 3) return st.over = { win: 'mima', why: '志士を3人倒した' };
      if (U.filter(u => u.side === 'mima' && u.out).length >= 2) return st.over = { win: 'tosa', why: '新選組が2人倒れて、引き上げた' };
      if (st.maxTurn && st.turn > st.maxTurn) return st.over = { win: 'mima', why: `${st.maxTurn}巡、豪商を逃がさなかった（屯所から加勢が来た）` }; if (!st.maxTurn && st.turn > turnMax(st)) return st.over = { win: 'draw', why: `${turnMax(st)}巡で決着つかず` }; return null; }
    if (st.kind === 'sanjo') { const dn = sd => U.filter(u => u.side === sd && u.out).length, su = U[0], iu = U.find(u => u.short === '井上');
      if (su.out && iu.out) return st.over = { win: 'draw', why: '菅野と井上が相打ち' };
      if (su.out) return st.over = { win: 'mima', why: '菅野平兵衛を討ち取った' }; if (iu.out) return st.over = { win: 'tosa', why: '井上源三郎を討ち取った' };
      if (dn('tosa') >= 3) return st.over = { win: 'mima', why: '肥後の浪士を3人倒した' }; if (dn('mima') >= 3) return st.over = { win: 'tosa', why: '新選組を3人倒した' };
      if (st.turn > turnMax(st)) return st.over = { win: 'draw', why: `${turnMax(st)}巡で決着つかず` }; return null; }
    if (st.kind === 'teradaya') { const m = U[0], d = U.filter(u => u.side === 'mima' && u.out).length;
      if (m.out) return st.over = { win: 'mima', why: '坂本龍馬を捕らえた' };
      if (isExit(m.fl, m.i)) return st.over = { win: 'tosa', why: '龍馬が夜の伏見へ逃げ切った' };
      if (d >= TD_L) return st.over = { win: 'tosa', why: `捕り方が${d}人倒れて、引き下がった` };
      if (st.turn > turnMax(st)) return st.over = { win: 'draw', why: `${turnMax(st)}巡で決着つかず` }; return null; }
    if (st.kind === 'hanaya') { const m = U[0], d = U.filter(u => u.side === 'mima' && u.out).length;
      if (m.out) return st.over = { win: 'mima', why: '三浦休太郎を討ち取った' };
      if (isExit(m.fl, m.i)) return st.over = { win: 'tosa', why: '三浦が夜の町へ逃げ切った' };
      if (d >= HAN_L) return st.over = { win: 'tosa', why: `海援隊が${d}人倒れて、引き上げた` };
      if (st.turn > turnMax(st)) return st.over = { win: 'draw', why: `${turnMax(st)}巡で決着つかず` }; return null; }
    if (st.kind === 'abura') { const T = U.filter(u => u.side === 'tosa'), e = T.filter(u => u.esc).length, d = T.filter(u => u.out && !u.esc).length;
      if (e >= st.need) return st.over = { win: 'tosa', why: `御陵衛士が${e}人逃げ切った` };
      if (T.length - d < st.need) return st.over = { win: 'mima', why: `御陵衛士を${d}人討ち取った` };
      if (U.filter(u => u.side === 'mima' && u.out).length >= AB_L) return st.over = { win: 'tosa', why: `新選組が${AB_L}人倒れて、囲みがくずれた` };
      if (st.turn > turnMax(st)) return st.over = { win: 'draw', why: `${turnMax(st)}巡で決着つかず` }; return null; }
    if (st.kind === 'ikedaya') { const T = U.filter(u => u.side === 'tosa'), e = T.filter(u => u.esc).length, d = T.filter(u => u.out && !u.esc).length;
      if (e >= st.need) return st.over = { win: 'tosa', why: `志士が${e}人逃げ切った` };
      if (T.length - d < st.need) return st.over = { win: 'mima', why: `志士を${d}人討ち取った` };
      if (U.filter(u => u.side === 'mima' && u.out).length >= 3) return st.over = { win: 'tosa', why: '新選組が3人倒れて、囲みがくずれた' };
      if (st.turn > turnMax(st)) return st.over = { win: 'draw', why: `${turnMax(st)}巡で決着つかず` }; return null; }
    if (isYg(st.kind)) { const se = U[0];
      if (se.out) return st.over = { win: 'mima', why: '芹沢鴨を討ち取った' };
      if (EXITS[se.fl].size ? EXITS[se.fl].has(se.i) : HXI[se.fl][se.i].area === 'street') return st.over = { win: 'tosa', why: '芹沢が門から逃げ切った' };
      if (U.filter(u => u.side === 'mima' && u.out).length >= 2) return st.over = { win: 'tosa', why: '刺客が2人倒れて、引き上げた' };
      if (st.maxTurn && st.turn > st.maxTurn) return st.over = { win: 'tosa', why: `${st.maxTurn}巡生き延びた（騒ぎで人が集まった）` }; if (!st.maxTurn && st.turn > turnMax(st)) return st.over = { win: 'draw', why: `${turnMax(st)}巡で決着つかず` }; return null; }
    if (ryoma.out) return st.over = { win: 'mima', why: '龍馬が倒れた' };
    const onEx = isExit(ryoma.fl, ryoma.i); if (!onEx) ryoma.exitT = null; else if (ryoma.exitT == null) ryoma.exitT = st.tick || 0;
    const esc = onEx && (st.tick || 0) > ryoma.exitT; /* v436：脱出マスに着いて、次の1手で盤の外へ出たら逃げ切り（その1手の間に斬られたら逃げられない） */
    if (esc) return st.over = { win: 'tosa', why: '龍馬が逃げ切った' };
    if (U.filter(u => u.side === 'mima').every(u => u.out)) return st.over = { win: 'tosa', why: '見廻組が全員倒れた' };
    if (st.maxTurn && st.turn > st.maxTurn) return st.over = { win: 'tosa', why: `${st.maxTurn}巡守り切った` };
    if (!st.maxTurn && st.turn > turnMax(st)) return st.over = { win: 'draw', why: `${turnMax(st)}巡で決着つかず` }; /* v489：制限なしでも、終わらない対局の止め */
    return null;
  }

  // v262：手数（時間＋遅れ）のいちばん少ない札の並びを探して、最初の1枚を返す（前へ・後ろへ・横に移動・向き・走る。襖や足場の遅れも数える）
  function fastFirst(st, u, s0, fl, goal, noRun) {
    const H = [], push = x => { H.push(x); let k = H.length - 1; while (k) { const p = (k - 1) >> 1; if (H[p][0] <= H[k][0]) break; [H[p], H[k]] = [H[k], H[p]]; k = p; } },
      pop = () => { const top = H[0], last = H.pop(); if (H.length) { H[0] = last; let k = 0; for (;;) { const l = 2 * k + 1, r = l + 1; let m = k; if (l < H.length && H[l][0] < H[m][0]) m = l; if (r < H.length && H[r][0] < H[m][0]) m = r; if (m === k) break; [H[m], H[k]] = [H[k], H[m]]; k = m; } } return top; };
    const key = s => ((s.fl * N + s.i) * 6 + s.dir) * 4 + (s.slw ? 1 : 0) + (s.go ? 2 : 0), best = new Map(), A = [{ c: 'fwd', s: 'l' }, { c: 'fwd', s: 'r' }, { c: 'run' }, { c: 'stepr' }, { c: 'stepl' }, { c: 'back', s: 'l' }, { c: 'back', s: 'r' }, { c: 'tr' }, { c: 'tl' }];
    const base = Object.assign({}, s0, { lag: 0 }); best.set(key(base), 0); push([0, base, null]); let n = 0;
    while (H.length && n++ < 4000) { const [c, s, first] = pop(); if (c > best.get(key(s))) continue; if (s.fl === fl && s.i === goal) return first; if (c >= 700) continue;
      for (const a of A) { if (noRun && a.c === 'run') continue; const r = stepSim(st, u, s, a); if (!r || (r.fl === s.fl && r.i === s.i && r.dir === s.dir)) continue;
        r.slw = SLOWM(a.c); const nc = c + (r.slw && s.slw ? 2 : CARDS[a.c].t) * 100 + ((r.lag || 0) - (s.lag || 0)) * 100 + (['run', 'back', 'stepr', 'stepl'].includes(a.c) ? 1 : 0), k = key(r);
        if (!best.has(k) || nc < best.get(k)) { best.set(k, nc); push([nc, r, first || a]); } } }
    return null; }
  // v264：屋根は物干しから4マスまで（隣の家の屋根だけ）。その先へは行けない＝追いつめられる
  const ROOF_MAX = -1; /* v265：屋根には出られない（-1）。前は4マスまで */ let roofCut = false; function cutRoof() { if (roofCut) return; roofCut = true; const G = roofGate(); for (let i = 0; i < N; i++) if (HXI[1][i] && HXI[1][i].name === '飯塚家の屋根' && G.every(g => dist(g, i) > ROOF_MAX)) { HXI[1][i].walk = false; for (let d = 0; d < 6; d++) { const k = NB[i * 6 + d]; if (k >= 0) MOVE[1][k * 6 + (d + 3) % 6] = 0; } } }
  let ROOFG = null; function roofGate() { if (ROOFG) return ROOFG; const s = new Set(); for (let r = 0; r < N; r++) { if (!HXI[1][r] || HXI[1][r].name !== '飯塚家の屋根') continue; for (let d = 0; d < 6; d++) { const j = NB[r * 6 + d]; if (j >= 0 && HXI[1][j].walk && HXI[1][j].name !== '飯塚家の屋根' && mvOK(1, j, (d + 3) % 6)) s.add(j); } } return ROOFG = [...s]; }
  // ---- AI（ルールで動く簡単なもの） ----
  function bfs(st, u, goalFn) { // 階段もたどる。戻り値：次の一歩の情報
    const key = (fl, i) => fl * N + i; const prev = new Map(); const q = [[u.fl, u.i]]; prev.set(key(u.fl, u.i), null);
    while (q.length) { const [fl, i] = q.shift(); if (goalFn(fl, i) && !(fl === u.fl && i === u.i)) { let k = key(fl, i), path = [];
        while (k !== null) { path.push(k); k = prev.get(k); } path.reverse(); return path.map(k => [Math.floor(k / N), k % N]); }
      for (let d = 0; d < 6; d++) { const t = stepTo(fl, i, d); if (!t) continue; const k = key(t[0], t[1]); if (!prev.has(k)) { prev.set(k, key(fl, i)); q.push(t); } } }
    return null;
  }
  let REACH2 = !(typeof process !== 'undefined' && process.env && process.env.REACH2 === '0'); // v306：刀は真正面の2マス先まで、片手打ちは2マス先の3マス、槍は2マス先の3マスと3マス先の2マス（REACH2=0 で前の決まり）
  function setReach2(on) { REACH2 = !!on; }
  // 届くか：間のマスに人がいない・襖や壁ごしでない道すじが、前の範囲の中にあること
  function reachPath(st, u, fl, i, j, n, th) { if (n === 1) return cutOK(fl, i, j);
    for (let d = 0; d < 6; d++) { const m = NB[i * 6 + d]; if (m < 0 || dist(m, j) !== n - 1 || !frontArc(u, { i: m }) || st.units.some(w => alive(w) && w.fl === fl && w.i === m) || !cutOK(fl, i, m) || !overOK(fl, m, th)) continue; if (reachPath(st, u, fl, m, j, n - 1, th)) return true; } return false; }
  function reachOK(st, u, v, kind, th = kind === 'yari') { // th＝突き（机ごしに届く）。 kind：'sword'・'katate'・'yari'。u は向きと位置を持つもの
    const dd = dist(u.i, v.i), ra = Math.abs(relA(u.i, u.dir, v.i));
    if (v.fl != null && u.fl !== v.fl) { const x = crossD(u, v); if (!x) return false; if (x === 1) return ra <= 30.5; const m = crossMid(u.fl, u.i, v.fl, v.i); return REACH2 && ra <= (kind === 'sword' ? 1 : 30.5) && !st.units.some(w => alive(w) && w.i === m && (w.fl === u.fl || w.fl === v.fl)); }
    if (dd === 1) return cutOK(u.fl, u.i, v.i) && ra <= 30.5;
    if (!REACH2) return kind === 'yari' && dd === 2 && ra <= 31 && reachPath(st, u, u.fl, u.i, v.i, 2, th);
    const ok = kind === 'yari' ? (dd === 2 && ra <= 30.5) || (dd === 3 && ra <= 11.5) : kind === 'katate' ? dd === 2 && ra <= 30.5 : dd === 2 && ra <= 1;
    return ok && reachPath(st, u, u.fl, u.i, v.i, dd, th); }
  // v711（ダルマさん 2026-12-26 01:13）：階段・樽のいちばん下の段の人と、その下の人は、おたがいに見えて刀も届く。1＝すぐ下のマスと段、2＝まっすぐ2マス先（樽は段ちがいなので2はなし）、0＝つながっていない
  function crossMid(fl, i, g, j) { for (let d = 0; d < 6; d++) { const m = NB[i * 6 + d]; if (m < 0 || dist(m, j) !== 1) continue; if ((stepTo(fl, i, d) || [])[0] === fl && portal(fl, m, j) === g || portal(fl, i, m) === g && (stepTo(g, m, dirTo(m, j)) || [])[0] === g) { const S = pairOf(fl), f = flightIn(S, i) || flightIn(S, m) || flightIn(S, j); if (!f || f.chain || taruAt(g > fl ? g : fl, f.cells[0])) continue; return m; } } return -1; }
  function crossD(u, v) { if (u.fl === v.fl || u.fl < 0 || v.fl < 0 || u.i < 0 || v.i < 0) return 0; const S = pairOf(u.fl); if (!S || S !== pairOf(v.fl)) return 0; const d = dist(u.i, v.i); return d === 1 ? (portal(u.fl, u.i, v.i) === v.fl ? 1 : 0) : d === 2 ? (crossMid(u.fl, u.i, v.fl, v.i) >= 0 ? 2 : 0) : 0; }
  const near = (u, v) => u.fl === v.fl || crossD(u, v) > 0; // 同じ階か、段でつながって刀の届く所
  // v434：裏木戸（裏庭から誓願寺の境内へ抜けられる所）のまん中の、裏庭側のマス
  const omiyaGate = () => { const gs = []; for (let i = 0; i < N; i++) { if (HXI[0][i].name !== '裏庭' || !HXI[0][i].walk) continue; let n = 0; for (let d = 0; d < 6; d++) { const j = NB[i * 6 + d]; if (j >= 0 && /^誓願寺/.test(HXI[0][j].name) && mvOK(0, i, d)) n++; } if (n) gs.push([i, n]); }
    if (!gs.length) return null; gs.sort((a, b) => cy(a[0]) - cy(b[0]) || cx(a[0]) - cx(b[0])); const top = gs.filter(g => cy(g[0]) === cy(gs[0][0])); return top[Math.floor(top.length / 2)][0]; };
  // v435：番外への脱出マス（盤の編集で「脱出」に塗ったマス）。近江屋は、塗ってなければ盤の端の歩けるマス（表の通り・誓願寺の境内の端）
  const EXITS = F.map((f, fl) => { const s = new Set(); for (let i = 0; i < N; i++) if (HXI[fl][i].walk && HXI[fl][i].area === 'exit' && inFl(fl, i)) s.add(i); return s; });
  const EDGE0 = (() => { const s = new Set(), h = F[0].hex; for (let i = 0; i < N; i++) { if (!inFl(0, i) || !HXI[0][i].walk) continue; const r = Math.floor(i / COLS), c = i % COLS; if (r === 0 || c === 0 || r === h.rows - 1 || c === h.cols - 1) s.add(i); } return s; })();
  if (EXITS[13] && !EXITS[13].size) for (let i = 0; i < N; i++) { const h = HXI[13][i], q = i % COLS; if (h.walk && inFl(13, i) && ((h.name === '裏の通り' && (q <= 0 || q >= 20)) || (h.name === '三条通' && Math.floor(i / COLS) <= 41 && (q <= 0 || q >= 20)))) EXITS[13].add(i); } // v568：池田屋の逃げ口＝裏の通りと三条通の、東西の端
  if (EXITS[10] && !EXITS[10].size) for (let i = 0; i < N; i++) { const h = HXI[10][i], q = i % COLS; if (h.walk && inFl(10, i) && (h.name === '浜通り' || h.name === '車町通') && (q <= 0 || q >= 22)) EXITS[10].add(i); } // v573：花屋町の逃げ口＝表の通りの東西の端。v671：裏の家を抜けた裏の通りの端も
  if (EXITS[17] && !EXITS[17].size) for (let i = 0; i < N; i++) { const h = HXI[17][i], q = i % COLS; if (h.walk && inFl(17, i) && h.area === 'street' && (q <= 0 || q >= 20)) EXITS[17].add(i); } // v717：花屋町の逃げ口＝油小路通と裏の路地の端
  if (EXITS[11] && !EXITS[11].size) for (let i = 0; i < N; i++) { const h = HXI[11][i], r = Math.floor(i / COLS), q = i % COLS; if (h.walk && inFl(11, i) && h.area === 'street' && (r <= 0 || r >= F[11].hex.rows - 1 || q <= 0 || q >= F[11].hex.cols - 1)) EXITS[11].add(i); } // v749：油小路の逃げ口＝通りと路地の、盤の端
  const mkD = (f1, fs, ok = () => true) => { let _ikD = null; return (fl, i) => { if (!_ikD) { const V = [], rev = new Map(), D = new Map(), q = []; for (const f of fs) for (let j = 0; j < N; j++) if (HXI[f][j] && HXI[f][j].walk) V.push([f, j]);
      for (const [f, j] of V) for (let d = 0; d < 6; d++) { const t = stepTo(f, j, d); if (!t) continue; const k = t[0] * N + t[1]; if (!rev.has(k)) rev.set(k, []); rev.get(k).push(f * N + j); }
      for (const j of EXITS[f1]) if (ok(j)) { D.set(f1 * N + j, 0); q.push(f1 * N + j); } for (let h = 0; h < q.length; h++) for (const p of rev.get(q[h]) || []) if (!D.has(p)) { D.set(p, D.get(q[h]) + 1); q.push(p); } _ikD = D; }
    const v = _ikD.get(fl * N + i); return v == null ? 60 : v; }; };
  // v671：花屋町の AI の歩数は、壁と階段をたどった本当の道のり（前は直線の近さで、戸や壁の前で止まっていた）
  const mkW = fs => { let rev = null; const C = new Map(); return (f1, a, f2, b) => { const K = f2 * N + b; let D = C.get(K); if (!D) {
      if (!rev) { rev = new Map(); for (const f of fs) for (let j = 0; j < N; j++) if (HXI[f][j] && HXI[f][j].walk) for (let d = 0; d < 6; d++) { const t = stepTo(f, j, d); if (!t) continue; const k = t[0] * N + t[1]; if (!rev.has(k)) rev.set(k, []); rev.get(k).push(f * N + j); } }
      D = new Map([[K, 0]]); const q = [K]; for (let h = 0; h < q.length; h++) for (const p of rev.get(q[h]) || []) if (!D.has(p)) { D.set(p, D.get(q[h]) + 1); q.push(p); } C.set(K, D); }
    const v = D.get(f1 * N + a); return v == null ? 60 : v; }; };
  const TD_C = ENVN('TD_C', 1), tdLost = (st, known, s) => { const k = known.find(q => q.v.id === 0); return !!(k && k.fl === 10 && cy(k.i) < cy(13 * COLS) && !visibleTo(st, 'mima').has(0) && (k.gone || dist(k.i, s.i) > 3)); };
  const tdG = mkW([10, 12]), hyG = mkW([17, 18]) /* v717：花屋町は天満屋の盤 */, TD_X = ENVN('TD_X', 2.2), TDB = ['木田', '庄助', '留吉'] /* v674：寺田屋で、通り庭から裏庭へ回る組 */, TD_R = ENVN('TD_R', 8), HAN_W = ENVN('HAN_W', 1), HAN_C = ENVN('HAN_C', 1), HAN_M = ENVN('HAN_M', 1), HAN_P = ENVN('HAN_P', 2.5), HAN_A = ENVN('HAN_A', 1.6);
  const smW = mkW([9, 16]), SM_GATE = [L2I('D14'), L2I('J14')], SM_CHO = [L2I('AN10'), L2I('AH14')], SM_LOOK = [[16, L2I('AB14')], [16, L2I('AC19')], [9, L2I('AI13')], [9, L2I('N18')], [9, L2I('J14')], [16, L2I('AU12')]]; // v689：角屋。本当の道のり・裏木戸の内・帳場・探す所
  const ikD = mkD(13, [13, 14]), haD = mkD(17, [17, 18]), tdD = mkD(10, [10, 12], j => HXI[10][j].name === '車町通'), abD = mkD(11, [11]), abG = mkW([11]); // 池田屋・花屋町：逃げ口までの歩数
  const isExit = (fl, i) => !(EXK === 'teradaya' && fl === 10 && HXI[10][i].name !== '車町通') && (EXITS[fl].size ? EXITS[fl].has(i) : fl === 0 && EDGE0.has(i));
  const OMIYA_LOOK = (typeof process !== 'undefined' && process.env && process.env.OMIYA_LOOK) || 'auto'; // v490：auto＝はじめは裏口、見廻組が二階へ上がったら奥の階段の下 // v303：見廻組の見張りの場所（gate＝裏口・foot＝奥の階段の上り口・bot＝奥の階段のいちばん下の段）
  function bfsAv(st, u, goalFn, avoid) { // v303：bfs と同じ。ただし avoid（fl*N+i の集まり）のマスは通らない
    const key = (fl, i) => fl * N + i; const prev = new Map(); const q = [[u.fl, u.i]]; prev.set(key(u.fl, u.i), null);
    while (q.length) { const [fl, i] = q.shift(); if (goalFn(fl, i) && !(fl === u.fl && i === u.i)) { let k = key(fl, i), path = [];
        while (k !== null) { path.push(k); k = prev.get(k); } path.reverse(); return path.map(k => [Math.floor(k / N), k % N]); }
      for (let d = 0; d < 6; d++) { const t = stepTo(fl, i, d); if (!t) continue; const k = key(t[0], t[1]); if (avoid.has(k) || prev.has(k)) continue; prev.set(k, key(fl, i)); q.push(t); } }
    return null;
  }
  const foeNear = (st, u, i) => st.units.some(w => w.side !== u.side && alive(w) && w.fl === u.fl && dist(i, w.i) <= 2);
  // 決闘の AI：間合いで手を選ぶ（相手の構え・気を見て、踏み込む／返す／気攻めを散らす）
  const SPSUB = { cut: ['nagi', 'shikomi', 'shodachi', 'rikioshi', 'tobasu', 'kabuto', 'kodachi', 'nukiuchi', 'kotengu', 'metsu', 'ikkatsu'], thrust: ['sandan', 'ikkatsu'], lunge: ['katate'], block: ['nito', 'mikiri'], parry: ['mikiri'] };
  // v980：突き飛ばすは受けられると遅れ2。正面から見られている相手には、10回に4回ほど。遅れている・横を向いている相手には使い、もう背中を取っていれば斬る
  const tobasuAI = (st, u, s, R) => { const v = st.units.filter(w => w.side !== u.side && alive(w) && !w.yt && !w.bound && w.fl === s.fl && dist(s.i, w.i) === 1 && frontArc(s, w)).sort((x, y) => x.life - y.life || x.id - y.id)[0]; if (!v) return false; const z = zoneOf(v, s.i); return z === '背後' ? false : z === '横' || lagOf(v) > 0 || !v.armed ? true : R() < .4; };
  function spSub(st, u, plan, a, R) { if (!u.sp || !SPSUB[a.c] || (R() > .6 && canAdd(st, u, plan, a))) return null; const s = applyPlan(st, u, plan), by = () => st.units.some(v => v.side !== u.side && alive(v) && v.fl === s.fl && dist(s.i, v.i) === 1); for (const x of SPSUB[a.c]) if (u.sp.includes(x) && (x !== 'ikkatsu' || st.units.some(v => v.side !== u.side && alive(v) && v.fl === s.fl && dist(s.i, v.i) <= 2 && frontArc(s, v) && !arGuest(v) && !arFree(v))) && (!['shikomi', 'metsu'].includes(x) || by()) && (!['nagi', 'tobasu'].includes(x) || st.units.filter(v => v.side !== u.side && alive(v) && !v.yt && !v.bound && v.fl === s.fl && dist(s.i, v.i) === 1 && frontArc(s, v)).length >= (x === 'nagi' ? 2 : 1)) /* v874 */ && (x !== 'tobasu' || tobasuAI(st, u, s, R)) /* 1マス先だけに届く札は、そこに敵がいるときだけ */ && canAdd(st, u, plan, { c: x })) return { c: x }; return null; }
  // v718：素手の技の AI。1マス先の見えている敵に向き直り、体当たり（押せる・階段から落とせる）→ 張り手
  function fistAct(st, u, s, foes, add) { if (!u.fist || !['harite', 'bou'].some(k => (u.sp || []).includes(k))) return false; const me = Object.assign({}, u, { fl: s.fl, i: s.i, dir: s.dir });
    if (u.bou && foes.some(k => !k.gone && dist(k.i, s.i) === 2 && k.fl === s.fl && k.fl != null && alive(k) && reachOK(st, me, k, 'sword')) && !foes.some(k => !k.gone && k.fl === s.fl && dist(k.i, s.i) === 1)) return add({ c: 'bou' });
    const A = foes.filter(k => !k.gone && dist(k.i, s.i) === 1 && near(me, k) && (k.fl !== s.fl || cutOK(s.fl, s.i, k.i))); if (!A.length) return false;
    if (A.some(k => Math.abs(relA(s.i, s.dir, k.i)) <= 30.5)) return (u.bou && add({ c: 'bou' })) || add({ c: 'taiatari' }) || add({ c: 'harite' });
    const w = angVert(s.i, A[0].i), r = (w - s.dir + 6) % 6; return add({ c: r === 3 ? 'about' : r < 3 ? 'tr' : 'tl' }); }
  function aiDuel(st, u, R) {
    const plan = []; const add = a => { const b = spSub(st, u, plan, a, R); if (b) { plan.push(b); return true; } if (canAdd(st, u, plan, a)) { plan.push(a); return true; } if (['fwd', 'run'].includes(a.c) && aiOpen(st, u, plan, a)) { plan.push({ c: 'open' }); return true; } return false; };
    const fd = x => dist(u.i, x.i) + (near(u, x) ? 0 : 40); /* v479：ちがう階の相手は遠いとみなす */ let v = st.units.filter(x => x.side !== u.side && alive(x)).sort((a, b) => fd(a) - fd(b))[0]; if (!v) return [];
    if (u.life > 0 && u.life <= 2 && !(v.fl === u.fl && dist(u.i, v.i) <= 5)) add({ c: 'kuma' }); // v723：胆が2以下で相手が遠ければ、熊の胆
    if (st.kind === 'sakurada' && u.side === 'tosa') { const ii = st.units.find(x => x.kago && alive(x)); if (ii && dist(u.i, ii.i) <= dist(u.i, v.i) + 2) v = ii; } // 浪士は駕籠をねらう
    if (!u.armed && u.fukuro) return [{ c: 'take' }, ...[1, 2, 3].map(() => ({ c: 'stance', s: '中段' }))];
    const anyStance = cur => { const l = ['上段', '中段', '下段'].filter(x => canShift(cur, x)); return l[Math.floor(R() * l.length)]; };
    const pick = w => { let t = Object.values(w).reduce((a, b) => a + b, 0) * R(); for (const k in w) { t -= w[k]; if (t <= 0) return k; } return Object.keys(w)[0]; };
    let g = 0;
    while (planTime(plan) < TEMAX - (u.delay || 0) && g++ < 10) {
      if (u.fist && fistAct(st, u, applyPlan(st, u, plan), st.units.filter(x => x.side !== u.side && alive(x) && sees(u, x)).map(x => ({ v: x, fl: x.fl, i: x.i })), add)) continue;
      const s = applyPlan(st, u, plan), d = near(s, v) ? dist(s.i, v.i) : 99, want = angVert(s.i, v.i);
      // v657：短筒は、見えている正面の相手が5マス以内なら、近づく前に撃つことも考える（前は2マス先のときしか候補に出なかった）
      if (d >= 3 && d <= 5 && (u.sp || []).includes('tanzutsu') && s.armed && R() < .6) { const me = Object.assign({}, u, { fl: s.fl, i: s.i, dir: s.dir }); if (frontArc(me, v) && sees(me, v) && add({ c: 'tanzutsu' })) continue; }
      if (st.kind === 'duel' && d >= 3) { /* v430：決闘はどの盤も道すじどおりに（河原町・桜田も） */ // v330：家のある町の盤も道すじどおりに // v213：家の中の決闘は、壁をよけて道すじどおりに近づく
        const path = bfs(st, Object.assign({}, u, { fl: s.fl, i: s.i }), (fl, i) => fl === v.fl && dist(i, v.i) <= 1 && !occupied(st, fl, i, u));
        if (path && path.length > 2) { const nd = dirTo(s.i, path[1][1]), sd = nd === s.dir ? 'l' : nd === (s.dir + 1) % 6 ? 'r' : null;
          if (sd) { if (path.length > 5 && !u.norun && add({ c: 'run', s: sd })) continue; if (add({ c: 'fwd', s: sd })) continue; }
          else { const r1 = (nd - s.dir + 6) % 6, r2 = (nd + 5 - s.dir + 6) % 6, rot = x => Math.min(x, 6 - x), rel = rot(r1) <= rot(r2) ? r1 : r2; if (add({ c: rel === 3 ? 'about' : rel < 3 ? 'tr' : 'tl' })) continue; }
          if (!add({ c: 'wait' })) break; continue; } }
      if (Math.abs(relA(s.i, s.dir, v.i)) > 30.5) { const rel = (want - s.dir + 6) % 6; if (!add({ c: rel === 3 ? 'about' : rel < 3 ? 'tr' : 'tl' })) break; continue; }
      if (d >= 2 && d <= 5 && sees(Object.assign({}, u, s), v) && R() < .5 && add({ c: 'tanzutsu' })) continue;
      const agg = v.stance === '上段' || v.stance === '八相' || v.ki >= 2;
      // 計画のあとの気（上限なら、構え直しや気を込めるのはむだ）
      let kn = u.ki; for (const x of plan) { if (x.c === 'misue' || (x.c === 'stance' && x.s === s.stance)) kn = Math.min(kiCap(u), kn + 1); else if (['run', 'about', 'cut', 'thrust'].includes(x.c)) kn = 0; }
      const full = kn >= kiCap(u); // 相手が打ってきそう→返す、待ちそう→気攻め
      let k;
      // 護衛は進む駕籠についていく
      if (st.goal != null && u.side === 'mima' && d > 2) { const ii = st.units.find(x => x.kago && alive(x));
        if (ii && dist(s.i, ii.i) > 2) { const path = bfs(st, Object.assign({}, u, { fl: s.fl, i: s.i }), (fl, i) => dist(i, ii.i) <= 1 && !occupied(st, fl, i, u));
          if (path && path.length > 1) { const nd = dirTo(s.i, path[1][1]), sd = nd === s.dir ? 'l' : nd === (s.dir + 1) % 6 ? 'r' : null;
            if (add(sd ? { c: 'fwd', s: sd } : { c: (nd - s.dir + 6) % 6 < 3 ? 'tr' : 'tl' })) continue; } } }
      // 場所選び：となりに今より良い足場があり、間合いが離れないなら移る
      if (st.terr && d >= 2 && d <= 4) { const here = tval(st, s.fl, s.i);
        const opts = [{ c: 'fwd', s: 'l' }, { c: 'fwd', s: 'r' }, { c: 'stepr' }, { c: 'stepl' }, { c: 'back', s: 'l' }, { c: 'back', s: 'r' }].map(a => { const n = canAdd(st, u, plan, a) && stepSim(st, u, s, a); return n && n.i !== s.i && dist(n.i, v.i) <= Math.max(d, 2) ? { a, g: tval(st, n.fl, n.i) - here + (d - dist(n.i, v.i)) * .3 } : null; }).filter(x => x && x.g > .8).sort((x, y) => y.g - x.g);
        if (opts.length && R() < .6 && add(opts[0].a)) continue;
        if (here >= 1.5 && d <= 3 && R() < (u.side === 'mima' ? .7 : .3) && add({ c: 'stance', s: anyStance(s.stance) })) continue; } // 良い場所では待ち受ける
      // v259：回りこみ。味方が相手の正面で向き合っているなら、相手の横・後ろのとなりへ回る（受けが効かない所から斬る）
      if (d >= 2 && d <= 5 && zoneOf(v, s.i) === '正面' && st.units.some(w => w !== u && w.side === u.side && alive(w) && w.fl === v.fl && dist(w.i, v.i) <= 2 && zoneOf(v, w.i) === '正面') && R() < .8) {
        const path = bfs(st, Object.assign({}, u, { fl: s.fl, i: s.i }), (fl, i) => fl === v.fl && dist(i, v.i) === 1 && zoneOf(v, i) !== '正面' && !occupied(st, fl, i, u));
        if (path && path.length > 1 && path.length <= 6) { const nd = dirTo(s.i, path[1][1]), sd = nd === s.dir ? 'l' : nd === (s.dir + 1) % 6 ? 'r' : null;
          const side = nd === (s.dir + 2) % 6 ? 'stepr' : nd === (s.dir + 5) % 6 ? 'stepl' : null;
          if (sd && add({ c: 'fwd', s: sd })) continue; if (side && add({ c: side })) continue;
          if (!sd && !side) { const r1 = (nd - s.dir + 6) % 6, r2 = (nd + 5 - s.dir + 6) % 6, rot = x => Math.min(x, 6 - x), rel = rot(r1) <= rot(r2) ? r1 : r2; if (rel !== 3 && add({ c: rel < 3 ? 'tr' : 'tl' })) continue; } } }
      if (d >= 3 && d <= 4 && (u.sp || []).includes('katate') && !['上段', '八相'].includes(s.stance) && canShift(s.stance, '上段') && R() < .6 && add({ c: 'stance', s: '上段' })) continue; // v287：片手打ちの構え（上段）を作っておく
      if (d === 3 && REACH2 && hasTr(u, 'yari') && reachOK(st, Object.assign({}, u, { fl: s.fl, i: s.i, dir: s.dir }), v, 'yari') && R() < .6 && add({ c: 'thrust' })) continue; // v305 試し：槍は3マス先から
      if (d >= 3) { k = pick({ fwd: 5, stance: full ? 0 : 2, misue: d === 3 && !full ? 1 : 0, stepr: full ? .7 : 0, stepl: full ? .7 : 0 }); // 前がふさがっていたら横へ回る
        if (k === 'fwd') { const j = NB[s.i * 6 + fdir(s.dir, lungeSide(st, u, s.fl, s.i, s.dir))]; if (j >= 0 && (occupied(st, s.fl, j, u) || (tval(st, s.fl, j) < 0 && R() < .7))) k = R() < .5 ? 'stepr' : 'stepl'; } }
      else if (d === 2) { const diag = zoneOf(v, s.i) !== '正面';
        const spear = hasTr(u, 'yari') && Math.abs(relA(s.i, s.dir, v.i)) <= 31; // v287：槍は2マス先から突く（踏み込まずに届く）
        const kat = (u.sp || []).includes('katate') && ['上段', '八相'].includes(s.stance) && canAdd(st, u, plan, { c: 'katate' }); // 片手打ち：2マス先へ速く伸ばす
        const me2 = Object.assign({}, u, { fl: s.fl, i: s.i, dir: s.dir }), far = REACH2 && reachOK(st, me2, v, 'sword'), farT = REACH2 && !far && reachOK(st, me2, v, 'sword', true) /* 机ごし：突きだけ届く */, farK = REACH2 && (u.sp || []).includes('katate') && ['上段', '八相'].includes(s.stance) && reachOK(st, me2, v, 'katate'); // v305 試し：2マス先に届く
        k = pick({ cut: far ? 6 : 0, fumi: far ? 1 : spear ? 1 : diag ? 6 : agg ? 2 : 4, block: agg ? 2 : 3, misue: agg ? 1 : 3, stance: full ? 0 : 1, back: 1, stepr: 1.5, stepl: 1.5, thrust: spear || farT ? 7 : 0, katate: (REACH2 ? farK : kat) ? (agg ? 5 : 3) : 0 }); }
      else if (d === 1 && hasTr(u, 'yari') && R() < .45) k = R() < .7 ? 'back' : 'thrust'; // 槍は近すぎると下がって間合いを取り直す
      else k = pick({ cut: 4, thrust: 2, block: agg ? 3 : 4, back: 1 });
      const a = k === 'stance' ? { c: 'stance', s: anyStance(s.stance) } : k === 'cut' ? { c: 'cut', t: Object.keys(TECH).find(x => x !== '突き' && TECH[x].includes(s.stance)) } : k === 'fwd' ? { c: k, s: lungeSide(st, u, s.fl, s.i, s.dir) } : k === 'back' ? { c: k, s: R() < .5 ? 'l' : 'r' } : k === 'misue' ? { c: 'misue', v: v.id } : k === 'fumi' ? { c: 'fumi', s: lungeSide(st, u, s.fl, s.i, s.dir) } : { c: k };
      if (!add(a)) { if (!add({ c: 'wait' })) break; }
      if (k === 'fumi') { const t2 = Object.keys(TECH).find(x => x !== '突き' && TECH[x].includes(s.stance)); if (!add(t2 ? { c: 'cut', t: t2 } : { c: 'thrust' })) add({ c: 'thrust' }); } // v522：踏み込む（旧）の代わりに、踏み込む＋攻め
    }
    return plan;
  }
  // v324：本間精一郎の場面。本間は四条通へ向かう（刺客をよけ、ふさがれたら斬り合う）。刺客は本間が近づくまで物陰で待つ
  const HEX = new Set(['BE16', 'BE17', 'BE18', 'BF3', 'BF4', 'BF5', 'BE1', 'BE31'].map(t => L2I(t))), honmaExit = i => HEX.has(i);
  let _hriver = null; const HRIVER = () => _hriver != null ? _hriver : (_hriver = (() => { const r = 'BB'.length && (2 * 26 + 2 - 1), c = 14; let best = -1; for (let i = 0; i < N; i++) { const h = HXI[4] && HXI[4][i]; if (!h || !h.walk || h.name !== '河原') continue; const rr = Math.floor(i / COLS), cc = i % COLS; if (best < 0 || Math.abs(rr - 53) * 2 + Math.abs(cc - 14) < Math.abs(Math.floor(best / COLS) - 53) * 2 + Math.abs(best % COLS - 14)) best = i; } return best; })());
  const honmaRiver = (st, u) => { const h = st.units[0]; return false; /* v586：持ち場を四条通の手前に変えたので、河原へは回らない */ if (st.kind !== 'honma' || u.side !== 'mima' || u.id !== 5 || !alive(u) || !alive(h) || HRIVER() < 0) return false;
    if (st.units.some(w => w.side === 'mima' && alive(w) && sees(w, h))) return false; return dist(u.i, h.i) > 3; }; // v529：本間を誰も見ていないとき

  function walkTo(st, u, post) { const plan = [], add = a => { if (canAdd(st, u, plan, a)) { plan.push(a); return true; } if (['fwd', 'run'].includes(a.c) && aiOpen(st, u, plan, a)) { plan.push({ c: 'open' }); return true; } return false; }; let g = 0;
    while (planTime(plan) < TEMAX - (u.delay || 0) && g++ < 10) { const s = applyPlan(st, u, plan); if (s.i === post) break;
      const sim = Object.assign({}, u, { fl: s.fl, i: s.i }), gf = (fl, i) => fl === u.fl && i === post, path = bfsAv(st, sim, gf, new Set(st.units.filter(v => v !== u && alive(v)).map(v => v.fl * N + v.i))) || bfs(st, sim, gf), nx = path && path.length > 1 ? path[1] : null; if (!nx) break;
      const d = dirTo(s.i, nx[1]), sd = d === s.dir ? 'l' : d === (s.dir + 1) % 6 ? 'r' : null;
      if (!sd) { const r1 = (d - s.dir + 6) % 6, r2 = (d + 5 - s.dir + 6) % 6, rot = x => Math.min(x, 6 - x), rel = rot(r1) <= rot(r2) ? r1 : r2; if (!add({ c: rel === 3 ? 'about' : rel < 3 ? 'tr' : 'tl' })) break; continue; }
      if (!add({ c: 'fwd', s: sd })) break; }
    return plan; }
  function aiHonma(st, u, R) {
    const h = st.units[0];
    if (u.side === 'mima' && honmaRiver(st, u)) { // v529：本間を見失ったら、刺客三は河原の南（BB15）へ回って見張る（河原から四条通へ抜ける道をふさぐ）
      const post = HRIVER(), plan = [], add = a => { if (canAdd(st, u, plan, a)) { plan.push(a); return true; } if (['fwd', 'run'].includes(a.c) && aiOpen(st, u, plan, a)) { plan.push({ c: 'open' }); return true; } return false; }; let g = 0;
      while (planTime(plan) < TEMAX - (u.delay || 0) && g++ < 10) { const s = applyPlan(st, u, plan); if (s.i === post) break;
        const sim = Object.assign({}, u, { fl: s.fl, i: s.i }), gf = (fl, i) => fl === 4 && i === post, path = bfsAv(st, sim, gf, new Set(st.units.filter(v => v !== u && alive(v)).map(v => v.fl * N + v.i))) || bfs(st, sim, gf); const nx = path && path.length > 1 ? path[1] : null; if (!nx) break;
        const d = dirTo(s.i, nx[1]), sd = d === s.dir ? 'l' : d === (s.dir + 1) % 6 ? 'r' : null;
        if (!sd) { const r1 = (d - s.dir + 6) % 6, r2 = (d + 5 - s.dir + 6) % 6, rot = x => Math.min(x, 6 - x), rel = rot(r1) <= rot(r2) ? r1 : r2; if (!add({ c: rel === 3 ? 'about' : rel < 3 ? 'tr' : 'tl' })) break; continue; }
        if (!add({ c: 'fwd', s: sd })) break; }
      if (!plan.length) { add({ c: 'stance', s: u.stance === 'なし' ? '中段' : u.stance }); add({ c: 'wait' }); add({ c: 'wait' }); }
      return plan; }
    if (u.side === 'mima') { const seen = st.units.some(w => w.side === 'mima' && alive(w) && sees(w, h)) || st.last['mima' + h.id];
      const near = seen && dist(u.i, h.i) <= (u.id <= 2 ? 6 : u.id <= 4 ? 5 : 3); // 刺客一・二は西の路地を、三・四は四条の口をふさいで待つ
      if (!near && !st.units.some(w => w.side === 'mima' && (w.out))) return [{ c: 'stance', s: '八相' }, { c: 'wait' }, { c: 'wait' }, { c: 'wait' }];
      return aiDuel(st, u, R); }
    const plan = [], add = a => { if (canAdd(st, u, plan, a)) { plan.push(a); return true; } if (['fwd', 'run'].includes(a.c) && aiOpen(st, u, plan, a)) { plan.push({ c: 'open' }); return true; } return false; };
    let g = 0, HC = null;
    while (planTime(plan) < TEMAX - (u.delay || 0) && g++ < 10) {
      const s = applyPlan(st, u, plan), me = Object.assign({}, u, { fl: s.fl, i: s.i, dir: s.dir });
      const foes = st.units.filter(v => v.side !== u.side && alive(v) && (sees(me, v) || dist(v.i, s.i) <= 2));
      if (foes.length) u.__alert = true;
      const adj = foes.filter(v => dist(v.i, s.i) === 1);
      if (!HC) HC = hmRoute(st, u, R); const PX = new Set(HC.P.slice(-1)), PW = HC.P.filter((i, n) => n >= 7 && n <= 9), sim = Object.assign({}, u, { fl: s.fl, i: s.i }), goalFn = PW.length && dist(s.i, PW[0]) > 1 ? (fl, i) => fl === 4 && i === PW[0] : (fl, i) => fl === 4 && PX.has(i); // v960：選んだ道の先へ
      const occ = new Set(st.units.filter(v => v !== u && alive(v)).map(v => v.fl * N + v.i)), danger = new Set(occ); // v544：見えている刺客（と最後に見た所）の2マス以内をよける
      const known = st.units.filter(v => v.side !== u.side && alive(v)).map(v => sees(me, v) ? v.i : (st.last['tosa' + v.id] || {}).i).filter(i => i != null && i >= 0);
      if (known.length) for (let i = 0; i < N; i++) if (i !== s.i && known.some(k => dist(k, i) <= 2)) danger.add(4 * N + i);
      { const H = u.__pos = u.__pos || {}; H[st.turn] = u.i; if (H[st.turn - 6] != null && dist(H[st.turn - 6], u.i) <= 3) u.__push = st.turn + 6; } // v586：細い道をふさがれて6巡ほど動けないときは、よけるのをやめて、ふさいでいる刺客へ向かって斬り抜ける
      const push = u.__push >= st.turn, path = push ? bfs(st, sim, goalFn) : (known.length && bfsAv(st, sim, goalFn, danger)) || bfsAv(st, sim, goalFn, occ) || bfs(st, sim, goalFn);
      const nx = path && path.length > 1 ? path[1] : null;
      if (adj.length && (!nx || adj.some(v => dist(v.i, nx[1]) <= 1)) ) { if (plan.length) break; return aiDuel(st, u, R); }
      if (!nx) break;
      const d = dirTo(s.i, nx[1]); const sd = d === s.dir ? 'l' : d === (s.dir + 1) % 6 ? 'r' : null;
      if (!sd) { const r1 = (d - s.dir + 6) % 6, r2 = (d + 5 - s.dir + 6) % 6, rot = x => Math.min(x, 6 - x), rel = rot(r1) <= rot(r2) ? r1 : r2; if (!add({ c: rel === 3 ? 'about' : rel < 3 ? 'tr' : 'tl' })) break; continue; }
      if (foes.length && path.length > 2 && add({ c: 'run', s: sd })) continue;
      if (!add({ c: 'fwd', s: sd })) break;
    }
    return plan.length ? plan : aiDuel(st, u, R);
  }
  const MOVEC = new Set(['fwd', 'run', 'tl', 'tr', 'stepl', 'stepr', 'about', 'back']);
  const repOn = (st, u) => (st.rep || 0) >= 2 && st.lastPl && st.lastPl[u.id] != null;
  const repBad = (st, u, p) => JSON.stringify(p) === st.lastPl[u.id] || !p.some(a => MOVEC.has(a.c)); // 千日手の間は、前と同じ札・動かない札はやめる

  // v617：対局から学ぶ AI。LEARN.recs＝終わった対局の記録 {kind, win, at, tr:[巡ごとの [階,マス]|null（駒の id 順）]}。
  //   まねる：自分の側が勝った記録で、いまの巡に自分と同じ駒が近く（2マス以内）にいたなら、その記録の次の巡の場所へ向かう。
  //   備える：相手の側が勝った記録で、勝った側が最後の2巡にいた所（逃げ道・討たれた所）に、自分の側の1人が先に立つ。
  //   敵が前方2マス以内にいるときは使わない（ふつうの斬り合い）。
  const LEARN = { recs: [] };
  function learnPlan(st, u) {
    if (!LEARN.recs.length || !alive(u) || st.kind === 'duel') return null;
    const V = visibleTo(st, u.side); if (st.units.some(v => v.side !== u.side && alive(v) && V.has(v.id) && v.fl === u.fl && dist(v.i, u.i) <= 2)) return null;
    const recs = LEARN.recs.filter(r => r.kind === st.kind && r.tr && r.tr.length > 1 && r.tr[0] && r.tr[0].length === st.units.length); if (!recs.length) return null;
    const t = Math.max(0, (st.turn || 1) - 1);
    let best = null; // まねる
    for (const r of recs) { if (r.win !== u.side) continue; const a = r.tr[t] && r.tr[t][u.id], b = r.tr[t + 1] && r.tr[t + 1][u.id]; if (!a || !b || a[0] !== u.fl || b[0] !== u.fl) continue;
      const d = dist(a[1], u.i); if (d <= 2 && b[1] !== u.i && (!best || d < best.d || (d === best.d && r.at > best.at))) best = { d, at: r.at, to: b[1] }; }
    if (best) { const w = walkTo(st, u, best.to); if (w.length) return w; }
    const W = {}; // 備える
    for (const r of recs) { if (!r.win || r.win === u.side || r.win === 'draw') continue; const n = r.tr.length;
      for (const f of [r.tr[n - 1], r.tr[n - 2]]) if (f) st.units.forEach((v, k) => { if (v.side !== u.side && f[k] && f[k][0] === u.fl) W[f[k][1]] = (W[f[k][1]] || 0) + 1; }); }
    const cells = Object.keys(W).map(Number).sort((a, b) => W[b] - W[a]); if (!cells.length) return null;
    const c = cells[0]; if (!HXI[u.fl][c] || !HXI[u.fl][c].walk) return null;
    const mine = st.units.filter(v => v.side === u.side && alive(v) && v.fl === u.fl && !v.kago).sort((a, b) => dist(a.i, c) - dist(b.i, c) || a.id - b.id);
    if (mine[0] !== u || u.i === c || dist(u.i, c) > 12) return null;
    const w = walkTo(st, u, c); return w.length ? w : null; }
  function aiPlan(st, u, R) { TEMAX = st.temax || 4; { st = wnView(st, u); const gp = guardPlan(st, u) || arPlan(st, u, R) || dcPlan(st, u) || kgPlan(st, u) || hmRun(st, u, R); if (gp) return gp; let tv = tiedView(st, u); if (!tv || st.sn) tv = hintView(tv || st, u) || tv; if (tv) st = tv; } { const b = yagiGuess(st, u); if (b) { st = b; u = b.units[u.id]; } } { const lp = st.kind === 'aratame' || st.dc || st.kg ? null : learnPlan(st, u); /* v853：だれが間者かは毎回ちがう */ if (lp) return lp; } let p = misueAI(st, u, aiPlan0(st, u, R));
    if (repOn(st, u)) for (let k = 0; k < 12 && repBad(st, u, p); k++) p = misueAI(st, u, aiPlan0(st, u, R));
    return p; }
  // v699（ダルマさん 2026-12-25 22:25）：AI は相手の構えを見て構えを変える。中段には上段、上段（八相）には下段、下段には中段。
  //   離れているとき（3〜11マス）か相手が遅れているときに変え、斬られそうな近さ（2マス以内）では無理に変えない。ときどき同じ手の流れで構えを変えて打ち、受けを外す
  const KWANT = { '中段': '上段', '上段': '下段', '八相': '下段', '下段': '中段' }, KFAR = .85, KFEINT = .4;
  const kstep = (a, b) => { a = a === '八相' ? '上段' : a; return a === b ? [] : canShift(a, b) ? [b] : ['中段', b]; };
  const katk = (st, u, plan, d, R) => { const s = applyPlan(st, u, plan), T = Object.keys(TECH).filter(t => t !== '突き' && TECH[t].includes(s.stance)).sort((a, b) => (d <= 1 ? ['小手', '胴'].includes(b) - ['小手', '胴'].includes(a) : 0) || R() - .5); return T.map(t => ({ c: 'cut', t })).concat([{ c: 'thrust' }]).find(a => canAdd(st, u, plan, a)); };
  function kamaeAI(st, u, plan, R) {
    if (!alive(u) || !u.armed || u.fist || u.kago || u.merchant || plan.some(a => a.c === 'stance' || a.c === 'take' || CARDS[a.c].x)) return plan;
    const me = Object.assign({}, u), F = st.units.filter(v => v.side !== u.side && alive(v) && v.armed && !v.fist && v.fl === u.fl && sees(me, v)).sort((a, b) => (b.id === u.mis) - (a.id === u.mis) || dist(a.i, u.i) - dist(b.i, u.i)), v = F[0]; if (!v || dist(u.i, v.i) > 11) return plan;
    const e = applyPlan(st, u, plan); if (!e.ok || e.fl !== u.fl || dist(e.i, v.i) > dist(u.i, v.i) + 1) return plan; // 離れていくとき（逃げるとき）は変えない
    const d = Math.min(...F.map(w => dist(w.i, u.i))), want = KWANT[v.stance], cur = u.stance === '八相' ? '上段' : u.stance; if (!want) return plan; if (st.kind === 'abura' && d >= 5 && plan.filter(a => MOVES.includes(a.c)).length >= 2) return plan; /* v970：走って急ぐときは、構えで1手つかわない */
    const inside = !outdoor(u.fl, u.i) && !u.kodachi; // 家の中の上段は鴨居に当たるので、ひかえめに
    const ks = kstep(cur, want), late = (v.delay || 0) >= 2, keep = p => { const o = p.slice(); for (const a of plan) { if (canAdd(st, u, o, a)) o.push(a); else if (['cut', 'thrust'].includes(a.c)) { const b = katk(st, u, o, d, R); if (b) o.push(b); } } return o; };
    if (d >= 3 || late) { if (!ks.length || R() > KFAR * (want === '上段' && inside ? .5 : 1)) return plan; const p = []; for (const x of ks) { const a = { c: 'stance', s: x }; if (!canAdd(st, u, p, a)) return plan; p.push(a); }
      if (late && d <= 2) { const b = katk(st, u, p, d, R); if (b) p.push(b); return p; } return keep(p); }
    if ((u.delay || 0) > 0 || R() > KFEINT) return plan; // 近いとき：ときどき、構えを1つ変えてすぐ打つ
    const c = ['上段', '中段', '下段'].filter(x => x !== cur && canShift(cur, x) && !(x === '上段' && inside)), x = c.includes(want) ? want : c[Math.floor(R() * c.length)]; if (!x) return plan;
    const p = [{ c: 'stance', s: x }]; if (!canAdd(st, u, [], p[0])) return plan; const b = katk(st, u, p, d, R); if (!b) return plan; p.push(b); for (const g of [readFor(v.stance, R)]) if (canAdd(st, u, p, { c: g })) p.push({ c: g }); return p; }
  const readFor = (s, R) => s === '上段' ? 'block' : s === '下段' ? 'parry' : R() < .5 ? 'block' : 'parry';
  const wnAim = (st, u, p) => { const c = st.wn && st.wn.k !== 'sz' && st.wn.by != null ? st.units[st.wn.by] : null; return c && p && c.side === 'tosa' && u.side === 'mima' && visibleTo(st, 'mima').has(c.id) ? p.map(a => CARDS[a.c].k === 'atk' && a.aim == null ? Object.assign({}, a, { aim: c.id }) : a) : p; }; // v904：金を持った用心棒を先にねらう
  const kamae = f => (st, u, R, ...z) => { const p0 = f(st, u, R, ...z); if (p0 && SNW.has(p0)) return p0; const p = leadHold(st, u, p0); return wnAim(st, u, p && p.length && (p[0].kr || p[0].c === 'kuma') || wnHold(st, u) ? p : kamaeAI(st, u, p, R)); }; // v845：下がる・飲むの前に構えは入れない
  function misueAI(st, u, plan) { if (!plan || !plan.length) return plan || []; /* v834：打つ手がないと null が来ることがあった */ let stc = u.stance; const out = [];
    const foeSt = () => { const s = applyPlan(st, u, out), f = st.units.filter(v => v.side !== u.side && alive(v) && v.fl === s.fl).sort((p, q) => dist(s.i, p.i) - dist(s.i, q.i))[0]; return f ? f.stance : '中段'; };
    const readG = () => { const fs = foeSt(), k = (u.id * 7 + st.turn * 3) % 6; return fs === '上段' ? 'block' : fs === '下段' ? 'parry' : fs === '八相' ? (k < 3 ? 'block' : 'parry') : (k < 2 ? 'block' : 'parry'); }; // v348：相手の構えで受けを選ぶ（中段・八相は読み）
    for (const a of plan) { if (['block', 'parry'].includes(a.c)) { out.push({ c: readG() }); continue; }
      if (a.c === 'stance' && a.s === stc) { const s = applyPlan(st, u, out), me = Object.assign({}, u, { fl: s.fl, i: s.i, dir: s.dir });
        const t = st.units.filter(v => v.side !== u.side && alive(v) && v.fl === s.fl && sees(me, v)).sort((p, q) => (p.id === u.mis ? -1 : 0) - (q.id === u.mis ? -1 : 0) || dist(s.i, p.i) - dist(s.i, q.i))[0];
        if (t) { out.push({ c: 'misue', v: t.id }); continue; } }
      if (a.c === 'stance') stc = a.s; out.push(a); }
    return out; }
  const _ygate = {}, YAGI_GATE = (f = 3) => _ygate[f] || (_ygate[f] = (() => { const o = []; if (HXI[f]) for (let i = 0; i < N; i++) if (HXI[f][i] && HXI[f][i].name === '門' && HXI[f][i].walk) o.push(i); return o; })());
  const aiOpen = (st, u, plan, a) => { const s = applyPlan(st, u, plan); if (!s.ok) return false; const d = fdir(s.dir, a.s || 'l'); return !!SHO[s.fl][s.i * 6 + d] && canAdd(st, u, plan, { c: 'open' }); }; // v689：この巡にもう通れない戸は、開けるところまで進める
  // v771：目的地への道を、札4枚ぶん歩く（向きを変えながら）
  function walkPlan(st, u, goal, avoid, plan = [], max = 4) {
    for (let n = 0; n < 8 && plan.length < max; n++) { const s = applyPlan(st, u, plan); if (s.ok === false || goal(s.fl, s.i)) break; const sim = Object.assign({}, u, { fl: s.fl, i: s.i, dir: s.dir });
      const path = (avoid && bfsAv(st, sim, goal, avoid)) || bfs(st, sim, goal); if (!path || path.length < 2) break; const [nf, ni] = path[1];
      if (nf !== s.fl) { if (canAdd(st, u, plan, { c: 'fwd', s: 'l' })) { plan.push({ c: 'fwd', s: 'l' }); continue; } break; }
      const d = dirTo(s.i, ni), sd = d === s.dir ? 'l' : d === (s.dir + 1) % 6 ? 'r' : null;
      if (sd && !occupied(st, nf, ni, u) && canAdd(st, u, plan, { c: 'fwd', s: sd })) { plan.push({ c: 'fwd', s: sd }); continue; }
      if (sd) { plan.push({ c: 'wait' }); continue; }
      const r1 = (d - s.dir + 6) % 6, r2 = (d + 5 - s.dir + 6) % 6, rot = x => Math.min(x, 6 - x), rel = rot(r1) <= rot(r2) ? r1 : r2, tc = rel === 3 ? { c: 'about' } : { c: rel < 3 ? 'tr' : 'tl' };
      if (!canAdd(st, u, plan, tc)) break; plan.push(tc); }
    return plan; }
  const faceTo = (st, u, plan, j) => { for (let n = 0; n < 3; n++) { const s = applyPlan(st, u, plan), want = angVert(s.i, j); if (s.dir === want) break; const rel = (want - s.dir + 6) % 6, c = rel === 3 ? { c: 'about' } : { c: rel < 3 ? 'tr' : 'tl' }; if (!canAdd(st, u, plan, c)) break; plan.push(c); } return plan; };
  // ---- v853：賭場改めの作り直し（ダルマさん 2026-12-29 21:48「OK」）----
  // spy＝間者、npc＝放免された客、rev＝正体が分かった、frz＝この巡に声を聞いて足を止めた
  // big＝大物（ROSTER の鍵）。正体が分かるまでは、ほかの客と同じ名・数値のまま（arShow で本当の名・数値・札になる）
  // v862（ダルマさん 2026-12-30 07:56・08:01）：長州の組は3つから選ぶ。大物1人／中物＋小物／小物3人。新選組には知らせない
  const AR_TEAM = { big: { n: 1, nm: '大物1人', who: ['kogoro', 'ota', 'gensai'] }, mid: { n: 2, nm: '中物＋小物', who: ['yoshida', 'otaka'] }, sml: { n: 3, nm: '小物3人', who: [] } };
  function arRole(U, ids, big) { for (const [n, u] of U.entries()) if (u.kyaku) { const id = u.id ?? n; for (const k of ['spy', 'fukuro', 'npc', 'sp', 'big']) delete u[k]; if (!ids.includes(id)) continue; /* v858：ただの客も、長州の側が動かす。npc は放免されてから */ u.spy = true; u.fukuro = true; u.sp = ['kakushi']; if (big && id === ids[0]) u.big = big; } }
  // どの客が間者になるかの順は種から（組を選び直しても同じ人から）。組も、はじめは種からのくじ
  function arIds(st) { const R = rng((st.seed * 17 + 11) >>> 0), P = [0, 1, 2, 3, 4, 5], o = []; while (P.length) o.push(P.splice(Math.floor(R() * P.length), 1)[0]); return o; }
  function arTeam(st, k, who) { const T = st.kind === 'aratame' && AR_TEAM[k]; if (!T) return false; const w = T.who.length ? (T.who.includes(who) ? who : T.who[0]) : null; arRole(st.units, arIds(st).slice(0, T.n), w); st.ar.tm = { k, who: w }; return true; }
  function arPrep(st) { const R = rng((st.seed * 29 + 5) >>> 0), k = ['big', 'mid', 'sml'][Math.floor(R() * 3)], W = AR_TEAM[k].who; arTeam(st, k, W[Math.floor(R() * W.length)]); }
  function arShow(u) { u.rev = true; if (!u.big || u.nm0) return ''; const r = ROSTER[u.big], o = r.o || {}, m = r.m - 2; u.nm0 = u.name; u.sh0 = u.short; u.pic0 = u.pic; u.st0 = [u.atk, u.def, u.mor]; u.name = r.name; u.short = r.short; u.atk = r.a; u.def = r.d; u.life = u.life > 0 ? Math.max(1, u.life + m - u.mor) : 0; u.mor = m; u.pic = o.pic; u.sp = (o.sp || []).slice(); if (o.tr) u.tr = o.tr.slice(); u.krev = true; return `正体は${r.name}だ！ `; }
  // 暗がり：新選組の側のだれからも2マス以上離れた客は（v861）、黒い影（だれだか分からない）。P＝その時の駒の場所
  const arDim = (st, v, P = st.units) => { if (st.kind !== 'aratame' || !st.units[v].kyaku || P[v].out || P[v].rev) return false; /* 刀を抜いた間者は影にならない。v868：放免された客も影に戻らない */ return !st.units.some((w, k) => w.side === 'mima' && !P[k].out && P[k].fl === P[v].fl && dist(P[k].i, P[v].i) <= 1); };
  const arGuest = v => !!(v.kyaku && !v.rev), arFree = v => !!(v.kyaku && v.rev && !v.spy);
  function arBare(u) { const t = arShow(u); u.armed = true; u.fukuro = false; u.stance = '中段'; return t; }
  // v858：座敷（賭場・土間・縁側）の中か。中の客は、名を選んだときだけ斬れる。外へ出た客は斬ってよい
  const arIn = i => !!(HXI[4][i] && /^賭場/.test(HXI[4][i].name)), arNo = v => arGuest(v) && arIn(v.i);
  // 声で足が止まっているあいだ、動く札・戸の札は働かない（向きは変えられる）
  const arStop = (st, u, a) => st.kind === 'aratame' && u.kyaku && !(u.rev && u.spy) && (u.frz === st.turn && (CARDS[a.c].k === 'move' || ['open', 'close'].includes(a.c)) || u.mk === st.turn && ['tl', 'tr', 'about'].includes(a.c)); // mk＝この巡に「こっちを向け」と言われた（v869）
  const arWake = st => { if (!st.ar.al) { st.ar.al = 1; st.ar.t0 = st.turn; } };
  function arCall(st, u, seg, say) { const L = st.units.filter(w => alive(w) && (arGuest(w) || arFree(w)) /* v868（ダルマさん 2026-12-30 10:31「実施」）：放免された客も止まる */ && w.fl === u.fl && dist(w.i, u.i) <= 4); arWake(st); for (const w of L) { w.frz = st.turn; w.gait = false; }
    say(L.length ? `${u.name}が「動くな！」と叫んだ。客が${L.length}人、足を止めた` : `${u.name}が「動くな！」と叫んだ`, seg, 'info', { type: 'koe', u: u.id, i: u.i, w: L.map(w => w.id) }); }
  // v869（ダルマさん 2026-12-30 10:46〜10:57「実施」）：札「こっちを向け」。1マス先の正面の客1人（名を選べばその客）を、自分の方へ向かせる。隠し刀を構えて待っていた間者は、その場で斬りかかる
  const arAt = (u, v) => arGuest(v) && alive(v) && v.fl === u.fl && dist(v.i, u.i) === 1 && cutOK(u.fl, u.i, v.i) && frontArc(u, v);
  const arBack = (u, v) => zoneOf(v, u.i) === '背後'; // 客が、こちらに背を向けている
  let ARNOW = {}; // 構えていた隠し刀を抜いた手：窓と盤に「待つ」でなく「隠し刀」の札を見せる
  function arDraw(st, u, v, seg, say, R) { v.kwait = null; ARNOW[seg + ':' + v.id] = { c: 'kakushi' }; for (let n = 0; n < 3 && !frontArc(v, u); n++) v.dir = (v.dir + (relA(v.i, v.dir, u.i) > 0 ? 1 : 5)) % 6; const f = attack(st, v, { c: 'kakushi', prog: 1, tt: 1 }, seg, say, R); if (f) f(); }
  function arTurn(st, u, a, seg, say, R) { const r = v => Math.abs(relA(u.i, u.dir, v.i)), v = st.units.filter(w => arAt(u, w)).sort((x, y) => (y.id === a.aim) - (x.id === a.aim) || arBack(u, y) - arBack(u, x) || r(x) - r(y) || x.id - y.id)[0]; arWake(st);
    if (!v) { say(`${u.name}が「こっちを向け」と言ったが、正面の1マス先に客はいなかった`, seg, 'info', { type: 'muke', u: u.id }); return; }
    const bk = arBack(u, v); for (let n = 0; n < 3 && !frontArc(v, u); n++) v.dir = (v.dir + (relA(v.i, v.dir, u.i) > 0 ? 1 : 5)) % 6; v.mk = st.turn; say(`${u.name}が${v.name}に「こっちを向け」と言った。${bk ? `${v.name}が振り向いた` : `${v.name}は、もう背を向けられない`}`, seg, 'info', { type: 'muke', u: u.id, v: v.id });
    if (v.spy && v.fukuro && v.kwait === st.turn) arDraw(st, u, v, seg, say, R); }
  // 巡の終わり（4手目のあと）：1マス先の正面にいる客1人の顔が分かる（札はいらない。v861）。間者が隠し刀を構えて待っていれば、その前に抜く
  function arFace(st, seg, say, R) { const U = st.units;
    for (const u of U) { if (u.side !== 'mima' || !alive(u)) continue; const D = floodD(u.fl, [u.i], 1);
      let one = 0, bk = null; for (const v of U.slice().sort((a, b) => Math.abs(relA(u.i, u.dir, a.i)) - Math.abs(relA(u.i, u.dir, b.i)) || a.id - b.id)) { if (!alive(u)) break; if (!alive(v) || !arGuest(v) || v.fl !== u.fl || dist(v.i, u.i) !== 1 || !D.has(v.i) || !cutOK(u.fl, u.i, v.i) /* 閉まった戸ごしには見えない */ || !frontArc(u, v)) continue; if (one) break; if (arBack(u, v)) { bk = bk || v; continue; } /* v869：後ろ向きの顔は見えない */ one = 1;
        if (v.spy && v.fukuro && v.kwait === st.turn) { arDraw(st, u, v, seg, say, R); if (v.rev) continue; }
        v.rev = v.krev = true; const nm = v.name; if (!v.spy) { v.npc = true; v.queue = []; say(`${u.name}が${nm}の顔を見た。ただの客だった。放免する`, seg, 'info', { type: 'rev', u: v.id, by: u.id, nm }); continue; }
        const big = arBare(v); say(`${u.name}が${nm}の顔を見た。長州の間者だ！ ${big}${v.name}は刀を抜いた`, seg, 'take', { type: 'rev', u: v.id, by: u.id, nm, spy: 1 }); } 
      if (!one && bk && alive(u)) say(`${bk.name}は${u.name}に背を向けていて、顔が見えない`, seg, 'info', { type: 'ura', u: bk.id, by: u.id }); }
  }
  // v863（ダルマさん 2026-12-30 08:10「2巡後に駆けつける」）：巡の終わり。永倉か斎藤が倒れたら数えはじめ（st.ar.kt）、まる2巡たつと小鉄が縁側に入る
  function arKote(st, tell) { const k = st.units.find(u => u.wt), D = st.units.filter(u => u.koe && u.out); if (!k || D.length !== 1) return;
    if (st.ar.kt == null) { st.ar.kt = 2; tell(`${D[0].name}が倒れた。裏の河原の小鉄に知らせが走る（あと2巡）`, 'info', { type: 'kote', n: 2, u: k.id, by: D[0].id }); return; }
    if (--st.ar.kt > 0) return; const L = [...Array(N).keys()].filter(i => HXI[4][i] && HXI[4][i].walk && HXI[4][i].name === '賭場の縁側' && !st.units.some(w => alive(w) && w.fl === 4 && w.i === i)).sort((a, b) => dist(a, L2I('C25')) - dist(b, L2I('C25')) || a - b); if (!L.length) { st.ar.kt = 1; return; }
    k.wt = 0; k.out = false; k.esc = false; k.fl = 4; k.i = L[0]; k.dir = angVert(k.i, L2I('C22')); k.delay = 0; st.ar.kt = 0; st.ar.heir = { [k.id]: D[0].id }; tell('会津小鉄が裏の縁側から駆けつけた', 'see', { type: 'kote', n: 0, u: k.id }); }
  // まだ改めていない客に刀が当たった
  function arHurt(st, u, v, seg, say) { v.rev = v.krev = true; const nm = v.name; if (v.spy) { const big = v.life > 0 ? arBare(v) : arShow(v); say(`斬られた${nm}は、長州の間者だった！${big}`, seg, 'take', { type: 'rev', u: v.id, by: u.id, nm, spy: 1, cut: 1 }); return; }
    v.npc = true; v.queue = []; if (v.life <= 0 && arIn(v.i)) st.ar.bad = nm; /* 座敷の中で、ただの客を斬り倒した */ u.delay += 2; say(`${nm}は、ただの客だった。${u.name}はひるんだ（遅れ2）`, seg, 'info', { type: 'rev', u: v.id, by: u.id, nm, cut: 1 }); }
  // 手の終わり：客が新選組に気づいたか
  function arSeg(st, seg, say) { if (st.ar.al || !st.units.some(w => w.kyaku && alive(w) && st.units.some(f => f.koe && alive(f) && sees(w, f)))) return; arWake(st); say('客が新選組に気づいた。賭場が騒ぎだす', seg, 'see'); }
  // ---- v870：からくり錠（ダルマさん 2026-12-30 11:19〜11:39「実施」。決まりは docs/irai_karakuri.md）----
  // st.kk = { al 0 約束の間・1 破れた, why, t0, xch 取り替えた, xt その巡, got 頭巾の男を受け取った人, key 本物の鍵 {by, at, hand, chk}, fk にせの鍵（同じ形）, wt 渡し役, fake, dbl 頭巾の男は身代わり, hide 大和屋を隠した店, am {駒: 店} 伏兵, fol 大和屋を連れている人, fst 先に抜いた側 }
  // 駒 0〜3＝用心棒（戸面・母屋木・お蝶・文吉）、4〜6＝浪士（黒岩・赤松・宇野）、8＝いつも「頭巾の男」、7＝残りの1人（身代わりなら店に隠した大和屋、そうでなければ堀）
  // saya＝まだ刀を抜いていない、hd＝頭巾をかぶっている、yt＝大和屋（斬られない）。頭巾の下がだれかは tru に入れておき、kkShow で本当の名・数値にする
  const KK_MAX = 8, KK_SHOP = { そば屋: 'tosa', 酒屋: 'tosa', 仏具屋: 'mima', 油屋: 'mima' }, KK_AM = 2;
  const _kks = {}, kkShop = nm => _kks[nm] || (_kks[nm] = [...Array(N).keys()].filter(i => HXI[11][i] && HXI[11][i].walk && inFl(11, i) && HXI[11][i].area !== 'street' && HXI[11][i].area !== 'garden' && (nm === '酒屋' ? /^酒/ : new RegExp('^' + nm)).test(HXI[11][i].name)));
  const kkShopAt = i => Object.keys(KK_SHOP).find(n => kkShop(n).includes(i)) || null;
  const kkExit = (sd, i) => HXI[11][i].name === '油小路通' && (sd === 'tosa' ? Math.floor(i / COLS) <= 5 : Math.floor(i / COLS) >= 58);
  const kkZone = (st, u) => u.fl < 0 ? null : u.yt && !u.hd ? kkShop(st.kk.hide) : st.kk.am[u.id] ? kkShop(st.kk.am[u.id]) : st.deploy[u.side];
  // ---- v906：豪商の道中の作り直し（ダルマさん 2026-12-31 13:03〜13:14「4つの直し＋ア イ」「実施」・見本ア。決まったことの全部は docs/irai_dochu2.md）----
  // st.dc＝{by 提灯を持つ人, on 灯っているか, dec 替え玉（null＝なし）, nm 頭巾の男の呼び名, go 始まった, post 浪士の持ち場, rt アプリの用心棒が通る道}。u.hd＝頭巾で正体が分からない、u.tru＝ほんとうの名、u.nk＝頭巾のまま刀を使った
  const DC_R = 6, DC_LAMP = ['H6', 'I21', 'N26', 'X4', 'AP4', 'AX12', 'AX16', 'AK24', 'AO26', 'I30'], DC_ANDON = ['L10', 'X6', 'X13', 'X17', 'R17', 'R27', 'AG7', 'AK12', 'AG17', 'AO6', 'AO19', 'AT6', 'AK28', 'AQ11']; let DCL = null, DCK = '', dcFix = null;
  const dcSpot = (i, n) => { const o = [i]; for (let j = 0; j < N; j++) if (j !== i && dist(i, j) <= n && inFl(7, j) && HXI[7][j].walk && los(7, i, j)) o.push(j); return o; };
  const dcFixed = () => { if (dcFix) return dcFix; const S = new Set(); for (const t of DC_LAMP) for (const j of dcSpot(L2I(t), 2)) if (outdoor(7, j) || HXI[7][j].name === '路地') S.add(j); const R = new Set(DC_ANDON.map(t => HXI[7][L2I(t)].name)); for (let j = 0; j < N; j++) if (inFl(7, j) && HXI[7][j].walk && R.has(HXI[7][j].name)) S.add(j); return dcFix = S; }; // 軒の提灯のまわり・行灯のある部屋
  const dcLan = (by, on) => on && by ? dcSpot(by.i, DC_R) : []; // 提灯の灯り
  function dcOpen(st) { if (st && st.kind === 'honma') { if (DCK !== 'hm') { DCK = 'hm'; DCL = hmFixed(); } return; } if (st && st.kg) { if (DCK !== 'kg') { DCK = 'kg'; DCL = kgFixed(); } return; } if (!st || !st.dc) { DCL = null; DCK = ''; return; } const b = st.units[st.dc.by], on = st.dc.on && alive(b), k = (on ? b.i : '-') + '|' + OPENS; if (DCL && k === DCK) return; DCK = k; DCL = new Set(dcFixed()); for (const j of dcLan(b, on)) DCL.add(j); }
  const dcGet = st => ({ dec: st.dc.dec, by: st.dc.by });
  function dcSet(st, p) { if (!st.dc || st.dc.go || !p || ![null, 1, 2].includes(p.dec ?? null) || ![0, 1, 2].includes(p.by)) return false; st.dc.dec = p.dec ?? null; st.dc.by = p.by; return true; }
  // 始まり：2人に頭巾をかぶせる（呼び名の甲・乙は種から）
  function dcStart(st) { const S = st.dc; if (!S || S.go) return; S.go = 1; S.post = {}; for (const u of st.units) if (u.side === 'mima') S.post[u.id] = [u.i, u.dir]; if (S.dec == null) return; const f = rng(((st.seed >>> 0) * 131 + 17) >>> 0)() < .5; S.nm = {}; [0, S.dec].forEach((id, k) => { const u = st.units[id], t = (k === 0) === f ? '甲' : '乙'; u.tru = { name: u.name, short: u.short, pic: u.pic }; S.nm[id] = '頭巾の男・' + t; u.hd = 1; u.name = S.nm[id]; u.short = '頭巾・' + t; u.pic = null; }); }
  function dcShow(st, u, seg, say) { const L = st.units.filter(w => w.hd); if (!L.length) return; for (const w of L) { w.hd = 0; Object.assign(w, w.tru); } const m = st.units[0], d = st.units[st.dc.dec]; say(u === m ? `${st.dc.nm[u.id]}は、本物の大和屋だった！` : `${st.dc.nm[u.id]}は替え玉の${d.short}だった！本物の大和屋は、もう1人の方だ`, seg, 'see', { type: 'dc', who: u.id, real: u === m ? 1 : 0 }); }
  function dcSeg(st, seg, say) { const S = st.dc, b = st.units[S.by]; if (S.on && !alive(b)) { S.on = 0; say('提灯が地面に落ちて、灯が消えた', seg, 'info'); } useOpen(st);
    const M = st.units.filter(w => w.side === 'mima' && alive(w)); S.see = S.see || {}; for (const id of visibleTo(st, 'mima')) S.see[id] = [st.units[id].i, st.turn]; for (const u of st.units) if (u.hd) { if (u.out) { dcShow(st, u, seg, say); break; } const E1 = M.filter(w => sees(w, u)); if (E1.some(w => u.nk || dist(w.i, u.i) <= 2)) { dcShow(st, u, seg, say); break; } } }
  // v913（ダルマさん 2026-12-31 18:32〜19:01「実施」）：呼びこむ。声は壁ごしでも12マス先まで。聞いた浪士に居場所が伝わる。yo.by＝向かう人（近い2人まで。頭は動かない）
  const DC_VO = 12; function dcCall(st, u, seg, say) { if (!st.dc || !u.hd) return; const H = st.units.filter(w => w.side === 'mima' && alive(w) && w.fl === u.fl && dist(w.i, u.i) <= DC_VO).sort((a, b) => dist(a.i, u.i) - dist(b.i, u.i) || a.id - b.id);
    st.dc.yo = { who: u.id, i: u.i, t: st.turn, by: H.filter(w => !w.lead).slice(0, 2).map(w => w.id) }; if (H.length) st.last['mima' + u.id] = { fl: u.fl, i: u.i, heard: true, t: st.turn }; say(`${u.name}が声を上げた`, seg, 'hear', { type: 'yo', who: u.id, h: H.length ? 1 : 0 }); }
  // 待ち伏せる所（アプリの浪士）：西（縄手通）・東（小橋と路地）に1人ずつ、もう1人はどこか、頭は出口の手前の角
  const DC_POST = { w: [['AM6', 'AM4'], ['AN5', 'AM4'], ['AH2', 'AF2'], ['AK1', 'AH2'], ['AT5', 'AT3'], ['AH9', 'AF9']], e: [['AI23', 'AF23'], ['AM26', 'AM24'], ['AQ24', 'AL23'], ['AG23', 'AE24'], ['AV20', 'AV23']], l: [['AY5', 'AV3'], ['AW3', 'AT3'], ['BA6', 'AX4'], ['BB3', 'AW3']] };
  function dcDeploy(st, sd, R) { const pick = L => L[Math.floor(R() * L.length)]; if (sd === 'tosa') { const dec = R() < .75 ? 1 + Math.floor(R() * 2) : null, r = ['W', 'E', 'R'], a = pick(r); dcSet(st, { dec, by: dec ?? 1 + Math.floor(R() * 2) }); st.dc.rt = { d: a, m: dec == null ? a : pick(r.filter(x => x !== a)) }; return; }
    const U = st.units.filter(u => u.side === 'mima'), used = new Set(), put = (u, L) => { const Z = st.deploy.mima, c = L.filter(([i]) => !used.has(i) && Z.includes(L2I(i))); if (!c.length) return; const [i, f] = pick(c); used.add(i); u.i = L2I(i); u.dir = angVert(u.i, L2I(f)); }; const men = U.filter(u => !u.lead).sort((a, b) => a.id - b.id); put(U.find(u => u.lead), DC_POST.l); for (let k = men.length - 1; k > 0; k--) { const j = Math.floor(R() * (k + 1)); [men[k], men[j]] = [men[j], men[k]]; } put(men[0], DC_POST.w); put(men[1], DC_POST.e); put(men[2], DC_POST.w.concat(DC_POST.e)); }
  // AI
  const dcEx = st => { const S = new Set(st.exitC); return (fl, i) => fl === 7 && S.has(i); };
  function dcKnown(st) { const V = visibleTo(st, 'mima'); return st.units.filter(w => w.side === 'tosa' && alive(w)).map(w => { if (V.has(w.id)) return { w, i: w.i, v: 1, a: 0 }; const l = st.last['mima' + w.id], m = (st.dc.see || {})[w.id], h = l && l.t != null && l.fl === 7 && !l.gone && !l.cold && st.turn - l.t <= 3 ? { w, i: l.i, v: 0, vg: !!l.vague, a: st.turn - l.t } : null, e = m && st.turn - m[1] <= 4 ? { w, i: m[0], v: 0, a: st.turn - m[1] } : null; /* 見た所は S.see に覚える（st.last には、いつ見たかが入らない） */ return h && e ? (h.a < e.a || h.a === e.a && !h.vg ? h : e) : h || e; }).filter(Boolean).map(k => Object.assign(k, { p: k.w.hd || k.w.merchant ? 1 : 0 })); }
  function dcM(st, u) { const S = st.dc, Q = S.post && S.post[u.id] || [u.i, u.dir], K = dcKnown(st), D = floodD(7, [u.i], 46), d = i => D.has(i) ? D.get(i) : 99, M = st.units.filter(w => w.side === 'mima' && alive(w)), all = new Set(M.filter(w => w !== u).map(w => 7 * N + w.i)), g = { c: u.stance === '下段' ? 'parry' : 'block' };
    const hold = j => { const p = j == null ? [] : faceTo(st, u, [], j); while (p.length < 4 && canAdd(st, u, p, g)) p.push(Object.assign({}, g)); return p.length ? p : [{ c: 'wait' }]; };
    const see = K.filter(k => k.v).sort((a, b) => dist(a.i, u.i) - dist(b.i, u.i)); if (see.length && d(see[0].i) <= 3) return null; // 目の前なら、ふつうの AI で斬り合う
    const post = () => { if (u.i === Q[0]) { const v = K.filter(k => dist(k.i, u.i) <= 8).sort((a, b) => dist(a.i, u.i) - dist(b.i, u.i))[0]; if (v) return hold(v.i); const p = []; for (let n = 0; n < 3 && u.dir !== Q[1] && applyPlan(st, u, p).dir !== Q[1]; n++) { const r = (Q[1] - applyPlan(st, u, p).dir + 6) % 6, c = r === 3 ? { c: 'about' } : { c: r < 3 ? 'tr' : 'tl' }; if (!canAdd(st, u, p, c)) break; p.push(c); } return p.concat([{ c: 'wait' }]); } const p = walkPlan(st, u, (fl, i) => fl === 7 && i === Q[0], all); return p.length ? p : [{ c: 'wait' }]; };
    const go = k => { let to = null; if (k.p && !k.vg) { const p = bfs(st, Object.assign({}, k.w, { i: k.i, fl: 7 }), dcEx(st)); if (p) for (let n = 1; n < p.length; n++) if (d(p[n][1]) <= n - 4 * k.a) { to = p[n][1]; break; } } /* 出口への道で、先に着けるマスへ */ if (to === u.i) return hold(k.i); const near = to != null ? (fl, i) => fl === 7 && i === to : (fl, i) => fl === 7 && dist(i, k.i) <= (k.vg ? 2 : 1) && !occupied(st, 7, i, u), p = walkPlan(st, u, near, all); return p.length ? faceTo(st, u, p, k.i) : hold(k.i); };
    if (u.lead) { const k = K.filter(k => !k.vg && (k.p ? d(k.i) <= 7 : d(k.i) <= 3)).sort((a, b) => b.p - a.p || d(a.i) - d(b.i))[0]; return k ? go(k) : post(); }
    { const Y = S.yo, w = Y && st.units[Y.who]; if (Y && Y.by.includes(u.id) && w.hd && alive(w) && st.turn - Y.t <= 3) { const k = K.find(x => x.w === w) || { w, i: Y.i, v: 0, a: st.turn - Y.t, p: 1 }; if (d(k.i) < 99 && u.i !== k.i) return go(k); } } // v913：声に引きよせられた
    // 手下：1人の相手に2人まで。川の北へは、近いときだけ
    const men = M.filter(w => !w.lead), job = {}, cnt = {}, C = []; for (const w of men) { const F = floodD(7, [w.i], 46); for (const k of K) { const e = F.has(k.i) ? F.get(k.i) : 99; if (e > (k.vg ? 16 : k.p ? 30 : 16) || k.i / COLS < 26 && e > 9) continue; C.push([e - (k.p ? 6 : 0), w.id, k]); } } C.sort((a, b) => a[0] - b[0] || a[1] - b[1] || a[2].w.id - b[2].w.id); const real = !st.units.some(w => w.hd); for (const [, id, k] of C) if (job[id] === undefined && (cnt[k.w.id] || 0) < (k.p && (real || K.filter(x => x.p).length > 1) ? 3 : 2)) { job[id] = k; cnt[k.w.id] = (cnt[k.w.id] || 0) + 1; } return job[u.id] ? go(job[u.id]) : post(); }
  function dcT(st, u) { const S = st.dc, m = st.units[0], V = visibleTo(st, 'tosa'), F = st.units.filter(w => w.side === 'mima' && alive(w) && V.has(w.id)).sort((a, b) => dist(a.i, u.i) - dist(b.i, u.i)), D = floodD(7, [u.i], 8), nd = F.length ? D.get(F[0].i) ?? 99 : 99; if (!u.merchant && nd <= 3) return null;
    const rt = S.rt || { d: 'W', m: 'W' }, dec = S.dec, NM = { W: '大和橋', E: '小橋', R: '白川' }, av = r => { const o = new Set(st.units.filter(w => w !== u && !w.out).map(w => 7 * N + w.i)); for (let i = 0; i < N; i++) if (inFl(7, i) && HXI[7][i].walk && Object.values(NM).includes(HXI[7][i].name) && HXI[7][i].name !== NM[r]) o.add(7 * N + i); o.delete(7 * N + u.i); return o; }, r = u.id === dec ? rt.d : rt.m, wk = (gl, a = av(r), mx) => { const p = walkPlan(st, u, gl, a, [], mx || 4); return p.length ? p : [{ c: 'wait' }]; };
    if (S.by === u.id && dec == null && S.on && !F.length) return [{ c: 'akari' }].concat(wk(dcEx(st), av(r), 3)); // 替え玉がいなければ、灯を消して行く
    if (u.id === dec && u.hd && !F.length && st.turn % 4 === 0 && u.i / COLS >= 18 && canAdd(st, u, [], { c: 'yobu' })) return [{ c: 'yobu' }].concat(wk((fl, i) => fl === 7 && i / COLS >= 46 && i / COLS < 49 && i % COLS <= 2, av(r), 3)); // v913
    if (u.id === dec) return wk(u.hd ? (fl, i) => fl === 7 && i / COLS >= 46 && i / COLS < 49 && i % COLS <= 2 /* 出口の手前で待つ（出口に立つと、替え玉と分かってしまう） */ : (fl, i) => fl === 7 && dist(i, m.i) <= 1 && !occupied(st, 7, i, u));
    const G = st.units.filter(w => w.yojinbo && alive(w) && w.id !== dec);
    if (u.merchant) { if (dec != null && st.turn <= 2 && !F.length) return [{ c: 'wait' }]; if (F.length && nd <= 6) { const X = floodD(7, st.exitC, 99), H = F.map(w => floodD(7, [w.i], 12)), sc = i => 3 * Math.min(6, ...H.map(h => h.has(i) ? h.get(i) : 12)) - .5 * (X.get(i) ?? 99); let b = null; for (const [i, n] of D) if (n <= 4 && !occupied(st, 7, i, u)) { const s = sc(i) - n * .1; if (!b || s > b[0]) b = [s, i]; } if (b && b[1] !== u.i) return wk((fl, i) => fl === 7 && i === b[1], new Set(st.units.filter(w => w !== u && !w.out).map(w => 7 * N + w.i))); return [{ c: 'wait' }]; }
      if (G.length) { const W = floodD(7, [u.i], 6); if (G.every(w => !W.has(w.i))) return [{ c: 'wait' }]; } return wk(dcEx(st)); }
    const p = alive(m) ? bfsAv(st, m, dcEx(st), av(r)) : null, to = p && p.length > 4 ? p[4][1] : null; if (dec != null && st.turn <= 2) return [{ c: 'wait' }]; if (to == null) return wk((fl, i) => fl === 7 && dist(i, m.i) <= 1 && !occupied(st, 7, i, u)); const T1 = floodD(7, [to], 1), T2 = floodD(7, [m.i], 1), near = (fl, i) => fl === 7 && (T1.has(i) || T2.has(i) && i !== m.i) && !occupied(st, 7, i, u); if (T1.has(u.i)) return [{ c: 'wait' }]; if (T2.has(u.i)) { const f = (fl, i) => fl === 7 && T1.has(i) && !occupied(st, 7, i, u), q = bfsAv(st, u, f, av(r)); return q && q.length <= 9 ? wk(f) : [{ c: 'wait' }]; } /* 歩いて近い所だけを数える（壁ごしにしない） */ return wk(near); } // 用心棒は、豪商の少し先を歩く
  function dcPlan(st, u) { if (!st.dc || !alive(u)) return null; return u.side === 'mima' ? dcM(st, u) : dcT(st, u); }
  // ---- v921：勝海舟の警護（寺町の路地・fl 20）----
  // st.kg＝{n 浪人の人数（くじ。警護の側には知らせない）, post 浪人の潜む所（始まりの場所と向き）, see 浪人が最後に見た所と巡}。来ていない浪人は wt・out・esc（盤にも数にも出さない）。勝は u.kt
  // v961（ダルマさん 2027-01-02 12:15〜12:36「ok」・見本い1）：本間精一郎暗殺の暗さ。勝海舟の警護と同じ決まり。盤の絵（tools/ponto_yoru.py の LP・HON_OFF）の灯りを動かしたら、ここも直す
  /* v979（ダルマさん 2027-01-02 23:27・23:32「OK」）：置屋の両方の出入り口（I6・K16）は消し、船着場（Y29）と石段（BC28）に足した */ const HM_LAMP = ['AA6', 'AS6', 'BA6', 'AA16', 'AM16', 'AW16', 'E18', 'G18', 'AI18', 'AU18', 'Y29', 'BC28'], HM_ROOM = ['賭場', '茶屋一', '旅籠 十畳', '茶屋四']; let hmFix = null;
  const litSet = (fl, L, R) => { const S = new Set(); for (const t of L) for (let j = 0, c = L2I(t); j < N; j++) if (inFl(fl, j) && HXI[fl][j].walk && outdoor(fl, j) && dist(c, j) <= 2 && (c === j || los(fl, c, j))) S.add(j); for (let j = 0; j < N; j++) if (inFl(fl, j) && HXI[fl][j].walk && R.includes(HXI[fl][j].name)) S.add(j); return S; }, hmFixed = () => hmFix || (hmFix = litSet(4, HM_LAMP, HM_ROOM));
  const KG_LAMP = ['D4', 'D7', 'AO4', 'AO7', 'U20', 'P1', 'AB18', 'AM10'], KG_ROOM = ['宿の帳場', '宿の客間', '扇屋', '数珠屋']; let kgFix = null;
  const kgFixed = () => { if (kgFix) return kgFix; const S = new Set(); for (const t of KG_LAMP) for (let j = 0, c = L2I(t); j < N; j++) if (inFl(20, j) && HXI[20][j].walk && outdoor(20, j) && dist(c, j) <= 2 && (c === j || los(20, c, j))) S.add(j); for (let j = 0; j < N; j++) if (inFl(20, j) && HXI[20][j].walk && KG_ROOM.includes(HXI[20][j].name)) S.add(j); return kgFix = S; }; // 提灯のまわり2マス・行灯のある部屋
  function kgPrep(st) { const f = rng(((st.seed >>> 0) * 197 + 41) >>> 0), L = [5, 6, 7, 8, 9], n = 4 + Math.floor(f() * 3); for (let k = L.length - 1; k > 0; k--) { const j = Math.floor(f() * (k + 1)); [L[k], L[j]] = [L[j], L[k]]; } const on = new Set([4, ...L.slice(0, n - 1)]); st.kg.n = n; for (const u of st.units) if (u.side === 'mima') { if (on.has(u.id)) { if (u.wt) { delete u.wt; u.out = u.esc = false; } } else { u.wt = 1; u.out = u.esc = true; } } } // 黒岩はいつもいる。あとの3〜5人は種から
  function kgStart(st) { const S = st.kg; if (!S || S.go) return; S.go = 1; S.post = {}; for (const u of st.units) if (u.side === 'mima') S.post[u.id] = [u.i, u.dir]; }
  function kgSeg(st) { const S = st.kg; S.see = S.see || {}; for (const id of visibleTo(st, 'mima')) S.see[id] = [st.units[id].i, st.turn]; S.sk = S.sk || {}; for (const id of visibleTo(st, 'tosa')) if (st.units[id].side === 'mima') S.sk[id] = [st.units[id].i, st.turn]; }
  // v931（ダルマさんの対局 20270101-140100）：sk＝警護が最後に見た所と巡。前の巡に見た浪人は、見えなくなっても「そこにいる」と思って動く（前は忘れて、見失った敵の方へ勝が歩いた）
  const kgMem = (st, V) => Object.entries(st.kg.sk || {}).map(([k, [i, t]]) => ({ id: +k, i, t })).filter(q => q.t >= st.turn - 1 && !V.has(q.id) && alive(st.units[q.id]));
  // 身をかわす：斬ってきた人からいちばん遠いマスへ1マス。なければその場
  function kgBack(st, u, v) { let b = null; for (let d = 0; d < 6; d++) { const t = stepTo(v.fl, v.i, d); if (!t || t[0] !== v.fl || SHO[v.fl][v.i * 6 + d] && !isOpen(v.fl, v.i, t[1]) || occupied(st, t[0], t[1], v) || bodyAt(st, t[0], t[1])) continue; const x = Math.hypot(cx(t[1]) - cx(u.i), cy(t[1]) - cy(u.i)) - .01 * Math.abs(relA(v.i, v.dir, t[1]) - 180); if (dist(t[1], u.i) >= dist(v.i, u.i) && (!b || x > b[0])) b = [x, t[1]]; } return b ? b[1] : -1; }
  const kgEx = st => { const S = new Set(st.exitC); return (fl, i) => fl === 20 && S.has(i); }, kgOut = i => /^(路地|辻|表の通り|宿の前の通り|宿の玄関)$/.test(HXI[20][i].name);
  // アプリの浪人の潜む所：路地に面した戸の内側。手前・中ほど・宿の近くの2〜3か所に分かれ、同じ所に2人で潜むこともある
  function kgDeploy(st, sd, R) { if (sd === 'tosa') return; const Z = st.deploy.mima, M = st.units.filter(u => u.side === 'mima' && !u.wt), DX = floodD(20, st.exitC, 120), pick = L => L[Math.floor(R() * L.length)], used = new Set();
    const C = Z.map(i => { let b = null; for (let d = 0; d < 6; d++) { const t = stepTo(20, i, d); if (t && kgOut(t[1]) && SHO[20][i * 6 + d]) b = t[1]; } return b == null ? null : { i, f: b, d: DX.get(b) ?? 999 }; }).filter(c => c && c.d < 120), T = [[6, 24], [24, 46], [46, 66]].map(([a, b]) => C.filter(c => c.d >= a && c.d < b)), G = T.filter(c => c.length).map(c => pick(c)).sort(() => 0), ord = [0, 1, 2].slice(0, G.length);
    const men = M.filter(u => !u.lead), hd = M.find(u => u.lead); for (let k = men.length - 1; k > 0; k--) { const j = Math.floor(R() * (k + 1)); [men[k], men[j]] = [men[j], men[k]]; }
    const put = (u, g) => { const nm = HXI[20][g.i].name.replace(/(の土間|の店|の仕事場|の通り土間|の裏庭|の表|の蔵)$/, ''), c = Z.filter(i => !used.has(i) && HXI[20][i].name.startsWith(nm) && dist(i, g.i) <= 3).sort((a, b) => dist(a, g.i) - dist(b, g.i) || a - b)[0]; if (c == null) return; used.add(c); u.i = c; u.dir = angVert(c, g.f); };
    put(hd, G[0]); const s0 = Math.floor(R() * ord.length); men.forEach((u, k) => put(u, G[ord[(s0 + k) % ord.length]])); }
  function kgM(st, u) { const S = st.kg, Q = S.post && S.post[u.id] || [u.i, u.dir], V = visibleTo(st, 'mima'), M = st.units.filter(w => w.side === 'mima' && alive(w)), D = floodD(20, [u.i], 50), d = i => D.has(i) ? D.get(i) : 99, all = new Set(M.filter(w => w !== u).map(w => 20 * N + w.i)), g = { c: u.stance === '下段' ? 'parry' : 'block' };
    const K = st.units.filter(w => w.side === 'tosa' && alive(w)).map(w => { if (V.has(w.id)) return { w, i: w.i, v: 1, a: 0 }; const l = st.last['mima' + w.id], m = (S.see || {})[w.id], h = l && l.t != null && !l.gone && !l.cold && st.turn - l.t <= 3 ? { w, i: l.i, v: 0, vg: !!l.vague, a: st.turn - l.t } : null, e = m && st.turn - m[1] <= 4 ? { w, i: m[0], v: 0, a: st.turn - m[1] } : null; return h && e ? (h.a < e.a || h.a === e.a && !h.vg ? h : e) : h || e; }).filter(Boolean);
    const hold = j => { const p = j == null ? [] : faceTo(st, u, [], j); while (p.length < 4 && canAdd(st, u, p, g)) p.push(Object.assign({}, g)); return p.length ? p : [{ c: 'wait' }]; }, see = K.filter(k => k.v).sort((a, b) => dist(a.i, u.i) - dist(b.i, u.i)); if (see.length && d(see[0].i) <= 3) return null; // 目の前なら、ふつうの AI で斬り合う
    const post = () => { if (u.i !== Q[0]) { const p = walkPlan(st, u, (fl, i) => fl === 20 && i === Q[0], all); return p.length ? p : [{ c: 'wait' }]; } const p = []; for (let n = 0; n < 3 && applyPlan(st, u, p).dir !== Q[1]; n++) { const r = (Q[1] - applyPlan(st, u, p).dir + 6) % 6, c = r === 3 ? { c: 'about' } : { c: r < 3 ? 'tr' : 'tl' }; if (!canAdd(st, u, p, c)) break; p.push(c); } return p.concat([{ c: 'wait' }]); };
    const go = k => { let to = null; if (k.w.kt && !k.vg) { const p = bfs(st, Object.assign({}, k.w, { i: k.i, fl: 20 }), kgEx(st)); if (p) for (let n = 1; n < p.length; n++) if (d(p[n][1]) <= n - 4 * k.a) { to = p[n][1]; break; } } if (to === u.i) return hold(k.i); const p = walkPlan(st, u, to != null ? (fl, i) => fl === 20 && i === to : (fl, i) => fl === 20 && dist(i, k.i) <= (k.vg ? 2 : 1) && !occupied(st, 20, i, u), all); return p.length ? faceTo(st, u, p, k.i) : hold(k.i); };
    const kt = K.find(k => k.w.kt), fight = K.some(k => !k.vg && k.a <= 1), nr = K.slice().sort((a, b) => d(a.i) - (a.w.kt ? 2 : 0) - d(b.i) + (b.w.kt ? 2 : 0))[0]; if (!nr) return post();
    if (!fight) { // 足音だけ：戸の内側で息をひそめ、すぐ前まで来たら飛び出す（勝の足音なら少し早く）
      const n = K.filter(k => d(k.i) <= (k.w.kt ? 4 : 2) && k.a <= 1).sort((a, b) => d(a.i) - d(b.i))[0]; return n ? go(n) : d(nr.i) <= 8 && u.i === Q[0] ? hold(nr.i) : post(); }
    if (kt && !kt.vg && (d(kt.i) <= 30)) { const ds = M.map(w => { const f = floodD(20, [w.i], 50); return [f.has(kt.i) ? f.get(kt.i) : 99, w.id]; }).sort((a, b) => a[0] - b[0] || a[1] - b[1]); if (ds.slice(0, 4).some(x => x[1] === u.id)) return go(kt); } // 勝へは近い4人まで。遠い人は潜んだまま待つ
    if (!nr.vg && d(nr.i) <= 9) return go(nr); return d(nr.i) <= 8 && u.i === Q[0] ? hold(nr.i) : post(); }
  // v925（ダルマさん 2027-01-01 12:04「実施」）：警護の AI の3つの直し。①先の2人が、勝の通る道の戸を開けて中を確かめ、勝は確かめていない戸の前へ出ない ②勝の3マス以内で音がしたら、1巡だけ止まって身をかわす（2巡続けては止まらない） ③襲われたら、離れた用心棒も戻って加勢する
  // spare＝急がずに使える巡。少なくなったら、戸を確かめずに歩く。見えない浪人・人数は使わない
  const kgSpare = (st, x) => turnMax(st) - st.turn - x / 3.5;
  function kgDoors(st) { const Z = new Set(st.deploy.mima), o = []; for (let i = 0; i < N; i++) if (inFl(20, i) && HXI[20][i].walk && kgOut(i) && [0, 1, 2, 3, 4, 5].some(d => { const j = NB[i * 6 + d]; return j >= 0 && !!stepTo(20, i, d) && SHO[20][i * 6 + d] && Z.has(j) && !kgOut(j) && !isOpen(20, i, j); })) o.push(i); return o; }
  // 確かめる戸の分担：勝の通る道のそばの、閉まった戸（8マス先まで）を、勝より前にいる用心棒が近い順に受け持つ。k＝勝が止まる所（道の何マス目の手前か）
  function kgJobs(st) { const m = st.units[0], R = { job: {}, k: 99 }; if (!alive(m)) return R; const X = floodD(20, st.exitC, 130), xd = w => X.get(w.i) ?? 130, x = xd(m), G = st.units.filter(w => w.side === 'tosa' && !w.kt && alive(w)), W = G.filter(w => xd(w) < x && x - xd(w) <= 9); if (kgSpare(st, x) <= 2 + 5 * Math.min(1, x / 95) /* 戸を確かめる時間は、道の始めで使いきらず、先の道にも残す */ || G.length < 2 || !W.length) return R;
    const q = bfsAv(st, m, kgEx(st), new Set([...Array(N).keys()].filter(i => inFl(20, i) && HXI[20][i].walk && !kgOut(i)).map(i => 20 * N + i))); if (!q) return R; const dr = kgDoors(st), L = []; for (const i of dr) for (let k = 1; k < Math.min(9, q.length); k++) if (dist(i, q[k][1]) <= 1) { L.push([k, i]); break; } L.sort((a, b) => a[0] - b[0] || a[1] - b[1]);
    const used = []; for (const [k, i] of L) { if (used.some(j => dist(i, j) <= 1)) continue; const w = W.filter(w => R.job[w.id] == null).sort((a, b) => dist(a.i, i) - dist(b.i, i) || a.id - b.id)[0]; if (!w) { R.k = Math.min(R.k, k); break; } R.job[w.id] = i; used.push(i); R.k = Math.min(R.k, k); } return R; }
  function kgNoise(st, m) { const V = visibleTo(st, 'tosa'), T = [m, ...st.units.filter(w => w.side === 'tosa' && !w.kt && alive(w) && dist(w.i, m.i) <= 4)], ds = l => Math.min(...T.map((w, k) => dist(w.i, l.i) + (k ? 1 : 0))); return st.units.filter(w => w.side === 'mima' && alive(w) && !V.has(w.id)).map(w => st.last['tosa' + w.id]).filter(l => l && l.t === st.turn - 1 && !l.gone && !l.cold && l.fl === 20 && ds(l) <= (l.vague ? 4 : 3)).sort((a, b) => ds(a) - ds(b))[0] || null; }
  function kgT(st, u) { const m = st.units[0], V = visibleTo(st, 'tosa'), F = st.units.filter(w => w.side === 'mima' && alive(w) && V.has(w.id)).sort((a, b) => dist(a.i, u.i) - dist(b.i, u.i)), D = floodD(20, [u.i], 12), dn = i => D.has(i) ? D.get(i) : 99, nd0 = F.length ? Math.min(...F.map(w => dn(w.i))) : 99, ex = kgEx(st), Q = kgMem(st, V); if (!u.kt && nd0 <= 3) return null;
    if (!u.kt && alive(m) && dist(u.i, m.i) <= 6) { const q = Q.filter(q => dn(q.i) <= 3).sort((a, b) => dn(a.i) - dn(b.i))[0]; if (q) { const p = faceTo(st, u, [], q.i); while (p.length < 4 && canAdd(st, u, p, { c: 'block' })) p.push({ c: 'block' }); return p.length ? p : [{ c: 'block' }]; } } // すぐ近くで見失った敵からは、背を向けない
    if (u.kt) F.push(...Q); const nd = F.length ? Math.min(...F.map(w => dn(w.i))) : 99;
    const av = w => new Set(st.units.filter(x => x !== w && !x.out && (x.side === 'tosa' || V.has(x.id))).map(x => 20 * N + x.i).concat([...Array(N).keys()].filter(i => inFl(20, i) && HXI[20][i].walk && !kgOut(i)).map(i => 20 * N + i)).filter(k => k !== 20 * N + w.i)), wk = (gl, a = av(u), mx) => { const p = walkPlan(st, u, gl, a, [], mx || 4); return p.length ? p : [{ c: 'wait' }]; }, G = st.units.filter(w => w.side === 'tosa' && !w.kt && alive(w));
    if (u.kt) { const X0 = floodD(20, st.exitC, 130), x0 = X0.get(u.i) ?? 130, back = F.every(w => (X0.get(w.i) ?? 130) > x0), late = x0 / 3.6 >= turnMax(st) - st.turn - 1; // 敵がみな後ろなら、止まらずに先へ行く。時間がなければ、供がいなくても行く
      if (back && (F.length ? nd > 1 : late)) { const p = kgMarch(st, u, ex, av(u), 4).filter(c => c.c !== 'wait'); return F.length && nd <= 2 && canAdd(st, u, [], { c: 'mikawa' }) ? [{ c: 'mikawa' }, ...p.slice(0, 3)] : p.length ? p : [{ c: 'block' }]; }
      const hold = F.length && !back && G.length && kgSpare(st, x0) > 1.5; // まだ間に合ううちは、無理に抜けず、戦う2人から離れて待つ
      if (hold && nd > 7) return faceTo(st, u, [], F[0].i).concat([{ c: 'block' }]);
      if (F.length && nd > 1 && !back && !hold) { const bad = new Set(F.flatMap(w => [w.i, ...[0, 1, 2, 3, 4, 5].map(d => NB[w.i * 6 + d])]).filter(i => i >= 0 && i !== u.i).concat(st.units.filter(w => w !== u && !w.out && (w.side === 'tosa' || V.has(w.id))).map(w => w.i)).map(i => 20 * N + i)), q = bfsAv(st, u, ex, bad); if (q && q.length <= x0 + 12) { const p = walkPlan(st, u, ex, bad, [], 4); if (p.length && p[0].c !== 'wait') return p; } } // 道を敵にふさがれたら、家の中を抜けてよけて行く
      if (F.length && nd <= (hold ? 7 : 5)) { const H = F.map(w => floodD(20, [w.i], 12)), X = floodD(20, st.exitC, 120), room = i => { let c = 0; for (const [j, a] of floodD(20, [i], 6)) if (H.every(h => (h.get(j) ?? 13) > a + 1)) c++; return Math.min(25, c); }, /* 敵より先に着けるマスの数（行き止まりは少ない） */ sc = i => 3 * Math.min(hold ? 8 : 6, ...H.map(h => h.has(i) ? h.get(i) : 12)) - (hold ? .05 : .5) * (X.get(i) ?? 99) - Math.min(4, ...G.map(w => dist(w.i, i))) + .2 * room(i); let b = null; for (const [i, n] of D) if (n <= 3 && !occupied(st, 20, i, u)) { const s = sc(i) - n * .1; if (!b || s > b[0]) b = [s, i]; }
        const p = b && b[1] !== u.i && nd > 1 ? walkPlan(st, u, (fl, i) => fl === 20 && i === b[1], new Set(st.units.filter(w => w !== u && !w.out).map(w => 20 * N + w.i).concat(F.map(w => 20 * N + w.i))), [], 3).filter(c => c.c !== 'wait') : []; if (!p.length) faceTo(st, u, p, F.slice().sort((x, y) => dn(x.i) - dn(y.i))[0].i);
        if (nd <= 2 && canAdd(st, u, [], { c: 'mikawa' })) { p.length = Math.min(3, p.length); p.unshift({ c: 'mikawa' }); } /* この巡の間ずっと効くので、はじめの手で構える */ for (const c of ['block', 'parry', 'block', 'parry']) if (canAdd(st, u, p, { c })) p.push({ c }); return p.length ? p : [{ c: 'wait' }]; }
      const X = floodD(20, st.exitC, 130), x = X.get(u.i) ?? 130, sp = kgSpare(st, x), nz = sp > 5 && (st.turn + 1) % 2 ? kgNoise(st, u) : null; if (nz && G.length) { const p = !nz.vague && dist(nz.i, u.i) <= 2 && canAdd(st, u, [], { c: 'mikawa' }) ? [{ c: 'mikawa' }] : []; /* 1ゲームに1回なので、2マス以内のはっきりした音だけ */ faceTo(st, u, p, nz.i); while (p.length < 4 && canAdd(st, u, p, { c: 'block' })) p.push({ c: 'block' }); return p.length ? p : [{ c: 'block' }]; }
      if (G.length > 2 && st.turn <= 2 && G.filter(w => (X.get(w.i) ?? 130) < x).length < 2) return [{ c: 'block' }, { c: 'block' }]; // 2人が前に出るまで待つ
      { const J = kgJobs(st), n = J.k - 1; if (n < 4) return n > 0 ? kgMarch(st, u, ex, av(u), n) : [{ c: 'block' }, { c: 'block' }]; } // 確かめていない戸の前へは出ない
      if (G.length && !G.some(w => (X.get(w.i) ?? 130) < x && x - X.get(w.i) <= 8)) return st.turn % 2 ? [{ c: 'block' }, { c: 'block' }] : kgMarch(st, u, ex, av(u), 2); return kgMarch(st, u, ex, av(u), 4); } // だれも前にいなければ、足を止めて待つ
    { const H = floodD(20, [m.i], 6), t = alive(m) && F.filter(w => H.has(w.i)).sort((a, b) => H.get(a.i) - H.get(b.i))[0]; if (t) { const p = kgMarch(st, u, (fl, i) => fl === 20 && dist(i, t.i) === 1 && !occupied(st, 20, i, u), new Set([...av(u)].filter(k => kgOut(k - 20 * N))), 4); return faceTo(st, u, p, t.i); } } // 襲われたら戻って加勢する
    if (alive(m)) { const X = floodD(20, st.exitC, 130), x = X.get(m.i) ?? 130, sp = kgSpare(st, x), nz = sp > 5 && (st.turn + 1) % 2 ? kgNoise(st, m) : null, xd = w => X.get(w.i) ?? 130, near = G.slice().sort((a, b) => dist(a.i, m.i) - dist(b.i, m.i) || a.id - b.id).slice(0, 2);
      if (nz && near.includes(u)) { const c = [...Array(N).keys()].filter(i => dist(i, m.i) === 1 && inFl(20, i) && HXI[20][i].walk && !!stepTo(20, m.i, dirTo(m.i, i)) && (i === u.i || !occupied(st, 20, i, u))).sort((a, b) => dist(a, nz.i) - dist(b, nz.i) || a - b), k = near.indexOf(u), to = c[Math.min(k, c.length - 1)]; const p = to == null || to === u.i ? [] : kgMarch(st, u, (fl, i) => fl === 20 && i === to, av(u), 3); faceTo(st, u, p.length && p[0].c !== 'block' ? p : (p.length = 0, p), nz.i); while (p.length < 4 && canAdd(st, u, p, { c: 'block' })) p.push({ c: 'block' }); return p.length ? p : [{ c: 'block' }]; }
      { const job = kgJobs(st).job;
        if (job[u.id] != null) { const to = job[u.id], p = u.i === to ? [] : kgMarch(st, u, (fl, i) => fl === 20 && i === to, av(u), 4).filter(c => c.c !== 'block'); if (applyPlan(st, u, p).i === to && canAdd(st, u, p, { c: 'open' })) p.push({ c: 'open' }); if (p.length < 4 && canAdd(st, u, p, { c: 'block' })) p.push({ c: 'block' }); return p.length ? p : [{ c: 'block' }]; } } }
    // 1人が勝の3マス先、次がすぐ前、残りがすぐ後ろ。始めは以蔵が先頭、あとは前にいる順
    const X = floodD(20, st.exitC, 130), xd = w => X.get(w.i) ?? 130, L = st.turn <= 2 ? G : G.slice().sort((a, b) => xd(a) - xd(b) || a.id - b.id), rk = L.indexOf(u), ld = xd(m) - xd(u), n = Math.min(4, 4 + (L.length > 2 && L.every(w => xd(w) < xd(m)) ? [5, 3, 1] : [3, 1, -1])[rk] - ld); /* 3人とも前に出ていたら、その形のまま歩く（1人が遅れて勝の道をふさがない） */ if (!alive(m)) return null;
    if (ld < -4) { const p = kgMarch(st, u, (fl, i) => fl === 20 && dist(i, m.i) <= 1, av(u), 4); return p; } if (n <= 0) return [{ c: 'block' }]; const sd = [L2I('D8'), L2I('D2'), L2I('E8')][rk]; if (xd(u) <= 6) return u.i === sd ? [{ c: 'block' }] : kgMarch(st, u, (fl, i) => fl === 20 && i === sd, new Set([...av(u), ...st.exitC.map(i => 20 * N + i)]), 4); /* 宿の口をふさがない */ return kgMarch(st, u, ex, av(u), n); }
  // 勝より後ろ（同じ所も）の用心棒が、勝の横を抜いて前へ出られるか
  function kgPass(st, u, m) { if (u.kt || !alive(m) || dist(u.i, m.i) > 3) return false; const X = floodD(20, st.exitC, 130), x = X.get(m.i) ?? 130; if ((X.get(u.i) ?? 130) < x) return false; const q = bfsAv(st, u, (fl, i) => fl === 20 && (X.get(i) ?? 130) < x - 1, new Set([20 * N + m.i, ...[...Array(N).keys()].filter(i => inFl(20, i) && HXI[20][i].walk && !kgOut(i)).map(i => 20 * N + i)])); return !!q && q.length <= 8; }
  // 列で歩く：味方は動くものとして道を決める（つかえたら、その手は待って次の手で進む）
  function kgMarch(st, u, gl, a, n) { const s1 = Object.assign({}, st, { units: st.units.map(w => w !== u && w.side === u.side && !w.out ? Object.assign({}, w, { out: true, esc: true }) : w) }), b = new Set(a); { const m = st.units[0]; if (kgPass(st, u, m)) b.add(20 * N + m.i); } for (const w of st.units) if (w !== u && w.side === u.side && !w.out && !(w.kt && kgPass(st, u, w))) b.delete(20 * N + w.i); const p = walkPlan(s1, u, gl, b, [], 4); let k = 0; const q = []; for (const c of p) { if (c.c === 'fwd' && ++k > n) break; q.push(c); } return q.length ? q : [{ c: 'block' }]; }
  // v932：勝のすぐ近く（歩いて2マス以内。見えている・前の巡に見た・はっきり聞こえた）に浪人がいたら、はじめの手で身をかわす（1ゲームに1回・その巡の間ずっと効く）。手ごわい AI が札を探したあとにも通す
  function kgCover(st, p) { const u = st.units[0]; if (!alive(u) || p.some(a => a.c === 'mikawa') || !canAdd(st, u, [], { c: 'mikawa' })) return p; const V = visibleTo(st, 'tosa'), D = new Set([...floodD(20, [u.i], 2)].map(x => x[0])), e = applyPlan(st, u, p).i, D2 = new Set([...floodD(20, [e], 1)].map(x => x[0])), F = st.units.filter(w => w.side === 'mima' && alive(w)); const T = F.filter(w => V.has(w.id)).map(w => w.i).concat(kgMem(st, V).map(q => q.i), F.filter(w => !V.has(w.id)).map(w => st.last['tosa' + w.id]).filter(l => l && l.t === st.turn - 1 && !l.gone && !l.cold && !l.vague && l.fl === 20).map(l => l.i));
    if (!T.some(i => D.has(i) || D2.has(i))) return p; const q = [{ c: 'mikawa' }]; for (const a of p) { if (q.length >= 4 || !canAdd(st, u, q, a)) break; q.push(a); } return q; }
  function kgPlan(st, u) { return !st.kg || !alive(u) ? null : u.side === 'mima' ? kgM(st, u) : u.kt ? kgCover(st, kgT(st, u) || [{ c: 'block' }]) : kgT(st, u); }
  const KK_HOOD = { name: '頭巾の男', short: '頭巾の男', pic: null, atk: 5, def: 4, mor: 6, life: 6, sp: undefined };
  const KK_HORI = { name: '堀辰之助', short: '堀', pic: 'rs68', atk: 5, def: 4, mor: 6, life: 6 }, KK_YAMA = { name: '大和屋庄兵衛', short: '大和屋', pic: 'rs93', atk: 2, def: 2, mor: 4, life: 4 };
  // 始める前に決めたことを盤に入れる。用心棒 {wt, fake, by, am}・浪士 {dbl, hide, am}。きまりに合わなければ false
  function kkSet(st, sd, p) { const K = st.kk, U = st.units; if (!K || !p) return false; const am = {}; for (const [id, nm] of Object.entries(p.am || {})) if (nm) { const u = U[id]; if (!u || +id > 7 || u.side !== sd || KK_SHOP[nm] !== sd || (sd === 'tosa' ? +id === p.wt : +id === 7 && p.dbl)) return false; am[id] = nm; } if (Object.keys(am).length > KK_AM) return false;
    if (sd === 'tosa') { if (!(p.wt >= 0 && p.wt <= 3) || (p.fake && (p.by === p.wt || !(p.by >= 0 && p.by <= 3)))) return false; K.wt = p.wt; K.fake = p.fake ? 1 : 0; K.key = { by: p.fake ? p.by : p.wt, at: null }; K.fk = p.fake ? { by: p.wt, at: null } : null; }
    else { if (KK_SHOP[p.hide] !== 'mima') return false; K.dbl = p.dbl ? 1 : 0; K.hide = p.hide; const h = U[8], o = U[7]; for (const u of [h, o]) for (const k of ['yt', 'npc', 'hd', 'tru']) delete u[k];
      Object.assign(h, KK_HOOD, { hd: 1, tru: Object.assign({}, p.dbl ? KK_HORI : KK_YAMA), armed: false, saya: true, stance: 'なし' }); if (!p.dbl) h.yt = 1;
      Object.assign(o, p.dbl ? KK_YAMA : KK_HORI, { armed: false, saya: !p.dbl, stance: 'なし' }); if (p.dbl) { o.yt = 1; o.npc = true; } }
    for (const k of Object.keys(K.am)) if (U[k].side === sd) delete K.am[k]; Object.assign(K.am, am);
    for (const u of U) if (u.side === sd) { const Z = kkZone(st, u); if (Z.includes(u.i) && !U.some(w => w !== u && w.i === u.i)) continue; const c0 = (sd === 'tosa' ? 23 : 41) * COLS + 15, fr = 31 * COLS + 15, L = Z.filter(i => !U.some(w => w !== u && w.i === i)); u.i = L.sort((a, b) => K.am[u.id] || u.yt && !u.hd ? dist(a, fr) - dist(b, fr) || a - b : dist(a, c0) - dist(b, c0) || a - b)[u.yt && !u.hd ? L.length >> 1 : 0]; u.dir = angVert(u.i, fr); }
    return true; }
  const kkGet = (st, sd) => { const K = st.kk, am = {}; for (const [k, v] of Object.entries(K.am)) if (st.units[k].side === sd) am[k] = v; return sd === 'tosa' ? { wt: K.wt, fake: K.fake, by: K.key.by, am } : { dbl: K.dbl, hide: K.hide, am }; };
  // AI の側の決め方（種から）
  function kkAuto(st, sd, R) { const r = n => Math.floor(R() * n), am = {}, S = Object.keys(KK_SHOP).filter(k => KK_SHOP[k] === sd); let p;
    if (sd === 'tosa') { const wt = [1, 1, 3, 2, 0][r(5)], fake = R() < .55 ? 1 : 0, by = [0, 1, 2, 3].filter(k => k !== wt)[r(3)]; p = { wt, fake, by }; } else p = { dbl: R() < .5 ? 1 : 0, hide: S[r(2)] };
    const L = (sd === 'tosa' ? [1, 2, 3].filter(k => k !== p.wt) : [5, 6].concat(p.dbl ? [] : [7])), n = [1, 1, 2][r(3)]; for (let k = 0; k < n && L.length; k++) am[L.splice(r(L.length), 1)[0]] = S[r(2)]; p.am = am; kkSet(st, sd, p);
    const used = new Set(st.units.filter(u => u.side !== sd).map(u => u.i)); for (const u of st.units) if (u.side === sd) { const Z = kkZone(st, u), sh = kkShopAt(Z[0]), fr = 31 * COLS + 15, d = i => dist(i, fr); let C = Z.filter(i => !used.has(i)); if (!u.yt || u.hd) { const m = Math.min(...C.map(d)); C = C.filter(i => d(i) <= m + (sh ? 3 : 5)); } u.i = C[r(C.length)]; used.add(u.i); u.dir = angVert(u.i, fr); } }
  const kkSnap = K => ({ al: K.al, xch: K.xch, got: K.got, wt: K.wt, fol: K.fol, key: Object.assign({}, K.key), fk: K.fk ? Object.assign({}, K.fk) : null });
  const kkMine = (st, sd) => [st.kk.key, st.kk.fk].filter(k => k && k.by != null && st.units[k.by].side === sd), kkKeys = st => [st.kk.key, st.kk.fk].filter(Boolean);
  // 相手（クロード）に渡してよい物だけ
  function kkMask(st, cl) { const K = JSON.parse(JSON.stringify(st.kk)); delete K.md; for (const id of Object.keys(K.am)) if (st.units[id].side !== cl) delete K.am[id]; if (cl === 'tosa') { if (st.units[8].hd) { delete K.dbl; delete K.hide; } return K; }
    if (!K.al && !(K.key.chk || (K.fk && K.fk.chk))) { const h = [K.key, K.fk].find(k => k && k.hand); delete K.fake; K.key = h ? { by: h.by, at: null, hand: 1 } : { by: K.wt, at: null }; K.fk = null; return K; } // どちらの鍵かは、確かめるまで分からない
    for (const k of [K.key, K.fk]) if (k && k.by != null && st.units[k.by].side !== cl) k.by = null; return K; }
  // 約束の間に入ってよいマス：通りにいる人は通りだけ、店にいる人はその店の中だけ
  const kkIn = (st, u, n, j) => !!(st.kk.al || n.nk) || (HXI[11][u.i].area === 'street' ? HXI[11][j].area === 'street' : kkShopAt(j) === kkShopAt(u.i));
  const kkFace = (a, b) => dist(a.i, b.i) === 1 && cutOK(11, a.i, b.i) && frontArc(a, b);
  function kkCan(st, u, n, a) { const K = st.kk, open = K.al || n.nk, c = a.c, h = st.units[8];
    if (u.npc) return c === 'wait'; if (u.yt && (c === 'nuku' || CARDS[c].k === 'atk')) return false;
    if (c === 'nuku') return !!u.saya && !n.armed; if (c === 'kae') return !open && !K.xch && (u.id === K.wt || u === h);
    if (c === 'tashi') { if (open) return false; if (u.side === 'tosa') return !!h.hd && kkFace(n, h); const k = kkMine(st, 'mima').find(k => k.by === u.id && k.hand && !k.chk); return !!k; }
    if (c === 'kagi') return !!open && kkKeys(st).some(k => k.at != null && dist(k.at, n.i) <= 1);
    if (c === 'tsure') { const y = st.units.find(w => w.yt); return !!open && !!y && !y.hd && y.fl === n.fl && dist(y.i, n.i) <= 1 && cutOK(11, n.i, y.i) && !(K.fol != null && alive(st.units[K.fol])); }
    if (c === 'run' && (!open || K.fol === u.id)) return false;
    if (open) return true; if (u === h && K.xch) return ['wait', 'tr', 'tl', 'about'].includes(c);
    return ['fwd', 'back', 'stepr', 'stepl', 'tr', 'tl', 'about', 'wait'].includes(c) || c === 'shikomi' && !!u.saya; }
  function kkShow(u) { if (!u.hd) return; u.hd = 0; const d = u.life - u.mor; Object.assign(u, u.tru); u.life = u.mor + d; if (u.yt) { u.saya = false; u.npc = true; } }
  // 約束が破れた。sd＝先に抜いた側
  function kkBreak(st, u, why, seg, say) { const K = st.kk, h = st.units[8], q = st.units; if (K.al) return; K.al = 1; K.t0 = st.turn; K.why = why; K.fst = u ? { sd: u.side, t: st.turn, seg, used: 0 } : null; const was = h.hd;
    if (h.yt) { const hd0 = h.hd; kkShow(h); h.npc = true; h.saya = false; if (K.xch) { h.side = 'tosa'; K.fol = alive(q[K.got]) ? K.got : null; } if (hd0) why += '頭巾の下は大和屋だった'; } else if (was) { kkShow(h); why += '頭巾の男は、身代わりの堀だった'; }
    say(why, seg, 'take', { type: 'kk', k: 'break', u: u ? u.id : null, sd: u ? u.side : null });
    for (const w of q) if (alive(w) && w.saya && !w.yt && w !== u) { const L = w.queue || [], n = L.findIndex(a => a.c === 'nuku' || a.c === 'shikomi'); w.queue = n >= 0 ? L.slice(n) : [{ c: 'nuku', prog: 0, tt: 1 }]; } } // まだの人は、次の手でひとりでに抜く
  function kkDraw(st, u, seg, say) { const K = st.kk; u.saya = false; u.armed = true; u.stance = '中段';
    if (!K.al) kkBreak(st, u, `${u.name}が刀を抜いた。約束は破れた！`, seg, say); else { if (K.fst && K.fst.sd !== u.side && K.fst.t === st.turn && K.fst.seg === seg && !K.fst.used) { K.fst.used = 1; say(`${u.name}もほとんど同時に抜いた`, seg, 'take'); } else say(`${u.name}が刀を抜いた`, seg, 'take'); } }
  function kkAct(st, u, a, seg, say) { const K = st.kk, h = st.units[8], w = st.units[K.wt]; if (!kkCan(st, u, u, a)) { if (a.c !== 'nuku') say(`${u.name}の「${CARDS[a.c].n}」は間が合わなかった`, seg, 'info'); return; }
    if (a.c === 'nuku') return kkDraw(st, u, seg, say);
    if (a.c === 'kae') { u.kae = st.turn; const o = u === h ? w : h; if (!(o.kae === st.turn && alive(o) && kkFace(u, o) && kkFace(o, u))) { say(u === h ? '頭巾の男が前へ押し出された' : `${u.name}が鍵を差し出した`, seg, 'info', { type: 'kk', k: 'ask', u: u.id }); return; }
      const k = K.fk || K.key, r = st.units.filter(x => x.side === 'mima' && x !== h && !x.yt && alive(x)).sort((x, y) => (K.am[x.id] ? 1 : 0) - (K.am[y.id] ? 1 : 0) || dist(x.i, h.i) - dist(y.i, h.i) || x.id - y.id)[0]; if (!r) return;
      k.by = r.id; k.hand = 1; K.xch = 1; K.xt = st.turn; K.got = w.id; if (h.yt) h.npc = true; say(`取り替えが済んだ。鍵は${r.name}の手に、${h.name}は${w.name}のもとへ`, seg, 'see', { type: 'kk', k: 'kae', u: w.id }); return; }
    if (a.c === 'tashi') { if (u.side === 'tosa') { if (!h.yt) return kkBreak(st, null, `${u.name}が頭巾を取った。にせ物だ！約束は破れた！`, seg, say); const np = h.npc; kkShow(h); h.npc = np; h.saya = true; say(`${u.name}が頭巾の下を見た。まちがいなく大和屋だ`, seg, 'see', { type: 'kk', k: 'ok', u: u.id }); return; }
      const k = kkMine(st, 'mima').find(k => k.by === u.id && k.hand && !k.chk); k.chk = 1; if (k === K.fk) return kkBreak(st, null, `${u.name}が鍵を確かめた。にせ物だ！約束は破れた！`, seg, say); say(`${u.name}が鍵を確かめた。本物だ`, seg, 'see', { type: 'kk', k: 'ok', u: u.id }); return; }
    if (a.c === 'kagi') { const k = kkKeys(st).find(k => k.at != null && dist(k.at, u.i) <= 1); k.at = null; k.by = u.id; say(`${u.name}が${k === K.fk && k.chk ? 'にせの' : ''}鍵を拾った`, seg, 'see', { type: 'kk', k: 'kagi', u: u.id }); return; }
    if (a.c === 'tsure') { const y = st.units.find(x => x.yt); K.fol = u.id; y.side = u.side; say(`${u.name}が大和屋を連れて行く`, seg, 'see', { type: 'kk', k: 'tsure', u: u.id }); } }
  // 手の終わり：鍵が落ちる・大和屋（と、渡された頭巾の男）がついて来る・逃げ込む
  function kkSeg(st, seg, say) { const K = st.kk, U = st.units; for (const k of kkKeys(st)) if (k.by != null && U[k.by].out) { k.at = U[k.by].i; const n = U[k.by].name; k.by = null; if (!(k === K.fk && k.chk)) say(`${n}の持っていた鍵が落ちた`, seg, 'drop', { type: 'kk', k: 'drop', i: k.at }); }
    if (K.fol != null && !alive(U[K.fol])) K.fol = null;
    const y = K.al ? U.find(u => u.yt) : K.xch ? U[8] : null; if (!y || !alive(y)) return; const L = K.al ? K.fol : K.got, av = new Set(U.filter(w => w !== y && alive(w)).map(w => 11 * N + w.i));
    const go = g => { const p = bfsAv(st, y, g, av); if (!p || p.length < 2 || p[1][0] !== 11) return; const j = p[1][1]; openShoji(st, 11, y.i, j); y.dir = angVert(y.i, j); y.i = j; };
    if (L != null) { if (dist(y.i, U[L].i) > 1) go((f, i) => f === 11 && dist(i, U[L].i) === 1); return; }
    if (kkShopAt(y.i) || seg % 2) return; go((f, i) => f === 11 && !!kkShopAt(i)); const s = kkShopAt(y.i); if (s) say(`大和屋は${s}へ逃げ込んだ`, seg, 'see', { type: 'kk', k: 'nige', i: y.i }); }
  // ---- AI（両方の側） ----
  const kkH = (st, n) => { let x = ((st.seed || 0) * 2654435761 + n * 40503) >>> 0; x ^= x >>> 15; x = Math.imul(x, 2246822519) >>> 0; x ^= x >>> 13; return (x >>> 0) % 100; };
  const KKM = [31 * COLS + 15, 32 * COLS + 15]; // 出会う所：渡し役・頭巾の男
  // この巡に、こちらから斬りかかるか。相手の側の秘密は見ない
  function kkBet(st, sd) { const K = st.kk, U = st.units, ot = sd === 'tosa' ? 1 : 2, t = st.turn, near = U.some(a => a.side === sd && !a.yt && !K.am[a.id] && alive(a) && U.some(b => b.side !== sd && !b.yt && alive(b) && dist(a.i, b.i) <= 3)); if (!near && !K.xch) return false;
    if (!K.xch) return t >= 3 && kkH(st, ot) < 35 && (t >= 5 || kkFace(U[K.wt], U[8])) || t >= KK_MAX - 1 && kkH(st, ot + 10) < 60;
    if (sd === 'tosa') return !K.fake; // にせの鍵を渡したなら、黙って北へ。本物を渡したなら、取り返す
    return !!(K.key.chk || (K.dbl && t > K.xt && kkH(st, 20 + t) < 50)); }
  const kkStand = (st, u, p, i) => { if (i != null) faceTo(st, u, p, i); while (p.length < 4 && canAdd(st, u, p, { c: 'wait' })) p.push({ c: 'wait' }); return p.length ? p : [{ c: 'wait' }]; };
  function kkPlan(st, u) { if (!st.kk || !alive(u)) return null; if (u.fl !== 11) return [{ c: 'wait' }]; const K = st.kk, U = st.units; if (u.npc) return [{ c: 'wait' }]; const free = i => !occupied(st, 11, i, u), sd = u.side;
    const arm = al => { const c = Object.assign({}, st, { kk: Object.assign({}, K, { al: 1 }) }); c.units = U.map(w => w === u ? Object.assign({}, w, { armed: true, saya: false, hd: 0, stance: '中段', delay: (w.delay || 0) + 1 }) : w); const R = rng(((st.seed || 0) + st.turn * 97 + u.id * 13) >>> 0), p = (aiSmart(c, c.units[u.id], R) || []).filter(a => a.c !== 'nuku'), o = [{ c: 'nuku' }]; if (!canAdd(st, u, [], o[0])) return [{ c: 'wait' }]; for (const a of p) { if (!canAdd(st, u, o, a)) break; o.push(a); } return o; };
    if (!K.al) { const h = U[8], w = U[K.wt], me = sd === 'tosa' ? w : h, op = sd === 'tosa' ? h : w, m = KKM[sd === 'tosa' ? 0 : 1];
      if (kkBet(st, sd)) return u.yt ? kkStand(st, u, [], op.i) : arm();
      if (K.am[u.id]) return kkStand(st, u, [], KKM[0]);
      if (u === me && !K.xch) { const seen = visibleTo(st, sd).has(op.id), late = seen && dist(op.i, u.i) <= 4 && op.i !== KKM[sd === 'tosa' ? 1 : 0] && st.turn >= 3, p = kkFace(u, op) ? [] : late ? chWalk(st, u, (f, i) => f === 11 && dist(i, op.i) === 1 && free(i)) : u.i === m ? [] : chWalk(st, u, (f, i) => f === 11 && i === m), s = applyPlan(st, u, p), e = Object.assign({}, u, { i: s.i }); while (p.length && p[p.length - 1].c === 'wait') p.pop();
        if (dist(e.i, op.i) === 1 || e.i === m) faceTo(st, u, p, dist(e.i, op.i) === 1 ? op.i : KKM[sd === 'tosa' ? 1 : 0]);
        if (sd === 'tosa' && h.hd && !K.fake && kkH(st, 3) < 50 && canAdd(st, u, p, { c: 'tashi' })) { p.push({ c: 'tashi' }); return p; }
        if (dist(e.i, op.i) <= 1 && canAdd(st, u, p, { c: 'kae' })) p.push({ c: 'kae' }); return kkStand(st, u, p); }
      if (u === h) return kkStand(st, u, []); // 渡されたあとの身代わりは、時を待つ
      if (sd === 'mima' && canAdd(st, u, [], { c: 'tashi' })) return kkStand(st, u, [{ c: 'tashi' }]);
      if (sd === 'tosa' && K.xch) { if (u === w && h.hd && st.turn >= K.xt + 2 && dist(h.i, u.i) === 1) { const p = faceTo(st, u, [], h.i); if (canAdd(st, u, p, { c: 'tashi' })) return kkStand(st, u, p.concat([{ c: 'tashi' }])); } return kkStand(st, u, chWalk(st, u, (f, i) => f === 11 && kkExit('tosa', i) && free(i))); }
      const L = U.filter(x => x.side === sd && x !== me && !x.yt && !K.am[x.id] && alive(x)), k = L.indexOf(u), s = sd === 'tosa' ? -1 : 1, g = m + s * COLS * [2, 2, 3][k % 3] + [-1, 1, 0][k % 3] * 2, p = u.i === g ? [] : chWalk(st, u, (f, i) => f === 11 && (i === g || dist(i, g) <= 1 && free(i))); while (p.length && p[p.length - 1].c === 'wait') p.pop(); return kkStand(st, u, p, op.i); }
    if (u.saya) return arm();
    // 斬り合い
    const V = visibleTo(st, sd), M = U.filter(w => w.side === sd && !w.yt && alive(w)), F = U.filter(w => w.side !== sd && !w.yt && alive(w) && V.has(w.id)).sort((a, b) => dist(a.i, u.i) - dist(b.i, u.i) || a.id - b.id), n = F[0], nd = n ? dist(n.i, u.i) : 99, y = U.find(w => w.yt), yf = K.fol == null, drop = kkKeys(st).find(k => k.at != null && !(k === K.fk && k.chk)), ours = sd === 'tosa' ? K.key.by != null && U[K.key.by].side === sd : kkMine(st, sd).some(k => !(k === K.fk && k.chk));
    const av = new Set(U.filter(w => w !== u && alive(w)).map(w => 11 * N + w.i)), ok = p => p && p.some(a => a.c !== 'wait') ? p : null, by = (i, X = M) => X.slice().sort((a, b) => dist(a.i, i) - dist(b.i, i) || a.id - b.id)[0], to = (i, r) => ok(chWalk(st, u, (f, j) => f === 11 && dist(j, i) <= r && free(j), av));
    if (nd > 1 || (n && n.saya)) { for (const c of ['tsure', 'kagi']) if (canAdd(st, u, [], { c })) { const p = [{ c }]; if (c === 'kagi' || ours) return kkStand(st, u, p, n && n.i); return kkStand(st, u, p, n && n.i); } }
    if (!yf && U[K.fol].side !== sd && dist(U[K.fol].i, u.i) === 1) { const p = faceTo(st, u, [], U[K.fol].i); if (canAdd(st, u, p, { c: 'tobasu' })) return kkStand(st, u, p.concat([{ c: 'tobasu', aim: K.fol }])); } // v874：大和屋を連れた敵を引きはがす
    if (K.fol === u.id) { if (nd <= 1) return null; if (!kkExit(sd, u.i)) { const p = ok(chWalk(st, u, (f, i) => f === 11 && kkExit(sd, i) && free(i), av)); if (p) return p; } return kkStand(st, u, [], n ? n.i : KKM[0]); }
    if (nd <= 2) return null;
    if (drop && by(drop.at) === u) { const p = to(drop.at, 1); if (p) return p; }
    if (y && yf && by(y.i, M.filter(w => !drop || w !== by(drop.at))) === u) { const p = to(y.i, 1); if (p) return p; }
    if (!yf && U[K.fol].side !== sd) { const e = U[K.fol], l = V.has(e.id) || V.has(y.id) ? e : st.last[sd + e.id]; if (l && l.i >= 0) { const p = to(l.i, 1); if (p) return p; } }
    if (n) return nd <= 4 ? null : to(n.i, 2);
    const kn = U.filter(w => w.side !== sd && !w.yt && alive(w)).map(w => st.last[sd + w.id]).filter(l => l && !l.gone && !l.cold && l.fl === 11 && l.i >= 0).sort((a, b) => dist(a.i, u.i) - dist(b.i, u.i))[0]; if (kn) { const p = to(kn.i, 1); if (p) return p; }
    if (!yf && U[K.fol].side === sd) { const p = dist(U[K.fol].i, u.i) > 3 ? to(U[K.fol].i, 2) : null; if (p) return p; return kkStand(st, u, [], KKM[0]); }
    const g = (sd === 'tosa' ? 40 : 22) * COLS + 15; return to(g, 2) || kkStand(st, u, [], g); }
  const AR_EAR = 8; // 戸の音に客が気づく距離
  const fill = (st, u, p) => { while (p.length < 4 && canAdd(st, u, p, { c: 'wait' })) p.push({ c: 'wait' }); return p.length ? p : [{ c: 'wait' }]; };
  function arPlan(st, u, R) { if (st.kind !== 'aratame' || !alive(u)) return null; if (u.fl < 0) return [{ c: 'wait' }]; return u.kyaku ? u.npc ? npcPlan(st, u) : arMob(st, u, R) : arMima(st, u); }
  // 長州の側（v861）：間者もただの客も似た動き方をして、見分けをつけさせない。気づいたあと、暗がりをうろつき、新選組の横や背後へ寄る。間者は、寄った所で隠し刀を抜く
  // v866（ダルマさん 2026-12-30 09:18「実施」。対局 20261230-091643：たった1人の間者がうろついて襖を開け、永倉の正面に出て3巡で倒れた）：
  // ①客は自分から襖・戸を開けない ②間者は、巡の終わりに新選組の正面1マス先に残らない。よけられなければ隠し刀を構えて終える（顔を見られる直前に抜く） ③間者が1人だけなら、横か背後が取れるとき・相手がほかの客を見ているときだけ寄る
  function arMob(st, u, R) { const V = visibleTo(st, 'tosa'), W = st.units.filter(w => !w.kyaku && alive(w) && w.fl === u.fl && V.has(w.id)).sort((a, b) => dist(a.i, u.i) - dist(b.i, u.i) || a.id - b.id), f = W.filter(w => w.koe)[0] || W[0], d = f ? dist(f.i, u.i) : 99, by = W.filter(w => dist(w.i, u.i) === 1 && cutOK(u.fl, u.i, w.i)).sort((a, b) => (b.koe || 0) - (a.koe || 0))[0];
    if (u.rev) return u.armed ? null : u.fukuro ? [{ c: 'take' }] : npcPlan(st, u);
    if (!st.ar.al) return [{ c: 'wait' }];
    const pos = p => applyPlan(st, u, p), shut = p => (pos(p).op || []).length > 0, seen = i => W.some(w => dist(w.i, i) === 1 && cutOK(u.fl, w.i, i) && frontArc(w, { fl: u.fl, i })), free = i => arIn(i) && !occupied(st, u.fl, i, u), lone = u.spy && st.units.filter(w => w.spy && alive(w)).length === 1;
    const go = (goal, max) => { if (goal(u.fl, u.i)) return []; const p = walkPlan(st, u, goal, null, [], max), s = p.length && pos(p); return s && goal(s.fl, s.i) && !shut(p) ? p : null; };
    // 見えている敵と、近ごろ音で場所の分かった敵が、4マス以内にいるか
    const near4 = i => W.some(w => dist(w.i, i) <= 4) || st.units.some(w => { const l = !w.kyaku && alive(w) && st.last['tosa' + w.id]; return l && !l.vague && l.i >= 0 && l.fl === u.fl && st.turn - l.t <= 2 && dist(l.i, i) <= 4; });
    // v869：ときどき、近くの新選組に背を向ける（間者もただの客も同じ。後ろ向きなら顔を見られない）
    const away = p => { if (!f) return; for (let n = 0; n < 2; n++) { const s = pos(p); if (dist(s.i, f.i) > 3 || zoneOf(s, f.i) === '背後') return; const r = relA(s.i, s.dir, f.i), c = { c: Math.abs(r) <= 30.5 ? 'about' : r > 0 ? 'tl' : 'tr' }; if (!canAdd(st, u, p, c)) return; p.push(c); } };
    const end = (p, back) => { if (seen(pos(p).i) && (u.spy || R() < .4)) { const q = go((fl, i) => fl === u.fl && free(i) && !seen(i), 2); if (q) p = q; } while (p.length && p[p.length - 1].c === 'wait') p.pop(); if (back && f && dist(pos(p).i, f.i) <= 3 && R() < .35) away(p); if (!u.spy) return fill(st, u, p); const i = pos(p).i;
      if (near4(i) && (seen(i) || R() < .8)) { if (seen(i)) while (p.length && !canAdd(st, u, p, { c: 'kakushi' })) p.pop(); if (canAdd(st, u, p, { c: 'kakushi' })) p.push({ c: 'kakushi' }); } return fill(st, u, p); };
    const hide = p => { if (!canAdd(st, u, p, { c: 'kakushi' })) return null; p.push({ c: 'kakushi' }); for (const a of [{ c: 'cut', t: '胴' }, { c: 'thrust' }]) if (canAdd(st, u, p, a)) { p.push(a); break; } return fill(st, u, p); };
    if (u.spy && by) { const back = zoneOf(by, u.i) !== '正面', mates = st.units.filter(w => w !== u && w.kyaku && alive(w) && dist(w.i, by.i) === 1).length;
      if (!back) { const q = go((fl, i) => fl === by.fl && free(i) && dist(i, by.i) === 1 && zoneOf(by, i) !== '正面' && cutOK(fl, i, by.i), 2); if (q && q.length && R() < .7) { const p = hide(faceTo(st, u, q, by.i)); if (p) return p; } } // 正面からは受けられるので、横へ回って抜く
      if (R() < (back ? lone ? .95 : .85 : by.koe ? .6 : .25) + mates * .1) { const p = hide(faceTo(st, u, [], by.i)); if (p) return p; } }
    const bold = .3 + rng((st.seed * 13 + u.id * 101 + 7) >>> 0)() * .45, busy = f && (zoneOf(f, u.i) !== '正面' || st.units.some(w => w !== u && w.kyaku && !w.npc && alive(w) && dist(w.i, f.i) === 1 && frontArc(f, w)));
    if (f && d <= 1 && R() < .5) return end(faceTo(st, u, [], f.i));
    if (f && d > 1 && (!lone || busy) && R() < (lone ? .8 : bold)) { const p = walkPlan(st, u, (fl, i) => fl === f.fl && arIn(i) && dist(i, f.i) === 1 && zoneOf(f, i) !== '正面' && !occupied(st, fl, i, u), null, [], 3); if (p.length && !shut(p)) { const s = pos(p); if (dist(s.i, f.i) === 1) faceTo(st, u, p, f.i); return end(p); } }
    if (R() < .5) { const p = []; for (let n = 0; n < 2; n++) { const c = [{ c: 'tl' }, { c: 'tr' }, { c: 'fwd', s: 'l' }, { c: 'fwd', s: 'r' }, { c: 'back', s: 'l' }][Math.floor(R() * 5)], s1 = canAdd(st, u, p, c) && pos(p.concat([c])); if (s1 && !(s1.op || []).length && !occupied(st, s1.fl, s1.i, u)) p.push(c); } if (p.length) return end(p, 1); }
    return end([], 1); }
  // 新選組の側：見えている客・最後に見た客だけで考える（だれが間者かは、正体が分かるまで見ない）
  // 残りの手：近くにまだ顔を見ていない客か間者がいれば、鎬で受けて構える（隠し刀は胴なので止まる）
  function arWard(st, u, p) { const s = applyPlan(st, u, p); if (st.units.some(w => w.kyaku && alive(w) && !arFree(w) && w.fl === s.fl && dist(w.i, s.i) <= 2)) while (p.length < 4 && canAdd(st, u, p, { c: 'block' })) p.push({ c: 'block' }); return fill(st, u, p); }
  function arMima(st, u) { const V = visibleTo(st, 'mima'), dk = w => arDim(st, w.id), K = st.units.filter(w => w.kyaku && alive(w) && (dk(w) || !arFree(w))).map(w => { if (V.has(w.id)) return { w, i: w.i, v: 1 }; const l = st.last['mima' + w.id]; return l && !l.gone && !l.cold && !l.vague && l.i >= 0 && l.fl === u.fl ? { w, i: l.i, v: 0 } : null; }).filter(Boolean);
    const T = K.filter(k => k.w.rev && k.w.spy), Q = K.filter(k => !T.includes(k)), D = floodD(u.fl, [u.i], 60), go = k => D.has(k.i) ? D.get(k.i) : 99, me = [], by = Q.filter(k => k.v && dist(k.i, u.i) === 1 && cutOK(u.fl, u.i, k.i));
    const t = T.filter(k => k.v).sort((a, b) => go(a) - go(b))[0];
    if (t && (go(t) <= 2 || (!by.length && go(t) <= 5))) return null; // 抜いた間者との斬り合いは、ふつうの AI
    const near2 = Q.filter(k => k.v && dist(k.i, u.i) <= 2).length, mate = st.units.find(w => w.koe && w !== u && alive(w));
    { const C = mate && floodD(4, [L2I('C22')], 60), far = w => C.has(w.i) ? C.get(w.i) : 99; if (mate && !T.length && !by.length && dist(mate.i, u.i) > 2 && far(u) < far(mate) && far(u) <= 6) return arWard(st, u, []); } // v862：1人で飛び込まず、相方が追いつくのを待つ
    if (u.koe && !(u.spUsed || {}).ugokuna && st.ar.al && (by.length >= 2 || near2 >= 3) && canAdd(st, u, me, { c: 'ugokuna' })) me.push({ c: 'ugokuna' }); // 囲まれたら、声で止める
    // 近い客から。すぐそばの客を先に正面へ。相方のほうが近い客は、相方に任せる
    const MD = mate ? floodD(mate.fl, [mate.i], 60) : null, val = k => go(k) * 2 + (dist(k.i, u.i) === 1 ? Math.abs(relA(u.i, u.dir, k.i)) / 90 : 0) + (MD && MD.has(k.i) && MD.get(k.i) < go(k) ? 4 : 0), q = Q.concat(T).filter(k => go(k) < 99).sort((a, b) => val(a) - val(b) || a.w.id - b.w.id);
    for (const k of q) { const p = arGo(st, u, k, me.slice()); if (p && (dist(k.i, u.i) === 1 || p.some(a => CARDS[a.c].k === 'move'))) return p; } // 道がふさがっている客は飛ばす
    if (me.length || near2) return arWard(st, u, me);
    return arWard(st, u, walkPlan(st, u, (fl, i) => fl === u.fl && dist(i, L2I('C22')) <= 1, null, me)); }
  // 客の1マス先まで行き、正面に見て、鎬で受けて待つ（顔は、そこに1手いれば分かる）
  // v869：背を向けた客には「こっちを向け」
  function arGo(st, u, q, me) { const p = walkPlan(st, u, (fl, i) => fl === u.fl && dist(i, q.i) === 1 && cutOK(u.fl, i, q.i) && !occupied(st, fl, i, u), null, me, 4), s = applyPlan(st, u, p); if (dist(s.i, q.i) === 1 && Math.abs(relA(s.i, s.dir, q.i)) > 60.5) faceTo(st, u, p, q.i); if (dist(s.i, q.i) === 1 && q.v && !q.w.rev && zoneOf(q.w, s.i) === '背後' && canAdd(st, u, p, { c: 'muke' })) p.push({ c: 'muke', aim: q.w.id }); return p.length || dist(s.i, q.i) === 1 ? arWard(st, u, p) : null; }
  // 放免された客は、北の木戸から帰る（江戸の火消しの新吉は、敵をよけて桟橋へ）
  function npcPlan(st, u) { if (!alive(u)) return []; const foes = st.units.filter(w => alive(w) && w.side !== u.side && w.fl === u.fl), av = new Set(foes.flatMap(w => [w.i, ...[0, 1, 2, 3, 4, 5].map(d => NB[w.i * 6 + d]).filter(j => j >= 0)]).map(i => u.fl * N + i)), ex = new Set(u.npc && st.homeC || st.exitC || []);
    const p = walkPlan(st, u, (fl, i) => fl === u.fl && ex.has(i), u.npc ? new Set(st.units.filter(w => w !== u && alive(w) && w.fl === u.fl).map(w => u.fl * N + w.i)) : av); return p.length ? p : [{ c: 'wait' }]; }
  function aiPlan0(st, u, R) { useOpen(st);
    if (st.kind === 'kadowakashi' && alive(u) && u.side === 'tosa') { const o = st.units[0], ex = new Set(st.exitC || []), foe2 = st.units.some(w => alive(w) && w.side !== u.side && w.fl === u.fl && dist(w.i, u.i) <= 2); // v790
      if (u === o) { if (u.bound) return [{ c: 'wait' }]; if (!foe2) { const p = walkPlan(st, u, (fl, i) => fl === 3 && ex.has(i), null); if (p.length) return p; } }
      else if (o.bound && !foe2) { const p = walkPlan(st, u, (fl, i) => fl === o.fl && dist(i, o.i) === 1 && !occupied(st, fl, i, u), null); if (p.length) return p; } }
    if (st.kind === 'dochu' && !st.dc && alive(u) && u.side === 'tosa') { const ex = new Set(st.exitC || []), m = st.units[0], Y = st.units.filter(w => w.yojinbo && alive(w)); // v788：豪商は伏見への道（縄手通の南の端）へ。用心棒が離れたら待つ。用心棒は、敵が近くなければ豪商のそばへ
      if (u.merchant) { if (Y.length && Y.every(w => dist(w.i, u.i) > 3)) return [{ c: 'wait' }]; const wt = u.i / COLS < 26 && !wetAt(7, u.i), br = i => HXI[7][i].name === '大和橋' && Math.floor(i / COLS) === 26, p = walkPlan(st, u, (fl, i) => fl === 7 && (wt ? br(i) && !occupied(st, fl, i, u) : ex.has(i)), new Set(st.units.filter(w => w !== u && !w.out && w.fl === 7).map(w => w.fl * N + w.i)), [], 2); /* 用心棒が道をふさいだら、よけて通る。豪商は水に入らず、大和橋を渡る */ return p.length ? p : [{ c: 'wait' }]; }
      if (alive(m) && !st.units.some(w => alive(w) && w.side !== u.side && dist(w.i, u.i) <= 3) && dist(u.i, m.i) > 1) { const p = walkPlan(st, u, (fl, i) => fl === 7 && dist(i, m.i) <= 1 && !occupied(st, fl, i, u), null, [], 3); if (p.length) return p; } }
    if (st.kind === 'oshigari' && alive(u) && u.side === 'tosa') { const K = st.kane, foe2 = st.units.some(w => alive(w) && w.side !== u.side && w.fl === u.fl && dist(w.i, u.i) <= 2 && !(w.delay > 0)); // v777
      if (K.by === u.id) { if (!st.units.some(w => alive(w) && w.side !== u.side && w.fl === u.fl && dist(w.i, u.i) === 1 && frontArc(u, w))) { const p = walkPlan(st, u, (fl, i) => fl === 0 && isExit(0, i) && Math.floor(i / COLS) <= 10, null); if (p.length) return p; } } // v834：目の前に敵がいれば、ふつうの AI で斬り合う（前は手が空になって止まった）
     
      else if (K.by == null && !foe2) { const tw = st.units.filter(w => alive(w) && w.side === 'tosa').sort((a, b) => (a.fl === K.fl ? dist(a.i, K.i) : 99) - (b.fl === K.fl ? dist(b.i, K.i) : 99) || a.id - b.id)[0];
        if (tw === u) { if (dist(u.i, K.i) <= 1 && canAdd(st, u, [], { c: 'kane' })) return [{ c: 'kane' }]; const p = walkPlan(st, u, (fl, i) => fl === K.fl && dist(i, K.i) <= 1, null, [], 3); if (p.length < 4) { const s1 = applyPlan(st, u, p); if (s1 && dist(s1.i, K.i) <= 1 && canAdd(st, u, p, { c: 'kane' })) p.push({ c: 'kane' }); } if (p.length) return p; } } }
    if (st.kind === 'hikeshi' && alive(u) && u.side === 'tosa') { const sk = st.units.find(w => w.short === '新吉'), ex = new Set(st.exitC || []); // v771
      if (u === sk) { if (u.bound) return [{ c: 'wait' }]; return npcPlan(st, u); }
      const foe2 = st.units.some(w => alive(w) && w.side !== u.side && w.fl === u.fl && dist(w.i, u.i) <= 2);
      if (sk.bound && !foe2) { const p = walkPlan(st, u, (fl, i) => fl === sk.fl && dist(i, sk.i) === 1, null); return p.length ? p : [{ c: 'wait' }]; } }
    if (!alive(u)) return [];
    if (u.kago) return [1, 2, 3, 4, 5].map(() => ({ c: 'wait' }));
    if (st.kind === 'duel' || st.kind === 'brawl' || st.kind === 'sakurada') return aiDuel(st, u, R);
    if (st.kind === 'honma') return aiHonma(st, u, R);
    const plan = []; const add = a => { const b = spSub(st, u, plan, a, R); if (b) { plan.push(b); return true; } if (canAdd(st, u, plan, a)) { plan.push(a); return true; } if (['fwd', 'run'].includes(a.c) && aiOpen(st, u, plan, a)) { plan.push({ c: 'open' }); return true; } return false; };
    const foes = st.units.filter(v => v.side !== u.side && alive(v) && !oryoSafe(st, v));
    if (u.armed && !u.fist && !foes.some(v => v.fl === u.fl && dist(v.i, u.i) <= 2 && sees(u, v)) && foes.some(v => v.fl !== u.fl && crossD(u, v) && sees(u, v)) && R() < .75) { const p = aiDuel(st, u, R); if (p.length) return p; } // v711：段の下・段の上の敵とは、その場で斬り合う（ときどきは、ふだんどおり進む）
    const known = foes.map(v => { if (sees(u, v) || st.units.some(w => w.side === u.side && sees(w, v))) return { v, fl: v.fl, i: v.i }; const l = st.last[u.side + v.id]; return l ? { v, fl: l.fl, i: l.i, gone: !!(l.gone || l.cold), vague: l.vague } : null; }).filter(Boolean), sure = known.some(k => !k.vague); // sure：見たか、場所まで分かる音を聞いた
    if (u.life > 0 && u.life <= 2 && !known.some(k => k.fl === u.fl && dist(k.i, u.i) <= 5)) add({ c: 'kuma' }); // v723
    let guard = 0;
    while (planTime(plan) < TEMAX - (u.delay || 0) && guard++ < 12) {
      const s = applyPlan(st, u, plan);
      if (u.fist && fistAct(st, u, s, known, add)) continue;
      if (!s.armed && st.items.some(it => it.fl === s.fl && dist(it.i, s.i) <= 1)) { if (add({ c: 'take' })) continue; }
      // v287：短筒を持つ者は、見えている正面の敵（5マス以内）を撃つ。となりは斬り合いもあるので少し控える
      const ryRun = st.kind === 'omiya' && u.id === 0 && known.length && !(st.__strat || {}).ryref && !(st.__strat || {}).ryflee && !known.some(k => k.fl === s.fl && dist(k.i, s.i) <= 2 && frontArc(Object.assign({}, u, { fl: s.fl, i: s.i, dir: s.dir }), k.v)); // v303：逃げている龍馬は、前の近くに敵がいなければ撃たずに走る
      if ((u.sp || []).includes('tanzutsu') && !ryRun) { const me = Object.assign({}, u, { fl: s.fl, i: s.i, dir: s.dir });
        const tg = foes.filter(v => v.fl === s.fl && dist(v.i, s.i) <= 5 && frontArc(me, v) && sees(me, v)).sort((a, b) => dist(a.i, s.i) - dist(b.i, s.i))[0];
        if (tg && R() < (dist(tg.i, s.i) === 1 ? .45 : .8) && add({ c: 'tanzutsu' })) continue; }
      if (st.kind === 'sumiya') { /* v689：角屋（二階建て）。豪商は敵をよけて裏木戸へ。刀のない志士は帳場の刀を取りに行く。新選組は豪商を追い、原田は帳場の刀、藤堂は裏木戸を押さえる */
        const step = path => { const [nf, ni] = path[1], d = dirTo(s.i, ni), sd = d === s.dir ? 'l' : d === (s.dir + 1) % 6 ? 'r' : null; if (nf !== s.fl && sd && add({ c: 'fwd', s: sd })) return true;
          if (!sd) { const r1 = (d - s.dir + 6) % 6, r2 = (d + 5 - s.dir + 6) % 6, rot = x => Math.min(x, 6 - x), rel = rot(r1) <= rot(r2) ? r1 : r2; return rel === 3 ? add({ c: 'about' }) : add({ c: rel < 3 ? 'tr' : 'tl' }); }
          if (path.length > 2 && path[2][0] === s.fl) { const n = canAdd(st, u, plan, { c: 'run' }) && stepSim(st, u, s, { c: 'run' }); if (n && n.i === path[2][1] && add({ c: 'run', s: sd })) return true; }
          return add({ c: 'fwd', s: sd }); };
        const sim = Object.assign({}, u, { fl: s.fl, i: s.i }), live = known.filter(k => !k.gone), adj = live.find(k => k.fl === s.fl && dist(k.i, s.i) === 1 && cutOK(s.fl, s.i, k.i));
        const av = new Set(live.flatMap(k => [k.fl * N + k.i, ...[0, 1, 2, 3, 4, 5].map(d => NB[k.i * 6 + d]).filter(j => j >= 0).map(j => k.fl * N + j)]));
        const occ = new Set(st.units.filter(w => w !== u && alive(w) && w.side === u.side && w.fl === s.fl && dist(w.i, s.i) <= 3).map(w => w.fl * N + w.i)), free = (fl, i) => !st.units.some(w => w !== u && alive(w) && w.side === u.side && w.fl === fl && w.i === i), foeAt = new Set([...occ, ...live.map(k => k.fl * N + k.i)]);
        if (u.side === 'tosa') {
          const mine = st.items.filter(it => !st.units.some(w => w !== u && w.side === 'tosa' && !w.armed && !w.merchant && alive(w) && smW(w.fl, w.i, it.fl, it.i) < smW(s.fl, s.i, it.fl, it.i))); /* 自分より近い仲間がいない刀 */
          const goal = u.merchant ? (fl, i) => isExit(fl, i) : !s.armed && st.items.length ? (fl, i) => free(fl, i) && (mine.length ? mine : st.items).some(it => it.fl === fl && dist(it.i, i) <= 1) : null;
          if (goal && (u.merchant || !adj)) { let path = bfsAv(st, sim, goal, av) || bfsAv(st, sim, goal, foeAt) || bfs(st, sim, goal); /* 前がつかえたら、3歩までの回り道だけ。遠回りになるなら待つ（階段の前で足踏みしない） */ if (path && path.length > 1 && !free(...path[1])) { const p2 = bfsAv(st, sim, goal, new Set([...av, ...occ])); if (p2 && p2.length <= path.length + 3) path = p2; else { add({ c: 'wait' }); continue; } }
            if (path && path.length > 1 && free(...path[1]) && !live.some(k => k.fl === path[1][0] && k.i === path[1][1]) && step(path)) continue; }
          if (u.merchant) { add({ c: 'wait' }); continue; }
          const mc = st.units[0]; if (s.armed && !adj && !u.fist && alive(mc)) { // 刀を取った者：丹波屋に近い2人は先に裏木戸へ回って番の敵を払い、残りは丹波屋にいちばん近い追っ手へ向かう
            const A = st.units.filter(w => w.side === 'tosa' && !w.merchant && w.armed && alive(w)).sort((a, b) => smW(a.fl, a.i, 9, SM_GATE[1]) - smW(b.fl, b.i, 9, SM_GATE[1]) || a.id - b.id), van = A.length > 1 && A.indexOf(u) < Math.min(2, A.length - 1) || (A.length === 1 && smW(mc.fl, mc.i, 9, SM_GATE[0]) < 14);
            const near = live.slice().sort((a, b) => smW(s.fl, s.i, a.fl, a.i) - smW(s.fl, s.i, b.fl, b.i))[0], gk = live.find(k => k.fl === 9 && dist(k.i, SM_GATE[0]) <= 5), chase = live.filter(k => k !== gk).sort((a, b) => smW(mc.fl, mc.i, a.fl, a.i) - smW(mc.fl, mc.i, b.fl, b.i))[0], dn = near ? smW(s.fl, s.i, near.fl, near.i) : 99;
            const t = dn <= 3 ? near : van ? gk || { fl: 9, i: SM_GATE[1], spot: 1 } : chase || { fl: mc.fl, i: mc.i, spot: 1 }, r0 = t.spot ? 2 : visibleTo(st, 'tosa').has(t.v.id) ? 1 : 0;
            if (!(s.fl === t.fl && dist(s.i, t.i) <= r0)) { const g2 = (fl, i) => fl === t.fl && dist(i, t.i) <= r0, path = bfsAv(st, sim, g2, occ) || bfs(st, sim, g2); if (path && path.length > 1 && free(...path[1]) && !live.some(k => k.fl === path[1][0] && k.i === path[1][1]) && step(path)) continue; } } }
        else if (!adj) { const m = st.units[0], km = live.find(k => k.v === m), ko = live.filter(k => k.v !== m).sort((a, b) => smW(s.fl, s.i, a.fl, a.i) - smW(s.fl, s.i, b.fl, b.i))[0], me = v => smW(v.fl, v.i, km ? km.fl : 16, km ? km.i : st.ryomaHint.i);
          const post = u.short === '藤堂' ? SM_GATE : u.short === '原田' && (st.items.length > 1 || !km) ? SM_CHO : null, dm = km && alive(m) ? smW(s.fl, s.i, km.fl, km.i) : 99, dko = ko ? smW(s.fl, s.i, ko.fl, ko.i) : 99;
          let g = null;
          if (post && dm > 7 && dko > 4) { if (s.fl === 9 && s.i === post[0]) { const near = live.filter(k => k.fl === 9).sort((a, b) => dist(a.i, s.i) - dist(b.i, s.i))[0], dd = angDir(s.i, near ? near.i : post[1]); if (s.dir !== dd && add({ c: ((dd - s.dir + 6) % 6) <= 3 ? 'tr' : 'tl' })) continue; if (u.ki < kiCap(u) && add({ c: 'stance', s: s.stance === 'なし' ? '中段' : s.stance })) continue; add({ c: 'wait' }); continue; } g = (fl, i) => fl === 9 && i === post[0]; }
          else if (dm < 99 && (dm <= dko + 6 || !ko)) g = (fl, i) => fl === km.fl && dist(i, km.i) <= (visibleTo(st, 'mima').has(0) ? 1 : 0);
          else if (ko) g = (fl, i) => fl === ko.fl && dist(i, ko.i) <= (visibleTo(st, 'mima').has(ko.v.id) ? 1 : 0);
          else { const P = SM_LOOK, t = st.turn <= 9 ? P[0] : P[(Math.floor(st.turn / 4) + u.id) % P.length]; g = (fl, i) => fl === t[0] && dist(i, t[1]) <= 1; if (g(s.fl, s.i)) { add({ c: 'tr' }) || add({ c: 'wait' }); continue; } }
          const path = bfsAv(st, sim, g, occ) || bfs(st, sim, g); if (path && path.length > 1 && free(...path[1]) && step(path)) continue; } }
      let ikGoal = null;
      if (st.kind === 'sanjo') { // v570：新選組は菅野を、肥後は井上をねらいながら、近い敵へ。ひとりの菅野は助太刀の来る方へ下がることもある
        const live = known.filter(k => !k.gone), near = live.some(k => dist(k.i, s.i) === 1 && cutOK(s.fl, s.i, k.i)), key = u.side === 'mima' ? '菅野' : '井上';
        if (!near) { const crowd = k => st.units.filter(w => w !== u && w.side === u.side && alive(w) && dist(w.i, k.i) <= 1).length, W = k => dist(k.i, s.i) - (k.v.short === key ? 4 : 0) + crowd(k) * 3, T = live.slice().sort((a, b) => W(a) - W(b));
          const pals = st.units.filter(w => w !== u && w.side === u.side && alive(w));
          const dk = u.side === 'mima' && T.length && !visibleTo(st, 'mima').has(T[0].v.id) && dist(T[0].i, s.i) <= 2 && (st.rep || 0) + (st.turn % 5 < 3 ? 1 : 0) > 0 ? T[0] : null; // 戸の向こうの敵と押し合いになるときは、少し引いて迎える
          if (dk && st.turn > 6) { if (dist(dk.i, s.i) < 3) { ikGoal = [(fl, i) => dist(i, dk.i) >= 3 && dist(i, dk.i) <= 4 && !occupied(st, fl, i, u)]; } }
          else if (u.id === 0 && T.length && !pals.some(w => dist(w.i, s.i) <= 4) && live.filter(k => dist(k.i, s.i) <= 8).length >= 2 && R() < .6 && pals.length) { const p = pals.slice().sort((a, b) => dist(a.i, s.i) - dist(b.i, s.i))[0]; ikGoal = [3, 6].map(r => (fl, i) => dist(i, p.i) <= r && !occupied(st, fl, i, u)); }
          else if (T.length && (u.id !== 0 || dist(T[0].i, s.i) <= 3)) ikGoal = (visibleTo(st, u.side).has(T[0].v.id) ? [1, 2, 3] : [0, 1, 2, 3]).map(r => (fl, i) => dist(i, T[0].i) <= r && !occupied(st, fl, i, u)); /* 見えない相手は、最後に見たマスまで行って確かめる */
          else if (st.turn > 9 && !T.length) { const P = u.side === 'mima' ? [12 * COLS + 15, 21 * COLS + 21, 32 * COLS + 21, 22 * COLS + 15, 20 * COLS + 9] : [10 * COLS + 9, 20 * COLS + 9, 24 * COLS + 9, 12 * COLS + 15, 21 * COLS + 21], t = P[(Math.floor(st.turn / 6) + u.id) % 5]; ikGoal = [1, 2, 3].map(r => (fl, i) => dist(i, t) <= r && !occupied(st, fl, i, u)); if (dist(s.i, t) <= 1) { add({ c: 'tr' }) || add({ c: 'wait' }); continue; } } // 見失って長いときは、手分けして探す
          else if (u.id === 0) { add({ c: 'wait' }); continue; }
          else { const t = u.side === 'tosa' ? st.units[0].i : dist(s.i, st.ryomaHint.i) > 2 ? st.ryomaHint.i : 25 * COLS + 21; ikGoal = [1, 2, 3].map(r => (fl, i) => dist(i, t) <= r && !occupied(st, fl, i, u)); } } }
      if (st.kind === 'hanaya' || st.kind === 'teradaya') { const HY = st.kind === 'hanaya', haG = HY ? hyG : tdG; // v573：三浦は敵をよけて表の通りの端へ。護衛は三浦に近い敵へ向かう。海援隊は三浦をねらい、道をふさぐ護衛と斬り合う
        const live = known.filter(k => !k.gone), near = live.filter(k => k.fl === s.fl && dist(k.i, s.i) === 1 && cutOK(s.fl, s.i, k.i)), mi = st.units[0], dK = k => haG(s.fl, s.i, k.fl, k.i), fr = (fl, i) => !occupied(st, fl, i, u);
        if (u.id === 0) { const sim = Object.assign({}, u, { fl: s.fl, i: s.i }), pals = st.units.filter(w => w !== u && w.side === 'tosa' && alive(w));
          const occ = new Set(pals.filter(w => w.fl === s.fl && dist(w.i, s.i) <= 3).map(w => w.fl * N + w.i)), bad = new Set(occ); for (const k of live) for (let j = 0; j < N; j++) if (dist(j, k.i) <= 2) bad.add(k.fl * N + j);
          const path = live.length || st.turn > 5 || st.awake ? bfsAv(st, sim, (fl, i) => isExit(fl, i), bad) : null, nx = path && path[1];
          if (nx && (!near.length || near.every(k => nx[0] !== k.fl || dist(k.i, nx[1]) > 1)) && fr(...nx)) { const d = dirTo(s.i, nx[1]), sd = d === s.dir ? 'l' : d === (s.dir + 1) % 6 ? 'r' : null;
            if (nx[0] !== s.fl && (sd || !HY)) { if (add({ c: 'fwd', s: sd || 'l' })) continue; }
            if (!sd) { const r1 = (d - s.dir + 6) % 6, r2 = (d + 5 - s.dir + 6) % 6, rot = x => Math.min(x, 6 - x), rel = rot(r1) <= rot(r2) ? r1 : r2; if (add({ c: rel === 3 ? 'about' : rel < 3 ? 'tr' : 'tl' })) continue; }
            else { if (path.length > 2 && path[2][0] === s.fl) { const n = canAdd(st, u, plan, { c: 'run' }) && stepSim(st, u, s, { c: 'run' }); if (n && n.i === path[2][1] && add({ c: 'run', s: sd })) continue; } if (add({ c: 'fwd', s: sd })) continue; } }
          if (!near.length) { const p = pals.filter(w => w.fl === s.fl).sort((a, b) => dist(a.i, s.i) - dist(b.i, s.i))[0]; if (p && dist(p.i, s.i) > 2) ikGoal = [(fl, i) => fl === p.fl && dist(i, p.i) <= 2 && fr(fl, i)]; else { add({ c: 'wait' }); continue; } } }
        else if (st.kind === 'teradaya' && u.fist) { // v674：お龍はまず二階へ知らせに走り、あとは龍馬に付いて行く
          if (!st.awake) { if (s.fl !== 12) ikGoal = [(fl, i) => fl === 12 && fr(fl, i)]; else { add({ c: 'wait' }); continue; } }
          else if (mi.fl !== s.fl || dist(mi.i, s.i) > 3) ikGoal = [2, 3, 4].map(r => (fl, i) => fl === mi.fl && dist(i, mi.i) <= r && fr(fl, i)); else { add({ c: 'wait' }); continue; } }
        else if (!near.length && !HY && u.side === 'mima' && s.fl === 10 && st.turn < HAN_W && cy(s.i) < cy(20 * COLS) && !live.some(k => k.fl === 10)) { // v671：裏から入る者は、裏の階段の下でそろい、表の組と同じころに上がる（少しずつ上がって順に斬られるのを防ぐ）
          const ft = STAIRS[1].flights.map(f => f.foot).sort((a, b) => cy(a[0]) - cy(b[0]))[0]; if (!ft.includes(s.i)) ikGoal = [(fl, i) => fl === 10 && ft.includes(i) && fr(fl, i), (fl, i) => fl === 10 && ft.some(j => dist(i, j) <= 1) && fr(fl, i)]; else { add({ c: 'wait' }); continue; } }
        else if (!near.length && st.kind === 'teradaya' && u.side === 'mima' && s.fl === 10 && TD_C && alive(mi) && tdLost(st, known, s)) { // v697（ログ 12-25 20:45）：裏へ逃げた龍馬を見失ったら、戻らずに、裏の通りの東西の端へ手分けして追う
          const M = st.units.filter(w => w.side === 'mima' && alive(w) && w.fl === 10).sort((a, b) => cy(a.i) - cy(b.i) || a.id - b.id), k = M.indexOf(u), l = known.find(q => q.v === mi), e = (k + (l.i % COLS > 12 ? 0 : 1)) % 2 ? 1 * COLS + 3 : 1 * COLS + 20;
          if (dist(s.i, e) <= 1) { add({ c: 'tr' }) || add({ c: 'wait' }); continue; } ikGoal = [0, 1, 2, 3, 5].map(r => (fl, i) => fl === 10 && dist(i, e) <= r && fr(fl, i)); }
        else if (!near.length && st.kind === 'teradaya' && u.side === 'mima' && TDB.includes(u.short) && s.fl === 10 && !live.some(k => k.fl === 10 && (k.v === mi || dist(k.i, s.i) <= 4))) { // v674：裏へ回る組。龍馬が見えるまでは裏庭、そのあと裏の家と裏の通りを押さえる
          // v697（ログ 12-25 20:45）：見回らず、裏の家へ抜ける2つの戸の前に立ってふさぐ（木田＝西の戸、庄助＝東の戸、留吉＝間）。庭と裏口の方を向いて待つ
          const TP = [12 * COLS + 11, 12 * COLS + 16, 12 * COLS + 13], tk = TDB.indexOf(u.short), t = Math.floor(s.i / COLS) > 22 ? 21 * COLS + 17 /* 通り庭を抜ける（戸が1つですむ） */ : TP[tk];
          if (dist(s.i, t) === 0) { const dd = angDir(s.i, 16 * COLS + 11 + tk % 2 * 4); if (s.dir !== dd && add({ c: ((dd - s.dir + 6) % 6) <= 3 ? 'tr' : 'tl' })) continue; add({ c: 'stance', s: s.stance }) || add({ c: 'wait' }); continue; } ikGoal = [0, 1, 2, 3].map(r => (fl, i) => fl === 10 && dist(i, t) <= r && fr(fl, i)); }
        else if (!near.length) { const mk = live.find(k => k.v === mi), crowd = k => 3 * st.units.filter(w => w !== u && w.side === u.side && alive(w) && w.fl === k.fl && dist(w.i, k.i) <= 1).length;
          const wt = k => u.side === 'mima' ? dK(k) - (k.v === mi ? 7 : 0) + crowd(k) : dK(k) + (alive(mi) ? (k.fl !== mi.fl ? 12 : 0) + dist(k.i, mi.i) : 0) * .6 + crowd(k), T = live.slice().sort((a, b) => wt(a) - wt(b));
          const seenBy = T.length && visibleTo(st, u.side).has(T[0].v.id);
          if (T.length && (u.side === 'mima' || T[0].v.fl === mi.fl || dK(T[0]) <= 8)) ikGoal = (seenBy ? [1, 2, 3] : [0, 1, 2, 3]).map(r => (fl, i) => fl === T[0].fl && dist(i, T[0].i) <= r && fr(fl, i));
          else if (u.side === 'tosa') { if (mi.fl !== s.fl || dist(mi.i, s.i) > 3) ikGoal = [2, 3, 4].map(r => (fl, i) => fl === mi.fl && dist(i, mi.i) <= r && fr(fl, i)); else { add({ c: 'wait' }); continue; } }
          else { const P = HY ? [[18, 28 * COLS + 8], [18, 33 * COLS + 8], [18, 28 * COLS + 8], [18, 13 * COLS + 9], [17, 8 * COLS + 12], [17, 25 * COLS + 9]] : [[12, 36 * COLS + 14], [12, 26 * COLS + 14], [12, 36 * COLS + 9], [10, 27 * COLS + 8], [10, 37 * COLS + 12], [10, 22 * COLS + 15]], TP = [[10, 14 * COLS + 12], [10, 9 * COLS + 16], [10, 1 * COLS + 14], [10, 14 * COLS + 16]], t = st.kind === 'teradaya' ? (TDB.includes(u.short) ? (st.turn < TD_R ? TP[0] : TP[(Math.floor(st.turn / 4) + u.id) % 4]) : st.turn <= 7 ? P[u.id % 2 ? 1 : 0] : TP[(Math.floor(st.turn / 4) + u.id) % 4]) : st.turn <= 7 ? P[u.id % 3] : P[(Math.floor(st.turn / 5) + u.id) % 6]; // まだ見えないときは、二階の3つの間へ手分けして上がり、あとは家じゅうを探す
            if (s.fl === t[0] && dist(s.i, t[1]) <= 1) { add({ c: 'tr' }) || add({ c: 'wait' }); continue; } ikGoal = [1, 2, 3].map(r => (fl, i) => fl === t[0] && dist(i, t[1]) <= r && fr(fl, i)); } } }
      if (st.kind === 'ikedaya' || st.kind === 'abura') { // v568：志士は、敵をよけて通りの端へ走る（道をふさがれたら斬り合う）。新選組は近い志士を追い、裏木戸の番は持ち場を守る
        const step = path => { const [nf, ni] = path[1], d = dirTo(s.i, ni); if (nf !== s.fl && add({ c: 'fwd', s: d === s.dir ? 'l' : 'r' })) return true;
          const sd = d === s.dir ? 'l' : d === (s.dir + 1) % 6 ? 'r' : null;
          if (!sd) { const r1 = (d - s.dir + 6) % 6, r2 = (d + 5 - s.dir + 6) % 6, rot = x => Math.min(x, 6 - x), rel = rot(r1) <= rot(r2) ? r1 : r2; return rel === 3 ? add({ c: 'about' }) : add({ c: rel < 3 ? 'tr' : 'tl' }); }
          if (path.length > 2 && path[2][0] === s.fl) { const n = canAdd(st, u, plan, { c: 'run' }) && stepSim(st, u, s, { c: 'run' }); if (n && n.i === path[2][1] && add({ c: 'run', s: sd })) return true; }
          return add({ c: 'fwd', s: sd }); };
        const sim = Object.assign({}, u, { fl: s.fl, i: s.i }), live = known.filter(k => !k.gone), near = live.filter(k => k.fl === s.fl && dist(k.i, s.i) === 1 && cutOK(s.fl, s.i, k.i));
        const occ = new Set(st.units.filter(w => w !== u && alive(w) && w.side === u.side && w.fl === s.fl && dist(w.i, s.i) <= 3).map(w => w.fl * N + w.i));
        // v749：油小路。服部は、仲間が逃げるあいだ踏みとどまって斬り合う
        const abHold = st.kind === 'abura' && u.short === '服部' && u.life > u.mor / 2 && st.units.filter(w => w.esc).length < st.need - 1 && st.units.some(w => w !== u && w.side === 'tosa' && alive(w));
        if (abHold) { if (!near.length) { const T = live.filter(k => abG(11, s.i, 11, k.i) <= 6).sort((a, b) => dist(a.i, s.i) - dist(b.i, s.i)); if (T.length) ikGoal = [1, 2, 3].map(r => (fl, i) => dist(i, T[0].i) <= r && !occupied(st, fl, i, u)); else if (dist(s.i, st.ryomaHint.i) > 4) ikGoal = [(fl, i) => dist(i, st.ryomaHint.i) <= 3 && !occupied(st, fl, i, u)]; else { const T1 = live.slice().sort((a, b) => dist(a.i, s.i) - dist(b.i, s.i))[0]; if (T1) { const want = angVert(s.i, T1.i); if (s.dir !== want && add({ c: ((want - s.dir + 6) % 6) <= 3 ? 'tr' : 'tl' })) continue; } if (u.ki < kiCap(u) && add({ c: 'stance', s: s.stance === 'なし' ? '中段' : s.stance })) continue; add({ c: 'wait' }); continue; } } }
        else if (st.kind === 'abura' && u.side === 'mima') { if (!near.length) { // 新選組：二人ずつ七条通の西と東の口を閉じ、二人は辻へ出る。逃げ口に近い敵を先に止める
          const gt = null, /* v970：北と南の口の番はやめた（遠いので、そちらへ逃げても追いつける）。口が分かったあとは abPlan */ W = k => abG(11, s.i, 11, k.i) + 4 * st.units.filter(w => w !== u && w.side === 'mima' && alive(w) && dist(w.i, k.i) <= 2).length + Math.min(abD(11, k.i), 30) * .3 + (u.short === '永倉' && k.v.short === '藤堂' ? 5 : 0), T = live.slice().sort((a, b) => W(a) - W(b) || a.v.id - b.v.id);
          const g0 = gt && L2I(gt), side = k => gt && ((cy(k.i) < cy(st.ryomaHint.i)) === (cy(g0) < cy(st.ryomaHint.i))), none = gt && T.length > 0 && !T.some(side) /* 持ち口の側にだれも来ない：すぐ加勢へ */, T2 = gt && !none && st.turn < 7 ? T.filter(k => side(k) && (abG(11, s.i, 11, k.i) <= 5 || abD(11, k.i) <= abG(11, g0, 11, k.i) + 1) || st.units.some(w => w.esc) && abG(11, s.i, 11, k.i) <= 12) : T;
          if (T2.length) { const k0 = T2[0], D0 = abD(11, k0.i); let cut = -1, cb = 1e9; // 先回り：相手が逃げ口へ向かう道の上で、こちらが先に着けるいちばん手前のマス
            if (D0 > 0 && D0 < 40) for (let j = 0; j < N; j++) { const dj = abD(11, j); if (dj >= D0 || dj >= 60 || occupied(st, 11, j, u)) continue; const tk = abG(11, k0.i, 11, j); if (tk < 2 || tk + dj > D0 + 1) continue; const me = abG(11, s.i, 11, j); if (me > tk - 1) continue; const c = tk * 2 + me * .5 + (tk + dj - D0) * .5; if (c < cb) { cb = c; cut = j; } }
            if (cut >= 0 && abG(11, s.i, 11, k0.i) > 1) { if (cut === s.i || dist(cut, s.i) === 0) { const want = angVert(s.i, k0.i); if (s.dir !== want && add({ c: ((want - s.dir + 6) % 6) <= 3 ? 'tr' : 'tl' })) continue; if (abG(11, s.i, 11, k0.i) > 2) { if (u.ki < kiCap(u) && add({ c: 'stance', s: s.stance === 'なし' ? '中段' : s.stance })) continue; add({ c: 'wait' }); continue; } } else ikGoal = [(fl, i) => i === cut]; }
            if (!ikGoal) ikGoal = (visibleTo(st, u.side).has(k0.v.id) ? [1, 2, 3] : [0, 1, 2, 3]).map(r => (fl, i) => dist(i, k0.i) <= r && !occupied(st, fl, i, u)); }
          else if (gt) { if (dist(s.i, g0) > 0 && !occupied(st, 11, g0, u)) ikGoal = [(fl, i) => i === g0]; else { const want = angVert(s.i, st.ryomaHint.i); if (s.dir !== want && add({ c: ((want - s.dir + 6) % 6) <= 3 ? 'tr' : 'tl' })) continue; if (u.ki < kiCap(u) && add({ c: 'stance', s: s.stance === 'なし' ? '中段' : s.stance })) continue; add({ c: 'wait' }); continue; } }
          else if (dist(s.i, st.ryomaHint.i) > 3) ikGoal = [2, 3].map(r => (fl, i) => dist(i, st.ryomaHint.i) <= r && !occupied(st, fl, i, u)); else { add({ c: 'tr' }) || add({ c: 'wait' }); continue; } } }
        else if (u.side === 'tosa') { if (isExit(s.fl, s.i)) { add({ c: 'wait' }); continue; }
          const bad = new Set(occ); for (const k of live) { bad.add(k.fl * N + k.i); for (let d = 0; d < 6; d++) { const j = NB[k.i * 6 + d]; if (j >= 0) bad.add(k.fl * N + j); } }
          const foeAt = new Set([...occ, ...live.map(k => k.fl * N + k.i)]), esc = (fl, i) => isExit(fl, i);
          const path = bfsAv(st, sim, esc, bad) || bfsAv(st, sim, esc, foeAt), nx = path && path[1];
          const away = nx && near.every(k => nx[0] !== k.fl || dist(k.i, nx[1]) > 1);
          if (nx && (!near.length || (away && R() < .7) || R() < .2) && step(path)) continue;
          if (!near.length && live.length) { const k0 = live.slice().sort((a, b) => (a.fl !== s.fl) - (b.fl !== s.fl) || dist(a.i, s.i) - dist(b.i, s.i))[0]; ikGoal = [(fl, i) => fl === k0.fl && dist(i, k0.i) <= 1 && !occupied(st, fl, i, u)]; } }
        else if (!near.length) { const ms = st.units.filter(w => w.side === 'mima' && alive(w) && !w.stay), gate = 2 * COLS + 7; // 裏木戸の外（C8）
          const back = ms.filter(w => w.fl === 13).sort((a, b) => dist(a.i, gate) - dist(b.i, gate) || a.id - b.id)[0], dK = k => (k.fl !== s.fl ? 14 : 0) + dist(k.i, s.i);
          const T = live.filter(k => !(back === u && (k.fl !== 13 || dist(k.i, gate) > 11))).sort((a, b) => dK(a) + 4 * st.units.filter(w => w !== u && w.side === 'mima' && alive(w) && w.fl === a.fl && dist(w.i, a.i) <= 2).length - dK(b) - 4 * st.units.filter(w => w !== u && w.side === 'mima' && alive(w) && w.fl === b.fl && dist(w.i, b.i) <= 2).length);
          if (T.length) { const k0 = T[0]; ikGoal = (visibleTo(st, u.side).has(k0.v.id) ? [1, 2, 3] : [0, 1, 2, 3]).map(r => (fl, i) => fl === k0.fl && dist(i, k0.i) <= r && !occupied(st, fl, i, u)); }
          else if (back === u) { if (dist(s.i, gate) > 1 || s.fl !== 13) ikGoal = [(fl, i) => fl === 13 && dist(i, gate) <= 1 && !occupied(st, fl, i, u)]; else { const want = angDir(s.i, 6 * COLS + 8); if (s.dir !== want && add({ c: ((want - s.dir + 6) % 6) <= 3 ? 'tr' : 'tl' })) continue; if (u.ki < kiCap(u) && add({ c: 'stance', s: s.stance === 'なし' ? '中段' : s.stance })) continue; add({ c: 'wait' }); continue; } }
          else if (!(s.fl === 14 && dist(s.i, st.ryomaHint.i) <= 2)) ikGoal = [1, 2, 3].map(r => (fl, i) => fl === 14 && dist(i, st.ryomaHint.i) <= r && !occupied(st, fl, i, u));
          else ikGoal = [(fl, i) => fl === 13 && HXI[13][i].name === '三条通']; } }
      // v260：近江屋の土佐。龍馬は走って脱出（物干しから屋根へ／表の通りへ）。中岡は二階の階段の上の口で受けを重ねて止める
      if (st.kind === 'omiya' && u.side === 'tosa') {
        const step = path => { const [nf, ni] = path[1], d = dirTo(s.i, ni);
          if (nf !== s.fl) { if (add({ c: 'fwd', s: d === s.dir ? 'l' : 'r' })) return true; }
          const sd = d === s.dir ? 'l' : d === (s.dir + 1) % 6 ? 'r' : null;
          if (!sd) { const r1 = (d - s.dir + 6) % 6, r2 = (d + 5 - s.dir + 6) % 6, rot = x => Math.min(x, 6 - x), rel = rot(r1) <= rot(r2) ? r1 : r2; return rel === 3 ? add({ c: 'about' }) : add({ c: rel < 3 ? 'tr' : 'tl' }); }
          if (path.length > 2 && path[2][0] === s.fl) { const n = canAdd(st, u, plan, { c: 'run' }) && stepSim(st, u, s, { c: 'run' }); if (n && n.i === path[2][1] && add({ c: 'run', s: sd })) return true; }
          return add({ c: 'fwd', s: sd }); };
        if (u.id === 0 && sure && (st.__strat || {}).ryflee) { const sim = Object.assign({}, u, { fl: s.fl, i: s.i }); // v261：足音を聞くか敵を見つけてから逃げる。v264：屋根の奥は勝ちではなく逃げ場（時間かせぎ）
          const path = bfs(st, sim, (fl, i) => roofDeep(st, fl, i) || isExit(fl, i));
          if (path && path.length > 1) { if (step(path)) continue; } }
        if (u.id === 0 && sure && !(st.__strat || {}).ryref && !(st.__strat || {}).ryflee) { // v303：龍馬は足音を聞くか敵を見たら、奥の階段から裏口（誓願寺の境内）へ逃げる。目の前に敵がいれば斬り合う
          const adj = known.find(k => k.fl === s.fl && dist(k.i, s.i) === 1 && cutOK(s.fl, s.i, k.i));
          { const sim = Object.assign({}, u, { fl: s.fl, i: s.i }), esc = (fl, i) => isExit(fl, i) && /^誓願寺/.test(HXI[fl][i].name) || (EXITS[fl].size > 0 && isExit(fl, i));
            const path = bfsAv(st, sim, esc, new Set([...known.map(k => k.fl * N + k.i), ...st.units.filter(w => w !== u && alive(w) && dist(w.i, s.i) <= 3).map(w => w.fl * N + w.i)])) || bfs(st, sim, esc); /* 敵のいるマスはよけて通る */
            const nx = path && path.length > 1 ? path[1] : null, away = nx && (nx[0] !== s.fl || HXI[nx[0]][nx[1]].area === 'stairs' || known.filter(k => k.fl === s.fl && dist(k.i, s.i) === 1).every(k => dist(k.i, nx[1]) > 1)); /* v307：目の前に敵がいても、階段へ下りるか敵から離れる一歩なら逃げる */
            const blk = nx && st.units.find(w => w.side !== u.side && alive(w) && w.fl === nx[0] && w.i === nx[1]); /* v435：逃げ道に敵が立っていたら、斬り合って抜ける */
            if (blk && !known.some(k => k.v === blk)) known.push({ v: blk, fl: blk.fl, i: blk.i });
            if (nx && !blk && (!adj || away) && step(path)) continue; } }
        if (u.id === 1 && s.armed && s.fl === 1 && !st.units[0].out && st.units[0].fl === 1) { const ry = st.units[0]; // v303：中岡は龍馬のとなり（敵の来る側）に付いて受ける
          const f0 = known.filter(k => k.fl === 1).sort((a, b) => dist(a.i, s.i) - dist(b.i, s.i))[0];
          const face = t => { if (Math.abs(relA(s.i, s.dir, t)) <= 30.5) return false; const want = dirTo(s.i, t); if (want < 0) return false; const rel = (want - s.dir + 6) % 6; return add({ c: rel === 3 ? 'about' : rel < 3 ? 'tr' : 'tl' }); };
          if (f0 && dist(f0.i, s.i) === 1 && cutOK(1, s.i, f0.i)) { if (face(f0.i)) continue;
            if (R() < .35 && add({ c: 'cut', t: Object.keys(TECH).find(x => x !== '突き' && TECH[x].includes(s.stance)) || '面' })) continue;
            if (add({ c: ['上段', '八相', '下段'].includes(f0.v.stance) ? 'block' : R() < .5 ? 'parry' : 'block' })) continue; }
          let best = null, bd = 1e9;
          for (let d = 0; d < 6; d++) { const j = NB[ry.i * 6 + d]; if (j < 0 || !HXI[1][j].walk || occupied(st, 1, j, u)) continue; const sc = f0 ? dist(j, f0.i) : -cx(j); if (sc < bd) { bd = sc; best = j; } }
          if (best != null && best !== s.i && dist(s.i, ry.i) !== 1 || (best != null && f0 && dist(best, f0.i) + 1 < dist(s.i, f0.i))) { const path = bfs(st, Object.assign({}, u, { fl: s.fl, i: s.i }), (fl, i) => fl === 1 && i === best); if (path && path.length > 1 && step(path)) continue; }
          if (f0 && face(f0.i)) continue;
          if (add({ c: 'block' })) continue; }
        if (u.id === 2 && !(st.__strat && st.__strat.nodecoy) && STAIR.foot.length) { const post = STAIR.flights.slice().sort((a, b) => cy(b.bot) - cy(a.bot))[0].foot[0]; /* v303：手前（中廊下）の階段の上り口 */ // v263（作戦会議）：藤吉は階段の下の口をふさぐ（おとり）
          if (!(s.fl === 0 && s.i === post)) { const path = bfs(st, Object.assign({}, u, { fl: s.fl, i: s.i }), (fl, i) => fl === 0 && i === post && !occupied(st, fl, i, u)); if (path && path.length > 1) { if (step(path)) continue; } }
          else { add({ c: 'wait' }); continue; } }
        if (u.id === 0 && known.length && (st.__strat || {}).ryref && s.armed) { const G0 = roofGate(); // 作戦会議：龍馬は物干し（行き止まり）にこもって受ける
          if (!(s.fl === 1 && G0.includes(s.i))) { const path = bfs(st, Object.assign({}, u, { fl: s.fl, i: s.i }), (fl, i) => fl === 1 && G0.includes(i) && !occupied(st, fl, i, u)); if (path && path.length > 1) { if (step(path)) continue; } } }
        if (u.id === 1 && s.armed && STAIR.top.length) { const near = (st.__strat || {}).nhold && known.filter(k => k.fl === 1 && s.fl === 1 && dist(k.i, s.i) <= 3).sort((x, y) => dist(x.i, s.i) - dist(y.i, s.i))[0];
          const post = near ? s.i : STAIR.top[0], cell = near ? near.i : STAIR.cells.find(c => dist(c, post) === 1); // 作戦会議：敵がもう二階に来ていたら、その場で向き合って受ける
          if (!(s.fl === 1 && s.i === post)) { const path = bfs(st, Object.assign({}, u, { fl: s.fl, i: s.i }), (fl, i) => fl === 1 && i === post);
            if (path && path.length > 1) { if (step(path)) continue; } }
          else { const want = cell != null ? dirTo(post, cell) : s.dir;
            if (want >= 0 && Math.abs(relA(s.i, s.dir, cell)) > 30.5) { const rel = (want - s.dir + 6) % 6; if (add({ c: rel === 3 ? 'about' : rel < 3 ? 'tr' : 'tl' })) continue; }
            const foe = known.find(k => k.fl === 1 && dist(k.i, s.i) === 1 && cutOK(1, s.i, k.i) && Math.abs(relA(s.i, s.dir, k.i)) <= 30.5);
            const g = foe ? ((st.__strat || {}).nread ? (['中段', '下段'].includes(foe.v.stance) ? (R() < .75 ? 'parry' : 'block') : 'block') : ['上段', '八相', '下段'].includes(foe.v.stance) ? 'block' : R() < .5 ? 'parry' : 'block') : null;
            if (foe && R() < .35 && add({ c: 'cut', t: Object.keys(TECH).find(x => x !== '突き' && TECH[x].includes(s.stance)) || '面' })) continue;
            if (foe && add({ c: g })) continue;
            if (u.ki < kiCap(u) && R() < .5 && add({ c: 'stance', s: s.stance === 'なし' ? '中段' : s.stance })) continue;
            if (add({ c: R() < .5 ? 'block' : 'parry' })) continue; add({ c: 'wait' }); continue; } } }
      const adj = known.filter(k => !k.gone && k.fl === s.fl && dist(k.i, s.i) === 1 && cutOK(s.fl, s.i, k.i)); // v526：もういないと分かった所（gone）は斬らない（近江屋で見廻組3人が表の階段の下で空を突き続けた）
      if (adj.length && s.armed && !u.fist) {
        const t = adj[0];
        if (st.kind === 'omiya' && u.side === 'mima' && (t.v.fist || (t.v.id === 1 && !(st.__strat && st.__strat.nothrustN))) && !(st.__strat && st.__strat.nokill) && Math.abs(relA(s.i, s.dir, t.i)) <= 60.5) { if (add({ c: 'thrust' })) continue; } /* v263（作戦会議）：素手の藤吉と、受けを重ねる中岡には、速い突き（鎬で受けるでは止まらない） */ const rel = (angVert(s.i, t.i) - s.dir + 6) % 6;
        if (Math.abs(relA(s.i, s.dir, t.i)) > 60.5) { if (!add({ c: rel === 3 ? 'about' : rel < 3 ? 'tr' : 'tl' })) break; continue; }
        const left = TEMAX - (u.delay || 0) - planTime(plan); const r = R();
        const techs = Object.keys(TECH).filter(x => x !== '突き' && TECH[x].includes(s.stance));
        const tech = techs.length ? techs[Math.floor(R() * techs.length)] : null;
        if (r < 0.3 && left >= 3 && tech) { add({ c: R() < 0.5 ? 'block' : 'parry' }); add({ c: 'cut', t: tech }); }
        else if (r < 0.5 && left >= 3 && u.ki < kiCap(u)) { const st2 = ['上段', '中段', '下段'].filter(x => canShift(s.stance, x))[Math.floor(R() * 2)]; add({ c: 'stance', s: st2 }); const t2 = Object.keys(TECH).filter(x => x !== '突き' && TECH[x].includes(st2)); if (t2.length) add({ c: 'cut', t: t2[0] }); }
        else if (r < 0.65 && ['中段', '下段'].includes(s.stance)) { add({ c: 'thrust' }); add({ c: 'parry' }); }
        else if (tech) { if (!add({ c: 'cut', t: tech })) add({ c: 'block' }); }
        else { add({ c: 'stance', s: '上段' }); }
        if (planTime(plan) >= TEMAX - 1) { add({ c: 'block' }); }
        continue;
      }
      // 目標：見廻組は龍馬へ。土佐は刀を取って近くの敵へ、いなければ待ち構える
      let goal = ikGoal;
      if (!goal && st.kind === 'omiya' && u.side === 'mima' && alive(st.units[0])) { // v696（ログ 12-25 20:11）：龍馬が樽か一階で消えたら、もういない所に集まらず、手分けして近い出口へ追う（樽の上で3人が詰まって動けなくなっていた）
        const k0 = known.find(k => k.v.id === 0); if (k0 && k0.gone && (k0.fl === 0 || taruAt(k0.fl, k0.i))) {
          const near = [...EXITS[0]].sort((a, b) => dist(a, k0.i) - dist(b, k0.i) || a - b), ex = near.filter((e, k) => near.findIndex(q => dist(q, e) <= 2) === k).slice(0, 2), me = st.units.filter(w => w.side === 'mima' && alive(w)).sort((a, b) => a.id - b.id).indexOf(u), e = ex[me % ex.length];
          goal = [1, 2, 4].map(D => (fl, i) => fl === 0 && dist(i, e) <= D && !occupied(st, fl, i, u)); } }
      if (st.kind === 'omiya' && u.side === 'mima' && !goal) { // v303：見廻組のいちばん後ろのひとりは、龍馬の逃げ道（奥の階段・裏口）で見張る。v260 の物干しの見張りはやめた
        const ms = st.units.filter(w => w.side === 'mima' && alive(w)).sort((x, y) => x.id - y.id), gk = ms.length >= 3 && !((typeof process !== 'undefined' && process.env && process.env.NOGK)) ? ms[ms.length - 1] : null;
        const okF = STAIR.flights[0], mode = OMIYA_LOOK === 'auto' ? ((st.last['mima0'] ? st.last['mima0'].fl === 1 : true) ? 'bot' : 'gate') /* v518：龍馬は二階にいると分かっているので、渡辺ははじめから奥の階段の下へ（Claude が見廻組で指して2局とも5巡で勝った形） */ : OMIYA_LOOK; /* v490：二階に見廻組が上がったら、見張りは奥の階段の下へ回って逃げ道をふさぐ */
        const gk2 = (ms.length >= 3 && ms[ms.length - 2] === u || (gk === u || ms.length < 3) && u.id !== 6 && ms[ms.length - 1] === u) && u.fl === 0 && cy(u.i) < cy(20 * COLS) ? u : null, md = gk2 ? 'gate' : mode; // v703：裏にいる2人目は、裏木戸をふさぐ（渡辺が倒れても離れない）
        let pf = 0, post = okF.foot[0], look = okF.bot;
        if (md === 'bot') { pf = 1; post = okF.bot; look = okF.cells.find(c => c !== okF.bot && dist(c, okF.bot) === 1) || okF.bot; } // 奥の階段のいちばん下の段に立ってふさぐ
        else if (md === 'gate') { const gp = omiyaGate(); if (gp != null) { post = gp; look = okF.foot[0]; } }
        if (gk === u || gk2) {
          if (s.fl === pf && s.i === post) { const GKR = +((typeof process !== 'undefined' && process.env && process.env.GK_R) || 2), rk = known.find(k => k.v.id === 0 && k.fl === pf && dist(k.i, s.i) <= GKR), t = rk ? rk.i : look;
            if (rk && dist(rk.i, s.i) > 1 && Math.abs(relA(s.i, s.dir, rk.i)) <= 30.5 && add({ c: 'cut', t: Object.keys(TECH).find(x => TECH[x].includes(s.stance)) || '面' })) continue; /* v490：龍馬が下りてきたら、持ち場で斬りつけ続ける（横を走り抜けられないように） */ /* 龍馬が来たら、持ち場から動かずに斬る */
            if (rk && dist(rk.i, s.i) === 1 && cutOK(pf, s.i, rk.i) && Math.abs(relA(s.i, s.dir, rk.i)) <= 30.5 && add({ c: 'cut', t: Object.keys(TECH).find(x => TECH[x].includes(s.stance)) || '面' })) continue;
            if (Math.abs(relA(s.i, s.dir, t)) > 30.5) { const rel = (angVert(s.i, t) - s.dir + 6) % 6; if (add({ c: rel === 3 ? 'about' : rel < 3 ? 'tr' : 'tl' })) continue; }
            if (u.ki < kiCap(u) && add({ c: 'stance', s: s.stance === 'なし' ? '中段' : s.stance })) continue; if (add({ c: 'block' })) continue; add({ c: 'wait' }); continue; }
          goal = [(fl, i) => fl === pf && i === post && !occupied(st, fl, i, u), (fl, i) => fl === pf && dist(i, post) <= 1 && !occupied(st, fl, i, u)]; } }
      if (!goal && st.kind === 'omiya' && u.side === 'mima' && (st.__strat || {}).flankN && s.fl === 1) { const n1 = st.units[1]; // 作戦会議：中岡が正面の相手と向き合っていれば、横から当たる
        const front = alive(n1) && n1.fl === 1 && st.units.some(w => w !== u && w.side === 'mima' && alive(w) && w.fl === 1 && dist(w.i, n1.i) === 1 && zoneOf(n1, w.i) === '正面');
        if (front && dist(s.i, n1.i) <= 4 && !(dist(s.i, n1.i) === 1 && zoneOf(n1, s.i) !== '正面')) goal = [(fl, i) => fl === 1 && dist(i, n1.i) === 1 && zoneOf(n1, i) !== '正面' && !occupied(st, fl, i, u)]; }
      if (!goal && isYg(st.kind) && u.side === 'mima' && alive(st.units[0])) { // v528：芹沢が奥の間を出たら、門にいちばん近い刺客が門へ回って見張る（逃げ道をふさぐ）
        const YF = ygF(st), se = st.units[0], G = YAGI_GATE(YF), post = G.length ? G.slice().sort((x, y) => dist(x, se.i) - dist(y, se.i))[0] : -1;
        if (post >= 0 && se.fl === YF && HXI[YF][se.i].name !== '奥の間' && !(st.kind === 'yagi' && st.deploy && st.deploy.tosa && !st.found && YROOM.includes(HXI[YF][se.i].name))) { const ms = st.units.filter(w => w.side === 'mima' && alive(w) && w.fl === YF).sort((a, b) => dist(a.i, post) - dist(b.i, post) || a.id - b.id);
          if (ms[0] === u && s.fl === YF && dist(se.i, s.i) > 2) { if (s.i !== post) goal = [(fl, i) => fl === YF && i === post && !occupied(st, fl, i, u), (fl, i) => fl === YF && dist(i, post) <= 1 && !occupied(st, fl, i, u)];
            else { const want = angVert(post, se.i); if (want >= 0 && want !== s.dir) { const rel = (want - s.dir + 6) % 6; if (add({ c: rel === 3 ? 'about' : rel < 3 ? 'tr' : 'tl' })) continue; } if (u.ki < kiCap(u) && add({ c: 'stance', s: s.stance === 'なし' ? '中段' : s.stance })) continue; add({ c: 'wait' }); continue; } } } }
      if (!goal && st.kind === 'omiya' && u.side === 'mima' && alive(st.units[0]) && INTC && (INTC > 1 || Math.floor((st.seed >>> 0) / 20) % 2 === 0)) { // 先回りをするのは半分の対局（種で決める。INTC=2 で毎局、0 でなし）
         // 2026-12-24：先回り。龍馬の場所が分かったら、いちばん近い者は追い、ほかの者は逃げ道の先で待ちぶせる（さっきいた所を追って、すれ違わないように）
        const kr = known.find(k => k.v.id === 0 && !k.gone), near = kr && dist(kr.i, s.i) + (kr.fl !== s.fl ? 9 : 0);
        const cutter = kr && (INTN >= 4 || st.units.filter(w => w.side === 'mima' && alive(w) && w.id < 6 && (w.fl !== kr.fl || dist(w.i, kr.i) > 2)).sort((x, y) => y.id - x.id).slice(0, INTN).includes(u));
        if (kr && cutter && near > 2 && st.units.some(w => w !== u && w.side === 'mima' && alive(w) && w.fl === kr.fl && dist(w.i, kr.i) < near)) { const c = cutCell(kr.fl, kr.i, s.fl, s.i);
          if (c) { if (c[0] === s.fl && c[1] === s.i) { const want = kr.fl === s.fl ? angVert(s.i, kr.i) : s.dir; if (want !== s.dir) { const rel = (want - s.dir + 6) % 6; if (add({ c: rel === 3 ? 'about' : rel < 3 ? 'tr' : 'tl' })) continue; } if (add({ c: 'block' })) continue; }
            goal = [(fl, i) => fl === c[0] && i === c[1] && !occupied(st, fl, i, u), (fl, i) => fl === c[0] && dist(i, c[1]) <= 1 && !occupied(st, fl, i, u)]; } } }
      if (goal) {} else
      if (u.side === 'mima') { // 龍馬を見た・聞いた所へ。分からなければ、見つけた土佐の者の所、それもなければ龍馬の部屋（ryomaHint）
        const r0 = (isYg(st.kind) && alive(st.units[0]) ? { v: st.units[0], fl: st.units[0].fl, i: st.units[0].i } : null) || (st.kind === 'omiya' && alive(st.units[0]) && isRoof(st, st.units[0].fl, st.units[0].i) ? { v: st.units[0], fl: 1, i: st.units[0].i } : null) /* v264：屋根の瓦を踏む音で、龍馬の居場所は分かる */ || st.__hint || known.find(k => k.v.id === 0) || known.filter(k => k.fl === (isYg(st.kind) ? ygF(st) : 1) && !k.v.fist && !/屋根/.test(HXI[k.fl][k.i].name)).sort((a, b) => dist(a.i, s.i) - dist(b.i, s.i))[0] || st.ryomaHint;
        // 二階で龍馬の近くまで来たら、味方がもう1人来るまで間合いの外（3〜4マス）で待って、そろってから斬り込む
        const mates = st.units.filter(w => w !== u && w.side === 'mima' && alive(w) && w.fl === r0.fl && dist(w.i, r0.i) <= 5).length;
        if (s.fl === r0.fl && dist(s.i, r0.i) <= 5 && mates < 1 && !(st.__hint && (!st.__hint.v || !st.units.some(w => w !== u && w.side === 'mima' && alive(w)))) && (!st.maxTurn || st.turn < st.maxTurn - 1) && !isRoof(st, r0.fl, r0.i)) goal = [(fl, i) => fl === r0.fl && dist(i, r0.i) >= 3 && dist(i, r0.i) <= 4 && !occupied(st, fl, i, u)];
        else if (isYg(st.kind) && s.fl === r0.fl && dist(s.i, r0.i) <= 6) { // 八木邸：刺客は芹沢を囲む。まわりのマスを手分けして受け持つ（逃げ道をふさぐ）
          const ring = []; for (let d = 0; d < 6; d++) { const j = NB[r0.i * 6 + d]; if (j >= 0 && HXI[r0.fl][j].walk) ring.push(j); }
          const mates = st.units.filter(w => w.side === 'mima' && alive(w) && w.fl === r0.fl).sort((a, b) => dist(a.i, r0.i) - dist(b.i, r0.i) || a.id - b.id), taken = new Set(); let mine = -1;
          for (const w of mates) { const c = ring.filter(j => !taken.has(j)).sort((x, y) => dist(w.i, x) - dist(w.i, y) || x - y)[0]; if (c == null) break; taken.add(c); if (w === u) { mine = c; break; } }
          goal = (mine >= 0 ? [(fl, i) => fl === r0.fl && i === mine] : []).concat([1, 2, 3, 5].map(R0 => (fl, i) => fl === r0.fl && dist(i, r0.i) <= R0 && !occupied(st, fl, i, u))); }
        else { const rv = r0.v || st.units[0], busy = rv && st.units.some(w => w !== u && w.side === 'mima' && alive(w) && w.fl === r0.fl && dist(w.i, r0.i) <= 2 && zoneOf(rv, w.i) === '正面'); goal = (busy && rv.i === r0.i ? [(fl, i) => fl === r0.fl && dist(i, r0.i) === 1 && zoneOf(rv, i) !== '正面' && !occupied(st, fl, i, u)] : []).concat([1, 2, 3, 5].map(R0 => (fl, i) => fl === r0.fl && dist(i, r0.i) <= R0 && !occupied(st, fl, i, u))); } } // v259：味方が正面にいれば横・後ろへ
      else if (isYg(st.kind) && u.id === 0 && (s.armed || st.__flee) && (st.__flee ? known.some(k => k.fl === s.fl && dist(k.i, s.i) <= 7) : (u.life < u.mor || known.filter(k => k.fl === s.fl && dist(k.i, s.i) <= 4).length >= 2) && R() < .75)) { const ks = known.filter(k => k.fl === s.fl); // 芹沢は囲まれそうなら、敵から離れた所へ逃げる（門が近ければ通りへ）
        goal = [(fl, i) => HXI[fl][i].area === 'street' || (isYg(st.kind) && EXITS[fl].has(i)), ...[6, 5, 4].map(D => (fl, i) => ks.every(k => dist(k.i, i) >= D))]; }
      else if (isYg(st.kind) && u.side === 'tosa' && u.id !== 0 && s.armed && alive(st.units[0]) && st.__guard) { const se = st.units[0], ks = known.filter(k => k.fl === se.fl && dist(k.i, se.i) <= 7).sort((a, b) => dist(a.i, se.i) - dist(b.i, se.i));
        if (ks.length) { const e0 = ks[0]; goal = [(fl, i) => fl === se.fl && dist(i, se.i) === 1 && dist(i, e0.i) < dist(se.i, e0.i) && !occupied(st, fl, i, u), (fl, i) => fl === se.fl && dist(i, se.i) <= 2 && dist(i, e0.i) <= dist(se.i, e0.i) && !occupied(st, fl, i, u)]; } }
      else if (s.armed && known.length) { const k0 = known.sort((a, b) => (a.fl !== s.fl) - (b.fl !== s.fl) || dist(a.i, s.i) - dist(b.i, s.i))[0]; if (k0.fl === s.fl && dist(k0.i, s.i) <= (isYg(st.kind) ? 12 : 4)) { const busy = st.units.some(w => w !== u && w.side === u.side && alive(w) && w.fl === k0.fl && dist(w.i, k0.i) <= 2 && zoneOf(k0.v, w.i) === '正面'); goal = (busy ? [(fl, i) => fl === k0.fl && dist(i, k0.i) === 1 && zoneOf(k0.v, i) !== '正面' && !occupied(st, fl, i, u)] : []).concat([(fl, i) => fl === k0.fl && dist(i, k0.i) <= 1 && !occupied(st, fl, i, u)]); } } // v259：味方が正面にいれば横・後ろへ
      else if (!s.armed && u.fist) { goal = [(fl, i) => fl === 1 && HXI[1][i].name === '飯塚家の屋根']; }
      if (goal) { const sim = Object.assign({}, u, { fl: s.fl, i: s.i }); let path = null; for (const g of goal) { path = bfs(st, sim, g); if (path) break; }
        if (path && path.length > 1 && st.kind === 'omiya' && u.side === 'mima') { const sub = path[Math.min(path.length - 1, 7)], c = fastFirst(st, u, s, sub[0], sub[1], st.__strat && st.__strat.stealth && s.fl === 0 && !known.length); if (c && add(c)) continue; } // v262：見廻組は手数のいちばん少ない札の並びで
        if (path && path.length > 1) { const [nf, ni] = path[1];
          const d = dirTo(s.i, ni), sd = d === s.dir ? 'l' : d === (s.dir + 1) % 6 ? 'r' : null;
          if (!sd) { const r1 = (d - s.dir + 6) % 6, r2 = (d + 5 - s.dir + 6) % 6, rot = x => Math.min(x, 6 - x), rel = rot(r1) <= rot(r2) ? r1 : r2; if (rel === 3) { if (!add({ c: 'about' })) break; } else if (!add({ c: rel < 3 ? 'tr' : 'tl' })) break; continue; }
          const rn = path.length > 4 && !u.norun && (!['hanaya', 'teradaya'].includes(st.kind) || (() => { const n = canAdd(st, u, plan, { c: 'run', s: sd }) && applyPlan(st, u, plan.concat([{ c: 'run', s: sd }])); return n && path.some((q, k) => k > 1 && q[0] === n.fl && q[1] === n.i); })()); /* v671：花屋町は、走った先が道の上のときだけ走る（角を行きすぎて戻るのを防ぐ） */ if (rn && add({ c: 'run', s: sd })) continue; if (add({ c: 'fwd', s: sd })) continue; } }
      if (s.armed && u.ki < kiCap(u) && add({ c: 'stance', s: s.stance === 'なし' ? '中段' : s.stance })) continue;
      if (s.armed && add({ c: 'block' })) continue;
      add({ c: 'wait' });
    }
    return plan;
  }
  function aiReact(st, u, v) { if (dist(u.i, v.i) <= 2 && u.armed) return [{ c: 'block' }, { c: 'stance', s: '中段' }]; return null; }
  const canStep = (fl, i, d) => !!mvOK(fl, i, d);

  // ---------- 強い AI：候補の計画を、相手の手をいくつか想定して試し、平均でいちばん得なものを選ぶ ----------
  const SDC = {}; function streetDist(fl, i) { if (!SDC[fl]) { const D = new Int16Array(N).fill(999), q = []; for (let j = 0; j < N; j++) if (HXI[fl][j] && (HXI[fl][j].area === 'street' || ((fl === 15 || fl === 3) && EXITS[fl].has(j)))) { D[j] = 0; q.push(j); }
      for (let h = 0; h < q.length; h++) { const a = q[h]; for (let d = 0; d < 6; d++) { const b = NB[a * 6 + d]; if (b >= 0 && D[b] === 999 && mvOK(fl, b, (d + 3) % 6)) { D[b] = D[a] + 1; q.push(b); } } } SDC[fl] = D; } return SDC[fl][i]; }
  const SW0 = { dl: 1.2, ki: .8, fr: 1.2, sd: 1.5, bk: 3, wd: 6 };
  function sideScore(st, sd, sw) { const W = sw ? Object.assign({}, SW0, sw) : SW0; let v = 0;
    if (st.kind === 'sakurada') { const ii = st.units.find(u => u.kago), rs = st.units.filter(u => u.side === 'tosa' && alive(u)); // 浪士は駕籠に近づくほど得
      if (ii && !ii.out && rs.length) { const d = Math.min(...rs.map(u => dist(u.i, ii.i))); v += (sd === 'tosa' ? -1 : 1) * d * 2; }
      if (ii) v += (sd === 'tosa' ? 1 : -1) * ((ii.mor - ii.life) / 2 * 15 + (ii.out ? 60 : 0)); }
    if (isYg(st.kind)) { const se = st.units[0]; v += (sd === 'mima' ? 1 : -1) * ((se.mor - se.life) / 2 * 15 + (se.out ? 60 : 0));
      if (alive(se)) { const ms = st.units.filter(w => w.side === 'mima' && alive(w) && w.fl === se.fl), sg = sd === 'tosa' ? 1 : -1;
        const dmin = ms.length ? Math.min(...ms.map(w => dist(w.i, se.i))) : 9; v += sg * Math.min(dmin, 6) * 5;
        if (sd === 'mima') v -= ms.reduce((t, w) => t + Math.min(dist(w.i, se.i), 10), 0) * 1.5; // 刺客は、みなで芹沢に詰め寄るほど得
        const ds = streetDist(se.fl, se.i); v -= sg * Math.min(ds, 30) * 2.5;
        for (const w of ms) if (dist(w.i, se.i) <= 3 && st.units.some(g => g.side === 'tosa' && g.id !== 0 && alive(g) && g.fl === se.fl && dist(g.i, w.i) < dist(se.i, w.i) && dist(g.i, se.i) <= 2)) v += sg * 6; } }
    if (st.kind === 'sanjo') for (const [w, sg] of [[st.units[0], -1], [st.units.find(x => x.short === '井上'), 1]]) { const g = (sd === 'mima' ? 1 : -1) * sg; v -= g * ((w.mor - w.life) / 2 * 8 + (w.out ? 40 : 0));
        const ds = st.units.filter(m => m.side !== w.side && alive(m)).map(m => Math.min(dist(m.i, w.i), 20)); if (ds.length) v += g * ds.reduce((a, b) => a + b, 0) / ds.length * .8; }
    if (st.kind === 'sanjo') { const w = st.units[0], P = st.units.filter(m => m.side === 'tosa' && m !== w && alive(m)), M = st.units.filter(m => m.side === 'mima' && alive(m)); // v670：ひとりの菅野は、敵が二人以上いるうちは助太刀の来る方へ下がって時間をかせぐ（戸ごしに見えるようになって、すぐ囲まれるため）
      if (alive(w) && P.length && M.length > 1) { const p = Math.min(...P.map(m => dist(m.i, w.i))), e = Math.min(...M.map(m => dist(m.i, w.i))); if (p > 3) v += (sd === 'tosa' ? 1 : 0) * (Math.min(e, 6) * SJ_E - Math.min(p, 20) * SJ_P); } }
    if (st.kind === 'teradaya') { const w = st.units[0], o = st.units[2], g = sd === 'tosa' ? 1 : -1, M = st.units.filter(m => m.side === 'mima' && alive(m)); v -= g * ((w.mor - w.life) / 2 * 9 + (w.out ? 60 : 0)); // v674：龍馬は逃げ口へ急ぐ。捕り方はみなで龍馬に詰め寄る。お龍は知らせるまで二階へ
      v += g * (st.awake ? 25 : alive(o) ? -Math.min(tdG(o.fl, o.i, 12, STAIRS[1].top[0]), 20) * 2 : 0);
      if (alive(w)) { v -= g * Math.min(tdD(w.fl, w.i), 50) * TD_X; const ds = M.map(m => Math.min(tdG(m.fl, m.i, w.fl, w.i), 30)); if (ds.length) v += g * (sd === 'tosa' ? Math.min(...ds.map(x => Math.min(x, 4))) * 1.2 : Math.min(...ds.map(x => Math.min(x, 14))) * 1.5 + ds.reduce((a, b) => a + b, 0) * .9); } }
    if (st.kind === 'hanaya') { const w = st.units[0], g = sd === 'tosa' ? 1 : -1, M = st.units.filter(m => m.side === 'mima' && alive(m)); v -= g * ((w.mor - w.life) / 2 * 9 + (w.out ? 60 : 0));
      if (alive(w)) { v -= g * Math.min(haD(w.fl, w.i), 50) * .7; const ds = M.map(m => Math.min(hyG(m.fl, m.i, w.fl, w.i), 30)); if (ds.length) v += g * (ds.map(x => Math.min(x, 14)).sort((a, b) => a - b).slice(0, HAN_M).reduce((a, b, _, A) => a + b / A.length, 0) * HAN_P + ds.reduce((a, b) => a + b, 0) / ds.length * HAN_A); } }
    if (st.kind === 'ikedaya' || st.kind === 'abura') { const ikD_ = st.kind === 'abura' ? abD : ikD, g = sd === 'tosa' ? 1 : -1, M = st.units.filter(w => w.side === 'mima' && alive(w)); for (const w of st.units) if (w.side === 'tosa') { if (w.esc) { v += g * 85; continue; } if (w.out) continue; v -= g * Math.min(ikD_(w.fl, w.i), 50) * 1.6;
        const ds = M.filter(m => m.fl === w.fl).map(m => dist(m.i, w.i)); v += g * Math.min(ds.length ? Math.min(...ds) : 8, 8) * .8; } }
    if (st.over) v += st.over.win === sd ? 200 : st.over.win === 'draw' ? 0 : -200;
    for (const u of st.units) { const sg = u.side === sd ? 1 : -1; let x = 0;
      x -= u.out ? 30 : 0; x -= (u.mor - u.life) / 2 * W.wd; x -= Math.min(u.delay || 0, 4) * W.dl; x += (u.ki || 0) * W.ki; x -= u.armed || u.fist ? 0 : 4;
      if (!u.out) { // 位置：相手を正面に置き、相手の正面には立たない
        for (const w of st.units) { if (w.side === u.side || w.out || w.fl !== u.fl) continue; const d = dist(u.i, w.i);
          if (d <= 2) { if (frontArc(u, w)) x += W.fr; const z = zoneOf(w, u.i); if (z === '横') x += W.sd; if (z === '背後') x += W.bk; } } }
      if (!u.out && st.terr && st.units.some(w => w.side !== u.side && !w.out && dist(u.i, w.i) <= 4)) x += tval(st, u.fl, u.i) * .9;
      v += sg * x; }
    return v; }
  // v279：同時に指すゲームなので、自分の手と相手の手の表（損得）を作り、読まれても損の少ない「手の混ぜ方」を求めて、その割合で選ぶ
  function mutants(st, u, base, seen) { const out = [], lim = TEMAX - (u.delay || 0);
    if (!u.armed) return out; const ins = ['block'].concat((u.sp || []).filter(x => CARDS[x] && (x === 'mikiri' || CARDS[x].k === 'atk')));
    for (const c of base) for (let k = 0; k <= c.length && k < 5; k++) for (const g of ins) { const m = c.slice(0, k).concat([{ c: g }], c.slice(k)); while (m.length && planTime(m) > lim) m.pop();
      const key = JSON.stringify(m); if (seen.has(key) || !m.length || !m.every((a, j) => canAdd(st, u, m.slice(0, j), a)) || !applyPlan(st, u, m).ok) continue; seen.add(key); out.push(m); } return out; }
  function nashPick(st, u, R, opt, cands, seen) {
    const foe = st.units.filter(w => w.side !== u.side && alive(w) && w.fl === u.fl).sort((a, b) => dist(a.i, u.i) - dist(b.i, u.i))[0]; if (!foe) return null;
    const fseen = new Set(), fc = []; for (let t = 0; t < (opt.n || 14) * 3 && fc.length < (opt.n || 14); t++) { const p = aiPlan(st, foe, R), key = JSON.stringify(p); if (!fseen.has(key)) { fseen.add(key); fc.push(p); } }
    if (dist(foe.i, u.i) <= 3) { const mm = mutants(st, foe, fc.slice(0, opt.mut || 2), fseen); fc.push(...mm.slice(0, opt.mx || 40)); }
    const mine = cands.slice(); if (dist(foe.i, u.i) <= 3) mine.push(...mutants(st, u, cands.slice(0, opt.mut || 2), seen).slice(0, opt.mx || 40));
    const others = {}; for (const w of st.units) if (w !== u && w !== foe) others[w.id] = (opt.fixed || {})[w.id] || aiPlan(st, w, R);
    const S = opt.ns || 3, seeds = []; for (let k = 0; k < S; k++) seeds.push(Math.floor(R() * 1e9));
    const M = mine.length, F = fc.length, A = []; // A[i][j]：自分 i・相手 j のときの自分の得点
    for (let i = 0; i < M; i++) { A.push([]); for (let j = 0; j < F; j++) { let sum = 0;
      for (const sd of seeds) { const sim = JSON.parse(JSON.stringify(st)); sim.seed = sd; const pl = Object.assign({}, others, { [u.id]: mine[i], [foe.id]: fc[j] });
        try { resolveTurn(sim, pl, {}); checkOver(sim); for (let d = 1; d < (opt.depth || 1) && !sim.over; d++) { const R2 = rng(sd + d), p2 = {}; for (const w of sim.units) p2[w.id] = aiPlan(sim, w, R2); resolveTurn(sim, p2, {}); checkOver(sim); } sum += sideScore(sim, u.side, opt.sw); } catch (e) { sum -= 999; } }
      A[i].push(sum / S); } }
    // 後悔の少ない割合（regret matching）を両方で求める。最後の平均の割合が、読まれても損の少ない混ぜ方
    const rp = new Float64Array(M), rq = new Float64Array(F), sp = new Float64Array(M), sq = new Float64Array(F), p = new Float64Array(M), q = new Float64Array(F);
    const norm = (r, out) => { let t = 0; for (let k = 0; k < r.length; k++) t += Math.max(0, r[k]); for (let k = 0; k < r.length; k++) out[k] = t > 0 ? Math.max(0, r[k]) / t : 1 / r.length; };
    for (let it = 0; it < (opt.it || 3000); it++) { norm(rp, p); norm(rq, q);
      const ui = new Float64Array(M), uj = new Float64Array(F); let v = 0;
      for (let i = 0; i < M; i++) for (let j = 0; j < F; j++) { const a = A[i][j]; ui[i] += a * q[j]; uj[j] -= a * p[i]; }
      for (let i = 0; i < M; i++) v += p[i] * ui[i]; let w = 0; for (let j = 0; j < F; j++) w += q[j] * uj[j];
      for (let i = 0; i < M; i++) { rp[i] = Math.max(0, rp[i] + ui[i] - v); sp[i] += p[i]; } for (let j = 0; j < F; j++) { rq[j] = Math.max(0, rq[j] + uj[j] - w); sq[j] += q[j]; } } // regret matching+
    let t = 0; const tot = sp.reduce((a, b) => a + b, 0); for (let i = 0; i < M; i++) if (sp[i] / tot < .03) sp[i] = 0; // ごく小さい割合は捨てる
    const tot2 = sp.reduce((a, b) => a + b, 0); let x = R() * tot2; for (let i = 0; i < M; i++) { x -= sp[i]; if (x <= 0) return mine[i]; } return mine[0]; }
  // v613：八木邸（新）の芹沢は、広い奥の間で囲まれる前に、押入の横の「通り口」（H3）へ入る。入り口は次の間と土間の戸だけなので、いちどに斬られにくい
  const NOOK = 7 * COLS + 2;
  function nookPlan(st, u) { if (st.kind !== 'yagi2' || !alive(u) || u.side !== 'tosa') return null;
    if (u.id === 2) { // v617：平間は次の間に1人で残らず、奥の間の芹沢のそばへ寄る（同じ対局で、次の間で山南に先に倒された）
      const V2 = visibleTo(st, u.side); if (st.units.some(v => v.side !== u.side && alive(v) && V2.has(v.id) && v.fl === u.fl && dist(v.i, u.i) <= 2)) return null;
      const se = st.units[0]; if (!alive(se) || dist(u.i, se.i) <= 2) return null; const post = [se.i - 1, se.i + 1, se.i - COLS, se.i + COLS, se.i - COLS - 1, se.i + COLS - 1, se.i - COLS + 1, se.i + COLS + 1].filter(i => i >= 0 && i < N && HXI[u.fl][i] && HXI[u.fl][i].walk && dist(i, se.i) === 1 && !occupied(st, u.fl, i, u)).sort((a, b) => dist(a, u.i) - dist(b, u.i))[0];
      if (post == null) return null; const w = walkTo(st, u, post); return w.length ? w : null; }
    if (u.id !== 0) return null;
    const V = visibleTo(st, u.side), foes = st.units.filter(v => v.side !== u.side && alive(v) && V.has(v.id)); if (foes.some(v => v.fl === u.fl && dist(v.i, u.i) <= 2)) return null;
    const plan = [], fd = (i, dir, to) => { const w = angVert(i, to), r = (w - dir + 6) % 6; return r === 0 ? null : { c: r === 3 ? 'about' : r < 3 ? 'tr' : 'tl' }; };
    const path = u.i === NOOK ? [] : bfs(st, Object.assign({}, u), (f, i) => i === NOOK); if (!path) return null;
    for (let n = 0; n < 8; n++) { const s = applyPlan(st, u, plan), k = path.findIndex(p => p[1] === s.i), nx = path[k + 1]; if (s.i === NOOK || k < 0 || !nx) break;
      let best = null; for (const c of [{ c: 'fwd', s: 'l' }, { c: 'fwd', s: 'r' }, { c: 'run' }, { c: 'stepl' }, { c: 'stepr' }]) { if (!canAdd(st, u, plan, c)) continue; const t = applyPlan(st, u, plan.concat([c])), j = path.findIndex(p => p[1] === t.i); if (j > k && (!best || j > best[0])) best = [j, c]; }
      if (!best) { const w = dirTo(s.i, nx[1]), r = (w - s.dir + 6) % 6, c = { c: r === 3 ? 'about' : r < 3 ? 'tr' : 'tl' }; if (w < 0 || !canAdd(st, u, plan, c)) break; plan.push(c); continue; }
      plan.push(best[1]); }
    const e = applyPlan(st, u, plan); if (e.i === NOOK) for (let n = 0; n < 3; n++) { const t = applyPlan(st, u, plan), f = foes.slice().sort((a, b) => dist(a.i, NOOK) - dist(b.i, NOOK))[0], c = fd(NOOK, t.dir, f ? f.i : 5 * COLS + 2); if (!c || !canAdd(st, u, plan, c)) break; plan.push(c); }
    return plan; }
  // 逃げ道の先回り：盤（壁と階段）だけで、龍馬から出口までの道と、自分からの歩数をくらべ、先に着ける最初のマスを返す
  const INTC = +((typeof process !== 'undefined' && process.env && process.env.INTC) || 1);
  const INTN = +((typeof process !== 'undefined' && process.env && process.env.INTN) || 1); // 先回りする人数（渡辺は奥の階段の見張りのまま）
  const WD = new Map(); function walkD(fl, i) { const key = fl * N + i; let D = WD.get(key); if (D) return D; if (WD.size > 1500) WD.clear(); D = new Int16Array(2 * N).fill(999); const q = [key]; D[key] = 0;
    for (let h = 0; h < q.length; h++) { const f = Math.floor(q[h] / N), c = q[h] % N; for (let d = 0; d < 6; d++) { const t = stepTo(f, c, d); if (!t || t[0] > 1) continue; const k = t[0] * N + t[1]; if (D[k] === 999) { D[k] = D[q[h]] + 1; q.push(k); } } } WD.set(key, D); return D; }
  function cutCell(rf, ri, uf, ui) { const R0 = walkD(rf, ri), U0 = walkD(uf, ui); let best = null, bd = 1e9; for (const e of EXITS[0]) { const d = R0[e]; if (d < bd) { bd = d; best = e; } } if (best == null || bd >= 999) return null;
    const E0 = walkD(0, best); let c = [rf, ri]; for (let k = 1; k <= bd; k++) { let nx = null; for (let d = 0; d < 6 && !nx; d++) { const t = stepTo(c[0], c[1], d); if (t && t[0] < 2 && E0[t[0] * N + t[1]] === bd - k) nx = t; } if (!nx) return null; c = nx; if (U0[c[0] * N + c[1]] <= k - 1) return c; }
    return null; }
  // 近江屋の土佐の作戦（v693：二階が昔の図の並びになった盤）。対局ごとに種で決める：表へ抜ける 5割・奥へ逃げる 3割・ほかはふつうの AI
  //   どちらも、物干し→土間の屋根→樽（R17→R16→Q17）で裏庭へ降りる。表＝通り庭を走って通りの端へ、奥＝裏木戸を抜けてお堂へ
  //   中岡は階段の口（AE12）で、1人ずつ上がってくる見廻組を止める。裏庭や樽に敵がいるときは、龍馬は屋根の端（S17）で待つ
  const omiyaMode = st => { if (st.kind !== 'omiya') return ''; const F0 = typeof process !== 'undefined' && process.env && process.env.OMIYA_MODE; if (F0) return F0 === 'ai' ? '' : F0; const k = (st.seed >>> 0) % 10; return k < 5 ? 'hide' : k < 8 ? 'back' : ''; };
  // 樽の上か、樽の下の裏庭に、見廻組がいる（見えている・2巡のうちに見た・聞いた）
  function taruFoe(st, V) { return st.units.some(w => { if (w.side !== 'mima' || !alive(w)) return false; const l = V.has(w.id) ? w : (st.last || {})['tosa' + w.id]; if (!l || l.gone || (l !== w && !(l.t >= st.turn - 2))) return false; return taruAt(l.fl, l.i) || (l.fl === 0 && HXI[0][l.i].name === '裏庭' && dist(l.i, STAIR.flights[0].foot[0]) <= 5); }); }
  function omiyaPlan(st, u) { const m = omiyaMode(st); if (!m || u.side !== 'tosa' || !alive(u) || u.id > 1 || st.turn < 2 || !u.armed || !alive(st.units[0])) return null;
    const V = visibleTo(st, u.side), foes = st.units.filter(v => v.side !== u.side && alive(v) && V.has(v.id) && v.fl === u.fl); if (foes.some(v => dist(v.i, u.i) <= 2)) return null; // 間近なら、ふつうの AI が斬り合う
    let tgt, look = null; const P90 = id => at90(0, id);
    if (u.id === 1) { tgt = P90((typeof process !== 'undefined' && process.env && process.env.NK) || 'AE12'); look = P90((typeof process !== 'undefined' && process.env && process.env.NL) || 'AE13'); if (u.fl !== 1) return null; }
    else if (u.fl === 1 && taruFoe(st, V)) { tgt = P90('S17'); look = P90('R17'); } // v693：樽や裏庭に敵がいるときは、屋根の端で待って、昇ってくる敵を斬る（樽の上は守り−2）
    else if (m === 'back') tgt = P90('G7');
    else if (u.fl === 1) tgt = P90('O15'); // v693：表へ抜けるときも、まず樽から裏庭へ降りて、通り庭を走る
    else tgt = P90(Math.floor((st.seed >>> 0) / 10) % 2 ? 'AT23' : 'AT1');
    const plan = [], path = u.i === tgt ? [] : bfs(st, Object.assign({}, u), (f, i) => i === tgt); if (!path) return null;
    for (let n = 0; n < 8; n++) { const s = applyPlan(st, u, plan), k = path.findIndex(p => p[0] === s.fl && p[1] === s.i), nx = path[k + 1]; if (s.i === tgt || k < 0 || !nx) break;
      let best = null; for (const c of [{ c: 'fwd', s: 'l' }, { c: 'fwd', s: 'r' }, { c: 'run' }, { c: 'tl' }, { c: 'tr' }, { c: 'stepl' }, { c: 'stepr' }, { c: 'about' }]) { if (!canAdd(st, u, plan, c)) continue; const t = applyPlan(st, u, plan.concat([c])), j = path.findIndex(p => p[0] === t.fl && p[1] === t.i); if (j > k && (!best || j > best[0])) best = [j, c]; }
      if (!best) { const w = dirTo(s.i, nx[1]), r = (w - s.dir + 6) % 6, c = { c: r === 3 ? 'about' : r < 3 ? 'tr' : 'tl' }; if (w < 0 || !canAdd(st, u, plan, c)) break; plan.push(c); continue; }
      plan.push(best[1]); }
    if (u.id === 0 && u.fl === 1 && taruFoe(st, V) && applyPlan(st, u, plan).i === tgt && canAdd(st, u, plan, { c: 'tanzutsu' }) && st.units.some(w => w.side === 'mima' && alive(w) && V.has(w.id) && taruAt(w.fl, w.i) && w.life <= 6 && dist(w.i, tgt) <= 3)) plan.push({ c: 'tanzutsu' }); // 樽の上の敵には短筒
    if (look != null) for (let n = 0; n < 3; n++) { const t = applyPlan(st, u, plan), r = (angVert(t.i, look) - t.dir + 6) % 6; if (t.i !== tgt || r === 0) break; const c = { c: r === 3 ? 'about' : r < 3 ? 'tr' : 'tl' }; if (!canAdd(st, u, plan, c)) break; plan.push(c); }
    return plan; }
  const CLOSERS = ['omiya', 'yagi', 'yagi2', 'honma', 'sumiya', 'ikedaya', 'hanaya', 'teradaya', 'sanjo', 'abura'];
  function aiSmart(st, u, R, opt = {}) { TEMAX = st.temax || 4; { st = wnView(st, u); const gp = guardPlan(st, u) || arPlan(st, u, R) || dcPlan(st, u) || kgPlan(st, u) || hmRun(st, u, R); if (gp) return gp; let tv = tiedView(st, u); if (!tv || st.sn) tv = hintView(tv || st, u) || tv; if (tv) st = tv; } opt = Object.assign(st.kind === 'duel' ? { k: 48, n: 30, depth: 2, rob: .3, mut: 2 } : {}, opt); // v278：決闘は、2ターン先まで打ってみて、最悪の場合も3割考え、受け・特技の差し込みも試す
    { const b = yagiGuess(st, u); if (b) { st = b; u = b.units[u.id]; } } // v680
    { const lp = st.kind === 'aratame' || st.dc || st.kg ? null : learnPlan(st, u); /* v853：だれが間者かは毎回ちがう */ if (lp) return lp; }
    { const nk = nookPlan(st, u); if (nk) return nk; }
    { const op = omiyaPlan(st, u); if (op) return op; }
    if (st.kind === 'sannin' && u.side === 'mima' && alive(u)) { const V = visibleTo(st, 'mima'); if (!st.units.some(w => w.side !== 'mima' && alive(w) && V.has(w.id) && w.fl === u.fl && dist(w.i, u.i) <= 3)) return aiPlan(st, u, R); } // v795：敵が近くに見えるまでは、斬られるのを怖がって立ち止まらない
    if (!alive(u) || honmaRiver(st, u)) return aiPlan(st, u, R);
    const N = opt.n || 14, K = opt.k || 6, seen = new Set(), cands = [];
    for (let t = 0; t < N * 3 && cands.length < N; t++) { const p = aiPlan(st, u, R), key = JSON.stringify(p); if (!seen.has(key)) { seen.add(key); cands.push(p); } }
    if (isYg(st.kind) && u.side === 'tosa') for (let t = 0; t < 6; t++) { st.__flee = u.id === 0; st.__guard = u.id !== 0; let p; try { p = aiPlan(st, u, R); } finally { st.__flee = st.__guard = false; } const key = JSON.stringify(p); if (!seen.has(key)) { seen.add(key); cands.push(p); } }
    // v660：逃げる側は、戸を通った直後に閉じる手も候補に（追う敵が同じ階で6マス以内のとき）
    if (st.kind === 'duel' || CLOSERS.includes(st.kind) && u.side === 'tosa') { const V = visibleTo(st, u.side); if (st.units.some(w => w.side !== u.side && alive(w) && w.fl === u.fl && V.has(w.id) && dist(w.i, u.i) <= 6)) { let nx = 0;
        for (const p of [[]].concat(cands.slice())) for (let k = 0; k <= p.length && nx < 4; k++) { const h = p.slice(0, k); if (!(k ? applyPlan(st, u, h).thr : u.thr) || !canAdd(st, u, h, { c: 'close' })) continue; /* v886：AI は通った直後だけ */ const m = h.concat([{ c: 'close' }]); for (const a of p.slice(k)) { if (!canAdd(st, u, m, a)) break; m.push(a); } const key = JSON.stringify(m); if (!seen.has(key)) { seen.add(key); cands.push(m); nx++; } break; } } }
    // v749：油小路の新選組は、走り抜ける相手を途中で斬る手も候補に（動いてから斬る・待って斬る・続けて斬る）
    if (st.kind === 'abura' && u.side === 'mima' && u.armed) { const V = visibleTo(st, 'mima'), F0 = st.units.filter(w => w.side === 'tosa' && alive(w) && V.has(w.id) && dist(w.i, u.i) <= 9).sort((a, b) => dist(a.i, u.i) - dist(b.i, u.i)).slice(0, 2); let nx = 0;
      if (F0.length) { const T0 = Object.keys(TECH).filter(x => x !== '突き' && TECH[x].includes(u.stance)), A = [...T0.slice(0, 2).map(t => ({ c: 'cut', t })), { c: 'thrust' }], base = [[]], q0 = angVert(u.i, F0[0].i), r0 = (q0 - u.dir + 6) % 6; if (r0) base.push(r0 === 3 ? [{ c: 'about' }] : Array(Math.min(r0, 6 - r0)).fill({ c: r0 < 3 ? 'tr' : 'tl' })); for (const p of cands.slice(0, 6)) for (let k = 1; k <= Math.min(3, p.length); k++) base.push(p.slice(0, k));
        for (const h of base) for (const w8 of [0, 1]) { if (nx >= 22) break; const at = A[(nx + u.id) % A.length], m = h.slice(); if (w8) { if (!canAdd(st, u, m, { c: 'wait' })) continue; m.push({ c: 'wait' }); } if (!canAdd(st, u, m, at)) continue; m.push(at); while (canAdd(st, u, m, at) && m.length < 6) m.push(at); const key = JSON.stringify(m); if (!seen.has(key)) { seen.add(key); cands.push(m); nx++; } } } }
    // v671：花屋町の二階では、1〜2手だけ進んで残りを受けにする手も候補に（暗がりへ走りこんで、無防備のまま斬られるのを防ぐ）
    if (st.kind === 'hanaya' && u.fl === 18 && u.side === 'mima' && HAN_C) for (const p of cands.slice(0, 5)) for (const k of [1, 2]) { if (p.length <= k) continue; const m = p.slice(0, k); while (canAdd(st, u, m, { c: 'block' }) && m.length < 6) m.push({ c: 'block' }); const key = JSON.stringify(m); if (!seen.has(key) && m.length > k) { seen.add(key); cands.push(m); } }
    // v693：近江屋の龍馬・中岡は、樽や裏庭に敵がいるあいだは樽へ降りない（樽の上は守り−2で、出合いがしらに斬られる）
    if (st.kind === 'omiya' && u.side === 'tosa' && u.fl === 1 && !taruAt(1, u.i) && taruFoe(st, visibleTo(st, 'tosa'))) for (let k = cands.length - 1; k >= 0; k--) if (applyPlan(st, u, cands[k]).path.some(p => taruAt(p[0], p[1]))) cands.splice(k, 1);
    // 受けて待つ手も必ず候補に（v671：花屋町で攻める側は、一階と階段の途中では、敵が近くにいないかぎり止まらない）
    if (!(['hanaya', 'teradaya'].includes(st.kind) && u.side === 'mima' && (u.fl === (st.kind === 'hanaya' ? 17 : 10) || isStairs(u.fl, u.i)) && cands.length && !st.units.some(w => w.side !== u.side && alive(w) && w.fl === u.fl && dist(w.i, u.i) <= (isStairs(u.fl, u.i) ? 2 : 6)))) for (const extra of [[{ c: 'block' }, { c: 'block' }, { c: 'block' }], [{ c: 'wait' }, { c: 'wait' }, { c: 'wait' }, { c: 'wait' }, { c: 'wait' }]]) { const key = JSON.stringify(extra); if (!seen.has(key) && !(extra[0].c === 'oji' && !foeNear(st, u, u.i)) && applyPlan(st, u, extra).ok) { seen.add(key); cands.push(extra); } }
    // 相手と味方の手は、ふつうの AI からいくつか引いておき、どの候補にも同じものを当てる（比べやすく）
    // 相手の手：ふつうの AI に加え、八木邸では芹沢側の「逃げる・守る」手も半分の世界で想定する。味方で先に決まった手（opt.fixed）はそのまま使う
    const fx = opt.fixed || {}, worlds = []; for (let k = 0; k < K; k++) { const pl = {}; for (const w of st.units) { if (w === u) continue; if (fx[w.id]) { pl[w.id] = fx[w.id]; continue; }
        if (isYg(st.kind) && w.side === 'tosa' && w.side !== u.side && k % 2) { st.__flee = w.id === 0; st.__guard = w.id !== 0; try { pl[w.id] = aiPlan(st, w, R); } finally { st.__flee = st.__guard = false; } }
        else pl[w.id] = opt.lvl && w.side !== u.side && k < opt.lvl ? aiSmart(st, w, R, { k: 6, rob: 0, mut: 0, n: 10 }) : aiPlan(st, w, R); } // 相手も読んでくる世界
      worlds.push({ pl, seed: Math.floor(R() * 1e9) }); }
    // 相手が斬ってくる時を変えた世界（人はいちばん嫌な時に打ってくる）。となりか2マスの相手だけ
    if (opt.adv) for (const w of st.units) { if (w.side === u.side || !alive(w) || !w.armed || w.fl !== u.fl || dist(w.i, u.i) > 2 || fx[w.id]) continue;
      const tech = Object.keys(TECH).find(x => x !== '突き' && TECH[x].includes(w.stance)), atk = tech ? { c: 'cut', t: tech } : { c: 'thrust' }; // v522：2マス先もふつうに斬れる（踏み込む（旧）はやめた）
      for (let k = 0; k < opt.adv; k++) { const base = worlds[k % worlds.length], lim = TEMAX - (w.delay || 0), m = [];
        for (let j = 0; j < k && planTime(m) < lim - 2; j++) m.push({ c: 'wait' }); m.push(atk); while (planTime(m) < lim) m.push({ c: 'block' }); while (planTime(m) > lim) m.pop();
        if (!m.length || !applyPlan(st, w, m).ok) continue; worlds.push({ pl: Object.assign({}, base.pl, { [w.id]: m }), seed: Math.floor(R() * 1e9) }); } }
    if (opt.nash) { const r = nashPick(st, u, R, opt, cands, seen); if (r) { useOpen(st); return r; } }
    let best = cands[0], bv = -1e9; const scored = [];
    const evalPlan = c => { const vs = [];
      for (const W of worlds) { const sim = JSON.parse(JSON.stringify(st)); sim.seed = W.seed; sim.kd = null; /* 試しの盤では、だれが知っているかは数えない（速さ） */ const pl = Object.assign({}, W.pl, { [u.id]: c });
        try { resolveTurn(sim, pl, {}); checkOver(sim);
          for (let d = 1; d < (opt.depth || 1) && !sim.over; d++) { const R2 = rng(W.seed + d), p2 = {}; for (const w of sim.units) p2[w.id] = opt.rp && alive(w) ? aiSmart(sim, w, R2, opt.rp) : aiPlan(sim, w, R2); resolveTurn(sim, p2, {}); checkOver(sim); } // 次のターンも、ふつうの AI で打ってみる
        } catch (e) { vs.push(-999); continue; } vs.push(sideScore(sim, u.side, opt.sw)); }
      const mean = vs.reduce((a, b) => a + b, 0) / vs.length, lo = Math.min(...vs), sum = mean * (1 - (opt.rob || 0)) + lo * (opt.rob || 0);
      scored.push([sum, c]); if (sum > bv) { bv = sum; best = c; } };
    for (const c of cands) evalPlan(c);
    if (opt.mut && u.armed && st.units.some(w => w.side !== u.side && alive(w) && w.fl === u.fl && dist(w.i, u.i) <= 3)) {
      const lim = TEMAX - (u.delay || 0), top = scored.slice().sort((x, y) => y[0] - x[0]).slice(0, opt.mut).map(x => x[1]);
      const ins = ['block'].concat((u.sp || []).filter(x => CARDS[x] && (x === 'mikiri' || CARDS[x].k === 'atk')));
      for (const c of top) for (let k = 0; k <= c.length && k < 5; k++) for (const g of ins) {
        const m = c.slice(0, k).concat([{ c: g }], c.slice(k)); while (m.length && planTime(m) > lim) m.pop();
        const key = JSON.stringify(m); if (seen.has(key) || !m.length || !m.every((a, j) => canAdd(st, u, m.slice(0, j), a)) || !applyPlan(st, u, m).ok) continue; seen.add(key); evalPlan(m); } }
    if (repOn(st, u) && repBad(st, u, best)) { const alt = scored.slice().sort((x, y) => y[0] - x[0]).find(x => !repBad(st, u, x[1])); if (alt) best = alt[1]; else { const p = aiPlan(st, u, R); if (!repBad(st, u, p)) best = p; } }
    useOpen(st); return best; }
  // ---- v908（ダルマさん 2026-12-31 15:52「実施」）：手ごわい AI。敵が3マス以内に見えている巡は、仲間全員の札をいっしょに探す（押し借り・豪商の道中）----
  // 使うのは、その側から見える物だけ：見えない敵は最後に見聞きした所（なければ盤の遠くで待つ）、相手の罠・勝負札・替え玉の正体は入れない。相手の札も見ない
  // v909（ダルマさん 2026-12-31 16:35「全てのシナリオに」）：どの場面でも使える。場面ごとの違いは下の表と teamOff・teamView・teamGoal だけ
  //   T_HOLD＝守る・逃げる側（攻め急がない）、T_KEY＝倒れると負けが決まる人、T_RUN＝盤の外へ逃げれば勝つ人（*＝その側のみな）
  const TEAMK = ['serizawa', 'dochu', 'keigo', 'omiya', 'yagi', 'rikishi', 'honma', 'sumiya', 'ikedaya', 'sanjo', 'futatsu', 'sannin', 'karakuri', 'shinobi', 'kadowakashi', 'aratame', 'hikeshi', 'teradaya', 'hanaya', 'abura', 'duel'];
  const T_HOLD = { rikishi: 'tosa', serizawa: 'tosa', dochu: 'tosa', keigo: 'tosa', sannin: 'tosa', omiya: 'tosa', yagi: 'tosa', honma: 'tosa', sumiya: 'tosa', ikedaya: 'tosa', teradaya: 'tosa', hanaya: 'tosa', abura: 'tosa', shinobi: 'tosa', kadowakashi: 'mima', hikeshi: 'mima', aratame: 'mima' };
  const T_KEY = { omiya: ['龍馬'], yagi: ['芹沢'], rikishi: ['芹沢'], honma: ['本間'], sumiya: ['丹波屋'], sanjo: ['菅野', '井上'], futatsu: ['新蔵', '小鉄'], sannin: ['黒岩'], karakuri: ['戸面', '黒岩'], kadowakashi: ['お蝶', '新蔵'], hikeshi: ['新吉', '辰五郎', '新蔵'], teradaya: ['龍馬'], hanaya: ['三浦'], serizawa: ['芹沢'], dochu: ['黒岩'], keigo: ['勝'] };
  const T_RUN = { omiya: '龍馬', yagi: '芹沢', honma: '本間', sumiya: '丹波屋', teradaya: '龍馬', hanaya: '三浦', kadowakashi: 'お蝶', hikeshi: '新吉', ikedaya: '*', abura: '*' }, T_ESC = ['ikedaya', 'abura'];
  // まだ斬り合いにならない所では、いつもの AI のまま（騒ぎの前の密書・約束の間と頭巾の下が分からない間のからくり錠）
  const teamOff = (st, side) => !!(st.sn && st.sn.al < 2 || st.kk && (!st.kk.al || side === 'tosa' && st.units[8].hd) || st.kind === 'honma' && side === 'mima' && hmSolo(st) && !st.units.some(w => w.side === 'mima' && alive(w) && w.fl === 4 && dist(w.i, st.units[0].i) <= 1 && visibleTo(st, 'mima').has(0)));
  // 斬る相手に数えない人：縛られた人・ただの客・まだ正体の分からない客・連れて行く大和屋
  const teamFoe = (st, side, w) => !w.bound && !w.npc && !w.yt && !w.nt && !w.hid && !(side === 'mima' && w.kyaku && !(w.rev && w.spy));
  const teamAct = (st, side, u, foe) => !(st.kind === 'abura' && side === 'mima' && abBlock(st, u, abTo(st)) && !foe.some(f => dist(f.i, u.i) <= 1)) && !(st.sn && u.stay) && !u.bound && !u.sleep && !u.kago && !u.yt && !u.hid && !(u.kyaku && !u.rev && !foe.some(f => f.fl === u.fl && dist(f.i, u.i) <= 2)); // 正体の知れていない間者は、2マス以内に寄るまで客のふり
  function floodAll(src, max) { const D = new Map(src.map(([f, i]) => [f * N + i, 0])), q = src.slice(); for (let h = 0; h < q.length; h++) { const [f, i] = q[h], n = D.get(f * N + i); if (n >= max) continue; for (let d = 0; d < 6; d++) { const t = stepTo(f, i, d); if (t && !D.has(t[0] * N + t[1])) { D.set(t[0] * N + t[1], n + 1); q.push(t); } } } return D; }
  const TEAM_R = 5; // v911（ダルマさん 2026-12-31 17:02〜17:07「実施」）：深く考えるのは、敵が5マス以内に見えている巡（前は3）
  const teamClock = () => typeof performance !== 'undefined' ? performance.now() : Date.now();
  function teamView(st, side) { const V = visibleTo(st, side), b = JSON.parse(JSON.stringify(st)), op = side === 'tosa' ? 'mima' : 'tosa', un = new Set(); b.log = []; b.kd = null; b.lastPl = {}; delete b.repSig;
    if (b.wn && side === 'mima') { if (b.wn.k === 'sz') { for (const k in b.wn.tr) if (!b.wn.tr[k].dn) delete b.wn.tr[k]; } else b.wn = JSON.parse(JSON.stringify(wnMask(b.wn, 'mima'))); }
    if (b.sn) { const S = b.sn; if (side === 'tosa') { if (!S.got) S.real = -1; S.box.forEach((x, k) => { if (!S.bk[k]) { x.fl = -9; x.i = -1; } }); } else { S.by = null; S.at = null; S.got = 0; S.real = -1; S.cd = null; S.box = [{ fl: -9, i: -1, nm: '' }]; S.bk = [0]; S.pk = [[0, 0]]; } if (!S.kd[side]) S.door = '裏'; } // 見ていない文箱・開いた戸・密書の持ち主
    if (b.kk) b.kk = kkMask(st, side); if (b.ar && side === 'mima') { delete b.ar.tm; for (const u of b.units) if (u.kyaku && !u.rev && !u.out) { for (const k of ['spy', 'fukuro', 'big', 'kwait', 'sp']) delete u[k]; Object.assign(u, { npc: true, atk: 5, def: 4, mor: 6, life: 6 }); } } // 正体の分からない客は、みなただの客とみなす
    if (b.hm) b.hm = side === 'mima' ? { see: b.hm.see, wp: b.hm.wp, amb: b.hm.amb } : { sk: b.hm.sk }; if (b.kg) b.kg = { n: 0, post: {}, see: side === 'mima' ? b.kg.see : {}, sk: side === 'tosa' ? b.kg.sk : {} };
    if (b.dc) { b.dc.post = {}; delete b.dc.rt; if (side === 'tosa') { delete b.dc.see; if (b.dc.yo) b.dc.yo.by = []; } else if (!V.has(b.dc.by)) b.dc.on = 0; }
    for (const u of b.units) { if (u.side !== op || u.out) continue; delete u.__hr; if (u.hid && side === 'mima') { u.out = true; u.esc = true; u.fl = -1; continue; } /* 助っ人が控えていることは知らない */ u.queue = []; if (!V.has(u.id)) { u.life = u.mor; u.delay = 0; const l = st.last[side + u.id], free = i => !b.units.some(w => w !== u && !w.out && w.fl === (l ? l.fl : u.fl) && w.i === i); if (l && l.fl >= 0 && l.i >= 0 && !l.gone && !l.cold && free(l.i)) { u.fl = l.fl; u.i = l.i; } else un.add(u.id); } if (u.hd && side === 'mima') Object.assign(u, { atk: 5, def: 4, mor: 6, life: Math.min(6, u.life + (6 - u.mor)), armed: true }); }
    if (un.size) { const M = b.units.filter(u => u.side === side && alive(u)), fl = M.length ? M[0].fl : 0, C = []; for (let i = 0; i < N; i++) if (inFl(fl, i) && HXI[fl][i] && HXI[fl][i].walk) C.push([Math.min(...M.map(m => dist(m.i, i))), i]); C.sort((x, y) => y[0] - x[0] || x[1] - y[1]); let k = 0; for (const id of un) { while (C[k] && b.units.some(w => !w.out && !un.has(w.id) && w.i === C[k][1])) k++; if (C[k]) { b.units[id].fl = fl; b.units[id].i = C[k++][1]; } } } return { b, V, un, op }; }
  function teamGoal(b, side) { const U = b.units, F = (g, m = 90) => floodD(U.find(alive).fl, g, m), at = (D, i) => D.has(i) ? D.get(i) : 60; if (b.kind === 'serizawa') { const DK = F([b.kane.i]), DX = F(b.exitC); return s => { const K = s.kane, c = K.by != null ? s.units[K.by] : null; if (side === 'mima') { if (c && alive(c)) return 14 - .5 * at(DX, c.i); return -.35 * Math.min(...s.units.filter(u => u.side === 'mima' && alive(u) && !u.lead).map(u => at(DK, u.i)), 30); } if (c && alive(c)) { const D = Math.min(...s.units.filter(u => u.side === 'tosa' && alive(u)).map(u => dist(u.i, c.i)), 20); return -12 + .3 * at(DX, c.i) - .6 * D; } return -.3 * Math.min(...s.units.filter(u => u.side === 'tosa' && alive(u)).map(u => at(DK, u.i)), 20); }; }
    if (b.kind === 'rikishi') { // v956：浪士組＝互いに3マス以内で固まり、芹沢は先頭に立たない・店の外へ出ない。力士＝歩く道の長さで敵へ寄る
      if (side === 'mima') { const V = visibleTo(b, 'mima'), W = U.filter(w => w.side === 'tosa' && alive(w) && V.has(w.id)), D = W.length ? F(W.map(w => w.i), 20) : null; return s => D ? -.3 * s.units.reduce((n, u) => n + (u.side === 'mima' && alive(u) ? Math.min(12, D.has(u.i) ? D.get(u.i) : 12) : 0), 0) : 0; }
      const HP = RK_POST[(b.seed || 0) % RK_POST.length], HD = {}; for (const k in HP) HD[k] = F([L2I(HP[k])]); // 斬り合いの間も、持ち場から2マスまで
      return s => { const M = s.units.filter(u => u.side === 'tosa' && alive(u)), E0 = s.units.filter(u => u.side === 'mima' && alive(u)), nr = u => Math.min(9, ...E0.map(w => dist(w.i, u.i))); let v = 0; for (const u of M) { const o = M.filter(w => w !== u).map(w => dist(w.i, u.i)).sort((x, y) => x - y); if (o.length) v -= .5 * Math.max(0, o[Math.min(1, o.length - 1)] - 3); v -= .6 * Math.max(0, at(HD[u.short], u.i) - 2); if (HXI[4][u.i].name !== '茶屋三') v -= u.lead ? 4 : 2; } const h = M.find(u => u.lead), o = M.filter(u => !u.lead); if (h && o.length && nr(h) <= 3 && nr(h) < Math.min(...o.map(nr))) v -= 1.5; return v; }; }
    if (b.kind === 'keigo') { const DX = F(b.exitC), k0 = U[0], kf = side === 'tosa' && alive(k0) && U.some(u => u.side === 'tosa' && !u.kt && alive(u)) && kgSpare(b, at(DX, k0.i)) > 1.5 ? (V => U.filter(w => w.side === 'mima' && alive(w) && V.has(w.id)))(visibleTo(b, 'tosa')) : []; /* 前に敵がいて、まだ間に合ううちは、勝は敵から離れる */ if (kf.length && kf.every(w => at(DX, w.i) > at(DX, k0.i))) kf.length = 0; return s => { const k = s.units[0]; if (!alive(k)) return 0; return side === 'tosa' ? (kf.length ? .9 * Math.min(6, ...kf.map(f => { const w = s.units[f.id]; return alive(w) ? dist(w.i, k.i) : 6; })) - .05 * at(DX, k.i) : -.45 * at(DX, k.i)) : .3 * at(DX, k.i) - .4 * Math.min(...s.units.filter(u => u.side === 'mima' && alive(u)).map(u => dist(u.i, k.i)), 12); }; }
    if (b.kind === 'dochu') { const DX = F(b.exitC); return s => { const P = s.units.filter(u => alive(u) && (u.merchant || side === 'mima' && u.hd)); if (side === 'tosa') return P.length ? -.6 * at(DX, P[0].i) : 0; return P.length ? .3 * Math.min(...P.map(p => at(DX, p.i))) - .3 * Math.min(...P.flatMap(p => s.units.filter(u => u.side === 'mima' && alive(u)).map(u => dist(u.i, p.i))), 12) : 0; }; }
    if (b.kind === 'honma' && side === 'tosa') { const C = hmCost(b, U[0], (U[0].__hr || { r: 'street' }).r), rf = alive(U[0]) ? hmRef(b, U[0], C, hmSeen(b, U[0])) : -1, RD = rf >= 0 ? floodD(4, [rf], 30) : null; if (RD) return s => { const h = s.units[0]; if (!alive(h)) return 0; const E0 = s.units.filter(u => u.side === 'mima' && alive(u)); return -.45 * (RD.has(h.i) ? RD.get(h.i) : 30) - 1.5 * Math.max(0, E0.filter(w => dist(w.i, h.i) <= 2).length - 1) + 4 * s.units.filter(u => u.side === 'mima' && u.out).length; }; /* v977：2人以上が近ければ、せまい所か家の中へ */ return s => { const h = s.units[0]; return alive(h) ? -.4 * Math.min(90, C.has(h.i) ? C.get(h.i) : 90) + 4 * s.units.filter(u => u.side === 'mima' && u.out).length : 0; }; } // v960：選んだ道に沿って出口へ
    if (b.kind === 'honma' && side === 'mima') { const X = hmD(['BE16', 'BE17', 'BE18', 'BF3', 'BF4', 'BF5', 'BE1', 'BE31']), P = Object.fromEntries(Object.entries(hmHold(b)).map(([k, t]) => [k, F([L2I(t)])])), n0 = U.filter(u => u.side === 'mima' && alive(u)).length; // v959：本間を出口から遠ざけ、2人以上で寄る。1人だけ近いのは損。四条通の手前の2人は離れない
      return s => { const h = s.units[0]; if (!alive(h)) return 0; const M = s.units.filter(u => u.side === 'mima' && alive(u)), nr = M.filter(u => dist(u.i, h.i) <= 3).length; let v = .3 * at(X, h.i) - 5 * (n0 - M.length); for (const u of M) { const d = dist(u.i, h.i); if (d <= 2 && nr < 2) v -= 2.5; if (P[u.id] && d > 3) v -= .5 * Math.max(0, at(P[u.id], u.i) - 2); else v -= .2 * Math.min(10, d); } return v; }; }
    if (b.kind === 'abura' && side === 'tosa') { const G = abGo(b).D, t = i => Math.min(60, abAt(G, i)); return s => { const P = s.units.filter(u => u.side === 'tosa' && alive(u)).map(u => t(u.i)), m = Math.min(...P, 60); let v = 0; for (const d of P) v -= .22 * d + .15 * Math.max(0, d - m - 4); return v; }; } // v970：選んだ1つの口へ、離れずに
    // v909：逃げる人・人質・金・密書。出口までの道のりは階段もたどる
    const run = T_RUN[b.kind], NF = F_N(), ex = []; for (let f = 0; f < NF; f++) for (let i = 0; i < N; i++) if (HXI[f] && HXI[f][i] && HXI[f][i].walk && inFl(f, i) && U.some(u => u.fl === f || !u.out && Math.abs(u.fl - f) < 9)) { const q = b.kind === 'honma' ? f === 4 && honmaExit(i) : b.kind === 'sannin' ? f === WC.fl && NG_OUT.includes(HXI[f][i].name) : b.exitC ? f === U.find(alive).fl && b.exitC.includes(i) : b.kind === 'yagi' ? f === 3 && (EXITS[3].size ? EXITS[3].has(i) : HXI[3][i].area === 'street') : run ? T_FL[b.kind].includes(f) && isExit(f, i) : false; if (q) ex.push([f, i]); }
    const DX = ex.length ? floodAll(ex, 90) : null, dx = u => DX && DX.has(u.fl * N + u.i) ? DX.get(u.fl * N + u.i) : 70, near = (s, sd, p) => Math.min(12, ...s.units.filter(u => u.side === sd && alive(u) && u !== p && u.armed).map(u => u.fl === p.fl ? dist(u.i, p.i) : 12));
    return s => { let v = 0, P = [], hs = run && run !== '*' ? s.units.find(u => u.side === 'tosa' && u.short === run) : null; if (run === '*') P = s.units.filter(u => u.side === 'tosa' && alive(u)); else if (hs && alive(hs)) { if (hs.bound) v += (side === 'tosa' ? -.3 : .2) * near(s, 'tosa', hs); else P = [hs]; }
      if (b.kind === 'sannin' && s.wn.by != null) { const c = s.units[s.wn.by]; if (alive(c)) { if (c.side === side) v += side === 'mima' ? 12 - .5 * dx(c) : 4; else v += side === 'tosa' ? -12 + .3 * dx(c) - .6 * near(s, side, c) : -.5 * near(s, side, c); } }
      if (b.sn && side === 'tosa' && s.sn.by != null && alive(s.units[s.sn.by])) P = [s.units[s.sn.by]];
      if (b.kk && s.kk.fol != null && alive(s.units[s.kk.fol])) v += s.units[s.kk.fol].side === side ? 5 : -5;
      if (b.ch) v += 4 * ((s.ch[side === 'tosa' ? 'mima' : 'tosa'] || 0) - (s.ch[side] || 0));
      const w = 1 / Math.max(1, P.length); for (const p of P) v += side === 'tosa' ? -.45 * w * dx(p) : w * (.25 * dx(p) - .4 * near(s, 'mima', p)); return v; }; }
  const T_FL = { omiya: [0, 1], sumiya: [9, 16], teradaya: [10, 12], hanaya: [17, 18], ikedaya: [13, 14], abura: [11] }, F_N = () => F.length;
  // 手ごわい芹沢側：蔵の戸が閉まっている間は、戸口に固まらない。1人が戸を開けてすぐ下がり、ほかの3人は2〜3マス離れて下段で待ち、次の巡からみなで斬り込む
  const SZ_GT = ['Q9', 'Q10', 'Q11'];
  function teamPre(st, side, out) { if (st.kind !== 'serizawa' || side !== 'mima' || st.kane.by != null || st.kane.got) return; const G0 = SZ_GT.map(L2I), D0 = floodD(0, [L2I(SZ_KIN)], 80), kz = i => HXI[0][i].name === '土蔵の中', ed = G0.flatMap(i => [0, 1, 2, 3, 4, 5].map(d => (stepTo(0, i, d) || [])[1]).filter(j => j != null && !kz(j) && SHO[0][i * 6 + dirTo(i, j)]).map(j => [i, j])); if (!ed.length || ed.some(([i, j]) => isOpen(0, i, j))) return;
    const dk = u => D0.has(u.i) ? D0.get(u.i) : 99, M = st.units.filter(u => u.side === 'mima' && alive(u)), F = M.filter(u => !u.hang && lagOf(u) < 3); if (!F.length) return; const T = F.filter(u => !u.lead).sort((a, b) => dk(a) - dk(b) || a.id - b.id)[0] || F[0], at = new Set(ed.map(e => e[1])), yd = i => HXI[0][i].name === '裏庭', low = (u, p) => { if (u.stance !== '下段' && canAdd(st, u, p, { c: 'stance', s: '下段' })) p.push({ c: 'stance', s: '下段' }); return p; }, guard = (u, p) => { for (const c of ['parry', 'block']) while (p.length < 6 && canAdd(st, u, p, { c })) p.push({ c }); return p.length ? p : [{ c: 'wait' }]; }, used = new Set(), near = M.filter(u => u !== T && !u.hang && dk(u) <= 10).length, ready = near >= Math.min(3, M.length - 1) || st.turn >= 15 && near >= 1, last = Math.max(...F.filter(u => !u.lead).map(dk), 0);
    const mates = u => new Set(M.filter(w => w !== u).map(w => w.fl * N + w.i)), walk = (u, f, p = []) => { const a = mates(u), q = bfsAv(st, u, f, a); return chWalk(st, u, f, q ? a : null) || p; }, hg = M.find(w => w.hang), sv = hg && F.filter(u => dist(u.i, hg.i) <= 12).sort((a, b) => dist(a.i, hg.i) - dist(b.i, hg.i) || a.id - b.id)[0];
    for (const u of F) { if (u === sv && dist(u.i, hg.i) > 1) { out[u.id] = guard(u, walk(u, (fl, i) => fl === 0 && dist(i, hg.i) === 1 && !!stepTo(0, i, dirTo(i, hg.i)))); continue; }
      if (u === T && at.has(u.i)) { if (ready && u.stance === '下段') { const p = []; if (canAdd(st, u, p, { c: 'open' })) p.push({ c: 'open' }); for (const s of ['l', 'r']) if (canAdd(st, u, p, { c: 'back', s })) { p.push({ c: 'back', s }); break; } out[u.id] = guard(u, p); } else out[u.id] = guard(u, faceTo(st, u, low(u, []), L2I('P10'))); continue; }
      if (u === T && ready && dk(u) <= 10) { out[u.id] = guard(u, walk(u, (fl, i) => fl === 0 && at.has(i) && !occupied(st, 0, i, u))); continue; }
      const lo = u.lead ? 7 : 6, ok = i => yd(i) && D0.has(i) && D0.get(i) >= lo && D0.get(i) <= 9 && !at.has(i) && !used.has(i) && !occupied(st, 0, i, u); if (yd(u.i) && dk(u) >= lo && dk(u) <= 9 && !at.has(u.i)) { used.add(u.i); out[u.id] = guard(u, faceTo(st, u, low(u, []), L2I('Q10'))); continue; }
      if (dk(u) < last - 7 && dk(u) > 10 || u.lead && F.length > 1 && dk(u) <= Math.min(...F.filter(w => w !== u).map(dk))) { out[u.id] = guard(u, []); continue; } // 1人だけ先へ行かない。頭は先頭に立たない
      const p = walk(u, (fl, i) => fl === 0 && ok(i)); if (p.length) { used.add(applyPlan(st, u, p).i); out[u.id] = p; } else out[u.id] = guard(u, []); } }
  function aiTeam(st, side, R, opt = {}) { useOpen(st); const quick0 = kamae(aiPlan), quick = (s, u, r) => { try { return quick0(s, u, r); } catch (e) { return [{ c: 'wait' }]; } }, base = ['omiya', 'yagi2'].includes(st.kind) && side === 'mima' ? kamae(aiPlan) : kamae(aiSmart), out = {}, fixed = {}, ms = opt.ms || 2500, T0 = teamClock(); for (const u of st.units) if (u.side === side) { out[u.id] = base(st, u, R, { fixed }) || []; fixed[u.id] = out[u.id]; } aiTeam.info = null; if (!TEAMK.includes(st.kind) || st.judge !== 'fuda' || teamOff(st, side)) return out;
    const { b, V, un, op } = teamView(st, side), foe = st.units.filter(w => w.side === op && alive(w) && V.has(w.id) && teamFoe(st, side, w)), my = st.units.filter(u => u.side === side && alive(u) && !u.wt && !u.npc), hotR = opt.r || TEAM_R, hot = foe.filter(f => my.some(u => u.fl === f.fl && dist(u.i, f.i) <= hotR)), far = !foe.some(f => my.some(u => u.fl === f.fl && dist(u.i, f.i) <= 3)); /* v911：4〜5マスだけのとき */ if (!hot.length && !['serizawa', 'dochu'].includes(st.kind)) return out; if (!hot.length) { teamPre(st, side, out); for (const u of my) { const q = []; for (const a of out[u.id] || []) if (canAdd(st, st.units[u.id], q, a)) q.push(a); else break; out[u.id] = q.length ? q : [{ c: 'wait' }]; } return out; }
    const act = my.filter(u => !u.hang && teamAct(st, side, u, foe) && lagOf(u) < TEMAX && hot.some(f => f.fl === u.fl && dist(u.i, f.i) <= (far ? 7 : 6))).map(u => [Math.min(...hot.filter(f => f.fl === u.fl).map(f => dist(u.i, f.i))), b.units[u.id]]).sort((x, y) => far ? x[0] - y[0] || x[1].id - y[1].id : 0).slice(0, far ? 3 : 99).map(x => x[1]); /* 離れているときは、敵に近い3人だけ */ if (!act.length) return out;
    useOpen(b); const goal = teamGoal(b, side), att = T_HOLD[st.kind] !== side, KEY = T_KEY[st.kind] || [], rv0 = new Set(st.units.filter(u => u.rev).map(u => u.id)), wF = (att ? 1.2 : 1) + (att ? .02 * st.turn : 0), wt0 = new Set(st.units.filter(u => u.wt).map(u => u.id)), hd0 = new Set(st.units.filter(u => u.hd).map(u => u.id)), imp = u => KEY.includes(u.short) ? 1.5 : u.npc || u.yt ? 0 : u.merchant && !(side === 'mima' && hd0.has(u.id)) ? 1.7 : hd0.has(u.id) ? 1.3 : 1;
    // 相手の出方：ふつうの AI・受け続ける・こちらの近い人へ斬り込む
    const sh = (L, r) => { for (let i = L.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [L[i], L[j]] = [L[j], L[i]]; } return L; }, W = [], bs = JSON.stringify(b), cl = () => JSON.parse(bs);
    for (let k = 0; k < 9; k++) { const pl = {}; for (const w of b.units) { if (w.side !== op || !alive(w)) continue; if (un.has(w.id)) { pl[w.id] = [{ c: 'wait' }]; continue; } let p = null; const k0 = k; if (st.kind === 'rikishi' && side === 'mima' && k > 2 && k < 5) k += 4; /* v956：浪士は斬り返してくるものとして読む（斬り込む出方を4通りに） */ if (k >= 5 && V.has(w.id) && w.armed && !w.merchant) { const t = act.filter(u => u.fl === w.fl).sort((x, y) => dist(x.i, w.i) - dist(y.i, w.i) || x.id - y.id)[0]; if (t && dist(t.i, w.i) <= 3) { p = faceTo(b, w, [], t.i); const g = [{ c: k % 2 ? 'block' : 'parry' }], TT = Object.keys(TECH).filter(x => x !== '突き' && TECH[x].includes(w.stance)), a = TT.map(x => ({ c: 'cut', t: x, aim: t.id })).concat([{ c: 'thrust', aim: t.id }]); if (k >= 7) { if (dist(t.i, w.i) > 1) for (const s of ['l', 'r']) { const q = p.concat([{ c: 'fwd', s }]); if (canAdd(b, w, p, { c: 'fwd', s }) && dist(applyPlan(b, w, q).i, t.i) < dist(w.i, t.i)) { p = q; break; } } for (let z = 0; z < 3; z++) { const c = a.find((x, n) => (k === 7 || n) && canAdd(b, w, p, x)) || a.find(x => canAdd(b, w, p, x)); if (c) p.push(c); } } while (canAdd(b, w, p, g[0]) && p.length < 6) p.push(Object.assign({}, g[0])); } } k = k0; pl[w.id] = p || quick(b, b.units[w.id], R) || []; }
      const fu = {}; for (const s of ['tosa', 'mima']) { const f = JSON.parse(JSON.stringify(fudaSide(b, s))); if (s === op) { const n = f.h.length, L = sh(f.h.concat(f.d), R); f.h = L.slice(0, n); f.d = L.slice(n); } else sh(f.d, R); fu[s] = f; } W.push({ pl, fu: JSON.stringify(fu), seed: Math.floor(R() * 1e9) }); }
    const val = s => { let v = 0; if (s.over) { const hid = side === 'mima' && hd0.size && s.units[0].out; /* 正体の分からないうちは、どちらを倒しても同じ点 */ if (!hid) return s.over.win === side ? 150 : s.over.win === op ? -150 : 0; } for (const u of s.units) { if (wt0.has(u.id)) continue; const w = u.out ? u.esc && T_ESC.includes(st.kind) ? 16 : 0 : 4 + u.life - 1.2 * lagOf(u) - (u.hang ? 5 : 0); v += (u.side === side ? 1.1 : -wF) * w * imp(b.units[u.id]); }
      for (const a of act) { const u = s.units[a.id]; if (!alive(u)) continue; if (u.kyaku && u.rev && !rv0.has(u.id)) v -= 2.5; /* 正体を明かすのは、見返りがあるときだけ */ let near = 9; for (const f of foe) { const w = s.units[f.id]; if (!alive(w) || w.fl !== u.fl) continue; const d = dist(u.i, w.i); near = Math.min(near, d); if (d === 1) { if (!frontArc(u, w)) v -= .9; if (!frontArc(w, u)) v += .9; } } if (att && u.armed) v -= (far ? .7 : .25) * near; } return v + goal(s); };
    const all = Object.assign({}, Object.fromEntries(my.map(u => [u.id, out[u.id]]))), one = (w, pl) => { const s = cl(); s.seed = w.seed; s.fuda = JSON.parse(w.fu); try { resolveTurn(s, JSON.parse(JSON.stringify(Object.assign({}, w.pl, pl))), {}); } catch (e) { return null; } return s; }, order = [0, 7, 5, 1, 8, 6, 2, 3, 4];
    const score = (pl, lim) => { let t = 0, lo = 1e9; for (let k = 0; k < order.length; k++) { const s = one(W[order[k]], pl); if (!s) return -1e6; const v = val(s); t += v; lo = Math.min(lo, v); if (k === 2 && lim != null && t / 3 < lim - 7) return -1e5; } return t / order.length + .15 * lo; };
    const cur = Object.assign({}, all); let best = score(cur), n = 0; const b0 = best, top = [[best, Object.assign({}, cur)]], pool = {}, T1 = teamClock(), slow = Math.max(0, T1 - T0 - ms * .35), end = T0 + ms * .72 + slow; /* 人数の多い場面で、始めの案に時間がかかっても、探す時間は残す */
    for (const u of act) { const L = []; for (const s of ['l', 'r']) L.push({ c: 'fwd', s }, { c: 'back', s }); for (const c of ['tr', 'tl', 'about', 'stepl', 'stepr', 'wait', 'open', 'close', 'block', 'block', 'parry', 'parry', 'run', 'kuma']) L.push({ c }); if (st.kind === 'serizawa') L.push({ c: side === 'mima' ? 'kane' : 'hiku' }); if (st.dc && st.dc.by === u.id) L.push({ c: 'akari' }); if (st.dc && u.hd) L.push({ c: 'yobu' }); for (const c of u.sp || []) if (CARDS[c]) L.push({ c }, { c }); if (u.armed) { for (const s of ['上段', '中段', '下段']) L.push({ c: 'stance', s }); for (const f of foe) if (dist(f.i, u.i) <= 4) { for (const t of Object.keys(TECH)) if (t !== '突き') L.push({ c: 'cut', t, aim: f.id }); L.push({ c: 'thrust', aim: f.id }); } } pool[u.id] = L; }
    const fill = (u, p) => { const q = []; for (const a of p) if (canAdd(b, u, q, a)) q.push(Object.assign({}, a)); const L = pool[u.id]; for (let z = 0; z < 26 && q.length < TEMAX; z++) { const a = L[Math.floor(R() * L.length)]; if (canAdd(b, u, q, a)) q.push(Object.assign({}, a)); } return q; };
    // v956：力士は、はじめに「寄って打つ」「その場で打つ」「押してから打つ」「受ける」の形を1人ずつ試し、いちばんよい形から探しはじめる
    if (st.kind === 'rikishi') { const S0 = b.units.filter(w => w.side === op && alive(w) && V.has(w.id)); for (const u of act) { const T = [], g = q => { for (const c of ['block', 'parry']) while (q.length < 4 && canAdd(b, u, q, { c })) q.push({ c }); return q; }, put = (q, L) => { q = q.slice(); for (const c of L) { if (!canAdd(b, u, q, { c })) return null; q.push({ c }); } return q; }; T.push(g([]));
        for (const f of S0.filter(f => f.fl === u.fl && dist(f.i, u.i) <= 4).sort((x, y) => dist(x.i, u.i) - dist(y.i, u.i) || x.id - y.id).slice(0, 3)) { if (side === 'tosa') { const c0 = Object.keys(TECH).filter(t => t !== '突き' && TECH[t].includes(u.stance)).map(t => ({ c: 'cut', t, aim: f.id })), th = { c: 'thrust', aim: f.id }, bl = { c: 'block' }; for (const L of [[th, bl], [bl, th], [bl, bl, th], ...c0.flatMap(c => [[c, c], [c, th], [bl, c], [th, c]])]) { const q = faceTo(b, u, [], f.i); let ng = 0; for (const a of L) { if (canAdd(b, u, q, a)) q.push(Object.assign({}, a)); else if (!q.length) ng = 1; } if (!ng) T.push(g(q)); } continue; } const w0 = dist(f.i, u.i) <= 1 ? [] : chWalk(b, u, (fl, i) => fl === f.fl && dist(i, f.i) === 1 && cutOK(fl, i, f.i) && !occupied(b, fl, i, u)); for (const L of [['bou', 'taiatari'], ['taiatari', 'bou'], ['bou'], ['taiatari'], ['block', 'bou'], ['block', 'block', 'bou']]) { const q = put(faceTo(b, u, w0.slice(), f.i), L); if (q) T.push(g(q)); } /* v958：2マス先から棒 */ { const far = i => reachOK(b, Object.assign({}, u, { i, dir: angVert(i, f.i) }), f, 'sword'), w2 = dist(f.i, u.i) === 2 && far(u.i) ? [] : chWalk(b, u, (fl, i) => fl === f.fl && dist(i, f.i) === 2 && far(i) && !occupied(b, fl, i, u)); for (const L of [['bou'], ['bou', 'block'], ['bou', 'taiatari']]) { const q = put(faceTo(b, u, w2.slice(), f.i), L); if (q) T.push(g(q)); } } }
        for (const q of T) { if (teamClock() > T1 + (end - T1) * .55) break; const o = cur[u.id]; cur[u.id] = q; const z = score(cur, best); if (z > best) { best = z; top.unshift([z, Object.assign({}, cur)]); if (top.length > 5) top.pop(); } else cur[u.id] = o; } } }
    const maxN = opt.n || 4000; while (n < maxN && teamClock() < end) { const u = act[n++ % act.length], o = cur[u.id] || [], r = R(), pl = Object.assign({}, cur), L = pool[u.id]; let p; if (r < .2) p = fill(u, []); else if (r < .35) p = quick(b, u, R) || []; else if (r < .65) p = fill(u, o.slice(0, Math.floor(R() * TEMAX))); else { p = o.slice(); p[Math.floor(R() * Math.max(1, o.length))] = L[Math.floor(R() * L.length)]; p = fill(u, p); } pl[u.id] = p;
      if (act.length > 1 && R() < .3) { const w = act[Math.floor(R() * act.length)]; if (w !== u) pl[w.id] = fill(w, (cur[w.id] || []).slice(0, Math.floor(R() * TEMAX))); } const s = score(pl, best); if (s > best) { best = s; Object.assign(cur, pl); top.unshift([s, Object.assign({}, pl)]); if (top.length > 5) top.pop(); } }
    // よい案を、次の巡まで打ってみて比べる（下がって誘い出す・受けて崩す手を見る）
    let pick = null; if (top.length > 1) { const H = Object.values(all).length ? top.slice(0, 4).concat([[b0, all]]) : top.slice(0, 4), sum = H.map(() => 0); let k = 0; for (; k < 6 && teamClock() < T0 + ms + slow; k++) for (let h = 0; h < H.length; h++) { const w = W[order[k]], s = one(w, H[h][1]); if (!s) { sum[h] -= 1e4; continue; } if (!s.over) { const r2 = rng(w.seed + 5), p2 = {}; for (const x of s.units) if (alive(x)) p2[x.id] = un.has(x.id) ? [{ c: 'wait' }] : quick(s, x, r2) || []; try { resolveTurn(s, p2, {}); } catch (e) { sum[h] -= 1e4; continue; } } sum[h] += val(s); } if (k) H.forEach((h, j) => { const v = h[0] + .5 * sum[j] / k; if (!pick || v > pick[0]) pick = [v, h[1]]; }); }
    // v956：力士は、読んだどの出方でも届かない「棒で打つ」「体当たり」を振らない（寄るか、受ける）
    if (st.kind === 'rikishi' && side === 'mima') { const A0 = pick ? pick[1] : cur, hit = new Set(); for (const w of W) { const s = cl(); s.seed = w.seed; s.fuda = JSON.parse(w.fu); let ev = []; try { ev = resolveTurn(s, JSON.parse(JSON.stringify(Object.assign({}, w.pl, A0))), {}).ev; } catch (e) {} for (const u of act) for (const c of ['bou', 'taiatari']) if (ev.some(e => e.t.startsWith(`${u.name}の${CARDS[c].n}`) && !e.t.includes('空を切った'))) hit.add(u.id + c); }
      for (const u of act) { const p0 = A0[u.id] || []; if (!p0.some(a => ['bou', 'taiatari'].includes(a.c) && !hit.has(u.id + a.c))) continue; const q = []; let cutS = 0; for (const a of p0) { if (['bou', 'taiatari'].includes(a.c) && !hit.has(u.id + a.c)) { cutS = 1; continue; } if (canAdd(b, u, q, a)) q.push(a); } const gp = q.some(a => hit.has(u.id + a.c)) ? null : foe.filter(f => f.fl === u.fl).sort((x, y) => dist(x.i, u.i) - dist(y.i, u.i) || x.id - y.id)[0];
        if (cutS) { if (gp) for (let z = 0; z < 2; z++) { const e = applyPlan(b, u, q), c = ['l', 'r'].map(x => ({ c: 'fwd', s: x })).filter(a => canAdd(b, u, q, a)).map(a => [a, applyPlan(b, u, q.concat([a]))]).filter(x => x[1].ok !== false && dist(x[1].i, gp.i) >= 1 && dist(x[1].i, gp.i) < dist(e.i, gp.i) && !occupied(b, u.fl, x[1].i, u))[0]; if (!c) break; q.push(c[0]); } for (const c of ['block', 'parry']) while (q.length < 6 && canAdd(b, u, q, { c })) q.push({ c }); const t = Object.assign({}, A0, { [u.id]: q }); if (score(t) >= score(A0) - 2) A0[u.id] = q; } } }
    useOpen(st); const ans = pick ? pick[1] : cur; for (const u of act) { const p = ans[u.id] || []; if (p.every((a, j) => canAdd(st, st.units[u.id], p.slice(0, j), a))) out[u.id] = p; else { const q = []; for (const a of out[u.id] || []) if (canAdd(st, st.units[u.id], q, a)) q.push(a); else break; out[u.id] = q.length ? q : [{ c: 'wait' }]; } } if (st.kg && side === 'tosa' && out[0]) out[0] = kgCover(st, out[0]); aiTeam.info = { far, act: act.map(u => u.id), n, b0, best, t1: Math.round(T1 - T0), ms: Math.round(teamClock() - T0) }; return out; }
  return { abHid, abPlan, abGo, abTo, L2I, atkCells, kgFixed, hmFixed, useN, STONE_R, kgStart, teamOff, teamView, TEAMK, aiTeam: withTruth(aiTeam), teamInfo: () => aiTeam.info, szFar, fastFirst, DC_R, dcSpot, dcFixed, dcGet, dcSet, dcStart, wnStuck, wetAt, noRun, KK_HOOD, kkZone, kkSet, kkGet, kkMask, kkShop, kkShopAt, kkExit, KK_SHOP, KK_AM, KK_MAX, kkKeys, kkMine, lagOf, sideDoors, doorPen, NB, wnDoors, wnZones, wnFall, szFall, wnGet, wnSet, wnUse, WN_N, wnBox, wnMask, wnHold, wnSide, WN_NM, get WN_FL() { return WC.fl; }, snBox, snCand, snXY, snGateIn, snExit, chZone, snStone, snStones, SN_STONE, hkBody, bdir, noiseList, gateOf, SN_CRY, SN_EYE, arTeam, AR_TEAM, arDim, arGuest, arFree, arIn, arNo, prep, ishukuList, SLOWM, LT, arAt, kumaTo, BARE, shove, isDrop, near, crossD, NOISE, hearLv, isTo, setBackX: v => { BACK_X = v; }, fudaSide, pinchBy, setTemax: n => { TEMAX = n; }, get TEMAX() { return TEMAX; }, turnMax, FUDA_DECK, fudaSide, aiFuda, RNM, LEARN, learnPlan, TECH_PART, TURN_MAX, backWarn, bfsAv, honmaExit, EXITS, HXI, PENALTY, openShoji, closeShoji, yagiSplit, pillows, yagiSleep, zoneFor, omiyaDeploy, setPre, bodyAt, bodies, doorTimes, isExit, KF, inFl, COLS, ROWS, setLagPen: n => { LAGPEN = n; }, cT, spOf, setReach2, reachOK, ishukuBy, ishukuWhy, nerve, ROSTER, DUEL_MAPS, MOVES, segPath, moveTarget, lowC, outdoor, hexAt, useOpen, isOpen, SHO, cutOK, PROPS, setObs: list => { XOBS.clear(); for (const o of list || []) XOBS.set(o.i, o.k); }, aiSmart: withTruth(kamae(aiSmart)), setView: s => { VIEW = s; }, kdSync: withTruth(kdSync), stepTo, DECKS, sideScore, FA, relA, angVert, fdir, bdir, zoneOf, canStep, canSee, inArc, F, HXI, N, COLS, ROWS, HW, S, cx, cy, idOf, NB, dirTo, angDir, dist, los, sees, visibleTo, markGone, CARDS, TECH, STOPS, RESULTS, DOJI, JOKES, scenario, applyPlan, canAdd, planTime, resolveTurn, aiPlan: withTruth(kamae(aiPlan)), aiReact, rng, kiCap, isStairs, upOf, pairOf, STAIRS, stairDest, STAIR, XOBS, sideHex, checkOver, bfs, terrAt, command, deploy };
})();
if (typeof module !== 'undefined') module.exports = ENG;
