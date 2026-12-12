'use strict';
// 2台のiPadでの対戦（Firebase Realtime Database。aslsk・sumo と同じ Firebase プロジェクト aslsk-sync を共用）
// ・SDK は読み込まず、REST と EventSource だけを使う。ログインは匿名（identitytoolkit）。
// ・置き場所は /kiriai/<ルーム鍵>/g/<部屋番号>/ 。ルーム鍵は20文字以上の合言葉（aslsk・sumo の鍵があれば同じものを使う）。
// ・両方の端末が同じ種と同じ計画で同じ解決をするので、送るのは「計画」だけ。
//   のぞき見を防ぐため、まず計画の指紋（ハッシュ）だけを送り、両方そろってから中身を出す。
const FB_DEF = { url: 'https://aslsk-sync-default-rtdb.asia-southeast1.firebasedatabase.app', key: 'AIzaSyBKatLIAv3gF6C8VkQuZ92LyzxEFbGGjRY' }; // API キーは公開してよい値。守りはルーム鍵
const fbLS = (k, v) => { try { if (v === undefined) return localStorage.getItem(k) || ''; if (v === '' || v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { return ''; } };
const fbRoomOK = r => { r = String(r || ''); return r.length >= 20 && !/[.$#\[\]\/\s]/.test(r); };
function fbRoom() { for (const k of ['kiriaiFb_room', 'gsmFb_room', 'aslsk_fb_room']) { const v = fbLS(k); if (fbRoomOK(v)) return v; } return ''; }
function fbRoomSet(v) { fbLS('kiriaiFb_room', String(v || '').trim()); }
const FBA = { tok: '', exp: 0, pend: null };
function fbAuth(force) {
  if (force) { FBA.tok = ''; FBA.exp = 0; }
  if (FBA.tok && Date.now() < FBA.exp - 120000) return Promise.resolve(FBA.tok); if (FBA.pend) return FBA.pend;
  const key = encodeURIComponent(FB_DEF.key), rt = fbLS('kiriaiFb_rt');
  const ref = rt ? fetch('https://securetoken.googleapis.com/v1/token?key=' + key, { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: 'grant_type=refresh_token&refresh_token=' + encodeURIComponent(rt) })
    .then(r => { if (!r.ok) throw new Error('token ' + r.status); return r.json(); }).then(j => ({ t: j.id_token, r: j.refresh_token, e: +j.expires_in })) : Promise.reject(new Error('no rt'));
  FBA.pend = ref.catch(() => fetch('https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=' + key, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ returnSecureToken: true }) })
    .then(r => r.json().catch(() => ({})).then(j => { if (!r.ok || !j.idToken) throw new Error('Firebase にログインできませんでした' + (j.error && j.error.message ? '（' + j.error.message + '）' : '')); return { t: j.idToken, r: j.refreshToken, e: +j.expiresIn }; })))
    .then(x => { FBA.tok = x.t; FBA.exp = Date.now() + (x.e || 3600) * 1000; if (x.r) fbLS('kiriaiFb_rt', x.r); FBA.pend = null; return x.t; }, e => { FBA.pend = null; throw e; });
  return FBA.pend;
}
const fbBase = () => FB_DEF.url + '/kiriai/' + encodeURIComponent(fbRoom());
async function fbReq(m, p, body) {
  if (!fbRoom()) throw new Error('ルーム鍵がありません（「2台で対戦」の合言葉を入れてください）');
  for (let i = 0; i < 2; i++) { const t = await fbAuth(i > 0);
    const o = { method: m, cache: 'no-store' }; if (body !== undefined) { o.headers = { 'Content-Type': 'application/json' }; o.body = JSON.stringify(body); }
    const r = await fetch(fbBase() + p + '.json?auth=' + encodeURIComponent(t), o);
    if (r.status === 401 && i === 0) continue;
    if (!r.ok) throw new Error('Firebase ' + m + ' ' + r.status); return r.json(); }
}

const NET = (() => {
  let room = null, side = null, salt = null, myPayload = null, es = null, poll = null, busy = false;
  async function sha(t) { const b = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(t)); return [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, '0')).join(''); }
  const code = () => { const a = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; let s = ''; const r = new Uint32Array(5); crypto.getRandomValues(r); for (const x of r) s += a[x % a.length]; return s; };
  async function create(mySide) {
    room = code(); side = mySide; const seed = Math.floor(Math.random() * 1e9);
    await fbReq('PUT', '/g/' + room, { seed, host: mySide, created: Date.now(), v: APPV });
    sysLog('通信', `部屋を作った ${room}（${mySide}）`); return { room, seed };
  }
  async function join(r) {
    room = String(r || '').trim().toUpperCase(); const d = await fbReq('GET', '/g/' + room);
    if (!d) throw new Error('部屋が見つかりません（合言葉が同じか確かめてください）'); side = d.host === 'tosa' ? 'mima' : 'tosa';
    await fbReq('PUT', '/g/' + room + '/guest', side); sysLog('通信', `部屋に入った ${room}（${side}）`); return { room, seed: d.seed, side };
  }
  function start(seed, mySide) { newGame(mySide, seed); G.net = true; G.netMsg = `部屋 ${room}`; listen(); render(); }
  async function send() {
    const t = G.st.turn, mine = {}; G.st.units.filter(u => u.side === side).forEach(u => { mine[u.id] = { plan: G.plans[u.id], react: G.react[u.id] }; });
    salt = Math.random().toString(36).slice(2); myPayload = JSON.stringify(mine);
    G.phase = 'wait'; G.netMsg = `部屋 ${room}：相手の決定を待っています`; render();
    try { await fbReq('PUT', `/g/${room}/turns/${t}/commit/${side}`, await sha(myPayload + salt)); sysLog('通信', `T${t} 決定を送った`); }
    catch (e) { G.netMsg = '送れませんでした：' + e.message; sysLog('エラー', 'commit ' + e.message); render(); }
    check();
  }
  // 相手の動きを受け取る：EventSource でつなぎっぱなし＋念のため4秒ごとに読む
  function listen() {
    if (es) try { es.close(); } catch (e) {}
    fbAuth().then(t => { try { es = new EventSource(fbBase() + '/g/' + room + '/turns.json?auth=' + encodeURIComponent(t)); } catch (e) { return; }
      ['put', 'patch'].forEach(k => es.addEventListener(k, () => check()));
      es.addEventListener('auth_revoked', () => { fbAuth(true).then(listen); }); es.onerror = () => { sysLog('通信', 'つなぎ直し'); }; }).catch(e => sysLog('エラー', 'listen ' + e.message));
    clearInterval(poll); poll = setInterval(() => { if (G && G.phase === 'wait') check(); }, 4000);
  }
  async function check() {
    if (busy || !room) return; busy = true;
    try {
      const t = G.st.turn, cur = await fbReq('GET', `/g/${room}/turns/${t}`); if (!cur || !cur.commit) return;
      const other = side === 'tosa' ? 'mima' : 'tosa';
      if (cur.commit[side] && cur.commit[other] && myPayload && !(cur.reveal && cur.reveal[side])) { await fbReq('PUT', `/g/${room}/turns/${t}/reveal/${side}`, { p: myPayload, s: salt }); return; }
      if (cur.reveal && cur.reveal.tosa && cur.reveal.mima && G.phase === 'wait') {
        const ro = cur.reveal[other]; if (await sha(ro.p + ro.s) !== cur.commit[other]) { G.netMsg = '相手の計画が改ざんされています'; sysLog('エラー', '改ざん T' + t); render(); return; }
        const all = Object.assign({}, JSON.parse(cur.reveal.tosa.p), JSON.parse(cur.reveal.mima.p));
        const plans = {}, react = {}; G.st.units.forEach(u => { plans[u.id] = (all[u.id] || {}).plan || []; react[u.id] = (all[u.id] || {}).react || 'keep'; });
        myPayload = null; G.netMsg = `部屋 ${room}`; sysLog('通信', `T${t} 両方の計画がそろった`);
        revealThen(plans, () => { const res = E.resolveTurn(G.st, plans, { react: (s, u, v) => (react[u.id] === 'guard' ? E.aiReact(s, u, v) : null) }); startPlay(res); });
      }
    } catch (e) { sysLog('エラー', 'check ' + e.message); } finally { busy = false; }
  }
  return { create, join, start, send, get side() { return side; }, get room() { return room; } };
})();

