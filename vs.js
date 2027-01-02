// v449：ダルマさんと Claude の対戦（決闘）。札の受け渡しは GitHub の logs 枝（log.js の lgPut・lgH・LGR を使う）
//  決定 → 盤のようす（さいころの種・ダルマさんの札は入れない）を logs/vs/<対局>/tNN_s.json に置く → チャットで「手番」
//  → Claude が tools/vs.py で読み、札を tNN_c.json に置く → アプリが取りに来て、両方の札を同時に開いて解決
const ORD = ORDmake(E); // v549
const VS = {
  on: () => G && G.st && G.st.kind === 'duel' && G.vs,
  path: (t, x) => `vs/${G.vs.gid}/t${String(t).padStart(2, '0')}_${x}.json`,
  b64: s => btoa(unescape(encodeURIComponent(s))),
  un64: s => decodeURIComponent(escape(atob(s.replace(/\s/g, '')))),
  async hash(s) { try { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); } catch (e) { return ''; } },
  start(cfg) { const d = new Date(), p = n => String(n).padStart(2, '0');
    G.vs = { gid: `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`, cfg, side: G.me === 'tosa' ? 'mima' : 'tosa' }; },
  // v721（ダルマさん 2026-12-26 09:53）：Claude へ送る盤。Claude の側（cl）が知ってよい物だけを選んで写す（消す物を並べる形だと、新しい欄が増えたときに漏れる。前は repSig・lastPl・fuda に全員の場所と札が残っていた）
  KEEP: ['kind', 'map', 'cfg', 'obs', 'turn', 'maxTurn', 'over', 'ryomaHint', 'goal', 'terr', 'tfl', 'stalls', 'dice', 'crit', 'judge', 'temax', 'rain', 'dark', 'leaderMorale', 'command', 'need', 'lamp', 'awake', 'rcUsed', 'kane', 'exitC', 'homeC', 'ch', 'ar'],
  // v817：忍び込みの秘密。本物の文箱はどちらにも出さない。守る側（Claude）には、文箱を開けられたか・密書がだれの手にあるか・お蝶が来たかも出さない
  snMask(S, cl) { const o = JSON.parse(JSON.stringify(S)); if (cl === 'tosa') delete o.fd; delete o.openT; delete o.real; if (!o.kd[cl]) { o.door = '裏'; o.lock = { 裏: 1, 表: 1 }; } o.kd[cl === 'tosa' ? 'mima' : 'tosa'] = 0; if (cl === 'tosa') o.box = o.box.map((b, k) => o.bk[k] ? b : { fl: -9, i: -1, nm: '？' }); /* v830：のぞいていない文箱・見ていない戸は入れない */ if (cl === 'mima') { /* v981：候補も文箱も渡さない */ o.cd = null; o.box = [{ fl: -9, i: -1, nm: '' }]; o.pk = o.pk.map(a => a.map(() => 0)); o.bk = o.bk.map(() => 0); for (const k of ['got', 'at', 'help', 'heir', 'fq']) delete o[k]; o.by = null; } else { delete o.post; o.wp = {}; o.wd = {}; } return o; },
  mask(st, cl, me) { const vis = new Set(E.visibleTo(st, cl)), c = x => x === undefined ? undefined : JSON.parse(JSON.stringify(x)), s = {}; for (const k of VS.KEEP) if (st[k] !== undefined) s[k] = c(st[k]); if (st.sn) s.sn = VS.snMask(st.sn, cl); if (st.kg) { s.kg = cl === 'mima' ? c(st.kg) : { go: st.kg.go, sk: c(st.kg.sk) }; if (cl === 'mima') delete s.kg.sk; } if (st.kk) s.kk = E.kkMask(st, cl); if (st.dc) { s.dc = c(st.dc); if (cl === 'mima') { if (s.dc.yo && !(st.last['mima' + s.dc.yo.who])) delete s.dc.yo; delete s.dc.dec; delete s.dc.rt; if (!vis.has(st.dc.by)) { delete s.dc.by; s.dc.on = 0; } } else { delete s.dc.post; delete s.dc.see; if (s.dc.yo) delete s.dc.yo.by; } } /* v906：替え玉がだれか・見えない提灯は、浪士に知らせない */ if (st.wn) s.wn = c(E.wnMask(st.wn, cl)); if (st.sz && cl === 'tosa') s.sz = c(st.sz); /* v835：浪人の側には、罠の場所と米びつの中身を入れない */
    const FIX = ['name', 'short', 'side', 'id', 'atk', 'def', 'mor', 'rx', 'lead', 'pic', 'sp', 'tr', 'kodachi', 'fist', 'kago', 'merchant', 'feud', 'key'];
    s.units = st.units.map(u => { if (st.kg && cl === 'tosa' && u.side === 'mima' && !vis.has(u.id) && (u.wt || !u.out)) return { name: '（浪人）', short: '浪人', side: 'mima', id: u.id, hidden: true, fl: -1, i: -1, dir: 0, atk: 5, def: 4, mor: 6, life: 6, wounds: 0, delay: 0, ki: 0, mis: null, stance: '?', armed: true, out: false, mods: { atk: 0, def: 0 }, queue: [], unseen: 1 }; /* v921：人数は知らせない */ if (u.wt && u.side !== cl && st.kind === 'serizawa') return { name: '（まだいない人）', short: '−', side: u.side, id: u.id, wt: 1, out: true, esc: true, hidden: true, fl: -1, i: -1, dir: 0, atk: 0, def: 0, mor: 0, life: 0, wounds: 0, delay: 0, ki: 0, mis: null, stance: '?', armed: true, mods: { atk: 0, def: 0 }, queue: [], unseen: 1 }; /* v891：以蔵が来ることは、芹沢側に知らせない */ if (u.side !== cl && !u.out && !vis.has(u.id)) { const o = {}; for (const k of FIX) if (u[k] !== undefined) o[k] = c(u[k]); if (st.dc && u.hd) { for (const k of ['merchant', 'sp', 'tr', 'lead', 'rx', 'pic']) delete o[k]; Object.assign(o, { atk: 5, def: 4, mor: 6 }); } return Object.assign(o, { hidden: true, fl: -1, i: -1, dir: 0, life: u.mor, wounds: 0, delay: 0, ki: 0, mis: null, stance: '?', armed: true, out: false, mods: { atk: 0, def: 0 }, queue: [], unseen: 1 }); }
      const o = c(u); for (const k in o) if (k.startsWith('__')) delete o[k]; if (st.dc && cl === 'mima' && u.hd) { for (const k of ['tru', 'nk', 'merchant', 'yojinbo', 'sp', 'spUsed', 'tr', 'lead']) delete o[k]; Object.assign(o, { atk: 5, def: 4, mor: 6, life: 6, wounds: 0, armed: false, stance: '?', delay: 0 }); } if (u.side === me) o.queue = []; if (u.side !== cl && o.spUsed) delete o.spUsed.koishi; /* v961：小石を投げたことは知らせない */ if (st.sn && cl === 'mima' && u.side === 'mima' && u.out) { const k = (st.sn.fd || {})[u.id]; o.fl = k ? k[0] : -1; o.i = k ? k[1] : -1; } /* v883：倒れた仲間の場所は、見つけるまで入れない */ if (u.kyaku) delete o.kwait; if (st.kk && cl === 'tosa' && st.units[8].hd && u.id >= 7) { for (const k of ['yt', 'npc', 'tru', 'sp']) delete o[k]; if (u.id === 7) Object.assign(o, { name: '残りの1人', short: '？', pic: null, atk: 5, def: 4, mor: 6, life: 6 }); } if (u.side === me && u.kyaku && !u.rev) { delete o.spy; delete o.fukuro; delete o.npc; delete o.sp; delete o.big; }
      if (cl === 'mima' && E.arDim(st, u.id)) { for (const k of ['spy', 'fukuro', 'npc', 'sp', 'big', 'kas', 'rev', 'krev', 'vo', 'frz', 'mk', 'nm0', 'sh0', 'pic0', 'st0', 'tr']) delete o[k]; Object.assign(o, { name: '客の影', short: '影', dim: 1, pic: 'rs60', atk: 5, def: 4, mor: 6, life: 6, wounds: 0, armed: false, stance: '?' }); } /* v854：暗がりの客は、だれだか分からない */ return o; }); // v771：まだ正体の分からない客は、Claude にも見分けがつかない
    s.log = []; s.last = c(Object.fromEntries(Object.entries(st.last || {}).filter(([k]) => k.startsWith(cl))));
    // 落ちている刀など：Claude の側から見えるマスの物だけ。はじめから置いてある物は、枕元の刀のほかは場所が決まっているので出す
    const eye = st.units.filter(u => u.side === cl && !u.out); s.items = c((st.items || []).filter(it => eye.some(u => E.canSee(u, it.fl, it.i)) || !/の刀$|枕元/.test(it.what || '')));
    if (s.ar && cl === 'mima') { s.ar = c(s.ar); delete s.ar.tm; } // v862：新選組には、長州の組を知らせない
    if (st.deploy && st.deploy[cl]) { s.deploy = { [cl]: c(st.deploy[cl]) }; if (cl === 'mima' && st.deploy.kawa) s.deploy.kawa = c(st.deploy.kawa); }
    if (st.kd) { const K = c(st.kd[cl] || {}); s.kd = { [cl]: K }; s.open = Object.keys(K); } else if (st.open) s.open = c(st.open); // v684：クロードの側が知っている戸だけ
    // 勝負札：Claude の側は手札まで。相手は「出した札」だけ。どちらも、まだ出していない山の順番は出さない（left＝まだ出していない枚数）
    if (st.fuda) { s.fudaOpen = {}; for (const k in st.fuda) { const f = st.fuda[k]; s.fudaOpen[k] = { left: f.d.length + f.h.length, u: c(f.u), log: c(f.log) }; if (k === cl) s.fudaOpen[k].h = c(f.h); } }
    return s; },
  // 決定を押したとき（commit から）
  async send(hp) { const st = G.st, t = st.turn, mine = {}; st.units.forEach(u => { if (u.side === G.me) mine[u.id] = hp ? hp[u.id] || [] : G.plans[u.id]; }); // v465：協力では2人の札（hp）をまとめて
    // v549：「アプリAI＋クロード」— 止まる所（はじめ・新しい敵・傷・3巡）でなければ、クロードに聞かずに作戦どおりアプリの AI が札を出す
    let why = ''; if (G.vs.strat) { why = ORD.stopWhy(st, G.vs.side, G.vs.mem); if (!why) { G.vs.mine = mine; G.vs.turn = t; G.phase = 'vswait'; G.vs.t0 = Date.now(); return VS.got({ orders: {}, keep: true }); } }
    const salt = Math.random().toString(36).slice(2), h = await VS.hash(JSON.stringify(mine) + salt);
    if (G.vs.preK === G.vs.gid + ':' + t) { // v763：この巡の盤は巡の始めに送ってある。Claude の札がもう置いてあれば、すぐ開く
      G.vs.mine = mine; G.vs.salt = salt; G.vs.cst = G.vs.cst && G.vs.cst.t === t ? G.vs.cst : null; G.vs.msg = ''; G.phase = 'vswait'; if (G.net) G.netMsg = '部屋 ' + G.vs.room + '：Claude の札を待っています'; render(); try { saveGame(); } catch (e) {}
      sysLog && sysLog('操作', `Claude との対戦：${t}巡目を決定（盤は巡の始めに送ってある）`); VS.mnext = 0; VS.check(); VS.poll(); return; }
    const seen = [...E.visibleTo(st, G.vs.side)], was = G.vs.seen || [];
    // v482：前の巡にダルマさんが出した札（もう開いた札）と、その巡の始めの場所。Claude がくせを覚えるため。v721：巡の始めも終わりも Claude の側から見えていた駒のぶんだけ
    const pick = o => Object.fromEntries(Object.entries(o || {}).filter(([k]) => was.includes(+k) && (seen.includes(+k) || st.units[k].out)));
    const prev = G.vs.turn === t ? G.vs.prev || null : G.vs.mine && G.vs.turn === t - 1 ? { turn: t - 1, plans: pick(G.vs.mine), pos: pick(G.vs.pos) } : null;
    G.vs.prev = prev; G.vs.seen = seen; G.vs.pos = {}; st.units.forEach(u => { if (u.side === G.me && !u.out) G.vs.pos[u.id] = { fl: u.fl, i: u.i, dir: u.dir, stance: u.stance }; });
    G.vs.mine = mine; G.vs.salt = salt; G.vs.turn = t; G.vs.cst = null; G.vs.t0 = Date.now(); G.vs.msg = '盤のようすを送っています…'; G.phase = 'vswait'; if (G.net) G.netMsg = '部屋 ' + G.vs.room + '：Claude の札を待っています'; render(); try { saveGame(); } catch (e) {}
    const s = VS.mask(st, G.vs.side, G.me);
    const body = { gid: G.vs.gid, kind: st.kind, coop: !!G.net, turn: t, prev, strat: G.vs.strat ? { why, orders: G.vs.orders || {} } : undefined, claude: G.vs.side, human: G.me, cfg: G.vs.cfg, hash: h, appv: typeof APPV !== 'undefined' ? APPV : 0, st: s };
    if (!lgTok()) { G.vs.msg = '⚠ GitHub のトークンが入っていません（設定の「Claude に送る」で入れる）'; render(); return; }
    try { await lgPut('logs/' + VS.path(t, 's'), VS.b64(JSON.stringify(body))); G.vs.msg = (G.vs.strat ? '送りました（' + why + '）。チャットで「作戦」と送ってください。' : '送りました。「対局」の最中なら、このまま待てます。ちがうときは、チャットで「手番」と送ってください。'); }
    catch (e) { G.vs.msg = /422|sha/.test(e.message) ? 'この巡はもう送ってあります。チャットで「手番」と送ってください。' : '⚠ 送れませんでした：' + e.message; }
    sysLog && sysLog('操作', `Claude との対戦：${t}巡目を送った ${G.vs.gid}`); G.vs.n = 0; render(); VS.poll(); },
  // v763（ダルマさん 2026-12-27「指紋を使わない形」）：巡の始めに盤を送る。ダルマさんが札を考えている間に、Claude も考える。送るのは Claude の側から見える盤だけ（決定の前と同じ）
  async pre() { const v = G.vs, st = G.st; if (!v || v.strat || !st || st.over || G.phase !== 'plan' || v.preBusy || !lgTok()) return; const t = st.turn, k = v.gid + ':' + t; if (v.preK === k) return; v.preBusy = true;
    try { const seen = [...E.visibleTo(st, v.side)], was = v.seen || [], pick = o => Object.fromEntries(Object.entries(o || {}).filter(([q]) => was.includes(+q) && (seen.includes(+q) || st.units[q].out)));
      const prev = v.turn === t ? v.prev || null : v.mine && v.turn === t - 1 ? { turn: t - 1, plans: pick(v.mine), pos: pick(v.pos) } : null;
      const body = { gid: v.gid, kind: st.kind, coop: !!G.net, turn: t, prev, pre: true, claude: v.side, human: G.me, cfg: v.cfg, hash: '', appv: typeof APPV !== 'undefined' ? APPV : 0, st: VS.mask(st, v.side, G.me) };
      try { await lgPut('logs/' + VS.path(t, 's'), VS.b64(JSON.stringify(body))); } catch (e) { if (!/422|sha/.test(e.message)) throw e; }
      v.prev = prev; v.seen = seen; v.pos = {}; st.units.forEach(u => { if (u.side === G.me && !u.out) v.pos[u.id] = { fl: u.fl, i: u.i, dir: u.dir, stance: u.stance }; }); v.turn = t; v.cst = null; v.t0 = Date.now(); v.preK = k;
      sysLog && sysLog('操作', `Claude との対戦：${t}巡目の盤を巡の始めに送った ${v.gid}`); try { saveGame(); } catch (e) {} }
    catch (e) { sysLog && sysLog('エラー', 'Claude へ盤を先に送れなかった：' + e.message); v.preNext = Date.now() + 30000; } finally { v.preBusy = false; } },
  timer: null,
  // 読みに行く回数を少なく（前に ASL で1時間100回ほどで止まったことがある）：アプリに戻ってきた時に1回＋開いたままなら1分に1回、10分でやめる
  // v744（ダルマさん 2026-12-26 19:44「う」）：待っている間は10秒ごとに独り言（m.json）を読む。そこに「この巡の札を置いた」（ready）とあれば、すぐ札を取りに行く
  async murmur() { if (typeof G === 'undefined' || !G || !G.vs || document.hidden || VS.mb || !lgTok()) return; const now = Date.now(), ov = G.st && G.st.over; if (ov && !G.vs.tov) G.vs.tov = now; if (!(G.phase === 'vswait' || (ov && now - G.vs.tov < 15 * 60000))) return; /* 終わったあとも15分、最後の種明かしを待つ */ const el = ov ? 0 : now - G.vs.t0; if (now < (VS.mnext || 0)) return; VS.mnext = now + (el < 30 * 60000 ? 10000 : 60000); VS.mb = true; const g = G, t = G.st.turn, gid = G.vs.gid;
    try { const r = await fetch(`https://api.github.com/repos/${LGR.owner}/${LGR.repo}/contents/logs/vs/${gid}/m.json?ref=${LGR.br}&t=${now}`, { headers: lgH(), cache: 'no-store' }); const rem = r.headers.get('x-ratelimit-remaining'); if (rem) G.vs.rate = `${rem} / ${r.headers.get('x-ratelimit-limit')}`; if (rem && +rem < 300 || r.status === 403 || r.status === 429) VS.mnext = Date.now() + 60000;
      if (r.ok && G === g) { const j = JSON.parse(VS.un64((await r.json()).content)); if (MUR.set(j.items) && G.net && typeof NET !== 'undefined' && NET.murmurPut) NET.murmurPut(t, MUR.list().slice(-10)); if (G.vs && j.st && j.st.t === t) G.vs.cst = j.st; VS.share(); VS.tick(); if (j.ready === t && G.phase === 'vswait' && G.vs.turn === t && VS.rdy !== gid + t) { VS.rdy = gid + t; VS.check(); } } }
    catch (e) { VS.mnext = Date.now() + 30000; } finally { VS.mb = false; } },
  poll() { clearTimeout(VS.timer); if (G.phase !== 'vswait') return; const el = Date.now() - G.vs.t0; if (el < 10 * 60000) VS.timer = setTimeout(() => { if (!document.hidden) VS.check(); VS.poll(); }, 60000); },
  async check() { if (G.phase !== 'vswait') return; const t = G.vs.turn;
    G.vs.n = (G.vs.n || 0) + 1; try { const r = await fetch(`https://api.github.com/repos/${LGR.owner}/${LGR.repo}/contents/logs/${VS.path(t, 'c')}?ref=${LGR.br}&t=${Date.now()}`, { headers: lgH(), cache: 'no-store' });
      const lim = r.headers.get('x-ratelimit-limit'), rem = r.headers.get('x-ratelimit-remaining'); if (lim) G.vs.rate = `${rem} / ${lim}`;
      if (r.status === 404) { G.vs.msg = G.vs.msg && !/^⚠/.test(G.vs.msg) ? 'まだ Claude の札はありません。チャットで「手番」と送ってください。' : G.vs.msg; render(); return; } if (!r.ok) { G.vs.msg = `⚠ 読めませんでした（${r.status}）`; render(); return; }
      const j = JSON.parse(VS.un64((await r.json()).content)); VS.got(j); } catch (e) { G.vs.msg = '⚠ ' + e.message; render(); } },
  // v757（ダルマさん 2026-12-27 00:57「イ」）：届いた→考え中→札を置く、の3つの段と、残り時間の棒。1秒ごとに書き直す。もとは m.json の st（tools/vs.py）
  stat(now = Date.now(), v = G.vs) { const m = v.msg || '', c = v.cst && v.cst.t === v.turn ? v.cst : null, w = v.strat ? '作戦' : '手番', el = now - v.t0;
    if (v.rdy === true || VS.rdy === v.gid + v.turn) return { n: 3, p: 100, b: '札を置きました' };
    if (/^⚠|取り消せません|相方の iPad/.test(m)) return { n: c ? 1 : 0, p: 0, b: m, bad: /^⚠/.test(m) };
    if (/^盤のようす/.test(m)) return { n: 0, p: 0, b: '送っています' };
    if (!c) return el < 90000 ? { n: 0, p: 0, b: '届くのを待っています' } : { n: 0, p: 0, bad: 1, b: 'まだ届いていません', s: `チャットで${v.strat ? '「作戦」' : '「対局」か「手番」'}と送ってください` };
    const left = c.eta - now, p = Math.max(4, Math.min(95, 100 * (now - c.s) / Math.max(1, c.eta - c.s)));
    if (left < -120000 && now - c.at > 240000) return { n: 1, p: 95, bad: 1, b: '止まったかもしれません', s: `チャットで「${w}」と送ってください` };
    return { n: 1, p, b: left > 45000 ? `あと 約${Math.max(1, Math.round(left / 60000))}分` : left > -15000 ? 'まもなくです' : '長引いています', s: left <= -15000 ? 'まだ考えています' : '' }; },
  statHTML(v = G.vs) { const x = VS.stat(Date.now(), v), n = Math.max(0, Math.round((Date.now() - v.t0) / 1000)), st = (t, k) => `<div class="${x.n > k ? 'ok' : x.n === k ? 'on' : ''}"><i>${x.n > k ? '✓' : x.n === k ? '…' : ''}</i>${t}</div>`;
    return `<div class="vst3">${st('届いた', 0)}${st('考え中', 1)}${st('札を置く', 2)}</div><div class="vbar"><i style="width:${x.p.toFixed(0)}%"></i></div><div class="vrow"><b class="${x.bad ? 'bad' : ''}">${x.b}</b><span>${v.turn}巡目${v.strat ? '・作戦' : ''}・${Math.floor(n / 60)}:${String(n % 60).padStart(2, '0')}</span></div>${x.s ? `<div class="vsub">${x.s}</div>` : ''}`; },
  share() { const v = G.vs; if (!G.net || !v || !v.room || typeof NET === 'undefined' || !NET.vsStatPut || G.phase !== 'vswait') return; NET.vsStatPut(v.turn, { t0: v.t0, cst: v.cst && v.cst.t === v.turn ? v.cst : null, msg: /^⚠/.test(v.msg || '') ? v.msg : '', strat: !!v.strat, rdy: VS.rdy === v.gid + v.turn }); }, // v762：相方の画面も同じにする
  tick() { const el = document.getElementById('vsst'), v = G.phase === 'wait' ? G.vsMate || G.vsMate0 : G.vs; if (!el || !v) return; const h = VS.statHTML(v); if (el._h !== h) { el._h = h; el.innerHTML = h; } },
  got(j) { if (G.phase !== 'vswait') return; clearTimeout(VS.timer); const st = G.st, plans = {}, bad = []; E.setView(G.vs.side); // v684：クロードの札は、クロードの側が知っている戸で確かめる
    for (const u of st.units) { if (u.side === G.me) { plans[u.id] = (G.vs.mine[u.id] || []).slice(); continue; }
      if (G.vs.strat) { plans[u.id] = null; continue; }
      let p = (j.plans || {})[u.id] || []; const ok = p.every((a, k) => E.canAdd(st, u, p.slice(0, k), a)) && E.applyPlan(st, u, p).ok;
      if (!ok) { bad.push(u.short || u.name); p = E.aiPlan(st, u, AIR); } plans[u.id] = p; }
    E.setView(null); if (G.vs.strat) { // 作戦を足して（書き換えるまで続く）、作戦どおりに札を作る
      if (!j.keep) { const o = Object.assign({}, j.orders || {}), pl = o['配置']; delete o['配置'];
        if (pl && st.turn === 1) ORD.place(st, G.vs.side, pl); // v565：はじめの巡だけ、クロードが自分の駒を置き直せる（八木邸の刺客など）
        G.vs.orders = Object.assign({}, G.vs.orders || {}, o); G.vs.mem = ORD.memo(st, G.vs.side); }
      const smart = u => !['omiya', 'yagi', 'yagi2'].includes(st.kind) || u.side === 'tosa', fixed = {};
      for (const u of st.units) if (u.side !== G.me) { const o = (G.vs.orders || {})[u.short] || (G.vs.orders || {})[u.name];
        plans[u.id] = u.out || u.life <= 0 ? [] : ORD.plan(st, u, o, v => smart(v) ? E.aiSmart(st, v, AIR, { fixed }) : E.aiPlan(st, v, AIR)); fixed[u.id] = plans[u.id]; } }
    if (G.net && G.vs.room) { const cp = {}; st.units.forEach(u => { if (u.side !== G.me) cp[u.id] = plans[u.id]; }); if (st.turn === 1 && st.deploy && st.deploy[G.vs.side]) { cp.__pos = {}; st.units.forEach(u => { if (u.side === G.vs.side) cp.__pos[u.id] = { i: u.i, dir: u.dir }; }); } /* v566：クロードが置き直した場所も相方へ */ if (j.say) G.vs.say = j.say;
      G.vs.msg = (bad.length ? `⚠ ${bad.join('・')}の札がルールに合わないので、AI の手にした。` : '') + 'Claude の札を部屋に置きました。相方の iPad とそろえています…'; render();
      sysLog && sysLog('操作', `Claude の札を受け取った ${st.turn}巡目（協力）` + (bad.length ? '（合わない札あり）' : '')); NET.claudePut(st.turn, cp, j.say).catch(e => { G.vs.msg = '⚠ 部屋に置けませんでした：' + e.message; render(); }); return; }
    if (j.say) G.vs.say = j.say; G.vs.msg = bad.length ? `⚠ ${bad.join('・')}の札がルールに合わないので、AI の手にした` : '';
    sysLog && sysLog('操作', `Claude の札を受け取った ${st.turn}巡目` + (bad.length ? '（合わない札あり）' : ''));
    G.phase = 'plan'; revealThen(plans, () => { if (st.judge === 'fuda') return fudaStart(plans, () => null); const res = E.resolveTurn(st, plans, { react: () => null }); startPlay(res); }); },
  // v712：Claude の札が届くまでは「決定を取り消す」で札を並べ直せる（2人で協力のときは部屋の取り消しを使う）
  async cancel() { if (G.phase !== 'vswait' || G.net) return; const t = G.vs.turn; try { const r = await fetch(`https://api.github.com/repos/${LGR.owner}/${LGR.repo}/contents/logs/${VS.path(t, 'c')}?ref=${LGR.br}&t=${Date.now()}`, { headers: lgH(), cache: 'no-store' }); if (r.ok) { G.vs.msg = 'Claude の札がもう届いているので、取り消せません。'; render(); setTimeout(() => VS.check(), 1200); return; } if (r.status !== 404) throw new Error(r.status); }
    catch (e) { G.vs.msg = '⚠ 取り消せませんでした。もう一度押してください（' + e.message + '）'; render(); return; }
    if (G.phase !== 'vswait') return; clearTimeout(VS.timer); G.st.units.forEach(u => { if (u.side === G.me) G.plans[u.id] = (G.vs.mine[u.id] || []).slice(); }); G.phase = 'plan'; G.panelOpen = true; sysLog && sysLog('操作', `Claude との対戦：${t}巡目の決定を取り消した`); flashMsg('決定を取り消しました'); },
  giveUp() { if (!confirm('この巡は Claude を待たずに、AI に札を決めさせますか？')) return; clearTimeout(VS.timer); VS.got({ plans: {} , ai: true }); },
  // v755（ダルマさん 2026-12-27「イ」）：待つ間のパネルは、待ち時間・出した札・ボタン2つだけ。記録と AI に任せるは「ほか」にたたむ。困ったとき（⚠）と「作戦」の合図は、文も出す
  html() { const v = G.vs, T = G.st.temax || 4;
    const rows = G.st.units.filter(u => u.side === G.me && !u.out && !u.kago && (!G.net || typeof myU !== 'function' || myU(u))).map(u => { let c = '', t = 0; for (let q = 0; q < (u.delay || 0) && t < T; q++, t++) c += q < E.lagOf(u) ? '<i>遅</i>' : `<img src="${cardImg({ c: 'kuma' })}" alt="熊の胆の続き">`; const P = (v.mine || {})[u.id] || []; P.forEach((a, k) => { if (t >= T) return; c += `<img src="${cardImg(a)}" alt="${E.CARDS[a.c].n}">`; t += E.cT(P, k); }); for (; t < T; t++) c += '<i></i>'; return `<div class="wp"><b>${u.short || u.name}</b>${c}</div>`; }).join('');
    const log = G.st.log.filter(lateOK).slice(-40).reverse().map(e => `<div class="ev ${e.kind}">T${e.turn}-${e.seg}　${evText(e)}</div>`).join('');
    return `<div class="wwrap vsw"><div id="vsst">${VS.statHTML()}</div>${rows}
    <details class="log" ${v.more ? 'open' : ''} ontoggle="G.vs&&(G.vs.more=this.open)"><summary>ほか（記録・AI に任せる）</summary><p class="vst">「対局」の最中でなければ、チャットで「${v.strat ? '作戦' : '手番'}」と送ってください。${v.rate ? '<br>GitHub の残り ' + v.rate + ' 回（1時間）' : ''}</p><button class="repbtn" onclick="VS.giveUp()">この巡は AI に任せる</button>${log}</details>
    <div class="wfoot">${G.net ? '' : '<button class="wcan" onclick="VS.cancel()">決定を取り消す</button>'}<button class="wre" onclick="VS.check()">⟳ 再確認</button></div></div>`; },
};
// v744：クロードの独り言の窓（見本ウ）。k＝think 考えている間／why 種明かし（札が開いたあと）／say 札といっしょのひとこと
const MUR = { el: null, key: '',
  list() { return (G && (G.vs && G.vs.mur || G.mur)) || []; },
  set(L) { if (!G || !Array.isArray(L)) return false; const a = L.filter(x => x && typeof x.x === 'string').slice(-40), old = JSON.stringify(MUR.list()); if (JSON.stringify(a) === old) return false; if (G.vs) G.vs.mur = a; else G.mur = a; MUR.draw(); return true; },
  on() { return !!(G && G.st && !G.st.over && $('#game').style.display !== 'none' && (G.vs || (G.coop && G.coop.claude))) || !!(G && G.st && G.st.over && MUR.list().length && $('#game').style.display !== 'none'); },
  wait() { return G.phase === 'vswait' || (G.phase === 'wait' && !G.setupWait); },
  open() { return !!MUR.op; }, // v820（ダルマさん 2026-12-28 20:40「イ」）：いつもは最後のひとことだけの細い1行。押すと全部
  toggle() { MUR.op = !MUR.op; MUR.draw(); },
  draw() { if (typeof G === 'undefined' || !G || !MUR.on() || !(MUR.list().length || G.phase === 'vswait')) { if (MUR.el) { MUR.el.remove(); MUR.el = null; MUR.key = ''; } return; }
    const L = MUR.list(), op = MUR.open(), w = MUR.wait(), bw = $('#boardwrap').getBoundingClientRect(), t = G.st.turn, think = G.phase === 'vswait' && !(G.vs && VS.rdy === G.vs.gid + G.vs.turn), key = [L.length, L.length && L[L.length - 1].x, op, w, think, Math.round(bw.left), Math.round(bw.bottom), Math.round(bw.width), t].join('|'); if (MUR.el && MUR.key === key) return; MUR.key = key;
    const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]); if (!MUR.el) { MUR.el = document.createElement('div'); MUR.el.id = 'murmur'; document.body.appendChild(MUR.el); }
    const last = L.length ? L[L.length - 1] : null, S = L.slice(-12), row = (x, i) => x.k === 'why' ? `<div class="why"><small>${x.t}巡目の種明かし</small>${esc(x.x)}</div>` : `<p class="${i === S.length - 1 && think ? 'n' : x.t < t || i < S.length - 1 ? 'o' : ''}">${esc(x.x)}</p>`;
    MUR.el.className = op ? 'op' : 'cl'; MUR.el.style.left = bw.left + 10 + 'px'; MUR.el.style.bottom = Math.max(8, innerHeight - bw.bottom + 10) + 'px'; MUR.el.style.maxWidth = Math.max(180, Math.min(op ? 330 : 460, bw.width - 20)) + 'px';
    if (!op) { MUR.el.innerHTML = `<button class="m1${think ? ' n' : ''}" onclick="MUR.toggle()"><b>🤖</b><span>${last ? (last.k === 'why' ? '<em>種明かし</em>' : '') + esc(last.x) : '盤を見ています'}</span></button>`; return; }
    MUR.el.innerHTML = `<button class="mh" onclick="MUR.toggle()"><span>🤖 クロードの独り言</span><i>${op ? '▼ たたむ' : '▲ 開く'}</i></button>` + (op ? `<div class="mb">${S.length ? S.map(row).join('') : `<p class="n">${G.phase === 'vswait' ? '盤を見ています' : ''}</p>`}</div>` : ''); const b = MUR.el.querySelector('.mb'); if (b) b.scrollTop = b.scrollHeight; } };
