var SWC = { bg: '#14100b', ring: '#e3b341', edge: '#e3b341', blade: '#d9dde0', lb: '#14100b', lbs: '#e3b341', lt: '#e3b341' }; // 刀の印の色（v206：A 黒と黄）
var STSC = { a: .6, l: .65, dx: 26 }; // v204：B（6〜7割） // 階段の口の矢印（a）と「二階へ」札（l）の大きさ
'use strict';
// 斬合 v0.1 画面
const E = ENG;
const $ = s => document.querySelector(s);
const SIDE_NAME = { tosa: '土佐（龍馬を守る）', mima: '京都見廻組（龍馬を討つ）' };
const SIDE_NAME2 = { keigo: { tosa: '警護（勝海舟を宿まで送る）', mima: '浪人（勝海舟をねらう）' }, shinobi: { tosa: '用心棒（密書を持ち出す）', mima: '見張りの浪人（密書を渡さない）' }, rikishi: { tosa: '壬生浪士組（力士を退ける）', mima: '力士（仕返しに来る）' }, sannin: { tosa: '三人の用心棒（長屋を守る）', mima: '浪人（金を取り返す）' }, kadowakashi: { tosa: '戸面と母屋木（お蝶を助ける）', mima: '名張屋の一家（お蝶を渡さない）' }, karakuri: { tosa: '用心棒（両方を取り戻す）', mima: '浪士（両方を奪う）' }, dochu: { tosa: '用心棒（豪商を送る）', mima: '浪士（豪商をねらう）' }, futatsu: { tosa: '名張屋の一家', mima: '会津小鉄の一家' }, serizawa: { tosa: '用心棒（蔵の金箱を守る）', mima: '芹沢鴨の一味（金箱を持ち出す）' }, oshigari: { tosa: '浪士（金を持ち出す）', mima: '用心棒と新選組（店を守る）' }, aratame: { tosa: '長州の間者（不意を打つ）', mima: '新選組（間者を見抜く）' }, hikeshi: { tosa: '辰五郎の一家（新吉を連れ戻す）', mima: '名張屋の一家（賭場を守る）' }, abura: { tosa: '御陵衛士（逃げ延びる）', mima: '新選組（討ち取る）' }, teradaya: { tosa: '龍馬と三吉（裏へ抜ける）', mima: '伏見奉行所（龍馬を捕らえる）' }, duel: { tosa: '東', mima: '西' }, brawl: { tosa: '浪人', mima: '新選組' }, sakurada: { tosa: '水戸・薩摩の浪士', mima: '井伊家の行列' }, yagi: { tosa: '芹沢側（生き延びる）', mima: '刺客（芹沢を討つ）' }, yagi2: { tosa: '芹沢側（生き延びる）', mima: '刺客（芹沢を討つ）' }, honma: { tosa: '本間（生き延びる）', mima: '刺客（本間を討つ）' }, hanaya: { tosa: '三浦と新選組（三浦を守る）', mima: '海援隊（龍馬の仇討ち）' }, sanjo: { tosa: '肥後の浪士（菅野を守る）', mima: '新選組（井上を守る）' }, ikedaya: { tosa: '志士（逃げ延びる）', mima: '新選組（討ち取る）' }, sumiya: { tosa: '志士（豪商を逃がす）', mima: '新選組（豪商を捕らえる）' } };
const ownId = id => { const S = G && G.st && (G.st.sn || G.st.ar || G.st.kk || G.st.sz || G.st.kg), H = S && S.heir; for (let n = 0; H && H[id] != null && n < 5; n++) id = H[id]; return id; }, mineU = u => G.mine.includes(ownId(u.id)); // v830（ダルマさん 2026-12-29 07:13）：協力では、倒れた人を動かしていた人が、かわりに来た助っ人を受け持つ
const myU = u => u.side === G.me && !u.npc && (!G.mine || mineU(u)); // 協力プレーでは自分の受け持ちだけ。v771：賭場の客（npc）はアプリが動かす
const sideName = (kind, sd) => (SIDE_NAME2[kind] || SIDE_NAME)[sd];
const OPEN = k => k !== 'omiya'; // 通りの場面（回り込みあり・階段なし）
// 顔：絵がないときは、名前の一字を丸に
const face = u => u.pic === null ? `<span class="noface">${u.short[0]}</span>` : `<img src="pt/${u.pic || 'p' + (OMIYA_CARD.includes(u.name) ? OMIYA_CARD.indexOf(u.name) : u.id)}.jpg?v=524" alt="">`;
// 剣客札の絵（近江屋は名前から、ほかは pic から）
const OMIYA_CARD = ['坂本龍馬', '中岡慎太郎', '山田藤吉', '佐々木只三郎', '今井信郎', '桂早之助', '渡辺篤', '高橋安次郎', '土肥仲蔵', '桜井大三郎', '井口新助', '峰吉'];
const cardOf = u => u.pic ? `pc/${u.pic}.jpg?v=524` : OMIYA_CARD.includes(u.name) ? `pc/om${String(OMIYA_CARD.indexOf(u.name)).padStart(2, '0')}.jpg?v=524` : null;
const COLOR = { tosa: '#2f5d74', mima: '#22252b', npc: '#8a3d5c' };
let G = null; // { st, me, plans, react, sel, floor, phase, zoom, frames }

function newGame(me, seed, kind, cfg) {
  const st = E.scenario(kind || 'omiya', cfg); st.seed = seed ?? Math.floor(Math.random() * 1e9); E.prep && E.prep(st); /* v788：くじ（種から） */ st.judge = 'fuda'; st.temax = 4; // v725：さいころと5手はやめた（ダルマさん 2026-12-26 12:04）
  G = { st, me, plans: {}, react: {}, sel: null, floor: 1, phase: 'plan', zoom: 0, frames: null, showIds: true, panelOpen: true };
  st.units.forEach(u => { G.plans[u.id] = []; G.react[u.id] = 'keep'; });
  const mine = st.units.filter(u => u.side === me);
  const first = mine.find(u => !u.kago && !u.npc && !(u.stay && st.deploy && st.deploy[me])) || mine[0]; G.sel = first.id; G.floor = first.fl;
  // 配置を選ぶ場面（桜田門）は、相手の駒を先に置いてから、自分の駒を置く
  if (st.deploy) { G.phase = 'setup'; E.deploy(st, me === 'tosa' ? 'mima' : 'tosa', E.rng((st.seed * 31 + 7) >>> 0)); /* v567：種から決める（2台の協力で、AI の側の配置が両方の端末で同じになるように） */ if (st.kk) G.kk0 = E.kkGet(st, me); G.start = st.units.map(u => ({ i: u.i, dir: u.dir })); if (st.wn) { G.wn0 = E.wnGet(st.wn); G.wnMode = me === 'tosa'; G.wnSel = E.wnUse(st.wn)[0]; G.wnAt = {}; } }
  else { G.phase = 'setup'; G.start = st.units.map(u => ({ i: u.i, dir: u.dir })); } // v245：配置のない場面も、始める前に向きだけ変えられる（場所は変えない）
  $('#title').style.display = 'none'; $('#game').style.display = '';
  fitZoom(); render();
}

// 開始時点で見えている敵を記録
// v684：自分の側が知っている戸。再生中はその手のとき、終わったあとは全部
function knownDoors() { const st = G.st, f = G.phase === 'play' && G.playFrame, K = st.over && !f ? null : f && f.kd ? f.kd[G.me] : st.kd && st.kd[G.me]; return K || Object.fromEntries(((f && f.open) || st.open || []).map(k => [k, 1])); }
function noteSeen(st) { E.setView(null); E.kdSync(st); for (const side of ['tosa', 'mima']) for (const id of E.visibleTo(st, side)) st.last[side + id] = { fl: st.units[id].fl, i: st.units[id].i }; E.markGone(st); }

// ---------- 配置（開始前） ----------
function setupTap(i) { if (wnOn()) return wnTap(i); const st = G.st, u = st.units[G.sel]; if (!u || u.side !== G.me || u.kago || u.stay || (G.coop && G.mine && !mineU(u))) return; /* v566：協力では自分の受け持ちの駒だけ */
  if (i === u.i) { u.dir = (u.dir + 1) % 6; render(); preSend(); return; }
  const Z = E.zoneFor(st, u); if (!Z) { const d = E.dirTo(u.i, i); if (d >= 0) { u.dir = d; render(); preSend(); } else flashMsg('この場面では、置く場所は変えられません（向きだけ）。駒のまわりのマスをタップすると、そちらを向きます'); return; }
  if (G.floor !== u.fl) { flashMsg(`${u.short}は${E.pairOf(u.fl) && E.pairOf(u.fl).hi === u.fl ? '二階' : '一階'}に置きます`); return; }
  if (!Z.includes(i)) { flashMsg('そこには置けません（灰色の枠の中に置いてください）'); return; }
  { const w = st.kind === 'aratame' && u.side === 'tosa' && st.units.find(w => w !== u && w.side === u.side && w.i === i); if (w) { if (G.coop && G.mine && !mineU(w)) return flashMsg('そこは相方の客の席です'); [u.i, w.i] = [w.i, u.i]; [u.dir, w.dir] = [w.dir, u.dir]; render(); preSend(); return; } } // v858（ダルマさん 2026-12-30 00:10）：席は固定。押した席の客と入れ替わる
  if (st.units.some(w => w !== u && w.side === u.side && w.fl === u.fl && w.i === i)) { flashMsg('そこには味方がいます'); return; }
  if (['yagi', 'yagi2'].includes(st.kind)) { const rw = st.deploy.mima.map(x => Math.floor(x / E.COLS)), mid = (Math.min(...rw) + Math.max(...rw)) / 2, a = Math.floor(u.i / E.COLS) < mid, b = Math.floor(i / E.COLS) < mid; if (u.side === 'mima' && a !== b) u.dir = b ? 1 : 4; } /* v662：北と南を入れ替えたら、家の方を向く */ if (st.kind === 'omiya' && u.side === 'mima') { const bk = x => E.HXI[0][x].name === '裏庭'; if (bk(u.i) !== bk(i)) u.dir = bk(i) ? 1 : 4; } /* v702：表と裏を入れ替えたら、家の方を向く */ u.i = i; E.pillows(st); render(); preSend(); }
function turnUnit(k) { if (!G.pick) return flashMsg('先に駒を選んでください'); const u = G.st.units[G.sel]; if (!u || u.kago) return; u.dir = (u.dir + k + 6) % 6; render(); preSend(); }
const preSend = () => { if (G.coop && G.net && G.phase === 'setup' && typeof NET !== 'undefined') NET.preSend(); }; // v705（ダルマさん 2026-12-25 23:39）：協力では、置き直すたびに相方へ場所を送る
// v861：賭場改め。長州の側の、始める前の説明
const arCan = () => G.phase === 'setup' && G.st.kind === 'aratame' && G.me === 'tosa' && (!G.coop || !G.mine || mineU(G.st.units.find(u => u.spy))); // 協力では、1人目の間者を受け持つ人が組を選ぶ
function arPick(k, who) { if (!arCan() || !E.arTeam(G.st, k, who)) return; render(); preSend(); }
const arSetupHTML = () => { const S = G.st.units.filter(u => u.spy), b = S.find(u => u.big), t = G.st.ar.tm, T = E.AR_TEAM[t.k], dis = arCan() ? '' : 'disabled', B = (on, f, n) => `<button class="${on ? 'on' : ''}" style="font-size:15px;padding:10px 4px" ${dis} onclick="${f}">${n}</button>`;
  return `<div class="hint"><b>長州の組</b>を選びます。新選組には知られません。</div><div class="wntb">${Object.entries(E.AR_TEAM).map(([k, x]) => B(k === t.k, `arPick('${k}')`, x.nm)).join('')}</div>` + (T.who.length ? `<div class="wntb">${T.who.map(w => B(w === t.who, `arPick('${t.k}','${w}')`, E.ROSTER[w].name)).join('')}</div>` : '')
    + `<div class="hint"><b>間者は${S.map(u => arU(u).name).join('・')}</b>。顔を見られるまでは、ただの客に見えます。</div><div class="hint"><b>永倉と斎藤を2人とも倒せば勝ち</b>。間者がみな倒れれば負けです。1人を倒すと、2巡後に小鉄が裏から来ます。ただの客で囲んで気をそらし、「隠し刀」で不意を打ちます。</div><div class="hint"><b>席</b>：客を押してから、別の席の客を押すと、2人の席が入れ替わります。</div>`; };
// v870：からくり錠。始める前に、相手に見えないことを決める（右の欄・見本ア、ダルマさん 2026-12-30 11:39「実施」）
const kkMe = () => !!(G && G.st && G.st.kk), kkOwn = () => kkMe() && G.phase === 'setup' && (!G.coop || !G.mine || mineU(G.st.units[G.me === 'tosa' ? 0 : 4])); // 協力では、頭（戸面・黒岩）を受け持つ人が決める
const kkNow = () => (G.playFrame && G.playFrame.kk) || G.st.kk;
function kkPick(q, v) { if (!kkOwn()) return flashMsg(`${G.me === 'tosa' ? '戸面' : '黒岩'}を受け持つ相方が決めます`); const st = G.st, p = E.kkGet(st, G.me), S = Object.keys(E.KK_SHOP).filter(k => E.KK_SHOP[k] === G.me), other = w => [0, 1, 2, 3].find(k => k !== w);
  if (q === 'wt') { p.wt = v; delete p.am[v]; if (!p.fake) p.by = v; else if (p.by === v) p.by = other(v); } if (q === 'fake') { p.fake = v; p.by = v ? (G.kkBy != null && G.kkBy !== p.wt ? G.kkBy : other(p.wt)) : p.wt; }
  if (q === 'by') { if (!p.fake || v === p.wt) return; p.by = v; G.kkBy = v; } if (q === 'dbl') { p.dbl = v; if (v) delete p.am[7]; } if (q === 'hide') { if (!p.dbl) return; p.hide = v; }
  if (q === 'am') { const n = p.am[v] ? S.indexOf(p.am[v]) + 1 : 0; if (!p.am[v] && Object.keys(p.am).length >= E.KK_AM) return flashMsg(`伏兵は${E.KK_AM}人までです`); if (n >= S.length) delete p.am[v]; else p.am[v] = S[n]; }
  if (!E.kkSet(st, G.me, p)) return; G.start = st.units.map(u => ({ i: u.i, dir: u.dir })); render(); preSend(); }
function kkSetupHTML() { const st = G.st, U = st.units, p = E.kkGet(st, G.me), T = G.me === 'tosa', off = kkOwn() ? '' : ' off';
  const F = (u, on, sub, f, dis) => `<button class="zkf${on ? ' on' : ''}${dis ? ' off' : off}" onclick="${f}">${face(u)}${u.short}${sub ? `<small>${sub}</small>` : ''}</button>`, B = (t, sub, on, f, dis) => `<button class="zkf big${on ? ' on' : ''}${dis ? ' off' : off}" onclick="${f}">${t}<small>${sub}</small></button>`, Q = (n, t, b, k = '') => `<div class="zkq"><h6><i>${n}</i>${t}</h6>${b}${k ? `<div class="zkn">${k}</div>` : ''}</div>`, R = (b, two) => `<div class="zkr${two ? ' b2' : ''}">${b}</div>`;
  const four = U.slice(0, 4), am = (u, out) => out ? F(u, 0, out, `flashMsg('${u.short}は${out}なので、伏兵にはなれません')`, 1) : F(u, p.am[u.id], p.am[u.id] || '通り', `kkPick('am',${u.id})`);
  if (T) return Q('一', '渡し役', R(four.map(u => F(u, p.wt === u.id, '', `kkPick('wt',${u.id})`)).join(''))) + Q('二', '渡す鍵', R(B('本物の鍵', 'ばれる心配がない', !p.fake, `kkPick('fake',0)`) + B('にせの鍵', '本物は残る', p.fake, `kkPick('fake',1)`), 1))
    + Q('三', '本物の鍵を持つ人', R(four.map(u => F(u, p.by === u.id, u.id === p.wt ? '渡し役' : '', `kkPick('by',${u.id})`, p.fake ? u.id === p.wt : u.id !== p.wt)).join('')), p.fake ? '' : '渡し役が持ちます') + Q('四', '伏兵（2人まで）', R(four.map(u => am(u, u.id === p.wt ? '渡し役' : '')).join('')), '押すたびに店が変わります');
  const hori = { short: '堀', pic: 'rs68' }, yama = { short: '大和屋', pic: 'rs93' };
  return Q('一', '頭巾の男', R(F(yama, !p.dbl, '本物', `kkPick('dbl',0)`) + F(hori, p.dbl, '身代わり', `kkPick('dbl',1)`), 1)) + Q('二', '大和屋を隠す店', R(['仏具屋', '油屋'].map(n => B(n, n === '油屋' ? '東' : '西', p.dbl && p.hide === n, `kkPick('hide','${n}')`, !p.dbl)).join(''), 1), p.dbl ? '' : '身代わりのときだけ選びます')
    + Q('三', '伏兵（2人まで）', R(U.slice(4, 7).map(u => am(u)).join('') + (p.dbl ? `<button class="zkf off">${face(hori)}堀<small>頭巾</small></button>` : am(U[7]))), '押すたびに店が変わります'); }
// v906：豪商の道中（ダルマさん 2026-12-31 13:03〜13:14「実施」・見本ア）。替え玉と提灯を決める・夜の暗さと提灯の灯り
const dcMe = () => !!(G && G.st && G.st.dc), dcOwn = () => dcMe() && G.me === 'tosa' && G.phase === 'setup' && (!G.coop || !G.mine || mineU(G.st.units[1])); // 協力では、戸面を受け持つ人が決める
const dcNow = () => (G.playFrame && G.playFrame.dc) || G.st.dc;
function dcPick(q, v) { if (!dcOwn()) return flashMsg('戸面を受け持つ相方が決めます'); const p = E.dcGet(G.st); if (q === 'dec') { if (v != null && (p.by === p.dec || p.dec == null)) p.by = v; p.dec = v; } else p.by = v; E.dcSet(G.st, p); render(); preSend(); }
function dcSetupHTML() { const U = G.st.units, p = E.dcGet(G.st), off = dcOwn() ? '' : ' off', F = (u, on, sub, f) => `<button class="zkf${on ? ' on' : ''}${off}" onclick="${f}">${face(u)}${u.short}<small>${sub}</small></button>`, Q = (n, t, b, k) => `<div class="zkq"><h6><i>${n}</i>${t}</h6>${b}<div class="zkn">${k}</div></div>`;
  return Q('一', '豪商の替え玉', `<div class="zkr"><button class="zkf big${p.dec == null ? ' on' : ''}${off}" onclick="dcPick('dec',null)">なし<small>顔を出して行く</small></button>${[1, 2].map(k => F(U[k], p.dec === k, '頭巾をかぶる', `dcPick('dec',${k})`)).join('')}</div>`, p.dec == null ? '浪士には、だれが豪商かひと目で分かります' : `豪商と${U[p.dec].short}が、同じ羽織と頭巾で行きます。2マスまで近づかれるか、${U[p.dec].short}が見られている所で刀を使うと、ばれます`)
    + Q('二', '提灯を持つ人', `<div class="zkr">${[0, 1, 2].map(k => F(U[k], p.by === k, k === p.dec ? '替え玉' : k ? '用心棒' : '豪商', `dcPick('by',${k})`)).join('')}</div>`, '始めは灯っています。つけると6マス先まで見えますが、遠くの敵からも見えます。1手で消せます'); }
// 暗さと灯り：1マスずつの明るさを小さな絵にして、なめらかに広げる（盤の絵は変えない）
let DCPX = null, DCKEY = '', DCURL = '';
function dcImg(fl) { const st = G.st; if (!st || !st.dc || fl !== 7 || G.phase === 'setup' && G.me === 'mima' || st.over && !G.playFrame) return ''; const f = G.playFrame, V = u => f ? f.units[u.id] : u, D = dcNow(), b = st.units[D.by], vis = f ? f.vis : E.visibleTo(st, G.me), lan = D.on && !V(b).out && (G.me === 'tosa' || vis.has(b.id)), own = st.units.filter(u => u.side === G.me && !V(u).out).map(u => V(u).i), key = [G.me, lan ? V(b).i : '-', own.join(), ((f && f.open) || st.open || []).join()].join('|'); if (key === DCKEY) return DCURL;
  const Z = 6, W = Math.ceil(BW(7) / Z), H = Math.ceil(BH(7) / Z); if (!DCPX) { DCPX = new Int16Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let q = -1, m = 1e9; const r0 = Math.round((y * Z + 3 - E.cy(0)) / 31.1769), c0 = Math.round((x * Z + 3 - E.cx(0)) / 36); for (let r = r0 - 1; r <= r0 + 1; r++) for (let c = c0 - 1; c <= c0 + 1; c++) { const i = r * E.COLS + c; if (r < 0 || c < 0 || c >= E.COLS || !E.inFl(7, i)) continue; const e = (E.cx(i) - x * Z - 3) ** 2 + (E.cy(i) - y * Z - 3) ** 2; if (e < m) { m = e; q = i; } } DCPX[y * W + x] = q; } }
  const lit = new Set(E.dcFixed()), glow = new Set(lan ? E.dcSpot(V(b).i, E.DC_R) : []); own.forEach(i => E.dcSpot(i, 2).forEach(j => lit.add(j))); const seen = new Set([...lit, ...glow]), wk = i => E.HXI[7][i] && E.HXI[7][i].walk, L0 = new Set(seen); for (let i = 0; i < E.N; i++) if (E.inFl(7, i) && !wk(i)) for (let d = 0; d < 6; d++) { const j = E.NB[i * 6 + d]; if (j >= 0 && L0.has(j) && !/瓦|屋根/.test((E.HXI[7][i] || {}).name || '')) { seen.add(i); if (glow.has(j) && lan && E.dist(i, V(b).i) <= E.DC_R) glow.add(i); break; } }
  let A = new Float32Array(W * H), B = new Float32Array(W * H); for (let k = 0; k < W * H; k++) { const i = DCPX[k]; A[k] = i < 0 || seen.has(i) ? 0 : 1; B[k] = i >= 0 && glow.has(i) ? 1 : 0; }
  const blur = (S, n) => { for (let q = 0; q < n; q++) for (const [dx, dy] of [[1, 0], [0, 1]]) { const o = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let t = 0; for (let e = -1; e <= 1; e++) t += S[Math.min(H - 1, Math.max(0, y + e * dy)) * W + Math.min(W - 1, Math.max(0, x + e * dx))]; o[y * W + x] = t / 3; } S = o; } return S; }; A = blur(A, 8); B = blur(B, 8); // v910（ダルマさん 2026-12-31 17:00「イ」）：明暗をやわらげた。暗さ .26（前 .6）・ぼかし8（前2）・提灯の強さ .62
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), I = g.createImageData(W, H), X = lan ? E.cx(V(b).i) : 0, Y = lan ? E.cy(V(b).i) : 0, RR = 36 * (E.DC_R + .5); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const k = y * W + x, da = .26 * A[k], t = lan ? Math.min(1, Math.hypot(x * Z + 3 - X, y * Z + 3 - Y) / RR) : 1, ga = .62 * B[k] * (t < .45 ? .6 - .75 * t : .2625 * (1 - (t - .45) / .55) + .03 * (1 - t)), a = da + ga * (1 - da), w = a ? ga * (1 - da) / a : 0; I.data[k * 4] = 4 + 246 * w; I.data[k * 4 + 1] = 6 + 184 * w; I.data[k * 4 + 2] = 12 + 88 * w; I.data[k * 4 + 3] = 255 * a; } g.putImageData(I, 0, 0); DCKEY = key; return DCURL = c.toDataURL(); }
const dcLamp = () => { const D = dcNow(), b = G.st.units[D.by], v = G.playFrame ? G.playFrame.units[b.id] : b, my = G.me === 'tosa'; if (v.out || G.phase === 'setup' || !my && !(D.on && (G.playFrame ? G.playFrame.vis : E.visibleTo(G.st, G.me)).has(b.id))) return ''; return `<image href="parts/chochin_${D.on ? 'on' : 'off'}.png" x="${E.cx(v.i) + 12}" y="${E.cy(v.i) - 33}" width="21" height="29" pointer-events="none"/>`; };
// 頭巾の男：どちらの側にも同じ、灰色の駒。自分の側には「替」「本」を付ける
function hoodSVG(u, view, opts) { const mine = u.side === G.me || G.me === 'mima', sc = CS.toFixed(3); return `<g transform="translate(${E.cx(view.i)} ${E.cy(view.i)})" class="unit" data-id="${u.id}"><g transform="scale(${sc})"><circle r="15" fill="#000" opacity=".35" transform="translate(1.5 1.5)"/><circle r="15" fill="#5b5346" stroke="#14100b" stroke-width="1.2"/><circle r="13.4" fill="none" stroke="#efe2c2" stroke-width=".5"/>${faceArc(E.FA(view.dir), u.side === G.me ? '#f0c75e' : '#efe2c2')}${opts.sel ? `<circle r="${(17 * PS / CS).toFixed(2)}" fill="none" stroke="#e3b341" stroke-width="${(2.2 / CS).toFixed(2)}"/>` : ''}<path d="M-8.6 7.5 Q-9.6 -10.6 0 -11.4 Q9.6 -10.6 8.6 7.5 Q0 11.4 -8.6 7.5Z" fill="#17130f" stroke="#8d8168" stroke-width=".7"/><path d="M-5.4 -4.6 Q0 -6.6 5.4 -4.6 L5.2 -.8 Q0 .8 -5.2 -.8Z" fill="#c9a27a"/><circle cx="-2.3" cy="-2.6" r=".8" fill="#17130f"/><circle cx="2.3" cy="-2.6" r=".8" fill="#17130f"/><text y="7.8" text-anchor="middle" font-size="6.6" font-weight="900" fill="#efe2c2">頭巾</text>${G.st.dc ? kkBd(12.2, 10.2, G.st.dc.nm[u.id].slice(-1), '#7a6a4e') : mine && G.me === 'mima' ? kkBd(-12.2, 10.2, G.st.kk.dbl ? '替' : '本', G.st.kk.dbl ? '#a3201a' : '#6b4a86') : ''}</g></g>`; }
const kkBd = (x, y, t, c) => `<g transform="translate(${x} ${y})"><circle r="6.2" fill="${c}" stroke="#f0e6cc" stroke-width=".9"/><text y="2.8" text-anchor="middle" font-size="8" font-weight="900" fill="#fff">${t}</text></g>`;
// 自分の側だけに見せる印：渡＝渡し役、鍵＝本物の鍵、偽＝にせの鍵、伏＝伏兵。連＝大和屋を連れている（どちらにも見える）
function kkMarks(u) { const K = kkNow(), S = G.st.kk, my = u.side === G.me, L = []; if (K.al && K.fol === u.id) L.push(['連', '#6b4a86']); if (!my) return L.map(([t, c], k) => kkBd(12.2 - 24.4 * k, 10.2, t, c)).join('');
  if (G.me === 'tosa' && !K.xch && !K.al && S.wt === u.id) L.push(['渡', '#7a6a4e']); if (G.me === 'tosa') { if (K.key.by === u.id) L.push(['鍵', '#b8860b']); else if (K.fk && K.fk.by === u.id && (K.xch || K.al)) L.push(['偽', '#5b5346']); } else for (const k of [K.key, K.fk]) if (k && k.by === u.id) L.push(k === K.fk && k.chk ? ['偽', '#5b5346'] : ['鍵', '#b8860b']);
  if (!K.al && S.am[u.id]) L.push(['伏', '#3d4a5c']); return L.slice(0, 3).map(([t, c], k) => kkBd([-12.2, 12.2, 12.2][k], [10.2, 10.2, -10.2][k], t, c)).join(''); }
// 盤：店の名・始める前の枠・運ぶ先・落ちた鍵
function kkSVG(fl) { const st = G.st; if (fl !== 11) return ''; const K = kkNow(), set = G.phase === 'setup'; let s = '<g pointer-events="none">';
  for (const [n, sd] of Object.entries(E.KK_SHOP)) { const L = E.kkShop(n), my = sd === G.me, xs = L.map(E.cx), ys = L.map(E.cy), x = (Math.min(...xs) + Math.max(...xs)) / 2, y = Math.min(...ys) - 25; if (set && my) s += `<path d="${outline(L)}" fill="none" stroke="#d9c9a3" stroke-width="2.6" stroke-linecap="round" opacity=".9"/>`;
    s += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" opacity="${set && !my ? .6 : .92}"><rect x="-36" y="-11" width="72" height="20" rx="10" fill="#15100c" stroke="#d9c9a3" stroke-width="1.2"/><text y="4" text-anchor="middle" font-size="12.5" font-weight="800" fill="#f2e8d2">${n}</text></g>`; }
  for (const sd of ['tosa', 'mima']) { const L = st.exitC.filter(i => E.kkExit(sd, i)), my = sd === G.me, ys = L.map(E.cy), y = sd === 'tosa' ? Math.max(...ys) + 34 : Math.min(...ys) - 28, x = E.cx(15); s += `<path d="${outline(L)}" fill="none" stroke="${my ? '#d9c9a3' : '#8d8168'}" stroke-width="${my ? 3 : 1.8}" stroke-dasharray="7 5"/><g transform="translate(${x} ${y})"><rect x="-74" y="-12" width="148" height="21" rx="10" fill="#15100c" stroke="${my ? '#d9c9a3' : '#8d8168'}" stroke-width="1.2"/><text y="3.4" text-anchor="middle" font-size="12" font-weight="800" fill="${my ? '#f2e8d2' : '#b5a98d'}">${my ? '大和屋と鍵をこの先へ' : `${sd === 'tosa' ? '用心棒' : '浪士'}の側の端`}</text></g>`; }
  for (const k of [K.key, K.fk]) if (k && k.at != null) s += `<g transform="translate(${E.cx(k.at)} ${E.cy(k.at)}) scale(.7)"><rect x="-14" y="-12" width="28" height="24" rx="3" fill="#2a1c10" stroke="#d4a537" stroke-width="2.4"/><text y="6" text-anchor="middle" font-size="16" font-weight="900" fill="#f0c75e">鍵</text></g>`;
  return s + '</g>'; }
function resetSetup() { const st = G.st, KK = st.kk && kkOwn() && G.kk0 && E.kkSet(st, G.me, G.kk0); if (KK) G.start = st.units.map(u => ({ i: u.i, dir: u.dir })); const L = st.units.filter(u => (G.coop ? myU(u) : u.side === G.me)), occ = new Set(st.units.filter(u => u.side === G.me && !L.includes(u)).map(u => u.fl * E.N + u.i));
  if (L.some(u => occ.has(G.start[u.id].fl * E.N + G.start[u.id].i))) { flashMsg('もとの場所に相方の駒がいるので、戻せません'); return; }
  L.forEach(u => Object.assign(u, G.start[u.id])); E.pillows(st); render(); preSend(); }
function deployDone(synced) { if (G) G.wnTip = null; /* v840：罠の解説は、始めたら閉じる */ if (G.net && !synced && typeof NET !== 'undefined' && NET.room) { NET.setupSend(); return; } /* v567：2台では、配置を部屋に置いて相手を待つ */ const st = G.st; st.deployed = true; if (st.dc) E.dcStart(st); if (st.kg) E.kgStart(st); E.pillows(st); E.command(st); noteSeen(st); G.phase = 'plan'; G.pick = false; G.terrOn = false; G.msg = null; if (st.kind === 'aratame') G.arView = true; if (st.kind === 'serizawa' && G.me === 'tosa') setTimeout(bantoFx, 60); if (st.kind === 'teradaya' && G.me === 'tosa' && !st.awake && myU(st.units[2])) { G.sel = 2; G.floor = st.units[2].fl; } /* v674：はじめに動けるのは、お龍だけ */ G.scrollTo = true; render(); }
const outOfCommand = st => E.command(JSON.parse(JSON.stringify(st))).map(u => u.id);

// ---------- 地形 ----------
const TERR = { moat: ['落', '#9c1c12', '#e8695a', '濠ぎわ：傷を受けると濠に落ちる'], deep: ['遅', '#9c1c12', '#e8695a', '深い雪：走れない。入ると1手よけいにかかる'], ice: ['滑', '#9c1c12', '#e8695a', '凍った地面：足場が悪く、攻め・守り−2'], mud: ['守−2', '#9c1c12', '#e8695a', 'ぬかるみ：走れず、入ると遅れる。守り−2'],
  back: ['背', '#14663a', '#3fae6a', '壁ぎわ：背後を取られない'], high: ['高', '#14663a', '#3fae6a', '雪の山：攻め・守り＋2'] };
// 地形はふだん地図の絵（b3.jpg）で見せる。「地形」を押したとき（labels）だけ字と色で効果を出す
// 雪の地図（b3.jpg）は雪と建物だけ。地形と置き物は、マスごとの部品（parts/）を重ねる。[幅, 高さ] は画像の画素
const PARTS = { deep: [240, 237], ice: [240, 239], mud: [240, 230], high: [240, 218], barrel: [240, 166], willow: [231, 240], soba: [352, 169], tempura: [344, 277], chaya: [508, 427], matsu: [360, 350], take: [360, 309], ume: [360, 325], oomatsu: [360, 336], keyaki: [360, 345] };
const OBJ = { 天水桶: ['barrel', 1.8], 柳: ['willow', 3.0], 屋台: ['soba', 2.4] }; // 屋台は、前の版の続き（stalls がない）だけここで描く
const STALLW = { soba: 74, tempura: 72, chaya: 113, keyaki: 114, ume: 76, matsu: 44, take: 50, oomatsu: 114 }; // 屋台と木の盤の上の幅 // 置き物の種類 → 部品と大きさ（E.S の何倍か）
function partSVG(n, i, size, flip) { const [pw, ph] = PARTS[n], k = size * E.S / Math.max(pw, ph), w = pw * k, h = ph * k, x = E.cx(i), y = E.cy(i);
  return `<image href="parts/${n}.png?v=89" x="${(x - w / 2).toFixed(1)}" y="${(y - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"${flip ? ` transform="translate(${2 * x} 0) scale(-1 1)"` : ''}/>`; }
// v749：油小路事件の、辻に置かれた駕籠と、筵（むしろ）をかけた伊東の亡骸（マスには入れない）
function kagoSVG(st) { const im = (k, n, r) => { const o = (st.obs || []).find(o => o.k === k); if (!o) return ''; const x = E.cx(o.i), y = E.cy(o.i); return `<image href="parts/${n}.png?v=847" x="${x - 35}" y="${y - 40}" width="70" height="80" transform="rotate(${r} ${x} ${y})"/>`; }; return '<g pointer-events="none">' + im('駕籠', 'ab_kago', -7) + im('伊東の亡骸', 'ab_mushiro', 5) + '</g>'; }
function partsSVG(st, fl) {
  if (st.kind === 'omiya' && fl === 1) return '<g pointer-events="none" style="filter:brightness(.72) saturate(.95) sepia(.12)">' + E.PROPS.filter(o => !o.art && (!o.sword || st.items.some(t => t.fl === 1 && t.i === o.i))).map(o => { const w = o.cm / (E.F[1].hex.scale_cm || 80) * 36 /* 1マスの長さは盤のデータから */, x = E.cx(o.i), y = E.cy(o.i);
    return `<image href="parts/${o.n}.png?v=89" x="${(x - w / 2).toFixed(1)}" y="${(y - w / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${w.toFixed(1)}"${o.rot ? ` transform="rotate(${o.rot} ${x} ${y})"` : ''}/>`; }).join('') + '</g>';
  if (st.kind === 'abura' && fl === 11) return kagoSVG(st);
  if (!st.terr || fl !== 2) return '';
  if (st.kind === 'sakurada') { // v188：屋台・木・天水桶は盤の絵（b3）に描きこみ済み。地形の印（雪の山・深い雪・ぬかるみ・凍った地面）だけ、色を抜かずに重ねる
    let t = '<g pointer-events="none">'; for (const k in st.terr) if (PARTS[st.terr[k]]) t += partSVG(st.terr[k], +k, 1.82, (st.terr[k] === 'ice' || st.terr[k] === 'mud') && +k % 2); return t + '</g>'; }
  let s = '<g pointer-events="none" style="filter:grayscale(.85)">';
  for (const k in st.terr) if (PARTS[st.terr[k]]) s += partSVG(st.terr[k], +k, 1.82, (st.terr[k] === 'ice' || st.terr[k] === 'mud') && +k % 2);
  for (const o of [...st.obs].sort((a, b) => a.i - b.i)) if (OBJ[o.k] && !(o.k === '屋台' && st.stalls)) s += partSVG(OBJ[o.k][0], o.i, OBJ[o.k][1] * E.KF(fl)); // v430：盤が k 倍
  for (const t of st.stalls || []) { const [pw, ph] = PARTS[t.n], w = STALLW[t.n] * (t.tree ? 1 : 1 + 56 / (pw - 56)), h = ph * w / pw, n = t.cells.length;
    const x = t.cells.reduce((v, i) => v + E.cx(i), 0) / n, y = t.cells.reduce((v, i) => v + E.cy(i), 0) / n;
    s += `<image href="parts/${t.n}.png?v=89" x="${(x - w / 2).toFixed(1)}" y="${(y - h / 2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}"/>`; }
  return s + '</g>';
}
// 通れない辺（案B）：「地形」を押したときだけ、壁＝赤・襖や障子＝青・外への戸＝橙の線を、マスの辺の上に出す
const EDGE_C = {}, EPRI = { wall: 4, window: 3, shoji: 2, door: 1 };
function edgeList(fl) { if (EDGE_C[fl]) return EDGE_C[fl]; const md = MAPDATA['f' + (fl + 1)], out = []; if (!md || !md.G || !md.G.length) return EDGE_C[fl] = out;
  const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const hit = (p1, p2, p3, p4) => cr(p1, p2, p3) * cr(p1, p2, p4) < 0 && cr(p3, p4, p1) * cr(p3, p4, p2) < 0;
  for (let i = 0; i < E.N; i++) for (let d = 0; d < 3; d++) { const j = E.NB[i * 6 + d]; if (j < 0) continue; const a = [E.cx(i), E.cy(i)], b = [E.cx(j), E.cy(j)];
    let t = null; for (const g of md.G) if (hit(a, b, [g[1], g[2]], [g[3], g[4]]) && (!t || EPRI[g[0]] > EPRI[t])) t = g[0]; if (t) out.push({ i, j, d, t }); } // v413：重なったら 壁＞窓＞襖＞戸
  return EDGE_C[fl] = out; }
// v422：地形の表示は「影と光」（見本3）。壁・襖のきわに黒い影、その上に細い光の線（壁＝クリーム、襖・障子＝薄い青、戸＝だいだい、窓＝灰）
const dkey = (fl, a, b) => fl + ':' + Math.min(a, b) + ':' + Math.max(a, b);
function edgeSVG(st, fl) { const L = edgeList(fl), KD = knownDoors(); if (!L.length) return '';
  const S = E.S || 20.78, PL = EDGE_PAL;
  let sh = '', s = '';
  for (const e of L) { const x = E.cx(e.i), y = E.cy(e.i), p = [-30, 30].map(t => { const r = (e.d * 60 + t) * Math.PI / 180; return [x + S * Math.cos(r), y + S * Math.sin(r)]; });
    const open = e.t !== 'wall' && !!KD[dkey(fl, e.i, e.j)], xy = `x1="${p[0][0].toFixed(1)}" y1="${p[0][1].toFixed(1)}" x2="${p[1][0].toFixed(1)}" y2="${p[1][1].toFixed(1)}"`;
    if (!open) sh += `<line ${xy}/>`;
    s += open ? `<line ${xy} stroke="#f0c75e" stroke-width="1.2" stroke-dasharray="2 3" opacity=".5"/>` /* v444：開いた所は金の細い点線（C） */ : `<line ${xy} stroke="${PL[e.t][0]}" stroke-width="${PL[e.t][1]}" opacity="${PL[e.t][2]}"/>`; }
  return `<g pointer-events="none" stroke-linecap="round"><g stroke="#000" stroke-opacity="${.22 * PL.sh}" stroke-width="12">${sh}</g><g stroke="#000" stroke-opacity="${.35 * PL.sh}" stroke-width="7">${sh}</g>${s}</g>`; }
// v681（ダルマさん 2026-12-25：ウ）：襖・障子（青）と戸（だいだい）だけを、絵の戸の位置にまっすぐな線と「襖」「戸」の札で出す。開いた所は点線
const DOOR_C = {}, DOOR_COL = { shoji: '#7fc4ff', door: '#ff9a3c' };
function doorList(fl) { if (DOOR_C[fl]) return DOOR_C[fl]; const md = MAPDATA['f' + (fl + 1)], S = E.S || 20.78; if (!md || !md.G || !md.G.length) return DOOR_C[fl] = [];
  const G2 = md.G.filter(q => DOOR_COL[q[0]]).map(q => { const h = Math.abs(q[2] - q[4]) < Math.abs(q[1] - q[3]), k = h ? 2 : 1, m = 3 - k; return { t: q[0], h, at: (q[k] + q[k + 2]) / 2, a: Math.min(q[m], q[m + 2]), b: Math.max(q[m], q[m + 2]) }; });
  for (let go = true; go;) { go = false; for (let i = 0; i < G2.length && !go; i++) for (let j = i + 1; j < G2.length && !go; j++) { const p = G2[i], q = G2[j]; if (p.t !== q.t || p.h !== q.h || Math.abs(p.at - q.at) > 4 || q.a > p.b + 3 || p.a > q.b + 3) continue; p.a = Math.min(p.a, q.a); p.b = Math.max(p.b, q.b); G2.splice(j, 1); go = true; } } // 続いている線は1本に
  const L = edgeList(fl).filter(e => DOOR_COL[e.t]); // どのマスの境が、どの戸の線にのっているか（開いた所を点線にするため）
  for (const g of G2) { g.es = []; for (const e of L) { if (e.t !== g.t) continue; const x = (E.cx(e.i) + E.cx(e.j)) / 2, y = (E.cy(e.i) + E.cy(e.j)) / 2, off = Math.abs((g.h ? y : x) - g.at), c = g.h ? x : y; if (off > S * .8 || c < g.a - S * .5 || c > g.b + S * .5) continue; const w = g.h ? [.45, .25][+(e.d % 3 === 0)] : .75; g.es.push({ i: e.i, j: e.j, c, w: S * w }); } }
  return DOOR_C[fl] = G2.filter(g => g.es.length && g.b - g.a > 4); }
// v941（ダルマさん 2027-01-01 17:54「予定の開けるがどこを開ける予定かを表示」→ 18:45「あ」・見本ア）：計画で開ける・閉じる戸の所に、線と「開」「閉」の四角。「前へ」などで通って開く戸も。選んでいる人＝金、ほかの味方＝生成りの薄い印。
// planDoorMap：辺の名 → { v:'開'か'閉'（最後にする方）, sel }
function planDoorMap(fl) { const st = G && G.st, R = {}; if (!st || st.over || (G.phase !== 'plan' && G.phase !== 'wait')) return R; const KD = knownDoors();
  for (const u of [...st.units].sort((a, b) => (a.id === G.sel) - (b.id === G.sel))) { const P = G.plans[u.id]; if (u.side !== G.me || u.out || !P || !P.length) continue; const sel = G.phase === 'plan' && !!G.pick && u.id === G.sel; let op = [], cl = [];
    for (let k = 1; k <= P.length; k++) { const e = E.applyPlan(st, u, P.slice(0, k)); if (!e || e.ok === false) break; const o = e.op || [], c = e.cl || [];
      for (const x of o) if (!op.includes(x) && (KD[x] !== 1 || cl.includes(x))) R[x] = { v: '開', sel }; for (const x of c) if (!cl.includes(x)) R[x] = { v: '閉', sel }; op = o; cl = c; } }
  for (const k of Object.keys(R)) if (+k.split(':')[0] !== fl) delete R[k]; return R; }
function planDoorSVG(fl) { const M = planDoorMap(fl), TU = new Set(toUnits(fl).map(u => u.i)); for (const k of Object.keys(M)) if (k.split(':').slice(1).some(i => TU.has(+i))) delete M[k]; /* 駒が戸口に立つ所は、駒の横の印（toMarks）の色を変える */ const left = new Set(Object.keys(M)); if (!left.size) return ''; let h = ''; const S0 = 'stroke="#15100c"', tag = (x, y, v, c) => `<g class="pdtag" transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><rect x="-6.2" y="-6.2" width="12.4" height="12.4" rx="1.6" fill="${c}" ${S0} stroke-width="1.4"/><text y="3" text-anchor="middle" font-size="8.6" font-family="'Reggae One',serif" fill="#15100c">${v}</text></g>`;
  for (const sel of [false, true]) for (const v of ['開', '閉']) { const KD = Object.fromEntries(Object.keys(M).filter(k => M[k].sel === sel && M[k].v === v).map(k => [k, 1])); if (!Object.keys(KD).length) continue; const c = sel ? '#ffd257' : '#efe2c2'; let s = '', t = '';
    for (const g of doorList(fl)) for (const o of openRuns(g, fl, KD)) { const m = (o[0] + o[1]) / 2, a = o[0].toFixed(1), b = o[1].toFixed(1), xy = g.h ? `x1="${a}" y1="${g.at}" x2="${b}" y2="${g.at}"` : `x1="${g.at}" y1="${a}" x2="${g.at}" y2="${b}"`; s += `<line ${xy} ${S0} stroke-width="6.4"/><line ${xy} stroke="${c}" stroke-width="3.4"/>`; t += tag(g.h ? m : g.at, g.h ? g.at : m, v, c); o.ks.forEach(k => left.delete(k)); }
    for (const k of Object.keys(KD)) if (left.has(k)) { const [, p, q] = k.split(':').map(Number); t += tag((E.cx(p) + E.cx(q)) / 2, (E.cy(p) + E.cy(q)) / 2, v, c); }
    h += `<g${sel ? '' : ' opacity=".6"'}>${s}${t}</g>`; }
  return `<g class="plandoor" pointer-events="none" stroke-linecap="round">${h}</g>`; }
// ひとつの戸の、知っている「開いた所」を続きごとにまとめる。[始まり, 終わり]＋ks（辺の名）
function openRuns(g, fl, KD) { const cut = []; for (const o of g.es.filter(e => KD[dkey(fl, e.i, e.j)]).map(e => Object.assign([Math.max(g.a, e.c - e.w), Math.min(g.b, e.c + e.w)], { ks: [dkey(fl, e.i, e.j)] })).sort((x, y) => x[0] - y[0])) { const l = cut[cut.length - 1]; if (l && o[0] <= l[1] + 4) { l[1] = Math.max(l[1], o[1]); l.ks.push(...o.ks); } else cut.push(o); } return cut; }
// v943（ダルマさん 2027-01-01 19:33〜19:34「実施」・見本ア）：「襖・戸」の字の四角と線を約7割に（四角19→13.7、線4.6→3.2）
function doorSVG(fl) { const KD = knownDoors(); let sh = '', s = '', tg = ''; const ln = (g, a, b) => g.h ? `x1="${a.toFixed(1)}" y1="${g.at}" x2="${b.toFixed(1)}" y2="${g.at}"` : `x1="${g.at}" y1="${a.toFixed(1)}" x2="${g.at}" y2="${b.toFixed(1)}"`;
  for (const g of doorList(fl)) { const c = DOOR_COL[g.t], cut = openRuns(g, fl, KD);
    let a = g.a + 2, all = true; for (const o of cut.concat([[g.b - 2, g.b - 2]])) { if (o[0] - a > 5) { all = false; const xy = ln(g, a, o[0]); sh += `<line ${xy}/>`; s += `<line ${xy} stroke="${c}" stroke-width="3.2"/>`; } a = Math.max(a, o[1]); }
    for (const o of cut) s += `<line ${ln(g, o[0], o[1])} stroke="#f0c75e" stroke-width="2" stroke-dasharray="2 5" opacity=".9"/>`;
    const m = (g.a + g.b) / 2, x = g.h ? m : g.at, y = g.h ? g.at : m; if (!all) tg += `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(.72)"><rect x="-9.5" y="-9.5" width="19" height="19" rx="4" fill="#14110d" stroke="${c}" stroke-width="1.8"/><text y="4.6" text-anchor="middle" font-size="12.5" font-weight="700" fill="${c}">${g.t === 'shoji' ? '襖' : '戸'}</text></g>`; }
  return `<g pointer-events="none" stroke-linecap="round"><g stroke="#000" stroke-opacity=".55" stroke-width="6">${sh}</g>${s}${tg}</g>`; }
// v611：入れないマス（屋根・塀の中・川など）。境目に線を引き、中に斜線。向こうが見えない物（屋根など）は壁と同じ線、見える物（川・井戸など）は灰色の点線
const blockAt = (fl, i) => { const h = i >= 0 && E.inFl(fl, i) ? E.HXI[fl][i] : null; return h && !h.walk && h.area !== 'void' ? h : null; };
const BLOCK_C = {};
const EDGE_PAL = { wall: ['#cdbf9c', 2, .85], shoji: ['#86a9c4', 3, .9], door: ['#d98b4a', 3.8, .95], window: ['#a5a8ad', 1.8, .8], low: ['#8d949e', 1.7, .75], sh: .7, hatch: ['#cdbf9c', .26] }; // 見本のア「くすんだ砂色」（ダルマさん 2026-12-22）。[色, 太さ, 濃さ]。sh＝まわりの影の濃さ
function hasBlock(fl) { if (BLOCK_C[fl] == null) { let y = false; for (let i = 0; i < E.N && !y; i++) y = !!blockAt(fl, i); BLOCK_C[fl] = y; } return BLOCK_C[fl]; }
function blockSVG(fl) { if (!hasBlock(fl)) return ''; const S = E.S, PL = EDGE_PAL, done = new Set(edgeList(fl).map(e => e.i + ',' + e.j)); let sh = '', w = '', o = '', f = '';
  for (let i = 0; i < E.N; i++) { const h = blockAt(fl, i); if (!h) continue; f += hexPath(i);
    for (let d = 0; d < 6; d++) { const j = E.NB[i * 6 + d]; if (j < 0 || !E.inFl(fl, j) || !E.HXI[fl][j].walk || done.has(i + ',' + j) || done.has(j + ',' + i)) continue;
      const x = E.cx(i), y = E.cy(i), p = [-30, 30].map(t => { const r = (d * 60 + t) * Math.PI / 180; return (x + S * Math.cos(r)).toFixed(1) + ' ' + (y + S * Math.sin(r)).toFixed(1); }), l = `M${p[0]}L${p[1]}`;
      if (h.tall) { w += l; sh += l; } else o += l; } }
  const hatch = `<defs><pattern id="nogo" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="9" stroke="${PL.hatch[0]}" stroke-width="1.6" opacity="${PL.hatch[1]}"/></pattern></defs><path d="${f}" fill="url(#nogo)"/>`;
  return `<g pointer-events="none" fill="none" stroke-linecap="round">${hatch}<path d="${sh}" stroke="#000" stroke-opacity="${.22 * PL.sh}" stroke-width="12"/><path d="${sh}" stroke="#000" stroke-opacity="${.35 * PL.sh}" stroke-width="7"/><path d="${w}" stroke="${PL.wall[0]}" stroke-width="${PL.wall[1]}" opacity="${PL.wall[2]}"/><path d="${o}" stroke="#000" stroke-opacity="${.4 * PL.sh}" stroke-width="5"/><path d="${o}" stroke="${PL.low[0]}" stroke-width="${PL.low[1]}" opacity="${PL.low[2]}" stroke-dasharray="6 5"/></g>`; }
function terrainSVG(st, fl, labels) { // v488：同じ地形のまとまりは、斜線＋点線の囲み＋札（見本B）。マスごとの字はやめた
  if (!st || !st.terr || fl !== (st.tfl ?? 2) || !labels) return '';
  const T = st.terr, keys = Object.keys(T).map(Number); let s = '<defs>', g = '', b = '';
  for (const t of new Set(Object.values(T))) s += `<pattern id="th_${t}" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line x1="0" y1="0" x2="0" y2="8" stroke="${TERR[t][2]}" stroke-width="2" opacity=".55"/></pattern>`;
  for (const i of keys) { const t = T[i], edge = TERR[t][1]; g += `<path d="${hexPath(i, 1)}" fill="url(#th_${t})"/>`;
    for (let d = 0; d < 6; d++) { const j = E.NB[i * 6 + d]; if (j < 0 || T[j] === t) continue;
      const x1 = E.cx(i), y1 = E.cy(i), x2 = E.cx(j), y2 = E.cy(j), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, L = Math.hypot(x2 - x1, y2 - y1), R = L / Math.sqrt(3), px = -(y2 - y1) / L * R / 2, py = (x2 - x1) / L * R / 2;
      g += `<line x1="${(mx + px).toFixed(1)}" y1="${(my + py).toFixed(1)}" x2="${(mx - px).toFixed(1)}" y2="${(my - py).toFixed(1)}" stroke="${edge}" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="5 3"/>`; } }
  const seen = new Set(); for (const i0 of keys) { if (seen.has(i0)) continue; const t = T[i0], comp = [], q = [i0]; seen.add(i0);
    while (q.length) { const i = q.pop(); comp.push(i); for (let d = 0; d < 6; d++) { const j = E.NB[i * 6 + d]; if (j >= 0 && T[j] === t && !seen.has(j)) { seen.add(j); q.push(j); } } }
    const inner = comp.filter(i => [0, 1, 2, 3, 4, 5].every(d => { const j = E.NB[i * 6 + d]; return j < 0 || T[j] === t; })), pool = inner.length ? inner : comp; // 札は囲みのきわを避ける
    const mx = comp.reduce((a, i) => a + E.cx(i), 0) / comp.length, my = comp.reduce((a, i) => a + E.cy(i), 0) / comp.length;
    let best = pool[0], bd = 1e9; for (const i of pool) { const dd = Math.hypot(E.cx(i) - mx, E.cy(i) - my); if (dd < bd) { bd = dd; best = i; } }
    const picks = [best], n = Math.max(1, Math.round(comp.length / 70));
    while (picks.length < n) { let b2 = -1, bd2 = -1; for (const i of pool) { const m = Math.min(...picks.map(p => E.dist(p, i))); if (m > bd2) { bd2 = m; b2 = i; } } if (bd2 < 6) break; picks.push(b2); }
    const [ch, edge] = TERR[t], lab = TERR[t][3].split('：')[0] + ' ' + ch, w = lab.length * 9 + 14;
    for (const p of picks) { const x = E.cx(p), y = E.cy(p); b += `<rect x="${(x - w / 2).toFixed(1)}" y="${y - 10}" width="${w}" height="20" rx="10" fill="#fff8ec" stroke="${edge}" stroke-width="1.6" opacity=".95"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="12" font-weight="900" fill="${edge}">${lab}</text>`; } }
  return s + '</defs><g pointer-events="none">' + g + b + '</g>';
}

// ---------- 盤 ----------
const BW = fl => E.F[fl || 0].hex.W, BH = fl => E.F[fl || 0].hex.H; // v412：盤の広さは階ごと（木屋町は 1.5 倍）
// 階段のマス（二階の盤にある）は、一階の盤にも出す
const onFl = (f, i, fl) => f === fl || (E.upOf(fl) === f && E.isStairs(f, i)); // v477：寺田屋の階段も
function hexPath(i, k1 = 1) { let d = '', r = E.S * k1; for (let k = 0; k < 6; k++) { const a = (30 + 60 * k) * Math.PI / 180; d += (k ? 'L' : 'M') + (E.cx(i) + r * Math.cos(a)).toFixed(1) + ' ' + (E.cy(i) + r * Math.sin(a)).toFixed(1); } return d + 'Z'; }
// マスの集まりの外周だけ（となりと共有する辺は消す）
function outline(list) { const seen = {};
  for (const i of list) { const q = hexPath(i).slice(1, -1).split('L').map(c => c.trim().split(' ').map(Number));
    q.forEach((a, k) => { const b = q[(k + 1) % 6], key = [a, b].map(v => Math.round(v[0] / 2) + ',' + Math.round(v[1] / 2)).sort().join('|'); seen[key] = seen[key] ? 0 : `M${a.join(' ')}L${b.join(' ')}`; }); }
  return Object.values(seen).filter(x => x).join('');
}
// v975（ダルマさん 2027-01-02 21:12〜21:19「い」「ok」・見本イ）：配置の間、駒を置ける建物の中のマスを細い点線で見せる。外のマス・置けない家具・番号は出さない。灯りの当たった明るい畳でも読めるように、点の下に一回り大きい墨の点を敷く
function masuSVG(fl, dz) { const n = {}; for (const i of new Set(dz)) { const h = E.HXI[fl][i]; if (!h || !/^(tatami|doma|wood|engawa|toko|stairs)$/.test(h.area)) continue; const q = hexPath(i).slice(1, -1).split('L').map(c => c.trim().split(' ').map(Number)); q.forEach((a, k) => { const b = q[(k + 1) % 6], key = [a, b].map(v => Math.round(v[0] / 2) + ',' + Math.round(v[1] / 2)).sort().join('|'); (n[key] = n[key] || []).push(`M${a.join(' ')}L${b.join(' ')}`); }); }
  const d = Object.values(n).filter(x => x.length > 1).map(x => x[0]).join(''), p = (c, w, o) => `<path d="${d}" stroke="${c}" stroke-width="${w}" stroke-opacity="${o}"/>`;
  return d ? `<g class="dmasu" fill="none" stroke-linecap="round" stroke-dasharray=".1 2.9" pointer-events="none">${p('#15100c', 1.5, .8)}${p('#b4b5ba', .8, .8)}</g>` : ''; }
// マスの中心の点と座標（案C）
const DOTSC = {}, DOTS = fl => DOTSC[fl] || (DOTSC[fl] = (() => { let d = ''; for (let i = 0; i < E.N; i++) if (E.inFl(fl, i)) d += `<circle cx="${E.cx(i).toFixed(1)}" cy="${E.cy(i).toFixed(1)}" r="1.3"/>`; return `<g fill="#fff" fill-opacity=".85">${d}</g>`; })());
const IDSC = {}, IDS = fl => IDSC[fl] || (IDSC[fl] = (() => { let d = ''; for (let i = 0; i < E.N; i++) if (E.inFl(fl, i)) d += `<text x="${E.cx(i).toFixed(1)}" y="${(E.cy(i) - E.S * .58).toFixed(1)}">${E.idOf(i)}</text>`; return `<g text-anchor="middle" font-size="${(E.S * .2).toFixed(1)}" font-family="sans-serif" font-weight="600" fill="#0b0806" fill-opacity=".6" pointer-events="none">${d}</g>`; })());
// v676（ダルマさん 2026-12-25：駒を選んだときだけマスを出す。見本イ）：選んでいる駒が、残りの手でこの巡に行けるマス（走る・戸の遅れも数える）と、予定の道
let RCH = { k: '' };
function reachCells(u) { const st0 = G.st, vis = E.visibleTo(st0, u.side), hid = v => v.side !== u.side && !v.out && !vis.has(v.id), st = Object.assign({}, st0, { units: st0.units.map(v => hid(v) ? Object.assign({}, v, { out: true }) : v), bod: E.bodies(st0) }) /* まだ見えていない敵は、いないものとして数える（マスの欠けで居場所が分からないように） */, plan = G.plans[u.id] || [], k = [st.turn, u.id, u.fl, u.i, u.dir, u.delay, E.TEMAX, (st.open || []).length, [...vis].join(), JSON.stringify(plan)].join('|'); if (RCH.st === st0 && RCH.k === k) return RCH.v;
  const s0 = E.applyPlan(st, u, plan), out = new Set((s0.path || [[u.fl, u.i]]).map(q => q[0] * E.N + q[1])), cost = p => E.planTime(p) + (E.applyPlan(st, u, p).lag || 0), best = new Map(), to = new Map(), q = [[plan, cost(plan)]]; /* to＝そのマスで止まれる、いちばん早い札の並び（v735：押したときも同じ並びを使う） */ best.set(((s0.fl * E.N + s0.i) * 6 + s0.dir) * 4 + (plan.length && E.SLOWM(plan[plan.length - 1].c) ? 1 : 0) + (s0.go ? 2 : 0), q[0][1]);
  const C = [{ c: 'run' }, { c: 'fwd', s: 'l' }, { c: 'fwd', s: 'r' }, { c: 'back', s: 'l' }, { c: 'back', s: 'r' }, { c: 'stepl' }, { c: 'stepr' }, { c: 'tl' }, { c: 'tr' }, { c: 'about' }];
  for (let h = 0; h < q.length && h < 3000; h++) for (const a of C) { if (!E.canAdd(st, u, q[h][0], a)) continue; const p = q[h][0].concat([a]), e = E.applyPlan(st, u, p); if (!e.ok) continue; const t = E.planTime(p) + (e.lag || 0), key = ((e.fl * E.N + e.i) * 6 + e.dir) * 4 + (E.SLOWM(a.c) ? 1 : 0) + (e.go ? 2 : 0);
    { const cl = e.fl * E.N + e.i, w = t * 100 + p.slice(plan.length).reduce((n, x) => n + (/^(back|step)/.test(x.c) ? 3 : 1), 0); out.add(cl); if (!to.has(cl) || w < to.get(cl)[0]) to.set(cl, [w, p]); } if (best.has(key) && best.get(key) <= t) continue; best.set(key, t); q.push([p, t]); }
  RCH = { st: st0, k, v: out, to }; return out; }
// v735（ダルマさん 2026-12-26 14:30）：色の付いたマスなのに届かないことがあった。続けて下がる・ぬかるみ・戸の手間を、道の探し方が数えていなかった。色を付けたときの札の並びで行く
function reachRoute(u, fl, goal) { reachCells(u); const t = RCH.to && RCH.to.get(fl * E.N + goal); return t ? t[1].slice((G.plans[u.id] || []).length) : null; }
function reachSVG(fl) { const u = G.st.units[G.sel]; if (!u || u.out || !myU(u) || stnOn()) return ''; const c = [...new Set([...reachCells(u)].filter(k => onFl(Math.floor(k / E.N), k % E.N, fl)).map(k => k % E.N))]; /* v707（ログ 2026-12-25 23:56）：階段のマスは、下の階を見ているときも出す */ return cellsSVG(fl, c); }
function cellsSVG(fl, c) { c = c.filter(i => E.inFl(fl, i)); if (!c.length) return '';
  return `<path d="${c.map(i => hexPath(i)).join('')}" fill="#e8c46a" fill-opacity=".07" stroke="#c9bfa6" stroke-opacity=".75" stroke-width="1" pointer-events="none"/>` + (G.showIds ? `<g text-anchor="middle" font-size="${(E.S * .2).toFixed(1)}" font-family="sans-serif" font-weight="600" fill="#e9dfc6" fill-opacity=".6" pointer-events="none">${c.map(i => `<text x="${E.cx(i).toFixed(1)}" y="${(E.cy(i) - E.S * .58).toFixed(1)}">${E.idOf(i)}</text>`).join('')}</g>` : ''); }
const pickUnit = id => { const u = G.st.units[id]; if (G.pick && G.sel === id) G.pick = false; else { G.sel = id; G.pick = true; G.floor = u.fl; G.scrollTo = true; } render(); }; // 右の顔：もう一度押すと、選ぶのをやめる
const GRIDC = {}, GRID = fl => GRIDC[fl] || (GRIDC[fl] = (() => { let d = ''; for (let i = 0; i < E.N; i++) if (E.inFl(fl, i)) d += hexPath(i); return d; })());
function fitZoom() { const w = $('#boardwrap').clientWidth - 4; G.zoom = zMin(); G.scrollTo = true; if (G.st.kind === 'aratame' && G.floor === 4) { G.zoom = Math.max(zMin(), Math.min(3, visW() / 588)); G.arView = true; } } // v332：始めは盤の横幅を見える所に合わせる
// 引き出しが開いているときは、その左の見える所の真ん中へ
const zMin = () => Math.max(0.2, (visW() - 2) / BW(G.floor)); // v329：いちばん小さくしたとき、盤の横幅が見える所にちょうど入る
const visW = () => { const bw = $('#boardwrap'), p = $('#panel'); return G.panelOpen && p ? Math.max(200, bw.clientWidth - p.offsetWidth) : bw.clientWidth; };
function togglePanel() { G.panelOpen = !G.panelOpen; render(); }
function scrollToHex(i) { const bw = $('#boardwrap'); bw.scrollLeft = E.cx(i) * G.zoom - visW() / 2; bw.scrollTop = E.cy(i) * G.zoom - bw.clientHeight / 2; }
// v962（ダルマさん 2027-01-02 14:07「決定して次の巡開始時に同じ画面で開始させる」）：決定したときの盤の位置・大きさ・階を覚え、次の巡の始めに戻す（再生で右の欄が閉じる・斬り合いを寄せる、で動いたまま始まっていた）
function viewKeep() { const bw = $('#boardwrap'), u = G.st.units[G.sel]; G.view0 = { t: G.st.turn, z: G.zoom, x: bw.scrollLeft, y: bw.scrollTop, fl: G.floor, w: bw.clientWidth, h: bw.clientHeight, sel: G.sel, ufl: u && u.fl, on: u && unitOn(u) }; }
const unitOn = u => { const bw = $('#boardwrap'), x = E.cx(u.i) * G.zoom - bw.scrollLeft, y = E.cy(u.i) * G.zoom - bw.scrollTop, m = 22 * G.zoom; return u.fl === G.floor && x >= m && x <= visW() - m && y >= m && y <= bw.clientHeight - m; };
function viewBack(go) { jpopSync(); /* 判定の窓の余白を先に外す（残っていると盤の幅がちがって見え、戻せなかった） */ const V = G.view0, bw = $('#boardwrap'), u = G.st.units[G.sel]; G.view0 = null; if (!V || G.st.over || V.t !== G.st.turn - 1 || V.w !== bw.clientWidth || V.h !== bw.clientHeight || (V.sel === G.sel ? u && u.fl !== V.ufl : u && u.fl !== V.fl)) { followFloor(); go(); return; } // 選んでいる人が階を移ったとき・画面の向きを変えたときは、いままでどおり
  G.zoom = V.z; G.floor = V.fl; G.scrollTo = false; go(); bw.scrollLeft = V.x; bw.scrollTop = V.y;
  if (V.on && V.sel === G.sel && u && !unitOn(u)) { const m = 40 * G.zoom, x = E.cx(u.i) * G.zoom, y = E.cy(u.i) * G.zoom; bw.scrollLeft = Math.max(x + m - visW(), Math.min(x - m, V.x)); bw.scrollTop = Math.max(y + m - bw.clientHeight, Math.min(y - m, V.y)); } } // 見えていた人が画面の外へ出たときだけ、入る所まで動かす
function scrollToUnit() { const u = G.st.units[G.sel], bw = $('#boardwrap'); if (!u) return; bw.scrollLeft = E.cx(u.i) * G.zoom - visW() / 2; bw.scrollTop = E.cy(u.i) * G.zoom - bw.clientHeight / 2; }
const SIL = [0, 1, 2, 3, 4, 5, 6].map(k => { const im = new Image(); im.src = 's0' + k + '.png'; return im; });
// 上から見た人（右向き）。両足→袴→羽織の肩→両腕→手と刀→頭（月代と髷）
function topFig(c, armed) { // 腕は脇を締めて胸の前で手をそろえ、刀は前へ（切っ先が少し左へ反る）
  const ink = '#14100b', body = '#efe2c2', robe = '#cfc4ad';
  const arm = d => `<path d="${d}" stroke="${ink}" stroke-width="4.2" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${body}" stroke-width="2.7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<ellipse cx="4.5" cy="5.2" rx="2.8" ry="1.6" fill="${ink}"/><ellipse cx="-9.2" cy="-4.6" rx="2.6" ry="1.5" fill="${ink}"/>`
    + `<path d="M-8 -5 C-9.5 -1 -9.5 1 -8 5 L2 7 L2 -7Z" fill="${robe}" stroke="${ink}" stroke-width=".7"/>`
    + `<rect x="-5.5" y="-11" width="7.5" height="22" rx="3.6" fill="${body}" stroke="${ink}" stroke-width=".7"/>` + arm('M-1.5 7.6 L3.4 5 L7 3.2') + arm('M-1.5 -7.6 L3.4 -4.6 L7 1.8')
    + (armed ? `<path d="M7.2 2.6 Q18 2.3 26 .3" stroke="${ink}" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M11.2 2.6 Q18 2.3 25.4 .35" stroke="#dfe3e6" stroke-width="1.05" fill="none" stroke-linecap="round"/><ellipse cx="10.2" cy="2.6" rx=".9" ry="2.3" fill="#b8902e" stroke="${ink}" stroke-width=".35"/>` : '')
    + `<circle cx="7.1" cy="2.6" r="1.6" fill="${body}" stroke="${ink}" stroke-width=".45"/>`
    + `<circle cx="-1.4" cy="0" r="4.2" fill="${ink}" stroke="${ink}" stroke-width=".5"/><ellipse cx="-.4" cy="0" rx="1.6" ry="2.4" fill="${body}"/><path d="M-3.6 0 L1.8 0" stroke="${ink}" stroke-width="1.4" stroke-linecap="round"/>`;
}
// 開いた所の「開」の印と、絵にない壁。閉まった襖・障子は盤の絵のまま（v917：むかしの戸の部品は、画像ごと消した）
function openSVG(st, fl) {
  const GO = E.F[fl].GO || [], off = (gi, g) => { const L = Math.hypot(g[3] - g[1], g[4] - g[2]), d = GO[gi] || 0; return [-(g[4] - g[2]) / L * d, (g[3] - g[1]) / L * d]; };
  // 開いた所：どの線の何枚目の戸か
  const KD = knownDoors(), opened = {}; for (const key in KD) { const [f, a, b] = key.split(':').map(Number); if (f !== fl) continue;
    const A = [E.cx(a), E.cy(a)], B = [E.cx(b), E.cy(b)];
    for (const [gi, g] of E.F[fl].G.entries()) { if (!E.isTo(g)) continue;
      const dx = B[0] - A[0], dy = B[1] - A[1], ex = g[3] - g[1], ey = g[4] - g[2], den = dx * ey - dy * ex; if (!den) continue;
      const t = ((g[1] - A[0]) * ey - (g[2] - A[1]) * ex) / den, u = ((g[1] - A[0]) * dy - (g[2] - A[1]) * dx) / den; if (t <= 0 || t >= 1 || u <= 0 || u >= 1) continue;
      const n = Math.max(1, Math.round(Math.hypot(ex, ey) / 36)); (opened[gi] = opened[gi] || new Set()).add(Math.min(n - 1, Math.floor(u * n))); break; } }
  let s = '<g pointer-events="none">', top = '';
  E.F[fl].G.forEach(g => { if (g[0] === 'wall' && g[5]) s += `<line x1="${g[1]}" y1="${g[2]}" x2="${g[3]}" y2="${g[4]}" stroke="#1a130c" stroke-width="6" stroke-linecap="square"/><line x1="${g[1]}" y1="${g[2]}" x2="${g[3]}" y2="${g[4]}" stroke="#4a3622" stroke-width="1.6" opacity=".7"/>`; }); // v207：絵にない壁（あとから壁にした所）を描く
  E.F[fl].G.forEach((g, gi) => { if (!E.isTo(g)) return; const L = Math.hypot(g[3] - g[1], g[4] - g[2]), n = Math.max(1, Math.round(L / 36)), ang = Math.atan2(g[4] - g[2], g[3] - g[1]) * 180 / Math.PI, [ox, oy] = off(gi, g), op = opened[gi] || new Set(), len = L / n;
    const at = t => [g[1] + (g[3] - g[1]) * t + ox, g[2] + (g[4] - g[2]) * t + oy];
    for (let j = 0; j < n; j++) { const [x, y] = at((j + .5) / n);
      if (!op.has(j)) continue; // v296・v917：閉まった襖・障子は、どの盤もどの場面も盤の絵のまま（むかしの部品 fus_p・sho_p は重ねない。前は近江屋の盤でも「近江屋」以外の場面＝押し借り・チャンバラで重なっていた）
      // 戸を外して、敷居の溝を見せる
      /* v443：開いた戸・襖・障子は「開」の印だけ（戸の絵は出さない） */ 

      // 外した戸は、となりの戸に重ねて引いてある
      const side = j + 1 < n && !op.has(j + 1) ? 1 : -1, [px, py] = at((j + .5 + side * .45) / n), nx = -(g[4] - g[2]) / L * 3, ny = (g[3] - g[1]) / L * 3;
    } });
  const TU = new Set(toUnits(fl).map(u => u.i)); // v929：駒の札と重なる所では出さない
  const opTag = (x, y, v) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g transform="scale(${(MK * CS / PS).toFixed(3)})"><rect x="-5.6" y="-5.6" width="11.2" height="11.2" rx="1.4" ${v === 2 ? 'fill="#15100c" stroke="#d9c9a3"' : 'fill="#d9c9a3" stroke="#15100c"'} stroke-width="1.4"/><text y="2.8" text-anchor="middle" font-size="8" font-family="'Reggae One',serif" fill="${v === 2 ? '#d9c9a3' : '#15100c'}">${v === 2 ? '音' : '開'}</text></g></g>`;
  // v936：「開」は、ひと続きに開いた所に1つだけ、戸の線のまん中に（前は、通れる辺ごとに1つずつ出て、1枚の戸に3つ並んだ）
  const PM = planDoorMap(fl); /* v941：予定の印が出る所には、いまの「開」を重ねない */ const KS = new Set(Object.keys(KD).filter(k => +k.split(':')[0] === fl)); for (const g of doorList(fl)) for (const o of openRuns(g, fl, KD)) { if (!o.ks.some(k => PM[k] || k.split(':').slice(1).some(i => TU.has(+i)))) top += opTag(g.h ? (o[0] + o[1]) / 2 : g.at, g.h ? g.at : (o[0] + o[1]) / 2, o.ks.every(k => KD[k] === 2) ? 2 : 1); o.ks.forEach(k => KS.delete(k)); }
  for (const key of KS) { const [, a, b] = key.split(':').map(Number); if (!PM[key] && !TU.has(a) && !TU.has(b)) top += opTag((E.cx(a) + E.cx(b)) / 2, (E.cy(a) + E.cy(b)) / 2, KD[key]); }
  return s + top + '</g>'; }
// v929（ダルマさん 2027-01-01 12:54「駒があるマスの戸が相手いるかがわからない」・13:07「う　太さを半分にする」・13:09「ok」・見本ウ）：戸に接したマスに立つ駒の、戸の側のふちに線と札。閉＝つながった線（戸はだいだい・襖は青）、開＝生成りの切れ目のある線。
// 自分の側が知っている開け閉めだけ（knownDoors。聞こえただけの戸は「音」）。再生の間は出さない（駒が動いている先に出てしまうため）。線は駒の下、札は駒の上
function toUnits(fl) { const st = G.st; if (G.phase === 'play' || G.playFrame || !st) return []; const V = E.visibleTo(st, G.me); return st.units.filter(u => !u.out && !u.esc && onFl(u.fl, u.i, fl) && !snWait(u) && (u.side === G.me || (V.has(u.id) && !(G.phase === 'setup' && st.deploy)))); }
const toState = (KD, fl, e) => KD[dkey(fl, e.i, e.j)] || 0;
function toMarks(fl) { const U = toUnits(fl), R = { arc: '', tag: '' }; if (!U.length) return R; const PM = planDoorMap(fl), KD = knownDoors(), L = edgeList(fl).filter(e => DOOR_COL[e.t]), put = [], done = new Set(), P2 = (u, t, q) => [E.cx(u.i) + q * Math.cos(t), E.cy(u.i) + q * Math.sin(t)];
  for (const u of U) { const ux = E.cx(u.i), uy = E.cy(u.i), es = L.filter(e => e.i === u.i || e.j === u.i).map(e => { const o = e.i === u.i ? e.j : e.i; return { k: dkey(fl, e.i, e.j), t: e.t, on: toState(KD, fl, e), d: (Math.round(Math.atan2(E.cy(o) - uy, E.cx(o) - ux) / (Math.PI / 3)) + 6) % 6 }; }).sort((a, b) => a.d - b.d), gs = [];
    for (const e of es) { const g = gs.find(g => g.t === e.t && g.on === e.on && g.ds.some(d => (d + 1) % 6 === e.d || (e.d + 1) % 6 === d)); if (g) { g.ds.push(e.d); g.ks.push(e.k); } else gs.push({ t: e.t, on: e.on, ds: [e.d], ks: [e.k] }); }
    for (const g of gs) { const RD = 19 /* v940（ダルマさん 2027-01-01 17:42・見本ア）：線を駒に近づけた。ごく細いすき間を残す（v937 は 20、その前は 22.6） */, c = DOOR_COL[g.t], rd = Math.PI / 3, sx = g.ds.reduce((a, d) => a + Math.cos(d * rd), 0), sy = g.ds.reduce((a, d) => a + Math.sin(d * rd), 0), an = Math.hypot(sx, sy) < .1 ? g.ds[0] * rd : Math.atan2(sy, sx), hw = (26 + 20 * (g.ds.length - 1)) * Math.PI / 180;
      const pt = t => P2(u, t, RD).map(v => v.toFixed(1)).join(' '), arc = (a, b) => `<path d="M${pt(a)}A${RD} ${RD} 0 ${b - a > Math.PI ? 1 : 0} 1 ${pt(b)}"/>`, pk = g.ks.map(k => PM[k]).filter(Boolean).sort((a, b) => b.sel - a.sel)[0], pc = pk && (pk.sel ? '#ffd257' : '#efe2c2'), po = pk && !pk.sel ? ' opacity=".6"' : '', body = (pk ? pk.v === '開' : g.on) ? arc(an - hw, an - hw * .62) + arc(an + hw * .62, an + hw) : arc(an - hw, an + hw);
      if (g.on !== 2 || pk) R.arc += `<g${po}><g class="toarc" stroke="#15100c" stroke-width="3.8">${body}</g><g stroke="${pk ? pc : g.on ? '#d9c9a3' : c}" stroke-width="2">${body}</g></g>`;
      if (g.ks.some(k => done.has(k))) continue; g.ks.forEach(k => done.add(k)); // 戸をはさんで2人いるときは、札は1つ
      // 札は、向きの矢印・ほかの駒・ほかの札をよける
      let best = null; for (const o of [0, .5, -.5, .8, -.8]) { const t = an + o, fa = E.FA(u.dir) * Math.PI / 180 - t, [x, y] = P2(u, t, Math.abs(Math.atan2(Math.sin(fa), Math.cos(fa))) < .35 ? 25.5 : RD + 3.4); /* 札の方を向いているときだけ、三角の先まで離す */ let m = Math.abs(o) * 2; for (const w of U) { if (w !== u) m += Math.max(0, 24.5 - Math.hypot(E.cx(w.i) - x, E.cy(w.i) - y)); const [ax, ay] = P2(w, E.FA(w.dir) * Math.PI / 180, 18); m += Math.max(0, 7 - Math.hypot(ax - x, ay - y)); /* v935：三角はマスの中なので、札は戸の線のまん中に置ける */ } for (const q of put) m += 2 * Math.max(0, 13 - Math.hypot(q[0] - x, q[1] - y)); if (!best || m < best[0] - .01) best = [m, x, y]; }
      const [, x, y] = best; put.push([x, y]); if (pk) { R.tag += `<g class="totag pdtag"${po} transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(MK * CS / PS).toFixed(3)})"><rect x="-5.6" y="-5.6" width="11.2" height="11.2" rx="1.4" fill="${pc}" stroke="#15100c" stroke-width="1.4"/><text y="2.8" text-anchor="middle" font-size="8" font-family="'Reggae One',serif" fill="#15100c">${pk.v}</text></g>`; continue; } /* v941：予定の開け閉め */ R.tag += `<g class="totag" transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${(MK * CS / PS).toFixed(3)})"><rect x="-5.6" y="-5.6" width="11.2" height="11.2" rx="1.4" fill="${g.on === 1 ? '#d9c9a3' : '#15100c'}" stroke="${g.on === 1 ? '#15100c' : g.on ? '#d9c9a3' : c}" stroke-width="1.4"/><text y="2.8" text-anchor="middle" font-size="8" font-family="'Reggae One',serif" fill="${g.on === 1 ? '#15100c' : g.on ? '#d9c9a3' : c}">${g.on === 1 ? '開' : g.on ? '音' : '閉'}</text></g>`; } }
  R.arc = `<g pointer-events="none" fill="none" stroke-linecap="round">${R.arc}</g>`; R.tag = `<g pointer-events="none">${R.tag}</g>`; return R; }
// 名前は後ろの角に。字は立てたまま、肩の線にそって並べる
// 名前は駒といっしょに回る（下を向いた駒で、左から右へ読める向き）
function cntName(n, dy = 0) { // dy：胆の丸を横に置くぶん、名前を寄せる
  const fs = n.length < 3 ? 4.6 : 3.9;
  return [...n].map((ch, k) => `<text transform="translate(-9.4 ${(((n.length - 1) / 2 - k) * fs * 1.02 + dy).toFixed(2)}) rotate(-90)" text-anchor="middle" dominant-baseline="central" font-size="${fs}" font-weight="400" fill="#efe2c2" font-family="'Reggae One',serif">${ch}</text>`).join('');
}
// 両肩の横の漢数字：右手側の黒丸が攻、左手側の白丸が守（傷などで下がった今の値）。駒といっしょに回る
function cntNums(u, view) {
  const one = (x, y, v, bg, fg) => `<g transform="translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(-90)"><circle r="3.4" fill="${bg}"/><text y="1.8" text-anchor="middle" font-size="4.8" font-weight="400" fill="${fg}" font-family="'Reggae One',serif">${v}</text></g>`;
  const num = v => KANSU[v] ?? v, len = u.short.length, half = len * (len < 3 ? 4.6 : 3.9) / 2 * CS;
  const am = view.am ?? u.mods.atk;
  // 傷などで攻が下がった丸は朱にする
  let s = ''; // v224：太刀傷の線はやめ、胆の丸を朱にして残りを出す
  s += one(.6, 12.2, num(u.atk + am), am < 0 ? '#d0261a' : '#14100b', '#fff') + one(.6, -12.2, num(u.def + (view.dm ?? u.mods.def)), '#fff', '#14100b');
  const lf = view.life ?? u.life; s += one(-9.4 * CS - .55, -(half + .4), num(lf), lf < u.mor ? '#d0261a' : '#fff', lf < u.mor ? '#fff' : '#14100b'); // 名前の横の胆（残り）。減ると朱
  if (view.armed && !u.fist) s += one(11, 6.2, (view.stance ?? u.stance)[0], '#14100b', '#fff'); // 刀の左の構え
  const at = d => `${(14.6 * Math.cos(d * Math.PI / 180)).toFixed(2)} ${(14.6 * Math.sin(d * Math.PI / 180)).toFixed(2)}`;
  for (let k = 0; k < (view.ki || 0); k++) s += `<path class="kimark" d="M${at(-10 - k * 16)}A14.6 14.6 0 0 0 ${at(-22 - k * 16)}" fill="none" stroke="#fff" stroke-width="2.8"/>`; // 気の刻み
  return `<g transform="rotate(${E.FA(view.dir)})">${s}</g>`;
}
// 駒の丸はマスの幅ぎりぎりまで（素の半径15を拡大する）
const PS = .92, CS = (E.F[0].hex.HW / 2 - 0.6) / 15 * PS; // PS＝駒の大きさ（マスに対して）。印と向きの三角は、この値に関係なく同じ大きさ
// v236：駒の形（案1＋三角1のA）。駒は回さず字はいつも上向き。名前はまん中の濃い帯に。上が胆（金、減ると朱）・左下が攻・右下が守・下の小さな金の丸が構え・左上の刻みが気。
// 向きは、駒の外の金の三角（この部分だけ回る。動きのアニメはこの rotate を回す）
function cntName2(n, col) {
  const L = n.length > 6 ? [n.slice(0, Math.ceil(n.length / 2)), n.slice(Math.ceil(n.length / 2))] : [n], fs = L.length > 1 ? 3.9 : ({ 1: 5.6, 2: 5.6, 3: 5.4, 4: 5.2, 5: 4.8, 6: 4.3 })[n.length], y0 = -2.6, h = Math.max(8.4, L.length * fs * 1.08 + 1.8); // v243：帯を広く、丸と重ならないよう上に
  return `<rect clip-path="url(#cntclip)" x="-15" y="${(y0 - h / 2).toFixed(2)}" width="30" height="${h.toFixed(2)}" fill="#0b0907" opacity=".82"/>` + L.map((l, k) => `<text y="${(y0 + (k - (L.length - 1) / 2) * fs * 1.08 + fs * .36).toFixed(2)}" text-anchor="middle" font-size="${fs}" fill="${col}" font-family="'Reggae One',serif">${l}</text>`).join('');
}
const KANSU = '〇一二三四五六七八九十';
function cntNums2(u, view) {
  const one = (x, y, v, bg, fg, r = 3.3, fs = 4.6) => `<g transform="translate(${x} ${y})"><circle r="${r}" fill="${bg}" stroke="#14100b" stroke-width=".35"/><text y="${(fs * .36).toFixed(2)}" text-anchor="middle" font-size="${fs}" fill="${fg}" font-family="'Reggae One',serif">${v}</text></g>`;
  const num = v => KANSU[v] ?? v, am = view.am ?? u.mods.atk, lf = view.life ?? u.life;
  let s = one(0, -10.6, num(lf), lf < u.mor ? '#d0261a' : '#f0c75e', lf < u.mor ? '#fff' : '#14100b'); // 胆（残り）。減ると朱
  s += one(-8.31, 5.4, num(u.atk + am), am < 0 ? '#d0261a' : '#14100b', '#fff') + one(8.31, 5.4, num(u.def + (view.dm ?? u.mods.def)), '#14100b', '#fff');
  if (view.armed && !u.fist) s += one(0, 10.4, (view.stance ?? u.stance)[0], '#f0c75e', '#14100b');
  for (let k = 0; k < (view.ki || 0); k++) { const a0 = (-160 + k * 16) * Math.PI / 180, a1 = (-148 + k * 16) * Math.PI / 180;
    s += `<path class="kimark" d="M${(14.4 * Math.cos(a0)).toFixed(2)} ${(14.4 * Math.sin(a0)).toFixed(2)}A14.4 14.4 0 0 1 ${(14.4 * Math.cos(a1)).toFixed(2)} ${(14.4 * Math.sin(a1)).toFixed(2)}" fill="none" stroke="#fff" stroke-width="2.4"/>`; } // 気の刻み
  return s;
}
// v842（ダルマさん 2026-12-29 19:06「これに変更」・見本イ）：倒れた人は、灰色の駒を6割ほどに縮めて薄くする。赤い×は付けない。見えない円はタップするため
// v883：密書を探せ。見張りの側には、見つけた仲間だけを、見つけた場所に出す
const fallFd = () => { const S = G.st && G.st.sn; return S && G.me === 'mima' && !G.st.over ? (G.playFrame && G.playFrame.sn && G.playFrame.sn.fd) || S.fd || {} : null; };
function fallenSVG(u, view) { return `<g transform="translate(${E.cx(view.i)} ${E.cy(view.i)})" class="unit fallen" data-id="${u.id}"><circle r="14" fill="#000" fill-opacity="0"/><g transform="scale(${(CS * .62).toFixed(3)})" opacity=".62"><circle r="15" fill="#000" opacity=".35" transform="translate(1.5 1.5)"/><circle r="15" fill="#8a8a8a" stroke="#14100b" stroke-width="1.2"/><circle r="13.4" fill="none" stroke="#efe2c2" stroke-width=".5"/>${cntName2(u.name, '#d8d8d8')}</g></g>`; }
// v854（ダルマさん 2026-12-29 22:50「ok」）：賭場改めの暗がり。新選組の側から2マス以上離れた客は黒い影（v861）。名・数値・印を出さない
const dimOf = id => { const st = G.st; if (G.peek && G.peek[id]) return false; return st.kind === 'aratame' && G.me === 'mima' && !st.over && E.arDim(st, id, G.playFrame && G.playFrame.units || st.units); };
// v867（ダルマさん 2026-12-30 09:56）：間者が隠し刀を抜いて、勝負札を選ぶ間は、本物の盤（G.st）がまだ抜く前のまま。写しの盤で分かった正体（G.peek）を、名・絵・駒に使う
const PKK = ['name', 'short', 'pic', 'atk', 'def', 'mor', 'life', 'rev', 'krev', 'nm0', 'sh0', 'pic0', 'st0', 'armed', 'stance', 'sp', 'tr'], vU = u => { const k = u && G.peek && G.peek[u.id]; if (k) return arU(Object.assign({}, u, k)); if (arMy(u)) return arU(u); if (u && G.st && G.st.dc) return dcU(u); const F = u && G.st && G.st.kk && G.phase === 'play' && G.playFrame && G.playFrame.units[u.id]; return F && F.hd && !u.hd ? Object.assign({}, u, E.KK_HOOD, { side: F.sd }) : u; }; // v870：頭巾を取る前の手では、頭巾の男のまま
// v932（ダルマさん 2027-01-01 14:44・14:50「イ」）：賭場改めの長州の側には、間者をはじめから本人の名・絵・数値で見せる（小物は「間者一・二・三」）。ただの客は灰色の駒。新選組の側は今までどおり客のまま
function arMy(u) { return !!(u && u.spy && u.kyaku && G && G.st && G.st.kind === 'aratame' && G.me === 'tosa'); }
function arU(u) { if (!arMy(u)) return u; const r = u.big && E.ROSTER[u.big]; if (r) { if (u.nm0) return u; const m = r.m - 2; return Object.assign({}, u, { name: r.name, short: r.short, pic: (r.o || {}).pic, atk: r.a, def: r.d, mor: m, life: u.life > 0 ? Math.max(1, u.life + m - u.mor) : 0 }); }
  const N = '間者' + '一二三四'[G.st.units.filter(w => w.spy && !w.big).findIndex(w => w.id === u.id)]; return Object.assign({}, u, { name: N, short: N, pic: 'rs60' }); }
const arText = t => { if (!G || !G.st || G.st.kind !== 'aratame' || G.me !== 'tosa' || /長州の間者だった/.test(t)) return t; for (const u of G.st.units) if (arMy(u)) t = t.split(u.nm0 || u.name).join(arU(u).name); return t; }; // 記録の「客五」も、その人の名に
function dcU(u) { const F = G.phase === 'play' && G.playFrame && G.playFrame.units[u.id], h = F ? F.hd : u.hd; if (u.side === G.me) return u.hd ? Object.assign({}, u, u.tru) : u; return h ? Object.assign({}, u, E.KK_HOOD, { name: G.st.dc.nm[u.id], short: G.st.dc.nm[u.id].slice(-3), hd: 1 }) : u; } // v906：自分の側にはほんとうの名、相手には頭巾の男
const nmOf = u => dimOf(u.id) ? '客の影' : u.short || u.name;
const DIMMSG = '暗くて顔が見えません。1マス先まで近づくと、だれか分かります';
function shadeSVG(u, view) { return `<g transform="translate(${E.cx(view.i)} ${E.cy(view.i)})" class="unit" data-id="${u.id}"><g transform="scale(${CS.toFixed(3)})"><circle r="15" fill="#0b0c10" stroke="#4a463b" stroke-width="1.2"/>${faceArc(E.FA(view.dir), '#8b8370')}<path d="M-9 11 Q-9 1.5 0 1.5 Q9 1.5 9 11 Q0 15 -9 11Z" fill="#2b2c33"/><circle cy="-4" r="5.2" fill="#2b2c33"/><path d="M-1.8 -9.4 Q0 -12 3 -10.6 L1.4 -8.6Z" fill="#2b2c33"/></g></g>`; }
// v868（ダルマさん 2026-12-30 10:31「イ」「実施」）：放免された客は、小さく薄い駒に「帰」。離れても黒い影に戻らない
function freedSVG(u, view) { return `<g transform="translate(${E.cx(view.i)} ${E.cy(view.i)})" class="unit" data-id="${u.id}"><g opacity=".55" transform="scale(${(CS * .72).toFixed(3)})"><circle r="15" fill="#6b6459" stroke="#14100b" stroke-width="1.2"/><circle r="13.4" fill="none" stroke="#efe2c2" stroke-width=".5"/>${cntName2(u.name, '#efe2c2')}</g><g transform="scale(${CS.toFixed(3)}) translate(-6.4 10.6) scale(${MK})"><rect x="-5.6" y="-5.6" width="11.2" height="11.2" rx="1.4" fill="#d9c9a3" stroke="#15100c" stroke-width="1"/><text y="2.8" text-anchor="middle" font-size="7.8" font-weight="900" fill="#15100c">帰</text></g></g>`; }
// v934（ダルマさん 2027-01-01 15:12「向きがわからない」→ 16:09「ア」）：向きの三角は、先が自分のマスの角で止まる（前は外へ出て、向かい合った駒の三角と重なった）。自分の側＝金、敵＝生成り
// v940（ダルマさん 2027-01-01 17:35〜17:42）：三角の付け根は駒の円に沿う弧、枠線は 0.6（前はまっすぐ・1）
function faceArc(rot, col, k = 1) { return `<g class="muki" transform="rotate(${rot}) scale(${(k / PS).toFixed(3)})"><path d="M13.05 -5.4 L18.4 0 L13.05 5.4 A14.12 14.12 0 0 0 13.05 -5.4 Z" fill="${col}" stroke="#14100b" stroke-width=".6" stroke-linejoin="round"/></g>`; }
// v934（ダルマさん 2027-01-01 16:00〜16:09「ア」）：印（萎縮・挟み撃ち・止・間・金・刀なし など）は、どれも同じ大きさの四角で、マスの角と角の中間に置く。向きの三角・戸・すぐそばの見えている駒・ほかの印をよける
const MK = .58, MKR = 15.4; // 印の大きさと、駒のまん中からの遠さ
const mkBox = (t, out) => t.replace(/<circle r="(?:5\.8|6\.2|6\.4)"/, '<rect x="-5.6" y="-5.6" width="11.2" height="11.2" rx="1.4"').replace(/<circle r="4\.6"([^>]*)\/>(.*)$/, '<rect x="-5.6" y="-5.6" width="11.2" height="11.2" rx="1.4"$1/><g transform="scale(1.25)">$2</g>');
// 戸のある向き（計画と配置の間だけ。戸の線と札をよける）
function doorDirs(u) { const o = new Set(); if (G.phase === 'play' || G.playFrame) return o; for (const e of edgeList(u.fl)) if (DOOR_COL[e.t] && (e.i === u.i || e.j === u.i)) { const v = e.i === u.i ? e.j : e.i; o.add(((Math.round(Math.atan2(E.cy(v) - E.cy(u.i), E.cx(v) - E.cx(u.i)) * 3 / Math.PI) * 60) + 360) % 360); } return o; }
// すぐそばに駒のいる向き（印がその駒の下に隠れる）
function busyDirs(u, view) { const o = new Set(), V = G.playFrame && G.playFrame.vis || E.visibleTo(G.st, G.me), F = G.playFrame && G.playFrame.units, at = w => F && F[w.id] || w; for (const w of G.st.units) { const q = at(w); if (w.id === u.id || w.side !== G.me && !V.has(w.id) || q.out || w.wt || q.fl !== view.fl && q.fl !== u.fl) continue; const x = E.cx(q.i) - E.cx(view.i), y = E.cy(q.i) - E.cy(view.i); if (Math.hypot(x, y) < 40) o.add(((Math.round(Math.atan2(y, x) * 3 / Math.PI) * 60) + 360) % 360); } return o; }
function markSlots(t, rot, doors = new Set(), busy = new Set()) { const used = new Set(), R0 = ((rot % 360) + 360) % 360, near = a => { const d = Math.abs(a - R0) % 360; return Math.min(d, 360 - d) < 40; }, ALL = [300, 240, 60, 120, 0, 180];
  return t.replace(/<g transform="translate\((-?[\d.]+) (-?[\d.]+)\)">((?:(?!<g |<\/g>).|<g (?:(?!<\/g>).)*<\/g>)*)<\/g>/g, (m, x, y, body) => { const ax = Math.abs(x), ay = Math.abs(y), out = ax > 15; if (!(ax > 12 && ax < 16 && ay > 10 && ay < 13) && !(ax === 0 && +y === -15)) return m;
    const p = +y < 0 ? (+x < 0 ? 240 : 300) : +x < 0 ? 120 : 60, L = [p, ...ALL.filter(a => a !== p)], a = L.find(a => !near(a) && !doors.has(a) && !busy.has(a) && !used.has(a)) ?? L.find(a => !doors.has(a) && !busy.has(a) && !used.has(a)) ?? L.find(a => !busy.has(a) && !used.has(a)) ?? L.find(a => !used.has(a)) ?? p; used.add(a);
    const k = out ? CS / PS : 1 / PS, q = a * Math.PI / 180; return `<g class="mk" transform="translate(${(MKR * k * Math.cos(q)).toFixed(2)} ${(MKR * k * Math.sin(q)).toFixed(2)}) scale(${(MK * k).toFixed(3)})">${mkBox(body)}</g>`; }); }
function counterSVG(u, view, opts = {}) { if (G.peek && G.peek[u.id] && !view.out) { u = vU(u); view = Object.assign({}, view, { rev: true, armed: u.armed, stance: u.stance, life: u.life }); }
  if (G.st && G.st.kk && !view.out) { if (view.sd && view.sd !== u.side) u = Object.assign({}, u, { side: view.sd }); if (view.hd ?? u.hd) return hoodSVG(u, view, opts); }
  if (G.st && G.st.dc && !view.out) { u = dcU(u); if (u.side !== G.me && (view.hd ?? u.hd)) return hoodSVG(u, view, opts); }
  if (u.kyaku && !view.out && dimOf(u.id)) return shadeSVG(u, view);
  if (arMy(u)) { const w = arU(u), old = u.nm0 ? view.rev === false : !!u.big, d = old && view !== u ? w.mor - (u.nm0 ? u.st0[2] : u.mor) : 0; view = view === u ? w : d && view.life > 0 ? Object.assign({}, view, { life: Math.max(1, view.life + d) }) : view; u = w; }
  else if (u.nm0 && view.rev === false) u = Object.assign({}, u, { name: u.nm0, short: u.sh0, pic: u.pic0, atk: u.st0[0], def: u.st0[1], mor: u.st0[2] }); // 正体が分かる前の手では、客のまま
  if (view.out) return fallenSVG(u, view);
  if (u.kyaku && !u.spy && (view.rev ?? u.rev)) return freedSVG(u, view);
  const x = E.cx(view.i), y = E.cy(view.i), rot = E.FA(view.dir), c = view.out ? '#8a8a8a' : G.mine && u.side === G.me ? (mineU(u) ? (u.side === 'tosa' ? '#1f7fb0' : '#8c2b22') : '#55585c') : COLOR[u.side]; // v702（ダルマさん 2026-12-25「イ」）：協力では、自分の受け持ちは色つき、相方の駒は灰色
  const gray = u.kyaku && !u.spy && G.st.kind === 'aratame' && G.me === 'tosa' ? (myU(u) ? '#6b6459' : '#3f4144') : null; const lead = u.lead && G.st.command; // 隊長は内側の輪が朱色
  let s = `<g transform="translate(${x} ${y})" class="unit" data-id="${u.id}"><g transform="rotate(${rot})">${u.kago ? `<rect x="-21" y="-13" width="42" height="26" rx="4" fill="#5a3a22" stroke="#14100b" stroke-width="1.4"/><line x1="-30" y1="0" x2="30" y2="0" stroke="#3a2614" stroke-width="3" stroke-linecap="round"/><rect x="-17" y="-10" width="34" height="20" rx="3" fill="none" stroke="#c9a24a" stroke-width=".8"/>` : ''}`;
  s += `</g><g transform="scale(${CS.toFixed(3)})"><circle r="${(15 / PS).toFixed(2)}" fill="#000" fill-opacity="0" pointer-events="all"/><circle r="15" fill="#000" opacity=".35" transform="translate(1.5 1.5)"/>`;
  s += `<circle r="15" fill="${gray || c}" stroke="#14100b" stroke-width="1.2"/><circle r="13.4" fill="none" stroke="${lead && !view.out ? '#e0402a' : '#efe2c2'}" stroke-width="${lead && !view.out ? 1.1 : .5}"/>`;
  if (opts.sel) s += `<circle class="selring" r="${(17 * PS / CS).toFixed(2)}" fill="none" stroke="#14100b" stroke-width="${(3.6 / CS).toFixed(2)}" stroke-opacity=".55"/><circle r="${(17 * PS / CS).toFixed(2)}" fill="none" stroke="#e3b341" stroke-width="${(2.2 / CS).toFixed(2)}"/>`;
  s += cntName2(u.name, view.out ? '#d8d8d8' : '#efe2c2');
  if (!view.out) s += cntNums2(u, view) + faceArc(rot, u.side === G.me ? '#f0c75e' : '#efe2c2', 1); const m0 = s.length; // v933：これより後ろは角の印（markSlots が向きのふちをよける）
  if (!view.out && G.st && G.st.sn) { const S = (G.playFrame && G.playFrame.sn) || G.st.sn, bd = (x, y, t, c) => `<g transform="translate(${x} ${y})"><circle r="6.2" fill="${c}" stroke="#f0e6cc" stroke-width=".9"/><text y="2.8" text-anchor="middle" font-size="8" font-weight="900" fill="#fff">${t}</text></g>`;
    if (S.by === u.id) s += bd(12.2, 10.2, '書', '#b8860b'); if (view.saw && S.al < 2) s += bd(0, -15, '！', '#c4281c'); } // v817：書＝密書を持っている、！＝気づいて声を上げようとしている
  if (!view.out && G.st && (['oshigari', 'serizawa'].includes(G.st.kind) && kaneNow().by === u.id || G.st.wn && wnNow().by === u.id)) s += `<g transform="translate(12.2 10.2)"><circle r="5.8" fill="#b8860b" stroke="#f0e6cc" stroke-width=".9"/><text y="2.6" text-anchor="middle" font-size="7.4" font-weight="900" fill="#fff">金</text></g>`; // v777：金包みを持っている
  if (!view.out && G.st && G.st.kk) s += kkMarks(u);
  if (!view.out && G.st && G.st.dc && u.side === G.me && G.st.dc.go && (view.hd ?? G.st.units[u.id].hd)) s += kkBd(12.2, 10.2, u.id ? '替' : '頭', u.id ? '#a3201a' : '#6b4a86');
  if (!view.out && u.kyaku) { const rv = view.rev ?? u.rev, my = u.side === G.me, vo = (view.frz ?? (u.frz === G.st.turn)) && !rv, bd = (x, t, c) => `<g transform="translate(${x} 10.2)"><circle r="5.8" fill="${c}" stroke="#f0e6cc" stroke-width=".9"/><text y="2.6" text-anchor="middle" font-size="7.4" font-weight="900" fill="#fff">${t}</text></g>`;
    if (u.spy && rv && !my) s += bd(-12.2, '間', '#a3201a'); if (vo) s += bd(12.2, '止', '#3d4a5c'); } // v771・v853：頭＝密書を持つ頭、間＝長州の間者（自分の側か、正体が分かったとき）、放免された客は freedSVG（帰）、止＝「動くな」で足を止めている、外＝座敷の外（斬ってよい）
  if (!view.out && u.bound) s += `<g transform="translate(-12.2 10.2)"><circle r="5.8" fill="#7a6a4e" stroke="#f0e6cc" stroke-width=".9"/><text y="2.6" text-anchor="middle" font-size="7.4" font-weight="900" fill="#fff">縄</text></g>`; // 縛られている
  if (!view.out && G.phase === 'plan' && view === u && (u.ishukuW != null || u.ishukuNo != null)) s += '<g transform="translate(12.2 -10.2)"><rect x="-5.6" y="-5.6" width="11.2" height="11.2" rx="1.4" fill="#111" stroke="#f0c75e" stroke-width=".9"/><g transform="translate(-1.6 0.6) rotate(-25) scale(.95)"><path d="M0 -3.4 C2.3 -0.7 2.6 0.9 2.6 1.5 A2.6 2.6 0 0 1 -2.6 1.5 C-2.6 0.9 -2.3 -0.7 0 -3.4z" fill="#4fb0ff" stroke="#d8f0ff" stroke-width=".35"/></g><g transform="translate(2.6 -1.8) rotate(-25) scale(.62)"><path d="M0 -3.4 C2.3 -0.7 2.6 0.9 2.6 1.5 A2.6 2.6 0 0 1 -2.6 1.5 C-2.6 0.9 -2.3 -0.7 0 -3.4z" fill="#4fb0ff" stroke="#d8f0ff" stroke-width=".35"/></g>' + (u.ishukuW == null ? `<line x1="-4.6" y1="4.6" x2="4.6" y2="-4.6" stroke="#e0322a" stroke-width="1.5" stroke-linecap="round"/>` : '') + '</g>'; /* v515：人斬りは萎縮しない印（斜め線） */ // v485：萎縮の印（黒い四角・金の縁・青い汗）
  if (!view.out && G.phase === 'plan' && view === u && G.st) { const pb = E.pinchBy(G.st, u), pv = pb && pb.some(w => w.side !== G.me) ? E.visibleTo(G.st, G.me) : null; if (pb && pb.every(w => w.side === G.me || pv.has(w.id))) s += `<g transform="translate(-12.2 -10.2)"><title>挟み撃ち：${pb.map(w => w.short || w.name).join('と')}に挟まれている（攻めが＋1）</title><rect x="-5.6" y="-5.6" width="11.2" height="11.2" rx="1.4" fill="#111" stroke="#f0c75e" stroke-width=".9"/><path d="M-4.4 -2.6 L-4.4 2.6 L-0.9 0z M4.4 -2.6 L4.4 2.6 L0.9 0z" fill="#e0322a"/></g>`; } // v640：挟み撃ちの印（見本ア）
  s += '</g>';
  if (view.out) s += `<path d="M-12 -12 L12 12 M12 -12 L-12 12" stroke="#a3201a" stroke-width="3"/>`;
  if (!view.armed && !view.out && !(G.st.kk && !u.yt && u.saya !== undefined && (u.saya || G.phase === 'play'))) s += '<g transform="translate(-15.5 12.5)"><circle r="4.6" fill="#fff6d6" stroke="#14100b" stroke-width=".8"/><path d="M-2.2 2.2 L2.2 -2.2 M-2.4 .6 L-.6 2.4" stroke="#14100b" stroke-width="1" stroke-linecap="round" fill="none"/><path d="M-3.2 -3.2 L3.2 3.2" stroke="#a3201a" stroke-width="1.3" stroke-linecap="round"/></g>'; // 刀なし
  return s.slice(0, m0) + (s.length - m0 > 60 ? markSlots(s.slice(m0), rot, doorDirs(u), busyDirs(u, view)) : s.slice(m0)) + '</g>';
}
// 計画の各カードまでで、深い雪のためによけいにかかる手数
const lagsOf = (u, plan) => plan.map((a, k) => E.applyPlan(G.st, u, plan, k + 1).lag || 0);
// v689：札の前に入る遅れ（戸を開ける手）。lagsOf の増えた分のうち、札より前に置く数
const preOf = (u, plan) => plan.map((a, k) => E.applyPlan(G.st, u, plan, k + 1).pre || 0);
// 各カードで遅れる理由（雪・泥・襖）
const lagTOf = (u, plan) => plan.map((a, k) => E.applyPlan(G.st, u, plan, k + 1).lagT || []);
// 駒の下の札：1巡5手を1字ずつ（遅れは「遅」、2手以上かかる行動の続きは「…」）
// 剣客札の小窓が開いていれば、選ぶ人を変えたときにその人のカードへ切り替える
let miniSel = null;
function syncMini() { if (!MINI || G.sel == null || G.sel === miniSel) { miniSel = G.sel; return; } miniSel = G.sel; const u = G.st && G.st.units[G.sel]; if (u && cardOf(u)) miniCard(G.sel); }
// v666：味方が先の手で開ける戸は、次の人の予定では開いているものとして数える（自分の受け持ちの駒どうしだけ）
function preDoors() { E.setPre(null); const st = G && G.st; if (!st || G.phase !== 'plan') return; const us = st.units.filter(u => myU(u) && !u.out), D = us.map(u => E.doorTimes(st, u, G.plans[u.id] || [])), P = {};
  us.forEach((u, k) => { const o = P[u.id] = {}; D.forEach((d, j) => { if (j !== k) for (const key in d) o[key] = (o[key] || []).concat(d[key]); }); }); E.setPre(P); }
// 予定の札が、遅れのために間に合わなくなった人（戸を先に開ける人の予定を変えたときなど）
function planLate() { const st = G.st; for (const u of st.units) { if (!myU(u) || u.out) continue; const p = G.plans[u.id] || []; let lag = 0;
    for (let k = 0; k < p.length; k++) { const s = E.applyPlan(st, u, p, k + 1); if (!s.ok || (u.delay || 0) + lag + (s.pre || 0) + E.planTime(p.slice(0, k + 1)) > (st.temax || 4)) return { u, a: p[k] }; lag = s.lag || 0; } } return null; }
// v822：密書を探せ。騒ぎになるまでは、灯の消えた角屋の絵（b15n・b11n）
const snDark = () => { const S = G && G.st && G.st.sn, F = G && G.playFrame && G.playFrame.sn; return !!S && (F || S).al < 2; };
// 見えている見張りの、提灯の明かり（見つかる所）。壁や閉まった戸の向こうは入らない
function snLight(fl) { const st = G.st; if (!st.sn || G.me !== 'tosa' || !snDark() || !['plan', 'setup'].includes(G.phase)) return ''; const vis = E.visibleTo(st, 'tosa'); let h = '';
  for (const u of st.units) { if (u.side !== 'mima' || u.out || u.fl !== fl || !vis.has(u.id)) continue; const L = []; for (let i = 0; i < E.N; i++) if (i !== u.i && E.dist(i, u.i) <= E.SN_EYE && E.inFl(fl, i) && E.HXI[fl][i].walk && E.canSee(u, fl, i)) L.push(i); if (!L.length) continue;
    
    h += L.map(i => `<path d="${hexPath(i, .97)}" fill="#ff9d3c" fill-opacity=".34"/>`).join('');
  }
  return h ? `<g class="snlight" pointer-events="none">${h}</g>` : ''; }
// v825（ダルマさん 2026-12-28 23:39「ア」）：二つの一家の提灯。陣地のすぐ南の屋根に掛ける。灯が消えると煙、掛け替えられると相手の提灯
function chLamp(nm, on, red, flat) { const id = 'chg' + (red ? 1 : 0), ch = [...nm], fs = ch.length > 2 ? 14 : ch.length > 1 ? 18 : 25, sp = ch.length > 2 ? 15 : 20, y0 = 43 - (ch.length - 1) * sp / 2; // v830：提灯は届いた絵（parts/chochin_*.png・tools/chochin.py）
  return `${on && !flat ? `<defs><radialGradient id="${id}"><stop offset="0" stop-color="${red ? '#ff7a48' : '#ffc45a'}" stop-opacity=".8"/><stop offset="1" stop-color="#ffa030" stop-opacity="0"/></radialGradient></defs><circle cx="22" cy="42" r="58" fill="url(#${id})"/>` : ''}<image href="parts/chochin_${!on ? 'off' : red ? 'red' : 'on'}.png" x="-3" y="-14" width="50" height="96"/>${ch.map((c, i) => `<text x="22" y="${y0 + i * sp + fs * .36}" text-anchor="middle" font-size="${fs}" font-weight="900" fill="${!on ? '#b9b2a6' : red ? '#fff4e0' : '#2a1206'}">${c}</text>`).join('')}`; }
// v954（ダルマさん 2027-01-01 23:44「芹沢たちがどこにいるかがわかりにくくしている？」→ 23:46「い」・見本い）：大坂の力士乱闘だけ、住吉楼（茶屋三）の軒に店の名の提灯。両方の側に見える。中のどこにいるかは出さない
const sumiSVG = fl => G.st.kind === 'rikishi' && fl === 4 ? `<g class="sumi" pointer-events="none" transform="translate(630 1070) scale(.62) translate(-22 -36)">${chLamp('住吉楼', 1, 0)}</g>` : '';
const chNow = st => (G.playFrame && G.playFrame.ch) || st.ch;
function chSVG(fl) { const st = G.st; if (!st || !st.ch || fl !== 4) return ''; const C = chNow(st);
  return [['tosa', '名張屋', 790, 1373], ['mima', '小鉄', 373, 1654]].map(([sd, nm, x, y]) => { const n = C[sd] || 0, own = n < 2, red = (sd === 'mima') === own; return `<g class="chlamp" pointer-events="none" transform="translate(${x} ${y}) scale(1.55) translate(-22 -36)">${chLamp(own ? nm : sd === 'tosa' ? '小鉄' : '名張屋', n !== 1, red)}</g>`; }).join(''); }
// v830：戸の灯り・文箱（ダルマさん 2026-12-29）。自分の側が知っていることだけを出す
const snNow = () => { const S = G.st.sn, F = G.playFrame && G.playFrame.sn; return F ? Object.assign({}, S, F) : S; };
const snWait = u => { const S = G.st.sn, F = G.playFrame && G.playFrame.sn; return !!S && u.side === 'tosa' && (!!u.hid || !!F && (u.short === 'お蝶' && (F.help || 0) < 1 || u.short === '子分' && (F.help || 0) < 2)); };
const EXC_FL = { keigo: 20, dochu: 7, hikeshi: 4, kadowakashi: 3 }; // v915：出口が st.exitC で決まる場面と、その盤の階（「脱出」の印。前は出ていなかった。新しい場面で exitC を使うときは、ここに足す）
function snGateMk(i) { const S = snNow(), nm = E.HXI[9][i].name === '裏木戸の外' ? '裏' : '表', k = S.kd && S.kd[G.me]; return k ? (S.door === nm ? '脱出' : '閉') : G.me === 'tosa' && S.got ? '？' : '閉'; }
function snLampSVG() { const S = snNow(); if (!S.kd || !S.kd[G.me]) return ''; return [['裏', 556, 112], ['表', 222, 1662]].map(([nm, x, y]) => { const on = S.door === nm; return `<g class="snlamp" pointer-events="none">${on ? `<defs><radialGradient id="sng"><stop offset="0" stop-color="#ffd070" stop-opacity=".9"/><stop offset=".35" stop-color="#ffae40" stop-opacity=".45"/><stop offset="1" stop-color="#ff9020" stop-opacity="0"/></radialGradient></defs><ellipse cx="${x - 12}" cy="${y + (nm === '裏' ? 34 : -10)}" rx="118" ry="94" fill="url(#sng)"/>` : ''}<g transform="translate(${x} ${y}) scale(.72) translate(-22 -36)">${chLamp('', on, false, true)}</g></g>`; }).join(''); }
function snBoxSVG(fl) { const S = snNow(), me = G.me === 'tosa', dk = snDark(); let h = '';
  const box = (b, op) => { const [x, y] = E.snXY(b), W = op ? 46 : 33, H = op ? 27.6 : 23; h += `<rect x="${x - W / 2 + 1.5}" y="${y - H / 2 + 2.5}" width="${W}" height="${H}" rx="2" fill="#05080f" opacity="${op ? .35 : .6}" filter="url(#fbs)"/><image href="parts/fubako${op ? '_kara' : ''}.png" x="${x - W / 2}" y="${y - H / 2}" width="${W}" height="${H}"${dk ? ' filter="url(#fbt)"' : ''}/>`; };
  E.snCand().forEach((C, k) => { const b = S.box[k], op = me && !!((G.playFrame && G.playFrame.sn && G.playFrame.sn.op ? G.playFrame.sn.op[k] : b.op)); if (!me || S.bk[k]) { if (b.fl === fl) box(b, op); if (!me) return; } if (!S.got) C.forEach((c, j) => { if (c.fl === fl && !S.pk[k][j]) h += `<circle cx="${E.snXY(c)[0]}" cy="${E.snXY(c)[1]}" r="17" fill="#141a26" fill-opacity=".85" stroke="#e3b341" stroke-width="2.3"/><text x="${E.snXY(c)[0]}" y="${E.snXY(c)[1] + 8.4}" text-anchor="middle" font-size="24" font-weight="900" fill="#ffd27a">？</text>`; }); });
  return h ? `<g pointer-events="none"><defs><filter id="fbs" x="-40%" y="-40%" width="180%" height="190%"><feGaussianBlur stdDeviation="1.6"/></filter><filter id="fbt" color-interpolation-filters="sRGB"><feColorMatrix values=".80 0 0 0 0  0 .78 0 0 .015  0 0 .90 0 .04  0 0 0 1 0"/></filter></defs>${h}</g>` : ''; }
// ---- v835：三人の用心棒の罠（ダルマさん 2026-12-29。置く画面は見本ア＝絵で置く・tools/wana_mihon.py） ----
const WN_UI = { dobu: ['どぶ板', 'どぶ', 33.5, 50], nawa: ['井戸の縄', '路地・井戸', 36, 34.4], yuka: ['落とし床', '家の中', 35, 33.2], maki: ['薪の山', '路地の壁', 40, 36], to: ['倒れる戸', '家の戸', 28, 37], nezu: ['大鼠取り', '米びつ', 34, 33] }, WN_C = { kin: ['金', '#ffd34d'], kara: ['空', '#cfc8ba'], nezu: ['鼠', '#d8dde3'] };
// v891：押し借り（近江屋の一階）の罠の名と絵。薪の代わりに醤油樽
const WN_SZU = { nawa: ['仕掛け縄', '土間・庭', 36, 34.4], yuka: ['落とし床', '家の中・蔵', 35, 33.2], maki: ['樽の山', '壁ぎわ', 42, 37], to: ['倒れる戸', '家の中の戸', 28, 37] }, isSz = () => !!(G && G.st && G.st.wn && G.st.wn.k === 'sz'), wnU = k => isSz() && WN_SZU[k] || WN_UI[k], wnPic = k => k === 'maki' && isSz() ? 'wana_taru' : 'wana_' + k;
const wnImg = (n, w, h, f = 1) => `<image href="parts/${n}.png" x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}"${f ? ' filter="url(#wnt)"' : ''}/>`;
const WN_SZ = .65; // v849（ダルマさん 2026-12-29 20:17「ウ」）：盤の罠は、どぶ板のほかを65%に。点線と暗い丸はなくし、もう働いた罠は薄くする（崩れた薪は濃いまま、大きさは v850 で山と同じに）
// v916（ダルマさん 2026-12-31 20:55「樽が壁に食い込んでいる」）：樽の山は、壁の掛かる側から離して描く。左か右の3辺がみな行き止まりのマスは、半分が壁の下（戸も壁と同じに見る）。罠のマスは変えない
const wnOff = (k, i) => { if (k !== 'maki' || !isSz()) return [0, 0]; const DK = new Set(E.wnDoors().flatMap(D => D.k)), B = [0, 1, 2, 3, 4, 5].map(d => { const t = E.stepTo(E.WN_FL, i, d); return !t || DK.has(`${t[0]}:${Math.min(i, t[1])}:${Math.max(i, t[1])}`); }), L = B[2] && B[3] && B[4], R = B[0] && B[1] && B[5]; return [L && !R ? 16 : R && !L ? -16 : B[3] && !B[0] ? 3 : B[0] && !B[3] ? -3 : 0, B[4] && B[5] && !(B[1] && B[2]) ? 5 : B[1] && B[2] && !(B[4] && B[5]) ? -5 : 0]; };
const wnZ = k => k === 'dobu' ? 1 : k === 'maki' && isSz() ? .7 : WN_SZ;
// どぶ板の罠は、溝のまん中へ。長屋の溝は、井戸端（縦）→横→木戸の路地（縦）
const wnDobu = i => { const q = i % E.COLS, r = Math.floor(i / E.COLS), x = r > 25 || r === 25 && q <= 10 ? 409.5 : r === 25 && q < 15 ? E.cx(i) : 589.5; return `translate(${x} ${E.cy(i)})${r === 25 && q > 10 && q < 15 ? ' rotate(90)' : ''}`; }, wnDX = i => +wnDobu(i).slice(10).split(' ')[0];
const wnFlat = k => k !== 'dobu' && k !== 'yuka'; // v836：どぶ板は溝のまん中へ。床と溝の罠には影を付けない（ダルマさん 2026-12-29「浮いてる」）
const wnCan = () => G.phase === 'setup' && G.st.wn && G.me === 'tosa' && (!G.coop || mineU(G.st.units[0])); // 協力では、戸面を受け持つ人が罠を決める
const wnOn = () => wnCan() && !!G.wnMode;
function wnMode(v) { G.wnMode = v; G.pick = false; if (v && !E.wnUse(G.st.wn).includes(G.wnSel)) G.wnSel = E.wnUse(G.st.wn)[0]; G.msg = null; G.wnTip = null; render(); }
// v864（ダルマさん 2026-12-30 08:46「実施」・見本イ・入れ替え式）：罠は6つのうち4つ。使わない罠を押すと、いま選んでいる罠と入れ替わる（いつも4つ）
function wnPick(k) { const t = wnSwap(k); G.wnSel = k; G.wnTip = k; const h = k === 'nezu' ? '大鼠取りは米びつに入れます。盤の米びつをタップすると、中身が次の家と入れ替わります' : ''; G.msg = t ? `<b>${wnU(t)[0]}</b>を外して、<b>${wnU(k)[0]}</b>を仕掛けました。${h || '光っている所をタップすると、そこへ移ります。'}` : h || null; render(); if (t) preSend(); }
function wnSwap(k) { const S = G.st.wn, U = E.wnUse(S); if (U.includes(k)) return null; const o = U.includes(G.wnSel) ? G.wnSel : U[0], p = E.wnGet(S), Z = E.wnZones(), A = G.wnAt || (G.wnAt = {});
  if (o === 'nezu') p.c[p.c.indexOf('nezu')] = 'kara'; else { A[o] = p.t[o]; delete p.t[o]; } /* 外した罠の場所は覚えておき、戻したときに使う */
  if (k === 'nezu') p.c[p.c.indexOf('kara')] = 'nezu'; else { const w = A[k] ?? S.df[k], ng = new Set(['dobu', 'nawa', 'yuka', 'maki'].map(q => p.t[q])); p.t[k] = k === 'to' || !ng.has(w) ? w : Z[k].filter(i => !ng.has(i)).sort((a, b) => E.dist(a, w) - E.dist(b, w) || a - b)[0]; }
  return E.wnSet(G.st, p) ? o : null; }
function wnReset() { E.wnSet(G.st, G.wn0); G.wnAt = {}; G.wnSel = E.wnUse(G.st.wn)[0]; G.wnTip = null; G.msg = null; render(); preSend(); }
function wnTurnBox(k) { const p = E.wnGet(G.st.wn), j = p.c.includes('nezu') || p.c[k] === 'kin' ? (k + 1) % 3 : p.c.indexOf('kin') /* 空が2つのときは、押した家へ金を移す */; [p.c[k], p.c[j]] = [p.c[j], p.c[k]]; E.wnSet(G.st, p); render(); preSend(); }
const wnDoorAt = i => { const D = E.wnDoors(); let b = -1, bd = 1e9; D.forEach((d, n) => { const q = Math.hypot(d.x - E.cx(i), d.y - E.cy(i)); if (q < bd) { bd = q; b = n; } }); return bd < 48 ? b : -1; };
function wnTap(i) { const S = G.st.wn, bx = S.box.findIndex(b => b.i === i); if (bx >= 0) { G.wnTip = null; return wnTurnBox(bx); } const p = E.wnGet(S), Z = E.wnZones(), k = G.wnSel;
  const near = E.wnZones().to.includes(p.t.to) && wnDoorAt(i) === p.t.to && k !== 'to' ? 'to' : null, on = ['dobu', 'nawa', 'yuka', 'maki'].find(q => p.t[q] === i) || (near && !(Z[k] || []).includes(i) ? near : null); if (on && on !== k) return wnPick(on); /* 置いてある罠をタップすると、その罠を選ぶ */
  if (k === 'nezu') { flashMsg('盤の米びつをタップしてください'); return; } const v = k === 'to' ? wnDoorAt(i) : i; if (!Z[k].includes(v)) { flashMsg(`${wnU(k)[0]}は「${wnU(k)[1]}」に置きます（光っている所をタップ）`); return; }
  p.t[k] = v; if (!E.wnSet(G.st, p)) { flashMsg(isSz() ? 'ほかの罠から、4マス以上離して置きます' : 'そこには、ほかの罠があります'); return; } G.msg = null; G.wnTip = null; render(); preSend(); }
const wnNow = () => { const S = G.st.wn, F = G.playFrame && G.playFrame.wn, o = F ? Object.assign({}, S, F, { dn: F.dn, opn: F.op }) : Object.assign({}, S, { dn: Object.fromEntries(Object.keys(S.tr).map(k => [k, S.tr[k].dn])), opn: S.box.map(b => b.op) }); return S.k !== 'sz' && !G.st.over ? Object.assign(o, E.wnSide(o, G.me)) : o; }; // v904：浪人の側には、見えていない間、だれが金を持っているか・拾われたことを出さない
// v843・v903：長屋の夜（見本イ）。罠と米びつも、置いた所の灯りに合わせて暗くする（0＝灯りなし〜4＝灯りのそば）。盤の座標で、灯り［x, y, 広さ, 光の出ない部屋の外わく］と、家。tools/nagaya2_plan.py の LAMP・ANDON から作った物なので、灯りを動かしたら直す
const WN_LAMP = [[76, 1154, 74], [634, 1154, 74], [932, 1154, 74], [370, 961, 74], [809, 1213, 74], [480, 574, 74], [446, 775, 74], [773, 568, 74], [942, 152, 74], [456, 370, 74], [453, 225, 96, [428, 200, 572, 356]], [53, 537, 96, [32, 449, 176, 605]], [50, 886, 96, [32, 855, 176, 979]], [824, 942, 96, [752, 917, 1112, 1073]], [1040, 942, 96, [752, 917, 1112, 1073]], [770, 225, 96, [752, 200, 896, 325]], [338, 537, 96, [320, 449, 464, 605]], [958, 590, 52]], WN_BLD = [[32, 449, 464, 761], [104, 200, 392, 356], [428, 200, 716, 356], [752, 200, 968, 387], [1040, 294, 1112, 387], [32, 855, 356, 1135], [464, 917, 680, 1135], [752, 636, 1112, 1135]];
function wnLum(x, y) { if (isSz()) return 2; const inn = b => x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]; let m = 0; for (const [a, b, r, z] of WN_LAMP) { if (z ? !inn(z) : WN_BLD.some(inn)) continue; m = Math.max(m, Math.min(1, 1.25 * Math.exp(-((x - a) ** 2 + (y - b) ** 2) / (r * r)))); } return Math.round(m * 4); }
const wnLit = (x, y, h) => { const n = wnLum(x, y); return n >= 4 ? h : `<g filter="url(#wnl${n})">${h}</g>`; };
const wnLitDefs = () => [0, 1, 2, 3].map(n => { const t = n / 4, f = v => (v + (1 - v) * t).toFixed(2); return `<filter id="wnl${n}" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feColorMatrix values="${f(.56)} 0 0 0 0 0 ${f(.7)} 0 0 0 0 0 ${f(.84)} 0 0 0 0 0 1 0"/></filter>`; }).join('');
function wnSVG(fl) { const st = G.st, S = st.wn; if (!S || fl !== E.WN_FL) return ''; const Q = wnNow(), own = G.me === 'tosa' || !!st.over, on = wnOn(), D = E.wnDoors(), at = i => `translate(${E.cx(i)} ${E.cy(i)})`; let h = '<defs><filter id="wnt" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feMorphology in="SourceAlpha" operator="dilate" radius=".5" result="a"/><feGaussianBlur in="a" stdDeviation="1.1" result="s"/><feFlood flood-color="#0b0703" flood-opacity=".6"/><feComposite in2="s" operator="in" result="k"/><feColorMatrix in="SourceGraphic" values=".95 0 0 0 0 0 .94 0 0 0 0 0 .93 0 0 0 0 0 1 0" result="g"/><feMerge><feMergeNode in="k"/><feMergeNode in="g"/></feMerge></filter>' + wnLitDefs() + '</defs>';
  if (on && G.wnSel !== 'nezu') for (const v of E.wnZones()[G.wnSel]) { if (isSz() && !E.szFar(E.wnGet(S).t, G.wnSel, v)) continue; const [x, y] = G.wnSel === 'to' ? [D[v].x, D[v].y] : [G.wnSel === 'dobu' ? wnDX(v) : E.cx(v), E.cy(v)]; h += `<circle cx="${x}" cy="${y}" r="13" fill="#ffd34d" opacity=".3"/>`; }
  S.box.forEach((b, k) => { const op = Q.opn[k], c = WN_C[b.c], n = op ? b.c === 'nezu' ? 'wana_nezu' : 'komebitsu_kara' : own && b.c === 'nezu' ? 'wana_nezu' : 'komebitsu', big = n !== 'komebitsu'; h += `<g transform="${at(b.i)}">${on && G.wnSel === 'nezu' ? '<circle r="22" fill="#ffd34d" opacity=".35"/>' : ''}${wnLit(E.cx(b.i), E.cy(b.i), n === 'wana_nezu' ? `<g opacity="${op ? .5 : 1}">${wnImg(n, 34 * WN_SZ, 33 * WN_SZ)}</g>` : wnImg(n, 34, big ? 33 : 26.3))}${own && !op && c ? `<circle cx="15" cy="-14" r="9" fill="${c[1]}" stroke="#1a120a" stroke-width="1.4"/><text x="15" y="-10" text-anchor="middle" font-size="11.5" font-weight="900" fill="#1a120a">${c[0]}</text>` : ''}</g>`; });
  for (const k of ['maki', 'dobu', 'nawa', 'yuka', 'to']) { const t = S.tr[k]; if (!t || !(own || Q.dn[k])) continue; const u = wnU(k), sel = on && G.wnSel === k, d = Q.dn[k], z = wnZ(k), pos = k === 'to' ? `translate(${D[t.n].x} ${D[t.n].y})` : k === 'dobu' ? wnDobu(t.i) : `${at(t.i)} translate(${wnOff(k, t.i)})`;
    if (k === 'maki' && d) { E.wnFall(t.i).forEach((i, n) => { h += `<g transform="${at(i)} translate(${wnOff('maki', i)}) rotate(${[20, -35, 70][n]}) scale(.86)">${wnLit(E.cx(i), E.cy(i), wnImg(wnPic('maki'), wnU('maki')[2] * wnZ('maki') / .86, wnU('maki')[3] * wnZ('maki') / .86))}</g>`; }); continue; }
    h += `<g transform="${pos}">${sel ? '<circle r="25" fill="#ffd34d" opacity=".4"/>' : ''}${wnLit(k === 'to' ? D[t.n].x : k === 'dobu' ? wnDX(t.i) : E.cx(t.i), k === 'to' ? D[t.n].y : E.cy(t.i), `<g opacity="${d ? .5 : 1}">${wnImg(wnPic(k), u[2] * z, u[3] * z, wnFlat(k))}</g>`)}</g>`; }
  if (wnFallOn()) h += wnFallSVG(S.tr.maki.i);
  if (Q.at != null) h += `<g transform="${at(Q.at)}"><circle r="11" fill="#ffd34d" stroke="#1a120a" stroke-width="2"/><text y="5" text-anchor="middle" font-size="14" font-weight="900" fill="#1a120a">金</text></g>`;
  const E1 = (G.playFrame && G.playFrame.ev || []).find(e => e.kind === 'wana'); if (E1) h += `<g transform="${E1.d.k === 'to' ? `translate(${D[S.tr.to.n].x} ${D[S.tr.to.n].y})` : E1.d.k === 'dobu' ? wnDobu(E1.d.i) : at(E1.d.i)}"><path d="M0 -38L8 -20L27 -28L19 -9L39 0L19 8L27 27L8 19L0 38L-8 19L-27 27L-19 8L-39 0L-19 -9L-27 -28L-8 -20Z" fill="#ffd34d" stroke="#a3201a" stroke-width="3" opacity=".92"/>${wnImg(E1.d.k === 'nezu' ? 'wana_nezu' : wnPic(E1.d.k), wnU(E1.d.k)[2], wnU(E1.d.k)[3])}</g>`;
  return `<g pointer-events="none">${h}</g>`; }
// v837：罠の解説の小さな窓（ダルマさん 2026-12-29 16:18「実施」・見本ウ＝盤の下に絵といっしょに）
const WN_TIP = { dobu: ['踏んだとき', '胆−1・遅れ1'], nawa: ['踏んだとき', '宙づり。仲間がすぐそばに来るか、4手たつまで動けない'], yuka: ['踏んだとき', '遅れ2'], nezu: ['浪人が「探す」で米びつを開けたとき', '遅れ2'], maki: ['用心棒が4マス以内から「縄を引く」を使ったとき', '3マスに崩れる。そこにいる人は胆−2・遅れ1'], to: ['戸を開けたとき', '遅れ2'] };
// 盤のその場所に、自分の側から見える罠があるか（x・y は盤の座標）
function wnTrapAt(x, y) { const S = G.st.wn, own = G.me === 'tosa' || !!G.st.over, D = E.wnDoors(), near = (a, b, r) => Math.hypot(a - x, b - y) <= r; for (const k of ['maki', 'dobu', 'nawa', 'yuka', 'to']) { const t = S.tr[k]; if (!t || !(own || t.dn)) continue; if (k === 'to' ? near(D[t.n].x, D[t.n].y, 17) : k === 'maki' && t.dn ? E.wnFall(t.i).some(i => near(E.cx(i), E.cy(i), 18)) : near(k === 'dobu' ? wnDX(t.i) : E.cx(t.i) + wnOff(k, t.i)[0], E.cy(t.i) + wnOff(k, t.i)[1], 19)) return k; }
  const b = S.box.find(b => near(E.cx(b.i), E.cy(b.i), 19)); return b && b.c === 'nezu' && (own || b.op) ? 'nezu' : null; }
function wnTipDraw() { const q = document.getElementById('wntip'), k = G && G.st && G.st.wn && G.wnTip, ti = $('#title'), ok = k && !G.playFrame && (G.phase === 'plan' || wnOn()) && !(ti && getComputedStyle(ti).display !== 'none'); if (!ok) { if (q) q.remove(); return; }
  const S = G.st.wn, u = wnU(k), dn = k === 'nezu' ? S.box.some(b => b.c === 'nezu' && b.op) : S.tr[k] && S.tr[k].dn, d = q || document.body.appendChild(document.createElement('div')); d.id = 'wntip'; d.onclick = () => { G.wnTip = null; wnTipDraw(); };
  d.innerHTML = `<svg viewBox="-23 -23 46 46" width="56" height="56">${wnImg(wnPic(k), u[2] * .85, u[3] * .85, 0)}</svg><div><b>${u[0]}</b>${dn ? '<em>もう働いた</em>' : ''}<p><i>働く</i><span>${WN_TIP[k][0]}</span></p><p><i>効き目</i><span>${WN_TIP[k][1]}</span></p></div><u>×</u>`;
  const r = $('#boardwrap').getBoundingClientRect(), pn = $('#panel'), pr = pn && !document.body.classList.contains('pclosed') ? pn.getBoundingClientRect() : null, R = pr && pr.width && pr.left > r.left + 100 && pr.height > r.height * .6 ? Math.min(r.right, pr.left) : r.right, g = document.querySelector('.goalbar:not(.inbar)'), gt = g ? g.getBoundingClientRect() : null, bot = gt && gt.height && gt.top > r.top + r.height * .5 ? Math.min(r.bottom, gt.top) : r.bottom, w = Math.min(340, R - r.left - 12);
  Object.assign(d.style, { width: w + 'px', left: (r.left + R - w) / 2 + 'px', bottom: innerHeight - bot + 8 + 'px' }); }
{ const _r = render; render = function () { _r(); try { wnTipDraw(); } catch (e) {} }; }
window.addEventListener('resize', () => setTimeout(() => { try { wnTipDraw(); } catch (e) {} }, 90));
// v836：薪が崩れる3マスと、縄を引ける4マス以内（v840 で墨と生成りの色に）。用心棒の側だけに見せる
function wnFallSVG(m) { const F = E.wnFall(m), O = outline([...Array(E.N).keys()].filter(i => E.inFl(E.WN_FL, i) && E.dist(i, m) <= 4)); return `<path d="${O}" fill="none" stroke="#14100b" stroke-width="3.6" opacity=".45"/><path d="${O}" fill="none" stroke="#d9c9a3" stroke-width="1.4"/>` + F.map(i => `<path d="${hexPath(i, .96)}" fill="#15100c" fill-opacity=".42" stroke="#d9c9a3" stroke-width="2"/>`).join(''); }
const wnFallOn = () => { const st = G.st, S = st && st.wn; return !!(S && G.me === 'tosa' && !st.over && S.tr.maki && !S.tr.maki.dn && !G.playFrame && (wnOn() ? G.wnSel === 'maki' : G.phase === 'plan' && st.units.some(u => u.side === 'tosa' && !u.out && (G.plans[u.id] || []).some(a => a.c === 'hiku')))); };
const wnFallTop = () => { if (!wnFallOn()) return ''; const S = G.st.wn, F = E.wnFall(S.tr.maki.i), x = E.cx(S.tr.maki.i), y = Math.min(...F.map(i => E.cy(i))) - 31;
  return `<g pointer-events="none">${F.map(i => `<path d="${hexPath(i, .98)}" fill="none" stroke="#d9c9a3" stroke-width="2"/>`).join('')}<rect x="${x - 46}" y="${y - 13}" width="92" height="23" rx="11" fill="#1f1813" stroke="#d9c9a3" stroke-width="1.4"/><text x="${x}" y="${y + 4}" text-anchor="middle" font-size="13.5" font-weight="900" fill="#f1e6cd">ここに崩れる</text></g>`; };
function wnSetupHTML() { const S = G.st.wn, U = E.wnUse(S), B = on => ['dobu', 'nawa', 'yuka', 'nezu', 'maki', 'to'].filter(k => U.includes(k) === on).map(k => `<button class="wntr ${G.wnSel === k ? 'on' : ''}${on ? '' : ' off'}" onclick="wnPick('${k}')"><svg viewBox="-23 -23 46 46" width="34" height="34">${wnImg(wnPic(k), wnU(k)[2], wnU(k)[3], 0)}</svg><span><b>${wnU(k)[0]}</b><small>${wnU(k)[1]}</small></span></button>`).join(''); return `<div class="wnhd">仕掛ける罠<i>${U.length}／${isSz() ? 4 : E.WN_N}</i></div><div class="wntg">${B(true)}</div>${isSz() ? '' : `<div class="wnhd">使わない罠</div><div class="wntg">${B(false)}</div>`}
${isSz() ? '' : `<div class="wnbx"><b>米びつの中身</b><div>${S.box.map((b, k) => `<button onclick="wnTurnBox(${k})">${b.nm}<i style="background:${WN_C[b.c][1]}">${WN_C[b.c][0]}</i></button>`).join('')}</div><small>${U.includes('nezu') ? 'タップすると、次の家と中身が入れ替わる' : 'タップすると、金の場所が変わる'}</small></div>`}
    <div class="inkbtns"><button onclick="wnReset()">罠を最初の場所に戻す</button></div>`; }
function snRing(fl) { const st = G.st; if (!st.sn) return ''; const nz = st.sn.nz && st.sn.nz.fl === fl && G.phase === 'plan' ? `<g pointer-events="none" transform="translate(${E.cx(st.sn.nz.i)} ${E.cy(st.sn.nz.i)})"><g transform="scale(.6)"><rect x="-21" y="-11" width="42" height="22" rx="11" fill="#14100b" stroke="#f0c75e" stroke-width="1.4"/><text y="4.6" text-anchor="middle" font-size="13" font-weight="800" fill="#f0c75e">物音</text></g></g>` : ''; return nz + snStoneSVG(fl); } // v969：音の輪は、どの場面も下のバーの「足音」へ
// 小石の落ちる所と、音の届く輪（計画に「小石」があるとき）
// v880：投げる所を選んでいるあいだ（G.stn）、投げられるマスが薄く光る。押すとそこに決まる。札の下の座標を押すと、選び直せる
const stnOn = () => { const S = G.stn, a = S && S.id === G.sel && S.t === G.st.turn && G.phase === 'plan' && G.tapMode !== 'los' ? (G.plans[S.id] || [])[S.j] : null; return a && (a.c === 'koishi' || a.c === 'hikizu') ? S : null; };
// v883：引きずる。下がれる2マス（左後ろ・右後ろ）のうち、置ける方が光る
const hkOpts = (u, P, j) => ['l', 'r'].map(s => { const a = Object.assign({}, P[j], { s }), pre = P.slice(0, j); if (!E.canAdd(G.st, u, pre, a)) return null; const e = E.applyPlan(G.st, u, pre.concat([a])); return { s, i: e.i, fl: e.fl, e }; }).filter(Boolean);
const hkCard = u => { const a = { c: 'hikizu', s: 'l' }; if (u.name === '戸面雁之助') a.q = 1; const P = G.plans[u.id] || []; if (!E.canAdd(G.st, u, P, a) && E.canAdd(G.st, u, P, Object.assign({}, a, { s: 'r' }))) a.s = 'r'; return a; };
const stnAt = (id, j) => { const u = G.st.units[id], P = G.plans[id] || [], s = E.applyPlan(G.st, u, P, j); if (P[j].c === 'hikizu') { const O = hkOpts(u, P, j), c = O.find(o => o.s === P[j].s); return { fl: s.fl, L: O.map(o => o.i), at: c ? c.i : -1, O }; } return { fl: s.fl, L: E.snStones(G.st, u, s), at: E.snStone(G.st, u, s, P[j].at) }; };
function stnTap(fl, i) { const S = stnOn(); if (!S) return false; const q = stnAt(S.id, S.j); if (q.fl !== fl || !q.L.includes(i)) return false; if (q.O) { const P = G.plans[S.id], u = G.st.units[S.id]; P[S.j] = Object.assign({}, P[S.j], { s: q.O.find(o => o.i === i).s }); while (P.length > S.j + 1 && E.applyPlan(G.st, u, P).ok === false) P.pop(); /* 向きを変えて続かなくなった札は外す */ } else G.plans[S.id][S.j] = Object.assign({}, G.plans[S.id][S.j], { at: i }); G.stn = null; render(); return true; }
function stnOpen(j) { G.stn = stnOn() ? null : { id: G.sel, j, t: G.st.turn }; G.pick = true; if (G.stn) G.floor = stnAt(G.sel, j).fl; render(); }
const stnTag = (u, a, j) => { if (a.c !== 'koishi' && a.c !== 'hikizu') return ''; const at = stnAt(u.id, j).at; return at < 0 ? '' : `<span class="aimt" onclick="event.stopPropagation();stnOpen(${j})">${E.idOf(at)}</span>`; };
const stnRow = () => { const S = stnOn(); return S ? `<div class="aimr stnr"><span>光るマスを押すと、${G.plans[S.id][S.j].c === 'hikizu' ? 'そちらへ引きずる' : 'そこへ投げる'}</span></div>` : ''; };
function snStoneSVG(fl) { const st = G.st, u = st.units[G.sel]; if (G.me !== 'tosa' || G.phase !== 'plan' || !G.pick || !u || u.out || u.side !== 'tosa') return ''; const P = G.plans[u.id] || []; let h = ''; P.forEach((a, k) => { if (a.c === 'hikizu') { const e = E.applyPlan(st, u, P, k + 1), S = stnOn(); if (e.fl !== fl) return; if (S && S.j === k) h += `<g pointer-events="none">${stnAt(u.id, k).L.map(i => `<path d="${hexPath(i, .9)}" fill="#d9c9a3" fill-opacity=".34" stroke="#d9c9a3" stroke-width="1.6"/>`).join('')}</g>`; if (!P.slice(k + 1).some(x => x.c === 'hikizu')) for (const v of Object.values(e.bd || {})) { const i = v % E.N; h += `<g pointer-events="none" transform="translate(${E.cx(i)} ${E.cy(i)})"><circle r="11" fill="#15100c" fill-opacity=".8" stroke="#d9c9a3" stroke-width="1.4" stroke-dasharray="3 2.5"/><text y="4.8" text-anchor="middle" font-size="13" font-weight="900" fill="#d9c9a3">倒</text></g>`; } return; } if (a.c !== 'koishi') return; const s = E.applyPlan(st, u, P, k), j = E.snStone(st, u, s, a.at); if (j < 0 || s.fl !== fl) return; const S = stnOn(); if (S && S.j === k) h += `<g pointer-events="none">${E.snStones(st, u, s).map(i => `<path d="${hexPath(i, .9)}" fill="#d9c9a3" fill-opacity=".3" stroke="#d9c9a3" stroke-opacity=".9" stroke-width="1.3"/>`).join('')}</g>`; const x = E.cx(j), y = E.cy(j);
    h += `<g pointer-events="none"><circle cx="${x}" cy="${y}" r="${(E.STONE_R(st) + .5) * 36}" fill="#ffd257" fill-opacity=".04" stroke="#ffd257" stroke-width="2.4" stroke-dasharray="4 9"/><path d="${hexPath(j, .92)}" fill="#ffd257" fill-opacity=".45" stroke="#ffd257" stroke-width="2.4"/><text x="${x}" y="${y + 6}" text-anchor="middle" font-size="17" font-weight="900" fill="#14100b">石</text></g>`; }); return h; }
// v969（ダルマさん 2027-01-02 17:37〜17:44「ok」・見本イ）：下のバーの「足音」。選んでいる味方の、並べた札の音が敵に届く範囲。塗りと実線＝場所まで、点線＝気配だけ。敵の居場所や、実際に聞かれたかは出さない
// v979（ダルマさん 2027-01-02 23:29・23:32「あ OK」・見本あ）：下のバーの「灯り」。灯りの届くマスを、うすく塗って囲む。灯りの決まりのある場面だけ（本間精一郎暗殺・勝海舟の警護）。再生中は隠れ、次の巡もつけたまま
const AKA_FL = { honma: 4, keigo: 20 }, akaSet = () => { const k = G.st && G.st.kind; return k in AKA_FL ? (k === 'keigo' ? E.kgFixed : E.hmFixed)() : null; }, AKA_C = {};
function akaSVG(fl) { const st = G.st, S = G.akaOn && ['plan', 'setup'].includes(G.phase) && !st.over && fl === AKA_FL[st.kind] ? akaSet() : null; if (!S) return ''; return AKA_C[st.kind] = AKA_C[st.kind] || `<g class="aka" pointer-events="none"><path d="${[...S].map(i => hexPath(i)).join('')}" fill="#f3b45c" fill-opacity=".2"/><path d="${outline([...S])}" fill="none" stroke="#f3c37c" stroke-width="1.2"/></g>`; }
function otoSVG(fl) { const st = G.st, u = st.units[G.sel]; if (!G.otoOn || !['plan', 'setup'].includes(G.phase) || st.over || !u || u.out || u.i < 0 || !myU(u) || G.phase === 'plan' && !G.pick) return '';
  const V = E.visibleTo(st, G.me), P = G.plans[u.id] || [], A = E.noiseList(st, u, P, w => w.side !== G.me && !V.has(w.id)), L = A.filter(a => a.fl === fl), k = Math.max(.75, Math.min(2, 1 / (G.zoom || 1)));
  const lab = (t, x, y) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${k.toFixed(2)})"><rect x="${-t.length * 6.4 - 7}" y="-10" width="${t.length * 12.8 + 14}" height="20" rx="4" fill="#15100c" fill-opacity=".88" stroke="#d9c9a3" stroke-width=".8"/><text y="4.4" text-anchor="middle" font-size="12.5" font-weight="700" fill="#efe2c2" font-family="'Noto Serif JP',serif">${t}</text></g>`;
  if (!A.length) return u.fl === fl ? `<g class="oto" pointer-events="none">${lab('音は出ない', E.cx(u.i), E.cy(u.i) + 30)}</g>` : ''; if (!L.length) return '';
  const H = (MAPDATA['f' + (fl + 1)] || MAPDATA.f1).hex, C = []; for (let i = 0; i < E.COLS * E.ROWS; i++) if (E.cx(i) > 0 && E.cy(i) > 0 && E.cx(i) < H.W && E.cy(i) < H.H) C.push(i);
  const all = L.some(a => a.n[1] >= 999), I = C.filter(i => L.some(a => E.dist(a.i, i) <= a.n[0])), O = C.filter(i => L.some(a => E.dist(a.i, i) <= a.n[1])), m = L.reduce((x, y) => y.n[1] > x.n[1] ? y : x), x = E.cx(m.i);
  const ys = Q => { const y = Q.filter(i => Math.abs(E.cx(i) - x) < 20).map(i => E.cy(i)); return [Math.min(...y), Math.max(...y)]; }, line = (Q, w, d) => { const o = outline(Q); return `<path d="${o}" fill="none" stroke="#15100c" stroke-width="${w + 1.4}" stroke-opacity=".7" stroke-linecap="round"/><path d="${o}" fill="none" stroke="#d9c9a3" stroke-width="${w}" stroke-linecap="round"${d ? ` stroke-dasharray="${d}"` : ''}/>`; };
  const yi = ys(I), yo = ys(O); return `<g class="oto" pointer-events="none">${all ? '' : line(O, 1.5, '8 6')}<path d="${I.map(i => hexPath(i)).join('')}" fill="#d9c9a3" fill-opacity=".15"/>${all ? '' : line(I, 1.5)}${lab(all ? m.n[2] + '・盤ぜんぶ' : m.n[2] + '・場所まで', x, all ? E.cy(m.i) - 34 : yi[0])}${all ? '' : lab('気配だけ', x, yo[1])}</g>`; }
function render() { if (G && G.st) E.setView(G.phase === 'play' || G.st.over ? null : G.me); /* v684：計画中は、自分の側が知っている戸だけで数える */ if (G && G.st && G.phase !== 'title') preDoors(); try { syncMini(); } catch (e) {} try { if (typeof LRN !== 'undefined' && G.st) { if (G.st.over) LRN.done(G.st); else if (G.phase === 'plan') LRN.tick(G.st); } } catch (e) {}
  if (G && G.st) E.useOpen(G.st);
  if (TIPC && G.phase !== 'plan') closeCardTip();
  if (MINI) { if (MINI.st !== G.st) closeMini(); else fillMini(); }
  const st = G.st, fl = G.floor, z = G.zoom;
  const vis = E.visibleTo(st, G.me);
  const frame = G.playFrame; // 解決の再生中はその時点の状態
  // v408：判定の最中（さいころ・手傷札がまだ）は、斬られた人の傷・倒れ・崩れを盤に出さない（振る前に結果が分かってしまうため）
  const pendT = frame && G.judge && G.jPrev && (nextDie() || (G.jq || []).length) ? new Set([...(nextDie() ? G.judge : []), ...(G.jq || []).flat()].filter(e => e.d && e.d.type === 'atk').map(e => e.d.tgt)) : null;
  const inJudge = new Set(frame && G.judge ? G.judge.flatMap(e => e.d ? [e.d.att, e.d.tgt] : []).filter(x => x != null) : []); // v670：いま斬り合っている二人は、いつも盤に出す
  const view = id => { if (!frame) return st.units[id]; const v = frame.units[id], p = pendT && pendT.has(id) && G.jPrev[id]; if (!p) return v;
    const o = Object.assign({}, v); for (const k of ['out', 'wounds', 'life', 'am', 'dm']) if (p[k] !== undefined) o[k] = p[k]; return o; };
  // 盤の絵（<image>）は描き直さずに残す。毎回作り直すと、iPad で絵の読み直しの間だけ盤が真っ黒になる（v173）
  const MAPSRC = (typeof meArtSrc === 'function' && meArtSrc(fl)) || (fl === 20 ? 'b23.jpg' : fl === 19 ? 'b22.jpg' : fl === 18 ? 'b21.jpg?v=717' : fl === 17 ? 'b20.jpg?v=717' : fl === 16 ? (snDark() ? 'b11n.jpg' : 'b11.jpg?v=690') : fl === 15 ? 'b19.jpg?v=613' : fl === 14 ? 'b18.jpg?v=669' : fl === 13 ? 'b17.jpg?v=669' : fl === 12 ? 'b10.jpg?v=671' : fl === 11 ? 'b16.jpg?v=847' : fl === 10 ? 'b9.jpg?v=671' : fl === 9 ? (snDark() ? 'b15n.jpg' : 'b15.jpg?v=690') : fl === 8 ? 'b14.jpg?v=334' : fl === 7 ? 'b13.jpg?v=331' : fl === 6 ? 'b12.jpg?v=426' : fl === 5 ? 'b6.jpg?v=323' : fl === 4 ? (st.kind === 'sanjo' || st.map === 'pontoyuki' ? 'b5y.jpg?v=659' : st.kind === 'aratame' ? 'b5t.jpg' : st.kind === 'honma' ? 'b5h.jpg' : 'b5.jpg?v=659') : fl === 3 ? 'b4.jpg?v=661' : fl === 2 ? 'b3.jpg?v=325' : fl ? 'b2.jpg?v=693' : 'b1.jpg?v=693'); // v268：編集した絵
  let s = '';
  if (G.phase !== 'plan' && G.phase !== 'setup') G.pick = false; // v676：巡のはじめは、だれも選んでいない
  s += sumiSVG(fl); // v954：住吉楼の提灯（駒の下）
  if (G.pick && G.phase === 'plan') s += reachSVG(fl); // v974（ダルマさん 2027-01-02 21:01「マスを表示させない」）：配置の間は、マス目と番号を出さない（灰色の枠だけ）
  s += partsSVG(st, fl); if (st.dc && fl === 7) s += dcLamp(); if (st.sn) s += snLight(fl); // v822（ダルマさん 22:36「ア」：マスごとに同じ濃さ）
  s += terrainSVG(st, fl, G.terrOn);
  if (G.terrOn) s += blockSVG(fl) + edgeSVG(st, fl);
  // v942（ダルマさん 2027-01-01 19:20〜19:24「実施」・見本イ−１）：駒を置ける範囲の線は若竹色（緑）・太さ2.2。襖・戸の印の下に描く（前はだいだい・3で、「戸」の字の上を通っていた）
  const dz = G.phase === 'setup' && !wnOn() && st.deploy && st.deploy[G.me] ? st.kk ? (G.pick && st.units[G.sel] && st.units[G.sel].side === G.me ? E.zoneFor(st, st.units[G.sel]) : st.deploy[G.me]) : st.deploy.kawa && G.me === 'mima' ? G.pick && st.units[G.sel] ? E.zoneFor(st, st.units[G.sel]) : st.deploy.mima.concat(st.deploy.kawa) : st.deploy.per ? [...new Set(st.units.filter(u => u.side === G.me && u.fl === fl && (!G.pick || u.id === G.sel)).flatMap(u => st.deploy.per[u.id]))] : st.deploy[G.me] : []; // v682：近江屋は駒ごと
  // v973（ダルマさん 2027-01-02 20:49〜20:54「1 OK」・見本ア）：線は灰色・太さ2。長屋は建物のまわりだけを囲む（かまど・樽・米びつなど、置けない家具のマスは囲まない）
  const dzo = dz.length && st.kind === 'sannin' && G.me === 'tosa' ? E.HXI[fl].map((h, i) => h && /^(tatami|doma|wood|engawa)$/.test(h.area) && E.cx(i) > 0 && E.cy(i) > 0 && E.cx(i) < MAPDATA['f' + (fl + 1)].hex.W && E.cy(i) < MAPDATA['f' + (fl + 1)].hex.H ? i : -1).filter(i => i >= 0) : dz;
  if (dz.length) s += masuSVG(fl, dz) + `<path d="${outline(dzo)}" fill="none" class="dzone" stroke="#b4b5ba" stroke-width="2" stroke-linecap="round" pointer-events="none"/>`;
  if (G.doorOn) s += doorSVG(fl);
  { let ex = ''; const hx = E.F[fl].hex; if (!['duel', 'brawl', 'karakuri'].includes(st.kind)) for (let i = 0; i < E.N; i++) if (E.inFl(fl, i) && (st.wn ? fl === E.WN_FL && st.exitC.includes(i) : st.sn ? fl === 9 && st.exitC.includes(i) : st.kind === 'honma' ? fl === 4 && E.honmaExit(i) : st.kind === 'aratame' ? false : EXC_FL[st.kind] != null ? fl === EXC_FL[st.kind] && st.exitC.includes(i) : E.isExit(fl, i))) { /* v581：本間の逃げ口（四条通・西の路地の端）にも出す */ /* v452：決闘・乱戦は脱出を使わないので出さない */
      const r = Math.floor(i / E.COLS), c = i % E.COLS, dd = /お堂/.test(E.HXI[fl][i].name) ? 270 : st.kind === 'dochu' ? 90 : st.kind === 'keigo' ? 270 : [[c, 180], [hx.cols - 1 - c, 0], [r, 270], [hx.rows - 1 - r, 90]].sort((a, b) => a[0] - b[0])[0][1], x = E.cx(i), y = E.cy(i); /* 矢印は、いちばん近い盤の端の向き。お堂の2マスは、どちらもお堂（上）へ */
      ex += `<path d="${hexPath(i, .9)}" fill="#120e0a" fill-opacity=".8" stroke="#e8c440" stroke-width=".8"/><text x="${x.toFixed(1)}" y="${(y - 2).toFixed(1)}">${st.kind === 'sakurada' ? '行先' : st.sn ? snGateMk(i) : st.wn && !isSz() ? '木戸' : st.kg ? '宿' : '脱出'}</text>`
        + `<path transform="translate(${x.toFixed(1)} ${(y + 8).toFixed(1)}) rotate(${dd})" d="M7 0 L2 -4.5 L2 -1.8 L-7 -1.8 L-7 1.8 L2 1.8 L2 4.5 Z" fill="#e8c440" stroke="#120e0a" stroke-width=".6"/>`; }
    if (ex) s += `<g pointer-events="none" fill="#e8c440" font-size="8.5" font-weight="700" font-family="'Noto Serif JP',serif" text-anchor="middle">${ex}</g>`; } /* v437：番外への脱出マス（黒に金、「脱出」と盤の外への矢印） */
  s += openSVG(st, fl);
  // 霧：味方の誰からも見えないマスは灰色（解決中はその場面の位置で）
  { const eyesAll = (frame ? st.units.map((u, k) => Object.assign({}, u, frame.units[k])) : st.units).filter(u => u.side === G.me && !u.out);
    const segE = G.losSeg && !frame && G.phase === 'plan' && st.units[G.sel] ? segState(st.units[G.sel], G.plans[G.sel] || [], G.losSeg) : null; // v458：計画のその手のときの場所から見える範囲
    const eyes = segE ? [segE] : G.losMode === 'one' && !frame ? [st.units[G.losWho ?? G.sel]] : eyesAll;
    const foe = eyes[0] && eyes[0].side !== G.me; // 敵の視界：その人に見えない所だけを暗くする
    // v927（ダルマさん 2027-01-01 12:42「い」・12:43「ok」・見本イ）：1人の視界（長押しの窓・下のバー・視界1〜4・敵）は、その人に見えるマスだけを生成りで塗って線で囲む。ほかは盤のまま（前は暗くして、味方の見ている所を半分の暗さで混ぜたので、分かりにくかった）
    const one = (segE || G.losMode === 'one') && !frame && !(G.phase === 'setup' && st.deploy); if (one) { const sv = []; for (let i = 0; i < E.N; i++) if (E.inFl(fl, i) && eyes.some(u => u && E.canSee(u, fl, i))) sv.push(i);
      if (sv.length) { const ol = outline(sv); s += `<g class="sight" pointer-events="none"><path d="${sv.map(i => hexPath(i)).join('')}" fill="#d9c9a3" fill-opacity=".3"/><path d="${ol}" fill="none" stroke="#15100c" stroke-width="3" stroke-linecap="round" stroke-opacity=".8"/><path d="${ol}" fill="none" stroke="#d9c9a3" stroke-width="1.4" stroke-linecap="round"/></g>`; } }
    let d = '', d2 = ''; const vis = [], fm = one ? 'none' : G.fogMode || 'none'; // 視界を出したまま巡を再生しても、盤は暗くしない
    for (let i = 0; i < (G.phase === 'setup' && st.deploy ? 0 : E.N); i++) { if (!(foe || segE ? eyes : eyesAll).some(u => E.canSee(u, fl, i))) d += hexPath(i); /* v459：手の番号の視界は、その手のときに見えない所をみな同じ濃さに（いまの位置から見える所が薄く明るく見えていた） */ else { vis.push(i); if (!eyes.some(u => E.canSee(u, fl, i))) d2 += hexPath(i); } }
    const op = fm === 'light' ? .25 : .62;
    if (fm === 'dark' || fm === 'light') { s += `<path d="${d}" fill="#2e2e2e" stroke="#2e2e2e" stroke-width="1.2" fill-opacity="${op}" stroke-opacity="${op}"/>`;
      if (d2) s += `<path d="${d2}" fill="#2e2e2e" stroke="#2e2e2e" stroke-width="1.2" fill-opacity="${op / 2}" stroke-opacity="${op / 2}"/>`; }
    else if (fm === 'edge' && vis.length) s += `<path d="${outline(vis)}" fill="none" stroke="#e8c45a" stroke-width="2.2" stroke-dasharray="7 4" stroke-linecap="round" pointer-events="none"/>`;
    if (segE && segE.fl === fl) s += `<g pointer-events="none"><circle cx="${E.cx(segE.i)}" cy="${E.cy(segE.i)}" r="${(E.S * .95).toFixed(1)}" fill="#ffd25733" stroke="#ffd257" stroke-width="3" stroke-dasharray="5 3"/><text x="${E.cx(segE.i)}" y="${E.cy(segE.i) + 5}" text-anchor="middle" font-size="15" font-weight="900" fill="#ffd257" stroke="#000" stroke-width="3" paint-order="stroke">${G.losSeg}</text></g>`;
    if (G.losTarget != null && !frame) { const u = st.units[G.losFrom ?? G.sel]; if (u.fl === fl) { const ok = E.canSee(u, fl, G.losTarget);
      s += `<line x1="${E.cx(u.i)}" y1="${E.cy(u.i)}" x2="${E.cx(G.losTarget)}" y2="${E.cy(G.losTarget)}" stroke="${ok ? '#3ccf6a' : '#e0402a'}" stroke-width="3" stroke-dasharray="${ok ? '0' : '6 4'}"/><circle cx="${E.cx(G.losTarget)}" cy="${E.cy(G.losTarget)}" r="10" fill="none" stroke="${ok ? '#3ccf6a' : '#e0402a'}" stroke-width="3"/><text x="${E.cx(G.losTarget)}" y="${E.cy(G.losTarget) - 14}" text-anchor="middle" font-size="9" font-weight="900" fill="#fff" stroke="#000" stroke-width="2.5" paint-order="stroke">${ok ? '見える・' : '見えない・'}${E.dist(u.i, G.losTarget)}マス</text>`; } }
  }
  // 階段のマス
  // 決闘の置き物（通れず、向こうも見えない）
  if (st.obs && fl === 0) { s += '<g style="filter:grayscale(.9)">';
  for (const o of st.obs) { const x = E.cx(o.i), y = E.cy(o.i), r = E.S;
    s += `<path d="${hexPath(o.i)}" fill="#3a2a18" fill-opacity=".18"/>`;
    if (o.k === '天水桶') s += `<circle cx="${x}" cy="${y}" r="${r * .62}" fill="#7a5a35" stroke="#2a1d10" stroke-width="2.2"/><circle cx="${x}" cy="${y}" r="${r * .42}" fill="#4a6a7a" stroke="#2a1d10" stroke-width="1.2"/><line x1="${x - r * .62}" y1="${y}" x2="${x + r * .62}" y2="${y}" stroke="#2a1d10" stroke-width="1"/>`;
    else if (o.k === '大八車') s += `<rect x="${x - r * .75}" y="${y - r * .45}" width="${r * 1.5}" height="${r * .9}" rx="2" fill="#9a7444" stroke="#2a1d10" stroke-width="2"/><line x1="${x - r * .75}" y1="${y}" x2="${x + r * .75}" y2="${y}" stroke="#2a1d10" stroke-width="1"/><circle cx="${x}" cy="${y + r * .5}" r="${r * .38}" fill="none" stroke="#2a1d10" stroke-width="2.2"/>`;
    else s += `<circle cx="${x - r * .25}" cy="${y - r * .1}" r="${r * .5}" fill="#6f8a4a" opacity=".85"/><circle cx="${x + r * .3}" cy="${y}" r="${r * .45}" fill="#5d7a3c" opacity=".85"/><circle cx="${x}" cy="${y - r * .4}" r="${r * .4}" fill="#86a05a" opacity=".85"/><path d="M${x} ${y + r * .2} v${r * .6}" stroke="#3a2a18" stroke-width="3"/>`;
    s += `<text x="${x}" y="${y + r * .95}" text-anchor="middle" font-size="7" font-weight="900" fill="#2a1d10">${o.k}</text>`; }
  s += '</g>'; }
  // 階段：入口（黄色）と、入れない所（階段の下・吹き抜け）。横は壁、入れる辺だけ開いている
  if (E.pairOf(fl)) { const ST = E.pairOf(fl), up = fl === ST.hi, ents = up ? ST.top : ST.foot, lab = up ? '一階へ' : '二階へ', ar = up ? '↓' : '↑'; /* v477：階段のある盤ならどこでも */
    { // v683（ダルマさん 2026-12-25：ウ）：階段は盤の絵で見せる。マスの線はやめ、薄い矢印と札だけ
      for (const ent of ents) { const x = E.cx(ent), y = E.cy(ent), nx = ST.cells.reduce((a, b) => (Math.hypot(E.cx(b) - x, E.cy(b) - y) < Math.hypot(E.cx(a) - x, E.cy(a) - y) ? b : a));
        const ang = Math.atan2(E.cy(nx) - y, E.cx(nx) - x) * 180 / Math.PI;
        s += `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${STSC.a * .85})" opacity=".6"><path d="M-8 -5 L4 -5 L4 -9 L12 0 L4 9 L4 5 L-8 5 Z" fill="#14100b" stroke="#e3b341" stroke-width="1.4"/></g>`; }
      for (const f of ST.flights) { const es = up ? f.top : f.foot; if (!es.length) continue; /* v438：「二階へ」札は階段ごとに、その上り口のとなりに出す */
      const lx = Math.min(...es.map(E.cx)), ly = es.reduce((a, i) => a + E.cy(i), 0) / es.length;
      s += `<g transform="translate(${lx - STSC.dx} ${ly}) scale(${STSC.l})" opacity=".6"><rect x="-24" y="-9" width="48" height="18" rx="9" fill="#14100b" stroke="#e3b341" stroke-width="1.4"/><text y="4" text-anchor="middle" font-size="10" font-weight="900" fill="#e3b341" font-family="'Reggae One',serif">${lab}${ar}</text></g>`; } }
  }
  // v717：天満屋の二階の、手すりの窓（中庭へ飛び下りられる所）。窓ごとに矢印と札を1つ
  if (fl === 18) { const D = []; for (let i = 0; i < E.N; i++) for (let d = 0; d < 6; d++) if (E.isDrop(fl, i, d)) { const j = E.stepTo(fl, i, d)[1], n = E.HXI[fl][i].name; let g = D.find(g => g.n === n); if (!g) D.push(g = { n, x: [], y: 0 }); g.x.push((E.cx(i) + E.cx(j)) / 2); g.y = (E.cy(i) + E.cy(j)) / 2; }
    for (const g of D) { const x = (Math.min(...g.x) + Math.max(...g.x)) / 2; s += `<g transform="translate(${x} ${g.y}) scale(${STSC.l})" opacity=".75" pointer-events="none"><rect x="-26" y="-9" width="52" height="18" rx="9" fill="#14100b" stroke="#e3b341" stroke-width="1.4"/><text y="4" text-anchor="middle" font-size="10" font-weight="900" fill="#e3b341" font-family="'Reggae One',serif">下りる↑</text></g>`; } }
  // 行動の予定：道すじ・行き先・向きを味方全員ぶん（v840：駒の下の札のマークはやめた。右の札の並びで見る・ダルマさん 2026-12-29 17:31）
  let planTop = '';
  if (G.phase === 'plan' || G.phase === 'wait') for (const u of st.units) { const plan = G.plans[u.id];
    if (u.side !== G.me || u.out || !plan || !plan.length) continue;
    const p = E.applyPlan(st, u, plan), sel = G.phase === 'plan' && !!G.pick && u.id === G.sel;
    const pts = p.path.filter(q => onFl(q[0], q[1], fl)).map(q => `${E.cx(q[1])},${E.cy(q[1])}`);
    if (pts.length > 1) s += `<polyline points="${pts.join(' ')}" fill="none" stroke="${sel ? '#ffd257' : '#efe2c2'}" stroke-width="1.1" stroke-dasharray="2 5" stroke-linecap="round" pointer-events="none"/>`; // v950：赤をやめ、選んでいる人＝金・ほかの味方＝生成りの細い線（21:27「い」・見本イ）
    const moved = p.i !== u.i || p.fl !== u.fl;
    if (onFl(p.fl, p.i, fl) && moved) s += `<path d="${hexPath(p.i, .92)}" fill="${sel ? '#ffd257' : '#efe2c2'}" fill-opacity=".4" stroke="${sel ? '#ffd257' : '#efe2c2'}" stroke-width=".7" pointer-events="none"/>`;
    if (onFl(p.fl, p.i, fl) && (moved || p.dir !== u.dir)) planTop += `<g transform="translate(${E.cx(p.i)} ${E.cy(p.i)})" pointer-events="none">${faceArc(E.FA(p.dir), '#a9aaae', PS)}</g>`; // v963（ダルマさん 2027-01-02 15:07「イ」）：予定の矢印は、駒の向きの三角と同じ形の灰色
  }
  // 味方どうしが同じときに同じマスになる所に「！」
  if (G.phase === 'plan') for (const c of allyClash()) if (c.fl === fl && !planTop.includes(`clash${c.i}`)) planTop += `<g class="clash${c.i}" transform="translate(${E.cx(c.i)} ${E.cy(c.i) - 14})" pointer-events="none"><circle r="8.5" fill="#ffd257" stroke="#14100b" stroke-width="1.6"/><text y="4.2" text-anchor="middle" font-size="12" font-weight="900" fill="#14100b">！</text></g>`;
  // 駕籠の行き先（桜田門の橋）：朱の旗
  if (st.goal != null && fl === 2) { const x = E.cx(st.goal), y = E.cy(st.goal); s += `<g class="goalflag" pointer-events="none"><path d="${hexPath(st.goal)}" fill="#c8261a" fill-opacity=".22" stroke="#c8261a" stroke-width="4"/><line x1="${x - 8}" y1="${y + 16}" x2="${x - 8}" y2="${y - 34}" stroke="#14100b" stroke-width="4"/><path d="M${x - 8} ${y - 34}H${x + 30}V${y - 10}H${x - 8}Z" fill="#c8261a"/><text x="${x + 11}" y="${y - 17}" text-anchor="middle" font-size="16" font-weight="900" fill="#fff">門</text></g>`; }
  if (st.sn) { const S = st.sn, mk = (i, t, c, k = .8) => `<g transform="translate(${E.cx(i)} ${E.cy(i)}) scale(${k})" pointer-events="none"><rect x="-13" y="-12" width="26" height="24" rx="3" fill="#2a1c10" stroke="${c}" stroke-width="2.4"/><text y="6" text-anchor="middle" font-size="16" font-weight="900" fill="${c}">${t}</text></g>`; // v817：文箱・落ちた密書・出口の錠
    s += snBoxSVG(fl); if (S.at && S.at.fl === fl) s += mk(S.at.i, '書', '#f0c75e', .7);
    if (fl === 9) s += snLampSVG(); }
  if (st.wn) s += wnSVG(fl); if (st.kk) s += kkSVG(fl);
  if (st.kind === 'serizawa' && fl === 0 && kaneNow().by == null) { const q = kaneNow(), dn = q.got || q.i !== E.L2I('N10'), w = dn ? 36 : 46; s += `<image href="parts/kinbako.png" x="${E.cx(q.i) - w / 2}" y="${E.cy(q.i) - w * .333}" width="${w}" height="${w * .666}" pointer-events="none"/><g transform="translate(${E.cx(q.i) + w * .36} ${E.cy(q.i) - w * .26})" pointer-events="none"><circle r="6.4" fill="#ffd34d" stroke="#1a120a" stroke-width="1.2"/><text y="3" text-anchor="middle" font-size="8.6" font-weight="900" fill="#1a120a">金</text></g>`; } // v891：蔵の金箱（落ちた金箱は、すこし小さく）
  if (st.kind === 'oshigari' && st.kane && st.kane.by == null && st.kane.fl === fl) s += `<g transform="translate(${E.cx(st.kane.i)} ${E.cy(st.kane.i)}) scale(.7)" pointer-events="none"><rect x="-14" y="-11" width="28" height="22" rx="3" fill="#3a2812" stroke="#d4a537" stroke-width="2.4"/><text y="6" text-anchor="middle" font-size="16" font-weight="900" fill="#f0c75e">金</text></g>`; // v777：金箱（落ちた金包み）
  // 刀などの物
  // 刀の場所の印は自分の側の人の刀だけ（相手の刀の場所は出さない）
  const ownSw = it => { const o = st.units.find(u => it.what.startsWith(u.short || u.name)); return !o || o.side === G.me; };
  for (const it of st.items) if (it.fl === fl && ownSw(it)) { const nm = it.what.replace(/（.*/, ''); s += `<g transform="translate(${E.cx(it.i)} ${E.cy(it.i)}) scale(.65)" pointer-events="none"><circle r="15" fill="${SWC.bg}" fill-opacity=".92" stroke="${SWC.ring}" stroke-width="2.6"/><path d="M-9 6 L9 -6" stroke="${SWC.edge}" stroke-width="4" stroke-linecap="round"/><path d="M-9 6 L9 -6" stroke="${SWC.blade}" stroke-width="1.6" stroke-linecap="round"/><path d="M-5 0.5 L-2 5" stroke="${SWC.edge}" stroke-width="2.6"/><rect x="-24" y="-30" width="48" height="13" rx="3" fill="${SWC.lb}" stroke="${SWC.lbs}" stroke-width="1.4"/><text y="-20.4" text-anchor="middle" font-size="9.5" font-weight="700" fill="${SWC.lt}" font-family="'Reggae One',serif">${nm}</text></g>`; }
  // 見えていない敵の最後の位置
  for (const u of st.units) { if (u.side === G.me || vis.has(u.id) || u.out || G.phase === 'setup') continue; const l = st.last[G.me + u.id];
    // 足音を聞いた場所だけ、足あとの絵で出す（誰の足音かは分からないので名前は出さない。最後に見えた場所の印は出さない）
    // v657（ダルマさん 2026-12-23・ア）：聞いてすぐは濃く、もう1巡たつと薄く、その次で消える
    const age = l && l.heard ? (l.t ? st.turn - l.t : 2) : 9;
    if (l && l.vague && !l.gone && l.fl === fl && age <= 2) { const x = E.cx(l.i), y = E.cy(l.i), w = l.k.length * 13 + 16; // v725（ダルマさん 2026-12-26・ア）：気配は、点線の丸のどこか
      s += `<g class="foot vague"${age > 1 ? ' opacity=".45"' : ''} pointer-events="none"><circle cx="${x}" cy="${y}" r="88" fill="#f0c75e" opacity=".13"/><circle cx="${x}" cy="${y}" r="88" fill="none" stroke="#f0c75e" stroke-width="1" stroke-dasharray="5 4"/><g transform="translate(${x} ${y}) scale(.6) translate(${-x} ${-y})"><rect x="${x - w / 2}" y="${y - 11}" width="${w}" height="22" rx="11" fill="#14100b" stroke="#f0c75e" stroke-width="1.4"/><text x="${x}" y="${y + 4.6}" text-anchor="middle" font-size="13" font-weight="800" fill="#f0c75e">${l.k}</text></g></g>`; } else
    if (l && !l.gone && l.fl === fl && l.heard && age <= 2) s += `<g class="foot"${age > 1 ? ' opacity=".38"' : ''} transform="translate(${E.cx(l.i)} ${E.cy(l.i)})" pointer-events="none"><circle r="10.5" fill="#f0c75e" opacity=".15"/><circle r="10.5" fill="none" stroke="#f0c75e" stroke-width=".7" stroke-dasharray="2.6 2.2"/><g transform="scale(.58)"><g fill="#f0c75e"><ellipse cx="-4" cy="2" rx="2.6" ry="4.2" transform="rotate(-12 -4 2)"/><ellipse cx="4" cy="-4" rx="2.6" ry="4.2" transform="rotate(12 4 -4)"/><circle cx="-4.6" cy="7.6" r="1.6"/><circle cx="4.6" cy="1.6" r="1.6"/></g></g></g>`; /* v487：足音の印は金のもや（夜の盤でも見える） */ }
  const seen = id => st.units[id].side === G.me || (frame && frame.vis.has(id));
  if (frame && G.pre) { for (const t of G.trails || []) if (t.fl === fl && seen(t.id) && !dimOf(t.id)) s += `<line x1="${E.cx(t.a)}" y1="${E.cy(t.a)}" x2="${E.cx(t.b)}" y2="${E.cy(t.b)}" stroke="${COLOR[st.units[t.id].side]}" stroke-width="2.6" stroke-dasharray="4 4" stroke-linecap="round" opacity=".9"/>`;
    G.pre.forEach((p, k) => { const v = frame.units[k]; if (p.fl === fl && seen(k) && !dimOf(k) && !v.out && (p.i !== v.i || p.fl !== v.fl)) s += `<g class="ghost" opacity=".3">${counterSVG(st.units[k], { i: p.i, dir: p.dir, armed: true })}</g>`; }); }
  const segU = G.losSeg && !frame && G.phase === 'plan' && st.units[G.sel] ? segState(st.units[G.sel], G.plans[G.sel] || [], G.losSeg) : null; // v460：手の番号の視界では、その手の場所から見えない敵の駒も消す
  const UO = [...st.units].sort((a, b) => (view(b.id).out ? 1 : 0) - (view(a.id).out ? 1 : 0)), under = [], stand = new Set(); // v696：倒れた人を先に描き、立っている駒を上に重ねる
  s += akaSVG(fl) + `<g id="oto">${otoSVG(fl)}</g><g id="hani">${haniSVG(fl)}</g>`; const TM = toMarks(fl); s += TM.arc; /* v929 */
  const FD = fallFd(); for (const u of UO) { let v = view(u.id); if (FD && v.out && u.side === 'mima') { const k = FD[u.id]; if (!k) continue; v = Object.assign({}, v, { fl: k[0], i: k[1] }); } /* v883 */ if (v.esc || !onFl(v.fl, v.i, fl)) continue; /* v568：逃げ切った駒は盤に出さない */ if (segU && u.side !== G.me && !v.out && !E.canSee(segU, v.fl, v.i)) continue;
    if (snWait(u)) continue; // v830：控えの助っ人は、来るまで盤に出さない
    if (u.side !== G.me && ((G.phase === 'setup' && st.deploy) || (!(frame ? frame.vis.has(u.id) || inJudge.has(u.id) : vis.has(u.id)) && !v.out && !st.over))) continue; // v293：倒れた敵の駒は、見えていなくても出す
    if (v.out) under.push(v.i); else stand.add(v.i);
    s += counterSVG(u, v, { sel: ['plan', 'setup'].includes(G.phase) && !!G.pick && u.id === G.sel }); }
  for (const i of new Set(under)) if (stand.has(i)) s += `<g class="undr" transform="translate(${E.cx(i) + 13} ${E.cy(i) + 13})" pointer-events="none"><circle r="6" fill="#26262c" stroke="#d9c9a3" stroke-width=".9"/><text y="2.8" text-anchor="middle" font-size="7.6" font-weight="900" fill="#d9c9a3">倒</text></g>`; // 足もとに倒れた人がいる印（見えている駒だけ）
  { const me = st.units[G.sel]; if (G.phase === 'plan' && me && myU(me) && !me.out) { const pl = G.plans[G.sel] || [], last = pl.filter(x => x.c === 'misue').pop(), tid = last ? last.v : me.mis, t = tid != null ? st.units[tid] : null;
    if (t && !t.out && t.fl === fl && vis.has(t.id)) s += `<g transform="translate(${E.cx(t.i) + 15} ${E.cy(t.i) - 15})" pointer-events="none" class="miseye"><ellipse rx="8.5" ry="5" fill="#141414" fill-opacity=".9" stroke="#f0c75e" stroke-width="1.8"/><circle r="2.8" fill="#f0c75e"/></g>`; } } // v332：見据えている相手
  s += planDoorSVG(fl) + planTop + TM.tag; if (st.sn) s += snRing(fl); else if (st.kind === 'honma') s += snStoneSVG(fl); if (st.ch) s += chSVG(fl);
  { const me = st.units[G.sel], t = G.phase === 'plan' && me && myU(me) && !me.out ? aimOf(me.id) : null, mp = t && (G.plans[me.id] || []).filter(x => x.c === 'misue').pop(), ey = t && (mp ? mp.v : me.mis) === t.id ? 15 : -15; /* 見据えの目の印と重ねない */ // v667：ねらう相手に赤い輪と「狙」
    if (t && t.fl === fl && vis.has(t.id)) s += `<g transform="translate(${E.cx(t.i)} ${E.cy(t.i)})" pointer-events="none" class="aimring"><circle r="19.5" fill="none" stroke="#e0402a" stroke-width="3.2"/><circle cx="15" cy="${ey}" r="7" fill="#e0402a" stroke="#14100b" stroke-width="1.2"/><text x="15" y="${ey + 3}" text-anchor="middle" font-size="8.6" font-weight="900" fill="#fff">狙</text></g>`; }
  if (frame) { // 受けの輪と札、いまのカード名
    frame.units.forEach((v, k) => { if (!onFl(v.fl, v.i, fl) || v.out || !seen(k)) return; const g = ({ block: '受', parry: '払', mikiri: '見', nito: '二' })[v.guard];
      if (g) s += `<g transform="translate(${E.cx(v.i)} ${E.cy(v.i)})"><circle r="20.5" fill="none" stroke="#7cc7e8" stroke-width="3" stroke-dasharray="5 3"/><circle cx="14.5" cy="-14.5" r="6" fill="#1e1e1e" stroke="#7cc7e8" stroke-width="1.2"/><text x="14.5" y="-12" text-anchor="middle" font-size="7.5" font-weight="900" fill="#fff">${g}</text></g>`;
      const nm = cardNow(k); if (nm) s += tagSVG(E.cx(v.i), E.cy(v.i) - 24, nm); });
    s += G.fxStatic || ''; }
  if (G.judgeLine && G.judgeLine.fl === fl) { const { a, b } = G.judgeLine; s += `<line x1="${E.cx(a)}" y1="${E.cy(a)}" x2="${E.cx(b)}" y2="${E.cy(b)}" stroke="#e0402a" stroke-width="5" marker-end="url(#jarr)"/><defs><marker id="jarr" markerWidth="4" markerHeight="4" refX="2" refY="2" orient="auto"><path d="M0 0 L4 2 L0 4Z" fill="#e0402a"/></marker></defs>`; }
  if (G.misPick && G.st.units[G.sel]) for (const v of misueFoes(G.st.units[G.sel], G.plans[G.sel])) if (v.fl === fl) { const x = E.cx(v.i), y = E.cy(v.i); /* v445：見据えられる相手に金の輪と「見」 */
    s += `<g pointer-events="none"><circle cx="${x}" cy="${y}" r="19.5" fill="none" stroke="#f0c75e" stroke-width="3"/><circle cx="${x + 15}" cy="${y - 15}" r="6.5" fill="#f0c75e" stroke="#14100b" stroke-width="1.2"/><text x="${x + 15}" y="${y - 12.2}" text-anchor="middle" font-size="8" font-weight="900" fill="#14100b">見</text></g>`; }
  if (G.flash) for (const f of G.flash) if (f.fl === fl) s += `<circle cx="${E.cx(f.i)}" cy="${E.cy(f.i)}" r="22" fill="none" stroke="${f.c}" stroke-width="5" opacity=".9"/>`;
  const bw = $('#boardwrap'), sl = bw.scrollLeft, stp = bw.scrollTop; let sv = bw.querySelector(':scope > svg#board');
  if (!sv) { bw.innerHTML = `<svg id="board" viewBox="0 0 ${BW(fl)} ${BH(fl)}" xmlns="http://www.w3.org/2000/svg"><defs><clipPath id="cntclip" clipPathUnits="userSpaceOnUse"><circle r="14.6"/></clipPath></defs><image class="mapimg" width="${BW(fl)}" height="${BH(fl)}"/><g id="bl"></g></svg>`; sv = bw.querySelector('svg#board'); }
  if (sv.getAttribute('viewBox') !== `0 0 ${BW(fl)} ${BH(fl)}`) { sv.setAttribute('viewBox', `0 0 ${BW(fl)} ${BH(fl)}`); const im0 = sv.querySelector('image.mapimg'); im0.setAttribute('width', BW(fl)); im0.setAttribute('height', BH(fl)); }
  sv.setAttribute('width', BW(fl) * z); sv.setAttribute('height', BH(fl) * z);
  const mi = sv.querySelector('image.mapimg'); if (mi.getAttribute('href') !== MAPSRC) mi.setAttribute('href', MAPSRC); { let di = sv.querySelector('image.dcimg'); const src = dcImg(fl); if (src && !di) { di = document.createElementNS('http://www.w3.org/2000/svg', 'image'); di.setAttribute('class', 'dcimg'); di.setAttribute('pointer-events', 'none'); di.setAttribute('preserveAspectRatio', 'none'); mi.after(di); } if (di) { di.style.display = src ? '' : 'none'; if (src && di.getAttribute('href') !== src) { di.setAttribute('width', Math.ceil(BW(7) / 6) * 6); di.setAttribute('height', Math.ceil(BH(7) / 6) * 6); di.setAttribute('href', src); } } } // v906：夜の暗さと提灯の灯り // v847：油小路の暗さは絵に入れた（前の style.filter は、iPad で効かないおそれがあるのでやめた）
  if (st.wn && fl === E.WN_FL) s += wnFallTop(); s += notesSVG(fl);
  sv.querySelector('#bl').innerHTML = s; bw.scrollLeft = sl; bw.scrollTop = stp; if (G.scrollTo) { G.scrollTo = false; if (G.arView) { G.arView = false; bw.scrollLeft = E.cx(G.st.homeC[1]) * G.zoom + 130 * G.zoom - visW() / 2; bw.scrollTop = 0; } /* v862：賭場改めは、座敷と先斗町通を大きく映して始める */ else scrollToUnit(); }
  KIRI.sync(); // v945：路地の盤の、流れる霧とゆらぐ灯り
  const svg = $('#board');
  const tapHex = ev => { if (G.misPick) { G.misPick = false; G.msg = ''; } const pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; const p = pt.matrixTransform(svg.getScreenCTM().inverse());
    let best = -1, bd = 1e9; for (let i = 0; i < E.N; i++) { const dd = (E.cx(i) - p.x) ** 2 + (E.cy(i) - p.y) ** 2; if (dd < bd) { bd = dd; best = i; } }
    if (st.wn && fl === E.WN_FL && G.phase === 'plan' && G.tapMode !== 'los') G.wnTip = wnTrapAt(p.x, p.y); // v837：対局中も、見えている罠をタップすると解説が出る（移動の操作はそのまま）
    if (G.tapMode === 'los') { G.losTarget = best; render(); } else if (G.phase === 'setup') { if (G.pick || wnOn()) setupTap(best); else flashMsg('先に駒を選んでください'); } else if (!G.pick && st.units.filter(u => myU(u) && !u.out).length > 1) { if (G.wnTip) wnTipDraw(); else { if (st.wn) wnTipDraw(); flashMsg('先に駒を選んでください'); } } else if (stnTap(fl, best)) return; else G.stn = null, G.pick = true, moveTo(E.upOf(fl) >= 0 && E.isStairs(E.upOf(fl), best) ? E.upOf(fl) : fl, best); };
  svg.onclick = ev => { if ((G.phase !== 'plan' && G.phase !== 'setup') || ev.target.closest('.unit')) return; tapHex(ev); };
  // 駒をタップ：ほかの味方なら、その人に切り替える。選んでいる人自身なら、そのマスへの移動として扱う
  $('#boardwrap').querySelectorAll('.unit').forEach(g => g.addEventListener('click', ev => { const id = +g.dataset.id;
    if (wnOn()) { tapHex(ev); return; }
    if (id === G.sel && G.pick && G.phase === 'plan' && G.tapMode !== 'los' && !stnOn()) { if (G.misPick) { G.misPick = false; G.msg = ''; } const q = g.getBoundingClientRect(); openUnitMenu(id, q.left + q.width / 2, q.top + q.height / 2); return; } // v909（ダルマさん 2026-12-31 16:43）：選んでいる駒をもう一度押すと、長押しと同じ窓（前は右を向いた）
    if (G.tapMode !== 'los') miniCard(id);
    if (G.phase !== 'plan' && G.phase !== 'setup') return;
    if (G.tapMode === 'los') { tapHex(ev); return; }
    if (!G.pick) { if (myU(st.units[id]) && !st.units[id].out) { G.sel = id; G.pick = true; render(); } return; } // v676
    if (stnOn() && !myU(st.units[id]) && stnTap(st.units[id].fl, st.units[id].i)) return; // v880
    if (id === G.sel) { tapHex(ev); return; }
    if (G.phase === 'plan' && pickOrMove(id, g)) return;
    if (!myU(st.units[id])) return;
    if (!st.units[id].out) { G.sel = id; render(); } }));
  // 階のタブ
  const cnt = f => st.units.filter(u => u.side === G.me && !u.out && u.fl === f).length;
  document.body.classList.toggle('pclosed', !G.panelOpen);
  { const bar = (ic, lab, js, cls = '') => `<button class="${cls}" onclick="${js}" aria-label="${lab}" title="${lab}">${barIcon(ic)}<small>${lab}</small></button>`;
    const up = NEWV > APPV;
    // v892（ダルマさん 2026-12-30 22:37〜22:47「あ　襖戸を下バーに」）：よく使う物だけを下に大きく残し、ほかは「メニュー」の窓へ。札の欄の開け閉めは、欄のふちの「＞」（phandle）
    $('#floors').innerHTML = bar('menu', 'メニュー', 'barMenu()', 'tbmenu' + (G.bm ? ' open' : ''))
      + (G.net && G.phase === 'plan' ? oppBadge() : '')
      + (E.pairOf(fl) ? [E.pairOf(fl).lo, E.pairOf(fl).hi] : []).map(f => `<button class="floor ${f === fl ? 'on' : ''}" onclick="G.floor=${f};render()">${f === E.pairOf(fl).hi ? '二階' : '一階'}<span>${'●'.repeat(cnt(f))}</span></button>`).join('')
      + bar('eye', G.losMode ? (G.losWho != null ? st.units[G.losWho].short : '選んだ人') : '視界', "G.losMode=G.losMode?null:'one';G.losWho=null;render()", G.losMode ? 'on' : '')
      + (G.losTarget != null ? bar('cross', '線を消す', 'G.losTarget=null;G.tapMode=null;G.losFrom=null;render()') : '')
      + (doorList(G.floor).length ? bar('door', '襖・戸', 'G.doorOn=!G.doorOn;render()', G.doorOn ? 'on' : '') : '') + bar('oto', '足音', 'G.otoOn=!G.otoOn;render()', G.otoOn ? 'on' : '') + (akaSet() ? bar('aka', '灯り', 'G.akaOn=!G.akaOn;render()', G.akaOn ? 'on' : '') : '') + junBar() + lateBar() + '<i class="barend"></i>' + bar('reload', up ? 'v' + NEWV + 'へ' : '更新', 'appUpdate()', 'barup' + (up ? ' new' : '')) + bar('home', '最初へ', 'goTitle()'); // v894（ダルマさん 2026-12-30 23:02〜23:05「実施」）：「視線」はやめ、更新・最初へを右端に
    fitLate(); drawBarMenu(); drawHandle(); }
  renderPanel(); pinSync(); if (G.slideFix) G.slideFix(); /* v923：すべっている途中の駒は、途中の所に描き直す */
}
// v892：「メニュー」の窓。座標・地形は、押しても閉じない（続けて切りかえられる）。ほかは押すと閉じる
function barMenu() { G.bm = !G.bm; render(); }
function bmGo(f) { G.bm = false; render(); f(); }
function drawBarMenu() { let d = $('#barmenu'); if (!G.bm) { if (d) d.remove(); return; } const st = G.st, fl = G.floor, B = (ic, lab, js, cls = '') => `<button class="${cls}" onclick="${js}">${barIcon(ic)}<small>${lab}</small></button>`, S = (t, L) => `<h5>${t}</h5><div>${L.filter(Boolean).join('')}</div>`;
  if (!d) { d = document.createElement('div'); d.id = 'barmenu'; $('#game').appendChild(d); d.addEventListener('click', ev => { if (ev.target === d) { G.bm = false; render(); } }); }
  d.innerHTML = `<div class="bmbox">` + S('盤の見せ方', [B('coord', '座標', 'G.showIds=!G.showIds;render()', G.showIds ? 'on' : ''), st.terr || edgeList(fl).length || hasBlock(fl) ? B('terr', '地形', 'G.terrOn=!G.terrOn;render()', G.terrOn ? 'on' : '') : ''])
    + S('調べる', [$('#pk-' + st.kind) && st.kind !== 'duel' ? B('scen', 'シナリオ', 'bmGo(showScen)') : '', B('tora', '目録', 'bmGo(showTora)'), B('book', '札', 'bmGo(showBook)')])
    + S('そのほか', [B('rec', '記録', 'bmGo(showRec)'), B('gear', '設定', 'bmGo(showSettings)'), B('log', 'ログ', 'bmGo(showReport)')]) + '</div>'; }
// 札の欄のふちの取っ手。閉じているときは、何が開くかの名（計画・判定・配置）も出す
function drawHandle() { let h = $('#phandle'); if (!h) { h = document.createElement('button'); h.id = 'phandle'; h.onclick = () => togglePanel(); $('#game').appendChild(h); }
  const op = G.panelOpen, p = $('#panel'), lab = G.phase === 'play' ? '判定' : G.phase === 'setup' ? '配置' : '計画'; h.className = op ? '' : 'shut'; h.style.display = op ? 'none' : ''; /* v897（ダルマさん 2026-12-30 23:22）：閉じる矢印はやめた。欄が閉じている間（再生中など）だけ、開く印を出す */ h.setAttribute('aria-label', op ? '札の欄を閉じる' : lab + 'を開く'); h.innerHTML = barIcon(op ? 'close' : 'open') + (op ? '' : `<b>${lab}</b>`); h.style.right = op ? p.offsetWidth + 'px' : '0'; }
window.addEventListener('resize', () => setTimeout(() => { if (G && $('#phandle')) drawHandle(); }, 60));
// 右のバーの絵（線の絵）
const BAR_ICONS = { aka: '<path d="M9 4.5h6M12 2.2v2.3M9 19.5h6M12 19.5v2.3"/><path d="M9 4.5C5.6 6.5 4.8 9 4.8 12s.8 5.5 4.2 7.5h6c3.4-2 4.2-4.5 4.2-7.5S18.4 6.5 15 4.5"/><path d="M5.6 9h12.8M5.6 15h12.8"/>', oto: '<ellipse cx="6.5" cy="9.5" rx="2.5" ry="4" fill="currentColor" stroke="none"/><circle cx="6.5" cy="16.4" r="1.7" fill="currentColor" stroke="none"/><path d="M12 8a6 6 0 0 1 0 8M15.3 5.2a10 10 0 0 1 0 13.6M18.6 2.6a14 14 0 0 1 0 18.8"/>', rec: '<path d="M12 7v5l3 2"/><path d="M4 12a8 8 0 1 0 2.5-5.8M4 4v4h4"/>', menu: '<path d="M4 6h16M4 12h16M4 18h16"/>', door: '<rect x="3" y="4" width="18" height="16" rx="1"/><path d="M12 4v16M7.5 4v16M16.5 4v16M3 12h9"/>', scen: '<path d="M7 4h10a2 2 0 012 2v12a2 2 0 01-2 2H7z"/><path d="M7 4a2 2 0 00-2 2v1h2M10 9h6M10 13h6M10 17h4"/>', home: '<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>', terr: '<path d="M3 19l6-10 4 6 2-3 6 7z"/>', close: '<path d="M9 5l7 7-7 7"/>', open: '<path d="M15 5l-7 7 7 7"/>', plus: '<circle cx="11" cy="11" r="6"/><path d="M11 8v6M8 11h6M16 16l4 4"/>', minus: '<circle cx="11" cy="11" r="6"/><path d="M8 11h6M16 16l4 4"/>',
  coord: '<path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z"/><circle cx="12" cy="12" r="1.5"/>', eye: '<path d="M2 12s4-6 10-6 10 6 10 6-4 6-10 6S2 12 2 12z"/><circle cx="12" cy="12" r="2.6"/>', ruler: '<path d="M4 18L18 4l2 2L6 20zM8 14l2 2M11 11l2 2M14 8l2 2"/>',
  gear: '<circle cx="12" cy="12" r="3.2"/><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1"/>',
  cross: '<path d="M6 6l12 12M18 6L6 18"/>', speed: '<path d="M5 5l8 7-8 7zM13 5l8 7-8 7z"/>', reload: '<path d="M19 8a8 8 0 10 1 6M20 3v5h-5"/>', tora: '<path d="M4 5h13v14H4z"/><path d="M17 5a2 2 0 014 0v14a2 2 0 01-4 0"/><path d="M7 9h7M7 12h7M7 15h5"/>', book: '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3zM5 17a3 3 0 013-3h11"/>',
  pos: '<rect x="4" y="4" width="16" height="16" rx="2"/><path d="M15 4v16"/>',
  theme: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 010 16z" fill="currentColor"/>', log: '<path d="M7 3h10l2 4v14H5V7zM9 11h6M9 15h6"/>' };
// ボタン列の位置：右・下・左・上（端末に覚える）。行動パネルは右のまま
const BARPOS = [['bar-right', '右'], ['bar-bottom', '下'], ['bar-left', '左'], ['bar-top', '上']];
let BARI = 1; // v546：ボタン列はいつも下（変える設定はやめた）
function applyBar() { BARPOS.forEach(([c], k) => document.body.classList.toggle(c, k === BARI)); }
function cycleBar() { BARI = (BARI + 1) % BARPOS.length; try { localStorage.setItem('cb_bar', BARI); } catch (e) {} applyBar(); G.scrollTo = true; render(); }
applyBar();
const barIcon = k => `<svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${BAR_ICONS[k]}</svg>`;
// 見た目：漆と朱／夜の藍（端末に覚える）
const THEMES = [['t-urushi', '漆'], ['t-ai', '藍']];
let THEME = 1; // 画面の色は黒だけ（選ばない）
function applyTheme() { THEMES.forEach(([c], k) => document.body.classList.toggle(c, k === THEME)); }
applyTheme();
function cycleTheme() { THEME = (THEME + 1) % THEMES.length; try { localStorage.setItem('cb_theme', THEME); } catch (e) {} applyTheme(); render(); }
// 説明はたたんでおく（開閉は端末に覚える）
let TIPOPEN = false; try { TIPOPEN = localStorage.getItem('cb_tip') === '1'; } catch (e) {}
function toggleTip() { TIPOPEN = !TIPOPEN; try { localStorage.setItem('cb_tip', TIPOPEN ? '1' : '0'); } catch (e) {} render(); }
const tipHTML = (title, body) => `<div class="hint tip" onclick="toggleTip()"><b>${TIPOPEN ? '▼' : '▶'} ${title}</b>${TIPOPEN ? `<div>${body}</div>` : ''}</div>`;
// v930（ダルマさん 2027-01-01 13:39・13:40「あ　実施」・見本ア）：前の巡に、遅れて間に合わなかった札を、下のバーに全員分。入らなければ字を小さくし、それでもだめなら「ほか◯人」。押すと全員分の窓。「拡大」「縮小」のボタンはやめた（盤は2本指・トラックパッドで拡大）
const lateW = w => { const o = []; for (const x of w.split('・')) { const l = o[o.length - 1]; if (l && l[0] === x) l[1]++; else o.push([x, 1]); } return o.map(([x, n]) => n > 1 ? `${x}×${n}` : x).join('・'); };
const lateL = () => G.phase === 'plan' && !G.st.over ? G.st.units.filter(u => myU(u) && !u.out && u.late) : [];
const lateIt = u => `<b>${vU(u).short}</b> ${lateW(u.late.w)}`, lateJ = L => L.map(lateIt).join('<i>／</i>');
// v978（ダルマさん 2027-01-02 22:49〜22:59「い　実施」・見本い）：下のバーに今の巡。再生中は、再生している巡。配置の間は出さない
function junBar() { const st = G.st; if (G.phase === 'setup' || !st) return ''; if (G.phase === 'plan' && !st.over) G.junT = st.turn; const mx = st.maxTurn || E.turnMax(st), n = Math.min(mx || 99, G.phase === 'plan' && !st.over || G.junT == null ? st.turn : G.junT); return `<div class="barjun" aria-label="${n}巡目"><b>${n}</b><i>巡${mx ? '／' + mx : '目'}</i></div>`; }
function lateBar() { const L = lateL(); return L.length ? `<div class="latebar" onclick="lateAll(event)"><small>前の巡　間に合わず</small><p>${lateJ(L)}</p></div>` : ''; }
function fitLate() { const d = document.querySelector('#floors .latebar'); if (!d) return; const p = d.querySelector('p'), L = lateL(), fb = $('#floors'), up = fb.querySelector('.barend'); d.style.display = 'none'; const q = d.previousElementSibling, fr = up.getBoundingClientRect().left - (q ? q.getBoundingClientRect().right : 0) - 14; d.style.display = ''; /* 勝ち負けの帯に255を残す。残せないときは、帯は盤の下の端へ移る */ const W = fr - 255 >= 150 ? Math.min(330, fr - 255) : Math.max(90, Math.min(330, fr)); d.style.maxWidth = W + 'px'; const over = () => p.scrollWidth > p.clientWidth + 1;
  for (let f = 14; f >= 11 && (p.style.fontSize = f + 'px', over()); f--); for (let n = L.length - 1; n > 0 && over(); n--) p.innerHTML = lateJ(L.slice(0, n)) + `<i>／</i>ほか${L.length - n}人`; }
function lateAll(ev) { const b = ev.currentTarget.getBoundingClientRect(); popMenu(`<div class="uhead"><span>前の巡　間に合わなかった札</span>${XBTN}</div>${lateL().map(u => `<div class="hrow"><b>${vU(u).short}</b><span>${lateW(u.late.w)}<span style="white-space:nowrap">（遅れ${u.late.n}）</span></span></div>`).join('')}`, b.left - 28, innerHeight, () => {}, 280); const x = document.querySelector('#umenu .ubox'); x.style.top = Math.max(8, b.top - x.offsetHeight - 10) + 'px'; }
function zoomBy(k) { G.zoom = Math.max(zMin(), Math.min(3, G.zoom * k)); render(); }

// ---------- カード画像 ----------
const TECHIMG = { '面': 3, '袈裟': 4, '逆袈裟': 5, '胴': 6, '小手': 7, '片手面': '3k' }; // v779
const REACH_IMG = new Set(['bou', 'harite', 'taiatari', 'katate', 'sandan', 'kabuto', 'kodachi', 'nukiuchi', 'mikiri', 'mikawa', 'nito', 'kotengu', 'shodachi', 'rikioshi', 'metsu', 'ikkatsu', 'tobasu', 'nagi', 'shikomi', 'kakushi', 'tanzutsu']); // v337：届く範囲の図入りの札
function cardImg(a) { if (a && a.y && a.c === 'thrust') return 'cards/s_yarit.jpg?v=524'; if (E.CARDS[a.c] && E.CARDS[a.c].x) return REACH_IMG.has(a.c) ? 'cards/r_s_' + a.c + '.jpg?v=720' : 'cards/s_' + a.c + '.jpg?v=524'; const n = { fwd: 13, run: 14, back: 15, tr: 16, tl: 26, about: 17, stepr: 31, stepl: 32, misue: 33, fumi: 34, take: 19, close: 36, open: 37, wait: 35, kuma: 38, kane: 40, saga: 41, koishi: 42, hiku: 43, ugokuna: 44, muke: 45, nuku: 46, kae: 47, tashi: 48, tsure: 49, kagi: 50, hikizu: 51, akari: 52, yobu: 53, thrust: 8, block: 9, parry: 10 }[a.c];
  if (a.c === 'stance') return 'cards/k0' + ({ '上段': 0, '中段': 1, '下段': 2 }[a.s]) + '.jpg?v=524';
  if (a.c === 'cut') return 'cards/r_k0' + TECHIMG[a.t] + '.jpg?v=524';
  if (['thrust', 'block', 'parry', 'kane', 'saga', 'koishi', 'hiku', 'ugokuna', 'muke', 'kae', 'tashi', 'tsure', 'kagi', 'hikizu', 'akari', 'yobu'].includes(a.c)) return 'cards/r_k' + String(n).padStart(2, '0') + '.jpg?v=524';
  return 'cards/k' + String(n).padStart(2, '0') + '.jpg?v=524'; }
// 味方の計画どうしが、同じ手に同じマスになる所（最初の1つずつ）
function allyClash() { const st = G.st, us = st.units.filter(u => u.side === G.me && !u.out), P = us.map(u => E.segPath(st, u, G.plans[u.id] || [])), out = [];
  for (let a = 0; a < us.length; a++) for (let b = a + 1; b < us.length; b++) for (let k = 0; k < Math.min(P[a].length, P[b].length); k++) { const p = P[a][k], q = P[b][k];
    if (p[0] === q[0] && p[1] === q[1]) { out.push({ seg: k + 1, fl: p[0], i: p[1], ids: [us[a].id, us[b].id] }); break; } }
  return out; }
// ---------- 計画パネル ----------
function swordHint(u) {
  if (u.armed || u.fist || u.out || u.merchant || !G.st.items) return '';
  const it = G.st.items.find(t => t.what.startsWith(u.short)) || G.st.items[0]; if (!it) return '';
  const d = it.fl === u.fl ? E.dist(u.i, it.i) : null, where = it.what.replace(/.*（|）/g, '');
  return `<div class="swhint"><b>⚔ 刀は${where}</b>（${d === null ? '別の階' : d <= 1 ? 'すぐそば' : 'あと' + (d - 1) + 'マス'}）<br>${d !== null && d <= 1 ? '今「刀を取る」が使えます（向き・他のタブ）' : 'すぐそばまで行って「刀を取る」（向き・他のタブ）'}</div>`;
}
function unitStatus(u) {
  const parts = [u.armed ? u.stance : (u.bou ? '樫の棒' : u.fist ? '素手' : u.yt ? '丸腰' : u.saya ? '抜いていない' : '刀なし'), `気${u.ki}`];
  if (E.lagOf(u)) parts.push(`遅れ${E.lagOf(u)}`); if (u.kc > 0 && !u.out) parts.push(`熊の胆の続き${u.kc}手`); if (u.life < u.mor && !u.out) parts.push(`胆${u.life}/${u.mor}`); if (u.nocmd && !u.out) parts.push('指揮外'); if (u.drunk > 0 && !u.out) parts.push(`酔い（あと${u.drunk}巡）`); if (u.out) parts.push('倒れた');
  if (G.phase === 'plan' && !u.out && u.ishukuW != null) parts.push('萎縮'); if (G.phase === 'plan' && !u.out && u.ishukuW == null && u.ishukuNo != null) { const w = G.st.units[u.ishukuNo]; parts.push(`人斬り（${w.short || w.name}の前でも萎縮しない）`); }
  return parts.join('・');
}
// v966（ダルマさん 2027-01-02 16:45「殺陣札を4札セットしているのがわかるようにする」→ 17:01「い」・17:02「ok」・見本イ）：右の欄の剣客の名の下に丸4つ。金＝札を置いた手、灰＝遅れ・戸を開ける・またぐ、空＝まだ。数え方は下の札の並び（tl）と同じ
function teSlots(u, plan) { const M = G.st.temax || 4, o = [], put = (k, n) => { while (n-- > 0 && o.length < M) o.push(k); }, lg = E.lagOf(u), lags = lagsOf(u, plan), pre = preOf(u, plan); put('d', lg); put('c', u.delay - lg); plan.forEach((a, j) => { put('d', pre[j]); put('c', E.cT(plan, j)); put('d', (lags[j] || 0) - (lags[j - 1] || 0) - pre[j]); }); return o; }
const tePips = u => { if (G.phase !== 'plan' || u.out || !myU(u)) return ''; const o = teSlots(u, G.plans[u.id] || []), M = G.st.temax || 4; return `<span class="te4" aria-label="${o.length >= M ? '殺陣札がそろった' : `あと${M - o.length}手`}">${Array.from({ length: M }, (_, k) => `<u class="${o[k] || ''}"></u>`).join('')}</span>`; };
function renderPanel() {
  const st = G.st, P = $('#panel'); G.barHint = '';
  if (st.over && G.phase !== 'play') { const dr = st.over.win === 'draw'; P.innerHTML = `<div class="over ${dr ? '' : st.over.win === G.me ? 'win' : 'lose'}"><h2>${dr ? '引き分け' : st.over.win === G.me ? '勝ち' : '負け'}</h2><p>${st.over.why}${dr ? '' : `（${st.kind === 'duel' ? st.units.find(u => u.side === st.over.win).name : sideName(st.kind, st.over.win)}の勝ち）`}</p><button class="big" onclick="againList()">もう一度</button></div>` + logHTML(); return; }
  if (G.phase === 'play') { const evs = G.frames.slice(0, G.playIdx - (G.judge && G.judge.length ? 1 : 0)).flatMap(f => f.ev).reverse(); // 判定の途中は、その手の記録を出さない（先に結果が分かってしまう）
    const top = G.judge && G.judge.length ? `<div class="jh2">⚔ ${G.playFrame.seg}手目の判定は画面の中央</div>` : '';
    P.innerHTML = `<div class="seg">解決中：${G.playFrame ? G.playFrame.seg : '-'}手目 / ${G.st.temax || 5}</div>${top}${lanesHTML()}<button class="big" onclick="skipPlay()">結果まで飛ばす</button><div class="log">${evs.filter(lateOK).map(e => `<div class="ev ${e.kind}">${e.seg}　${evText(e)}</div>`).join('')}</div>`; return; }
  if (G.phase === 'setup') { P.innerHTML = setupHTML(); return; }
  if (G.phase === 'vswait') { P.innerHTML = VS.html(); VS.tick(); return; }
  if (G.phase === 'wait') { P.innerHTML = waitHTML(); return; }
  const mine = st.units.filter(u => u.side === G.me && !u.npc && !u.wt); if (st.kk && !mine.some(m => m.id === G.sel)) { G.sel = (mine.find(m => myU(m) && !m.out) || mine[0]).id; G.pick = false; } // v870：渡された大和屋は、もう選べない
  const u = st.units[G.sel], uv = arU(u), plan = G.plans[u.id]; // uv＝見せる名・数値（決まりの判定には使わない）
  let h = `<div class="head"><b>${st.turn}巡目${' / ' + (st.maxTurn || E.turnMax(st))}${st.ar && st.ar.kt > 0 ? `　小鉄まで あと${st.ar.kt}巡` : ''}${!st.kk ? '' : st.kk.al ? '　斬り合い' : st.kk.xch ? '　取り替えずみ' : `　約束 あと${E.KK_MAX + 1 - st.turn}巡`}</b><span class="hn">${st.kind === 'duel' ? 'チャンバラ　' + st.units.filter(x => x.side === G.me).map(x => x.short || x.name).join('・') + ' 対 ' + st.units.filter(x => x.side !== G.me).map(x => x.short || x.name).join('・') : sideName(st.kind, G.me)}</span><button class="help" onclick="$('#help').style.display=''">？</button></div>`;
  if (G.coop) h += `<div class="coopbar"><b>協力</b>相方：${mine.filter(m => !myU(m) && !m.hid).map(vU).map(m => m.short).join('・')}<span class="${G.mateDone ? 'done' : ''}">${G.mateDone ? '決定ずみ' : '考え中'}</span></div>`;
  h += `<div class="roster">${mine.map(vU).map(m => `<button class="seal ${G.pick && m.id === G.sel ? 'on' : ''} ${m.out ? 'out' : ''} ${myU(m) ? '' : 'mate'}" onclick="${myU(m) ? `pickUnit(${m.id})` : `G.floor=G.st.units[${m.id}].fl;G.scrollTo=true;render()`}"><span class="ring">${face(m)}</span><b>${m.short}</b>${tePips(G.st.units[m.id])}<small>${myU(m) ? unitStatus(m) : '相方'}</small><i>${E.planTime(G.plans[m.id]) + (lagsOf(m, G.plans[m.id]).pop() || 0)}/${5 - m.delay}</i></button>`).join('')}</div>`;
  if (u.out) { h += `<p>${uv.name}は${u.esc ? '逃げ切った' : '倒れている'}。</p>`; P.innerHTML = h + bottomButtons(); return; }
  h += `<div class="who"><b class="${vU(u).name.length > 6 ? 'long' : ''}">${vU(u).name}</b>　攻${uv.atk + u.mods.atk}・守${uv.def + u.mods.def}・胆${uv.life}/${uv.mor}　${unitStatus(uv)}${swordHint(u)}${cardOf(vU(u)) ? `<button class="pcb" onclick="showPCard('${cardOf(vU(u))}')">剣客札</button>` : ''}</div>`;
  if (st.judge === 'fuda') { const f = E.fudaSide(st, G.me), n = f.h.length, row = `<span class="hfuda"><small>勝負札</small>${f.h.slice().sort((a, b) => a - b).map(c => fudaHTML(c)).join('')}<small>残り<b>${f.d.length}</b></small></span>`; h = h.replace(/(<button class="pcb")/, row + '$1'); if (!h.includes('hfuda')) h += `<div class="who">${row}</div>`; } // v644：いまの手札3枚と、山の残り（見本ウ）
  // v695（ダルマさん 2026-12-25 19:56「イ」）：萎縮の訳と防ぎ方。選んでいる人が萎縮しているときだけ。v962（ダルマさん 2027-01-02 14:31「赤枠を下バーに表示」）：右の欄でなく下のバー（G.barHint）に出す
  let isy = ''; { const y = !u.out && u.ishukuW != null ? E.ishukuWhy(st, u) : null, wn = y && (y.w.short || y.w.name); if (y) isy = `<b class="isyb">萎縮（1手遅れ）</b>　${wn}の正面、2マス以内。${y.face ? `攻＋胆　${u.short || u.name} ${y.me} ＜ ${wn} ${y.him}` : `${wn}の方を向いていない`}<br><em class="isyf">防ぐ：${!y.face && y.me >= y.him ? `${wn}の方を向く` : '正面を外す／3マス離れる'}</em>`; }
  // タイムライン
  const t4 = (G.st.temax || 4) === 4 ? ' t4' : ''; /* v686（ダルマさん 2026-12-25：ウ）：4手のときは幅いっぱいに4枚、視界のボタンは札のすぐ下 */ let tl = `<div class="tl${t4}">`; let used = 0;
  for (let k = 0; k < u.delay && k < (G.st.temax || 4); k++) { tl += k < E.lagOf(u) ? `<div class="slot delay">遅れ</div>` : `<div class="slot cardslot kcs"><img src="${cardImg({ c: 'kuma' })}" alt="熊の胆の続き"><b>続</b></div>`; used++; } /* v841：熊の胆の続き（外せない） */
  const lags = lagsOf(u, plan), lagT = lagTOf(u, plan), pre = preOf(u, plan);
  plan.forEach((a, j) => { const c = E.CARDS[a.c]; for (let q = 0; q < pre[j] && used < (G.st.temax || 4); q++) { tl += `<div class="slot delay">${(lagT[j] || [])[q] === 'またぐ' ? '人を<br>またぐ' : '戸を<br>開ける'}</div>`; used++; } for (let q = 0; q < E.cT(plan, j); q++) tl += `<div class="slot cardslot ${q ? 'cont' : ''} ${j === plan.length - 1 && G.justAdded && !q ? 'arrive' : ''}" onclick="removeAt(${j})"><img src="${cardImg(a)}" alt="${c.n}">${q ? '<b>続</b>' : sideBadge(a)}${!q && E.cT(plan, j) < c.t ? '<i class="tq">時1</i>' : ''}${!q && (E.cT(plan, j) > c.t || E.LT(a) && E.cT(plan, j) > 1) ? T2 : ''}${q ? '' : aimTag(u, a, j) + stnTag(u, a, j)}</div>`; used += E.cT(plan, j); for (let q = (lags[j - 1] || 0) + pre[j]; q < lags[j] && used < (G.st.temax || 4); q++) { tl += `<div class="slot delay">${(lagT[j] || [])[q - (lags[j - 1] || 0)] || '遅れ'}</div>`; used++; } });
  for (let k = used; k < (G.st.temax || 4); k++) tl += `<div class="slot empty">${k + 1}</div>`;
  tl += '</div>';
  h += tl + aimRow(u) + stnRow() + `<div class="lseg${t4}"><span>視界</span>${[1, 2, 3, 4, 5].slice(0, G.st.temax || 4).map(k => `<button class="${G.losSeg === k ? 'on' : ''}" onclick="G.losSeg=G.losSeg===${k}?0:${k};render()">${k}</button>`).join('')}</div>` + `<div class="inkbtns"><button onclick="undoCard()">一枚<br>戻す</button><button onclick="G.plans[G.sel]=[];followFloor();render()">消す</button></div>`; // 任せる・全員任せるは v183 で消した（autoPlan・autoAll の関数は残す）
  // カード
  const s0 = E.applyPlan(st, u, plan);
  const groups = [['構え', ['stance', 'misue', 'wait']], ['攻め', ['fumi', 'cut', 'thrust']], ['受け', ['block', 'parry']],
    // 移動と向きは 3×3 のます目（null は空き）。階段は移動のまん中の列
    ['移動', [['fwd', 'l'], 'run', ['fwd', 'r'], 'stepl', null, 'stepr', ['back', 'l'], null, ['back', 'r']]], ['向き', ['tl', 'about', 'tr', 'hiku' /* v836：用心棒だけに出る。向きの札のすぐ下 */, 'muke', 'ugokuna' /* v869：新選組だけに出る（賭場改め）。向きの札のすぐ下 */, 'kuma', 'open', 'close', 'take', 'kane', 'saga', 'koishi', 'hikizu', 'akari', 'yobu']]] /* v753：熊の胆は「向き・他」へ（ダルマさん 2026-12-26 23:28） */ /* v692：「他」は向きのタブの2段目（ダルマさん 2026-12-25「ア」） */;
  if (st.kk) { groups[0][1].push('nuku'); groups[4][1].unshift('tsure', 'kagi', null); if (!st.kk.al && !s0.nk) { groups.splice(0, 3); groups.unshift(['約束', ['kae', 'tashi', 'nuku', 'shikomi', 'wait']]); } else if (u.saya && !s0.armed) { const g = groups.splice(0, 1)[0]; g[1] = ['nuku', 'wait']; g[0] = '抜く'; groups.splice(0, 2, g); } } // v870：約束の間は、攻め・受け・構えを出さない
  const left = (G.st.temax || 4) - u.delay - E.planTime(plan) - (s0.lag || 0);
  let hint = '', tip = null;
  if (E.isStairs(s0.fl, s0.i)) hint = '階段の上にいます。守り−2、振り返る・後ろへは時間＋1。ふつうの「前へ」で上り下りします。';
  else if (OPEN(st.kind)) tip = ['読み合いのコツ', '2マス先の相手には「踏み込む」＋攻め（合わせて時2・攻め＋1）。受けは相手の構えを見て選ぶ：上段（面・片手面）・八相（袈裟・小手）は「鎬で受ける」、下段（逆袈裟・突き）は「払う」、中段（胴・突き）は読み。駒は角（マスの頂点）を向き、正面は前の120°（斜め前の2マス先も入る）。相手の真横から打つと攻め＋1で受けも効かない。樽や大八車の陰や、相手の真後ろ（見えない60°）から打つと不意打ち（受けが効かない）。'];
  else if (s0.fl === 0 && u.side === 'mima') hint = '二階へは、「二階へ」の札のある上り口（矢印のマス）から階段を「前へ」で上ります。二階のマスをタップすると、道すじの殺陣札が並びます。';
  { const bw = E.backWarn(st, u, plan); if (bw) hint = `${bw.name}に背を見せて動きます。3マス以内で見られていると、動く札1枚ごとに1手遅れ、つぎの「走る」は1マスになります（前の3マス以内に見えている敵がいれば遅れません）。`; } // v585
  { // 計画の道すじ：敵のいるマスへは進めない。味方とは同じマスで同じときに重なると、ひと息待つ
    const sim = E.applyPlan(st, u, plan), foe = sim.path.slice(1).map(([f, i]) => st.units.find(v => v.side !== u.side && !v.out && v.fl === f && v.i === i)).find(Boolean);
    const cf = allyClash().find(c => c.ids.includes(u.id));
    if (foe) hint = `<b>${foe.short}のいるマスへは進めません。</b>` + (hint ? '<br>' + hint : '');
    else if (cf) hint = `<b>！ ${cf.seg}手目に${cf.ids.filter(x => x !== u.id).map(x => vU(st.units[x]).short).join('・')}と同じマスになります。後の人はひと息待ちます（1回まで）。</b>` + (hint ? '<br>' + hint : ''); }
  { const L = planLate(); if (L) { const c = E.CARDS[L.a.c], n = L.a.c === 'cut' ? L.a.t : L.a.c === 'stance' ? L.a.s + 'の構え' : c.n; hint = `<b>${vU(L.u).short || L.u.name}の「${n}」は、このままでは間に合いません。</b>先に戸を開ける人の予定が変わったときは、札を置き直してください。` + (hint ? '<br>' + hint : ''); } }
  if (G.msg) hint = G.msg; else if (!hint && !tip) tip = ['操作のコツ', '盤のマスをタップすると、そこまでの移動の殺陣札が自動で並びます。階段のマスをタップすると上り下りまで並びます。'];
  const tn = E.terrAt(st, s0.fl, s0.i); /* v939（ダルマさん 2027-01-01 17:25〜17:30「あ」・見本ア）：計画中の知らせは、右の欄でなく下のバーに（goal.js の drawHint）。押すボタンの入った物だけ、右の欄に残す */
  const btn = hint.includes('<button'); if (isy && (hint && !btn || tn)) isy = isy.replace(/<\/b>.*<br>/, '</b>　'); /* ほかの知らせと重なるときは、防ぎ方だけにしてバーに収める */ G.barHint = [btn ? '' : hint, isy, tn ? `${plan.length ? '行き先' : '足もと'}：${TERR[tn][3]}` : ''].filter(Boolean).join('<br>');
  if (btn) h += `<div class="hint">${hint}</div>`; else if (!hint && tip) h += tipHTML(tip[0], tip[1]);
  // 札は種類ごとのタブで、選んでいる種類だけを大きく出す
  const shown = [];
  for (const [gname, list] of groups) { if (u.kt && gname === '攻め') continue; /* v921：勝海舟は斬らない */ let body = '', fbox = false;
    const grid = gname === '移動' || gname === '向き', gap = '<span class="hcard hgap"></span>';
    for (const e of list) { if (e === null) { body += gap; continue; } const [k, sd] = Array.isArray(e) ? e : [e]; const c = E.CARDS[k];
      if (OPEN(st.kind) && !st.items.length && k === 'take') { if (grid) body += gap; continue; }
      if (['nuku', 'kae', 'tashi', 'tsure', 'kagi'].includes(k) && !st.kk) continue; if (k === 'nuku' && (!u.saya || u.yt || s0.armed)) continue; if (k === 'kae' && !(u.id === st.kk.wt && G.me === 'tosa' || u.id === 8) || k === 'kae' && st.kk.xch || k === 'shikomi' && !(u.sp || []).includes('shikomi')) continue; // v870
      if (k === 'ugokuna' && !u.koe) continue; // v771：賭場改めだけの札
      if (k === 'muke' && !(st.kind === 'aratame' && u.side === 'mima')) continue; // v869
      if (k === 'koishi' && !((st.sn || st.kind === 'honma') && u.side === 'tosa')) continue; // v822
      if (k === 'yobu' && !(st.dc && u.side === 'tosa' && u.hd)) continue; // v913
      if (k === 'akari' && !(st.dc && st.dc.by === u.id)) continue; // v906
      if (k === 'hikizu') { if (st.sn && u.side === 'tosa' && st.units.some(w => w.side === 'mima' && w.out)) { const a = hkCard(u), b = cardBtn(c, a, c.n); body += a.q ? b.replace('</button>', T1 + '</button>') : b; } continue; } // v883：倒れた見張りがいるときだけ出す
      if (k === 'hiku' && !(st.wn && u.side === 'tosa' && st.wn.tr.maki && !st.wn.tr.maki.dn)) continue; // v835・v864：薪の山を選ばなければ出ない
      if (k === 'saga' && !(st.wn && st.wn.k !== 'sz' ? (q => q.by == null || G.st.units[q.by].side !== u.side)(E.wnSide(st.wn, u.side)) && (u.side === 'mima' ? !E.wnHold(st, u) : st.wn.at != null) : st.sn && u.side === 'tosa' && st.sn.by == null)) continue; // v817：忍び込みの用心棒だけの札
      if (k === 'kane' && !((st.kind === 'oshigari' && u.side === 'tosa' || st.kind === 'serizawa' && u.side === 'mima') && st.kane && st.kane.by == null)) continue; // v777：押し借りの浪士だけの札
      if (k === 'take' && st.kind === 'aratame' && !(u.fukuro && !u.armed)) { if (grid) body += gap; continue; }
      if ((k === 'close' || k === 'open') && !E.SHO[s0.fl].includes(1)) { if (grid) body += gap; continue; } // 戸のない盤では出さない
      if (sd) { body += bkMark(k, plan, cardBtn(c, { c: k, s: sd }, `${c.n}・${k === 'fwd' ? (sd === 'l' ? '左前' : '右前') : (sd === 'l' ? '左後ろ' : '右後ろ')}`)); continue; }
      if (k === 'fumi') { body += cardBtn(c, { c: k, s: 'l' }, `${c.n}・左前`) + cardBtn(c, { c: k, s: 'r' }, `${c.n}・右前`) + /* v442：左前・右前の2枚 */ '<div class="fplus"><b>＋</b>つぎに攻め<small>時1・攻め＋1</small></div><div class="fbox">'; fbox = true; continue; } // v352：踏み込むは攻めと組んで使う
      if (k === 'misue') { const L = misueFoes(u, plan); const a = { c: 'misue', v: L.length ? L[0].id : -1 }; const ok = L.length && E.canAdd(st, u, plan, a);
        body += `<button class="hcard ${ok ? '' : 'off'}" aria-disabled="${!ok}" data-a='${JSON.stringify(a)}' data-l="見据える" onclick='if (!this.classList.contains("off")) misueCard(this)' aria-label="見据える"><img src="${cardImg(a)}" alt="見据える"></button>`; continue; }
      if (k === 'stance') { for (const sv of ['上段', '中段', '下段']) { const a = { c: k, s: sv }; body += cardBtn(c, a, `構える・${sv}`); } continue; }
      if (k === 'cut') { for (const t of ['面', '片手面', '袈裟', '逆袈裟', '胴', '小手']) { const a = { c: k, t }; if (!E.TECH[t].includes(s0.stance)) continue; body += bkMark(k, plan, cardBtn(c, a, `斬る・${t}`), t); }  continue; }
      if (k === 'fwd' || k === 'back') { for (const sd of ['l', 'r']) body += cardBtn(c, { c: k, s: sd }, `${c.n}・${k === 'fwd' ? (sd === 'l' ? '左前' : '右前') : (sd === 'l' ? '左後ろ' : '右後ろ')}`); continue; }
      if (k === 'thrust' && (u.tr || []).includes('yari')) { body += bkMark(k, plan, cardBtn(c, { c: k, y: 1 }, '槍突き')); continue; } // v519：槍の人の突きは「槍突き」の札
      body += bkMark(k, plan, cardBtn(c, { c: k }, c.n)); }
    { const spk = gname === '攻め' ? 'atk' : gname === '受け' ? 'def' : ''; if (spk) for (const k of u.sp || []) if (E.CARDS[k].k === spk) body += cardBtn(E.CARDS[k], { c: k }, E.CARDS[k].n).replace('class="hcard', 'class="hcard spc'); } // v691（ダルマさん 2026-12-25 15:28「イ」）：特技の札は攻め・受けのタブに、印を付けて入れる
    if (fbox) body += '</div>';
    if (body.replace(/<span class="hcard hgap"><\/span>/g, '')) shown.push([gname, body]); }
  const cur = shown.find(g => g[0] === G.ctab) || shown.find(g => g[0] === '攻め') || u.kt && shown.find(g => g[0] === '移動') || shown[0];
  h += `<div class="tabs">${shown.map(g => `<button class="${g === cur ? 'on' : ''}" onclick="G.ctab='${g[0]}';render()">${g[0] === '向き' ? '向き・他' : g[0]}${g[0] === '受け' && (u.sp || []).some(k => E.CARDS[k] && E.CARDS[k].k === 'def') ? '<span class="tabsp">特</span>' : ''}</button>`).join('')}</div>`;
  // 酔い：移動のタブで、動く殺陣札がもう出せないときだけ、札の上に帯を出す
  if (cur[0] === '移動' && u.drunk > 0 && plan.filter(x => E.MOVES.includes(x.c)).length >= 2) h += `<div class="drunkbar">🍶 酔い：動く殺陣札は1巡に2枚まで（あと${u.drunk}巡）</div>`;
  h += `<div class="cards"><div class="cg ${cur[0] === '移動' || cur[0] === '向き' ? 'g3' : ''}">${cur[1]}</div></div>`;
  P.innerHTML = `<div class="pmain">${h}${bottomButtons(u)}</div>`;
}
function setupHTML() {
  const st = G.st, mine = st.units.filter(u => u.side === G.me && !u.kago && !u.npc && !u.wt), u = st.units[G.sel], far = outOfCommand(st), lead = mine.find(m => m.lead);
  return `<div class="pmain"><div class="head"><b>${st.deploy && st.deploy[G.me] ? '配置' : '向き'}</b>　${sideName(st.kind, G.me)}<button class="help" onclick="$('#help').style.display=''">？</button></div>
    <div class="roster"${st.kk || st.dc && G.me === 'tosa' ? ' style="display:none"' : ''}>${mine.map(arU).map(m => `<button class="seal ${G.pick && m.id === G.sel ? 'on' : ''}" onclick="pickUnit(${m.id})"><span class="ring">${face(m)}</span><b>${m.short}</b><small>${!st.command ? '' : m.lead ? '隊長' : far.includes(m.id) ? '指揮外（遅れ1）' : '指揮内'}</small></button>`).join('')}</div>
    ${wnCan() ? `<div class="wntb"><button class="${wnOn() ? '' : 'on'}" onclick="wnMode(false)">駒</button><button class="${wnOn() ? 'on' : ''}" onclick="wnMode(true)">罠</button></div>` : st.wn && G.me === 'tosa' ? '<div class="hint">罠の場所は、戸面を受け持つ相方が決めます。</div>' : ''}${st.kind === 'aratame' && G.me === 'tosa' ? arSetupHTML() : ''}${st.kk ? kkSetupHTML() : ''}${st.dc && G.me === 'tosa' ? dcSetupHTML() : ''}
    <div class="hint">${st.kk && !G.msg ? '<b>相手には見えません</b>。駒を選んで、枠の中のマスをタップすると置き直せます。' : wnOn() && !G.msg && isSz() ? '4つの罠を、<b>4つとも</b>仕掛けます。罠を選んで<b>光っている所</b>をタップすると、そこへ移ります。罠どうしは、4マス以上離します。' : wnOn() && !G.msg ? '6つのうち<b>5つ</b>を仕掛けます。罠を選んで<b>光っている所</b>をタップすると、そこへ移ります。使わない罠を押すと、選んでいる罠と入れ替わります。' : G.msg || !(st.deploy && st.deploy[G.me]) ? G.msg || '始める前に、味方の向きを決めます。駒を選んで、まわりのマスをタップするとそちらを向きます。駒をもう一度タップしても回ります。置く場所は変えられません。' : st.kind === 'aratame' && G.me === 'tosa' ? '選んだ客をもう一度タップすると向きが回ります。' : `駒を選んで、<b>灰色の枠の中</b>のマスをタップして置きます。選んだ駒をもう一度タップすると向きが回ります。${lead && st.command ? `隊長の${lead.short}から6マス以上離れた駒は、動き出しが1遅れます。` : ''}${st.kind === 'omiya' ? G.me === 'tosa' ? '<br><b>龍馬と中岡は二階のいちばん南の八畳、藤吉は一階の中廊下か店の間</b>に置けます。刀は、龍馬のものが右の壁ぎわ、中岡のものが左の壁ぎわにあり、動きません。離れて座ると、取りに行くまで素手です。' : '<br><b>表（店先の土間）と裏（裏木戸のそば）</b>に、4人を自由に分けられます。表からは店の奥の階段で、裏からは裏庭に積んだ醤油樽（Q17→R16→R17）をつたって、二階へ上がれます。' : ''}${st.kind === 'yagi' && G.me === 'tosa' ? '<br><b>3つの部屋のどこで寝ていてもかまいません。</b>刀は枕元（すぐそばのマス）へ、いっしょに動きます。刺客には、見つかるまで居場所は分かりません。' : ''}${['yagi', 'yagi2'].includes(st.kind) && G.me === 'mima' ? '<br><b>北の庭と南の庭、どちらにも置けます。</b>4人の分け方は自由です（4人とも片側でもかまいません）。' : ''}`}</div>
    ${wnOn() ? wnSetupHTML() : `<div class="inkbtns"><button onclick="turnUnit(-1)">左を<br>向く</button><button onclick="turnUnit(1)">右を<br>向く</button><button onclick="resetSetup()">最初の<br>配置</button></div>`}
    ${G.pick && u && st.terr && st.terr[u.i] ? `<div class="hint">${arU(u).short}の足もと：${TERR[st.terr[u.i]][3]}</div>` : ''}
    ${st.terr ? `<div class="hint">${Object.keys(TERR).filter(k => Object.values(st.terr).includes(k)).map(k => `<b style="color:${TERR[k][2]}">${TERR[k][0]}</b> ${TERR[k][3]}`).join('<br>')}</div>` : ''}
    <div class="row gorow"><button class="big go" onclick="deployDone()">${st.deploy && st.deploy[G.me] ? 'この配置で始める' : 'この向きで始める'}</button></div></div>`;
}
function lanesHTML() {
  const f = G.playFrame, seg = f ? f.seg : 0, st = G.st; if (!G.lastPlans) return '';
  const rows = st.units.filter(u => st.dc && u.side !== G.me && dcU(u).hd ? false : u.yt && !(f && f.units[u.id].hd) ? false : u.side === G.me ? true : !(u.kyaku && !((G.peek && G.peek[u.id] || (f ? f.units[u.id].rev : u.rev)) && u.spy && !dimOf(u.id))) /* v854：正体の分からない客の札は出さない */ && ((f && f.vis.has(u.id)) || (G.everSeen && G.everSeen.has(u.id)))).map(vU);
  const lt = u => { const e = f && (f.ev || []).find(e => e.kind === 'late' && e.d && e.d.who === u.id && e.d.n); return e && u.side === G.me ? (G.lastPlans[u.id] || []).length - e.d.n : 1e9; }; // v913
  return '<div class="lanes">' + rows.map(u => { const lk = lt(u); let t = G.delay0[u.id] || 0, cells = '';
    const kc = (G.kc0 || [])[u.id] || 0; for (let k = 0; k < t && k < 5; k++) cells += k < t - kc ? `<div class="lc dl">遅</div>` : `<div class="lc up"><img class="b" src="cards/back.jpg?v=154"><img class="f" src="${cardImg({ c: 'kuma' })}"><b>続</b></div>`;
    for (const [j, a] of (G.lastPlans[u.id] || []).entries()) { const c = E.CARDS[a.c], ct = E.cT(G.lastPlans[u.id], j); if (t >= (G.st.temax || 4)) break; const pr = ((G.pres || [])[u.id] || [])[j] || 0; for (let q = 0; q < pr && t < (G.st.temax || 4); q++) { cells += `<div class="lc dl">${((G.lagTs || [])[u.id] || [])[j]?.[q] === 'またぐ' ? '跨' : '戸'}</div>`; t++; } const end = t + ct; const open = end <= seg, now = end === seg;
      for (let q = 0; q < ct && t + q < (G.st.temax || 4); q++) cells += `<div class="lc ${open ? 'up' : ''} ${now && j < lk ? 'now' : ''} ${q ? 'cont' : ''}"${j >= lk ? ' data-lt="1"' : ''}><img class="b" src="cards/back.jpg?v=154"><img class="f" src="${cardImg(a)}">${q ? '<b>続</b>' : sideBadge(a)}${!q && ct < c.t ? '<i class="tq">時1</i>' : ''}</div>`; t = end; const L = (G.lags || [])[u.id] || []; if (L[j] - pr > (L[j - 1] || 0) && t < 5) { cells += `<div class="lc dl">遅</div>`; t++; } }
    for (let k = t; k < 5; k++) cells += `<div class="lc em"></div>`;
    return `<div class="lane ${u.side === G.me ? 'mine' : 'foe'}"><b>${u.short}</b><div class="lcs">${cells}</div></div>`; }).join('') + '</div>';
}
// 前へ・後ろへは、右か左かを小さな札で見せる
const sideBadge = a => (a.c === 'fwd' || a.c === 'back' || (a.c === 'fumi' && a.s)) ? `<i class="sdb">${a.s === 'l' ? '左' : '右'}</i>` : '';
// v874（ダルマさん 2026-12-30 13:37「あ3」）：回数の決まった札の下に、残りの丸。使った分は灰色の丸に朱の斜線。札を並びに置いた時点で1つ減らす
function usePips(a) { const n = E.useN(G.st, a.c); if (!n) return ''; const used = ((G.st.units[G.sel].spUsed || {})[a.c] || 0) + (G.plans[G.sel] || []).filter(x => x.c === a.c).length, left = Math.max(0, n - used);
  return `<span class="upips" aria-label="のこり${left}回">${Array.from({ length: n }, (_, k) => `<svg viewBox="0 0 15 15">${k < left ? '<circle cx="7.5" cy="7.5" r="5.2" fill="#f0c75e" stroke="#f0c75e" stroke-width="1.4"/>' : '<circle cx="7.5" cy="7.5" r="5.2" fill="none" stroke="#8d8168" stroke-width="1.4"/><line x1="2.2" y1="12.8" x2="12.8" y2="2.2" stroke="#e0503f" stroke-width="2" stroke-linecap="round"/>'}</svg>`).join('')}</span>`; }
function cardBtn(c, a, label) {
  const ok = E.canAdd(G.st, G.st.units[G.sel], G.plans[G.sel], a);
  return `<button class="hcard ${c.uses ? 'us ' : ''}${ok ? '' : 'off'}" aria-disabled="${!ok}" data-a='${JSON.stringify(a)}' data-l="${label}" onclick='if (!this.classList.contains("off")) addCard(${JSON.stringify(a)}, this)' aria-label="${label}"><img src="${cardImg(a)}" alt="${label}">${sideBadge(a)}${usePips(a)}</button>`;
}
// v692（ダルマさん 2026-12-25「ア」）：「後ろへ」を続けると2枚目から2手。札の「時1」を金色の「時2」に変える
const T2 = '<em class="t2">時<b>2</b></em>', T1 = '<em class="t2">時<b>1</b></em>';
const bkMark = (k, plan, h, t) => plan.length && (E.SLOWM(k) && E.SLOWM(plan[plan.length - 1].c) || E.LT({ c: k, t }) && E.LT(plan[plan.length - 1])) /* v865：軽い技の続き */ ? h.replace('</button>', T2 + '</button>') : h;
// v706（ダルマさん 2026-12-25 23:47「イ」）：2台で決定を待つあいだ、自分が出した札を見せ、下に「決定を取り消す」（v712 で名を変えた）を置く
function waitHTML() { const w = G.coop ? '相方' : '相手', none = G.coop && !G.st.units.some(u => myU(u) && !u.out), T = G.st.temax || 5, can = G.net && typeof NET !== 'undefined' && NET.canCancel && !/Claude の札を待っています/.test(G.netMsg || ''), set = !!G.setupWait, rm = G.net && typeof NET !== 'undefined' && NET.room;
  const cl = /Claude の札を待っています/.test(G.netMsg || ''), md = !set && G.mateDone && !cl; // v736：何を待っているのかを、そのとおりに書く
  const msg = cl ? `部屋 ${rm || ''}：2人とも決定済み。部屋を作った方がチャットで「手番」` : md ? `${w}は決定済みです。札をそろえています（${w}の iPad が眠っていると進みません。画面をつけてください）` : G.netMsg && !/を待っています$/.test(G.netMsg) ? G.netMsg : rm ? `部屋 ${rm}` : '';
  const rows = set || !can ? '' : G.st.units.filter(u => myU(u) && !u.out && !u.kago).map(u => { let c = '', t = 0; for (let q = 0; q < (u.delay || 0) && t < T; q++, t++) c += q < E.lagOf(u) ? '<i>遅</i>' : `<img src="${cardImg({ c: 'kuma' })}" alt="熊の胆の続き">`; const P = G.plans[u.id] || []; P.forEach((a, k) => { if (t >= T) return; c += `<img src="${cardImg(a)}" alt="${E.CARDS[a.c].n}">`; t += E.cT(P, k); }); for (; t < T; t++) c += '<i></i>'; return `<div class="wp"><b>${u.short || u.name}</b>${c}</div>`; }).join('');
  if (cl && typeof VS !== 'undefined') { // v762：Claude を待つ間は、部屋を作った方と同じ画面（届いた・考え中・札を置く、残り時間の棒、出した札）
    const v = G.vsMate || (G.vsMate0 && G.vsMate0.turn === G.st.turn ? G.vsMate0 : (G.vsMate0 = { turn: G.st.turn, t0: Date.now() })), r2 = G.st.units.filter(u => myU(u) && !u.out && !u.kago).map(u => { let c = '', t = 0; for (let q = 0; q < (u.delay || 0) && t < T; q++, t++) c += q < E.lagOf(u) ? '<i>遅</i>' : `<img src="${cardImg({ c: 'kuma' })}" alt="熊の胆の続き">`; const P = G.plans[u.id] || []; P.forEach((a, k) => { if (t >= T) return; c += `<img src="${cardImg(a)}" alt="${E.CARDS[a.c].n}">`; t += E.cT(P, k); }); for (; t < T; t++) c += '<i></i>'; return `<div class="wp"><b>${u.short || u.name}</b>${c}</div>`; }).join('');
    return `<div class="wwrap vsw"><div id="vsst">${VS.statHTML(v)}</div>${r2}<details class="log"><summary>ほか（記録）</summary><p class="vst">チャットで「手番」と送るのは、部屋を作った方です。</p>${logHTML()}</details><div class="wfoot"><button class="wre" onclick="NET.check()">⟳ 再確認</button></div></div>`; }
  return `<div class="wwrap"><div class="wt">${cl ? 'Claude の札を待っています…' : md ? '2人とも決定しました' : `${w}の${set ? (G.st.deploy ? '配置' : '向き') : '決定'}を待っています…`}</div>${none ? '<div class="ws">自分の剣客はもういないので、決定は自動で進みます</div>' : ''}${msg ? `<div class="ws">${msg}</div>` : ''}${rows}${can && !md ? `<div class="ws">${w}が決めるまでは、取り消して直せます</div>` : ''}${logHTML()}<div class="wfoot">${can ? '<button class="wcan" onclick="NET.cancel()">決定を取り消す</button>' : ''}<button class="wre" onclick="NET.check()">⟳ 再確認</button></div></div>`; }
function bottomButtons(u) {
  let tags = '';
  return `<div class="row gorow">${tags}<button class="big go" onclick="commit()">完了</button></div>`; }
// v654：間に合わなかった札の知らせは、味方の分だけ出す
// v684：見えていない相手の戸の開け閉めは、聞こえたときだけ、だれとは言わずに知らせる
const doorHid = e => e.d && e.d.type === 'dr' && !G.st.over && G.st.units[e.d.by].side !== G.me && e.d.h !== 1;
const evText = e => dimText(e, doorHid(e) ? `どこかで戸の${e.d.shut ? '閉まる' : '開く'}音がした` : arText(e.t));
function dimText(e, t) { if (!e.dm || G.me !== 'mima' || G.st.over) return t; for (const n of e.dm) t = t.split(n).join('客のだれか'); return t; } // v854
// v685：見えていない相手の動き（進めない・ぬかるみ・刀を取った・構えた・萎縮など）は、対局が終わるまで記録に出さない
const moveHid = e => e.d && e.d.type === 'yo' && !e.d.h && G.st.units[e.d.who].side !== G.me && !G.st.over || e.w != null && !e.z && !G.st.over && !(e.d && e.d.type === 'dr') && G.st.units[e.w].side !== G.me;
const lateOK = e => !moveHid(e) && !(doorHid(e) && !e.d.h) && (e.kind !== 'late' || !e.d || !G.st.units[e.d.who] || G.st.units[e.d.who].side === G.me);
function logHTML(open) {
  const L = G.st.log.filter(lateOK).slice(-40).reverse();
  return `<details class="log" ${open ? 'open' : ''}><summary>記録</summary>${L.map(e => `<div class="ev ${e.kind}">T${e.turn}-${e.seg}　${evText(e)}</div>`).join('')}</details>`;
}
// v895（ダルマさん 2026-12-30 23:09「赤枠内は非表示にする」）：札の欄の下に続いていた「記録・最初のメニューへ・同期の方法・システムログ」はやめた。記録は「メニュー」から、同期の方法は「設定」、ログと最初へは下のバーとメニューにある
function showRec() { let el = $('#book'); if (!el) { el = document.createElement('div'); el.id = 'book'; el.onclick = e => { if (e.target === el) el.remove(); }; document.body.appendChild(el); }
  const L = G.st.log.filter(lateOK).slice(-200).reverse(); el.innerHTML = `<div class="bbox"><div class="btabs"><button class="on">記録</button><button class="bx" onclick="$('#book').remove()">✕</button></div><div class="bbody brec">${L.length ? L.map(e => `<div class="ev ${e.kind}">${e.turn}巡${e.seg}　${evText(e)}</div>`).join('') : '<p class="bnote">まだ何も起きていません</p>'}</div></div>`; }
// v708（ダルマさん 2026-12-26 00:03）：上ったら二階、下りたら一階を自動で出す（計画の札を足す・戻すとき、再生のとき）
// 階段・積んだ樽の上では：二階につながる段＝二階、一階につながる段＝一階。中ほどと、両方につながる段は、下から来たら二階・上から来たら一階
const offStair = v => !!v && !E.isStairs(v.fl, v.i);
const stepKind = v => { let hi = false, lo = null; for (let d = 0; d < 6; d++) { const t = E.stepTo(v.fl, v.i, d); if (!t || E.isStairs(t[0], t[1])) continue; if (t[0] === v.fl) hi = true; else lo = t[0]; } return { hi, lo }; };
function floorOf(v, from) { if (offStair(v)) return v.fl; const K = stepKind(v); if (K.hi && K.lo == null) return v.fl; if (!K.hi && K.lo != null) return K.lo;
  if (!from || (from.fl === v.fl && from.i === v.i)) return null; const low = E.pairOf(v.fl) ? E.pairOf(v.fl).lo : 0, F = stepKind(from);
  if (offStair(from)) return from.fl === v.fl ? low : v.fl; return F.lo != null && !F.hi ? v.fl : F.hi && F.lo == null ? low : null; }
function followFloor() { const u = G.st.units[G.sel]; if (!u || u.out || G.phase !== 'plan') return false; const P = G.plans[G.sel] || [], s = E.applyPlan(G.st, u, P); if (!s.ok) return false; const fl = floorOf(s, P.length ? E.applyPlan(G.st, u, P.slice(0, -1)) : null); if (fl == null || fl === G.floor) return false; G.floor = fl; G.scrollTo = true; return true; }
function playFloor(from, f) { let hit = null, fl = null; f.units.forEach((v, k) => { const o = from && from[k]; if (!o || !myU(G.st.units[k]) || v.out || (o.fl === v.fl && o.i === v.i) || (offStair(o) && offStair(v) && o.fl === v.fl)) return; const x = floorOf(v, o); if (x != null && (hit == null || k === G.sel)) { hit = k; fl = x; } }); if (hit != null && fl !== G.floor) { G.floor = fl; if (hit === G.sel) G.scrollTo = true; } }
function addCard(a, el) {
  const r0 = el ? el.getBoundingClientRect() : null; G.plans[G.sel].push(a); G.pick = true; G.stn = a.c === 'koishi' || a.c === 'hikizu' ? { id: G.sel, j: G.plans[G.sel].length - 1, t: G.st.turn } : null; aimAuto(); followFloor(); G.justAdded = true; render(); G.justAdded = false;
  const slots = document.querySelectorAll('.cardslot:not(.cont)'), dst = slots[slots.length - 1]; if (!r0 || !dst) return;
  const r1 = dst.getBoundingClientRect(), f = document.createElement('img'); f.src = cardImg(a); f.className = 'flycard';
  Object.assign(f.style, { left: r0.left + 'px', top: r0.top + 'px', width: r0.width + 'px', height: r0.height + 'px' }); document.body.appendChild(f);
  dst.style.visibility = 'hidden';
  requestAnimationFrame(() => requestAnimationFrame(() => Object.assign(f.style, { left: r1.left + 'px', top: r1.top + 'px', width: r1.width + 'px', height: r1.height + 'px', transform: 'rotate(0deg)' })));
  setTimeout(() => { f.remove(); dst.style.visibility = ''; }, 380);
}
// v248：手数（時間）がいちばん少ない札の並びを探す。まっすぐ2マスは「走る」1枚にまとめる（走れるときだけ）
function routeCards(s0, fl, goal) {
  const u = G.st.units[G.sel], st = G.st, best = fastRoute(st, u, s0, fl, goal);
  if (best) { const plan = G.plans[G.sel] || [], e = E.applyPlan(st, u, plan.concat(best)); if (e.ok && e.fl === fl && e.i === goal) return best; }
  return routeCards0(s0, fl, goal); }
function fastRoute(st, u, s0, fl, goal) {
  const N = E.N, key = (f, i, d, g) => ((f * N + i) * 6 + d) * 2 + (g ? 1 : 0), /* v756：g＝「前へ」で進んだすぐあと（つぎに走れる） */ soft = (f, i) => ['deep', 'mud'].includes(E.terrAt(st, f, i));
  const canRun = (f, i) => !u.norun && !E.wetAt(f, i) && !soft(f, i) && !(st.dark && !E.outdoor(f, i));
  const dist = new Map(), prev = new Map(), k0 = key(s0.fl, s0.i, s0.dir, s0.go); dist.set(k0, 0);
  let front = [[0, s0.fl, s0.i, s0.dir, !!s0.go]];
  while (front.length) { front.sort((a, b) => a[0] - b[0]); const [c, f, i, d, g] = front.shift(); const k = key(f, i, d, g); if (c > dist.get(k)) continue;
    if (f === fl && i === goal) { const cards = []; for (let x = k; prev.has(x); x = prev.get(x)[0]) cards.unshift(prev.get(x)[1]); return cards; }
    if (c >= 600) continue;
    const go = (nf, ni, nd, card, cost) => { const ng = card.c === 'fwd' && cost === 100 && nf === f && !E.wetAt(nf, ni) && !soft(nf, ni), nk = key(nf, ni, nd, ng), nc = c + cost + ((nf !== f || ni !== i) && E.bodyAt(st, nf, ni) ? 100 : 0); if (!dist.has(nk) || nc < dist.get(nk)) { dist.set(nk, nc); prev.set(nk, [k, card]); front.push([nc, nf, ni, nd, ng]); } };
    for (const s of ['l', 'r']) { const t = E.stepTo(f, i, E.fdir(d, s)); if (t) go(t[0], t[1], d, { c: 'fwd', s }, E.isDrop(f, i, E.fdir(d, s)) ? 300 : 100);
      const b = E.stepTo(f, i, E.bdir(d, s)); if (b && !E.isDrop(f, i, E.bdir(d, s))) go(b[0], b[1], d, { c: 'back', s }, 101); }
    for (const [c2, dd] of [['stepr', 2], ['stepl', 5]]) { const t = E.stepTo(f, i, (d + dd) % 6); if (t && t[0] === f) go(f, t[1], d, { c: c2 }, 101); } // v250：横に移動も使う
    go(f, i, (d + 1) % 6, { c: 'tr' }, 100); go(f, i, (d + 5) % 6, { c: 'tl' }, 100);
    if (g && canRun(f, i)) { const a = E.stepTo(f, i, E.fdir(d, 'r')); if (a && a[0] === f && !E.wetAt(f, a[1]) && !soft(f, a[1])) { const b = E.stepTo(f, a[1], E.fdir(d, 'l')); if (b && b[0] === f) go(f, b[1], d, { c: 'run' }, 101); } } }
  return null; }
function routeCards0(s0, fl, goal) {
  const key = (f, i) => f * E.N + i, prev = new Map([[key(s0.fl, s0.i), null]]), q = [[s0.fl, s0.i]];
  let found = false;
  while (q.length) { const [f, i] = q.shift(); if (f === fl && i === goal) { found = true; break; }
    for (let d = 0; d < 6; d++) { const t = E.stepTo(f, i, d); if (!t) continue; const k = key(t[0], t[1]); if (!prev.has(k)) { prev.set(k, key(f, i)); q.push(t); } } }
  if (!found) return null;
  const path = []; for (let k = key(fl, goal); k !== null; k = prev.get(k)) path.unshift([Math.floor(k / E.N), k % E.N]);
  const cards = []; let dir = s0.dir;
  for (let n = 1; n < path.length; n++) { const [pf, pi] = path[n - 1], [nf, ni] = path[n];
    const d = E.dirTo(pi, ni);
    const dr = E.isDrop(pf, pi, d); if (!dr && d === E.bdir(dir, 'l')) { cards.push({ c: 'back', s: 'l' }); continue; }
    if (!dr && d === E.bdir(dir, 'r')) { cards.push({ c: 'back', s: 'r' }); continue; }
    if (d !== E.fdir(dir, 'l') && d !== E.fdir(dir, 'r')) { // 向きを変える：d が左前（角 d）か右前（角 d−1）になる近い方へ
      const r1 = (d - dir + 6) % 6, r2 = (d + 5 - dir + 6) % 6, rot = x => Math.min(x, 6 - x), rel = rot(r1) <= rot(r2) ? r1 : r2;
      if (rel <= 3) for (let r = 0; r < rel; r++) cards.push({ c: 'tr' }); else for (let r = 0; r < 6 - rel; r++) cards.push({ c: 'tl' });
      dir = (dir + rel) % 6; }
    cards.push({ c: 'fwd', s: d === E.fdir(dir, 'l') ? 'l' : 'r' }); }
  return cards;
}
// 計画にカードを順に足す（時間切れで止まる）。足した数と、階段を越えたかを返す
function pushCards(u, plan, cards) { let added = 0, climbed = false;
  const f0 = E.applyPlan(G.st, u, plan).fl; for (const a of cards) { if (!E.canAdd(G.st, u, plan, a)) break; plan.push(a); added++; } climbed = E.applyPlan(G.st, u, plan).fl !== f0;
  return { added, climbed, rest: cards.length - added, restT: cards.slice(added).reduce((t, a) => t + E.CARDS[a.c].t, 0) }; }
function afterStairs(u, plan, r) {
  const s1 = E.applyPlan(G.st, u, plan);
  const ff = followFloor();
  if (r.climbed && E.isStairs(s1.fl, s1.i)) flashMsg('階段を上っています（守り−2）');
  else if (ff) { const hi = E.pairOf(G.floor) && E.pairOf(G.floor).hi === G.floor; flashMsg(`${hi ? '二階へ上がります' : '一階へ下ります'}。盤を${hi ? '二階' : '一階'}に切り替えました`); }
  else if (r.rest) flashMsg(`この巡はここまで。続きはあと${Math.ceil(r.restT / 5)}巡ほど`);
}
function moveTo(fl, goal) {
  const u = G.st.units[G.sel], plan = G.plans[G.sel]; if (!u || u.out) return;
  const s0 = E.applyPlan(G.st, u, plan); if (!s0.ok) return;
  if (fl === s0.fl && goal === s0.i) { const c = new DOMPoint(E.cx(goal), E.cy(goal)).matrixTransform($('#board').getScreenCTM()); return s0.i === u.i && s0.fl === u.fl ? openUnitMenu(u.id, c.x, c.y) : ownMenu(u.id, c.x, c.y, 1); } // v909：予定の行き先をもう一度押したときも、長押しと同じ窓（v251 の「右へ回る」はやめた）
  let cards;
  cards = routeCards(s0, fl, goal);
  { const fits = c => { const p = plan.slice(); for (const a of c) { if (!E.canAdd(G.st, u, p, a)) return false; p.push(a); } const e = E.applyPlan(G.st, u, p); return e.ok && e.fl === fl && e.i === goal; }; if (!cards || !fits(cards)) { const c = reachRoute(u, fl, goal); if (c && c.length && fits(c)) cards = c; } }
  if (!cards) { flashMsg('そこへは行けません'); return; }
  // 階段のマスをタップしたら、着いたあとそのまま上り下りする
  if (!cards.length) return;
  const r = pushCards(u, plan, cards);
  G.justAdded = true; render(); G.justAdded = false;
  if (!r.added) flashMsg('時間が足りません'); else afterStairs(u, plan, r);
}
function flashMsg(t) { G.msg = t; render(); setTimeout(() => { G.msg = null; render(); }, 1500); }
function removeAt(j) { G.plans[G.sel].splice(j); followFloor(); render(); }
function undoCard() { G.plans[G.sel].pop(); followFloor(); render(); }
const AIR = E.rng(Date.now() & 0xffffff);
function autoPlan(id) { G.pick = true; G.plans[id] = E.aiPlan(G.st, G.st.units[id], AIR); render(); }
function autoAll() { G.st.units.filter(myU).forEach(u => G.plans[u.id] = E.aiPlan(G.st, u, AIR)); render(); }

// ---------- 決定と解決 ----------
// v458：計画の k 手目が終わったときの場所と向き（遅れの分も数える）
function segState(u, plan, k) { let t = u.delay || 0; const p = []; for (let j = 0; j < plan.length; j++) { const q = E.applyPlan(G.st, u, plan, j + 1); t = (u.delay || 0) + E.planTime(plan.slice(0, j + 1)) + (E.applyPlan(G.st, u, plan, j).lag || 0) + (q.pre || 0); if (t > k) break; p.push(plan[j]); } const s = E.applyPlan(G.st, u, p); return Object.assign({}, u, { fl: s.fl, i: s.i, dir: s.dir, stance: s.stance }); }
// v667：ねらう相手（ダルマさん 2026-12-24）。その巡だけ、その人の攻め札はこの敵を優先する。決定のときに攻め札へ aim として書く
function aimOf(id) { const A = G.aim, k = A && A.st === G.st && A.t === G.st.turn ? A.m[id] : null, v = k != null ? G.st.units[k] : null; return v && !v.out ? v : null; }
function setAim(id, k) { if (!G.aim || G.aim.st !== G.st || G.aim.t !== G.st.turn) G.aim = { st: G.st, t: G.st.turn, m: {} }; if (k == null) delete G.aim.m[id]; else G.aim.m[id] = k; G.plans[id] = (G.plans[id] || []).map(a => { if (a.aim == null) return a; const b = Object.assign({}, a); delete b.aim; return b; }); G.aimAt = null; render(); }
// v845（ダルマさん 2026-12-29 19:39「実施」・見本ウ）：攻め札ごとの第一優先。置いた攻め札の a.aim に入れ、札の並びの下に敵の名を並べて選ぶ。決めなければ、その人のねらい（aimOf）、なければ胆の少ない敵
const isAtk = a => !!a && (E.CARDS[a.c].k === 'atk' && !['tanzutsu', 'nagi'].includes(a.c) || a.c === 'muke'); // v869：「こっちを向け」も、正面の客が2人なら名を選ぶ
function aimFoes(u, j) { const st = G.st, s = E.applyPlan(st, u, (G.plans[u.id] || []).slice(0, j)), V = E.visibleTo(st, G.me); if (((G.plans[u.id] || [])[j] || {}).c === 'muke') return st.units.filter(v => V.has(v.id) && E.arAt(s, v)); return st.units.filter(v => v.side !== u.side && !v.out && !v.bound && !v.yt && !v.kago && !E.arFree(v) && !dimOf(v.id) && V.has(v.id) && v.fl === s.fl).sort((a, b) => E.dist(a.i, s.i) - E.dist(b.i, s.i) || a.id - b.id).slice(0, 3); }
const aimAsk = (L, a) => L.length >= 2 || a.c !== 'muke' && L.some(E.arNo); // v853・v858：座敷の中の客は、名を選ばないと斬れない
function cardAim(u, a) { const v = a.aim != null ? G.st.units[a.aim] : null; return v && !v.out ? v : aimOf(u.id); }
function aimOpen(j) { const A = G.aimAt; G.aimAt = A && A.id === G.sel && A.j === j && A.t === G.st.turn ? null : { id: G.sel, j, t: G.st.turn }; render(); }
function aimPick(j, k) { const p = G.plans[G.sel], a = Object.assign({}, p[j]); if (a.aim === k) delete a.aim; else a.aim = k; p[j] = a; G.aimAt = null; render(); }
function aimAuto() { const u = G.st.units[G.sel], j = (G.plans[G.sel] || []).length - 1, a = G.plans[G.sel][j]; G.aimAt = u && isAtk(a) && !aimOf(u.id) && aimAsk(aimFoes(u, j), a) ? { id: G.sel, j, t: G.st.turn } : null; }
function aimTag(u, a, j) { if (!isAtk(a)) return ''; const v = cardAim(u, a); if (a.c === 'muke' ? !v || !aimFoes(u, j).includes(v) : !v && !aimAsk(aimFoes(u, j), a)) { if (a.c !== 'muke' || !aimAsk(aimFoes(u, j), a)) return ''; } return `<span class="aimt ${v ? '' : 'no'}" onclick="event.stopPropagation();aimOpen(${j})">${v ? v.short || v.name : '狙'}</span>`; }
function aimRow(u) { const A = G.aimAt, p = G.plans[u.id] || []; if (!A || A.id !== u.id || A.t !== G.st.turn || !isAtk(p[A.j])) return ''; const L = aimFoes(u, A.j); if (!L.length) return ''; const c = cardAim(u, p[A.j]); return `<div class="aimr"><span>${p[A.j].t || E.CARDS[p[A.j].c].n}<br>第一優先</span>${L.map(v => `<button class="${c === v ? 'on' : ''}" onclick="aimPick(${A.j},${v.id})">${v.short || v.name}</button>`).join('')}</div>${p[A.j].c !== 'muke' && L.some(E.arNo) ? '<div class="aimn">座敷の中の客は、名を選んだときだけ斬ります。ただの客を斬り倒すと負けです</div>' : ''}`; }
function stampAim() { for (const u of G.st.units) if (myU(u)) { const v = aimOf(u.id); G.plans[u.id] = (G.plans[u.id] || []).map(a => { if (E.CARDS[a.c].k !== 'atk') return a; const b = Object.assign({}, a), w = b.aim != null ? G.st.units[b.aim] : null; delete b.aim; if (w && !w.out) b.aim = w.id; else if (v) b.aim = v.id; return b; }); } }
function commit() { G.arSeen = null; G.losSeg = 0; stampAim(); E.setView(null);
  if (G.thinking || G.revealing || G.phase === 'play' || G.st.over) { sysLog('操作', `T${G.st.turn} 決定を押したが、まだ進めない（${G.thinking ? '相手が考え中' : G.revealing ? '札を伏せている' : G.phase}）`); return; } /* v441：「行動を決定」を続けて押しても、1 巡だけ進む（2 度目で次の巡まで空で進んでいた） */
  viewKeep(); pinOff(); closeUnitMenu(); G.losWho = null; G.losFrom = null; E.setPre(null); // 相手の AI の読みには使わない
  if (G.net) return NET.send();
  const st = G.st;
  if (G.vs) return VS.send(); // v449：Claude との対戦（v463：決闘のほかのシナリオも）
  G.undo = JSON.stringify({ st, plans: Object.fromEntries(st.units.filter(u => u.side === G.me).map(u => [u.id, G.plans[u.id]])), react: G.react, sel: G.sel, floor: G.floor, hist: (G.hist || []).length }); // v712：1人のときの「決定を取り消す」
  // 相手の AI：決闘・乱戦と、近江屋の土佐は「先を読む」強い AI（近江屋の見廻組は、ふつうの AI の方が龍馬を探すのがうまい）
  const smart = u => !['omiya', 'yagi2'].includes(st.kind) || u.side === 'tosa';
  const after = () => { const plans = {}; st.units.forEach(u => plans[u.id] = G.plans[u.id].slice()); aiLog(st);
    const react = () => null; // v223：身構えはなくした
    revealThen(plans, () => { if (st.judge === 'fuda') return fudaStart(plans, react); const res = E.resolveTurn(st, plans, { react }); startPlay(res); }); };
  if (st.aiLv && E.TEAMK.includes(st.kind)) { goDone(); G.thinking = true; thinkSync(); // v908：手ごわい AI。仲間全員の札をいっしょに探す（2〜3秒）。出した札は見ない
    return setTimeout(() => { if (G.st !== st) return; try { const p = E.aiTeam(st, G.me === 'tosa' ? 'mima' : 'tosa', AIR, { ms: 2500 }); for (const u of st.units) if (u.side !== G.me) G.plans[u.id] = p[u.id] || []; const I = E.teamInfo(); if (I) sysLog('AI', `T${st.turn} 手ごわい：${I.n}通り・${I.ms}ミリ秒`); } finally { G.thinking = false; thinkSync(); } after(); }, 60); }
  goDone(); G.thinking = true; setTimeout(() => { if (G.st !== st) return; G.thinking = false; /* v923：押したことがすぐ見えるよう、ボタンを先に変えてから考える */
  { const fixed = {}; // 味方どうしで先に決まった手を、次の人の読みに使う（道のふさぎ合いを減らす）
    for (const u of st.units) if (u.side !== G.me) { G.plans[u.id] = smart(u) ? E.aiSmart(st, u, AIR, Object.assign({ fixed }, st.kind === 'duel' && DUELC.ai === 'mix' ? { nash: 1, ns: 8, depth: 1, n: 20, mx: 25 } : {})) : E.aiPlan(st, u, AIR); fixed[u.id] = G.plans[u.id]; } } // v280：決闘の「読ませない」AI は、手の混ぜ方を求める fixed[u.id] = G.plans[u.id]; } }
  after(); }, 30);
}
// v953（ダルマさん 2027-01-01 23:22「ok」）：AI の出した札と、巡の始めの盤を、毎巡システムログに残す（AI の乱数は時計からなので、あとでやり直せないため）
function aiLog(st) { try { const cd = a => a.c + (a.t || a.s ? ':' + (a.t || a.s) : '') + (a.aim != null && st.units[a.aim] ? '>' + (st.units[a.aim].short || st.units[a.aim].name) : '') + (a.at != null ? '@' + E.idOf(a.at) : ''), nm = u => u.short || u.name;
  sysLog('盤', `T${st.turn} ` + st.units.filter(u => !u.out && u.i >= 0).map(u => `${nm(u)}(${u.side === G.me ? '自' : '敵'}) ${u.fl}階${E.idOf(u.i)} 向${u.dir} ${u.stance} 胆${u.life}${E.lagOf(u) ? ' 遅' + E.lagOf(u) : ''}`).join(' / '));
  sysLog('AI', `T${st.turn} 札 ` + JSON.stringify(Object.fromEntries(st.units.filter(u => u.side !== G.me && !u.out && u.i >= 0).map(u => [nm(u), (G.plans[u.id] || []).map(cd).join(',')])))); } catch (e) {} }
function goDone() { const b = [...document.querySelectorAll('#panel button.go')].find(e => e.getAttribute('onclick') === 'commit()'); if (b) { b.textContent = '決定しました'; b.style.cssText += ';background:#2b303a;color:#d9c9a3'; } }
function thinkSync() { let o = document.getElementById('aithink'); if (!G.thinking) { if (o) o.remove(); return; } if (o) return; o = document.createElement('div'); o.id = 'aithink'; o.innerHTML = '<b>相手が考えています</b>'; document.body.appendChild(o); }
// v712（ダルマさん 2026-12-26 07:51）：1人で遊ぶときも「決定を取り消す」。押してから、はじめの判定（札・さいころ）が出るまで。巡のはじめへ戻し、出した札は並べたまま残す
const canUndo = () => !!(G && G.undo && !G.net && !G.vs && !G.st.over && (G.revealing || G.phase === 'play') && $('#game').style.display !== 'none');
function undoCommit() { if (!canUndo()) return undoSync(); const U = JSON.parse(G.undo), st = G.st; G.undo = null; G.revTok = (G.revTok || 0) + 1; clearTimeout(playTimer);
  Object.assign(G, { revealing: false, animTok: (G.animTok || 0) + 1, apTok: (G.apTok || 0) + 1, asking: false, fudaPend: null, peek: null, peek0: null, fudaNet: false, waitRoll: null, autoPend: false, rolled: null, rolling: false, jq: [], judge: null, judgeLine: null, playFrame: null, frames: null, part: null, fSel: null, flash: null, everSeen: null, trails: [], fxStatic: '', pre: null, prevU: null, phase: 'plan', panelOpen: true });
  for (const k in st) delete st[k]; Object.assign(st, U.st); st.units.forEach(u => G.plans[u.id] = U.plans[u.id] || []); Object.assign(G.react, U.react); if (G.hist) G.hist.length = Math.min(G.hist.length, U.hist);
  G.sel = U.sel; G.floor = U.floor; G.scrollTo = true; E.setView(null); E.markGone(st); document.querySelectorAll('.cardslot.down').forEach(e => e.classList.remove('down')); sysLog('操作', `T${st.turn} 決定を取り消した`); flashMsg('決定を取り消しました'); }
function undoSync() { let b = document.getElementById('undobtn'); const on = canUndo(); if (!on) { if (b) b.remove(); return; } if (!b) { b = document.createElement('button'); b.id = 'undobtn'; b.textContent = '決定を取り消す'; b.onclick = undoCommit; document.body.appendChild(b); } }
// 再生の速さ（ゆっくりほど、カードを開く間を長くする）。端末に覚える
const SPDS = [['はやい', 1], ['ふつう', 1.6], ['ゆっくり', 2.3], ['とてもゆっくり', 3.2]];
let SPDI = 1; // v546：再生の速さはいつも「ふつう」
const SPD = () => SPDS[SPDI][1];
function cycleSpeed() { SPDI = (SPDI + 1) % SPDS.length; try { localStorage.setItem('cb_speed', SPDI); } catch (e) {} render(); }
function revealThen(plans, go) { E.setView(null);
  G.pre = G.st.units.map(u => ({ fl: u.fl, i: u.i, dir: u.dir, out: u.out, wounds: u.wounds, life: u.life, am: u.mods.atk, dm: u.mods.def })); preDoors(); G.lags = G.st.units.map(u => lagsOf(u, plans[u.id] || [])); G.pres = G.st.units.map(u => preOf(u, plans[u.id] || [])); G.lagTs = G.st.units.map(u => lagTOf(u, plans[u.id] || [])); G.lastPlans = plans; G.delay0 = G.st.units.map(u => u.delay); G.kc0 = G.st.units.map(u => u.kc || 0); E.setPre(null);
  const tl = document.querySelector('.tl'); if (tl) tl.scrollIntoView({ block: 'center', behavior: 'smooth' });
  document.querySelectorAll('.cardslot').forEach((el, k) => setTimeout(() => el.classList.add('down'), (250 + k * 90) * SPD()));
  G.revealing = true; const tok = G.revTok = (G.revTok || 0) + 1; setTimeout(() => { if (tok !== G.revTok) return; G.revealing = false; go(); }, 1100 * SPD()); undoSync();
}
const mapFrames = res => { const st = G.st; return res.frames.map(f => { const fake = { kind: st.kind, turn: st.turn, lamp: st.lamp, temax: st.temax, sn: f.sn, open: f.open || st.open /* v670：その手までに開いた戸。渡していなかったので、開いた戸ごしの敵が再生中に消えていた */, units: st.units.map((u, k) => Object.assign({}, u, f.units[k])) }; return Object.assign(f, { vis: E.visibleTo(fake, G.me) }); }); };
// ---- v634 数札（ダルマさん 2026-12-23）：斬り合いのたびに、判定の窓で手札から1枚えらぶ ----
// まず G.st の写しで巡を解く。人の札がまだなら止まる（pending）。そこまでを再生して、判定の窓で札を選ばせる。
// 選んだら写しで解き直す（さいころの種は同じなので、前の所は同じになる）。最後まで止まらなければ、本物の G.st を解く。
const fudaMine = s => G.st.units.some(u => u.side === s && myU(u));
function fudaHook() { let i = 0; return (s, role, info, hand) => { const k = i++; if (G.fudaPicks[k] != null) return G.fudaPicks[k]; if (G.fudaNet) { const u = G.st.units[role === 'a' ? info.att : info.tgt]; if (NET.coop && u.side !== G.me) return (G.fudaPicks[k] = E.aiFuda(G.st, s, role, info, hand)); G.fudaK = k; return null; } /* v700：2台では、斬る人・受ける人の持ち主が選ぶ。相手側の AI の札は両方の端末で同じ計算 */ if (!fudaMine(s) || G.fudaAuto) return (G.fudaPicks[k] = E.aiFuda(G.st, s, role, info, hand)); G.fudaK = k; return null; }; }
function fudaResolve() { const c = JSON.parse(JSON.stringify(G.st)), t = E.resolveTurn(c, G.fudaPlans, { react: G.fudaReact, pick: fudaHook() }); if (t.pending) { G.peek0 = c.units; return t; } G.peek = G.peek0 = null; const o = E.resolveTurn(G.st, G.fudaPlans, { react: G.fudaReact, pick: fudaHook() }); if (G.fudaNet) NET.sumCheck(G.playT); return o; }
const fudaMyTurn = () => { const P = G.fudaPend; return !!P && (!G.fudaNet || myU(G.st.units[P.role === 'a' ? P.att : P.tgt])); }; // いま選ぶのは自分か
function fudaStart(plans, react, net) { G.fudaNet = !!net; if (!net) G.fudaRemote = {}; G.asking = false; G.fudaPicks = []; G.peek = G.peek0 = null; G.fudaPlans = plans; G.fudaReact = react; G.fudaAuto = false; const res = fudaResolve(); G.fudaPend = res.pending || null; startPlay(res); }
const partOf = res => res.pending && res.part ? mapFrames({ frames: [res.part] })[0] : null; // 札を待って止まった手の、そこまでの結果
const judgeOf = f => f.ev.filter(e => e.d && ['atk', 'guard', 'rx'].includes(e.d.type) || ['out', 'drop'].includes(e.kind));
function fudaAsk(pt) { pt = pt && pt.units ? pt : G.part; G.undo = null; const P = G.fudaPend; if (G.fudaNet) { const c = (G.fudaRemote || {})['k' + G.fudaK]; if (P.moot || c != null) { G.fudaPicks[G.fudaK] = P.moot ? P.hand[Math.min(1, P.hand.length - 1)] : c; return fudaGo(); } } G.asking = true; // v700：もう届いている札はそのまま使う
  const last = G.playFrame || { open: (G.st.open || []).slice(), units: G.st.units.map(u => ({ fl: u.fl, i: u.i, dir: u.dir, out: u.out, esc: u.esc, stance: u.stance, armed: u.armed, life: u.life, saw: u.saw, rev: !!u.rev, sd: G.st.kk ? u.side : undefined, hd: G.st.kk || G.st.dc ? !!u.hd : undefined })) }; // v912：1手目から斬り合いになると、まだコマがないので巡の始めの盤を使う。開いた戸を入れていなかったので、豪商の道中で止まっていた（ダルマさんのログ 2026-12-31 17:55）
  // v918（ダルマさん 2026-12-31 21:33「壁？」）：同じ手で先に動いた人は、動いたあとの所に描く（前は動く前の所のままで、壁ごしに斬ったように見えた）。場所・向き・構え・開いた戸だけを写し、まだ見せていない札や結果は出さない
  const now = pt ? { vis: pt.vis, open: pt.open, kd: pt.kd, units: last.units.map((u, k) => { const v = pt.units[k]; return v.out && !u.out ? u : Object.assign({}, u, { fl: v.fl, i: v.i, dir: v.dir, stance: v.stance }); }) } : null, from = G.prevU || last.units;
  G.fSel = null; G.fView = null; G.jStep = (G.jStep || 0) + 1; G.playFrame = Object.assign({ vis: E.visibleTo(G.st, G.me) }, last, now, { seg: P.seg, ev: [] }); G.judge = [{ t: '', d: Object.assign({ type: 'atk', mode: 'pick', pick: P }, P) }];
  if (now) { now.units.forEach((v, k) => { const o = from[k]; if (o && o.fl === v.fl && o.i !== v.i) (G.trails = G.trails || []).push({ id: k, fl: v.fl, a: o.i, b: v.i }); }); G.prevU = now.units; }
  const L_ = G.playFrame.units, A = L_[P.att], T = L_[P.tgt]; const jf = duoFl(A, T); G.judgeLine = A && T ? { fl: jf, a: A.i, b: T.i } : null; if (A) G.floor = jf; G.panelOpen = false; render(); if (G.judgeLine) judgeScroll(G.judgeLine); if (now) animSeg(from, G.playFrame); }
function fudaSel(i) { G.fSel = i; if (G.fudaNet && G.coop) NET.view('f', { k: G.fudaK, i }); render(); }
function fudaPut() { const P = G.fudaPend; if (!P || G.fSel == null) return; if (!fudaMyTurn()) return; const c = P.hand[G.fSel]; G.fudaPicks[G.fudaK] = c; if (G.fudaNet) NET.fudaPut(G.fudaK, c); G.fSel = null; fudaGo(); }
function fudaKick() { if (G && G.phase === 'play' && G.fudaNet && G.asking && G.fudaPend && (G.fudaRemote || {})['k' + G.fudaK] != null) fudaAsk(); } // 相手の札が届いた
function fudaGo() { G.asking = false; G.waitRoll = null; G.autoPend = false; G.apTok = (G.apTok || 0) + 1; G.rolled = null; const res = fudaResolve(); G.fudaPend = res.pending || null; G.frames = mapFrames(res); G.part = partOf(res); G.jq = []; G.judge = null; G.judgeLine = null; playStep(); }
function fudaFinish() { if (!G.fudaPend) return; G.fudaAuto = true; const res = fudaResolve(); G.fudaPend = null; G.fudaAuto = false; return res; } // 飛ばすときは、残りの札を AI が選ぶ
// 札の絵（見本ア：手本引きふう。一だけ朱の字）
const fudaHTML = (n, cls = '') => `<img class="fuda ${cls}" src="fuda/${n ? 'f' + n : 'back'}.png?v=649" alt="${n || '裏'}">`; // v636：手本引きふうの札（tools/fuda_cards.py）
function pickCol(d, s, who, M, m) { const P = d.pick, nm = vU(G.st.units[who]).name, turn = s === P.role, my = turn && fudaMyTurn(), mv = turn && !my && G.fudaNet && G.coop && G.st.units[who].side === G.me, /* v737：相方の手札 */ sg = v => (v >= 0 ? '＋' : '−') + Math.abs(v), K = '〇一二三四五六';
  const box = my ? `<div class="fhand">${P.hand.map((c, i) => `<button class="fpick${G.fSel === i ? ' on' : ''}" onclick="fudaSel(${i})">${fudaHTML(c)}</button>`).join('')}</div><button class="rollbtn" ${G.fSel == null ? 'disabled' : ''} onclick="fudaPut()">この札を出す</button>`
    : mv ? `<div class="fhand">${P.hand.map((c, i) => `<span class="fpick${G.fView === i ? ' on' : ''}">${fudaHTML(c)}</span>`).join('')}</div><span class="rollwait">相方が札を選んでいます…</span>`
    : `<div class="fhand foe">${fudaHTML(0)}</div><span class="rollwait">${turn ? `${NET.coop ? '相方' : '相手'}が札を選んでいます…` : s === 'a' ? '札を伏せて出した' : G.fudaNet && myU(G.st.units[who]) ? 'つぎに、あなたが選ぶ' : '相手もこれから1枚出す'}</span>`;
  return `<div class="jpc"><div class="jph">${s === 'a' ? '攻め' : '守り'}<b>${nm}</b></div>${trChip(d, s)}${box}<table class="jpm">${M.map(([n, v]) => `<tr><td>${n}</td><td>${sg(v)}</td></tr>`).join('')}<tr class="sub"><td>修正の計</td><td>${sg(m)}</td></tr></table>${my || mv ? `<div class="fnote">小さいほど強い（一＝${s === 'a' ? '会心' : '紙一重'}）<br>${P.left ? `山 残り${P.left}枚` : `山なし（手札を使い切ると12枚を切り直す）<br>`}　出した札：${P.log.map(c => K[c]).join(' ') || 'なし'}<br>相手が出した札：${P.olog.map(c => K[c]).join(' ') || 'なし'}</div>` : ''}</div>`; }
// v664（ダルマさん 2026-12-24、見本イ）：勝負札を選ぶ窓のいちばん上に、攻めの札と受けの札（この手に出している殺陣札）を並べる
function pickTop(d) { const F = G.part || G.playFrame, now = id => F && F.units[id] && F.units[id].now, sh = id => { const u = vU(G.st.units[id]); return u.short || u.name; };
  const nmOf = a => a.c === 'cut' ? a.t : a.c === 'stance' ? a.s + 'に構える' : E.CARDS[a.c].n;
  const side = (id, k) => { const a = now(id), lag = (k === 'a' ? d.aM : d.dM).some(m => /遅れ/.test(m[0])), t = k === 'a' ? d.tech : a ? nmOf(a) : lag ? '遅れ' : '札なし';
    return `<div class="pt1 ${k}">${a ? `<img src="${cardImg(a)}" alt="${nmOf(a)}">` : `<span class="none">${lag ? '遅れ<br>' : ''}札なし</span>`}<div><small>${k === 'a' ? '攻め' : '守り'}</small><b>${sh(id)}</b><em>${t}</em></div></div>`; };
  return `<div class="ptop">${side(d.att, 'a')}<i>→</i>${side(d.tgt, 'd')}</div>`; }
function pickPop(d) { const nm = id => G.st.units[id].name;
  return `<div class="jpa">${pickTop(d)}<div class="jpcols">${pickCol(d, 'a', d.att, d.aM, d.am)}<div class="jpvs">対</div>${pickCol(d, 'd', d.tgt, d.dM, d.dm)}</div></div>`; }
function startPlay(res) {
  const st = G.st;
  G.frames = mapFrames(res); G.part = partOf(res); G.jq = []; G.fShown = {};
  st.units.forEach(u => G.plans[u.id] = []);
  G.prevU = G.pre || st.units.map(u => ({ fl: u.fl, i: u.i, dir: u.dir })); G.trails = []; G.fxStatic = '';
  G.phase = 'play'; G.panelOpen = false; G.playIdx = 0; G.rcSeen = {}; $('#panel').scrollTop = 0; playStep();
}
let playTimer = null;
// v858（ダルマさん 2026-12-29 23:52「やったかどうかがわからない」）：賭場改めの演出。「動くな！」と、顔が分かったときを、盤の上に大きく出してから進む
const arKey = e => `${e.seg}|${e.t}`, arEvs = f => !f ? [] : f.ev.filter(e => e.d && (e.d.type === 'tobasu' || !['aratame', 'karakuri'].includes(G.st.kind) ? ['tobasu', 'izo', 'dc'].includes(e.d.type) || e.d.type === 'yo' && !moveHid(e) || e.d.type === 'mi' && G.me === 'tosa' && e.d.nw && e.d.who === G.st.dc.dec && !f.ev.some(x => x.d && x.d.type === 'dc') : ['koe', 'rev', 'kote', 'muke', 'ura'].includes(e.d.type) || e.d.type === 'kk' && ['break', 'kae', 'ok', 'nige'].includes(e.d.k)) && !(G.arSeen || (G.arSeen = new Set())).has(G.st.turn + '|' + arKey(e)));
const arPre = f => arEvs(f).filter(e => ['koe', 'tobasu', 'yo'].includes(e.d.type) || e.d.type === 'muke' || e.d.knife || e.d.type === 'kk');
const kaneNow = () => (G.playFrame && G.playFrame.kn) || (G.st && G.st.kane) || {}; // v891：再生中は、そのコマの金箱
// v891（ダルマさん 2026-12-30 20:55）：押し借りの始め。番頭が、前に雇った腕利きを呼びに走る（店の側だけに見せる。だれが来るかは言わない）
function bantoFx() { arGone(); const bw = $('#boardwrap').getBoundingClientRect(), o = document.createElement('div'); o.id = 'arfx'; o.className = 'banto'; o.style.cssText = `left:${bw.left}px;top:${bw.top}px;width:${visW()}px;height:${bw.height}px`; o.innerHTML = '<div class="koe"><small>表の戸が破られた</small><b style="font-size:min(50px,8vw)">「だれか、呼んできます！」</b><small>番頭が、裏口から飛び出していった。<br>前に口入屋の世話で雇った、腕利きの所へ</small></div>'; document.body.appendChild(o); const fin = () => { if (o.parentNode) o.remove(); }; o.onclick = fin; setTimeout(fin, 4200); }
function arGone() { const o = document.getElementById('arfx'); if (o) o.remove(); }
function arFx(L, then) { arGone(); if (!L.length || G.phase !== 'play') return then(); G.undo = null; undoSync(); /* 正体や声を見たあとは、決定を取り消せない */ const e = L[0], d = e.d, U = G.st.units, st = G.st, tok = G.arTok = (G.arTok || 0) + 1; G.arSeen.add(st.turn + '|' + arKey(e));
  const bw = $('#boardwrap').getBoundingClientRect(), o = document.createElement('div'); o.id = 'arfx'; o.style.cssText = `left:${bw.left}px;top:${bw.top}px;width:${visW()}px;height:${bw.height}px`; if (d.type === 'rev' && !U[d.u].rev && G.peek0 && G.peek0[d.u].rev) { const w = G.peek0[d.u]; G.peek = Object.assign({}, G.peek, { [d.u]: Object.fromEntries(PKK.filter(k => w[k] !== undefined).map(k => [k, w[k]])) }); render(); } const u = vU(U[d.u]);
  if (d.type === 'tobasu') o.innerHTML = `<div class="koe"><small>${U[d.att].name}</small><b style="font-size:min(60px,9vw)">${d.stop ? '受けられた！' : '突き飛ばした！'}</b><small>${e.t.replace(/^.*?が/, '')}</small></div>`;
  else if (d.type === 'kk') { const [a, ...b] = e.t.split(/約束は破れた！|。/), tx = { break: '約束は破れた！', kae: '取り替え成立', ok: '本物だ', nige: '大和屋が逃げ込んだ' }[d.k], p = e.t.replace('約束は破れた！', '。').split('。').filter(x => x && !/^\s*$/.test(x)).join('<br>'); o.innerHTML = `<div class="koe"><small>${d.k === 'break' && d.u != null ? U[d.u].name + 'が刀を抜いた' : ''}</small><b style="font-size:min(${d.k === 'break' ? 76 : 58}px,9vw)">${tx}</b><small>${d.k === 'break' && d.u != null ? p.split('<br>').slice(1).join('<br>') : p}</small></div>`; }
  else if (d.type === 'yo') { const my = G.me === 'tosa'; o.innerHTML = `<div class="koe"><small>${my ? (U[d.who].tru || U[d.who]).name : st.dc.nm[d.who]}</small><b style="font-size:min(56px,8vw)">「こっちだ！」</b><small>${my ? '声が、12マス先までひびいた' : '声のした方が分かった'}</small></div>`; }
  else if (d.type === 'mi') o.innerHTML = `<div class="koe"><small>浪士が、${(U[d.who].tru || U[d.who]).short}を見つけた</small><b style="font-size:min(56px,8vw)">替え玉にかかった！</b><small>豪商かもしれないと思っている</small></div>`;
  else if (d.type === 'dc') { const w = U[d.who], n = st.dc.nm[d.who]; render(); o.innerHTML = `<div class="kao"><div class="kc"><img src="${cardOf(w)}" alt=""></div><div class="kt"><small>${n}の正体は</small><b class="${d.real ? 'red' : ''}">${d.real ? '本物の大和屋！' : `替え玉の${w.short}！`}</b><small>${d.real ? '' : '本物の大和屋は、もう1人の方だ'}</small></div></div>`; }
  else if (d.type === 'izo') { const w = document.getElementById('wnsplash'); if (w) w.remove(); o.innerHTML = `<div class="kao"><div class="kc"><img src="${cardOf(u)}" alt=""></div><div class="kt"><small>${d.by != null ? `${U[d.by].name}が倒れた` : '金箱を取られた'}。そのとき、裏庭から</small><b>岡田以蔵、<br>現れる！</b></div></div>`; }
  else if (d.type === 'koe') o.innerHTML = `<div class="koe"><small>${u.name}</small><b>動くな！</b><small>${d.w.length ? `客が${d.w.length}人、足を止めた` : ''}</small></div>`;
  else if (d.type === 'muke') o.innerHTML = `<div class="koe"><small>${u.name}</small><b style="font-size:min(64px,9vw)">こっちを向け！</b><small>${d.v != null ? `${U[d.v].nm0 || U[d.v].name}に声をかけた` : '正面に客がいない'}</small></div>`;
  else if (d.type === 'ura') o.innerHTML = `<div class="koe"><small>${u.name}は${U[d.by].name}に</small><b style="font-size:min(64px,9vw)">背を向けている</b><small>顔が見えない</small></div>`;
  else if (d.type === 'kote') o.innerHTML = d.n ? `<div class="koe"><small>${U[d.by].name}が倒れた</small><b style="font-size:min(64px,9vw)">小鉄に知らせが走る</b><small>あと${d.n}巡で駆けつける</small></div>` : `<div class="kao"><div class="kc"><img src="${cardOf(u)}" alt=""></div><div class="kt"><small>裏の縁側から</small><b>小鉄、<br>駆けつける！</b></div></div>`;
  else { const big = u.big && u.nm0, src = cardOf(big || !d.spy ? u : Object.assign({}, u, { pic: u.pic || 'rs60' })), by = d.by != null ? U[d.by].name : ''; o.innerHTML = `<div class="kao">${src ? `<div class="kc"><img src="${src}" alt=""></div>` : ''}<div class="kt"><small>${d.nm}${big ? `　じつは ${u.name}` : ''}</small><b class="${d.spy ? 'red' : ''}">${d.spy ? '長州の間者！' : 'ただの客'}</b>${d.spy ? '' : d.cut ? `<i class="s">${by}は遅れ2</i>` : '<i class="s">放免する</i>'}<small>${d.knife ? '隠し刀を抜いた' : d.cut ? `${by}が斬った` : by ? `${by}が顔を見た` : ''}</small></div></div>`; }
  document.body.appendChild(o); let done = false; const fin = () => { if (done) return; done = true; if (tok !== G.arTok) return; arGone(); if (G.phase === 'play') arFx(L.slice(1), then); }; o.onclick = fin; clearTimeout(playTimer); playTimer = setTimeout(fin, (['koe', 'muke', 'ura', 'kk', 'tobasu', 'yo', 'mi'].includes(d.type) && d.k !== 'break' ? 1700 : 2300) * Math.max(.6, SPD())); }
function playStep() {
  if (!G.frames) return; let f;
  if (G.arPost && G.arPost.length) { const L = G.arPost; G.arPost = null; return arFx(L, playStep); }
  if (G.playIdx >= G.frames.length) { if (!G.fudaPend) return endPlay();
    if (G.part && judgeOf(G.part).length > (G.fShown[G.part.sk] || 0)) f = G.part; // v643：次の札を選ぶ前に、すんだ斬り合いの結果を見せる
    else if (G.fudaPend.moot) { G.fudaPicks[G.fudaK] = G.fudaPend.hand[Math.min(1, G.fudaPend.hand.length - 1)]; return fudaGo(); } // 前の斬り合いで相手がもう倒れた：選ばせない
    else { const L = arPre(G.part); return L.length ? arFx(L, fudaAsk) : fudaAsk(); } }
  else f = G.frames[G.playIdx++]; G.playFrame = f; const from = G.prevU; G.jPrev = from; G.prevU = f.units; G.fxStatic = '';
  f.units.forEach((v, k) => { const o = from[k]; if (o && o.fl === v.fl && o.i !== v.i) G.trails.push({ id: k, fl: v.fl, a: o.i, b: v.i }); }); G.everSeen = G.everSeen || new Set(); f.vis.forEach(id => G.everSeen.add(id));
  G.flash = []; for (const e of f.ev) { if (['wound', 'heavy', 'out', 'guard'].includes(e.kind)) { /* 目立たせる */ } }
  // その場面で攻撃があった人の位置を光らせる
  f.units.forEach((v, k) => { const u = G.st.units[k]; if ((u.side === G.me || (f.vis && f.vis.has(k))) && f.ev.some(e => e.kind !== 'late' && e.t.startsWith(u.name) && /斬|突|止め/.test(e.t))) G.flash.push( /* v487：見えていない敵の所には赤い輪を出さない（居場所がばれていた） */{ fl: v.fl, i: v.i, c: u.side === G.me ? '#ffd257' : '#e0402a' }); });
  const mineFl = f.units.filter((v, k) => G.st.units[k].side === G.me && !v.out).map(v => v.fl);
  // 斬り合い・身構えなどがあった場面は止めて、判定を見せる（「次へ」で進む）
  { const L = judgeOf(f), L2 = L.slice(G.fShown[f.sk] || 0), Q = []; G.fShown[f.sk] = L.length; for (const e of L2) { if (!Q.length || !G.net && e.d && ['atk', 'guard'].includes(e.d.type)) Q.push([]); Q[Q.length - 1].push(e); } G.jq = Q.slice(1); G.judge = Q[0] || []; G.jStep = (G.jStep || 0) + 1; G.jScr = null; } // v643：斬り合いは1つずつ見せる（2台の対戦は、振る順の合図があるので今までどおりまとめて）
  playFloor(from, f); { const L = arPre(f), P = arEvs(f).filter(e => !L.includes(e)); G.arPost = f === G.part ? null : P; arFx(L, () => judgeShow(f, from)); } }
const duoFl = (A, T) => !A ? G.floor : !T || A.fl === T.fl ? A.fl : (E.pairOf(A.fl) || { lo: A.fl }).lo; // v711：段の下と上の斬り合いは、2人とも映る下の階の盤で見せる
function judgeShow(f, from) {
  if (G.judge.length) { G.undo = null; const d = G.judge.find(e => e.d && e.d.att != null); if (d) { const A = f.units[d.d.att], T = f.units[d.d.tgt]; const jf = duoFl(A, T); G.judgeLine = { fl: jf, a: A.i, b: T.i }; G.floor = jf; } else G.judgeLine = null;
    G.panelOpen = false; render(); if (G.judgeLine) judgeScroll(G.judgeLine); /* v253：判定のときは行動パネルを閉じ、斬り合う2人を判定の画面（右）にかからない左側へ */ if (from) animSeg(from, f); duelStart(f, 700 * SPD() + 150); return; } // 札の対決は、駒がすべり終わったらすぐ
  G.judgeLine = null; G.panelOpen = false; render(); const dur = animSeg(from, f); playTimer = setTimeout(playStep, dur + (f.ev.length ? 1100 : 500) * SPD());
}
function nextJudge() { ghostGone(); if (G.net && G.coop && judgeMine() && judgeDiceDone()) NET.view('n/' + viewKey(), true); if (G.jq && G.jq.length) { G.jT = {}; G.waitRoll = null; G.autoPend = false; rcGone(); duelGone(); G.rolled = null; G.rolling = false; G.jStep = (G.jStep || 0) + 1; G.jScr = null; G.judge = G.jq.shift(); return judgeShow(G.playFrame, null); }
  G.jT = {}; G.waitRoll = null; G.autoPend = false; rcGone(); duelGone(); G.rolled = null; G.rolling = false; G.judge = null; G.judgeLine = null; playStep(); }
const RES_NOTE = '差（攻め−守り）が 0以下＝はずれ、1〜2＝皮一枚、3〜5＝肉まで、6以上＝骨まで。出目は小さいほど良い：攻める側の1＝会心（一段上げる）、守る側の1＝紙一重（一段下げる）';
// v266：さいころ1つのときの出目（中では大きいほど良い数を、見せるときは 7 から引いて「小さいほど良い」に）
const FACE = v => 7 - v;
// ---- サイコロ：自分の駒の分は「振る」ボタン、相手の分は自動で転がる（出目は決定時に決まっている） ----
const PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const dieHTML = (n, cls = '') => `<span class="die ${cls}">${[...Array(9).keys()].map(k => `<i class="${n && PIPS[n].includes(k) ? (n === 1 ? 'p p1' : 'p') : ''}"></i>`).join('')}</span>`;
function diceQueue() { const q = []; (G.judge || []).forEach((e, k) => { if (e.d && e.d.type === 'atk' && e.d.mode === 'pick') { q.push({ k, s: 'p', who: e.d.att }); return; } if (e.d && e.d.type === 'atk' && e.d.mode === 'fuda') { if (e.d.diff > 0 && e.d.part) q.push({ k, s: 'c', who: e.d.att }); return; } if (e.d && e.d.type === 'atk') { q.push({ k, s: 'a', who: e.d.att, v: e.d.aD }); if (e.d.mode !== 'card') q.push({ k, s: 'd', who: e.d.tgt, v: e.d.dD }); if (e.d.mode !== 'card' && e.d.diff > 0 && e.d.part) q.push({ k, s: 'c', who: e.d.att }); } }); return q; }
const rolled = (k, s) => (s !== 'c' && s !== 'p' && G.judge && G.judge[k] && G.judge[k].d && G.judge[k].d.mode === 'fuda') || G.rolled && (G.rolled[k + s] || (s === 'd' && G.judge && G.judge[k] && G.judge[k].d && G.judge[k].d.mode === 'card' && G.rolled[k + 'a']));
function nextDie() { return diceQueue().find(x => !rolled(x.k, x.s)); }
function rollDie(k, s) {
  if (G.rolling) return; const x = diceQueue().find(y => y.k === k && y.s === s); if (!x) return;
  if (G.net && myU(G.st.units[x.who])) NET.rolledMine(rollKey(k, s)); // v210：自分が振った・めくったことを相手に知らせる
  if (s === 'c') { G.rolled = G.rolled || {}; G.rolled[k + 'c'] = true; rcFlip(G.judge[k].d); render(); return; } // 手傷札をめくる：盤の上で大きく裏返す
  const box = document.getElementById(`dice-${k}${s}`); G.rolling = true;
  const cm = G.judge && G.judge[k] && G.judge[k].d && G.judge[k].d.mode === 'card';
  if (box && cm) { box.classList.add('flipping'); setTimeout(fin, 450); }
  else if (box) { box.classList.add('rolling'); let t = 0; const one = !!(G.judge && G.judge[k] && G.judge[k].d && G.judge[k].d.one); const iv = setInterval(() => { if (!G) { clearInterval(iv); return; } box.innerHTML = dieHTML(1 + Math.floor(Math.random() * 6), 'spin') + (one ? '' : dieHTML(1 + Math.floor(Math.random() * 6), 'spin')); if (++t >= 10) { clearInterval(iv); fin(); } }, 70); } else fin();
  function fin() { G.rolled = G.rolled || {}; G.rolled[k + s] = true; G.rolling = false; render(); }
}
// 画面を描いたあと：次に振るのが相手なら自動で転がす
// v210：2台の対戦では、相手が自分の iPad で「振る」「めくる」を押してから転がす（20秒たっても来なければ自動）
// v708（ログ 2026-12-26 00:00）：2人協力でも、「振る」「めくる」は駒の持ち主だけ。相方が押すのを待つ（相手＝AI の分は自動）。合図の名は手・攻め・受け・差で作る（場面の番号は、飛ばすと2台でずれる）
const rollKey = (k, s) => { const d = (G.judge && G.judge[k] && G.judge[k].d) || {}; return `${(G.playFrame || {}).seg}_${d.att}_${d.tgt}_${d.diff}${s}`; };
const whoSide = id => NET.coop && G.st.units[id].side === G.me ? '相方' : '相手';
const remoteOK = n => !G.net || (NET.coop && G.st.units[n.who].side !== G.me) || (G.rollRemote && (G.rollRemote[rollKey(n.k, n.s)] || G.rollRemote.skip)) || (G.waitRoll && G.waitRoll.key === rollKey(n.k, n.s) && Date.now() - G.waitRoll.at > 20000);
function judgeKick() { if (G && G.phase === 'play') judgeAfterRender(); }
function judgeAfterRender() { rcAfter(); duelCheck(); if (G.phase !== 'play' || !G.judge || G.rolling || G.autoPend) return; const n = nextDie(); if (!n || myU(G.st.units[n.who])) { G.waitRoll = null; if (n && n.s === 'c' && !document.getElementById('rsel')) { const kk = rollKey(n.k, n.s); if (G.rcAuto !== kk) { G.rcAuto = kk; setTimeout(() => { const m = nextDie(); if (G && G.phase === 'play' && m && m.k === n.k && m.s === 'c' && !document.getElementById('rcflip')) rcPick(n.k, 'c'); else if (G) G.rcAuto = null; }, 350); } } return; } // v766（ダルマさん 2026-12-27「ウ」）：自分の手傷札は「めくる」を押さずに、盤の下に3枚出す
  const tok = G.apTok = (G.apTok || 0) + 1, step = G.jStep; // v679：前の画面の待ちが残っていると、次の画面で相手の手傷札がめくられずに止まっていた
  G.autoPend = true; setTimeout(function go() { if (G.apTok !== tok) return; if (G.phase !== 'play' || !G.judge) { G.autoPend = false; return; } const m = nextDie(); if (!m || m.k !== n.k || m.s !== n.s || G.jStep !== step) { G.autoPend = false; return judgeAfterRender(); }
    if (document.getElementById('rcflip')) return setTimeout(go, 300); // 手傷札を見せている間は、相手のサイコロを待つ
    if (!remoteOK(n)) { const key = rollKey(n.k, n.s); if (!G.waitRoll || G.waitRoll.key !== key) { G.waitRoll = { key, at: Date.now() }; render(); } return setTimeout(go, 400); }
    const gh = document.getElementById('rsel'); if (gh && gh.dataset.ghost) { if (!gh.classList.contains('go')) { const V = (G.mateView || {}).r || {}, c = gh.querySelectorAll('.c')[V.x >= 0 ? V.x : 1]; gh.classList.add('go'); if (c) c.classList.add('pick'); } return setTimeout(() => { gh.remove(); if (G.apTok !== tok || G.phase !== 'play') return; G.waitRoll = null; G.autoPend = false; rollDie(n.k, n.s); }, 420); }
    G.waitRoll = null; G.autoPend = false; rollDie(n.k, n.s); }, 350 * SPD()); } // 手傷札を見せている間は、相手のサイコロを待つ
// 手傷札：さいころの差で段が決まり、カードで所と中身が決まる。重傷はめくり（案1）、ほかは帯（案3）
const danOf = x => x <= 2 ? 'かすり' : x <= 5 ? '軽傷' : '重傷';
function rcKey(k) { return (G.playIdx || 0) + ':' + (G.jStep || 0) + ':' + k; }
function rcBand(d, k) {
  const key = rcKey(k), first = !(G.rcSeen && G.rcSeen[key]); (G.rcNew = G.rcNew || []).push({ key, d });
  const dan = danOf(d.diff), turned = d.res !== dan;
  const why = turned ? `<i class="rcx">${RNM(dan)}の段 → ${d.part === '刀' ? '刀で受けて' : '鴨居に当たって'}${RNM(d.res)}</i>` : '';
  const ri = RCI.indexOf(d.part);
  return `<div class="rcb ${first ? 'anim' : ''} ${d.part === '刀' ? 'kin' : ''}" style="${first && d.res === '重傷' ? `animation-delay:${rcFlipMs()}ms` : ''}">${ri >= 0 ? `<img class="rci" src="${rcImg(d.part, d.res, ['かすり', '軽傷', '重傷'].indexOf(dan))}" alt="">` : ''}<b class="rcp">${d.part}</b><span class="rcs r${d.res}">${RNM(d.res)}</span><span class="rct">${d.txt}</span>${why}</div>`;
}
const rcFlipMs = () => Math.round(1700 * Math.min(SPD(), 1.6));
const RCI = ['頭', '利き腕', '胴', '脚', '肩', '背', '刀', '鴨居', '草履', 'くしゃみ']; // 8・9＝ドジ（v668）
// v625（ダルマさん 2026-12-23：ウ）：傷のある6か所は当たり具合ごとの絵 rcard/rN_0〜2.jpg（tools/rcard_lv.py。Gemini の絵が届いたら入れ替える）
// 刀・鴨居（6・7）は傷の重さでなく山（当たり具合）で絵を選ぶ（t＝山 0〜2）
const rcImg = (p, res, t) => { const i = RCI.indexOf(p), l = i >= 6 ? t : ['かすり', '軽傷', '重傷'].indexOf(res); return i < 0 ? '' : l >= 0 && l <= 2 ? `rcard/r${i}_${l}.jpg` : `rcard/r${i}.jpg`; };
const RC_POS = { 'rcard/r0_0.jpg': '50% 12%', 'rcard/r1_2.jpg': '50% 62%', 'rcard/r2_0.jpg': '50% 40%', 'rcard/r2_1.jpg': '50% 50%', 'rcard/r2_2.jpg': '50% 35%', 'rcard/r3_0.jpg': '50% 80%', 'rcard/r3_1.jpg': '50% 58%', 'rcard/r3_2.jpg': '50% 52%', 'rcard/r4_0.jpg': '50% 48%', 'rcard/r4_1.jpg': '50% 38%', 'rcard/r5_0.jpg': '50% 45%', 'rcard/r5_1.jpg': '50% 40%', 'rcard/r5_2.jpg': '50% 45%', 'rcard/r6_0.jpg': '50% 45%', 'rcard/r6_1.jpg': '50% 40%', 'rcard/r6_2.jpg': '50% 45%', 'rcard/r7_0.jpg': '50% 20%', 'rcard/r7_1.jpg': '50% 20%', 'rcard/r7_2.jpg': '50% 40%', 'rcard/r9_0.jpg': '50% 14%' }, rcPos = u => RC_POS[u] ? `;background-position:${RC_POS[u]}` : ''; // 絵ごとの見せる所（めくった札）
const rkMark = t => `<b class="kfm">${'■'.repeat(t + 1)}</b>`;
// v612：手傷札（かすり・軽傷・重傷の3つの山、各18枚）。紙で作る札と同じ形。k＝山の中の札（engine の DECKS）、o＝{ no: 右上の字, d: めくった判定（当たった行だけ濃く見せる） }
const RK_IN = ['かすり', '軽傷', '重傷'], RK_LV = ['皮一枚', '肉まで', '骨まで'], RNM = r => (E.RNM && E.RNM[r]) || r, RK_HP = { はずれ: 0, かすり: 2, 軽傷: 4, 重傷: 6 }, RK_NM = { 狙: '狙いどおり', 腕: '利き腕' };
const RK_AIM = [['面<br>片手面', '頭', ['面', '片手面']], ['袈裟', '肩', ['袈裟']], ['小手', '利き腕', ['小手']], ['胴・突<br>短筒', '胴', ['胴', '突き', '短筒']], ['逆袈裟', '脚', ['逆袈裟']]];
function rkCard(t, k, o = {}) {
  const row = p => E.RESULTS.find(x => x[0] === p)[2 + t], mn = v => String(v).replace('-', '−'), d = o.d;
  const effs = x => { const e = x[3] || {}, L = []; if (e.atk) L.push('攻め' + mn(e.atk)); if (e.def) L.push('守り' + mn(e.def)); if (e.norun) L.push('走れない'); return L; };
  const tx = x => x[2].replace('（走れない）', ''), line = x => [`胆−${RK_HP[x[0]]}`, `遅れ${x[1]}`, ...effs(x)].join('・');
  const hd = `<div class="kfh"><span>${RK_LV[t]}</span>${rkMark(t)}<i>${o.no || ''}</i></div>`;
  if (k === '狙') return `<div class="kf rk${t} ${d ? 'pick' : ''}">${hd}<div class="kfn big">狙いどおり</div><table>${RK_AIM.map(([nm, p, T]) => { const x = row(p); return `<tr class="${d && T.includes(d.tech) ? 'on' : ''}"><th>${nm}</th><td><u>${p}</u>　${tx(x)}<s>${line(x)}</s></td></tr>`; }).join('')}</table></div>`;
  const p = k === '腕' ? '利き腕' : k, x = row(p), self = x[3] && x[3].self, two = { 背: '後ろから斬られたとき', 鴨居: '家の中で上段なら', 刀: '刀で受けた', 草履: 'ドジ', くしゃみ: 'ドジ' }[p], both = x[3] && x[3].both, alt = two && d && d.part !== p;
  const chips = [RK_HP[x[0]] ? `<b>胆−${RK_HP[x[0]]}</b>` : '<b>傷なし</b>', `<b>${both ? '両方 ' : self ? '斬った側 ' : ''}遅れ${x[1]}</b>`, ...effs(x).map(e => `<b class="e">${e}</b>`)].join('');
  return `<div class="kf rk${t} ${two ? 'two' : ''} ${d ? (alt ? 'alt' : 'main') : ''}">${hd}<div class="kfb"><div class="kfi" style="background-image:url(${rcImg(p, x[0], t)})"></div><div class="kfn">${p}${two ? `<small>${two}</small>` : ''}</div><p>${tx(x)}</p><div class="kfv">${chips}</div></div>${two ? `<div class="kfa"><small>${p === '刀' || E.DOJI.includes(p) ? '短筒なら' : 'それ以外なら'}</small>胴に当たる　${line(row('胴'))}</div>` : ''}</div>`; }
// v615（ダルマさん 2026-12-23：ア３＋カ）：めくった札（盤の上で見せる）。当たった所の絵を大きく。山の札（紙の形）は rkCard
function rkHit(t, k, d, no, w) { /* w：一覧で見せるときの小さな字（'' なら出さない） */ const p = d.part, x = E.RESULTS.find(r => r[0] === p)[2 + t], e = x[3] || {}, mn = v => String(v).replace('-', '−'), z = k === '腕' ? '利き腕' : k;
  const why = z !== p ? `「${z}」の札 → 胴に当たる` : { 背: '後ろから斬った', 鴨居: '家の中で上段', 刀: '刀で受けた', 草履: '斬った側のドジ', くしゃみ: '二人そろって' }[p] || (E.TECH_PART[d.tech] === p ? `狙いどおり・${d.tech}` : `狙いは${E.TECH_PART[d.tech] || '胴'}、それて${p}`);
  const hp = RK_HP[x[0]], chips = [`${e.both ? '両方 ' : e.self ? '斬った側 ' : ''}遅れ${x[1]}`].map(v => `<b>${v}</b>`).concat([e.atk && '攻め' + mn(e.atk), e.def && '守り' + mn(e.def), e.norun && '走れない'].filter(Boolean).map(v => `<b class="e">${v}</b>`)).join('');
  const RS = x[0], low = RS !== RK_IN[t];
  return `<div class="kf hit rk${t} ${d.jk ? 'wjk' : ''} ${k === '狙' ? 'aim' : ''}"><div class="kfh"><span>${RK_LV[t]}${low ? `<u>→ ${E.DOJI.includes(p) ? 'ドジ' : RNM(RS)}</u>` : ''}</span>${low ? '' : rkMark(t)}<i>${no}</i></div>${k === '狙' ? `<div class="kfaim">狙いどおり　${d.tech}→${p}</div>` : ''}<div class="kfi" style="background-image:url(${rcImg(p, RS, t)})${rcPos(rcImg(p, RS, t))}"></div>${k === '狙' || w === '' ? '' : `<div class="kfw">${w || why}</div>`}<div class="kfn ${p.length > 3 ? 'long' : ''}">${p}<q>${hp ? `胆−${hp}` : '傷なし'}</q></div><p style="--n:${x[2].replace('（走れない）', '').length}">${x[2].replace('（走れない）', '')}</p>${d.jk ? `<p class="jk">${d.jk}</p>` : ''}<div class="kfv">${chips}</div></div>`; }
// v729（ダルマさん 2026-12-26 12:29）：一覧（札の窓・目録）も、めくったときと同じ札で見せる。「狙いどおり」は、技ごとに5通り
const RK_COND = { 背: ['後ろから斬った', 'ほかは胴に当たる'], 鴨居: ['家の中で上段', 'ほかは胴に当たる'], 刀: ['刀で受けた', '短筒なら胴に当たる'], 草履: ['斬った側のドジ', '短筒なら胴に当たる'], くしゃみ: ['二人そろって', '短筒なら胴に当たる'] };
function rkList(t) { const D = E.DECKS[t], n = k => D.filter(x => x === k).length, ks = ['胴', '脚', '肩', '腕', '頭', '背', '鴨居', '刀', '草履', 'くしゃみ'].filter(n);
  return `<div class="kfs">狙いどおり <b>${n('狙')}枚</b><small>斬った技で、当たる所が決まる（短筒は胴）</small></div><div class="kfg">${[['面', '頭'], ['袈裟', '肩'], ['小手', '利き腕'], ['胴・突き', '胴'], ['逆袈裟', '脚']].map(([tech, part]) => rkHit(t, '狙', { tech, part }, '')).join('')}</div>`
    + `<div class="kfs">ほかの札 <b>${18 - n('狙')}枚</b><small>どの技でも、札に書いた所に当たる。右上は枚数</small></div><div class="kfg">${ks.map(k => { const c = RK_COND[k]; return `<div class="kfx">${rkHit(t, k, { tech: '', part: k === '腕' ? '利き腕' : k }, `×${n(k)}枚`, c ? c[0] : '')}${c ? `<small>${c[1]}</small>` : ''}</div>`; }).join('')}</div>`; }
const rkBack = t => `<span class="kfbk rk${t}"><b>${RK_LV[t]}</b></span>`; // 山ごとに色と字のちがう裏
function rcFace(d) { return `<div class="rcf">${rkHit(d.rc.t, d.rc.k, d, `${d.rc.n}／18`)}${d.over ? '<em class="kfover">会心　致命傷　胆−8</em>' : ''}</div>`; }
function rcFlip(d) {
  const old = document.getElementById('rcflip'); if (old) old.remove();
  const bw = $('#boardwrap').getBoundingClientRect(), o = document.createElement('div'); o.id = 'rcflip';
  o.style.cssText = `left:${bw.left}px;top:${bw.top}px;width:${bw.width}px;height:${bw.height}px`;
  o.innerHTML = `<div class="rcfw"><div class="rcfi"><div class="rcbk">${rkBack(d.rc.t)}</div>${rcFace(d)}</div></div>`;
  o.onclick = () => { o.remove(); render(); }; document.body.appendChild(o);
  setTimeout(() => { if (o.isConnected) { o.classList.add('out'); setTimeout(() => { o.remove(); if (G && G.phase === 'play') render(); }, 420); } }, Math.max(2600, rcFlipMs() * 1.5) - 400);
}
// v466：手傷札は、盤の上に伏せた3枚から1枚えらぶ（中身は前から決まっている。演出だけ）
function rcPick(k, s, ghost) { if (G.rolling || document.getElementById('rsel')) return; const e = G.judge && G.judge[k] && G.judge[k].d; if (!e) return;
  const bw = $('#boardwrap').getBoundingClientRect(), o = document.createElement('div'); o.id = 'rsel'; if (ghost) o.dataset.ghost = 1; else if (G.net && G.coop) NET.view('r', { k: rollKey(k, s), x: -1 }); // v737：相方の画面にも同じ窓を出す
  o.style.cssText = `left:${bw.left}px;top:${bw.top}px;width:${bw.width}px;height:${bw.height}px`; // v766：盤の上だけ（右のパネルは見えたまま）
  // v726（ダルマさん 2026-12-26・イ）：斬った人と斬られた人の顔・技・差を上に、伏せた札3枚をまっすぐ並べる
  const U = G.st.units, who = (id, l) => `<div class="w"><small>${l}</small><div class="pf">${face(arU(U[id]))}</div><b>${arU(U[id]).short || U[id].name}</b></div>`;
  const df = e.diff0 ?? e.diff, up = e.over ? '会心・致命傷' : e.crit && !e.guardC ? '会心' : !e.crit && e.guardC ? '紙一重' : '';
  o.innerHTML = `<div class="rsw"><div class="vs">${who(e.att, '斬った')}<div class="m"><em>${e.tech || ''}</em><svg viewBox="0 0 90 18" width="90" height="18"><path d="M2 9H74" stroke="#c8321f" stroke-width="4"/><path d="M70 1L88 9L70 17Z" fill="#c8321f"/></svg><span>差 ${kanN(df)}${up ? `<i>${up}</i>` : ''}</span><strong>${RNM(danOf(e.diff))}</strong></div>${who(e.tgt, '斬られた')}</div><div class="fan">${[0, 1, 2].map(x => `<div class="c" data-x="${x}">${rkBack(e.tier ?? 0)}</div>`).join('')}</div><div class="s">${ghost ? '相方が1枚えらんでいます…' : '1枚えらぶ'}</div></div>`;
  if (!ghost) o.querySelectorAll('.c').forEach((c, x) => c.onclick = ev => { ev.stopPropagation(); if (o.classList.contains('go')) return; if (G.net && G.coop) NET.view('r', { k: rollKey(k, s), x }); o.classList.add('go'); c.classList.add('pick'); setTimeout(() => { o.remove(); rollDie(k, s); }, 420); });
  document.body.appendChild(o); }
function ghostGone() { const o = document.getElementById('rsel'); if (o && o.dataset.ghost) o.remove(); }
function rcGone() { const o = document.getElementById('rcflip'); if (o) o.remove(); }
function rcAfter() {
  const L = G.rcNew || []; G.rcNew = []; G.rcSeen = G.rcSeen || {};
  for (const x of L) { if (G.rcSeen[x.key]) continue; G.rcSeen[x.key] = 1; if (DUEL) { if (x.d.res !== 'はずれ') DUEL.flips.push(x.d); } else if (x.d.res === '重傷') rcFlip(x.d); } // 札の対決のあとは、当たれば手傷札をめくって見せる
}
// ---- 殺陣札の対決（案2）：駒が動いたあと、斬り合った2人の札を盤のまん中に出して、結果の判を押す ----
let DUEL = null;
const GUARD_KEY = n => Object.keys(E.CARDS).find(k => E.CARDS[k].n === n);
const DUEL_WORD = { mikawa: '身をかわした', block: '鎬で受けた', parry: '払った', mikiri: '見切った', nito: '二刀で受けた' };
function duelStart(f, delay) {
  duelGone(); return; // v254：札の対決は判定の画面の中で見せる（盤の上には出さない） // 出すのは、見えている2人の斬り合いだけ。同じ2人の続き（三段突きの2本目など）は出さない。1つの場面で2組まで
  const seen = id => G.st.units[id].side === G.me || f.vis.has(id), pairs = new Set();
  const list = (G.judge || []).map((e, k) => ({ e, k })).filter(x => { const d = x.e.d; if (!d || !['atk', 'guard'].includes(d.type) || !seen(d.att) || !seen(d.tgt)) return false;
    const key = [d.att, d.tgt].sort().join('-'); if (pairs.has(key)) return false; pairs.add(key); return true; }).slice(0, 2);
  if (!list.length) return;
  DUEL = { f, list, j: 0, el: null, stamped: false, flips: [], tok: Math.random() };
  const tok = DUEL.tok; setTimeout(() => { if (DUEL && DUEL.tok === tok) duelShow(); }, delay);
}
function duelCardOf(f, id, alt) { const n = f.units[id] && f.units[id].now; return alt || (n ? { c: n.c, s: n.s, t: n.t } : null); }
function duelShow() {
  const D = DUEL; if (!D) return; const x = D.list[D.j], d = x.e.d, U = G.st.units, f = D.f, nm = id => arU(U[id]).short || U[id].name;
  const aCard = duelCardOf(f, d.att), tCard = d.type === 'guard' ? { c: GUARD_KEY(d.guard) || 'block' } : duelCardOf(f, d.tgt);
  const idle = id => { const v = f.units[id]; return !v.armed ? '刀が<br>ない' : v.stance + 'に<br>構えたまま'; };
  const img = (a, id) => a && E.CARDS[a.c] ? `<img src="${cardImg(a)}" alt="">` : `<div class="dnone"><span>この時は<br>札なし</span><b>${idle(id)}</b></div>`;
  const bw = $('#boardwrap').getBoundingClientRect(), o = document.createElement('div'); o.id = 'duel';
  o.style.cssText = `left:${bw.left}px;top:${bw.top}px;width:${visW()}px;height:${bw.height}px;--k:${SPD()}`;
  o.innerHTML = `<div class="dw"><div class="dc l"><b>${nm(d.tgt)}</b>${img(tCard, d.tgt)}</div><div class="dc r"><b>${nm(d.att)}</b>${img(aCard, d.att)}</div><div class="ds"></div></div>`;
  o.onclick = () => duelEnd(true); document.body.appendChild(o); D.el = o; D.stamped = false;
  if (d.type !== 'atk') setTimeout(() => duelStamp(DUEL_WORD[GUARD_KEY(d.guard)] || '止めた'), 900 * SPD());
  else duelCheck();
}
function duelCheck() { const D = DUEL; if (!D || !D.el || D.stamped) return; const x = D.list[D.j]; if (x.e.d.type !== 'atk') return;
  if (rolled(x.k, 'a') && rolled(x.k, 'd')) return setTimeout(() => duelStamp(x.e.d.diff > 0 ? '当たった' : 'しのいだ'), 250);
  // v209：自分がサイコロを振る番なら、札は少し見せてから下げる（札が「振る」ボタンをふさいで、2台の対戦で止まっていた）
  const n = nextDie(); if (n && n.k === x.k && G.st.units[n.who].side === G.me && D.waitMine !== D.j) { D.waitMine = D.j; const tok = D.tok, j = D.j; setTimeout(() => { if (DUEL && DUEL.tok === tok && DUEL.j === j && DUEL.el && !DUEL.stamped) duelEnd(); }, 1300 * SPD()); } }
function duelStamp(t) { const D = DUEL; if (!D || !D.el || D.stamped) return; D.stamped = true;
  const s = D.el.querySelector('.ds'); s.textContent = t; s.classList.add('on'); if (t === '当たった') D.el.classList.add('hit');
  const tok = D.tok; setTimeout(() => { if (DUEL && DUEL.tok === tok) duelEnd(); }, 1100 * SPD()); }
function duelEnd(skip) { const D = DUEL; if (!D) return; if (D.el) { const el = D.el; D.el = null; el.classList.add('out'); setTimeout(() => el.remove(), 300); }
  if (!skip && D.j + 1 < D.list.length) { D.j++; setTimeout(() => { if (DUEL === D) duelShow(); }, 320); return; }
  const fl = D.flips; DUEL = null; setTimeout(() => fl.forEach(d => rcFlip(d)), 320); }
function duelGone() { if (DUEL && DUEL.el) DUEL.el.remove(); DUEL = null; const o = document.getElementById('duel'); if (o) o.remove(); }
// v253：判定の画面に、その手に二人が出していた札を小さく
function jcard(id, key, base = 0, nx = 0) { const n = G.playFrame && G.playFrame.units[id] && G.playFrame.units[id].now;
  if (!key) return n ? `<img class="jcard" src="${cardImg(n)}" alt="">` : '<span class="jcard none">遅れ</span>';
  const el = janim(key), anim = el < 1.6 ? ` drop" style="--dl:${(base - el).toFixed(2)}s;--nx:${nx}px` : '';
  return n ? `<span class="jc3${anim}"><span class="in"><img class="f" src="${cardImg(n)}" alt=""><img class="b" src="cards/back.jpg?v=154" alt=""></span></span>` : `<span class="jc3 none${anim}"><span class="in"><span class="f">遅れ<br>札なし</span></span></span>`; }
// v254：判定の画面の中の動き（札が落ちて返る・判を押す）。描き直しても途中から続けるため、はじめて出した時刻をおぼえる
function janim(key) { G.jT = G.jT || {}; if (G.jT[key] == null) G.jT[key] = performance.now(); return (performance.now() - G.jT[key]) / 1000; }
function judgeScroll(L) { jCenter([L.a, L.b]); }
// v643（ダルマさん 2026-12-23：ア）：判定は盤に重ねず、右の欄（たては下）に出す。そのあいだ盤はその分せまくし（body.jon）、盤の外に余白を足して、端の駒でもまん中へ寄せる
function jCenter(cells) { const bw = $('#boardwrap'), sv = $('#boardwrap svg#board'); if (!sv || !cells.length) return; const B = bw.getBoundingClientRect(), R = sv.getBoundingClientRect(), k = R.width / BW(G.floor);
  const x = cells.reduce((a, i) => a + E.cx(i), 0) / cells.length * k + R.left, y = cells.reduce((a, i) => a + E.cy(i), 0) / cells.length * k + R.top;
  bw.scrollLeft += x - (B.left + bw.clientWidth / 2); bw.scrollTop += y - (B.top + bw.clientHeight / 2); }
function jSide(on) { if (document.body.classList.contains('jon') === on) return; const bw = $('#boardwrap'), sv = $('#boardwrap svg#board'), r0 = sv && sv.getBoundingClientRect(); document.body.classList.toggle('jon', on);
  if (r0) { const r1 = sv.getBoundingClientRect(); bw.scrollLeft += r1.left - r0.left; bw.scrollTop += r1.top - r0.top; } } // 余白が付いても外れても、盤が跳ばないように
function judgeHTML() {
  const U = G.st.units, nm = id => U[id].name, mine = id => U[id].side === G.me, nx = nextDie();
  const mods = L => L.map(([t, v]) => `<span>${t}${v >= 0 ? '+' : '−'}${Math.abs(v)}</span>`).join('');
  const row = (e, k, s) => { const d = e.d, who = s === 'a' ? d.att : d.tgt, dv = s === 'a' ? d.aD : d.dD, m = s === 'a' ? d.am : d.dm, ok = rolled(k, s), turn = nx && nx.k === k && nx.s === s;
    const dice = d.one ? (ok ? dieHTML(FACE(dv[0])) : dieHTML(0, 'blank')) : ok ? dieHTML(dv[0]) + dieHTML(dv[1]) : dieHTML(0, 'blank') + dieHTML(0, 'blank');
    const btn = !ok && myU(U[who]) ? `<button class="rollbtn ${turn ? '' : 'wait'}" ${turn ? `onclick="rollDie(${k},'${s}')"` : 'disabled'}>🎲 振る</button>` : (!ok ? `<span class="rollwait">${turn ? whoSide(who) + 'が振っています…' : whoSide(who)}</span>` : '');
    return `<div class="jr"><em>${s === 'a' ? '攻め' : '守り'}</em><span class="dbox" id="dice-${k}${s}">${dice}</span>${ok ? (d.one ? `<i class="mod">${m}</i><span class="op">−${FACE(dv[0])}＝</span><b class="tot">${m - FACE(dv[0])}</b>` : `<span class="op">${dv[0] + dv[1]}＋</span><i class="mod">${m}</i><span class="op">＝</span><b class="tot">${dv[0] + dv[1] + m}</b>`) : `<span class="op">＋</span><i class="mod">${m}</i>${btn}`}<div class="ml"><b>${nm(who)}</b>　${mods(s === 'a' ? d.aM : d.dM)}</div></div>`; };
  return G.judge.map((e, k) => { const d = e.d;
    if (d && d.type === 'atk' && d.mode === 'pick') return pickPop(d);
    if (d && d.type === 'atk' && d.mode !== 'card') return atkPop(e, k, nx);
    if (d && d.type === 'atk') { const hit = d.res !== 'はずれ', done = rolled(k, 'a') && rolled(k, 'd');
const cm = false, locLine = '';
      const top = row(e, k, 'a') + row(e, k, 'd');
      return `<div class="jb ${done ? (hit ? (mine(d.tgt) ? 'bad' : 'good') : '') : ''}"><div class="jt">⚔ <b>${nm(d.att)}</b> の <b>${d.tech}</b> → <b>${nm(d.tgt)}</b></div>${top}
        ${done ? `<div class="jd">差 <b>${d.diff}</b> → ${d.diff > 0 ? `<span class="hit">${RNM(danOf(d.diff))}の段</span>` : '<span class="miss">はずれ（しのいだ）</span>'}</div>
        ${locLine}${d.diff > 0 ? rcBand(d, k) + (hit ? `<div class="jn">${nm(d.tgt)}：${d.life !== undefined ? `胆−${(({ かすり: 2, 軽傷: 4, 重傷: 6 })[d.res] || 0) + (d.over || 0)}（残り${d.life}${d.life <= 0 ? '・倒れた' : ''}）・` : ''}遅れ${d.dl}</div>` : `<div class="jn">${d.dl ? `${d.part === '鴨居' ? nm(d.att) : nm(d.tgt)}は遅れ${d.dl}` : ''}</div>`) : ''}` : ''}
        <small>${RES_NOTE}</small></div>`; }
    if (!judgeDiceDone()) return ''; // 後の出来事はサイコロを振り終えてから見せる
    if (d && d.type === 'guard') return `<div class="jb"><div class="jt">🛡 <b>${nm(d.tgt)}</b> が <b>${d.guard}</b> で <b>${nm(d.att)}</b> の${d.tech}を止めた</div>${(d.tr || []).some(t => t[1] === '力押し') ? `<div class="jn jkai"><span class="ja">${nm(d.att)} <b>遅れ${d.pen}</b>・気0</span><span class="jk">${nm(d.tgt)} <b>遅れ2</b>（力押し）</span></div>` : `<div class="jn">止められた${nm(d.att)}は遅れ${d.pen}・気0</div>`}${trChip(d, 'a')}</div>`; // v514：怪力の面を鎬で受けたら、二人の遅れを並べる（見本C）
    if (d && d.type === 'rx') return `<div class="jb"><div class="jt">👁 <b>${nm(d.who)}</b> が ${nm(d.saw)} を見つけて身構え直した</div><div class="jn">遅れ${U[d.who].rx}。残りの殺陣札を「${d.cards.join('・')}」に入れ替え</div></div>`;
    return `<div class="jb"><div class="jt">${e.t}</div></div>`; }).join('');
}
// v736（ダルマさん 2026-12-26 15:06）：協力で、自分の剣客がかかわらない斬り合い（相方の斬り合い）は、結果を3秒ほど見せてから「次へ」なしで進める
const judgeHas = fn => (G.judge || []).some(e => { const d = e.d || {}, ids = [d.att, d.tgt, d.who].filter(x => x != null); return ids.length ? ids.some(i => fn(G.st.units[i])) : G.st.units.some(u => fn(u) && (e.t || '').includes(u.short || u.name)); }), judgeMine = () => judgeHas(myU);
// v737（ダルマさん 2026-12-26 15:25「相方と同じ画面を表示させる」）：相方だけの斬り合いは、相方の画面に合わせる。手札・選んでいる札・伏せた手傷札をそのまま見せ、相方が「次へ」を押したら、こちらも進む。合図は NET.view（部屋の turns/<巡>/view/<slot>）
const viewKey = () => { const d = ((G.judge || []).find(e => e.d) || {}).d || {}, sg = (G.playFrame || {}).sk || 0; return ['n', sg, (G.fShown || {})[sg] || 0, (G.jq || []).length, d.att, d.tgt, d.who, d.diff].map(x => x == null ? 'x' : x).join('_'); };
const following = () => !!(G.coop && G.net && G.phase === 'play' && G.judge && G.judge.length && !judgeMine());
function autoNext() { if (!following() || G.anStep === G.jStep) return; const g = G, k = G.anStep = G.jStep, key = viewKey(), t0 = Date.now(), mateIn = judgeHas(u => u.side === G.me && !myU(u)); /* 相方の剣客もかかわらない知らせは、3秒で進む */ let q = Date.now();
  setTimeout(function go() { if (G !== g || G.jStep !== k || G.phase !== 'play' || !G.judge || !G.judge.length) return; if (!judgeDiceDone() || G.rolling) q = Date.now();
    const V = G.mateView || {}, on = !mateIn || (V.n && V.n[key]) || (G.rollRemote || {}).skip; if (on && Date.now() - q >= (mateIn ? 500 : 3000) || Date.now() - Math.max(q, t0) >= 20000) return nextJudge(); setTimeout(go, 150); }, 150); } // 相方の返事が20秒なければ進む
function mateViewKick() { const V = G && G.mateView; if (!V || !following()) return; const old = document.getElementById('rsel');
  if (V.f && G.asking && G.fudaPend && V.f.k === G.fudaK && G.fView !== V.f.i) { G.fView = V.f.i; render(); }
  const n = nextDie(); if (n && n.s === 'c' && !old && !document.getElementById('rcflip') && V.r && V.r.k === rollKey(n.k, n.s)) rcPick(n.k, n.s, true); }
const judgeDiceDone = () => !nextDie() && !document.getElementById('rcflip'); // v212：手傷札をめくって見せている間は「次へ」を出さない
// ---- 判定のポップアップ（画面の中央、黒の細かいドット）v180 ----
function jpopSync() { let el = document.getElementById('jpop'); const on = G.phase === 'play' && G.judge && G.judge.length && G.playFrame;
  jSide(!!on); if (!on) { if (el) el.remove(); return; }
  if (!el) { el = document.createElement('div'); el.id = 'jpop'; document.body.appendChild(el); }
  { const n = nextDie(), has = e => e && e.d && (e.d.type === 'atk' || e.d.att != null || e.d.tgt != null), e0 = n && has(G.judge[n.k]) ? G.judge[n.k] : G.judge.find(has), pick = e0 && e0.d.mode === 'pick', key = e0 && [G.jStep || 0, G.judge.indexOf(e0), e0.d.att, e0.d.tgt, pick ? 'p' : ''].join(':'); // いま判定している二人をまん中に。全部すんだら、そのまま動かさない
    if (e0 && G.jScr !== key && (n || pick || !String(G.jScr || '').startsWith((G.jStep || 0) + ':'))) { G.jScr = key; setTimeout(() => { try { const f = G.playFrame; if (!f) return; const us = [e0.d.att, e0.d.tgt, e0.d.who].filter(x => x != null).map(id => f.units[id]).filter(Boolean); if (!us.length) return;
      if (us[0].fl !== G.floor && !(E.upOf(G.floor) === us[0].fl && E.isStairs(us[0].fl, us[0].i))) { G.floor = us[0].fl; render(); }
      jCenter(us.map(u => u.i)); } catch (err) {} }, 30); } }
  const done = judgeDiceDone(); if (done) autoNext();
  const h = `<div class="jpw"><div class="jpt">⚔ ${G.playFrame.seg}手目の判定</div>${judgeHTML()}${G.asking && fudaMyTurn() ? '' /* v754（ダルマさん 2026-12-26 23:48）：「この札を出す」が出ている間は、下の「次へ」のボタンを出さない */ : `<button class="big go ${done && !following() ? '' : 'off'}" ${done && !following() ? 'onclick="nextJudge()"' : 'disabled'}>${done ? (following() ? '相方を待っています' : '次へ ▶') : (G.judge && G.judge.some(e => e.d && e.d.mode === 'pick') ? (fudaMyTurn() ? '札を1枚えらんでください' : `${NET.coop ? '相方' : '相手'}の札を待っています`) : following() ? '相方を待っています' : (n => n && !myU(G.st.units[n.who]) ? `${whoSide(n.who)}を待っています` : null)(nextDie()) || (G.st.judge === 'fuda' ? '手傷札をめくってください' : 'サイコロを振ってください'))}</button>`}</div>`;
  if (el._h !== h && !G.rolling) { el._h = h; const w0 = el.querySelector('.jpw'), y = w0 ? w0.scrollTop : 0; el.innerHTML = h; const w = el.querySelector('.jpw'); // v252：書き直しても、見ていた所から動かさない（2段目を振ると1段目へ戻っていた）
    if (w) { w.scrollTop = y; const b = w.querySelector('.rollbtn:not(.wait)') || (done && w.querySelector('.big.go')); if (b) { const r = b.getBoundingClientRect(), R = w.getBoundingClientRect(); if (r.bottom > R.bottom || r.top < R.top) b.scrollIntoView({ block: 'nearest' }); } } } } // 中身が変わったときだけ書き直す（押した指がそれないように）
const trChip = (d, s) => (d.tr || []).filter(t => t[0] === s).map(t => `<div class="jtr"><i>性</i><b>${t[1]}</b><small>${t[2]}</small></div>`).join(''); // v283：いつも効く性質の札
const trRows = d => (d.tr || []).map(t => t[3]).filter(Boolean);
const kanN = n => { if (n == null || isNaN(n)) return '？'; const D = '〇一二三四五六七八九', a = Math.abs(n); const t = a === 0 ? '零' : a < 10 ? D[a] : a < 100 ? (a >= 20 ? D[Math.floor(a / 10)] : '') + '十' + (a % 10 ? D[a % 10] : '') : String(a); return (n < 0 ? '−' : '') + t; }; /* v448：差を漢数字で（C） */
function atkPop(e, k, nx) { const d = e.d, U = G.st.units, nm = id => U[id].name, mine = id => U[id].side === G.me, done = rolled(k, 'a') && rolled(k, 'd'), hit = d.res !== 'はずれ';
  const sg = v => (v >= 0 ? '＋' : '−') + Math.abs(v);
  const DH = d.mode === 'fuda' ? fudaHTML : dieHTML, DM = d.mode === 'fuda' ? '札' : '出目';
  const col = s => { const who = s === 'a' ? d.att : d.tgt, D = s === 'a' ? d.aD : d.dD, M = s === 'a' ? d.aM : d.dM, m = s === 'a' ? d.am : d.dm, ok = rolled(k, s), turn = nx && nx.k === k && nx.s === s;
    if (d.mode === 'pick') return pickCol(d, s, who, M, m);
    const btn = ok ? '' : myU(U[who]) ? `<button class="rollbtn ${turn ? '' : 'wait'}" ${turn ? `onclick="rollDie(${k},'${s}')"` : 'disabled'}>🎲 振る</button>` : `<span class="rollwait">${turn ? whoSide(who) + 'が振っています…' : whoSide(who)}</span>`;
    return `<div class="jpc">${jcard(who, k + s, s === 'a' ? .1 : .35, s === 'a' ? 14 : -14)}<div class="jph">${s === 'a' ? '攻め' : '守り'}<b>${nm(who)}</b></div>${trChip(d, s)}<div class="jpd" id="dice-${k}${s}">${d.one ? (ok ? DH(FACE(D[0]), s === 'a' && d.crit ? 'crit' : s === 'd' && d.guardC ? 'save' : '') + (s === 'a' && d.crit ? '<span class="ctag crit">会心</span>' : s === 'd' && d.guardC ? '<span class="ctag save">紙一重</span>' : '') : DH(0, 'blank')) : ok ? dieHTML(D[0]) + dieHTML(D[1]) : dieHTML(0, 'blank') + dieHTML(0, 'blank')}</div>${btn}
      <table class="jpm">${M.map(([n, v]) => `<tr${trRows(d).includes(n) ? ' class="trt"' : ''}><td>${n}</td><td>${sg(v)}</td></tr>`).join('')}<tr class="sub"><td>修正の計</td><td>${sg(m)}</td></tr>${ok ? (d.one ? `<tr class="tot"><td>${s === 'a' ? '攻め' : '守り'} ${m} − ${DM} ${FACE(D[0])}</td><td>${m - FACE(D[0])}</td></tr>` : `<tr class="tot"><td>出目 ${D[0] + D[1]} ＋ 修正 ${m}</td><td>${D[0] + D[1] + m}</td></tr>`) : ''}</table></div>`; };
  const at = d.one ? d.am - FACE(d.aD[0]) : d.aD[0] + d.aD[1] + d.am, dt = d.one ? d.dm - FACE(d.dD[0]) : d.dD[0] + d.dD[1] + d.dm, dn = x => x > 0 ? (d.bare ? '当たり' : RNM(danOf(x))) : 'はずれ';
  const step = d.over ? '　→　会心で致命傷' : d.one && (d.crit || d.guardC) && dn(d.diff0) !== dn(d.diff) ? `　→　<s>${dn(d.diff0)}</s>　→　${d.crit && !d.guardC ? '会心で一段上げ' : !d.crit && d.guardC ? '紙一重で一段下げ' : ''}` : '';
  const cOk = !!d.bare || rolled(k, 'c'), cTurn = nx && nx.k === k && nx.s === 'c';
  const card = d.diff <= 0 ? '' : d.bare ? `<div class="jpline"><b class="ng">当たった</b>　${d.txt}　→ ${nm(d.tgt)}：胆−${d.hp}（残り${d.life}${d.life <= 0 ? '・倒れた' : ''}）・遅れ${d.dl}・気0</div>` : !cOk ? `<div class="jpback">${rkBack(d.tier ?? 0)}<div>${RNM(danOf(d.diff))}の山から1枚めくる。当たった所は、めくるまで分からない</div>${myU(U[d.att]) ? `<button class="rollbtn ${cTurn ? 'hint' : 'wait'}" ${cTurn ? `onclick="rcPick(${k},'c')"` : 'disabled'}>${cTurn ? '← 盤の上の札から1枚えらぶ' : '🂠 めくる'}</button>` : `<span class="rollwait">${cTurn ? whoSide(d.att) + 'がめくります…' : ''}</span>`}</div>`
    : `<div class="jpline">${RNM(danOf(d.diff))}の札「${RK_NM[d.rc.k] || d.rc.k}」：<b>${d.part}</b>・<b class="${d.res === 'はずれ' ? 'ok' : 'ng'}">${RNM(d.res)}</b>　${d.txt || ''}${hit ? `　→ ${nm(d.tgt)}：${d.life !== undefined ? `胆−${(({ かすり: 2, 軽傷: 4, 重傷: 6 })[d.res] || 0) + (d.over || 0)}（残り${d.life}${d.life <= 0 ? '・倒れた' : ''}）・` : ''}遅れ${d.dl}` : d.dl ? `　→ ${d.part === '鴨居' ? nm(d.att) : nm(d.tgt)}は遅れ${d.dl}` : ''}</div>`;
  const res = !done ? '' : `<div class="jpr">攻め <span>${at}</span>　守り <span>${dt}</span>　<b>差は${kanN(d.one ? (d.diff0 ?? at - dt) : (d.diff ?? at - dt))}</b>${step}　→　${d.diff > 0 ? `<em>${d.bare ? '当たり' : RNM(danOf(d.diff)) + 'の段'}</em>` : '<em class="ok">はずれ（しのいだ）</em>'}</div>${(d.tr || []).filter(t => t[4]).map(t => `<div class="jtnote">◆ ${t[4]}</div>`).join('')}<div class="jpn">${d.bare ? '素手の技：差（攻め−守り）が1以上なら当たり。手傷札はめくらない。攻めの一は、はずれを当たりに、守りの一は、差が1〜2の当たりをはずれにする' : RES_NOTE}</div>${card}`;
  const fin = done && (d.diff <= 0 || cOk);
  return `<div class="jpa ${fin ? (hit ? (mine(d.tgt) ? 'bad' : 'good') : '') : ''}"><div class="jpt2"><b>${nm(d.att)}</b> の <b>${d.tech}</b> → <b>${nm(d.tgt)}</b></div><div class="jpcols">${col('a')}<div class="jpvs${janim('v' + k) < 1.8 ? ' drop" style="--dl:' + (0 - janim('v' + k)).toFixed(2) + 's' : ''}">対</div>${col('d')}${fin ? jstamp(k, hit) : ''}</div>${res}</div>`; }
function jstamp(k, hit) { const el = janim('st' + k), d = (G.judge[k] || {}).d || {}; // v280：当たりは朱印「斬」（案A）
  if (hit && d.bare) return `<div class="jseal" style="--dl:${(-el).toFixed(2)}s"><b>打</b><small>${d.tech}</small></div>`;
  if (hit) return `<div class="jseal" style="--dl:${(-el).toFixed(2)}s"><b>斬</b><small>${d.over ? '致命傷' : d.diff > 0 ? RNM(danOf(d.diff)) : ''}</small></div>`;
  return `<div class="jstamp" style="--dl:${(-el).toFixed(2)}s">しのいだ</div>`; }
// 胆の判定の枠：2d6 を振って「胆−不利＋隊長」以下なら耐える
function skipPlay() { if (G.fudaNet && G.fudaPend) { if (G.asking) return; if (G.net) NET.rolledMine('skip'); clearTimeout(playTimer); G.animTok = (G.animTok || 0) + 1; G.apTok = (G.apTok || 0) + 1; G.waitRoll = null; G.autoPend = false; rcGone(); duelGone(); G.rolled = null; G.rolling = false; G.jq = []; G.playIdx = G.frames.length; const pt = G.part; G.part = null; return fudaAsk(pt); } /* 2台では、札を選ぶ所まで飛ばす */ fudaFinish(); if (G.net && G.phase === 'play') NET.rolledMine('skip'); G.waitRoll = null; G.autoPend = false; rcGone(); duelGone(); clearTimeout(playTimer); G.animTok = (G.animTok || 0) + 1; G.rolled = null; G.rolling = false; G.judge = null; G.judgeLine = null; endPlay(); }
function endPlay() { ghostGone(); arGone(); G.arTok = (G.arTok || 0) + 1; G.arPost = null; G.undo = null; G.waitRoll = null; G.autoPend = false; G.everSeen = null; G.playFrame = null; G.flash = null; G.phase = 'plan'; G.mateDone = false; G.panelOpen = true;
  const mine = G.st.units.filter(u => myU(u) && !u.out); if (mine.length && G.st.units[G.sel].out) G.sel = mine[0].id; viewBack(render); }

// 設定の窓（最初の画面）。選んだものは端末に覚える
function showSettings() {
  const ps = $('#pk-set'); if (ps.parentNode !== document.body) document.body.appendChild(ps); // ゲーム中のバーからも開けるように、タイトルの外に出す
  // v194：ゲーム中も「同期の方法」を出す
  KIRI.mark(); ps.style.display = 'flex';
}
function setTheme(k) { THEME = k; try { localStorage.setItem('cb_theme', k); } catch (e) {} applyTheme(); showSettings(); }
function setBar(k) { BARI = k; try { localStorage.setItem('cb_bar', k); } catch (e) {} applyBar(); showSettings(); }
// v725：前の版で保存した続き（5手・さいころ）は、4手・勝負札にそろえる。はみ出した札は後ろから外す
function syncTemax() { if (!G || !G.st) return false; G.st.judge = 'fuda'; const was = G.st.temax === 4 && !Object.values(G.plans || {}).some(p => (p || []).some(x => x.c === 'run')); if (was) return false; /* v756：前の版で並べた「走る」も、新しい決まりに合わせて外す */
  G.st.temax = 4; E.setTemax(4); for (const u of G.st.units) { const p = G.plans[u.id]; if (!p || !p.length) continue; const keep = []; for (const a of p) { if (!E.canAdd(G.st, u, keep, a)) break; keep.push(a); } G.plans[u.id] = keep; } return true; }
function setSpeed(k) { SPDI = k; try { localStorage.setItem('cb_speed', k); } catch (e) {} showSettings(); }

// 最初のメニューへ。途中経過は保存して、タイトルの「続きから」で戻れる（2台の対戦は保存しないので確かめる）
function goTitle() {
  if (G.revealing) return; // カードを伏せている一瞬は待つ
  if (G.net && !G.st.over && !confirm('最初のメニューに戻りますか？（2台の対戦は、あとで「続きから」で戻れます）')) return;
  if (G.phase === 'play') skipPlay();
  if (G.phase === 'play') { // v709（ダルマさん 2026-12-26 00:26）：2台で札を選んでいる途中は飛ばせず、判定の欄が題の上に残っていた。ここで畳む（「続きから」で、同じ巡を出した札のまま最初からやり直す）
    clearTimeout(playTimer); G.animTok = (G.animTok || 0) + 1; G.apTok = (G.apTok || 0) + 1; Object.assign(G, { asking: false, fudaPend: null, peek: null, peek0: null, fudaNet: false, waitRoll: null, autoPend: false, rolled: null, rolling: false, jq: [], judge: null, judgeLine: null, playFrame: null, frames: null, part: null, fSel: null, phase: 'plan' }); render(); }
  for (const id of ['jpop', 'rsel', 'rcflip']) { const e = document.getElementById(id); if (e) e.remove(); } duelGone();
  pinOff(); closeUnitMenu(); closeMini(); closeCardTip(); saveGame(); showTitle();
}
function againList() { showTitle(); $('#pk-list').style.display = 'flex'; } // v658：「もう一度」はシナリオの選択画面へ（ダルマさん 2026-12-24）
function showTitle() { pinOff(); closeUnitMenu(); closeMini(); closeCardTip(); if (G) G.wnTip = null; ['wntip', 'barmenu'].forEach(k => { const e = document.getElementById(k); if (e) e.remove(); }); /* v976（ダルマさんの写真 2027-01-02 21:28）：罠の解説の窓が、最初の画面に残っていた */ $('#game').style.display = 'none'; $('#title').style.display = ''; document.querySelectorAll('.tpop').forEach(e => e.style.display = 'none'); showResume(); }

// ---------- 途中経過の自動保存（1台で遊ぶゲーム）。更新のあとは自動で続きから、ほかはタイトルの「続きから」 ----------
const SAVEK = 'cb_game', SAVEV = 2; // 保存の形を変えたら SAVEV を上げる
const KINDN = { keigo: '勝海舟の警護', shinobi: '密書を探せ', rikishi: '大坂の力士乱闘', sannin: '三人の用心棒', kadowakashi: 'かどわかし', dochu: '豪商の道中', karakuri: 'からくり錠', futatsu: '二つの一家', serizawa: '押し借り', oshigari: '押し借り', aratame: '賭場改め', hikeshi: '江戸の火消し', omiya: '近江屋事件', duel: 'チャンバラ', sakurada: '桜田門外の変', brawl: '乱戦', yagi: '芹沢鴨暗殺', yagi2: '八木邸（新）', honma: '本間精一郎暗殺', sumiya: '刀は玄関に', ikedaya: '池田屋の夜', sanjo: '河原の助太刀', hanaya: '花屋町の襲撃', teradaya: '寺田屋の夜', abura: '油小路事件' };
const NETK = 'cb_netgame'; // 2台の対戦の途中（v199：更新しても同じ部屋で続けられる）
function saveGame() {
  if (!G) return false;
  const key = G.net ? NETK : SAVEK, net = G.net ? NET.snapshot() : null; if (G.net && !net) return false;
  try {
    if (G.st.over) { localStorage.removeItem(key); return false; }
    const plans = {}, react = {}; G.st.units.filter(u => u.side === G.me).forEach(u => { plans[u.id] = G.plans[u.id]; react[u.id] = G.react[u.id]; });
    localStorage.setItem(key, JSON.stringify({ v: SAVEV, ver: APPV, st: G.st, me: G.me, plans, react, sel: G.sel, floor: G.floor, showIds: G.showIds, net, vs: G.vs ? { gid: G.vs.gid, cfg: G.vs.cfg, side: G.vs.side, room: G.vs.room, kind: G.vs.kind, turn: G.vs.turn, mine: G.vs.mine, pos: G.vs.pos, strat: G.vs.strat, orders: G.vs.orders, mem: G.vs.mem, mur: G.vs.mur, preK: G.vs.preK, prev: G.vs.prev, seen: G.vs.seen, wait: G.phase === 'vswait' } : null, at: Date.now() })); // v455：Claude との対戦も保存（更新のあとふつうの AI になっていた）
    return true;
  } catch (e) { return false; }
}
// v659：盤を作り直した場面（マスの番号が変わった）。それより前の版の続き・学んだ記録は使わない
const oldBoard = (kind, ver) => ({ aratame: 863, futatsu: 825, omiya: 693, brawl: 693, yagi: 661, ikedaya: 669, hanaya: 717, sumiya: 690, shinobi: 830, sannin: 903, dochu: 906 })[kind] > (ver || 0);
function savedGame() { try { const n = JSON.parse(localStorage.getItem(NETK) || 'null'), s = JSON.parse(localStorage.getItem(SAVEK) || 'null');
  const d = n && n.net && !n.st.over && Date.now() - (n.at || 0) < 6 * 3600e3 && (!s || !s.at || n.at > s.at) ? n : s; if (d && d.st && d.st.kind === 'sakurada' && (d.st.stalls || []).some(t => ['soba', 'tempura', 'keyaki'].includes(t.n))) return null; // v188 より前の桜田門（屋台のある盤）の続きは使わない
  if (d && d.st && (oldBoard(d.st.kind, d.ver) || ({ ikedaya: 669, teradaya: 671, sumiya: 690, abura: 748 })[d.st.map] > (d.ver || 0))) return null;
  return d && d.v === SAVEV && d.st && !d.st.over ? d : null; } catch (e) { return null; } }
// v841：前の版で「間に合わなかった」ためになくなった熊の胆を、1回分戻す（続きから始めたときに1度だけ）
function kumaBack(st) { for (const u of st.units) { if (u.out || u.kc || !(u.spUsed || {}).kuma) continue; const L = (st.log || []).filter(e => e.t && e.t.startsWith(u.name) && e.t.includes('熊の胆')), z = L[L.length - 1], y = L[L.length - 2];
    if (z && y && z.kind === 'late' && y.turn === z.turn && y.t.includes('飲みはじめた')) { u.spUsed = Object.assign({}, u.spUsed, { kuma: 0 }); st.log.push({ turn: st.turn, seg: 0, t: `${u.name}の熊の胆を1回分戻した`, kind: 'info', d: null }); } } }
function resumeGame() {
  const d = savedGame(); if (!d) return showResume();
  try {
    newGame(d.me, d.st.seed, d.st.kind); // 盤の置き物なども作り直してから、保存した状態を入れる
    E.setObs(d.st.obs); // 前の版で保存した続きは、そのときの置き物のまま遊ぶ
    if (d.st.kind === 'sannin' && d.st.deploy && !d.st.deployed) { const n = E.scenario('sannin'); d.st.deploy = n.deploy; for (const u of d.st.units) if (u.side === 'tosa' && !n.deploy.tosa.includes(u.i)) { const o = n.units[u.id]; u.i = o.i; u.dir = o.dir; } } // v974：前の版で始めた配置の続きも、建物の中だけにする（路地に置いた人は、もとの所へ）
    G.st = d.st; G.phase = d.st.deploy && !d.st.deployed ? 'setup' : 'plan'; Object.assign(G.plans, d.plans); Object.assign(G.react, d.react); E.markGone(G.st); G.sel = d.sel; G.floor = d.floor; G.showIds = d.showIds !== false; G.scrollTo = true; G.vs = d.vs ? { gid: d.vs.gid, cfg: d.vs.cfg, side: d.vs.side, room: d.vs.room, kind: d.vs.kind, turn: d.vs.turn, mine: d.vs.mine, pos: d.vs.pos, strat: d.vs.strat, orders: d.vs.orders, mem: d.vs.mem, mur: d.vs.mur, preK: d.vs.preK, prev: d.vs.prev, seen: d.vs.seen } : null; if (d.vs && d.vs.wait && d.vs.turn === d.st.turn && d.vs.mine) { Object.assign(G.vs, { turn: d.vs.turn, mine: d.vs.mine, t0: Date.now(), n: 0, msg: '更新の前に送った巡の、Claude の札を待っています。' }); setTimeout(() => { G.phase = 'vswait'; render(); VS.check(); VS.poll(); }, 300); }
    for (const u of G.st.units) if ((u.sp || []).includes('oshidasu')) u.sp = u.sp.map(k => k === 'oshidasu' ? 'tobasu' : k); for (const id in G.plans) G.plans[id] = (G.plans[id] || []).filter(a => E.CARDS[a.c]); // v874：前の版の続き
    if (G.st.sn) { const S = G.st.sn, P = S.post; S.box.forEach((b, k) => { const c = E.snCand()[k].find(x => x.nm === b.nm); if (!c || c.i === b.i) return; if (P && P.fl === b.fl && P.i === b.i) P.i = c.i; b.i = c.i; }); S.box.forEach((b, k) => { const r = E.snCand()[k].findIndex(x => x.nm === b.nm); if (S.bk[k] && !b.op && !S.pk[k][r]) S.bk[k] = 0; }); } // v875：前の版の続きの文箱も、奥の隅へ。v876：見ていない文箱は「？」に戻す
    syncTemax(); for (const u of G.st.units) { const t = { 戸面朔太郎: ['戸面雁之助', '戸面'], 母屋木三朗: ['母屋木冨三郎', '母屋木'], お艶: ['お蝶', 'お蝶'] }[u.name]; if (t) [u.name, u.short] = t; } // v860：名を変える前の版の続き
    if (!d.net) kumaBack(G.st); // v841
    // v820（ダルマさん 2026-12-28 21:35）：前の版の続きでも、苗字で出す
    if (d.net) { NET.resume(d.net); sysLog('通信', `部屋 ${d.net.room} の続きから（T${G.st.turn}）`); }
    render();
  } catch (e) { try { localStorage.removeItem(SAVEK); } catch (x) {} G = null; showTitle(); sysLog('エラー', '続きから ' + e.message); }
}
function showResume() {
  const d = savedGame(), box = $('#resume'); if (!box) return; box.classList.toggle('off', !d); box.querySelector('small').textContent = !d ? '保存なし' : `${d.net ? `2台の対戦・部屋 ${d.net.room}　` : ''}${KINDN[d.st.kind] || ''}　${d.st.turn}巡目 / ${d.st.maxTurn || E.turnMax(d.st)}`;
}
window.addEventListener('load', () => { let go = false; try { go = sessionStorage.getItem('cb_resume') === '1'; sessionStorage.removeItem('cb_resume'); } catch (e) {} showResume(); if (go) resumeGame(); });
window.addEventListener('pagehide', () => saveGame());
window.addEventListener('resize', () => { if (G) { fitZoom(); G.jScr = null; render(); } });
// 描くたびに、相手のサイコロを自動で振るか確かめる
{ const _render = render; let saveT = null; render = function () { _render(); if (G && G.netWarn) { const P = $('#panel'); if (P && !P.querySelector('.netwarn')) P.insertAdjacentHTML('afterbegin', `<div class="netwarn">⚠ ${G.netWarn}</div>`); } jpopSync(); undoSync(); dodgeAll(); judgeAfterRender(); clearTimeout(saveT); saveT = setTimeout(saveGame, 0); }; } // 保存は一拍おく（2台の対戦は newGame の直後に G.net が立つ）

// ---------- カード帳（殺陣札・剣客札の確認） ----------
const CARD_ORDER = [['移動', [['fwd', 'l'], ['fwd', 'r'], 'run', ['back', 'l'], ['back', 'r'], 'stepl', 'stepr', 'tl', 'tr', 'about']], ['構え', [['stance', '上段'], ['stance', '中段'], ['stance', '下段'], 'misue']], ['攻め', ['fumi', ['cut', '面'], ['cut', '片手面'], ['cut', '袈裟'], ['cut', '逆袈裟'], ['cut', '胴'], ['cut', '小手'], 'thrust']], ['受け', ['block', 'parry']], ['そのほか', ['take', 'open', 'close', 'wait', 'kuma', 'nuku', 'kae', 'tashi', 'tsure', 'kagi']], ['特技', ['tanzutsu', 'nukiuchi', 'sandan', 'katate', 'kodachi', 'mikiri', 'mikawa', 'nito', 'kabuto', 'kotengu', 'shodachi', 'rikioshi', 'tobasu', 'nagi', 'metsu', 'ikkatsu', 'shikomi', 'bou', 'harite', 'taiatari']], ['この場面だけ', ['ugokuna', 'muke', 'kakushi', 'kane', 'saga', 'koishi', 'hikizu', 'hiku']]];
let BOOK = { tab: 'card', pick: null };
const bookA = (c, x) => c === 'stance' ? { c, s: x } : c === 'cut' ? { c, t: x } : (c === 'fwd' || c === 'back') ? { c, s: x } : { c };
const bookName = (c, x, d) => c === 'stance' ? x : c === 'cut' ? x : c === 'fwd' ? (x === 'l' ? '前へ・左前' : '前へ・右前') : c === 'back' ? (x === 'l' ? '後ろへ・左後ろ' : '後ろへ・右後ろ') : d.n;
const bookT = (c, x, d) => c === 'cut' && ['片手面', '小手'].includes(x) ? 1 : d.t; // 軽い技は時1
function showBook(tab) { if (tab) BOOK.tab = tab; BOOK.pick = null; drawBook(); }
function drawBook() {
  let el = $('#book'); if (!el) { el = document.createElement('div'); el.id = 'book'; el.onclick = e => { if (e.target === el) el.remove(); }; document.body.appendChild(el); }
  const tabs = `<div class="btabs"><button class="${BOOK.tab === 'card' ? 'on' : ''}" onclick="showBook('card')">殺陣札</button><button class="${BOOK.tab === 'char' ? 'on' : ''}" onclick="showBook('char')">剣客札</button><button class="${BOOK.tab === 'rcard' ? 'on' : ''}" onclick="showBook('rcard')">手傷札</button><button class="bx" onclick="$('#book').remove()">✕</button></div>`;
  let h = '';
  if (BOOK.tab === 'card') {
    if (BOOK.pick) { const [c, x] = BOOK.pick, a = bookA(c, x), d = E.CARDS[c];
      const name = c === 'stance' ? x + 'に構える' : c === 'cut' ? x + '（斬る）' : bookName(c, x, d);
      const more = c === 'stance' ? `出せる技：${Object.keys(E.TECH).filter(t => E.TECH[t].includes(x)).join('・')}` : c === 'cut' ? `構え：${E.TECH[x].join('・')}` : E.STOPS[c] ? `止める技：${E.STOPS[c].join('・')}` : '';
      h = `<div class="bdet"><span class="bimg"><img src="${cardImg(a)}">${sideBadge(a)}</span><div><h3>${name}</h3><p class="bts"><b>時間 ${bookT(c, x, d)}手（約${(bookT(c, x, d) * .4).toFixed(1)}秒）</b>　<b>速さ ${E.spOf(a)}</b></p><p>${d.d}</p>${more ? `<p>${more}</p>` : ''}<table class="brows">${cardRows(a, (G && G.st && G.st.units[G.sel]) || { stance: '中段' }).map(r => `<tr><th>${r[0]}</th><td>${r[1]}</td></tr>`).join('')}</table><p class="bnote">時間＝何手かかるか。速＝同じ手で終わるときの順番（小さいほど先）。</p><button onclick="BOOK.pick=null;drawBook()">← 一覧へ</button></div></div>`; }
    else h = CARD_ORDER.map(([g, list]) => `<h4>${g}</h4><div class="bgrid">${list.map(it => { const [c, x] = Array.isArray(it) ? it : [it, null], a = bookA(c, x), d = E.CARDS[c];
      return `<button onclick='BOOK.pick=${JSON.stringify([c, x])};drawBook()'><img src="${cardImg(a)}"><b>${bookName(c, x, d)}</b><small>${bookT(c, x, d)}/${E.spOf(a)}</small></button>`; }).join('')}</div>`).join('');
  } else if (BOOK.tab === 'rcard') { // v714（ダルマさん 2026-12-26 08:02）：手傷札。3つの山から1つ選んで、中の札をぜんぶ見せる
    const t = BOOK.pile || 0, CL = ['#7a6a4e', '#b0641c', '#a3201a'];
    h = `<div class="borgs">${RK_LV.map((n, k) => `<button class="borg" style="padding:6px 16px;border-radius:16px;border:2px solid ${CL[k]};background:${k === t ? CL[k] : 'transparent'};color:${k === t ? '#fff' : '#f0e6cc'};font-size:16px;width:auto;height:auto;display:inline-block" onclick="BOOK.pile=${k};drawBook()">${n}</button>`).join('')}</div><p class="bnote">斬り合いで当たると、差で山が決まり、その山から1枚めくります。めくった札で、当たった所と効き目が決まります。山は18枚ずつです。</p>${rkList(t)}`;
  } else {
    // v545：剣客札は藩・組ごと（案B：上の札で組を選ぶ）。場面に出ない人も札の数値で並べる
    const m = bookPeople(), sel = BOOK.org || 0, [gn, col] = BOOK_ORGS[sel], us = BOOK_ORGS[sel][2].map(n => m.get(n)).filter(Boolean);
    const chips = BOOK_ORGS.map(([g, c, ns], k) => { const n = ns.filter(x => m.has(x)).length; return n ? `<button class="borg" style="padding:6px 12px;border-radius:16px;border:2px solid ${c};background:${k === sel ? c : 'transparent'};color:${k === sel ? '#fff' : '#f0e6cc'};font-size:15px;width:auto;height:auto;display:inline-block" onclick="BOOK.org=${k};drawBook()">${g.replace(/（.*）/, '')} ${n}</button>` : ''; }).join('');
    h = `<div class="borgs">${chips}</div><p class="bnote">顔を押すと剣客札が開きます。攻＝斬る強さ　守＝受ける強さ　胆＝肝の太さ（命の残り。皮一枚−2・肉まで−4・骨まで−6、0で倒れる）</p><h4>${gn}</h4><div class="bchars">${us.map(u => `<div class="bch" style="border-color:${col}" ${cardOf(u) ? `onclick="showPCard('${cardOf(u)}')"` : ''}>${face(u)}<div><b>${u.name}</b><table><tr><th>攻</th><th>守</th><th>胆</th></tr><tr><td>${u.atk}</td><td>${u.def}</td><td>${u.mor}</td></tr></table><small>${u.lead ? '指揮' : u.fist ? '素手（刀を持たない）' : '　'}</small></div></div>`).join('')}</div>`;
  }
  el.innerHTML = `<div class="bbox">${tabs}<div class="bbody">${h}</div></div>`;
}

// ---------- 解決の見せ方（案3：足あと＋案A：刀の軌跡） ----------
function cardLabel(a) { const c = E.CARDS[a.c]; return a.c === 'stance' ? `構える・${a.s}` : a.c === 'cut' ? `斬る・${a.t}` : c.n; }
// 再生中の札は斬り合いの行動だけ（移動・向き・構え・待つは出さない。人数が多いと盤が札で埋まるため）
const FIGHT_CARDS = ['kakushi', 'ikkatsu', 'bou', 'harite', 'taiatari', 'shikomi', 'metsu', 'tobasu', 'nagi', 'tanzutsu', 'nukiuchi', 'kotengu', 'shodachi', 'rikioshi', 'sandan', 'katate', 'kodachi', 'mikiri', 'nito', 'kabuto', 'cut', 'thrust', 'block', 'parry', 'take', 'nuku', 'kae', 'tashi', 'tsure', 'kagi'];
function cardNow(id) { const g = G.st.units[id]; if (g && g.kyaku && G.me === 'mima' && !(G.peek && G.peek[id]) && G.playFrame && !G.playFrame.units[id].rev) return null; /* v869：正体の分からない客の札の名は出さない（構えた「隠し刀」が見えて、間者とばれていた） */ const a = G.playFrame && G.playFrame.units[id].now; return a && FIGHT_CARDS.includes(a.c) ? cardLabel(a) + (a.more ? '…' : '') : null; }
// v913（ダルマさん 2026-12-31 18:21〜19:01「実施」・見本ア）：駒の上の知らせ。背を見せて遅れた・間に合わなかった札（どの場面も）、替え玉の効き目（用心棒の側だけ）。色は墨と生成り
const noteSVG = (x, y, t) => { const w = [...t].reduce((a, c) => a + (/[ -~]/.test(c) ? 5 : 9), 10); return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})" pointer-events="none" class="note"><rect x="${-w / 2}" y="-8" width="${w}" height="16" rx="4" fill="#15100c" stroke="#d9c9a3"/><text y="3.4" text-anchor="middle" font-size="9" font-weight="900" fill="#d9c9a3">${t}</text></g>`; };
const lateT = w => { const L = w.split('・'); return `「${L[0]}」${L.length > 1 ? 'など' : ''}間に合わず`; };
function notesSVG(fl) { const st = G.st, f = G.phase === 'play' ? G.playFrame : null, out = [], on = (id, t, dy = -28) => { const v = f ? f.units[id] : st.units[id]; if (v.out || !onFl(v.fl, v.i, fl)) return; const w = BW(fl), h = [...t].length * 4.5 + 6; out.push(noteSVG(Math.max(h, Math.min(w - h, E.cx(v.i))), Math.max(9, E.cy(v.i) + dy), t)); };
  if (f) { const k = G.frames ? G.frames.indexOf(f) : -1, ev = (k > 0 ? G.frames[k - 1].ev.filter(e => e.d && e.d.type === 'bk') : []).concat(f.ev || []), S = new Map(); for (const e of ev) if (e.d && ['bk', 'late', 'fs'].includes(e.d.type) && lateOK(e)) { const u = st.units[e.d.who]; if (u.side !== G.me && (!f.vis || !f.vis.has(u.id) || dimOf(u.id))) continue; if (e.d.type === 'late' && f.ev.some(x => x.d && x.d.type === 'fs' && x.d.who === u.id)) continue; /* v916：同じコマなら、ふさがれた方を先に見せる */ S.set(u.id, e.d.type === 'fs' ? (e.d.by != null ? vU(st.units[e.d.by]).short + 'に' : '') + 'ふさがれた' : e.d.type === 'bk' ? '背を見せた　1手遅れ' : lateT((u.late || {}).w || '札')); } for (const [id, t] of S) on(id, t); return out.join(''); }
  if (G.phase !== 'plan' || st.over) return ''; // v930：計画中の「間に合わず」は、盤でなく下のバーに出す（lateBar）
  if (st.dc && G.me === 'tosa' && st.dc.go && st.dc.dec != null) for (const u of st.units) if (u.hd && !u.out) { const s = (st.dc.see || {})[u.id], n = s ? st.turn - s[1] : 99; if (u.id === st.dc.dec) { if (n <= 2) on(u.id, 'おとり中', 29); } else if (n > 90) on(u.id, 'まだ見られていない', 29); else if (n <= 4) on(u.id, '見られた', 29); }
  return out.join(''); }
function tagSVG(x, y, t, col = '#14100b', bg = '#fff6d6') { const w = [...t].length * 7.6 + 8; return `<g transform="translate(${x} ${y})" pointer-events="none"><rect x="${-w / 2}" y="-7" width="${w}" height="13" rx="3" fill="${bg}" stroke="${col}" stroke-width=".9"/><text y="3.2" text-anchor="middle" font-size="8" font-weight="900" fill="${col}">${t}</text></g>`; }
const swingSVG = (ax, ay, bx, by, p) => { const ang = Math.atan2(by - ay, bx - ax), r = Math.hypot(bx - ax, by - ay) * .95, s0 = ang - .9, s1 = s0 + 1.8 * p;
  return `<path d="M${ax} ${ay} L${ax + r * Math.cos(s0)} ${ay + r * Math.sin(s0)} A${r} ${r} 0 0 1 ${ax + r * Math.cos(s1)} ${ay + r * Math.sin(s1)}Z" fill="#fff" opacity=".4" stroke="#fff" stroke-width="1.5"/>`; };
const sparkSVG = (x, y, c = '#ffd257') => `<g transform="translate(${x} ${y})">${[0, 45, 90, 135].map(r => `<line x1="-9" y1="0" x2="9" y2="0" transform="rotate(${r})" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`).join('')}<circle r="3" fill="#fff"/></g>`;
const reachxSVG = (ax, ay, wx, wy, bx, by) => `<line x1="${ax}" y1="${ay}" x2="${bx}" y2="${by}" stroke="#fff" stroke-width="2" stroke-dasharray="4 4" opacity=".8"/><g transform="translate(${((ax + wx) / 2).toFixed(1)} ${((ay + wy) / 2).toFixed(1)})"><circle r="9" fill="#a3201a" stroke="#fff" stroke-width="1.5"/><path d="M-4 -4L4 4M4 -4L-4 4" stroke="#fff" stroke-width="2.4" stroke-linecap="round"/></g>`; // v769：前に人がいて届かない
const ukeSVG = (ax, ay, bx, by) => { const ang = Math.atan2(ay - by, ax - bx), R = 20, p = a => `${(bx + R * Math.cos(a)).toFixed(1)} ${(by + R * Math.sin(a)).toFixed(1)}`, d = `M${p(ang - 1.1)} A${R} ${R} 0 0 1 ${p(ang + 1.1)}`;
  return `<path d="${d}" fill="none" stroke="#7fc4ff" stroke-width="7" opacity=".35" stroke-linecap="round"/><path d="${d}" fill="none" stroke="#dff1ff" stroke-width="2.6" stroke-linecap="round"/>`; };
const slashSVG = (x, y) => `<line x1="${x - 12}" y1="${y - 12}" x2="${x + 12}" y2="${y + 12}" stroke="#e0402a" stroke-width="4.5" stroke-linecap="round"/><line x1="${x - 12}" y1="${y - 12}" x2="${x + 12}" y2="${y + 12}" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>`;
// 1つの手を動かす：駒をすべらせ、そのあと斬り合いを刀の弧で見せる。かかる時間（ミリ秒）を返す
function animSeg(from, f) {
  const tok = G.animTok = (G.animTok || 0) + 1, svg = $('#board'); if (!svg) return 0; const fl = G.floor, k = SPD();
  const units = [...svg.querySelectorAll('#bl > g.unit')], slideMs = 700 * k;
  const moves = units.map(g => { const id = +g.dataset.id, o = from[id], v = f.units[id]; if (!o || o.fl !== v.fl || v.fl !== fl || (o.i === v.i && o.dir === v.dir)) return null;
    let a0 = E.FA(o.dir), a1 = E.FA(v.dir); while (a1 - a0 > 180) a1 -= 360; while (a1 - a0 < -180) a1 += 360;
    return { id, g, inner: g.firstElementChild && g.querySelector(':scope > g[transform^="rotate"]'), x0: E.cx(o.i), y0: E.cy(o.i), x1: E.cx(v.i), y1: E.cy(v.i), a0, a1 }; }).filter(Boolean);
  const put = (m, e) => { const at = `translate(${m.x0 + (m.x1 - m.x0) * e} ${m.y0 + (m.y1 - m.y0) * e})`; m.g.setAttribute('transform', at); if (m.inner) m.inner.setAttribute('transform', `rotate(${m.a0 + (m.a1 - m.a0) * e})`); };
  moves.forEach(m => put(m, 0));
  const t0 = performance.now();
  const again = m => { if (m.g.isConnected) return; const g = document.querySelector(`#bl > g.unit[data-id="${m.id}"]`); if (!g) return; m.g = g; m.inner = g.firstElementChild && g.querySelector(':scope > g[transform^="rotate"]'); }; // v923（ダルマさん 2027-01-01 11:07「駒の演出表示にタイミングのずれなどないか」）：すべっている途中で画面を描き直すと、駒が行き先へ一瞬で飛んでいた。新しい駒に付け替えて続ける
  const tick = loop => { if (tok !== G.animTok) return; const p = Math.min(1, (performance.now() - t0) / slideMs), e = p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2; moves.forEach(m => { again(m); put(m, e); }); if (p < 1) { if (loop !== 1) return; requestAnimationFrame(() => tick(1)); } else if (G.slideFix === fix) G.slideFix = null; }, fix = () => tick(0); G.slideFix = moves.length ? fix : null;
  if (moves.length) requestAnimationFrame(() => tick(1));
  // 斬り合い
  const seenId = id => G.st.units[id].side === G.me || f.vis.has(id);
  const evs = f.ev.filter(e => e.d && ['atk', 'guard', 'reachx'].includes(e.d.type) && f.units[e.d.att] && f.units[e.d.att].fl === fl && (seenId(e.d.att) || seenId(e.d.tgt)));
  const swingMs = 420 * k, holdMs = 450 * k; let t = moves.length ? slideMs : 0;
  const layer = () => { let L = svg.querySelector('#fxl'); if (!L) { L = document.createElementNS('http://www.w3.org/2000/svg', 'g'); L.id = 'fxl'; L.setAttribute('pointer-events', 'none'); (svg.querySelector('#bl') || svg).appendChild(L); } return L; };
  for (const e of evs) { const A = f.units[e.d.att], T = f.units[e.d.tgt], ax = E.cx(A.i), ay = E.cy(A.i), bx = E.cx(T.i), by = E.cy(T.i), mx = (ax + bx) / 2, my = (ay + by) / 2;
    let mark = '', lab = '', col = '#14100b';
    if (e.d.type === 'reachx') { const W = f.units[e.d.by]; if (W) { const wx = E.cx(W.i), wy = E.cy(W.i); mark = reachxSVG(ax, ay, wx, wy, bx, by); lab = e.d.ally ? '味方が前にいて届かない' : '人が前にいて届かない'; col = '#6b5a3a'; const st0 = mark + tagSVG(wx, wy + 27, lab, '#fff', col); setTimeout(() => { if (tok !== G.animTok) return; const L = layer(); G.fxStatic += st0; L.innerHTML = st0; }, t); t += holdMs * 2; continue; } }
    if (e.d.type === 'guard') { mark = ukeSVG(ax, ay, bx, by); lab = ({ 鎬で受ける: '鎬で受けた！', 払う: '払った！', 見切り: '見切った！', 身をかわす: '身をかわした！' })[e.d.guard] || `${e.d.guard}で受けた！`; col = '#2f6d9a'; } // v765（ダルマさん 2026-12-27「い」）：受けた側の前に、青白い光の弧
    else if (e.d.res === 'はずれ') { mark = sparkSVG(mx, my, '#cfd6e2'); lab = 'しのいだ'; col = '#5a6b3a'; }
    else { mark = e.d.bare ? sparkSVG(mx, my, '#ffd257') : slashSVG(bx, by); lab = e.d.bare ? '当たった' : e.d.res; col = '#a3201a'; }
    if (e.d.type === 'atk' && G.judge && G.judge.length) { mark = ''; lab = ''; } // サイコロを振る前に結果を見せない
    const start = t;
    setTimeout(() => { if (tok !== G.animTok) return; const L = layer(), t1 = performance.now();
      const sw = () => { if (tok !== G.animTok) return; const p = Math.min(1, (performance.now() - t1) / swingMs); L.innerHTML = swingSVG(ax, ay, bx, by, p); if (p < 1) requestAnimationFrame(sw); else { const st = mark + (lab ? tagSVG(bx, by + 25, lab, '#fff', col) : ''); G.fxStatic += st; L.innerHTML = st; } };
      requestAnimationFrame(sw); }, start);
    t += swingMs + holdMs; }
  return t;
}

// 盤の拡大縮小：2本指のピンチ（指の間の場所が動かないように）。パソコンは ctrl＋ホイール
function zoomAt(z, bx, by, x, y) { // 盤の座標 (bx,by) を画面の (x,y) に置いたまま倍率を z にする
  const bw = $('#boardwrap'), svg = $('#board'), r = bw.getBoundingClientRect(); if (!svg) return;
  G.zoom = Math.max(zMin(), Math.min(3, z)); svg.setAttribute('width', BW(G.floor) * G.zoom); svg.setAttribute('height', BH(G.floor) * G.zoom);
  bw.scrollLeft = bx * G.zoom - (x - r.left); bw.scrollTop = by * G.zoom - (y - r.top);
}
const boardPt = (x, y) => { const svg = $('#boardwrap>svg'); if (svg && svg.getScreenCTM()) { const p = new DOMPoint(x, y).matrixTransform(svg.getScreenCTM().inverse()); return [p.x, p.y]; } const bw = $('#boardwrap'), r = bw.getBoundingClientRect(); return [(bw.scrollLeft + x - r.left) / G.zoom, (bw.scrollTop + y - r.top) / G.zoom]; };
// v911（ダルマさん 2026-12-31 17:24「ipadでパネルは拡大しないようにする」）：拡大するのは盤だけ。画面そのもの（右の欄・下のバー・窓）は、指でもトラックパッドでも拡大させない。盤の編集（#mesvg）だけは別
{ const free = t => !!(t && t.closest && t.closest('#mesvg')), O = { passive: false, capture: true };
  for (const n of ['gesturestart', 'gesturechange', 'gestureend']) document.addEventListener(n, ev => { if (!free(ev.target)) ev.preventDefault(); }, O);
  document.addEventListener('touchmove', ev => { if (ev.touches.length > 1 && ev.cancelable && !free(ev.target)) ev.preventDefault(); }, O);
  document.addEventListener('wheel', ev => { if (ev.ctrlKey && !free(ev.target)) ev.preventDefault(); }, O);
  // もう拡大されていたら、もとの大きさへ戻す
  const vv = window.visualViewport, mt = document.querySelector('meta[name=viewport]'), c0 = mt && mt.content; let tm = 0; const back = () => { const e = document.getElementById('mesvg'); if (!vv || !mt || vv.scale < 1.02 || (e && e.getClientRects().length) || tm) return; mt.content = c0 + ',minimum-scale=1,maximum-scale=1'; tm = setTimeout(() => { mt.content = c0; tm = 0; }, 400); };
  if (vv) { vv.addEventListener('resize', () => setTimeout(back, 60)); window.addEventListener('pageshow', () => setTimeout(back, 300)); } }
{ const bw = $('#boardwrap'); let pinch = null;
  const two = t => ({ d: Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY), x: (t[0].clientX + t[1].clientX) / 2, y: (t[0].clientY + t[1].clientY) / 2 });
  bw.addEventListener('touchstart', ev => { if (ev.touches.length !== 2 || !G) return; ev.preventDefault(); const m = two(ev.touches); pinch = { d: m.d || 1, z: G.zoom, p: boardPt(m.x, m.y) }; }, { passive: false });
  bw.addEventListener('touchmove', ev => { if (!pinch || ev.touches.length < 2) return; ev.preventDefault(); const m = two(ev.touches); zoomAt(pinch.z * m.d / pinch.d, pinch.p[0], pinch.p[1], m.x, m.y); }, { passive: false });
  for (const n of ['touchend', 'touchcancel']) bw.addEventListener(n, ev => { if (pinch && ev.touches.length < 2) { pinch = null; render(); } });
  for (const n of ['gesturestart', 'gesturechange']) bw.addEventListener(n, ev => ev.preventDefault());
  bw.addEventListener('wheel', ev => { if (!ev.ctrlKey || !G) return; ev.preventDefault(); const p = boardPt(ev.clientX, ev.clientY); zoomAt(G.zoom * Math.exp(-ev.deltaY * 0.01), p[0], p[1], ev.clientX, ev.clientY); }, { passive: false });
}
// マスの説明（長押し・右クリック）。桜田門の地形、置き物、屋内の家具など
const PROPN = { banshou: '番所', soba: '担ぎそば屋台', tempura: '天ぷら屋台', chaya: 'よしず張りの茶屋', keyaki: '欅の大木', ume: '紅梅', matsu: '小さい松', take: '竹', oomatsu: '大きな松' };
const TERRI = { moat: ['濠ぎわ', '傷を受けると濠に落ちる', 'bad', '注意'], deep: ['深い雪', '走れない。入ると1手よけいにかかる', 'bad', '移動'], ice: ['凍った地面', '攻め・守り−2', 'bad', '効果'], mud: ['ぬかるみ', '走れず遅れる。守り−2', 'bad', '効果'],
  back: ['壁ぎわ', '背後を取られない', 'good', '効果'], high: ['雪の山', '攻め・守り＋2', 'good', '効果'] };
function hexInfo(st, fl, i) {
  const h = E.HXI[fl][i], obs = fl !== 1 ? E.XOBS.get(i) : null;
  if (obs) { const s = fl === 2 && (st.stalls || []).find(t => t.cells.includes(i));
    const title = s ? PROPN[s.n] : obs, img = s ? (PARTS[s.n] ? s.n : null) : fl === 2 ? { 天水桶: 'barrel', 柳: 'willow', 屋台: 'soba' }[obs] : null;
    const rows = [['移動', s && s.cells.length > 1 ? `通れない（${s.cells.length}マス）` : '通れない', 'bad'], ['見通し', '向こう側は見えない', 'bad']];
    return { title, img, rows, short: [title, '通れない', 'bad'] }; }
  if (st.kind === 'abura' && fl === 11) { const o = (st.obs || []).find(o => o.i === i); if (o) return { title: o.k, img: null, rows: [['移動', '通れない', 'bad'], ['見通し', '向こう側は見えない', 'bad']], short: [o.k, '通れない', 'bad'] }; }
  const prop = st.kind === 'omiya' && fl === 1 ? E.PROPS.find(o => o.i === i) : null;
  if (prop && prop.slow) return { title: prop.t, img: prop.n, rows: [['移動', '入ると1手遅れる', 'bad'], ['見通し', 'さえぎらない', '']], short: [prop.t, '踏むと遅れ1', 'bad'] };
  if (!h.walk) { const title = h.obs || h.name;
    return { title, img: prop && !prop.sword ? prop.n : null, rows: [['移動', '通れない', 'bad'], ['見通し', h.tall ? '向こう側は見えない' : 'さえぎらない', h.tall ? 'bad' : '']], short: [title, '通れない', 'bad'] }; }
  const t = fl === (st.tfl ?? 2) && st.terr ? TERRI[st.terr[i]] : null;
  if (t) { const k = st.terr[i], rows = [[t[3], t[1], t[2]]]; if (k !== 'deep') rows.unshift(['移動', 'ふつうに通れる', '']); rows.push(['見通し', 'さえぎらない', '']);
    return { title: t[0], img: ['deep', 'ice', 'mud', 'high'].includes(k) ? k : null, rows, short: [t[0], t[1], t[2]] }; }
  const title = fl === 2 ? 'ふつうの地面' : h.name, rows = [['移動', 'ふつうに通れる', ''], ['効果', 'なし', '']];
  if (E.wetAt(fl, i)) return { title: fl === 19 ? '湯船' : '白川', img: null, rows: [['移動', '歩いて渡れる。走れない', 'bad'], ['音', '水音が遠くまで聞こえる', 'bad'], ['見通し', 'さえぎらない', '']], short: [fl === 19 ? '湯船' : '白川', '走れない・水音', 'bad'] };
  if (fl === 18 && [0, 1, 2, 3, 4, 5].some(d => E.isDrop(fl, i, d))) rows.push(['窓', '「前へ」で中庭へ飛び下りられる（2手遅れ・戻れない）', '']);
  if (h.area === 'stairs') rows[1] = ['注意', '階段の上は守り−2。振り返る・後ろへは時間＋1', 'bad'];
  const low = fl !== 2 && E.lowC(fl, i);
  if (low) rows.push(['構え', /天井が低い/.test(h.name) ? '天井が低く、上段は八相になる（小太刀は平気）' : '鴨居の下：上段は八相になる（小太刀は平気）', 'bad']);
  return { title, rows, short: [title, h.area === 'stairs' ? '守り−2' : low ? '上段できない' : '効果なし', h.area === 'stairs' || low ? 'bad' : ''] };
}
const XBTN = '<button class="ux" data-k="x" aria-label="閉じる">✕</button>';
const TONE = { bad: '#ff8a7a', good: '#7fd6a0', '': '#e8eaed' }; // v610：黒い背景に合わせて明るく
// v926（ダルマさん 2027-01-01 12:30「別の駒選択　バツ選択以外は閉じなくする」）：駒を長押しした窓（自分・敵・相方）は、×を押すか、別の駒を選ぶまで開いたまま。下の盤・右の欄・下のバーはそのまま押せる（幕は押しを通す）。
// 描き直すたびに pinSync が中身をいまの並びに合わせる（同じなら作り直さない）。巡の決定・題へ戻る、で閉じる
let PIN = null;
const pinDead = () => !PIN || !G || PIN.st !== G.st || PIN.ph !== G.phase || PIN.t !== G.st.turn || PIN.sel !== G.sel || !G.st.units[PIN.id] || G.st.units[PIN.id].out || $('#game').style.display === 'none' || !!dimOf(PIN.id);
function pinOff() { PIN = null; const m = document.querySelector('#umenu.pin'); if (m) m.remove(); }
function pinSync() { if (!PIN) return; if (pinDead()) return pinOff(); const m = $('#umenu'); if (m && !m.classList.contains('pin')) return; /* 選ぶ窓が開いている間は、閉じてから戻す */ PIN.draw(); }
function pinMenu(id, html, x, y, on, width, hex, own, draw) { const old = document.querySelector('#umenu.pin'), same = PIN && PIN.id === id && PIN.st === G.st; if (same && old && PIN.html === html) { PIN.on = on; PIN.draw = draw; return; }
  let pos = null; if (same && old) { const b = old.firstChild.getBoundingClientRect(); pos = { l: b.left, t: b.top }; } else if (same) pos = PIN.pos; closeUnitMenu();
  PIN = { id, html, on, draw, pos, st: G.st, ph: G.phase, t: G.st.turn, sel: G.sel }; popMenu(html, x, y, k => PIN && PIN.on(k), width, 1); const el = $('#umenu'); el.classList.add('pin'); if (own) el.classList.add('own'); miniMenu(id, pos, hex); dodgeAll(); }
function popMenu(html, x, y, onButton, width, pin) { if ($('#umenu')) closeUnitMenu();
  const el = document.createElement('div'); el.id = 'umenu'; el.innerHTML = `<div class="ubox"${width ? ` style="width:${width}px"` : ''}>${html}</div>`;
  // 長押しの指を離したときの押し下げなしのクリックは無視する
  let down = false; el.addEventListener('pointerdown', () => down = true);
  el.addEventListener('click', ev => { if (!down) return; const b = ev.target.closest('button'); if (pin) { if (b && b.dataset.k === 'x') pinOff(); else if (b) { onButton(+b.dataset.k); pinSync(); } return; } if (b) { closeUnitMenu(); if (b.dataset.k !== 'x') onButton(+b.dataset.k); pinSync(); } else if (!ev.target.closest('.ubox')) { closeUnitMenu(); pinSync(); const t = document.elementFromPoint(ev.clientX, ev.clientY), q = t && !t.closest('#boardwrap') && t.closest('button'); if (q) q.click(); } }); // v923（ダルマさん 2027-01-01 11:30「決定を押しても反応しない時がある」）：駒の窓が開いていると、画面をおおう幕が1回目の押しを取り、窓が閉じるだけだった。盤の外のボタンは、そのまま押したことにする
  el.addEventListener('contextmenu', ev => ev.preventDefault());
  document.body.appendChild(el);
  const box = el.firstChild; let left = x + 28; if (left + box.offsetWidth > innerWidth - 8) left = x - 28 - box.offsetWidth;
  box.style.left = Math.max(8, left) + 'px'; box.style.top = Math.max(8, Math.min(y - 40, innerHeight - box.offsetHeight - 8)) + 'px';
}
// v893（ダルマさん 2026-12-30 22:56〜22:59「あ」）：駒の窓は小さくし、名前の段をつまんで動かせる。始めは駒と向きの矢印をかくさない所に置く。pos＝前に置いた場所（続けて押す間は同じ所）
function miniMenu(id, pos, hex) { const el = document.getElementById('umenu'), box = el.firstChild, hd = box.querySelector('.uhead'); el.classList.add('mini'); hd.insertAdjacentHTML('afterbegin', '<i class="grip">⠿</i>');
  const put = (l, t) => { l = Math.max(4, Math.min(l, innerWidth - box.offsetWidth - 4)); t = Math.max(4, Math.min(t, innerHeight - box.offsetHeight - 4)); box.style.left = l + 'px'; box.style.top = t + 'px'; };
  const g = document.querySelector(`#boardwrap .unit[data-id="${id}"]`), m = hex != null && $('#board').getScreenCTM(), c = m && new DOMPoint(E.cx(hex), E.cy(hex)).matrixTransform(m), q = c ? { left: c.x, top: c.y, width: 0, height: 0 } : g && g.getBoundingClientRect(); /* hex＝予定のマスから開いたとき */
  if (pos) put(pos.l, pos.t); else if (q) { const R = 18 * Math.abs($('#board').getScreenCTM().a), cx = q.left + q.width / 2, cy = q.top + q.height / 2, gap = R * 1.75 + 6, w = box.offsetWidth, pn = $('#panel'), edge = G.panelOpen && pn && pn.offsetWidth ? pn.getBoundingClientRect().left : innerWidth; put(cx + gap + w <= edge - 4 || cx - gap - w < 4 ? cx + gap : cx - gap - w, cy - R - 24); }
  let d = null, moved = false; hd.addEventListener('pointerdown', ev => { if (ev.target.closest('button')) return; const b = box.getBoundingClientRect(); d = [ev.clientX - b.left, ev.clientY - b.top, ev.clientX, ev.clientY]; moved = false; try { hd.setPointerCapture(ev.pointerId); } catch (e) {} });
  hd.addEventListener('pointermove', ev => { if (!d) return; if (!moved && Math.hypot(ev.clientX - d[2], ev.clientY - d[3]) < 4) return; moved = true; put(ev.clientX - d[0], ev.clientY - d[1]); });
  for (const n of ['pointerup', 'pointercancel']) hd.addEventListener(n, () => { d = null; if (moved) { setTimeout(() => { moved = false; }, 60); dodgeAll(); } });
  el.addEventListener('click', ev => { if (moved) { ev.stopPropagation(); moved = false; } }, true); }
function openHexMenu(i, x, y) {
  closeUnitMenu(); const st = G.st, fl = G.floor, v = hexInfo(st, fl, i), u = st.units[G.sel], plan = G.phase === 'plan' && u && u.fl === fl;
  const svg = $('#board'), mark = document.createElementNS('http://www.w3.org/2000/svg', 'path');
  mark.id = 'hexmark'; mark.setAttribute('d', hexPath(i)); mark.setAttribute('fill', '#ffd35a'); mark.setAttribute('fill-opacity', '.35'); mark.setAttribute('stroke', '#c8261a'); mark.setAttribute('stroke-width', '3'); mark.setAttribute('pointer-events', 'none'); (svg.querySelector('#bl') || svg).appendChild(mark);
  popMenu(`<div class="uhead"><span>${v.title}</span><span class="hid">${E.idOf(i)}</span>${XBTN}</div>${v.img ? `<div class="himg"><img src="parts/${v.img}.png?v=89" alt=""></div>` : ''}
    ${v.rows.map(r => `<div class="hrow"><b>${r[0]}</b><span style="color:${TONE[r[2]]}">${r[1]}</span></div>`).join('')}
    ${u && u.fl === fl ? `<div class="hdist">${u.short || u.name}から ${E.dist(u.i, i)} マス</div>` : ''}${plan ? '<button data-k="0">📏 ここまでの視線を見る</button>' : ''}`,
    x, y, () => { G.tapMode = 'los'; G.losFrom = G.sel; G.losTarget = i; render(); }, 300);
}
const planFull = u => { const p = G.plans[u.id] || []; return (u.delay || 0) + E.planTime(p) + (E.applyPlan(G.st, u, p).lag || 0) >= (G.st.temax || 4); }; // その巡の手が、遅れも入れて全部埋まっているか
// v246：計画中に、選んでいる駒とは別の駒をタップしたら「選ぶ／ここへ動く」を選べる
function pickOrMove(id, g) { const st = G.st, s = arU(st.units[G.sel]), v = arU(st.units[id]);
  if (!s || s.out || !myU(s) || s.kago || v.out || v.fl !== G.floor) return false;
  // v742（ダルマさん 2026-12-26 16:30）：選んでいる人の4手が全部埋まっていたら、味方を押しただけで、その人に切りかえる（もう動かせないので、聞く窓は出さない）
  if (myU(v) && planFull(s)) { G.sel = id; G.pick = true; closeUnitMenu(); render(); return true; }
  const mine = myU(v), foe = v.side !== G.me, items = []; // v734（ダルマさん 2026-12-26 14:16）：協力の相方の駒を「敵」と出していた。敵かどうかは側で決める
  if (mine) items.push([`👆 ${v.short || v.name}を選択`, () => { G.sel = id; G.pick = true; render(); }]);
  if (dimOf(id)) { flashMsg(DIMMSG); return true; }
  if (foe && !G.misPick) { const on = aimOf(s.id) === v; items.push([on ? `🎯 ${v.short || v.name}へのねらいをやめる` : `🎯 ${v.short || v.name}をねらう`, () => setAim(s.id, on ? null : id), 'aim']); }
  if (foe && E.canAdd(st, s, G.plans[G.sel], { c: 'misue', v: id })) { if (G.misPick) { G.misPick = false; G.msg = ''; addCard({ c: 'misue', v: id }); return true; } items.push([`👁 ${v.short || v.name}を見据える`, () => addCard({ c: 'misue', v: id })]); }
  if (!foe) items.push([`🚶 ${s.short || s.name}をこのマスに移動`, () => moveTo(v.fl, v.i)]); // v887（ダルマさん 2026-12-30 17:26「実施」）：敵の窓の「近づける」はやめた
  if (!items.length) { flashMsg(`${v.short || v.name}は、いま見据えられません`); return true; }
  const r = g.getBoundingClientRect();
  popMenu(`<div class="uhead"><span>${v.short || v.name}${foe ? "（敵）" : mine ? "" : "（相方）"}のマス</span>${XBTN}</div>${items.map((x, k) => `<button ${x[2] ? `class="${x[2]}" ` : ''}data-k="${k}">${x[0]}</button>`).join('')}`, r.left + r.width / 2, r.top + r.height / 2, k => items[k][1](), 176); miniMenu(id);
  return true; }
function closeUnitMenu() { const m = $('#umenu'); if (m) { if (PIN && m.classList.contains('pin')) { const b = m.firstChild.getBoundingClientRect(); PIN.pos = { l: b.left, t: b.top }; } m.remove(); } const h = $('#hexmark'); if (h) h.remove(); }
// 札で動いた先がこのマスになる、自分の駒（選んでいる人が先）
function planHexUnit(fl, i) { if (G.phase !== 'plan') return null; const st = G.st, L = st.units.filter(u => myU(u) && !u.out && !u.kago && (G.plans[u.id] || []).length).sort((a, b) => (b.id === G.sel) - (a.id === G.sel) || a.id - b.id); const u = L.find(u => { const e = E.applyPlan(st, u, G.plans[u.id]); return e.ok !== false && e.fl === fl && e.i === i && !(u.fl === fl && u.i === i); }); return u ? u.id : null; }
function losOne(id) { const mine = myU(G.st.units[id]); if (G.losMode === 'one' && (G.losWho ?? G.sel) === id) { G.losMode = null; G.losWho = null; } else { G.losMode = 'one'; if (mine) { G.sel = id; G.losWho = null; } else G.losWho = id; } render(); }
// v891（ダルマさん 2026-12-30 22:17〜22:30「実施」）：自分の駒を長押しした窓。向き・構え・戸・その場で使えるその他の札を、続けて並べられる（窓は閉じない）。上の枠に並べた札、「一枚戻す」。「剣客札」「ここから視線を測る」「計画を消す」はやめた
const OI = { tl: '<path d="M19 19a8 8 0 0 0-11-11L5 11"/><path d="M5 5v6h6"/>', about: '<path d="M7 20V10a5 5 0 0 1 10 0v10"/><path d="M13 16l4 4 4-4"/>', tr: '<path d="M5 19a8 8 0 0 1 11-11l3 3"/><path d="M19 5v6h-6"/>', 上段: '<path d="M5 21L19 3"/><path d="M6 14l5 4"/>', 中段: '<path d="M3 15L20 8"/><path d="M7 9l3 7"/>', 下段: '<path d="M4 4l15 15"/><path d="M4 11l6-5"/>',
  open: '<path d="M4 4v16M20 4v16M4 4h16M4 20h16"/><path d="M8 4v16M16 4v16"/>', close: '<path d="M4 4v16M20 4v16M4 4h16M4 20h16"/><path d="M12 4v16M8 4v16M16 4v16"/>', wait: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>', eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>', undo: '<path d="M4 7v6h6"/><path d="M4 13a8 8 0 1 1 3 6"/>',
  yobu: '<path d="M4 10v4h4l6 4V6l-6 4z"/><path d="M17 9a4 4 0 0 1 0 6M19.5 6.5a8 8 0 0 1 0 11"/>', akari: '<path d="M12 2v3M8 5h8M8 19h8M12 19v3"/><path d="M8 5c-3 3-3 11 0 14M16 5c3 3 3 11 0 14"/><path d="M6 10h12M6 14h12"/>', koishi: '<path d="M5 15l3-6 6-2 5 4-1 6-6 2z"/>', saga: '<circle cx="10" cy="10" r="6"/><path d="M15 15l5 5"/>', kuma: '<path d="M9 3h6v4H9zM7 9h10v11H7z"/><path d="M7 14h10"/>', hikizu: '<circle cx="17" cy="6" r="2.5"/><path d="M14 10l-5 4 2 6M4 19h6M9 14l-5-2"/>', take: '<path d="M5 21L19 3"/><path d="M6 14l5 4"/>', nuku: '<path d="M5 21L19 3"/><path d="M6 14l5 4"/>', kane: '<rect x="3" y="7" width="18" height="12" rx="2"/><path d="M3 12h18M12 10v4"/>', kagi: '<circle cx="8" cy="8" r="4"/><path d="M11 11l8 8M16 16l2-2"/>', hiku: '<path d="M4 6c6 0 4 12 10 12h6"/><path d="M17 15l3 3-3 3"/>' }, OIX = '<path d="M5 12h14M13 6l6 6-6 6"/>';
const oiSVG = (k, z = 24) => `<svg viewBox="0 0 24 24" width="${z}" height="${z}">${OI[k] || OIX}</svg>`, OWN_ETC = ['akari', 'yobu', 'nuku', 'kae', 'tashi', 'tsure', 'kagi', 'kane', 'saga', 'hiku', 'koishi', 'hikizu', 'muke', 'ugokuna', 'take', 'kuma'];
// v938（ダルマさん 2027-01-01 17:20「う」・見本ウ）：窓を小さく（228→150）。向き・構え・戸・待つは絵だけ、視界は「一枚戻す」の横の目の絵（見ている間は金色）。その他の札は文字も残す
function ownMenu(id, x, y, at0) { const st = G.st, u = st.units[id]; if (G.sel !== id || !G.pick) { G.sel = id; G.pick = true; render(); } const P = G.plans[id] || (G.plans[id] = []), s0 = E.applyPlan(st, u, P), can = a => E.canAdd(st, u, P, a), acts = [];
  const nm = a => a.c === 'cut' ? a.t : a.c === 'stance' ? a.s : E.CARDS[a.c].n, B = (a, label, off, sub, icon) => { const k = acts.push(off ? null : a) - 1; return `<button data-k="${k}" aria-label="${label}"${off ? ' class="off" aria-disabled="true"' : ''}>${oiSVG(icon || a.c, 25)}<span>${label}${sub ? `<small>${sub}</small>` : ''}</span></button>`; };
  const base = a => can(a) || E.canAdd(st, u, [], a); /* 札を置いて使えなくなった物は、薄くして残す（窓の高さを変えない） */ const row = (L, up) => L.length ? `<div class="ogrid${up ? ' up' : ''}" style="grid-template-columns:repeat(${L.length},1fr)">${L.join('')}</div>` : '';
  const tm = st.temax || 4, cells = []; for (let n = 0; n < Math.min(tm, E.lagOf ? u.delay : u.delay); n++) cells.push('<i class="lag" style="flex:1 1 0">遅れ</i>'); let used = cells.length; P.forEach((a, j) => { const t = Math.max(1, E.planTime(P.slice(0, j + 1)) - E.planTime(P.slice(0, j))), w = Math.min(t, tm - used); if (w > 0) { cells.push(`<i class="on" style="flex:${w} 1 0">${nm(a)}</i>`); used += w; } }); for (; used < tm; used++) cells.push(`<i style="flex:1 1 0">${used + 1}</i>`);
  const etc = OWN_ETC.map(k => k === 'hikizu' ? hkCard(u) : { c: k }).filter(a => (st.kk || !['nuku', 'kae', 'tashi', 'tsure', 'kagi'].includes(a.c)) && (a.c !== 'kuma' || u.life < E.kumaTo(u)) && base(a)).map(a => { const c = E.CARDS[a.c], t = a.q || c.t, left = c.uses ? E.useN(st, a.c) - ((u.spUsed || {})[a.c] || 0) - P.filter(q => q.c === a.c).length : 0; return B(a, c.n, !can(a), a.c === 'koishi' ? `${left}回` : t > 1 ? `${t}手` : ''); });
  const hp = at0 ? s0 : u, eye = G.losMode === 'one' && (G.losWho ?? G.sel) === id;
  const html = `<div class="uhead"><span>${arU(u).short || arU(u).name}</span><span class="hid">${at0 && s0.i !== u.i ? '予定 ' : ''}${E.idOf(hp.i)}</span>${XBTN}</div><div class="oslot"><div>${cells.join('')}</div><button data-k="901" aria-label="一枚戻す"${P.length ? '' : ' class="off" aria-disabled="true"'}>${oiSVG('undo', 17)}</button><button data-k="902"${eye ? ' class="lit"' : ''} aria-label="${eye ? '視界を全員に戻す' : 'この人の視界'}">${oiSVG('eye', 17)}</button></div>`
    + row([['tl', '左を向く'], ['about', '振り返る'], ['tr', '右を向く']].map(([c, n]) => B({ c }, n, !can({ c }))), 1)
    + (['上段', '中段', '下段'].some(s => base({ c: 'stance', s })) ? row(['上段', '中段', '下段'].map(s => B({ c: 'stance', s }, s, s0.stance === s || !can({ c: 'stance', s }), '', s)), 1) : '')
    + row([['open', '開ける'], ['close', '閉じる'], ['wait', '待つ']].map(([c, n]) => B({ c }, n, !can({ c }))), 1)
    + (() => { let h = ''; const wide = t => t.replace(/<small>.*?<\/small>|<[^>]+>/g, '').length + (/<small>/.test(t) ? 1.8 : 0) > 5; let b = []; const fl = () => { h += row(b); b = []; }; /* 長い名の札は1段に1枚 */ for (const t of etc) { if (wide(t)) continue; b.push(t); if (b.length === 2) fl(); } fl(); for (const t of etc) if (wide(t)) h += row([t]); return h; })();
  pinMenu(id, html, x, y, k => { if (k === 902) return losOne(id); if (k === 901) { if ((G.plans[id] || []).length) undoCard(); return; } const a = acts[k]; if (a) addCard(a); }, 150, at0 ? s0.i : null, 1, () => ownMenu(id, x, y, at0)); }
function openUnitMenu(id, x, y) {
  if (dimOf(id)) { closeUnitMenu(); return flashMsg(DIMMSG); }
  const u = arU(G.st.units[id]), mine = myU(u), plan = G.phase === 'plan', card = cardOf(u), items = [];
  if (plan && mine && !u.out && !u.kago) return ownMenu(id, x, y); // v891：自分の駒は、札を並べられる窓
  if (card) items.push(['📖 剣客札', () => showPCard(card)]);
  const viewing = G.losMode === 'one' && (G.losWho ?? G.sel) === id;
  items.push([viewing ? '👁 視界を全員に戻す' : '👁 この人の視界', () => losOne(id)]);
  const v = hexInfo(G.st, u.fl, u.i);
  pinMenu(id, `<div class="uhead"><span>${u.name}${mine ? '' : u.side === G.me ? '（相方）' : '（敵）'}</span>${XBTN}</div><div class="hfoot">${v.img ? `<img src="parts/${v.img}.png?v=89" alt="">` : ''}<div><small>足元（${E.idOf(u.i)}）</small><br><b>${v.short[0]}</b>　<b style="color:${TONE[v.short[2]]}">${v.short[1]}</b></div></div>
    ${items.map((t, k) => `<button data-k="${k}">${t[0]}</button>`).join('')}`, x, y, k => items[k][1](), 156, null, 0, () => openUnitMenu(id, x, y));
}
{ const bw = $('#boardwrap'); let timer = 0, at = null, fired = false;
  const stop = () => { clearTimeout(timer); timer = 0; };
  // 押した所が駒なら駒のメニュー、そうでなければマスの説明
  const target = ev => { if (!G) return null; const g = ev.target.closest('.unit');
    if (g) { const id = +g.dataset.id, r = g.getBoundingClientRect(); return () => openUnitMenu(id, r.left + r.width / 2, r.top + r.height / 2); }
    const svg = $('#board'); if (!svg || !ev.target.closest('#board')) return null;
    const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(svg.getScreenCTM().inverse()); let best = -1, bd = E.S;
    for (let i = 0; i < E.N; i++) { const d = Math.hypot(E.cx(i) - p.x, E.cy(i) - p.y); if (d < bd) { bd = d; best = i; } }
    const x = ev.clientX, y = ev.clientY; const pu = best < 0 ? null : planHexUnit(G.floor, best); if (pu != null) return () => ownMenu(pu, x, y, 1); // v897（ダルマさん 2026-12-30 23:22）：予定のマス（札で動いた先）でも、駒と同じ窓を開く
    return best < 0 ? null : () => openHexMenu(best, x, y); };
  bw.addEventListener('pointerdown', ev => { stop(); fired = false; if (!ev.isPrimary || ev.button !== 0) return; const open = target(ev); if (!open) return;
    at = [ev.clientX, ev.clientY]; timer = setTimeout(() => { fired = true; open(); }, 500); }, true);
  bw.addEventListener('pointermove', ev => { if (timer && Math.hypot(ev.clientX - at[0], ev.clientY - at[1]) > 10) stop(); });
  for (const n of ['pointerup', 'pointercancel', 'scroll']) bw.addEventListener(n, stop);
  bw.addEventListener('touchstart', ev => { if (ev.touches.length > 1) stop(); }, { passive: true });
  bw.addEventListener('click', ev => { if (fired) { fired = false; ev.stopPropagation(); } }, true);
  bw.addEventListener('contextmenu', ev => { ev.preventDefault(); stop(); if (fired) return; const open = target(ev); if (open) open(); });
}
// 駒をタップすると出る小さな剣客札。指で引いて動かせる（場所は端末に覚える）。短くタップすると大きく表示
let MINI = null;
function closeMini() { if (MINI) MINI.el.remove(); MINI = null; }
function placeMini(el, x, y) { const W0 = 290, H0 = Math.max(120, el.offsetHeight || 140); el.style.left = Math.max(10, Math.min(innerWidth - W0 - 10, x)) + 'px'; el.style.top = Math.max(12, Math.min(innerHeight - H0 - 10, y)) + 'px'; }
// v643（ダルマさん 2026-12-23）：駒の説明・札の説明の小窓は、選んでいる駒・説明している駒・その予定の行き先にかからない所へよける。いつもの場所（引いて置いた所）が空いていれば、そこへ戻る
function dodge(el, who) { if (!el || el._drag || !G || !G.st) return; const sv = $('#boardwrap svg#board'), bw = $('#boardwrap'), P = $('#panel'); if (!sv) return;
  const S = sv.getBoundingClientRect(), k = S.width / BW(G.floor), B = bw.getBoundingClientRect(), pr = P && P.offsetWidth ? P.getBoundingClientRect() : null, box = (fl, i, r, w) => { if (!onFl(fl, i, G.floor)) return; const x = S.left + E.cx(i) * k, y = S.top + E.cy(i) * k, h = r * k; if (x + h < B.left || x - h > B.right || y + h < B.top || y - h > B.bottom) return; L.push([x - h, y - h, x + h, y + h, w]); }, L = [];
  for (const id of new Set([G.sel, who])) { const u = G.st.units[id]; if (!u) continue; box(u.fl, u.i, 26, 1000); const pl = G.plans[id]; if (G.phase === 'plan' && pl && pl.length) { const p = E.applyPlan(G.st, u, pl); box(p.fl, p.i, 27, 900); const x = S.left + (E.cx(u.i) - 26) * k, y = S.top + (E.cy(u.i) + 18) * k; if (id === G.sel && onFl(u.fl, u.i, G.floor)) L.push([x, y, x + 52 * k, y + 13 * k, 900]); } }
  const vis = E.visibleTo(G.st, G.me); for (const u of G.st.units) if (!u.out && (u.side === G.me || vis.has(u.id))) box(u.fl, u.i, 18, 8);
  if (TIPC && el !== TIPC) { const t = TIPC.getBoundingClientRect(); L.push([t.left, t.top, t.right, t.bottom, 300]); } // 札の説明とも重ねない
  { const q = document.querySelector('#umenu.pin .ubox'); if (q) { const t = q.getBoundingClientRect(); L.push([t.left, t.top, t.right, t.bottom, 300]); } } // v926：開いたままの駒の窓とも重ねない
  const W = el.offsetWidth, H = el.offsetHeight, x0 = Math.max(4, B.left + 6), y0 = Math.max(12, B.top + 14), x1 = Math.min(innerWidth, pr && pr.left > B.left + W ? pr.left : B.right) - W - 14, y1 = Math.min(innerHeight, B.bottom) - H - 10;
  const cost = (x, y, hard) => L.reduce((a, r) => a + (x < r[2] && x + W > r[0] && y < r[3] && y + H > r[1] && (!hard || r[4] > 100) ? r[4] : 0), 0), [bx, by0] = el._base || [el.offsetLeft, el.offsetTop], by = Math.min(by0, Math.max(y0, y1)); /* v926：中身が長いとき、下のバーにかからない */
  if (!cost(bx, by, true)) { el.style.left = bx + 'px'; el.style.top = by + 'px'; return; }
  let best = [bx, by], bc = 1e9; for (let i = 0; i <= 16; i++) for (let j = 0; j <= 16; j++) { const x = x0 + Math.max(0, x1 - x0) * i / 16, y = y0 + Math.max(0, y1 - y0) * j / 16, c = cost(x, y) + Math.hypot(x - bx, y - by) / 200; if (c < bc) { bc = c; best = [x, y]; } }
  el.style.left = best[0] + 'px'; el.style.top = best[1] + 'px'; }
function dodgeAll() { if (MINI) dodge(MINI.el, MINI.id); if (TIPC) dodge(TIPC); }
const baseOf = el => { el._base = [parseFloat(el.style.left) || 0, parseFloat(el.style.top) || 0]; };
document.addEventListener('scroll', ev => { if ((MINI || TIPC) && ev.target && ev.target.id === 'boardwrap') requestAnimationFrame(dodgeAll); }, true);
function miniCard(id) {
  if (dimOf(id)) { closeMini(); return flashMsg(DIMMSG); }
  const u = vU(G.st.units[id]), src = u && cardOf(u); if (!src) return closeMini();
  if (!MINI) { const el = document.createElement('div'); el.id = 'mcard'; document.body.appendChild(el); MINI = { el };
    let at = null, moved = false;
    el.addEventListener('pointerdown', ev => { if (ev.target.closest('.mx')) return; ev.preventDefault(); el.setPointerCapture(ev.pointerId); const r = el.getBoundingClientRect(); at = [ev.clientX, ev.clientY, r.left, r.top]; moved = false; el._drag = 1; });
    el.addEventListener('pointermove', ev => { if (!at) return; const dx = ev.clientX - at[0], dy = ev.clientY - at[1]; if (Math.hypot(dx, dy) > 8) moved = true; if (moved) placeMini(el, at[2] + dx, at[3] + dy); });
    el.addEventListener('pointerup', () => { if (!at) return; at = null; el._drag = 0; if (moved) { baseOf(el); setTimeout(dodgeAll); }
      if (!moved) return showPCard(MINI.src);
      try { localStorage.setItem('cb_mcard', JSON.stringify([parseFloat(el.style.left), parseFloat(el.style.top)])); } catch (e) {} });
    el.addEventListener('pointercancel', () => { at = null; el._drag = 0; });
    let pos = null; try { pos = JSON.parse(localStorage.getItem('cb_mcard')); } catch (e) {}
    const b = $('#boardwrap').getBoundingClientRect(); placeMini(el, ...(pos || [b.left + 12, b.bottom - 272])); baseOf(el); }
  MINI.src = src; MINI.id = id; MINI.st = G.st; fillMini(); dodge(MINI.el, id);
}
// v457：剣客札の窓は、顔＋数値＋能力の横長（案A）。押すと今までどおり札の全体
const SPD_TIP = { mikawa: '巡の終わりまでに来た攻めを1つだけ外して、1マス下がる。どこから、どの技で来ても外せる。1ゲームに1回', ikkatsu: '大声でひるませる。前方2マス以内の敵1人が遅れ1。受けでは止まらない。1ゲームに1回', kakushi: '隠していた刀で、1マス先へ抜きざまに斬る。攻め＋2。遅れ1。相手がいなければ構えて待ち、顔を見られる直前に抜く。正体がばれる前に1回だけ', bou: '樫の棒で打つ。真正面の2マス先まで届く。攻め＋2、当たると胆−3・遅れ1。受けで止めても遅れ1。1巡に1回', shikomi: '仕込み刀で斬る。構えていなくても1マス先へ1手。攻め＋2。1ゲームに1回', tobasu: '1マス先の敵を後ろ向きにする。相手は遅れ1。鎬で受けられると、自分が遅れ2。1ゲームに3回', nagi: '左前と右前の敵を、両方とも胴で斬る。攻めはどちらも−1。勝負札は1枚で2人に使う', metsu: '砂を投げる。1マス先の相手は遅れ2（同じ相手に2回目からは遅れ1）。受けでは止まらない。1ゲームに3回', harite: '素手で顔を張る。攻め＋2。当たると胆−2・遅れ1・気0。「鎬で受ける」「払う」で止まらない', taiatari: '素手でぶつかる。攻め＋2。当たると胆−1・遅れ2で、1マス後ろへ押す（壁・人・下り階段なら胆−2）。「鎬で受ける」で止まる', shodachi: '構えの技で斬る。攻め＋2。1ゲームに1回。止められると次の巡の終わりまで守り−1', rikioshi: '上段から面。鎬で受けられても、受けた側も遅れ2', kotengu: '一手で斬る（技は構えで決まる）。抜き打ちより遅く、突きより速い', nito: '2手のあいだ面・袈裟・胴を受け止め、止めたら小刀で胴へ斬り返す（攻め−1）', tanzutsu: '5マス以内の正面を撃つ。受けでは止まらない', nukiuchi: '中段・下段から、巡のはじめの攻めだけ。攻め＋2', sandan: '中段から三度まで続けて突く', katate: '上段・八相から2マス先まで届く。攻め−1', kodachi: '中段・下段から、ふところへ入る', mikiri: '下段で待ち、どの技も止める。相手は遅れ3', kabuto: '上段から面、攻め＋2' };
const TR_TIP = { yari: ['槍突き', '突きが槍突きになる。2マス先の3マスと3マス先の2マスまで届く。狭い所では攻め−1'], hitokiri: ['人斬り', '萎縮しない'] };
// v743（ダルマさん 2026-12-26 17:52「う」）：遅れ・傷・酔い・気などの印と、2マス以内の敵との剣気のくらべ（萎縮しないときは、その訳）
function miniState(u, show) { if (!show || u.out || u.esc) return ''; const st = G.st, sn = w => w.short || w.name, sg = v => (v > 0 ? '＋' : '−') + Math.abs(v), C = [], m = u.mods || {};
  if (u.sleep && st.turn === 1 && u.delay) C.push(['r', '寝込み']); if (E.lagOf(u)) C.push(['r', u.stay && u.delay > 99 ? '控え' : `遅れ${E.lagOf(u)}`]); if (u.kc > 0) C.push(['y', `熊の胆の続き${u.kc}手`]); const kz = [m.atk && '攻' + sg(m.atk), m.def && '守' + sg(m.def)].filter(Boolean).join('・'); if (kz) C.push(['y', `傷　${kz}`]);
  if (u.norun && st.kind !== 'sakurada') C.push(['y', '走れない']); if (E.wnHold(st, u) && (u.side === G.me || wnNow().by === u.id)) C.push(['y', '金を持っている（中段だけ）']); if (u.drunk > 0) C.push(['y', `酔い あと${u.drunk}巡`]); if (u.ki > 0) { const t = u.mis != null && st.units[u.mis]; C.push(['g', `気${u.ki}${t ? `　${sn(t)}に` : ''}`]); } if (E.isStairs(u.fl, u.i)) C.push(['y', '段の上　守−2']);
  let h = C.length ? `<div class="zc">${C.map(c => `<b class="${c[0]}">${c[1]}</b>`).join('')}</div>` : '';
  if (G.phase !== 'plan') return h;
  const L = E.ishukuList(st, u, { side: G.me, ids: E.visibleTo(st, G.me) }).slice(0, 2), now = u.ishukuW != null; // いま萎縮しているか（巡の終わりに決まる）
  if (L.length) h += `<div class="zq"><h6>剣気のくらべ（攻＋残りの胆）</h6>${L.length > 1 && L.some(x => x.on) ? '<p class="zn">何人相手でも、萎縮は遅れ1</p>' : '' /* v889 */}${L.map(x => { const n = sn(x.w), why = { sword: `${n}は刀を持っていない`, wall: '間に壁や戸があって見えない', front: `${n}の正面にいない`, strong: x.me === x.him ? '同じ強さなら萎縮しない' : '負けていないので萎縮しない', hito: '人斬りは萎縮しない', bou: '力士は萎縮しない', kt: '勝海舟は萎縮しない' }[x.why];
    const end = x.on ? `<i>${now ? '→ 萎縮' : '→ このままだと萎縮'}</i>` : '<s>→ 効かない</s>', fix = !x.face && x.me >= x.him ? `${n}の方を向く` : '正面を外す／3マス離れる';
    return `<div class="zr"><div class="r"><span>${sn(u)} ${x.me}</span><u>${x.me < x.him ? '＜' : x.me > x.him ? '＞' : '＝'}</u><span>${n} ${x.him}</span>${end}</div><p>${x.on ? `${x.d === 1 ? 'すぐそば' : '2マス先'}で、${n}の正面にいる${x.face ? '' : `。${n}の方を見ていない`}<br><em>防ぐ：${fix}</em>` : why}</p></div>`; }).join('')}</div>`;
  else if (now && st.units[u.ishukuW]) h += `<div class="zq"><div class="r"><i>萎縮している（遅れ1）</i></div></div>`;
  return h; }
function fillMini() {
  const u0 = G && G.st && (G.st.units.find(x => x.id === MINI.id && cardOf(vU(x)) === MINI.src) || G.st.units.find(x => cardOf(vU(x)) === MINI.src)); if (!u0) return; const u = arMy(u0) ? arU(u0) : u0; /* v932：同じ絵の人（ただの客・小物の間者）が何人もいるので、番号で見分ける */
  const fv = G.phase === 'play' && G.playFrame && G.playFrame.units && G.playFrame.units[u.id], ua = fv ? Object.assign({}, u, { life: fv.life, out: fv.out, esc: fv.esc, stance: fv.stance, armed: fv.armed, mods: { atk: fv.am ?? u.mods.atk, def: fv.dm ?? u.mods.def } }) : u; // v773（ログ 2026-12-27 22:51「山崎の胆の数値が合っていない」）：斬り合いを見せている間は、盤の駒と同じ「その手の」胆を出す
  { const u = ua;
  const show = u.side === G.me || u.out || E.visibleTo(G.st, G.me).has(u.id), life = show ? u.life : u.mor;
  const ab = (u.sp || []).filter(k => E.CARDS[k] && (k !== 'kakushi' || (u.side === G.me && !u.rev)) /* v853：隠し刀で間者と分からないように */).map(k => `<div class="mab"><u class="k">札</u><em>${E.CARDS[k].n}</em>　${SPD_TIP[k] || ''}</div>`).join('') + (u.tr || []).filter(k => TR_TIP[k]).map(k => `<div class="mab"><u class="t">性質</u><em>${TR_TIP[k][0]}</em>　${TR_TIP[k][1]}</div>`).join('');
  MINI.el.className = 'cmp';
  MINI.el.innerHTML = `<div class="mgrip">⠿</div><div class="mfc">${face(u).replace('<img ', '<img draggable="false" ')}${u.short || ''}</div><div class="mnm">${u.name}</div>
    <div class="mst"><b>攻${u.atk + (show ? u.mods.atk : 0)}</b><b>守${u.def + (show ? u.mods.def : 0)}</b><b>胆${life}/${u.mor}</b><i>${u.esc ? '逃げ切った' : u.out ? '倒れた' : u.armed ? u.stance : u.saya ? '抜いていない' : '刀なし'}</i></div>${ab}
    <div class="mlf">${Array.from({ length: u.mor }, (_, k) => `<span class="${k >= life ? 'x' : ''}">${k + 1}</span>`).join('')}</div>${miniState(u, show)}<button class="mx" aria-label="閉じる" onclick="closeMini()">✕</button>`; }
}
// カーソルを駒に合わせると剣客札が出て、外すと消える（指は今まで通りタップ）
{ let off = 0; const stay = () => { clearTimeout(off); off = 0; };
  document.addEventListener('pointerover', ev => { if (ev.pointerType !== 'mouse' || !G || !G.st) return;
    const u = ev.target.closest && ev.target.closest('#boardwrap .unit');
    if (u) { stay(); const x = G.st.units[+u.dataset.id], src = x && cardOf(x); if (src && !dimOf(x.id) && (!MINI || MINI.src !== src)) miniCard(+u.dataset.id); return; }
    if (ev.target.closest && ev.target.closest('#mcard')) return stay();
    if (MINI && !off) off = setTimeout(() => { off = 0; closeMini(); }, 400); });
}
// ---------- 殺陣札の詳細：カーソルを合わせる（指は長押し）と出る。指で引いて動かせる（場所は端末に覚える） ----------
let TIPC = null;
// 攻めの届くマス（v948・ダルマさん 2027-01-01 21:01「攻めの範囲をマスで表示する」→ 21:04「あ」・見本ア）：うすい金で塗って外側だけ囲む。届く敵には金の輪（駒の下）。並べた攻め札（いちばん後ろの1枚）か、カーソルを重ねた・長押しした攻め札（HANI）の分。場所は、前に並べた札で動いたあと。線は v949 でごく細く（.6・輪 .8・黒いふちなし・21:13「う」）
let HANI = null;
function haniOf() { const u = G && G.st && G.st.units[G.sel]; if (!u || G.phase !== 'plan' || G.st.over || u.out || !myU(u) || G.losSeg || G.losMode || G.tapMode === 'los' || stnOn()) return null; const p = G.plans[u.id] || [];
  if (HANI && E.canAdd(G.st, u, p, HANI)) return [u, HANI, E.applyPlan(G.st, u, p)]; for (let j = p.length - 1; j >= 0; j--) if (E.CARDS[p[j].c].k === 'atk') return [u, p[j], E.applyPlan(G.st, u, p, j)]; return null; }
function haniSVG(fl) { const H = haniOf(); if (!H) return ''; const [u, a, s] = H, V = E.visibleTo(G.st, G.me), L = E.atkCells(G.st, u, a, s, w => w.side !== G.me && !w.out && !V.has(w.id)).filter(c => onFl(c[0], c[1], fl)); if (!L.length) return '';
  const C = [...new Set(L.map(c => c[1]))], d = outline(C), hx = C.map(i => hexPath(i)).join('');
  return `<g pointer-events="none"><path d="${hx}" fill="#ffd257" opacity=".2"/><path d="${d}" fill="none" stroke="#ffd257" stroke-width=".6" stroke-linecap="round"/>` + G.st.units.filter(v => v.side !== G.me && !v.out && !v.bound && !v.yt && !E.arFree(v) && !dimOf(v.id) && !snWait(v) && V.has(v.id) && L.some(c => c[0] === v.fl && c[1] === v.i)).map(v => `<circle class="hanifoe" data-id="${v.id}" cx="${E.cx(v.i)}" cy="${E.cy(v.i)}" r="18.6" fill="none" stroke="#ffd257" stroke-width=".8"/>`).join('') + '</g>'; }
function haniDraw() { const g = document.getElementById('hani'); if (g && G && G.st) g.innerHTML = haniSVG(G.floor); }
function closeCardTip() { if (TIPC) TIPC.remove(); TIPC = null; if (HANI) { HANI = null; haniDraw(); } }
const PART_TIP = { '短筒': '胴・頭・腕・脚・肩（刀や鴨居には当たらない）', '面': '頭が多い（「肉まで」で攻撃−1）', '片手面': '頭が多い（「肉まで」で攻撃−1）', '袈裟': '肩が多い（「骨まで」で攻撃−2）', '逆袈裟': '脚が多い（「肉まで」で走れない）', '胴': '胴が多い（「骨まで」は遅れ4）', '小手': '利き腕が多い（「肉まで」で攻撃−1、「骨まで」で刀を落とす）', '突き': '胴が多い（「骨まで」は遅れ4）' };
const STANCE_TIP = { '上段': '中段に攻め＋2／下段には−1。面はさらに＋1', '八相': '中段に攻め＋2／下段には−1（鴨居の下の上段）', '中段': '下段とは五分／上段・八相には−1。踏み込んできた相手に守り＋1', '下段': '上段・八相に攻め＋2／中段には−1' };
function cardRows(a, u) {
  const techs = Object.keys(E.TECH), rows = [];
  if (a.c === 'cut' || a.c === 'thrust') {
    const t = a.c === 'thrust' ? '突き' : a.t;
    const stopBy = x => Object.keys(E.STOPS).filter(k => E.CARDS[k] && E.STOPS[k].includes(x)).map(k => E.CARDS[k].n).join('・');
    rows.push(['机や樽ごし', a.c === 'thrust' ? '届く' : '届かない（突きと短筒だけ届く）']);
    rows.push(['届く所', a.c === 'thrust' ? '1マス先の2マス（左前・右前）と、真正面の2マス先' + ((u.tr || []).includes('yari') ? '。槍突きは2マス先の3マスと3マス先の2マスまで' : '') : '1マス先の2マス（左前・右前）と、真正面の2マス先。' + (['小手', '胴'].includes(a.t) ? '1マス先は近間で攻め＋1' : '1マス先は近すぎで攻め−1')]);
    rows.push(['当たる所', PART_TIP[t]], ['止められる', stopBy(t)]);
    const VS = { '上段': '中段の相手に＋2、下段の相手に−1', '八相': '中段の相手に＋2、下段の相手に−1', '中段': '上段・八相の相手に−1', '下段': '上段・八相の相手に＋2、中段の相手に−1' };
    rows.push(['構えの相性', E.TECH[t].map(s => `${s}から打つと、${VS[s]}`).join('<br>')]);
    if (a.c === 'thrust') rows.push(['注意', '攻め−1。空を突く・しのがれると遅れ1']);
  } else if (E.STOPS[a.c]) {
    rows.push(['止める技', E.STOPS[a.c].join('・')], ['止まらない', techs.filter(t => !E.STOPS[a.c].includes(t)).join('・')],
      ['決まると', `相手は遅れ${E.PENALTY ? E.PENALTY[a.c] : 2}、気が0`], ['注意', a.c === 'nito' ? '2手のあいだ受ける' : '同じ手の技だけ。斬るは2手目に合わせる']);
  } else if (a.c === 'stance') rows.push(['使える技', techs.filter(t => E.TECH[t].includes(a.s)).join('・')], ['構えの相性', STANCE_TIP[a.s]]);
  if (a.c === 'fumi') rows.push(['動き', (a.s === 'l' ? '左前' : a.s === 'r' ? '右前' : '敵に近いほうの左前か右前') + 'へ1歩（斬らない）'], ['組み合わせ', 'すぐあとに攻めの札を置くと、その攻めは時1・攻め＋1（合わせて時2）'], ['置ける所', '最後の手には置けない'], ['注意', '中段で構える相手は守り＋1']); // v357
  const NZ = E.NOISE[a.c];
  if (NZ) rows.push(['足音', `${NZ[0]}マス先まで場所が、${NZ[1]}マス先まで気配が知られる`]);
  if (a.c === 'koishi') { const k = typeof G !== 'undefined' && G && G.st ? G.st.kind : ''; if (k !== 'honma') rows.push(['密書を探せ', '音は8マス先まで。近い見張り2人までが見に行く。1人2回']); if (k !== 'shinobi') rows.push(['本間暗殺', '刺客には足音に聞こえる（7マス先まで）。投げるのを見られると、だませない。1ゲームに3回']); } // v961
  if (a.c === 'run') rows.push(['使える所', 'すぐ前の札が「前へ」のときだけ（1巡に2枚まで）'], ['注意', '間に遅れが入ると走れず、1マスだけ進む。深い雪・ぬかるみでは走れない']); // v756
  if (['fwd', 'run', 'stepl', 'stepr'].includes(a.c)) rows.push(['注意', '3マス以内の敵に背を見せて動くと、1手遅れる（前の3マス以内に見えている敵がいれば遅れない）']); // v585
  if (E.SLOWM(a.c)) rows.push(['注意', '後ろへ・横に移動を続けて置くと、2枚目からは2手']);
  if (E.LT(a)) rows.push(['注意', '突き・片手面・小手を続けて置くと、2枚目からは2手']); // v865
  if (a.c === 'take') rows.push(['使える所', '刀のすぐそばのマス（柄袋の護衛はどこでも）']);
  if (a.c === 'kuma') rows.push(['使える時', '胆が4以下（もとの胆より減っているとき）。1人1局に1回'], ['効くとき', '3手目の終わりに、胆が5まで戻る（もとの胆が5より低い人は、もとの胆まで）'], ['注意', '3手のあいだ何もできない。飲み終わる前に斬られると、薬はなくなる。遅れで飲み終わらなかったときは、次の巡のはじめに続きを飲む。傷は治らない']);
  return rows;
}
// 手札の詳細は要点だけ（長い説明は「札」の一覧）
const PART_SHORT = { '短筒': '胴', '面': '頭', '片手面': '頭', '袈裟': '肩', '逆袈裟': '脚', '胴': '胴', '小手': '利き腕', '突き': '胴' };
function tipLines(a, u, off) {
  const c = E.CARDS[a.c], L = [], stops = t => Object.keys(E.STOPS).filter(k => E.CARDS[k] && E.STOPS[k].includes(t)).map(k => E.CARDS[k].n).join('・');
  if (a.c === 'thrust' && a.y) { L.push(['槍で突く。1マス先・2マス先の3マス・3マス先の2マスに届く。攻め−1（狭い所はさらに−1）。空を突く・しのがれると遅れ1']); if (off) L.push(['今は置けません', 1]); return L; }
  if (a.c === 'kuma') { L.push(['胆を5まで戻す（もとが5より低い人は、もとまで）'], ['3手かかる。1ゲームに1回'], ['途中で斬られると、なくなる', 1]); if (off) L.push(['今は置けません', 1]); return L; } // v877：短く3行（詳しくは「札」の一覧）
  if (c.x) { L.push([c.d]); if (c.uses) L.push([`のこり ${c.uses - ((u.spUsed || {})[a.c] || 0)} 回`, 1]); if (off) L.push(['今は置けません', 1]); return L; }
  if (a.c === 'cut' || a.c === 'thrust') {
    const t = a.c === 'thrust' ? '突き' : a.t;
    L.push([a.c === 'thrust' ? '正面を突く・攻め−1' : (['小手', '胴'].includes(a.t) ? '正面の敵を斬る（真正面の2マス先にも届く。1マス先は近間で攻め＋1）' : '正面の敵を斬る（真正面の2マス先にも届く。1マス先は近すぎで攻め−1）')]); if (a.c === 'thrust') L.push(['空を突く・しのがれると遅れ1']);
    L.push([`技：${t}→${PART_SHORT[t]}`], ['弱：' + stops(t), 1]);
  } else if (E.STOPS[a.c]) L.push(['止める：' + E.STOPS[a.c].join('・')], [`決まると相手は遅れ${E.PENALTY ? E.PENALTY[a.c] : 2}・気0`], ['同じ手の技だけ', 1]);
  else if (a.c === 'stance') L.push(['技：' + Object.keys(E.TECH).filter(t => E.TECH[t].includes(a.s)).join('・')], [STANCE_TIP[a.s]]);
  else { if (a.c !== 'fumi') L.push([c.d]); /* v456：踏み込むは札の説明を出さず、下の短い行だけ（説明が二重で長すぎた） */ for (const [k, v] of cardRows(a, u)) L.push([k === '足音' ? '足音：' + v.replace(/（.*/, '') : v, k === '注意']); }
  if (off) L.push([a.c === 'fumi' ? '今は置けません（あとに攻めを置く時間がない。最後の手には置けない）' : '今は置けません', 1]);
  return L;
}
function placeFloat(el, x, y) { el.style.left = Math.max(10, Math.min(innerWidth - el.offsetWidth - 10, x)) + 'px'; el.style.top = Math.max(12, Math.min(innerHeight - el.offsetHeight - 10, y)) + 'px'; }
function showCardTip(btn) {
  if (!G || G.phase !== 'plan' || !btn.dataset.a) return;
  const a = JSON.parse(btn.dataset.a), c = E.CARDS[a.c], u = G.st.units[G.sel];
  HANI = c.k === 'atk' ? a : null; haniDraw();
  if (!TIPC) { const el = TIPC = document.createElement('div'); el.id = 'ctip'; document.body.appendChild(el); let at = null;
    el.addEventListener('pointerdown', ev => { if (ev.target.closest('.mx')) return; ev.preventDefault(); el.setPointerCapture(ev.pointerId); const r = el.getBoundingClientRect(); at = [ev.clientX, ev.clientY, r.left, r.top]; el._drag = 1; });
    el.addEventListener('pointermove', ev => { if (at) placeFloat(el, at[2] + ev.clientX - at[0], at[3] + ev.clientY - at[1]); });
    el.addEventListener('pointerup', () => { if (!at) return; at = null; el._drag = 0; baseOf(el); setTimeout(dodgeAll); try { localStorage.setItem('cb_ctip', JSON.stringify([parseFloat(el.style.left), parseFloat(el.style.top)])); } catch (e) {} });
    el.addEventListener('pointercancel', () => { at = null; el._drag = 0; }); }
  const nm = btn.dataset.l !== c.n ? `<div class="ctnm">${btn.dataset.l}</div>` : '';
  TIPC.className = 'big';
  TIPC.innerHTML = `<div class="mgrip">⠿</div><button class="mx" aria-label="閉じる" onclick="closeCardTip()">✕</button>
    <img class="ctface" src="${cardImg(a)}" alt="" draggable="false"><div class="ctband">${nm}${tipLines(a, u, btn.classList.contains('off')).map(([t, red]) => `<div class="${red ? 'red' : ''}">${t}</div>`).join('')}</div>`;
  let pos = null; try { pos = JSON.parse(localStorage.getItem('cb_ctip')); } catch (e) {}
  if (!pos) { const P = $('#panel').getBoundingClientRect(), B = $('#boardwrap').getBoundingClientRect(), r = TIPC.getBoundingClientRect(); pos = [P.left - r.width - 8, B.bottom - r.height - 10]; } // はじめは盤の右下（行動パネルのすぐ左、下のバーの上）
  placeFloat(TIPC, ...pos); baseOf(TIPC); dodge(TIPC);
}
{ const P = $('#panel'); let timer = 0, at = null, fired = false; const stop = () => { clearTimeout(timer); timer = 0; };
  P.addEventListener('pointerover', ev => { if (ev.pointerType !== 'mouse') return; const b = ev.target.closest('.hcard'); if (b) showCardTip(b); });
  P.addEventListener('pointerdown', ev => { stop(); fired = false; const b = ev.target.closest('.hcard'); if (!b || ev.pointerType === 'mouse') return; at = [ev.clientX, ev.clientY]; timer = setTimeout(() => { fired = true; showCardTip(b); }, 450); });
  P.addEventListener('pointermove', ev => { if (timer && Math.hypot(ev.clientX - at[0], ev.clientY - at[1]) > 10) stop(); });
  for (const n of ['pointerup', 'pointercancel']) P.addEventListener(n, stop);
  P.addEventListener('click', ev => { if (fired) { fired = false; ev.stopPropagation(); ev.preventDefault(); } }, true);
  P.addEventListener('contextmenu', ev => { const b = ev.target.closest('.hcard'); if (b) { ev.preventDefault(); showCardTip(b); } });
}
// v968（ダルマさん 2027-01-02 17:32「完了を選択したが反応しない」）：右の欄の赤いボタン（殺陣札完了・始める）は、押した所と離した所がボタンの上なら必ず効かせる。
// 前は、押している間に画面が描き直されたとき（トラックパッド）と、指が横へ少しずれたとき（iPad が「引いた」とみなす）に、タップが消えていた。押したのに別の物が上にあったときは、システムログに残す
{ let D = null, hit = 0, sy = 0; const go = () => document.querySelector('#panel button.go'), inb = (b, x, y, m) => { if (!b || b.disabled) return false; const r = b.getBoundingClientRect(); return r.width > 0 && x >= r.left - m && x <= r.right + m && y >= r.top - m && y <= r.bottom + m; };
  const down = (t, x, y) => { const b = go(); D = null; if (!inb(b, x, y, 0)) return; const on = t && t.closest && t.closest('#panel button.go'); if (!on) { if (!(t && t.closest && t.closest('#umenu,#ctip,#mcard'))) sysLog('操作', `決定のボタンの上に別の物があった（${t ? t.tagName + '#' + (t.id || '') : 'なし'}）`); return; } D = { k: b.getAttribute('onclick'), n: hit }; };
  const up = (x, y) => { const d = D; D = null; if (!d || !inb(go(), x, y, 14)) return; setTimeout(() => { const b = go(); if (hit !== d.n || !b || b.disabled || b.getAttribute('onclick') !== d.k) return; sysLog('操作', '決定の押しが消えたので、押したことにした'); b.click(); sy = Date.now(); }, 90); };
  document.addEventListener('click', ev => { if (ev.target.closest && ev.target.closest('#panel button.go')) { if (Date.now() - sy < 500) { ev.stopPropagation(); ev.preventDefault(); return; } /* 遅れて届いた同じ押しで、2回進めない */ hit++; } }, true);
  document.addEventListener('touchstart', ev => { if (ev.touches.length !== 1) { D = null; return; } down(ev.target, ev.touches[0].clientX, ev.touches[0].clientY); if (D) ev.target.addEventListener('touchend', e => { const p = e.changedTouches[0]; if (p) up(p.clientX, p.clientY); }, { once: true, passive: true }); /* 描き直しで押した物が消えても、離したことが分かるように */ }, { capture: true, passive: true });
  document.addEventListener('touchend', ev => { const p = ev.changedTouches[0]; if (p) up(p.clientX, p.clientY); }, { capture: true, passive: true }); document.addEventListener('touchcancel', () => { D = null; }, true);
  document.addEventListener('pointerdown', ev => { if (ev.pointerType === 'mouse' && ev.button === 0) down(ev.target, ev.clientX, ev.clientY); }, true); document.addEventListener('pointerup', ev => { if (ev.pointerType === 'mouse') up(ev.clientX, ev.clientY); }, true); }
// カーソルが手札と詳細の外に出たら閉じる（少し待つので、詳細へ移して引くこともできる）。指は外を触ると閉じる
{ let off = 0; const keep = el => el && el.closest && el.closest('.hcard, #ctip'), stay = () => { clearTimeout(off); off = 0; }, leave = () => { if (TIPC && !off) off = setTimeout(() => { off = 0; closeCardTip(); }, 400); };
  document.addEventListener('pointerover', ev => { if (ev.pointerType === 'mouse') keep(ev.target) ? stay() : leave(); });
  document.addEventListener('pointerout', ev => { if (ev.pointerType === 'mouse' && !ev.relatedTarget) leave(); });
  document.addEventListener('pointerdown', ev => { if (keep(ev.target)) stay(); else if (ev.pointerType !== 'mouse') closeCardTip(); }, true);
}
// カードの絵の「傷」の欄に、胆の残りを出す（v223：胆はライフ。減った分を朱で塗る）
const MORY = {"om00":782,"om03":782,"om04":770,"om05":770,"om06":721,"om07":721,"rs00":782,"rs01":782,"rs04":776,"rs05":776,"rs06":782,"rs07":782,"rs08":776,"rs09":789,"rs18":776,"rs19":776,"rs24":782,"sk06":760,"yg04":776,"yg06":782}; // v403：札ごとの胆力の升の上端（tools/mor_rows.py で測る。ないものは 752）
function woundRow(src) {
  const u = G && G.st && G.st.units.find(x => cardOf(x) === src); if (!u) return '';
  const show = u.side === G.me || u.out || E.visibleTo(G.st, G.me).has(u.id), lost = show ? u.mor - u.life : 0; // 見えていない敵の傷は出さない
  const key = (src.match(/([a-z]{2}\d{2})\.jpg/) || [])[1], y = MORY[key] || 752; // v403：札に描いてある升にぴったり重ねて、減った分だけ赤くぬる
  const box = k => `<path d="M${126 + k * 46} ${y}h32l4 4v30l-4 4h-32l-4-4v-30z" fill="#b2251e"/><text x="${142 + k * 46}" y="${y + 20}" text-anchor="middle" dominant-baseline="central" font-size="21" font-weight="700" font-family="'Hiragino Mincho ProN','Yu Mincho',serif" fill="#fff6e6">${k + 1}</text>`;
  const ks = Array.from({ length: u.mor }, (_, k) => k).filter(k => k >= u.mor - lost);
  return ks.length ? `<svg viewBox="0 0 630 880">${ks.map(box).join('')}</svg>` : '';
}
// 2台で遊ぶとき：相手（協力なら相方）が行動を決定したかをバーに出す（v197）
function oppBadge() { const who = G.coop ? '相方' : '相手', done = !!G.mateDone;
  return `<button class="opp2 ${done ? 'done' : ''}" aria-label="${who}${done ? 'は決定済み' : 'は考え中'}"><span>${done ? '決定済み' : '考え中'}</span><small>${who}</small></button>`; }
function showPCard(src, side = 'f') { // v237：剣客札の表と裏（裏は人となりと数値のわけ）
  const el = document.createElement('div'); el.id = 'pcard'; el.onclick = () => el.remove();
  const key = (src.match(/([a-z]{2}\d{2})\.jpg/) || [])[1], b = typeof BIO !== 'undefined' && BIO[key], nm = b ? b.n : ''
  const back = b ? `<div class="pback"><h3>${nm}</h3><div class="py">${[b.r, b.y, b.g].filter(Boolean).join('　')}</div><h4>人となり</h4>${b.t.map(p => `<p>${p}</p>`).join('')}<h4>ゲームでの数値</h4><div class="pwhy">${b.w}</div></div>` : '';
  el.innerHTML = `<div class="pcwrap"><img src="${src}" alt="剣客札">${woundRow(src)}${back}</div>${b ? '<div class="pctabs"><button data-s="f">表</button><button data-s="b">裏</button></div>' : ''}<p>外をタップで閉じる</p>`;
  const set = s => { el.classList.toggle('isback', s === 'b'); el.querySelectorAll('.pctabs button').forEach(x => x.classList.toggle('on', x.dataset.s === s)); };
  el.querySelectorAll('.pctabs button').forEach(x => x.onclick = ev => { ev.stopPropagation(); set(x.dataset.s); });
  el.querySelector('.pcwrap').onclick = ev => { if (b) { ev.stopPropagation(); set(el.classList.contains('isback') ? 'f' : 'b'); } };
  set(side); document.body.appendChild(el); }

// ---------- 目録：判定と修正値の早見表（右のバーの「目録」） ----------
// v716（ダルマさん 2026-12-26 08:14「メインは勝負札」）：判定を勝負札で書き直し、古い所を engine に合わせた。確率と早見表は E.FUDA_DECK から計算する（決まりを変えても古くならない）
let TORA = 'judge', TORA_D = 2;
// v741（ダルマさん 2026-12-26 16:25）：目録は、上に図で大事なことだけ。細かい決まりは、下の見出しを押すと開く（toraDet の @@見出し@@ で切り分ける）
const TORA_TABS = [['judge', '斬り合い'], ['mods', '強い・弱い'], ['tech', '構えと受け'], ['move', '動く・音'], ['wound', '命と遅れ'], ['rcard', '手傷札']], TORA_OPEN = new Set();
// 差 D（攻めの計−守りの計）で、攻めが c・守りが o を出したときの段。4＝致命傷（胆−8）
function toraTier(D, c, o) { const d = D - c + o, t0 = d <= 0 ? -1 : d <= 2 ? 0 : d <= 5 ? 1 : 2; if (d > 5 && c === 1 && o !== 1) return 3; return Math.max(-1, Math.min(2, t0 + (c === 1 ? 1 : 0) - (o === 1 ? 1 : 0))); }
function toraDet(t) {
  const sg = v => v > 0 ? `<b class="p">＋${v}</b>` : v < 0 ? `<b class="m">−${-v}</b>` : '±0';
  const tb = (head, rows) => `<table class="tora"><tr>${head.map(h => `<th>${h}</th>`).join('')}</tr>${rows.map(r => `<tr>${r.map(c => `<td>${c}</td>`).join('')}</tr>`).join('')}</table>`;
  if (t === 'judge') { const F = E.FUDA_DECK, K = [1, 2, 3, 4, 5, 6], NM = ['しのぐ', '皮', '肉', '骨', '致命'], num = v => v > 0 ? '＋' + v : v < 0 ? '−' + -v : '±0';
    const odds = D => { let a = 0, b = 0, c = 0; for (const x of F) for (const y of F) { const r = toraTier(D, x, y); if (r >= 0) a++; if (r >= 1) b++; if (r >= 2) c++; } return [a, b, c].map(v => Math.round(v / F.length / F.length * 100) + '%'); };
    return `@@勝負札の細かい決まり@@<div class="tflow"><span>攻め　攻 ＋ 修正 − 出した札</span><i>−</i><span>守り　守 ＋ 修正 − 出した札</span><i>＝</i><span>差</span></div>`
    + `<p class="tn">斬り合いになるたび、攻める人と守る人が、勝負札を手札から1枚ずつ出す。<b>札は小さいほど強い。</b>受けの殺陣札で止まったときは、勝負札は出さない。</p>`
    + tb(['差', '段', '胆'], [['0以下', 'はずれ（しのいだ）', '−'], ['1〜2', '皮一枚', '−2'], ['3〜5', '肉まで', '−4'], ['6以上', '骨まで', '−6']])
    + `<h5>一の札</h5><p class="tn"><b>攻めの一＝会心</b>：段が1つ上がる。差が6以上で出すと致命傷（胆−8）。<br><b>守りの一＝紙一重</b>：段が1つ下がる。両方が一なら打ち消し。</p>`
    + `@@勝負札の山と手札@@<div class="tdeck">${K.map(n => `<div>${fudaHTML(n)}<b>${F.filter(x => x === n).length}枚</b></div>`).join('')}</div>`
    + `<p class="tn">山は両方の側に1つずつ。同じ側の人は、手札3枚をみんなで使う。1枚出すと、山から1枚引く。山がなくなったら引かずに手札を使い切り、${F.length}枚を切り直して3枚引く。<br>両方が出した札は判定の画面に並ぶ。相手に小さい札が残っているかを読める。</p>`
    + `@@どの札を出すと、どうなるか@@<p class="tn">攻めの計（攻＋修正）から守りの計（守＋修正）を引いた数を選ぶ。</p><div class="tseg">${[-4, -2, 0, 2, 4, 6].map(d => `<button class="${d === TORA_D ? 'on' : ''}" onclick="TORA_D=${d};showTora()">${num(d)}</button>`).join('')}</div>`
    + `<table class="tora tmx"><tr><th>攻め＼守り</th>${K.map(o => `<th>${kanN(o)}</th>`).join('')}</tr>${K.map(c => `<tr><th>${kanN(c)}</th>${K.map(o => { const r = toraTier(TORA_D, c, o); return `<td class="tq${r + 1}">${NM[r + 1]}</td>`; }).join('')}</tr>`).join('')}</table>`
    + `@@当たりやすさ@@` + tb(['計の差', '当たる', '「肉まで」以上', '「骨まで」'], [-4, -2, 0, 2, 4, 6].map(d => [num(d), ...odds(d)]))
    + `<p class="tn">両方が、山からたまたま引いた1枚を出したときの割合。小さい札を選んで出せば、これより有利になる。<br>段が決まったら、その段の手傷札を1枚めくって、当たった所を決める。</p>`; }
  // v731（ダルマさん 2026-12-26 13:01）：いつも使う物だけを上に。場面だけの物は、下に場面の名でまとめる
  if (t === 'mods') return `@@攻めと守りに足す数の全部@@<div class="tcol"><div><h5>攻めに足す</h5>` + tb(['こと', '値'], [['気（見据えるたびに＋1、上限3。その相手だけ）', '＋気'], ['後ろの120°から（受けは効かない）', sg(2)], ['真横から（受けは効かない）', sg(1)], ['挟み撃ち（反対側の2マス以内に、刀を持った味方。2人とも相手が視界の中）', sg(1)], ['物陰から不意打ち', sg(1)], ['相手が構えていない', sg(2)], ['上段からの面・八相からの袈裟', sg(1)], ['踏み込むのすぐあとの攻め', sg(1)], ['1マス先への小手・胴（近間）／面・袈裟・逆袈裟（近すぎ）', sg(1) + '／' + sg(-1)], ['突き・小手・片手面（軽い技）', sg(-1)], ['傷（手傷札）', '−1〜−2']])
    + `<p class="tn">構えの相性（＋2・−1）は「構えと技」の頁。近間・近すぎは「斬る」の札のとき。兜割り・初太刀も、1マス先の面・袈裟・逆袈裟は近すぎになる。壁ぎわなど背を守る地形では、後ろから斬っても＋0。</p></div><div><h5>守りに足す</h5>` + tb(['こと', '値'], [['中段で、踏み込んできた相手に', sg(1)], ['階段・積んだ樽や薪の上', sg(-2)], ['刀を持っていない', sg(-2)], ['遅れて札がない手', sg(-1)], ['傷（手傷札）', '−1〜−2']])
    + `</div></div>@@特別札・特技@@` + tb(['札・人', '値'], [['抜き打ち・兜割り・初太刀', '攻め＋2'], ['初太刀をしのがれたあと（次の巡の終わりまで）', '守り−1'], ['片手打ち', '攻め−1'], ['三段突き 2本目／3本目', '攻め−1／−2'], ['二刀受けの斬り返し', '攻め−1'], ['張り手・体当たり（素手）', '攻め＋2'], ['棒で打つ（力士）', '攻め＋2・受けで止めても遅れ1'], ['脇差だけ（大坂の力士乱闘）', '攻め−1'], ['短筒', '攻の代わりに5。4マス以上は−1、その手に動いている相手は−1'], ['小太刀の人が、1マス先を斬る', '攻め＋1'], ['槍を狭い所で使う', '攻め−1'], ['仕込み（お蝶）', '攻め＋2・構えなしでも斬れる・1ゲーム1回'], ['突き飛ばす（戸面）', '相手は後ろを向いて遅れ1。正面から鎬で受けられると、何も起きず戸面が遅れ2（払うでは防げない）。勝負札なし・1ゲームに3回'], ['なぎ払い（芹沢）', '前の2人を胴で斬る・攻め−1'], ['砂かけ目潰し', '1マス先の相手は遅れ2（勝負札なし）'], ['鬼の一喝（来島）', '前方2マス以内の敵1人が遅れ1（勝負札なし）・1ゲーム1回']])
    + `@@この場面だけの決まり@@` + tb(['場面', 'こと', '値'], [['桜田門外の変', '雪の山', '守り＋2。山の上から斬ると攻め＋2'], ['', '凍った足場', '攻め−2・守り−2'], ['', '駕籠の中', '守り＋4'], ['芹沢鴨暗殺', 'ぬかるみ', '守り−2'], ['芹沢鴨暗殺', '酒に酔っている', '攻め−1・守り−1'], ['池田屋の夜', '因縁の相手（山崎と大高）', '攻め＋1']]);
  if (t === 'tech') return `@@構えの細かい決まり@@` + tb(['構え', '出せる技', '攻めて強い相手', '攻めて弱い相手'], [['上段', '面・片手面', '中段 ＋2', '下段 −1'], ['八相', '袈裟・小手', '中段 ＋2', '下段 −1'], ['中段', '胴・突き', '−（下段とは五分）', '上段・八相 −1'], ['下段', '逆袈裟・突き', '上段・八相 ＋2', '中段 −1']])
    + `<p class="tn">どの構えも、重い技（時2）と軽い技（時1・攻め−1・外す・しのがれると遅れ1）を選ぶ。軽い技を続けると、2枚目からは時2（まぜても同じ。間にほかの札が入れば時1に戻る）。<br>上段は面（攻め＋1）と片手面。八相は鴨居の下・天井の低い所の上段（上段を選ぶと八相になる）で、袈裟（攻め＋1）と小手。どちらも鎬で受けるで止まる。<br>中段は剣先で制する：踏み込んできた相手に守り＋1。胴（鎬で受ける）か突き（払う）か読まれにくい。<br>下段は下から：逆袈裟・突き。逆袈裟は脚をねらう。<br>上段（八相）と下段は直接変えられない（中段を通る）。</p>`
    + `@@技と、当たりやすい所@@` + tb(['技', '当たりやすい所'], Object.keys(E.TECH).map(k => [k, PART_TIP[k] || '']))
    + `@@素手の技（山田藤吉）@@` + tb(['札', '当たると', '止まる受け'], [['張り手（時1）', '胆−2・遅れ1・気0', '見切りだけ（鎬で受ける・払うでは止まらない）'], ['体当たり（時2）', '胆−1・遅れ2・気0。1マス後ろへ押し、空いたマスへ入る。後ろが壁や人なら、押せずに胆−2。下り階段なら、転げ落ちて胆−2', '鎬で受ける・見切り']])
    + `<p class="tn">勝負札で、差が1以上なら当たり。手傷札はめくらない。1巡に1回ずつ。</p>`
    + `@@刀の届く所の全部@@` + tb(['札', '届く所'], [['斬る・突き', '1マス先の2マス（左前・右前）と、真正面の2マス先'], ['片手打ち', '2マス先の3マス'], ['小太刀', '1マス先'], ['槍突き', '1マス先・2マス先の3マス・3マス先の2マス'], ['短筒', '見えている正面の相手、5マスまで'], ['張り手・体当たり', '1マス先の2マス（左前・右前）'], ['机・樽などの低い物ごし', '突きと短筒だけ'], ['階段・樽の段ごし', 'いちばん下の段の人と、その下の人は、おたがいに見えて刀も届く。階段は、まっすぐ2マス先も']]);
  if (t === 'guard') { const T = Object.keys(E.TECH), G2 = ['block', 'parry', 'nito', 'mikiri'];
    return `@@受けの細かい決まり@@` + tb(['受けの殺陣札', ...T, '止められた側'], G2.map(g => [E.CARDS[g].n + (E.CARDS[g].x ? '（特技）' : ''), ...T.map(x => E.STOPS[g].includes(x) ? '<b class="p">止める</b>' : '<span class="m">−</span>'), `遅れ${E.PENALTY[g]}・気0`]))
      + tb(['相手の構え', '来る技', '選ぶ受け'], [['上段', '面・片手面', '鎬で受ける'], ['八相', '袈裟・小手', '鎬で受ける'], ['下段', '逆袈裟・突き', '払う'], ['中段', '胴／突き', '鎬で受ける／払う']])
      + `<p class="tn">止めたら、勝負札を出さずに、しのげる。受けは同じ手に来た技だけを止める（斬るは2手目に合わせる。二刀受けは2手のあいだ効く）。受けが効くのは正面（前の120°。ちょうど線の上も）から来た攻めだけ。横・後ろからの攻め、短筒、三段突き（受けを破る。見切りだけは止める）は止められない。<br>二刀受けは、止めた相手の胴へ小刀で斬り返す（1巡に1回）。見切りは、どの技も止める。</p>`; }
  if (t === 'rcard') { const ORD = ['狙', '刀', '胴', '脚', '肩', '腕', '頭', '背', '鴨居', '草履', 'くしゃみ'], C = E.DECKS.map(D => ORD.map(k => D.filter(x => x === k).length));
    return `@@山の中身と枚数@@<p class="tn">勝負札で段（皮一枚・肉まで・骨まで）が決まったら、その段の山から1枚めくる。山は18枚ずつで、混ぜない。めくった札は、その山を使い切るまで戻さない。</p>`
      + tb(['山', ...ORD.map(k => RK_NM[k] || k), '計'], RK_LV.map((n, t) => [n, ...C[t].map(v => v || '−'), 18]))
      + RK_LV.map((n, t) => `@@${n}の札を全部見る@@${rkList(t)}`).join(''); }
  if (t === 'move') return `@@動きの細かい決まり@@` + tb(['こと', '決まり'], [['1巡', '4手で、30巡で引き分け（勝海舟の警護は36巡）'], ['閉まった襖・障子・戸', '「前へ」で開ける1手、次の手で通る（合わせて2手。通ったあとは開いたまま）。「開ける」（1手）なら手前から開けるだけ'], ['開く戸・閉まる戸', 'どちらも、いまいるマスに接する戸の全部。向きは関係ない。「前へ」で開けるときも同じ。「閉じる」（1手）はいつでも使える'], ['敵にふさがれたとき', '動く先に敵がいたら、1手待って、次の手でもう一度動く（残りの札は1手ずつ後ろへずれる）。それでも空かなければ、残りの動く札をやめて、その先の攻め・受け・構え・向きをその場で出す'], ['倒れた人のマス', 'またぐ1手、次の手で入る（合わせて2手）。その巡に倒れた人は、次の巡から数える'], ['階段', '前へで上り下り。上にいる間は、振り返る・後ろへは時間＋1'], ['走る', 'すぐ前の札が「前へ」のときだけ使える（1巡に2枚まで。前へ→走る→前へ→走るで6マス）。間に遅れが入ると走れず、1マスだけ進む'], ['背を見せて動く', '3マス以内の敵が自分の視界の外にいて、敵からは見えているとき、前へ・横に移動・走るのたびに遅れ1（つぎの「走る」は1マスになる）。前の3マス以内に見えている敵がいれば、遅れない'], ['続けて後ろへ・横に移動', '1枚目は時1、2枚目からは時2（2つをまぜても同じ）'], ['続けて突き・片手面・小手', '1枚目は時1、2枚目からは時2（まぜても同じ。間にほかの札が入れば時1に戻る）']])
    + `@@音の細かい決まり@@<p class="tn">見えない相手の音が聞こえると、盤に印が出る。近ければ足あとの印で<b>場所まで</b>分かる。遠ければ点線の丸で、<b>丸の中のどこか</b>とだけ分かる（丸のまん中にいるとは限らない）。</p>`
    + tb(['音（聞こえるマス）', '場所まで', '気配だけ'], [['向きを変えるだけ・刀の空振り', 1, 3], ['前へ・横に移動・後ろへ・刀を取る・戸を閉じる', 3, 7], ['踏み込む・階段・樽・薪', 5, 10], ['水の中を歩く（白川）', 7, 14], ['走る・襖や戸を開ける', 7, 14], ['窓から飛び下りる・体当たり・張り手', 8, 16], ['斬り合い（当たる・受ける・しのぐ）', 10, 20], ['短筒', 'どこでも', '−'], ['ちがう階', '−', '半分まで'], ['雨・雪', '半分', '半分'], ['酔った人', '2倍', '2倍'], ['構える・待つ・空を斬る', '音はしない', '−']])
    + `@@この場面だけの決まり@@` + tb(['場面', 'こと', '決まり'], [['本間精一郎暗殺', '夜の暗さ', '暗い所は2マス先までしか見えない。提灯のまわり（軒・船着場・石段。置屋の提灯は消えている）と、灯りのある部屋（北の賭場・茶屋一・旅籠の十畳・茶屋四）の人は、遠くからも見える'], ['', '小石', '本間だけ。1ゲームに3回。落ちた音は、刺客には足音に聞こえる'], ['勝海舟の警護', '夜の暗さ', '暗い所は2マス先までしか見えない。軒の提灯のまわりと、行灯のある部屋の人は、遠くからも見える'], ['', '勝海舟', '斬らない・走れない。剣気に萎縮しない。身をかわす：攻めを1つだけ外して1マス下がる（1ゲームに1回）'], ['', '浪人の人数', '4〜6人のくじ。警護の側には知らされない'], ['', '36巡', '勝が宿に着かなければ、浪人の勝ち'], ['からくり錠', '約束の間', '歩く・向く・待つと、取り替える・確かめる・抜くだけ。店に隠れた人は見えない。8巡たっても取り替えが済まなければ破れる'], ['', '先に抜く', '抜いた側は、その巡の最初の攻めが攻め＋2。まだの人は、次の手でひとりでに抜く（守り−2）'], ['', '大和屋', '斬られない。連れている人は走れない。だれも連れていなければ、近くの店へ逃げ込む'], ['', '鍵', '持った人が倒れると、その場に落ちる。1手で拾う'], ['三人の用心棒', '罠', '6つのうち5つを、用心棒が選んで仕掛ける。どぶ板（胆−1・遅れ1）、井戸の縄（宙づり。仲間がすぐそばに来るか4手たつまで動けない）、落とし床（遅れ2）、大鼠取り（遅れ2）、薪の山（胆−2・遅れ1）、倒れる戸（遅れ2）。どれも1回だけで、味方もかかる。かかると居場所が知れる'], ['', '縄を引く（時1）', '薪の山から4マス以内の用心棒が使う。薪の山とその先の、3マスに崩れる'], ['', '探す（時2）', '浪人がすぐそばの米びつを開ける。落ちた金は、どちらの側もこれで拾う'], ['', '金を持つと', '走れず、構えは中段だけ。動くと金の音がする（5マスで場所、10マスで気配）。用心棒が持ったことは、浪人には見えている間だけ分かる'], ['押し借り', '金箱（時2）', '芹沢側が「金を奪う」で取る。持つと走れず、持った人が倒れるとその場に落ちる'], ['', '罠', '仕掛け縄・落とし床・倒れる戸・醤油樽の山を、店の側が1つずつ、4マス以上離して仕掛ける。効き目は三人の用心棒と同じ'], ['二つの一家', '提灯', '巡の終わりに陣地に敵だけがいると、灯が消える。次の巡の終わりも敵だけなら、掛け替えられて負け。味方が中へ戻れば、またともる'], ['密書を探せ', '小石（時1・2回）', '前方120度の2〜8マス先で、見える所に落とす（盤を押して選ぶ）。音は8マス先まで届き、近い見張り2人までが見に行く'], ['', '引きずる（時2・戸面は時1）', '1マス先の倒れた見張りを、左後ろか右後ろへ1マス運ぶ（盤を押して選ぶ）。見張りは、倒れた仲間を見つけると声を上げる'], ['', '文箱と「？」', '「？」の部屋の中が視野に入ると、文箱があるかどうか分かる'], ['', '探す（時2）', 'すぐそばか足もとの文箱を開ける。落ちた密書もこれで拾う'], ['', '戸の灯り', '密書を取ると、裏か表の戸が片方だけ開き、横に灯りがともる。だれかの視野に入ると、味方のみなに分かる'], ['', '助っ人', '1人目が倒れるとお蝶（仲居部屋から）、2人目が倒れると小鉄の子分（灯りのともった戸から。密書の前なら台所の土間から）が、次の巡から加わる'], ['', '声を立てさせずに倒す', '騒ぎになる前に、見張りのだれにも見られていない用心棒が斬ると、必ず倒す'], ['', '「！」の印', '次の巡の3手目に声を上げて、騒ぎになる'], ['近江屋・天満屋', '積んだ樽・積んだ薪', '階段と同じ。ただし昇るときは1マスごとに遅れ1、2マス先へは刀が届かない'], ['近江屋・天満屋・角屋', '屋根・物干し・露台・樽や薪の上と、下の庭', 'おたがいに見える。刀・短筒・剣気は、同じ階の相手だけ（樽や薪のいちばん下の段と、その下は届く）'], ['近江屋', '屋根の瓦', '入ると遅れ1。走れない'], ['天満屋', '二階の手すりの窓', '「前へ」で中庭へ飛び下りる。遅れ2。下から窓へは戻れない'], ['桜田門外の変', '深い雪', '入ると遅れ1。走れない'], ['', '濠ぎわ', '傷を受けると、濠に落ちて倒れる'], ['芹沢鴨暗殺', 'ぬかるみ（庭）', '入ると遅れ1。走れない'], ['', '暗い家の中', '走れない']]);
  const M = Object.values(E.ROSTER).map(r => r.m - 2);
  return `@@胆と、熊の胆@@` + tb(['胆（命の残り）', '中身'], [['はじめ', `剣客札の胆（${Math.min(...M)}〜${Math.max(...M)}）`], ['皮一枚', '−2'], ['肉まで', '−4（所によって攻−1、走れない）'], ['骨まで', '−6（所によって攻−2、守−2、刀を落とす）。会心の致命傷は−8'], ['0', '倒れる'], ['胆7以上の人', '「骨まで」1つなら倒れない（致命傷なら、胆8の人も倒れる）'], ['熊の胆（3手・1人1局に1回）', '胆が4以下のとき。3手のあいだ何もできず、3手目の終わりに胆が5まで戻る（もとの胆が5より低い人は、もとの胆まで）。飲み終わる前に斬られると、薬はなくなる。遅れで飲み終わらなかったときは、次の巡のはじめに続きを飲む。傷は治らない']])
    + `@@遅れ@@` + tb(['遅れ', '中身'], [['付くとき', '手傷札・受けで止められる・突きをはずす・剣気に萎縮・戸や段など'], ['効き目', 'その手数だけ、行動が後ろへずれる。遅れて札がない手に斬られると守り−1'], ['減り方', '巡の終わりに半分になる（端数は切り捨て）']])
    + `@@剣気@@` + tb(['剣気（巡の終わり）', '中身'], [['効く間合い', '敵が2マス以内（間に壁や物がない）で、自分がその敵の正面（左右60°）にいるとき'], ['萎縮するとき', '自分がその敵を正面に見ていない。または、見ていても「今の攻＋残りの胆」が敵より小さい'], ['同じ数なら', 'どちらも萎縮しない'], ['萎縮すると', '次の巡の動き出しが遅れ1。何人相手でも1だけ'], ['人斬り', '萎縮しない']])
    + `@@気@@` + tb(['気', '中身'], [['ためる', '「見据える」1回で＋1。上限3'], ['0になるとき', '攻めを出す・斬られて「肉まで」以上・受けで止められる・走る・振り返る・相手が見えなくなる']])
    + `@@桜田門外の変だけの決まり@@` + tb(['桜田門外の変だけ', '中身'], [['指揮役が倒れたら', '見ていた味方は胆−1（1より下にはならない）'], ['指揮役から6マス以上', '次の巡の動き出しが遅れ1。指揮役がいなくなったら、2マス以内に味方がいない人が遅れる']]);
}
const TG = { // 図の部品
  hex: (x, y, R, f, st = '#c9a24a88', w = 1) => `<polygon points="${[0, 1, 2, 3, 4, 5].map(k => { const a = (60 * k - 90) * Math.PI / 180; return (x + R * Math.cos(a)).toFixed(1) + ',' + (y + R * Math.sin(a)).toFixed(1); }).join(' ')}" fill="${f}" stroke="${st}" stroke-width="${w}"/>`,
  tx: (x, y, t, s = 16, c = '#e8eaed', b = '') => `<text x="${x}" y="${y}" text-anchor="middle" font-size="${s}" fill="${c}" ${b}>${t}</text>`,
  svg: (w, h, s) => `<svg viewBox="0 0 ${w} ${h}" class="tfig" style="max-width:${w}px">${s}</svg>`,
  pn: (t, x, c = '') => `<div class="tpn ${c}"><h6>${t}</h6>${x}</div>`,
  tile: (v, t) => `<div class="tpn ttl"><b class="${/^[＋]/.test(v) ? 'p' : /^−/.test(v) ? 'm' : 'n'}">${v}</b><p>${t}</p></div>`,
  chip: L => `<span class="tch">${L.map(x => `<i>${x}</i>`).join('')}</span>`,
  card: (a, t, L) => `<div class="tcd"><img src="${cardImg(a)}" alt="${t}"><div><b>${t}</b>${TG.chip(L)}</div></div>` };
function toraTop(t) { const { hex, tx, svg, pn, tile, card } = TG, B = 'font-weight="700"';
  if (t === 'judge') { const bar = (d, n, v, c, w) => `<div class="tbar"><span>差 ${d}</span><i style="width:${w}%;background:${c}"></i><b>${n}</b><em>${v}</em></div>`, sd = (h, a, f, r) => `<div class="tsd"><small>${h}</small><div><b>${a}</b><span>−</span>${fudaHTML(f)}<small>札${f}</small><span>＝</span><strong>${r}</strong></div></div>`;
    return `<div class="tg g2">` + pn('勝負札を1枚ずつ出す', `<div class="tex">${sd('攻める人　攻＋足す数', 7, 2, 5)}${sd('守る人　守＋足す数', 5, 4, 1)}</div><p>札は小さいほど強い。この例は 5−1 で、<b>差は4</b></p>`)
      + pn('差が大きいほど、深く斬れる', bar('0以下', 'しのいだ', '', '#3a4250', 6) + bar('1〜2', '皮一枚', '胆−2', '#a98a3c', 28) + bar('3〜5', '肉まで', '胆−4', '#b8562c', 56) + bar('6以上', '骨まで', '胆−6', '#a3201a', 84)) + `</div>
      <div class="tg g2">` + `<div class="tpn tone">${fudaHTML(1)}<p><b>攻めの一＝会心</b><br>1段深く斬れる</p></div><div class="tpn tone">${fudaHTML(1)}<p><b>守りの一＝紙一重</b><br>1段浅くすむ</p></div></div>`; }
  if (t === 'mods') { const R = 40, w = R * Math.sqrt(3), cx = 160, cy = 113; let s = '';
    for (const [a, l, f] of [[-60, '±0', '#2a313d'], [-120, '±0', '#2a313d'], [0, '＋1', '#4a3a17'], [180, '＋1', '#4a3a17'], [60, '＋2', '#6b1f1a'], [120, '＋2', '#6b1f1a']]) { const x = cx + w * Math.cos(a * Math.PI / 180), y = cy + w * Math.sin(a * Math.PI / 180); s += hex(x, y, R - 1, f) + tx(x, y + 8, l, 23, '#fff', B); }
    s += hex(cx, cy, R - 1, '#0d0e11', '#f0c75e', 2) + `<path d="M${cx} ${cy - 29}l11 15h-22z" fill="#f0c75e"/>` + tx(cx, cy + 6, '斬られ', 14) + tx(cx, cy + 22, 'る人', 14);
    let q = '<defs><marker id="tar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#7fd49a"/></marker></defs><path d="M196 62L234 118" stroke="#7fd49a" stroke-width="5" marker-end="url(#tar)"/><path d="M86 118L124 62" stroke="#7fd49a" stroke-width="5" marker-end="url(#tar)"/><path d="M100 178H220" stroke="#6b7280" stroke-width="3" stroke-dasharray="5 5"/>' + tx(238, 78, '＋2', 21, '#7fd49a', B) + tx(82, 78, '＋2', 21, '#7fd49a', B) + tx(160, 200, '← ±0　　−1 →', 14, '#a7adb6');
    for (const [n, x, y] of [['上段', 160, 43], ['中段', 252, 168], ['下段', 68, 168]]) q += `<image href="${cardImg({ c: 'stance', s: n })}" x="${x - 28}" y="${y - 41}" width="56" height="82"/>`;
    return `<div class="tg g2">` + pn('どこから斬るか', svg(320, 226, s) + '<p>三角の向きから左右60°までが正面（線の上も）。真横は＋1、後ろの120°は＋2で、受けも効かない</p>') + pn('構えの強さ', svg(320, 214, q) + '<p>緑の矢印の向きに攻めると＋2。逆に攻めると−1</p>') + `</div>
      <div class="tg g8">` + tile('＋1', '踏み込んですぐ斬る') + tile('＋1', '味方と挟み撃ち') + tile('＋1〜3', '見据えた気') + tile('−1', '突き') + tile('−2', '守り：階段・樽の上') + tile('−2', '守り：刀がない') + tile('−1', '守り：遅れて札がない') + tile('＋2', '構えていない相手に') + `</div>`; }
  if (t === 'tech') { const R = 33, w = R * Math.sqrt(3), cx = 120, cy = 178, on = '#6b1f1a', no = '#1d222b'; let s = '';
    for (const [x, y, f] of [[cx - w / 2, cy - R * 1.5, on], [cx + w / 2, cy - R * 1.5, on], [cx, cy - R * 3, on], [cx - w, cy - R * 3, no], [cx + w, cy - R * 3, no], [cx - w, cy, no], [cx + w, cy, no]]) s += hex(x, y, R - 1, f) + (f === on ? tx(x, y + 7, '届く', 16, '#fff') : '');
    s += hex(cx, cy, R - 1, '#0d0e11', '#f0c75e', 2) + `<path d="M${cx} ${cy - 24}l10 14h-20z" fill="#f0c75e"/>` + tx(cx, cy + 12, '自分', 14);
    return `<div class="tg g3">` + pn('構えと、出せる技', card({ c: 'stance', s: '上段' }, '上段', ['面', '片手面']) + card({ c: 'stance', s: '中段' }, '中段', ['胴', '突き']) + card({ c: 'stance', s: '下段' }, '下段', ['逆袈裟', '突き']))
      + pn('受けと、止める技', card({ c: 'block' }, '鎬で受ける', ['面', '片手面', '袈裟', '胴', '小手']) + card({ c: 'parry' }, '払う', ['突き', '逆袈裟']) + '<p>止めると、相手が遅れる。<br>止められるのは、同じ手に正面から来た技だけ</p>') + pn('刀の届く所', svg(240, 216, s) + '<p>2マス先は、真正面だけ</p>') + `</div>`; }
  if (t === 'move') { const mv = (a, n, x) => `<div class="tcd"><img src="${cardImg(a)}" alt=""><div><b>${n}</b><p>${x}</p></div></div>`, br = (n, a, b) => `<div class="tsn"><span>${n}</span><div><i style="width:${b * 5}%"></i><u style="width:${a * 5}%"></u></div><em>${a}・${b}</em></div>`;
    return `<div class="tg g2">` + pn('1巡は4手', mv({ c: 'open' }, '戸を通る　2手', '開けて1手、通って1手') + mv({ c: 'fwd', s: 'l' }, '倒れた人をまたぐ　2手', 'またいで1手、入って1手') + mv({ c: 'back', s: 'l' }, '続けて後ろへ・横へ　2枚目から2手', '1枚目は1手') + mv({ c: 'thrust' }, '続けて突き・片手面・小手　2枚目から2手', '間にほかの札が入れば1手') + mv({ c: 'run' }, '走る　1手で2マス', '「前へ」のすぐあとだけ') + mv({ c: 'fwd', s: 'r' }, '敵に背を見せて動く　遅れ1', '3マス以内の、後ろの敵に見られているとき。つぎは走れない'), 'lf')
      + pn('音の聞こえるマス', br('向きを変える・空振り', 1, 3) + br('歩く', 3, 7) + br('踏み込む・階段', 5, 10) + br('走る・戸を開ける', 7, 14) + br('斬り合い', 10, 20) + `<p class="tkey"><u></u>場所まで分かる　<i></i>気配だけ</p><p>短筒は、どこでも聞こえる。雨と雪の日は半分</p>`, 'lf') + `</div>`; }
  if (t === 'wound') { const hp = (n, k) => `<div class="thp"><span>${n}</span>${[...Array(8).keys()].map(i => `<i class="${i >= 8 - k ? 'x' : ''}"></i>`).join('')}<b class="m">−${k}</b></div>`, sl = L => `<div class="tsl">${L.map(x => `<i class="${x ? 'd' : ''}">${x || '札'}</i>`).join('')}</div>`;
    return `<div class="tg g2">` + pn('胆が0になると、倒れる', hp('皮一枚', 2) + hp('肉まで', 4) + hp('骨まで', 6) + '<p>胆8の人が斬られたとき</p>') + pn('遅れの数だけ、動けない', sl(['遅', '遅', 0, 0]) + '<p>遅れ2なら、はじめの2手は動けない。<br>巡の終わりに半分になる（端数は切り捨て）</p>') + `</div>
      <div class="tg g3">` + pn('熊の胆', card({ c: 'kuma' }, '胆を5まで戻す', ['3手', '1局に1回']) + '<p>斬られると、なくなる。遅れで飲み終わらなければ、次の巡に続きを飲む</p>') + pn('気', card({ c: 'misue', v: 0 }, '見据える', ['＋1ずつ', '3まで']) + '<p>斬りこむときに、攻めに足す</p>') + pn('剣気', '<p class="big">2マス以内の強い敵の正面にいると、次の巡に遅れ1</p><p>強さ＝攻＋残りの胆。敵を見ていないと、強さに関係なく遅れる</p>') + `</div>`; }
  return `<div class="tg g3">` + [['皮一枚', '差 1〜2', 2], ['肉まで', '差 3〜5', 4], ['骨まで', '差 6以上', 6]].map(([n, d, v], k) => pn(n, `<div class="trk">${rkBack(k)}</div><p><b>${d}</b>　<b class="m">胆−${v}</b></p>`)).join('') + `</div><p class="tn tc">斬ったら、その山から1枚めくる。当たった所が決まる。山は18枚ずつ</p>`; }
function toraHTML(t) { const src = t === 'tech' ? toraDet('tech') + toraDet('guard') : toraDet(t), P = src.split('@@'); let h = toraTop(t) + '<h5>くわしく　<small>押すと開く</small></h5>';
  for (let i = 1; i < P.length; i += 2) { const k = t + '/' + P[i]; h += `<details class="tdt" ${TORA_OPEN.has(k) ? 'open' : ''} ontoggle="TORA_OPEN[this.open ? 'add' : 'delete']('${k}')"><summary>${P[i]}</summary><div>${P[i + 1]}</div></details>`; }
  return h; }
function showTora(tab) { if (tab) TORA = tab; const old = tab ? 0 : ($('#book .torab') || {}).scrollTop || 0; // 段を選び直したときは、見ていた所のまま
  let el = $('#book'); if (!el) { el = document.createElement('div'); el.id = 'book'; el.onclick = e => { if (e.target === el) el.remove(); }; document.body.appendChild(el); }
  el.innerHTML = `<div class="bbox"><div class="btabs">${TORA_TABS.map(([k, n]) => `<button class="${TORA === k ? 'on' : ''}" onclick="showTora('${k}')">${n}</button>`).join('')}<button class="bx" style="margin-left:auto" onclick="$('#book').remove()">✕</button></div><div class="bbody torab">${toraHTML(TORA)}</div></div>`; if (old) $('#book .torab').scrollTop = old; }

// ---- 決闘の人選び（v213）：盤と、東・西に1〜5人ずつ。1台の決闘のシナリオカードと「2台で遊ぶ」で使う ----
const DUELC = { map: 'ponto', tosa: ['ryoma'], mima: ['sasaki'], cur: 'tosa', ai: 'claude' };
try { const v = JSON.parse(localStorage.getItem('cb_duel') || 'null'); if (v && v.tosa && v.mima) Object.assign(DUELC, v); ['tosa', 'mima'].forEach(sd => { DUELC[sd] = DUELC[sd].filter(k => E.ROSTER[k]); }); if (!E.DUEL_MAPS[DUELC.map] || E.DUEL_MAPS[DUELC.map].off) DUELC.map = 'ponto'; if (!localStorage.getItem('cb_aiduel763')) { localStorage.setItem('cb_aiduel763', '1'); } } catch (e) {} DUELC.ai = null; // v888：相手は、窓を開くたびに未選択
const duelCfg = () => ({ map: DUELC.map, tosa: DUELC.tosa.slice(), mima: DUELC.mima.slice() });
const duelReady = () => DUELC.tosa.length > 0 && DUELC.mima.length > 0;
const RFACE = k => { const r = E.ROSTER[k], o = r.o || {}; if (o.pic === null) return 'data:image/svg+xml,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 60 60"><rect width="60" height="60" fill="#efe6d0"/><text x="30" y="41" font-size="32" text-anchor="middle" font-family="serif" fill="#241c12">${r.short[0]}</text></svg>`).replace(/'/g, '%27'); return `pt/${o.pic || 'p' + OMIYA_CARD.indexOf(r.name)}.jpg?v=524`; };
const duelNames = c => c.tosa.map(k => E.ROSTER[k].short).join('・') + ' 対 ' + c.mima.map(k => E.ROSTER[k].short).join('・');
// v772（ダルマさん 2026-12-27「い」）：剣客を組のタブで分け、攻め・守り・胆・名前で並べる。どの組にもない人は「すべて」だけに出る
const DGR = { 新選組: ['okita', 'hijikata', 'harada', 'serizawa', 'nagakura', 'saito', 'kondo', 'inoue', 'yoshimura', 'tani', 'shimada', 'niimi', 'matsubara', 'todo', 'yamazaki', 'kunieda'],
  志士: ['ryoma', 'kogoro', 'takechi', 'izo', 'shinbei', 'gensai', 'hanjiro', 'oishi', 'nakaoka', 'tokichi', 'miyabe', 'yoshida', 'ota', 'kijima', 'mochizuki', 'otaka', 'kitazoe', 'mutsu', 'miyoshi', 'oryo', 'nakai', 'sugano', 'hikoroku'],
  '見廻組・幕臣': ['sasaki', 'imai', 'katsurah', 'watanabe', 'takahashi', 'doi', 'sakurai', 'otani', 'sakakibara', 'tesshu', 'iba', 'deishu', 'yakuro', 'miura'],
  御陵衛士: ['ito', 'shinohara', 'hattori', 'kano', 'toyama', 'monai', 'suzuki'],
  浪人: ['daizen', 'gennai', 'oen'] }; // v777
function duelList() { const R = E.ROSTER, g = DGR[DUELC.tab], o = Object.keys(R), L = (g ? g.filter(k => R[k]) : o).slice(), sk = DUELC.sort || 'a', v = (k, f) => f === 'm' ? R[k].m : R[k][f];
  if (sk === 'n') L.sort((x, y) => R[x].short.localeCompare(R[y].short, 'ja')); else L.sort((x, y) => v(y, sk) - v(x, sk) || (R[y].a + R[y].d + R[y].m) - (R[x].a + R[x].d + R[x].m) || o.indexOf(x) - o.indexOf(y)); return L; }
function duelHTML() {
  const R = E.ROSTER, sum = sd => DUELC[sd].reduce((a, k) => [a[0] + R[k].a, a[1] + R[k].d], [0, 0]);
  const fc = k => `<div class="f" data-k="${k}" onclick="event.stopPropagation();duelPick('${k}')"><img src="${RFACE(k)}" alt="">${R[k].short}</div>`;
  const side = (sd, lbl) => { const [a, d] = sum(sd); return `<div class="dside ${DUELC.cur === sd ? 'on' : ''}" onclick="duelCur('${sd}')"><h4>${lbl}<small>${DUELC[sd].length}人　攻${a}・守${d}</small></h4><div class="dfc">${DUELC[sd].map(fc).join('')}</div></div>`; };
  return `<div class="dmaps">${Object.entries(E.DUEL_MAPS).filter(([, m]) => !m.off).map(([k, m]) => `<button class="${k === DUELC.map ? 'on' : ''}" onclick="duelMap('${k}')">${m.t}</button>`).join('')}</div>
    <div class="dsel">${side('tosa', '東')}${side('mima', '西')}</div>
    <div class="dnote dn2"><span>${DUELV ? '顔を押すと、剣客札が開く' : '金の枠の側を押して、顔を押すと入る（押すと外れる）。数字は攻・守・胆'}</span><span class="dvw"><button class="${DUELV ? '' : 'on'}" onclick="event.stopPropagation();duelView(false)">入れる</button><button class="${DUELV ? 'on' : ''}" onclick="event.stopPropagation();duelView(true)">剣客札を見る</button></span></div>
    <div class="dtabs">${['すべて', ...Object.keys(DGR)].map(g => `<button class="${(DUELC.tab || 'すべて') === g ? 'on' : ''}" onclick="event.stopPropagation();DUELC.tab='${g}';duelDraw()">${g}${g === 'すべて' ? '' : `<small>${DGR[g].filter(k => R[k]).length}</small>`}</button>`).join('')}</div>
    <div class="dsort">並び：${[['a', '攻め順'], ['d', '守り順'], ['m', '胆順'], ['n', '名前']].map(([k, t]) => `<button class="${(DUELC.sort || 'a') === k ? 'on' : ''}" onclick="event.stopPropagation();DUELC.sort='${k}';duelDraw()">${t}</button>`).join('・')}</div>
    <div class="pool ${DUELV ? 'vw' : ''}">${duelList().map(k => `<div class="f ${DUELC.tosa.includes(k) || DUELC.mima.includes(k) ? 'on' : ''}" data-k="${k}" onclick="duelPick('${k}')"><img src="${RFACE(k)}" alt="">${R[k].short}<small>${R[k].a}・${R[k].d}・${R[k].m - 2 /* v502：胆は札と同じ（実際の胆＝m−2） */}</small></div>`).join('')}</div>
`;
}
function duelAIHTML() { if (DUELC.ai === 'mix') DUELC.ai = 'normal'; /* v549：「読ませない」はやめた */ return `<div class="dai"><span>相手</span>${[['normal', 'アプリAI'], ['strat', 'アプリAI＋クロード'], ['claude', '🤖 クロード']].map(([k, t]) => `<button style="white-space:nowrap" class="${DUELC.ai === k ? 'on' : ''}" onclick="duelAI('${k}')">${t}</button>`).join('')}<small class="daih">${({ normal: 'アプリの AI が相手', strat: '作戦はクロード（止まる所だけ。チャットで「作戦」）、札はアプリの AI', claude: '毎巡クロードが札を考える。チャットで「対局」と入れておく' })[DUELC.ai] || ''}</small></div>${DUELC.ai === 'normal' && typeof SCLV !== 'undefined' ? scLvHTML() : ''}`; } // v549：アプリAI・アプリAI＋クロード・クロード
// v452：顔の一覧の高さを、枠の中に残っている高さに合わせる（iPad では上が大きく出て、一覧が枠の外へ押し出されていた）。最低 110px
function duelFit() { document.querySelectorAll('.duelpick .pool').forEach(p => { const b = p.closest('.sbody'); if (!b || !b.clientHeight) return;
  p.style.height = ''; const top = p.getBoundingClientRect().top - b.getBoundingClientRect().top + b.scrollTop, cs = getComputedStyle(b), pad = parseFloat(cs.paddingBottom) || 0;
  p.style.height = Math.max(110, Math.floor(b.clientHeight - top - pad - 4)) + 'px'; }); }
addEventListener('resize', () => setTimeout(duelFit, 50));
function duelDraw() { requestAnimationFrame(duelFit); document.querySelectorAll('#pk-duel .duelai').forEach(el => { el.innerHTML = duelAIHTML(); }); /* v523：シナリオの札の「相手」の段は書き換えない（Claude を選んでも AI のままだった） */ document.querySelectorAll('.duelpick').forEach(el => { const o = ['.dmaps', '.pool'].map(q => el.querySelector(q)), x = o[0] && o[0].scrollLeft, y = o[1] && o[1].scrollTop; el.innerHTML = duelHTML(); const m = el.querySelector('.dmaps'), on = m.querySelector('.on'); if (o[0]) m.scrollLeft = x; else if (on) requestAnimationFrame(() => { m.scrollLeft = on.offsetLeft - m.offsetLeft - 40; }); if (y) requestAnimationFrame(() => requestAnimationFrame(() => { const p = el.querySelector('.pool'); if (p) p.scrollTop = y; })); }); /* v740：押しても、一覧の見ていた所を動かさない */ try { localStorage.setItem('cb_duel', JSON.stringify(DUELC)); } catch (e) {} if (typeof COOP !== 'undefined' && COOP.mode === 'coop' && COOP.kind === 'duel') coopDraw(); }
function duelAI(k) { DUELC.ai = k; duelDraw(); if (typeof scDraw === 'function') scDraw(); }
function duelCur(sd) { DUELC.cur = sd; duelDraw(); }
function duelMap(m) { DUELC.map = m; duelDraw(); }
// v745（ダルマさん 2026-12-26 19:49）：剣客を選ぶ所で、剣客札を見られるように。「剣客札を見る」に切りかえるか、顔を長く押す
let DUELV = false, duelHeld = 0;
function duelView(v) { DUELV = v; duelDraw(); }
function duelCard(k) { const r = E.ROSTER[k], src = r && cardOf(Object.assign({ name: r.name }, r.o || {})); if (src) showPCard(src); else flashTip(`${r ? r.short : ''}の剣客札は、まだない`); }
function flashTip(t) { const d = document.createElement('div'); d.className = 'ftip'; d.textContent = t; document.body.appendChild(d); setTimeout(() => d.remove(), 1600); }
{ let tm = 0, at = null; const off = () => { clearTimeout(tm); at = null; };
  document.addEventListener('pointerdown', ev => { const f = ev.target.closest && ev.target.closest('.duelpick .f[data-k]'); off(); if (!f) return; at = [ev.clientX, ev.clientY]; tm = setTimeout(() => { duelHeld = Date.now(); duelCard(f.dataset.k); }, 480); });
  document.addEventListener('pointermove', ev => { if (at && Math.hypot(ev.clientX - at[0], ev.clientY - at[1]) > 9) off(); }); ['pointerup', 'pointercancel', 'scroll'].forEach(n => document.addEventListener(n, () => { if (duelHeld && n === 'pointerup') duelHeld = Date.now(); off(); }, true));
  document.addEventListener('click', ev => { if (duelHeld && Date.now() - duelHeld < 400) { duelHeld = 0; ev.stopPropagation(); ev.preventDefault(); } }, true);
  document.addEventListener('contextmenu', ev => { if (ev.target.closest && ev.target.closest('.duelpick .f')) ev.preventDefault(); }); }
function duelPick(k) { if (DUELV) return duelCard(k); for (const sd of ['tosa', 'mima']) { const n = DUELC[sd].indexOf(k); if (n >= 0) { DUELC[sd].splice(n, 1); return duelDraw(); } }
  const L = DUELC[DUELC.cur]; if (L.length >= 5) return; L.push(k); duelDraw(); }
function duelStartSolo(sd) { if (!duelReady()) return alert('東と西に、1人以上ずつ入れてください'); newGame(sd, undefined, 'duel', duelCfg()); G.vs = null; if (DUELC.ai === 'normal' && SCLV) G.st.aiLv = 1; if (DUELC.ai === 'claude' || DUELC.ai === 'strat') { VS.start(duelCfg()); G.vs.strat = DUELC.ai === 'strat'; } }

// v332：見据える。計画のその時点で見えている敵（いま見据えている相手を先に、近い順）
function misueFoes(u, plan) { const st = G.st, s = E.applyPlan(st, u, plan), me = Object.assign({}, u, { fl: s.fl, i: s.i, dir: s.dir });
  return st.units.filter(v => v.side !== u.side && !v.out && E.near(s, v) && E.sees(me, v)).sort((p, q) => (q.id === u.mis) - (p.id === u.mis) || E.dist(s.i, p.i) - E.dist(s.i, q.i)); }
function misueCard(el) { const u = G.st.units[G.sel], L = misueFoes(u, G.plans[G.sel]); if (!L.length) return;
  if (L.length === 1) { addCard({ c: 'misue', v: L[0].id }, el); return; }
  G.misPick = true; G.msg = '<b>見据える相手を選ぶ</b>（ボタンか、金の輪の駒を押す）' + L.map(v => `<button class="mispick" onclick="pickMisue(${v.id})">👁 ${v.short || v.name}を見据える</button>`).join(''); render(); }
function pickMisue(id) { G.misPick = false; G.msg = ''; addCard({ c: 'misue', v: id }); } /* v445：ボタンで見据える相手を選ぶ */

// v531：右のバーの「シナリオ」：遊んでいる場面のシナリオの札（あらすじ・勝ち方・人物・ルール）を見る。遊ぶ側を選ぶボタンは出さない
function showScen() { const src = $('#pk-' + G.st.kind); if (!src) return; let pop = $('#scenpop');
  if (!pop) { pop = document.createElement('div'); pop.id = 'scenpop'; pop.className = 'tpop'; pop.onclick = e => { if (e.target === pop) pop.style.display = 'none'; }; document.body.appendChild(pop); }
  pop.innerHTML = ''; const card = src.firstElementChild.cloneNode(true); card.querySelectorAll('.sides,.duelai').forEach(x => x.remove());
  card.querySelectorAll('.xx,.tback').forEach(b => { b.removeAttribute('onclick'); b.onclick = () => { pop.style.display = 'none'; }; });
  const tb = card.querySelector('.tback'); if (tb) tb.textContent = '閉じる';
  pop.appendChild(card); pop.style.display = 'flex'; }

// v545：剣客札の藩・組（カード帳の剣客札の札）。名前はここに書いた順に並ぶ
const BOOK_ORGS = [
  ['新選組', '#3a5a8a', ['近藤勇', '土方歳三', '沖田総司', '永倉新八', '斎藤一', '原田左之助', '山南敬助', '井上源三郎', '吉村貫一郎', '谷三十郎', '島田魁', '大石鍬次郎', '松原忠司', '山崎烝', '国枝大二郎', '宮川信吉', '梅戸勝之進']],
  ['壬生浪士組（芹沢派）', '#6a5a9a', ['芹沢鴨', '新見錦', '平山五郎', '平間重助']],
  ['御陵衛士', '#4a7a5a', ['伊東甲子太郎', '藤堂平助', '服部武雄', '篠原泰之進', '毛内有之助', '鈴木三樹三郎', '加納鷲雄', '富山弥兵衛']],
  ['京都見廻組', '#3a6a8a', ['佐々木只三郎', '今井信郎', '桂早之助', '渡辺篤', '高橋安次郎', '土肥仲蔵', '桜井大三郎']],
  ['土佐', '#a04a30', ['坂本龍馬', '中岡慎太郎', '山田藤吉', '武市半平太', '岡田以蔵', '望月亀弥太', '北添佶摩', '平井収二郎', '島村衛吉', '弘瀬健太', '田辺豪次郎', 'お龍']],
  ['海援隊・陸援隊', '#2a7a8a', ['陸奥陽之助', '後家鞘の彦六', '中井庄五郎', '沢村惣之丞', '岩村精一郎', '大江卓']],
  ['長州', '#9a7a3a', ['桂小五郎', '吉田稔麿', '太田市之進', '来島又兵衛', '三吉慎蔵']],
  ['薩摩', '#8a4a5a', ['中村半次郎', '田中新兵衛', '有村次左衛門']],
  ['肥後', '#7a7a4a', ['河上彦斎', '宮部鼎蔵', '菅野平兵衛', '隈部小平太', '田尻源内', '蒲池弥一郎']],
  ['水戸浪士', '#5a5a8a', ['関鉄之介', '森五六郎', '黒沢忠三郎', '稲田重蔵', '広岡子之次郎']],
  ['彦根藩（井伊家）', '#8a3030', ['井伊直弼', '河西忠左衛門', '永田太郎兵衛', '日下部三郎右衛門', '小河原秀之丞', '加田九郎太', '沢村軍六', '越石源次郎']],
  ['幕臣・剣術家', '#6a6a6a', ['勝海舟', '男谷精一郎', '榊原鍵吉', '山岡鉄舟', '高橋泥舟', '伊庭八郎', '斎藤弥九郎']],
  ['用心棒と浪人', '#7a4a2a', ['戸面雁之助', '母屋木冨三郎', 'お蝶', '黒岩源八郎', '島村伝蔵', '堀辰之助', '森喜三次', '赤松兵庫', '宇野十蔵']],
  ['侠客', '#8a5a2a', ['会津小鉄', '小鉄の代貸 文吉', '小鉄の子分', '名張屋新蔵', '名張屋の子分 源太', '名張屋の子分 与七', '名張屋の子分 猪之助']],
  ['江戸の火消し', '#2f4a7a', ['新門辰五郎', '辰五郎の子分 亀吉', '辰五郎の子分 留吉', '子分 新吉']],
  ['伏見奉行所', '#4a5a6a', ['村瀬主水', '木田半蔵', '奥野伝八', '沼田権六', '佐川庄助', '留吉', '弥市']],
  ['大坂の力士', '#8a4030', ['熊川熊次郎', '力士 一', '力士 二', '力士 三', '力士 四', '力士 五', '力士 六']],
  ['そのほか', '#5a5a5a', ['本間精一郎', '大高忠兵衛', '三浦休太郎', '豪商 丹波屋', '豪商 大和屋庄兵衛', '井口新助', '峰吉']]];
// 場面に出ない人（札の数値）
const BOOK_EXTRA = [['sk02', '黒沢忠三郎', 5, 4, 5], ['sk04', '稲田重蔵', 5, 4, 5], ['sk05', '広岡子之次郎', 5, 3, 5], ['sk11', '加田九郎太', 4, 4, 5], ['sk12', '沢村軍六', 4, 4, 5], ['sk13', '越石源次郎', 4, 4, 5], ['', '井口新助', 1, 1, 4], ['', '峰吉', 1, 1, 4]];
let BOOK_PPL = null;
function bookPeople() { if (BOOK_PPL) return BOOK_PPL; const m = new Map(), xo = [...E.XOBS];
  try { for (const k of ['omiya', 'sakurada', 'yagi', 'honma', 'sumiya', 'ikedaya', 'sanjo', 'aratame', 'hikeshi', 'serizawa', 'dochu', 'keigo', 'futatsu', 'karakuri', 'sannin', 'kadowakashi', 'hanaya', 'teradaya', 'abura', 'rikishi', 'shinobi']) for (const u of E.scenario(k).units) if (!m.has(u.name)) m.set(u.name, u);
    const ks = Object.keys(E.ROSTER).filter(k => !m.has(E.ROSTER[k].name));
    for (let n = 0; n < ks.length; n += 10) for (const u of E.scenario('duel', { map: 'kawara', tosa: ks.slice(n, n + 5), mima: ks.slice(n + 5, n + 10) }).units) if (!m.has(u.name)) m.set(u.name, u);
  } finally { E.XOBS.clear(); xo.forEach(([i, k]) => E.XOBS.set(i, k)); }
  for (const [pic, name, atk, def, mor] of BOOK_EXTRA) if (!m.has(name)) m.set(name, { name, short: name, pic, atk, def, mor });
  return BOOK_PPL = m; }

// v831（ダルマさん 2026-12-29 07:58「ポップアップのスクロールが時々できない」）：窓の端から引くと、後ろの画面が代わりに動き、その間は窓が動かなかった。見出しやボタンの上から引いても動かなかった。
// 窓の中で動かせる所がその向きに動けるときは iPad に任せ、動けないとき・ボタンの上などでは、ここで窓の中身を動かす（後ろの画面は動かさない）
(() => {
  const scr = e => e.scrollHeight > e.clientHeight + 1 && /auto|scroll/.test(getComputedStyle(e).overflowY), can = (e, dy) => dy > 0 ? e.scrollTop > 0 : e.scrollTop + e.clientHeight < e.scrollHeight - 1;
  const rootOf = t => { for (let e = t; e && e !== document.body; e = e.parentElement) { if (e.id === 'title' || e.id === 'medit' || e.id === 'boardwrap') return null; if (getComputedStyle(e).position === 'fixed') return e.querySelector('#boardwrap') ? null : e; } return null; };
  let T = null, raf = 0;
  document.addEventListener('touchstart', ev => { cancelAnimationFrame(raf); T = null; if (ev.touches.length !== 1 || !ev.target.closest || ev.target.closest('input,select,textarea')) return; const root = rootOf(ev.target); if (!root) return;
    const L = []; for (let e = ev.target; e; e = e.parentElement) { if (scr(e)) L.push(e); if (e === root) break; }
    const r = root.getBoundingClientRect(), full = r.width >= innerWidth * .9 && r.height >= innerHeight * .9; if (!L.length && !full) return;
    let main = L[0]; if (!main) { let a = 0; for (const e of root.querySelectorAll('*')) { const s = e.clientWidth * e.clientHeight; if (s > a && scr(e)) { a = s; main = e; } } }
    const p = ev.touches[0]; T = { L, main, x: p.clientX, y: p.clientY, ly: p.clientY, lt: ev.timeStamp, v: 0, m: 0, t0: ev.timeStamp, far: 0, b: ev.target.closest('button') }; }, { passive: true });
  document.addEventListener('touchmove', ev => { if (!T || T.m === 1) return; if (ev.touches.length !== 1) { T = null; return; } const p = ev.touches[0], dy = p.clientY - T.y, dx = p.clientX - T.x; T.far = Math.max(T.far, Math.hypot(dx, dy));
    if (!T.m) { if (Math.abs(dx) < 4 && Math.abs(dy) < 4) return; if (Math.abs(dx) > Math.abs(dy) || T.L.some(e => can(e, dy))) { T.m = 1; return; } if (!ev.cancelable) { T.m = 1; return; } T.m = 2; }
    if (ev.cancelable) ev.preventDefault(); if (T.main) T.main.scrollTop -= p.clientY - T.ly; const dt = Math.max(1, ev.timeStamp - T.lt); T.v = .6 * (p.clientY - T.ly) / dt + .4 * T.v; T.ly = p.clientY; T.lt = ev.timeStamp; }, { passive: false });
  const end = ev => { const t = T; T = null;
    // v947（ダルマさん 2027-01-01 20:31「行動決定が反応しない」）：押した指が下へ4〜12ほどずれただけで「引いた」ことになり、ボタンのタップが消えていた（右の欄が画面より長いとき）。小さなずれは、押したことにする
    if (t && t.m === 2 && t.b && t.far < 14 && t.b.isConnected && !t.b.disabled && (ev.timeStamp - t.t0 < 450 || t.b.classList.contains('go'))) { t.b.click(); return; }
    if (!t || t.m !== 2 || !t.main || ev.timeStamp - t.lt > 80) return; let v = t.v * 16, y = t.main.scrollTop; const go = () => { v *= .95; y -= v; t.main.scrollTop = y; if (Math.abs(v) > .4) raf = requestAnimationFrame(go); }; go(); };
  document.addEventListener('touchend', end, { passive: true }); document.addEventListener('touchcancel', () => { T = null; }, { passive: true });
})();
