'use strict';
// 2台のiPadでの対戦（Firebase Realtime Database。aslsk・sumo と同じ Firebase プロジェクト aslsk-sync を共用）
// ・SDK は読み込まず、REST と EventSource だけを使う。ログインは匿名（identitytoolkit）。
// ・置き場所は /kiriai/<ルーム鍵>/g/<部屋番号>/ 。ルーム鍵は20文字以上の合言葉（aslsk・sumo の鍵があれば同じものを使う）。
// ・両方の端末が同じ種と同じ計画で同じ解決をするので、送るのは「計画」だけ。
//   のぞき見を防ぐため、まず計画の指紋（ハッシュ）だけを送り、両方そろってから中身を出す。
const FB_DEF = { url: 'https://aslsk-sync-default-rtdb.asia-southeast1.firebasedatabase.app', key: 'AIzaSyBKatLIAv3gF6C8VkQuZ92LyzxEFbGGjRY' }; // API キーは公開してよい値。守りはルーム鍵
const fbLS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) || ''; if (v === '' || v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return ''; } };
const fbRoomOK = r => { r = String(r || ''); return r.length >= 20 && !/[.$#\[\]\/\s]/.test(r); };
// 設定：この端末の CB の設定 → なければ aslsk・sumo の設定（同じ github.io なので見える）→ 最初の値
function fbGet(k) {
  const own = fbLS('kiriaiFb_' + k); if (own) return own;
  if (k === 'room') { for (const x of ['aslsk_fb_room', 'gsmFb_room']) { const v = fbLS(x); if (fbRoomOK(v)) return v; } return ''; }
  for (const x of ['aslsk_fb_' + k, 'gsmFb_' + k]) { const v = fbLS(x); if (v) return v; } return FB_DEF[k] || '';
}
const fbRoom = () => { const r = fbGet('room'); return fbRoomOK(r) ? r : ''; };
const fbUrl = () => { let u = String(fbGet('url')).trim().replace(/\/+$/, ''); if (u && !/^https:\/\//.test(u)) u = 'https://' + u.replace(/^http:\/\//, ''); return u; };
const FBS = { recv: 0, sent: 0, last: 0, ok: null, err: '' }; // 受け取り・送信の回数と、つながっているか
const FBA = { tok: '', exp: 0, pend: null };
function fbAuth(force) {
  if (force) { FBA.tok = ''; FBA.exp = 0; }
  if (FBA.tok && Date.now() < FBA.exp - 120000) return Promise.resolve(FBA.tok); if (FBA.pend) return FBA.pend;
  const key = encodeURIComponent(fbGet('key')), rt = fbLS('kiriaiFb_rt');
  const ref = rt ? fetch('https://securetoken.googleapis.com/v1/token?key=' + key, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(rt) })
    .then(r => { if (!r.ok) throw new Error('token ' + r.status); return r.json(); }).then(j => ({ t: j.id_token, r: j.refresh_token, e: +j.expires_in })) : Promise.reject(new Error('no rt'));
  FBA.pend = ref.catch(() => fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + key, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }) })
    .then(r => r.json().catch(() => ({})).then(j => { if (!r.ok || !j.idToken) throw new Error('Firebase にログインできませんでした' + (j.error && j.error.message ? '（' + j.error.message + '）' : '')); return { t: j.idToken, r: j.refreshToken, e: +j.expiresIn }; })))
    .then(x => { FBA.tok = x.t; FBA.exp = Date.now() + (x.e || 3600) * 1000; if (x.r) fbLS('kiriaiFb_rt', x.r); FBA.pend = null; return x.t; }, e => { FBA.pend = null; throw e; });
  return FBA.pend;
}
const fbBase = () => fbUrl() + '/kiriai/' + encodeURIComponent(fbRoom());
async function fbReq(m, p, body) {
  if (!fbRoom()) throw new Error('ルーム鍵がありません（「🔥 同期の方法」で入れてください）');
  for (let i = 0; i < 2; i++) { const t = await Promise.race([fbAuth(i > 0), new Promise((_, no) => setTimeout(() => { FBA.pend = null; no(new Error('ログインの返事がない')); }, 12000))]);
    const o = { method: m, cache: 'no-store' }; if (body !== undefined) { o.headers = { 'Content-Type': 'application/json' }; o.body = JSON.stringify(body); }
    let r; try { const ac = new AbortController(), tm = setTimeout(() => ac.abort(), 10000); o.signal = ac.signal; // 10秒で返事がなければやめる（v198：iPad で通信が止まったままになり、決定しても進まなかった）
      try { r = await fetch(fbBase() + p + '.json?auth=' + encodeURIComponent(t), o); } finally { clearTimeout(tm); } } catch (e) { FBS.ok = false; FBS.err = '電波がない・つながらない'; syncStat(); throw e; }
    if (r.status === 401 && i === 0) continue;
    if (!r.ok) { FBS.ok = false; FBS.err = `Firebase ${m} ${r.status}${r.status === 401 || r.status === 403 ? '（ルールで kiriai が許可されていない・鍵が違う）' : ''}`; syncStat(); throw new Error(FBS.err); }
    FBS.ok = true; FBS.err = ''; if (m === 'GET') { FBS.recv++; FBS.last = Date.now(); } else FBS.sent++; syncStat(); return r.json(); }
}
const NET = (() => {
  let doneT = null, room = null, side = null, salt = null, myPayload = null, es = null, poll = null, busy = false, coop = null, slot = null; // coop：{ kind, h:[id], g:[id] }、slot：協力のときは h（部屋を作った人）か g
  async function sha(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  const code = () => { const r = new Uint32Array(1); crypto.getRandomValues(r); return String(100 + r[0] % 900); }; // 部屋番号は数字3桁（v196）
  async function create(mySide, co, vs) { // vs：対戦のシナリオ { kind, cfg }（v213：決闘も）
    for (let k = 0; k < 8; k++) { room = code(); const old = await fbReq('GET', '/g/' + room + '/created').catch(() => null); if (!old || Date.now() - old > 6 * 3600e3) break; } // 6時間以内に使われた番号はよける
    side = mySide; coop = co || null; slot = co ? 'h' : mySide; const seed = Math.floor(Math.random() * 1e9);
    await fbReq('PUT', '/g/' + room, Object.assign({ seed, host: mySide, created: Date.now(), v: APPV, judge: 'fuda', temax: 4 }, co ? { coop: co } : {}, vs && vs.kind ? { kind: vs.kind, cfg: vs.cfg || null } : {}));
    sysLog('通信', `部屋を作った ${room}（${mySide}${co ? '・協力' : ''}）`); return { room, seed, kind: co ? co.kind : vs && vs.kind, cfg: vs && vs.cfg, mine: co && co.h, judge: 'fuda', temax: 4 };
  }
  async function join(r) {
    room = String(r || '').trim().toUpperCase();
    if (!/^\d{3}$/.test(room)) throw new Error('部屋番号を入れてください（部屋を作った方の画面に出ている数字3桁）');
    const d = await fbReq('GET', '/g/' + room);
    if (!d || d.seed == null) throw new Error('部屋が見つかりません（合言葉が同じか確かめてください）');
    coop = d.coop || null; side = coop ? d.host : d.host === 'tosa' ? 'mima' : 'tosa'; slot = coop ? 'g' : side;
    await fbReq('PUT', '/g/' + room + '/guest', side); sysLog('通信', `部屋に入った ${room}（${side}${coop ? '・協力' : ''}）`); return { room, seed: d.seed, side, kind: coop ? coop.kind : d.kind, cfg: (coop ? coop.cfg : d.cfg) || null, mine: coop && coop.g, temax: d.temax || 5, judge: d.judge || 'dice' };
  }
  // 2台の版をくらべる（ちがうと結果がずれる）。v201
  async function verCheck() { try { await fbReq('PUT', `/g/${room}/ver/${slot}`, APPV); const v = await fbReq('GET', `/g/${room}/ver`) || {}, o = Object.entries(v).find(([k]) => k !== slot); if (o && +o[1] !== APPV) { G.netWarn = `相手は v${o[1]}、こちらは v${APPV} です。2台とも「更新」で同じ版にしてください`; sysLog('エラー', G.netWarn); render(); } else if (G.netWarn && G.netWarn.startsWith('相手は v')) { G.netWarn = ''; render(); } } catch (e) {} }
  // 解いたあとの盤のようすを2台でくらべる（ずれたらすぐ分かるように）。v201
  async function sumCheck(t) { try { const sum = (await sha(JSON.stringify(G.st.units.map(u => [u.fl, u.i, u.dir, u.wounds, u.out ? 1 : 0])))).slice(0, 12);
    await fbReq('PUT', `/g/${room}/sum/${t}/${slot}`, sum); const all = await fbReq('GET', `/g/${room}/sum/${t}`) || {}, o = Object.entries(all).find(([k]) => k !== slot);
    if (o && o[1] !== sum) { G.netWarn = `T${t} の結果が2台でずれました。新しく部屋を作り直してください`; sysLog('エラー', `ずれ T${t} ${sum} / ${o[1]}`); render(); } } catch (e) {} }
  // v465：協力で相手が Claude。部屋を作った方（h）だけが GitHub で Claude とやりとりし、Claude の札を部屋（turns/<t>/claude）に置く
  function vsInit() { if (!coop || !coop.claude) return; if (slot === 'h') { if (!G.vs || G.vs.room !== room) { VS.start(coop.cfg || null); G.vs.gid = 'r' + room + '-' + G.vs.gid; G.vs.room = room; G.vs.kind = coop.kind; } G.vs.strat = !!coop.strat; } else G.vs = null; }
  // v744：クロードの独り言を相方の画面にも出す
  // v762（ダルマさん 2026-12-27「1台目と2台目の画面　右側の表示　クロードまちの画面をおなじにする」）：部屋を作った方が、Claude を待つ間のようす（届いた・考え中・残り時間）を相方へ送る
  let stLast = ''; function vsStatPut(t, o) { if (!room || !coop) return; const k = JSON.stringify(o); if (k === stLast) return; stLast = k; fbReq('PUT', `/g/${room}/turns/${t}/vst`, o).catch(e => sysLog('エラー', 'vst ' + e.message)); }
  function murmurPut(t, L) { if (!room || !coop) return; fbReq('PUT', `/g/${room}/turns/${t}/murmur`, L).catch(e => sysLog('エラー', 'murmur ' + e.message)); }
  async function claudePut(t, plans, say) { await fbReq('PUT', `/g/${room}/turns/${t}/claude`, { p: JSON.stringify(plans), say: say || '' }); sysLog('通信', `T${t} Claude の札を部屋に置いた`); check(); }
  // v567：どの場面でも、2台とも始める前に配置（置ける所がある側）か向きを決め、それを部屋（setup/<slot>）に置く。全員そろったら両方の端末で同じ形にして始める
  function start(seed, mySide, kind, mine, judge, cfg, temax) { preKey = ''; newGame(mySide, seed, kind, cfg); G.net = true; G.st.judge = 'fuda'; G.st.temax = 4; G.netMsg = `部屋 ${room}`;
    if (coop) { if (coop.lv && !coop.claude) G.st.aiLv = 1; /* v909：協力の相手も「手ごわい」にできる */ G.coop = coop; G.mine = mine.slice(); G.mateDone = false; if (G.st.kg && coop.h && coop.g) { const U = G.st.units, on = L => L.filter(id => !U[id].wt); for (const [A, B] of [[coop.h, coop.g], [coop.g, coop.h]]) if (!on(A).length && on(B).length > 1) G.st.kg.heir = { [on(B).pop()]: A[0] }; } /* v921：受け持ちの浪人が、くじで1人もいないときは、相方の1人を受け持つ */ const f = G.st.units.find(u => mineU(u) && !u.wt) || G.st.units[G.mine[0]]; G.sel = f.id; G.floor = f.fl; }
    vsInit(); listen(); verCheck(); render(); }
  // v706：決定を取り消して、置き直せる画面へ戻る。相手（相方）がまだ決定していないときだけ。確かめの途中なら終わるのを待つ
  async function cancel() { if (!room || !(myPayload || mySetup)) return; for (let k = 0; busy && k < 60; k++) await new Promise(z => setTimeout(z, 100)); if (busy || !(myPayload || mySetup) || G.phase !== 'wait') return; busy = true; const w = coop ? '相方' : '相手';
    try { const set = !!G.setupWait, [A, B] = coop ? ['h', 'g'] : ['tosa', 'mima'], other = slot === A ? B : A, p = set ? `/g/${room}/setup` : `/g/${room}/turns/${G.st.turn}/commit`, c = await fbReq('GET', p) || {};
      if (c[other]) { flashMsg(`${w}も決定したので、取り消せません`); setTimeout(check, 50); return; }
      const keep = [myPayload, salt, mySetup]; myPayload = salt = mySetup = null; try { if (!set && coop) await fbReq('DELETE', `/g/${room}/turns/${G.st.turn}/reveal/${slot}`); await fbReq('DELETE', `${p}/${slot}`); } catch (e) { [myPayload, salt, mySetup] = keep; throw e; }
      if (!set && coop) { const c2 = await fbReq('GET', p) || {}; if (c2[other]) { [myPayload, salt, mySetup] = keep; await fbReq('PUT', `${p}/${slot}`, await sha(myPayload + salt)); await fbReq('PUT', `/g/${room}/turns/${G.st.turn}/reveal/${slot}`, { p: myPayload, s: salt }); flashMsg(`${w}も決定したので、取り消せません`); setTimeout(check, 50); return; } } // 取り消すあいだに相方も決定した：同じ札を置き直す
      G.netMsg = `部屋 ${room}`; if (set) { G.setupWait = false; G.phase = 'setup'; } else G.phase = 'plan'; G.panelOpen = true; sysLog('通信', set ? '配置を取り消した' : `T${G.st.turn} 決定を取り消した`); render(); }
    catch (e) { flashMsg('取り消せませんでした。もう一度押してください'); sysLog('エラー', 'cancel ' + e.message); } finally { busy = false; } }
  let mySetup = null, preT = null, preKey = '';
  // v705（ダルマさん 2026-12-25 23:39）：協力の配置中、自分の駒の場所と向きを相方へ送り（pre/<slot>）、相方の駒を自分の盤にもすぐ出す。同じマスには置けなくなる
  function preSend() { if (!coop || !room) return; clearTimeout(preT); preT = setTimeout(() => { const p = {}; G.st.units.filter(u => u.side === side && mineU(u)).forEach(u => { p[u.id] = { i: u.i, dir: u.dir }; }); if (arCan()) p.ar = G.st.ar.tm; if (kkOwn()) p.kk = E.kkGet(G.st, side); if (dcOwn()) p.dc = E.dcGet(G.st); if (wnCan()) p.wn = E.wnGet(G.st.wn); /* v835：罠の場所 */ fbReq('PUT', `/g/${room}/pre/${slot}`, p).catch(e => sysLog('エラー', 'pre ' + e.message)); }, 250); }
  async function preCheck() { const o = slot === 'h' ? 'g' : 'h', p = await fbReq('GET', `/g/${room}/pre/${o}`); if (!p || !(G.phase === 'setup' || G.setupWait)) return; const k = JSON.stringify(p); if (k === preKey) return; preKey = k; let ch = false; if (p.kk && G.st.kk && !kkOwn() && E.kkSet(G.st, side, p.kk)) ch = true; if (p.dc && G.st.dc && !dcOwn() && E.dcSet(G.st, p.dc)) ch = true;
    for (const [id, v] of Object.entries(p)) { const u = G.st.units[id]; if (!u || !v || u.side !== side || mineU(u)) continue; const Z = E.zoneFor(G.st, u), i = !Z || !Z.includes(v.i) ? u.i : v.i; if (u.i !== i || (v.dir >= 0 && v.dir < 6 && u.dir !== v.dir)) { u.i = i; if (v.dir >= 0 && v.dir < 6) u.dir = v.dir; ch = true; } }
    if (p.ar && !arCan() && E.arTeam(G.st, p.ar.k, p.ar.who)) ch = true;
    if (p.wn && G.st.wn && !wnCan() && E.wnSet(G.st, p.wn)) ch = true;
    if (ch) { E.pillows(G.st); render(); } }
  async function setupSend() { const pos = {}; G.st.units.filter(u => u.side === side && (!coop || mineU(u))).forEach(u => { pos[u.id] = { i: u.i, dir: u.dir }; }); if (arCan()) pos.ar = G.st.ar.tm; if (kkOwn()) pos.kk = E.kkGet(G.st, side); if (dcOwn()) pos.dc = E.dcGet(G.st); if (wnCan()) pos.wn = E.wnGet(G.st.wn);
    mySetup = pos; G.setupWait = true; G.phase = 'wait'; G.netMsg = `部屋 ${room}：${coop ? '相方' : '相手'}の${G.st.deploy ? '配置' : '向き'}を待っています`; render();
    try { await fbReq('PUT', `/g/${room}/setup/${slot}`, pos); sysLog('通信', '配置を送った'); } catch (e) { sysLog('エラー', 'setup ' + e.message); } check(); }
  async function setupCheck() { const all = await fbReq('GET', `/g/${room}/setup`) || {}, need = coop ? ['h', 'g'] : ['tosa', 'mima'];
    if (mySetup && !all[slot]) { await fbReq('PUT', `/g/${room}/setup/${slot}`, mySetup); return; }
    if (!need.every(k => all[k])) return;
    const st = G.st, want = []; if (st.kk) for (const k of need) if (all[k].kk) E.kkSet(st, coop ? side : k, all[k].kk); if (st.dc) for (const k of need) if (all[k].dc) E.dcSet(st, all[k].dc); for (const k of need) if (all[k].ar) E.arTeam(st, all[k].ar.k, all[k].ar.who); if (st.wn) for (const k of need) if (all[k].wn) E.wnSet(st, all[k].wn); for (const k of need) for (const [id, v] of Object.entries(all[k])) if (st.units[id] && v) want.push([+id, v]); want.sort((a, b) => a[0] - b[0]);
    const mv = new Set(want.map(w => w[0])), occ = new Set(st.units.filter(u => !mv.has(u.id)).map(u => u.fl * E.N + u.i)); let bump = '';
    for (const [id, v] of want) { const u = st.units[id], Z = E.zoneFor(st, u), s0 = G.start && G.start[id]; let c = st.kk ? (Z.includes(v.i) ? v.i : Z[Z.length >> 1]) /* v870：端末ごとにちがう G.start を使わない */ : (Z && Z.includes(v.i)) || (s0 && s0.i === v.i) ? v.i : s0 ? s0.i : u.i;
      if (occ.has(u.fl * E.N + c) && Z) { const c0 = c, f = Z.filter(x => !occ.has(u.fl * E.N + x)).sort((a, b) => E.dist(a, c0) - E.dist(b, c0) || a - b)[0]; if (f != null) { c = f; bump += (bump ? '・' : '') + u.short; } } // 協力の2人が同じマスに置いたら、あとの駒を近い空きへ（両方の端末で同じ）
      occ.add(u.fl * E.N + c); u.i = c; if (v.dir >= 0 && v.dir < 6) u.dir = v.dir; }
    G.setupWait = false; mySetup = null; G.netMsg = `部屋 ${room}`; sysLog('通信', '両方の配置がそろった'); deployDone(true); if (bump) { G.msg = `相方と同じマスに置いたので、${bump}を近くの空きマスへずらしました`; render(); } }
  const noneLeft = () => !G.st.units.some(u => u.side === side && !u.out && (!coop || mineU(u)));
  async function send() {
    const t = G.st.turn, mine = {}; G.st.units.filter(u => u.side === side && (!coop || mineU(u))).forEach(u => { mine[u.id] = { plan: G.plans[u.id], react: G.react[u.id] }; });
    salt = Math.random().toString(36).slice(2); myPayload = JSON.stringify(mine);
    G.phase = 'wait'; G.netMsg = `部屋 ${room}：${coop ? '相方' : '相手'}の決定を待っています`; render();
    // v736（ダルマさん 2026-12-26 14:54）：前は、両方の指紋がそろってから中身を送っていた。先に決定した iPad が眠っていると中身が届かず、決定済みなのに「待っています」のまま進まなかった。協力の相方には隠さなくてよいので、中身もいっしょに置く
    try { const pay = myPayload, s0 = salt; await fbReq('PUT', `/g/${room}/turns/${t}/commit/${slot}`, await sha(pay + s0)); if (coop) await fbReq('PUT', `/g/${room}/turns/${t}/reveal/${slot}`, { p: pay, s: s0 }); sysLog('通信', `T${t} 決定を送った`); }
    catch (e) { G.netMsg = '送れませんでした：' + e.message; sysLog('エラー', 'commit ' + e.message); render(); }
    check();
  }
  // 相手の動きを受け取る：EventSource でつなぎっぱなし＋念のため4秒ごとに読む
  function listen() {
    if (es) try { es.close(); } catch (e) {}
    fbAuth().then(t => { try { es = new EventSource(fbBase() + '/g/' + room + '/turns.json?auth=' + encodeURIComponent(t)); } catch (e) { return; }
      ['put', 'patch'].forEach(k => es.addEventListener(k, () => check()));
      es.addEventListener('auth_revoked', () => { fbAuth(true).then(listen); }); es.onerror = () => { sysLog('通信', 'つなぎ直し'); }; }).catch(e => sysLog('エラー', 'listen ' + e.message));
    clearInterval(poll); let pc = 0, idle = 0; poll = setInterval(() => { if (!G) return;
      if (coop && room && G.phase === 'plan' && !G.revealing && !G.st.over && noneLeft()) { if (++idle >= 2) { idle = 0; sysLog('通信', `T${G.st.turn} 自分の剣客がいないので、自動で決定`); commit(); } } else idle = 0; /* v736（ダルマさん 2026-12-26 14:59）：協力で自分の剣客が全員倒れたら（逃げたら）、「行動を決定」を押さなくても進む */ if (++pc % 20 === 0) verCheck(); /* v211：相手が更新したら、版ちがいの知らせを消す */ if (G.phase === 'play' && (G.waitRoll || G.asking || (coop && G.judge && G.judge.length && !judgeMine())) || (coop && G.phase === 'setup')) check(); else if (pc % 3 === 0 && (G.phase === 'wait' || G.phase === 'plan')) check(); }, 1400);
  }
  let busyAt = 0;
  document.addEventListener('visibilitychange', () => { if (!document.hidden && room && typeof G !== 'undefined' && G) { listen(); check(); } }); // v736：iPad を開き直したら、つなぎ直してすぐ確かめる
  async function check() {
    if (busy && Date.now() - busyAt > 30000) { busy = false; sysLog('通信', '確かめが止まっていたので、やり直す'); } // v736
    if (busy || !room) return; busy = true; const my = busyAt = Date.now();
    try {
      if (coop && (G.setupWait || G.phase === 'setup')) await preCheck();
      if (G.phase === 'setup') return;
      if (G.setupWait) { await setupCheck(); return; }
      if (G.phase === 'play' && G.fudaNet && G.fudaPend) { const f = await fbReq('GET', `/g/${room}/turns/${G.playT}/fuda`); if (f) { G.fudaRemote = Object.assign({}, G.fudaRemote, f); fudaKick(); } } // v700：相手が選んだ札
      if (G.phase === 'play' && G.playT != null) { const o = coop ? (slot === 'h' ? 'g' : 'h') : slot === 'tosa' ? 'mima' : 'tosa', r = await fbReq('GET', `/g/${room}/turns/${G.playT}/roll/${o}`); if (r) { G.rollRemote = r; if (typeof judgeKick === 'function') judgeKick(); }
        if (coop) { const v = await fbReq('GET', `/g/${room}/turns/${G.playT}/view/${o}`); if (v) { G.mateView = v; mateViewKick(); } } } // v210：相手が振ったサイコロ・めくった手傷札
      const t = G.st.turn, cur = await fbReq('GET', `/g/${room}/turns/${t}`);
      if (coop && coop.claude && slot !== 'h' && cur && cur.murmur && typeof MUR !== 'undefined') MUR.set(cur.murmur); // v744
      if (coop && coop.claude && slot !== 'h') { const nv = cur && cur.vst ? Object.assign({ turn: t }, cur.vst) : null; if (JSON.stringify(nv) !== JSON.stringify(G.vsMate || null)) { G.vsMate = nv; if (G.phase === 'wait') render(); } } // v762
      // 決定を送れていなかったら送り直す（v201）
      if (G.phase === 'wait' && myPayload && !(cur && cur.commit && cur.commit[slot])) { await fbReq('PUT', `/g/${room}/turns/${t}/commit/${slot}`, await sha(myPayload + salt)); sysLog('通信', `T${t} 決定を送り直した`); return; }
      const [A, B] = coop ? ['h', 'g'] : ['tosa', 'mima'], other = slot === A ? B : A;
      { const md = !!(cur && cur.commit && cur.commit[other]); if (md !== G.mateDone && G.phase !== 'play') { G.mateDone = md; if (G.phase === 'plan' || G.phase === 'wait') render(); } } // 相手（協力なら相方）が決定したか：バーに出す（v197）。v736：まだ誰も決定していない巡では、ここへ来る前に戻っていたので、前の巡の「決定済み」が残っていた
      if (!cur || !cur.commit) return;
      if (cur.commit[slot] && cur.commit[other] && myPayload && !(cur.reveal && cur.reveal[slot])) { await fbReq('PUT', `/g/${room}/turns/${t}/reveal/${slot}`, { p: myPayload, s: salt }); return; }
      if (cur.reveal && cur.reveal[A] && cur.reveal[B] && coop && coop.claude && !cur.claude && doneT !== t) { // Claude の札がまだ：部屋を作った方は GitHub へ送る、相方は待つ
        const all0 = Object.assign({}, JSON.parse(cur.reveal[A].p), JSON.parse(cur.reveal[B].p)), hp = {}; G.st.units.forEach(u => { if (u.side === side) hp[u.id] = (all0[u.id] || {}).plan || []; });
        if (slot === 'h') { if (!(G.vs && G.vs.turn === t && G.vs.mine)) { myPayload = null; VS.send(hp); } }
        else if (G.phase !== 'wait' || !/Claude/.test(G.netMsg || '')) { G.phase = 'wait'; G.netMsg = `部屋 ${room}：Claude の札を待っています（部屋を作った方がチャットで「手番」）`; render(); }
        return; }
      if (cur.reveal && cur.reveal[A] && cur.reveal[B] && coop && !coop.claude && !cur.ai && doneT !== t) { // v567：相手（AI）の札は、部屋を作った方だけが考えて部屋に置く（2台で別々に考えると、札がちがって盤がずれた）
        if (slot === 'h') { const R = E.rng((G.st.seed + t * 7919) >>> 0), smart = u => !['omiya', 'yagi2'].includes(G.st.kind) || u.side === 'tosa'; let ap = {};
          if (G.st.aiLv && E.TEAMK.includes(G.st.kind)) { const st0 = G.st; G.thinking = true; thinkSync(); try { await new Promise(z => setTimeout(z, 60)); if (G.st !== st0) return; const p = E.aiTeam(st0, side === 'tosa' ? 'mima' : 'tosa', R, { ms: 2500 }), I = E.teamInfo(); for (const u of st0.units) if (u.side !== side) ap[u.id] = p[u.id] || []; if (I) sysLog('AI', `T${t} 手ごわい：${I.n}通り・${I.ms}ミリ秒`); } finally { G.thinking = false; thinkSync(); } }
          else for (const u of G.st.units) if (u.side !== side) ap[u.id] = smart(u) ? E.aiSmart(G.st, u, R) : E.aiPlan(G.st, u, R);
          await fbReq('PUT', `/g/${room}/turns/${t}/ai`, { p: JSON.stringify(ap) }); setTimeout(check, 50); }
        return; }
      if (cur.reveal && cur.reveal[A] && cur.reveal[B] && (G.phase === 'wait' || G.phase === 'plan' || G.phase === 'vswait') && doneT !== t) { G.phase = 'wait'; doneT = t; // 同じターンを2度解かない（v200：見せている間に次の確かめが来て、2ターン進んでいた）。両方の中身が出そろっていれば、読みこみ直したあと（計画中）でも解く
        const ro = cur.reveal[other]; if (await sha(ro.p + ro.s) !== cur.commit[other]) { G.netMsg = '相手の計画が改ざんされています'; sysLog('エラー', '改ざん T' + t); render(); return; }
        const all = Object.assign({}, JSON.parse(cur.reveal[A].p), JSON.parse(cur.reveal[B].p));
        const plans = {}, react = {}; G.st.units.forEach(u => { plans[u.id] = (all[u.id] || {}).plan || []; react[u.id] = (all[u.id] || {}).react || 'keep'; });
        // 協力：相手の側は AI。部屋を作った方が置いた札（turns/<t>/ai）を両方で使う
        const ai = u => coop && u.side !== side;
        if (coop && coop.claude) { const cp = JSON.parse(cur.claude.p || '{}'); if (t === 1 && cp.__pos) for (const [k, v] of Object.entries(cp.__pos)) { const u = G.st.units[k]; if (u) { u.i = v.i; u.dir = v.dir; } if (E.pillows) E.pillows(G.st); } /* v566 */ for (const u of G.st.units) if (ai(u)) plans[u.id] = cp[u.id] || []; G.vsSay = cur.claude.say || ''; if (G.vs) { G.vs.mine = null; G.vs.say = G.vsSay; } }
        else if (coop) { const ap = JSON.parse(cur.ai.p || '{}'); for (const u of G.st.units) if (ai(u)) plans[u.id] = ap[u.id] || []; }
        myPayload = null; G.mateDone = false; G.netMsg = `部屋 ${room}`; sysLog('通信', `T${t} 両方の計画がそろった`);
        G.playT = t; G.rollRemote = {}; G.mateView = null; G.fudaRemote = cur.fuda || {}; revealThen(plans, () => { if (G.st.judge === 'fuda') return fudaStart(plans, () => null, true); const res = E.resolveTurn(G.st, plans, { react: () => null }); sumCheck(t); startPlay(res); });
      }
    } catch (e) { sysLog('エラー', 'check ' + e.message); } finally { if (busyAt === my) busy = false; }
  }
  // 途中保存と、更新後のつなぎ直し（v199）
  function snapshot() { return room ? { room, side, slot, coop, mine: G.mine || null, payload: myPayload, salt, wait: G.phase === 'wait', setup: G.setupWait ? mySetup : null } : null; }
  function resume(n) { doneT = null; /* v709：同じ巡の途中で題へ戻って「続きから」のとき、もう一度解けるように */ room = n.room; side = n.side; slot = n.slot; coop = n.coop || null; myPayload = n.payload || null; salt = n.salt || null; mySetup = n.setup || null; if (mySetup) { G.setupWait = true; G.phase = 'wait'; }
    G.net = true; G.mateDone = false; if (coop) { G.coop = coop; G.mine = (n.mine || []).slice(); }
    G.netMsg = `部屋 ${room}`; if (myPayload && n.wait) { G.phase = 'wait'; G.netMsg = `部屋 ${room}：${coop ? '相方' : '相手'}の決定を待っています`; }
    vsInit(); listen(); verCheck(); check(); }
  function rolledMine(key) { if (!room || G.playT == null) return; fbReq('PUT', `/g/${room}/turns/${G.playT}/roll/${slot}/${key}`, true).catch(e => sysLog('エラー', 'roll ' + e.message)); }
  // v700：自分が選んだ札を部屋に置く（何番目の札か＝k）。送れるまでくり返す
  function fudaPut(k, c) { const p = `/g/${room}/turns/${G.playT}/fuda/k${k}`, rm = room, go = n => fbReq('PUT', p, c).catch(e => { sysLog('エラー', 'fuda ' + e.message); if (n < 60 && room === rm) setTimeout(() => go(n + 1), 2000); }); go(0); }
  // v737：協力の相方へ、いま見ている画面のこと（選んでいる札・手傷札の窓・「次へ」）を知らせる
  function view(p, v) { if (!room || !coop || G.playT == null) return; fbReq('PUT', `/g/${room}/turns/${G.playT}/view/${slot}/${p}`, v).catch(e => sysLog('エラー', 'view ' + e.message)); }
  return { murmurPut, vsStatPut, view, cancel, get canCancel() { return !!(mySetup || (myPayload && !noneLeft())); }, preSend, sumCheck, fudaPut, rolledMine, claudePut, create, join, start, send, setupSend, check, snapshot, resume, get side() { return side; }, get room() { return room; }, get coop() { return coop; } };
})();

// ---- 2台で遊ぶの窓（v194：1台目＝部屋を作る、2台目＝部屋に入る）----
let NETWAIT = null;
function openNet() { $('#pk-net').style.display = 'flex'; netMode(COOP.mode); vsKind(COOP.vsKind || 'omiya'); netTab(NETWAIT ? 'make' : ($('#net-join').style.display === '' ? 'join' : 'make')); try { syncStat(); } catch (e) {} }
function netTab(t) { document.querySelectorAll('#net-tab button').forEach((b, k) => b.classList.toggle('on', (k === 1) === (t === 'join')));
  $('#net-make').style.display = t === 'make' && !NETWAIT ? '' : 'none'; $('#net-wait').style.display = t === 'make' && NETWAIT ? '' : 'none'; $('#net-join').style.display = t === 'join' ? '' : 'none'; $('#pk-net').classList.toggle('jn', t === 'join'); { const e = $('#netinfo'), g = $('#net-make .go'); if (t === 'make' && !NETWAIT) g.before(e); else $('#pk-net .nfb').before(e); } $('#netinfo').textContent = ''; }
// v792（イ）：シナリオのタブ。題の一覧と「2台で遊ぶ」で同じ作り
const SC_TABS = [['a', '幕末の事件'], ['b', '用心棒と賭場']];
function scTabs() { document.querySelectorAll('#title .sctab').forEach(t => { const L = t.nextElementSibling; t.innerHTML = SC_TABS.map(([g, n]) => `<button class="${L.dataset.tab === g ? 'on' : ''}" onclick="scTab(this,'${g}')">${n}<i>${L.querySelectorAll(`[data-g="${g}"]`).length}</i></button>`).join(''); }); }
function scTab(b, g) { const L = b.parentNode.nextElementSibling; L.dataset.tab = g; L.scrollTop = 0; scTabs(); }
scTabs();
// v759（イ）：シナリオは対戦も協力も同じ札で選ぶ。並びは題の「シナリオ」と同じ。「チャンバラ」は、札の所を盤と人物を選ぶ画面に入れ替える
function netKindDraw() { const k = COOP.vsKind || 'omiya', L = netKinds(), B = [...document.querySelectorAll('.sclist button')].map(b => ({ k: ((b.getAttribute('onclick') || '').match(/pk-(\w+)'/) || [])[1], s: b.getAttribute('style') || '', g: b.dataset.g || '' }));
  const at = x => { const n = B.findIndex(b => b.k === x); return n < 0 ? 99 : n; };
  $('#net-kind').innerHTML = L.slice().sort((a, b) => at(a[0]) - at(b[0])).map(([x, n]) => `<button class="${x === k ? 'on' : ''}" style="${NOBIG.includes(x) ? (B[at(x)] || { s: '' }).s : `--sc:url(sc/big/${x}.jpg)`}"${(B[at(x)] || {}).g ? ` data-g="${B[at(x)].g}"` : ''} onclick="netTap('${x}')">${n}</button>`).join('');
  const d = k === 'duel' && !COOP.cards; $('#net-duel').style.display = d ? '' : 'none'; $('#net-kind').style.display = d ? 'none' : ''; $('#pk-net .sctab').style.display = d ? 'none' : ''; scTabs(); }
// v819（ダルマさん 2026-12-28 19:57「ア」）：札を押すと、1人のときと同じ説明の窓を開く。下のボタンは対局を始めず、その側を選んで戻る（scen.js の scStart）
function netTap(k) { vsKind(k); if (k === 'duel') return; const p = $('#pk-' + k); if (!p) return; p.classList.add('npk'); p.classList.toggle('co', COOP.mode === 'coop'); const b = p.querySelector('.sbody'); p.style.display = 'flex'; if (b) b.scrollTop = 0; }
function netPick(side, k) { const p = $('#pk-' + k); p.style.display = 'none'; p.classList.remove('npk', 'co'); if (COOP.mode === 'coop') coopSide(side); else vsSide(side); }
document.addEventListener('click', e => { if (e.target.closest && e.target.closest('.sclist button')) { document.querySelectorAll('.npk').forEach(p => p.classList.remove('npk', 'co')); scReset(); } }, true); // 題の一覧から開くときは、いつもの窓
function netCards() { COOP.cards = true; netKindDraw(); }
function vsKind(k) { const sb = document.querySelector(`.sclist button[onclick*="pk-${k}'"]`); if (sb && sb.dataset.g) $('#net-kind').dataset.tab = sb.dataset.g; if (COOP.kind !== k) COOP.h = null; COOP.vsKind = COOP.kind = k; COOP.cards = false; $('#netinfo').textContent = ''; netKindDraw(); if (k === 'duel') duelDraw(); if (COOP.mode === 'coop') coopDraw(); vsSide(COOP.vsSide || 'tosa'); }
// v567：2台で選べる場面＝題の「シナリオ」の一覧にあるものすべて（scen.js の SCN の順）。新しい場面も、一覧に足せば2台で選べる
function netKinds() { const L = (window.SCN || []).filter(x => document.querySelector(`.sclist [onclick*="pk-${x.k}'"]`)).map(x => [x.k, x.t]); return L.length ? L : [['omiya', '近江屋事件'], ['duel', 'チャンバラ']]; }
function vsSide(s) { COOP.vsSide = s; const k = COOP.vsKind || 'omiya'; $('#vs-side').innerHTML = [['tosa', sideName(k, 'tosa')], ['mima', sideName(k, 'mima')]].map(([k, n]) => `<button class="${k === s ? 'on' : ''}" onclick="vsSide('${k}')">${n}</button>`).join(''); }
function netMake() { if (COOP.mode === 'coop') netCreateCoop(); else netCreate(COOP.vsSide || 'tosa'); }
// 部屋を作ったら番号を大きく出し、相手が入るまで待ってから始める
function netWait(r, what, go) { NETWAIT = { room: r.room, go };
  $('#net-code').textContent = r.room; $('#net-what').innerHTML = what; netTab('make');
  const tick = async () => { if (!NETWAIT || NETWAIT.room !== r.room) return; try { const g = await fbReq('GET', '/g/' + r.room + '/guest'); if (g) { const f = NETWAIT.go; NETWAIT = null; $('#pk-net').style.display = 'none'; netTab('make'); f(); return; } } catch (e) {} setTimeout(tick, 2000); };
  setTimeout(tick, 1500); }
function netCancel() { if (NETWAIT) fbReq('DELETE', '/g/' + NETWAIT.room).catch(() => null); NETWAIT = null; netTab('make'); }
async function netCreate(mySide) {
  if (!netKeyFromInput()) return;
  const dk = COOP.vsKind === 'duel', cfg = dk ? duelCfg() : null; if (dk && !duelReady()) { $('#netinfo').textContent = '東と西に、1人以上ずつ入れてください'; return; }
  const kd = COOP.vsKind || 'omiya', kn = (netKinds().find(x => x[0] === kd) || [, ''])[1];
  try { const r = await NET.create(mySide, null, { kind: kd, cfg }), other = sideName(kd, mySide === 'tosa' ? 'mima' : 'tosa');
    netWait(r, dk ? `対戦・チャンバラ（${E.DUEL_MAPS[cfg.map].t}）　あなたは <b style="color:#f0c75e">${mySide === 'tosa' ? '東' : '西'}</b>　${duelNames(cfg)}` : `対戦・${kn}　あなたは <b style="color:#f0c75e">${sideName(kd, mySide)}</b>　相手は${other}`, () => NET.start(r.seed, mySide, r.kind, undefined, r.judge, r.cfg, r.temax)); }
  catch (e) { $('#netinfo').textContent = '接続できません：' + e.message; sysLog('エラー', 'create ' + e.message); }
}
// ---- 協力プレーの部屋づくり ----
const COOP = { mode: 'vs', kind: 'omiya', side: 'tosa', h: null, opp: 'claude', lv: 1 }; // v763：協力の相手のはじめは「🤖 クロード」
const COOPK = { find: f => netKinds().find(f) }; // v567：場面の一覧は netKinds() から（題の「シナリオ」に並ぶものすべて。これから足す場面も）
function netMode(m) { $('#netinfo').textContent = ''; COOP.mode = m; document.querySelectorAll('#net-mode button').forEach((b, k) => b.classList.toggle('on', (k === 1) === (m === 'coop')));
  $('#net-vs').style.display = m === 'vs' ? '' : 'none'; $('#net-coop').style.display = m === 'coop' ? '' : 'none'; if (m === 'coop') coopDraw(); else vsSide(COOP.vsSide || 'tosa'); }
function coopUnits() { return E.scenario(COOP.kind, COOP.kind === 'duel' ? duelCfg() : undefined).units.filter(u => u.side === COOP.side && !u.kago && !u.hid && !(u.yt && u.npc)); } // v830：控えの助っ人（hid）は、倒れた人を動かしていた人が受け持つので、始めに分けない
function coopDraw() {
  const us = coopUnits(); if (!COOP.h || !COOP.h.every(id => us.some(u => u.id === id))) COOP.h = us.slice(0, Math.max(1, Math.floor(us.length / 2))).map(u => u.id);
  const seg = (list, cur, fn) => list.map(([k, n]) => `<button class="${k === cur ? 'on' : ''}" onclick="${fn}('${k}')">${n}</button>`).join('');
  $('#coop-side').innerHTML = seg([['tosa', sideName(COOP.kind, 'tosa')], ['mima', sideName(COOP.kind, 'mima')]], COOP.side, 'coopSide');
  const f = u => `<span class="f" onclick="coopFlip(${u.id})">${face(u)}${u.short}</span>`;
  $('#coop-opp').innerHTML = seg([['ai', 'アプリAI'], ['strat', 'アプリAI＋クロード'], ['claude', '🤖 クロード']], COOP.opp || 'ai', 'coopOpp'); $('#coop-cn').style.display = COOP.opp === 'claude' || COOP.opp === 'strat' ? '' : 'none';
  { const ai = (COOP.opp || 'ai') === 'ai', d = $('#coop-lv'); d.style.display = ai ? '' : 'none'; if (ai) d.innerHTML = [['0', 'ふつう'], ['1', '手ごわい']].map(([k, n]) => `<button class="${+k === (COOP.lv || 0) ? 'on' : ''}" onclick="coopLv(${k})">${n}</button>`).join(''); }
  $('#coop-h').innerHTML = us.filter(u => COOP.h.includes(u.id)).map(f).join(''); $('#coop-g').innerHTML = us.filter(u => !COOP.h.includes(u.id)).map(f).join('');
}
function coopOpp(k) { COOP.opp = k; coopDraw(); }
function coopLv(v) { COOP.lv = v; coopDraw(); }
function coopKind(k) { vsKind(k); }
function coopSide(s) { $('#netinfo').textContent = ''; COOP.side = s; COOP.h = null; coopDraw(); }
function coopFlip(id) { const us = coopUnits(), h = COOP.h.includes(id) ? COOP.h.filter(x => x !== id) : COOP.h.concat(id);
  if (!h.length || h.length === us.length) { $('#netinfo').textContent = '2人とも、少なくとも1人は受け持ってください。'; return; } COOP.h = h; $('#netinfo').textContent = ''; coopDraw(); }
async function netCreateCoop() {
  if (!netKeyFromInput()) return;
  const us = coopUnits(), co = Object.assign({ kind: COOP.kind, h: COOP.h.slice(), g: us.map(u => u.id).filter(id => !COOP.h.includes(id)) }, COOP.kind === 'duel' ? { cfg: duelCfg() } : {}, COOP.opp === 'claude' ? { claude: true } : COOP.opp === 'strat' ? { claude: true, strat: true } : COOP.lv ? { lv: 1 } : {});
  if (us.length < 2 && COOP.kind !== 'duel') { $('#netinfo').textContent = `${sideName(COOP.kind, COOP.side)}は1人だけなので、2人では持てません。もう一方の側を選ぶか、対戦にしてください`; return; }
  if (us.length < 2 || !co.g.length) { $('#netinfo').textContent = '協力では、2人の側に2人以上入れて、1人ずつは受け持ってください'; return; }
  if (COOP.kind === 'duel' && !duelReady()) { $('#netinfo').textContent = '東と西に、1人以上ずつ入れてください'; return; }
  try { const r = await NET.create(COOP.side, co), kn = (COOPK.find(x => x[0] === COOP.kind) || [, ''])[1];
    netWait(r, `協力・${kn}　2人で <b style="color:#f0c75e">${sideName(COOP.kind, COOP.side)}</b>　相手は${co.strat ? 'アプリAI＋クロード' : co.claude ? ' 🤖 クロード' : 'アプリAI' + (co.lv ? '（手ごわい）' : '')}`, () => NET.start(r.seed, COOP.side, r.kind, r.mine, r.judge, co.cfg, r.temax)); }
  catch (e) { $('#netinfo').textContent = '接続できません：' + e.message; sysLog('エラー', 'create ' + e.message); }
}
async function netJoin() {
  if (!netKeyFromInput()) return;
  try { const r = await NET.join($('#roomcode').value); NET.start(r.seed, r.side, r.kind, r.mine, r.judge, r.cfg, r.temax); }
  catch (e) { $('#netinfo').textContent = '接続できません：' + e.message; sysLog('エラー', 'join ' + e.message); }
}
// ---- 「🔥 同期の方法」（aslsk アプリと同じ作り）----
function netKeyFromInput() { if (fbRoom()) return true; showSync('ルーム鍵を入れて「保存してつなぐ」を押してください。2台とも同じものにします。'); return false; }
function fbRandKey() { const a = 'abcdefghijkmnpqrstuvwxyz23456789', r = new Uint32Array(22); crypto.getRandomValues(r); return [...r].map(x => a[x % a.length]).join(''); }
const p2 = n => ('0' + n).slice(-2), hhmm = t => { const d = new Date(t); return `${p2(d.getHours())}:${p2(d.getMinutes())}:${p2(d.getSeconds())}`; };
function syncStat() {
  const st = FBS.ok === true ? ['つながっている', '#3ccf6a'] : FBS.ok === false ? ['つながっていない', '#e0603a'] : [fbRoom() ? 'まだ試していない' : '設定がない', '#cdbf9f'];
  document.querySelectorAll('.fbstat').forEach(el => { el.textContent = st[0]; el.style.color = st[1]; });
  const c = $('#fbcount'); if (c) c.textContent = `受け取り ${FBS.recv}回 / 送信 ${FBS.sent}回 / 最後に届いた ${FBS.last ? hhmm(FBS.last) : '−'}${FBS.err ? '　' + FBS.err : ''}`;
}
function showSync(msg) {
  let d = $('#sync'); if (!d) { d = document.createElement('div'); d.id = 'sync'; d.onclick = e => { if (e.target === d) d.style.display = 'none'; }; document.body.appendChild(d); }
  d.innerHTML = `<div class="syncbox"><div class="sh"><span>🔥 <b>同期の方法</b></span><span class="fbstat"></span><button class="sx" onclick="$('#sync').style.display='none'">×</button></div>
    <p class="sd">2台の iPad の対戦は Firebase で同期します（aslsk・sumo と同じ Firebase。置き場所は kiriai）</p>
    <label>データベースの URL</label><input id="fbu" value="${fbUrl()}">
    <label>ウェブ API キー</label><input id="fbk" value="${fbGet('key')}">
    <label>ルーム鍵（2台で同じもの・20文字以上）</label><div class="sr"><input id="fbr" value="${fbGet('room')}"><button onclick="$('#fbr').value=fbRandKey()">作る</button><button onclick="navigator.clipboard&&navigator.clipboard.writeText($('#fbr').value);this.textContent='コピーした'">コピー</button></div>
    <div class="sg"><button class="g" onclick="syncSave()">保存してつなぐ</button><button onclick="syncTest()">テスト（書いて読む）</button>
    <button onclick="syncExport()">📤 ファイルに書き出す</button><button onclick="$('#fbfile').click()">📥 ファイルから読み込む</button></div>
    <input id="fbfile" type="file" accept=".json,application/json" style="display:none" onchange="syncImport(this)">
    <p id="fbcount" class="sd"></p><p id="fbmsg" class="sd" style="color:#f0c75e">${msg || '2台とも同じ URL・API キー・ルーム鍵を入れて「保存してつなぐ」を押してください。'}</p></div>`;
  d.style.display = ''; syncStat();
}
function syncPut() { const u = $('#fbu').value.trim(), k = $('#fbk').value.trim(), r = $('#fbr').value.trim();
  if (!fbRoomOK(r)) { $('#fbmsg').textContent = 'ルーム鍵は20文字以上で、. $ # [ ] / と空白は使えません。「作る」でも作れます。'; return false; }
  fbLS('kiriaiFb_url', u === FB_DEF.url ? '' : u); fbLS('kiriaiFb_key', k === FB_DEF.key ? '' : k); fbLS('kiriaiFb_room', r); FBA.tok = ''; FBA.exp = 0; fbLS('kiriaiFb_rt', ''); return true; }
async function syncTest(saved) {
  if (!saved && !syncPut()) return; const m = $('#fbmsg'); m.textContent = '試しています…';
  try { const id = 't' + Date.now(); await fbReq('PUT', '/test/' + id, { at: Date.now() }); const v = await fbReq('GET', '/test/' + id); await fbReq('DELETE', '/test/' + id);
    m.textContent = v && v.at ? 'つながっています。書いて読めました。' : '書けましたが、読み戻せませんでした。'; sysLog('通信', 'テスト ' + m.textContent);
  } catch (e) { m.textContent = 'つながりません：' + e.message; sysLog('エラー', 'テスト ' + e.message); }
}
async function syncSave() { if (!syncPut()) return; sysLog('通信', '同期の設定を保存'); await syncTest(true); }
function syncExport() { if (!syncPut()) return;
  const j = JSON.stringify({ app: 'kiriai_fb_settings', version: 1, exportedAt: new Date().toISOString(), fbUrl: fbUrl(), fbKey: fbGet('key'), fbRoom: fbGet('room') }, null, 1);
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([j], { type: 'application/json' })); a.download = 'kiriai_firebase_settings.json'; a.click(); $('#fbmsg').textContent = '書き出しました。もう1台で「ファイルから読み込む」を押してください。'; }
function syncImport(inp) { const f = inp.files[0]; if (!f) return; const rd = new FileReader();
  rd.onload = () => { try { const o = JSON.parse(rd.result), g = (...ks) => { for (const k of ks) { const v = k.split('.').reduce((x, y) => x && x[y], o); if (v) return v; } return ''; };
      const u = g('fbUrl', 'url', 'firebase.url', 'databaseURL'), k = g('fbKey', 'key', 'apiKey', 'firebase.key'), r = g('fbRoom', 'room', 'roomKey', 'firebase.room');
      if (u) $('#fbu').value = u; if (k) $('#fbk').value = k; if (r) $('#fbr').value = r;
      $('#fbmsg').textContent = r ? '読み込みました。「保存してつなぐ」を押してください。' : 'ルーム鍵が入っていないファイルでした。';
    } catch (e) { $('#fbmsg').textContent = '読めないファイルでした：' + e.message; } inp.value = ''; };
  rd.readAsText(f); }
function netKeyInit() { syncStat(); }