setInterval(() => { try { VS.murmur(); MUR.draw(); MUR.lock(); } catch (e) {} }, 800);
// 待っている間は iPad の画面を消さない（クロードが付きっきりのとき、画面が消えると札を取りに行けない）
MUR.lock = async () => { const need = typeof G !== 'undefined' && G && MUR.on() && MUR.wait() && !document.hidden && !G.st.over; if (need && !MUR.wl && !MUR.wb && navigator.wakeLock) { MUR.wb = true; try { MUR.wl = await navigator.wakeLock.request('screen'); MUR.wl.addEventListener('release', () => { MUR.wl = null; }); } catch (e) { MUR.wb2 = 1; } finally { setTimeout(() => { MUR.wb = false; }, MUR.wb2 ? 60000 : 2000); } } else if (!need && MUR.wl) { const w = MUR.wl; MUR.wl = null; try { await w.release(); } catch (e) {} } };
document.addEventListener('visibilitychange', () => { if (!document.hidden && typeof G !== 'undefined' && G && G.phase === 'vswait') { VS.mnext = 0; VS.check(); } }); // チャットからアプリに戻った時に1回見る
setInterval(() => { if (typeof G !== 'undefined' && G && (G.phase === 'vswait' || G.phase === 'wait')) { VS.tick(); if (G.phase === 'vswait') VS.share(); } }, 1000);
setInterval(() => { try { if (typeof G !== 'undefined' && G && G.vs && G.phase === 'plan' && !(G.vs.preNext > Date.now())) VS.pre(); } catch (e) {} }, 2000); // v763