async function netCreate(mySide) {
  if (!netKeyFromInput()) return;
  try { const r = await NET.create(mySide); $('#netinfo').textContent = `部屋番号 ${r.room}　もう1台で「部屋に入る」にこの番号を入れてください`; NET.start(r.seed, mySide); }
  catch (e) { $('#netinfo').textContent = '接続できません：' + e.message; sysLog('エラー', 'create ' + e.message); }
}
async function netJoin() {
  if (!netKeyFromInput()) return;
  try { const r = await NET.join($('#roomcode').value); NET.start(r.seed, r.side); }
  catch (e) { $('#netinfo').textContent = '接続できません：' + e.message; sysLog('エラー', 'join ' + e.message); }
}
// 合言葉（ルーム鍵）の欄
function netKeyFromInput() { const el = $('#roomkey'); if (el && el.value && el.value !== '●●●●●●') fbRoomSet(el.value);
  if (!fbRoom()) { $('#netinfo').textContent = '合言葉（ルーム鍵・20文字以上）を入れてください。2台とも同じものにします。'; return false; } return true; }
function netKeyInit() { const el = $('#roomkey'); if (!el) return; el.value = fbRoom() ? '●●●●●●' : ''; el.onfocus = () => { if (el.value === '●●●●●●') el.value = ''; }; el.onblur = () => { if (!el.value && fbRoom()) el.value = '●●●●●●'; }; }
