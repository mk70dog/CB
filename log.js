'use strict';
// システムログと不具合の報告（GitHub の mk70dog/CB の reports 枝へ送る。Claude が読んで不具合を調べる）
// ・ログ：操作・通信・エラー・各ターンの解決を端末に最大600件ためる（localStorage kiriaiLog）。
// ・報告：ログ＋端末の様子＋今のゲームの状態（同じ場面を Claude が開ける）を reports/日時_v版.txt に送る。
//   鍵は sumo などと同じ「GitHub の鍵」（同じ github.io なので gsmTok を共用）。書けない鍵のときは非公開の Gist に送る。
const APPV = 965; // 版の番号（version.json と合わせる）
const LOGK = 'kiriaiLog', LGR = { owner: 'mk70dog', repo: 'CB', br: 'reports' };
function sysLog(kind, msg) {
  try { const L = JSON.parse(localStorage.getItem(LOGK) || '[]'); L.push([Date.now(), kind, String(msg).slice(0, 2000)]); localStorage.setItem(LOGK, JSON.stringify(L.slice(-600))); } catch (e) {}
}
window.addEventListener('error', e => sysLog('エラー', `${e.message} @${(e.filename || '').split('/').pop()}:${e.lineno}:${e.colno}${e.error && e.error.stack ? '\n' + e.error.stack : ''}`));
window.addEventListener('unhandledrejection', e => sysLog('エラー', 'promise: ' + (e.reason && (e.reason.stack || e.reason.message) || e.reason)));
sysLog('起動', `v${APPV} ${navigator.userAgent} ${innerWidth}x${innerHeight}`);

// ゲームの出来事をログに入れる（app.js・net.js の関数を包む）
{ const ng = newGame; newGame = function (me, seed) { const r = ng.apply(this, arguments); sysLog('操作', `新しいゲーム ${me} 種=${G.st.seed != null ? G.st.seed : seed}`); return r; }; }
{ const cm = commit; commit = function () { try { sysLog('操作', `T${G.st.turn} 決定 ` + JSON.stringify(Object.fromEntries(G.st.units.filter(u => u.side === G.me).map(u => [u.short || u.name, [G.plans[u.id].map(a => a.c + (a.t || a.s ? ':' + (a.t || a.s) : '')).join(','), G.react[u.id]]])))); } catch (e) {} return cm.apply(this, arguments); }; }
// v657：勝負札を選ぶために途中で止まった巡は、最後まで解けたときに1回だけ、巡ぜんぶを書く（前は止まった所までしか残らなかった）
const logRes = res => { if (!res || res.pending || res.logged) return; res.logged = true; try { sysLog('解決', `T${G.st.turn - 1 >= 1 ? G.st.turn - 1 : G.st.turn}\n` + res.frames.flatMap(f => f.ev).map(e => `${e.seg} ${e.t}`).join('\n') + (G.st.over ? `\n終わり：${G.st.over.why}` : '')); } catch (e) {} };
{ const fr = fudaResolve; fudaResolve = function () { const res = fr.apply(this, arguments); logRes(res); return res; }; }
{ const sp = startPlay; startPlay = function (res) { logRes(res); return sp.apply(this, arguments); }; }

// ---- Claude に送る（aslsk アプリと同じ作り）：リポジトリ mk70dog/CB の logs 枝の logs/日時_v版/ に log.txt・save.json・shot1.jpg… ----
LGR.br = 'logs';
const lgTok = () => { try { return localStorage.getItem('cb_repo_token') || localStorage.getItem('aslsk_repo_token') || ''; } catch (e) { return ''; } };
function lgStamp() { const d = new Date(), p = n => ('0' + n).slice(-2); return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds()); }
function lgB64(str) { const b = new TextEncoder().encode(str); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(s); }
const lgH = () => ({ Authorization: 'Bearer ' + lgTok(), Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' });
function sysReport(note) {
  const p = n => ('0' + n).slice(-2), f = t => { const d = new Date(t); return `${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`; };
  let L = []; try { L = JSON.parse(localStorage.getItem(LOGK) || '[]'); } catch (e) {}
  const g = typeof G !== 'undefined' && G ? `場面：${G.phase} T${G.st.turn} 自分=${G.me} 階=${G.floor + 1} 選択=${G.sel} ${G.net ? '通信対戦 ' + (NET.room || '') : 'AI対戦'}${G.st.over ? ' 終わり=' + G.st.over.why : ''}` : '場面：タイトル';
  return [`真昼のチャンバラ システムログ v${APPV}　${new Date().toLocaleString('ja-JP')}`, `コメント：${note || '（なし）'}`, `端末：${navigator.userAgent}`, `画面：${innerWidth}x${innerHeight} 向き=${innerWidth > innerHeight ? '横' : '縦'}`, g, `同期：${typeof FBS !== 'undefined' ? `つながり=${FBS.ok} 受け取り${FBS.recv} 送信${FBS.sent} ${FBS.err}` : ''}`, '', '--- ログ（新しいものが下）---', ...L.map(([t, k, m]) => `${f(t)} [${k}] ${m}`)].join('\n');
}
function sysSave() { try { if (typeof G === 'undefined' || !G) return ''; return JSON.stringify({ v: APPV, me: G.me, floor: G.floor, plans: G.plans, react: G.react, st: G.st }, (k, v) => v instanceof Set ? [...v] : v); } catch (e) { return ''; } }
async function lgPut(path, b64) {
  const u = `https://api.github.com/repos/${LGR.owner}/${LGR.repo}/contents/${path}`, body = JSON.stringify({ message: 'システムログ ' + path, content: b64, branch: LGR.br });
  let r = await fetch(u, { method: 'PUT', headers: lgH(), body });
  if (r.status === 404 || r.status === 422) { // logs 枝がない → main から作る
    const m = await fetch(`https://api.github.com/repos/${LGR.owner}/${LGR.repo}/git/ref/heads/main`, { headers: lgH(), cache: 'no-store' });
    if (m.ok) { const sha = (await m.json()).object.sha; const c = await fetch(`https://api.github.com/repos/${LGR.owner}/${LGR.repo}/git/refs`, { method: 'POST', headers: lgH(), body: JSON.stringify({ ref: 'refs/heads/' + LGR.br, sha }) });
      if (c.ok || c.status === 422) r = await fetch(u, { method: 'PUT', headers: lgH(), body }); } }
  if (!r.ok) throw new Error(r.status === 401 ? 'トークンが使えません（期限切れ・まちがい）' : r.status === 403 || r.status === 404 ? 'このトークンでは CB に書けません（Contents 読み書きに CB を入れてください）' : 'GitHub に送れませんでした（' + r.status + '）');
}
// スクリーンショット：写真から選ぶ（複数可）→ 長い辺 1800px の JPEG に
const LS = { shots: [] };
function lsPick(inp) { const fs = [...inp.files]; inp.value = ''; Promise.all(fs.map(f => new Promise(ok => { const im = new Image(); im.onload = () => { const k = Math.min(1, 1800 / Math.max(im.width, im.height)), c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(im.src); ok(c.toDataURL('image/jpeg', .82)); }; im.onerror = () => ok(null); im.src = URL.createObjectURL(f); }))).then(a => { LS.shots.push(...a.filter(Boolean)); showReport(true); }); }
function lsMsg(t, c) { const m = $('#lsmsg'); if (m) { m.textContent = t; m.style.color = c || '#f0c75e'; } }
async function sysSendGH() {
  if (!lgTok()) { showClaudeSet('トークンが入っていません。入れてから送ってください。'); return; }
  const note = $('#lsnote').value, name = lgStamp() + '_v' + APPV, dir = 'logs/' + name + '/'; const btn = $('#lssend'); btn.disabled = true;
  try { lsMsg('送っています…（ログ）'); await lgPut(dir + 'log.txt', lgB64(sysReport(note)));
    const sv = sysSave(); if (sv) { lsMsg('送っています…（ゲームの状態）'); await lgPut(dir + 'save.json', lgB64(sv)); }
    for (let i = 0; i < LS.shots.length; i++) { lsMsg(`送っています…（画像 ${i + 1}/${LS.shots.length}）`); await lgPut(dir + `shot${i + 1}.jpg`, LS.shots[i].split(',')[1]); }
    sysLog('操作', 'Claude に送った ' + name + (LS.shots.length ? `（画像${LS.shots.length}枚）` : '')); LS.shots = []; $('#lsnote').value = '';
    lsMsg(`✓ 送りました（${name}）。Claude のチャットで「ログを見て」と伝えてください。`, '#3ccf6a');
  } catch (e) { lsMsg('送れませんでした：' + (e.message || e), '#e0603a'); } finally { btn.disabled = false; }
}
function sysCopy() { const t = sysReport($('#lsnote').value); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => lsMsg('✓ コピーしました。チャットに貼り付けられます。', '#3ccf6a'), () => lsMsg('コピーできませんでした。「ファイル出力」を使ってください。', '#e0603a')); }
function dlFile(name, text, type) { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type: type || 'text/plain' })); a.download = name; a.click(); }
function sysFileOut() { dlFile(`kiriai_log_${lgStamp()}.txt`, sysReport($('#lsnote').value)); lsMsg('ファイルに書き出しました。', '#3ccf6a'); }
const IC = { cam: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 8h3l2-2h6l2 2h3v11H4z"/><circle cx="12" cy="13" r="3.5"/></svg>',
  cmt: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M4 5h16v11H9l-5 4z"/><path d="M8 9h8M8 12h6"/></svg>',
  info: '<svg viewBox="0 0 24 24" width="30" height="30" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/></svg>' };
function lsWin(html) { let d = $('#report'); if (!d) { d = document.createElement('div'); d.id = 'report'; let down = null; d.addEventListener('pointerdown', e => { down = e.target === d && !(document.activeElement && /TEXTAREA|INPUT/.test(document.activeElement.tagName)) ? Date.now() : null; }); d.onclick = e => { /* v202：外側を押しはじめて外側で離したときだけ閉じる（iPad はキーボードが出ると画面がずれて、コメント欄を押したのに外側を押したことになっていた） */ if (e.target === d && down && Date.now() - down < 800 && !window.__kbT) d.style.display = 'none'; down = null; }; if (window.visualViewport) visualViewport.addEventListener('resize', () => { window.__kbT = true; clearTimeout(window.__kbTm); window.__kbTm = setTimeout(() => window.__kbT = false, 700); }); document.body.appendChild(d); } d.innerHTML = `<div class="lsbox">${html}</div>`; d.style.display = ''; }
// 🤖 システムログ → Claude
function showReport(keep) {
  const note = keep && $('#lsnote') ? $('#lsnote').value : ''; if (!keep) LS.shots = [];
  const n = LS.shots.length;
  lsWin(`<div class="lh"><button class="lb" onclick="showClaudeSet()" title="Claudeに送る設定">⚙</button><span class="lt">🤖 <b>システムログ</b> <small>→ Claude</small></span><button class="lb" onclick="$('#report').style.display='none'">×</button></div>
    <div class="lr"><i>${IC.cam}</i><div><b>スクリーンショット</b><small>写真から選んで一緒に送る（何枚でも）。なくてもOK</small></div><span class="lbtns"><button class="${n ? '' : 'on'}" onclick="LS.shots=[];showReport(true)">${n ? 'やめる' : 'なし'}</button><button class="${n ? 'on' : ''}" onclick="$('#lsfile').click()">${n ? n + '枚 ＋' : '選択'}</button></span></div>
    ${n ? `<div class="lshots">${LS.shots.map(u => `<img src="${u}">`).join('')}</div>` : ''}<input id="lsfile" type="file" accept="image/*" multiple style="display:none" onchange="lsPick(this)">
    <div class="lr"><i>${IC.cmt}</i><div><b>コメント</b><small>どこで・何が起きたか。なくてもOK</small></div></div>
    <textarea id="lsnote" rows="4" aria-label="コメント"></textarea>
    <div class="lr"><i>${IC.info}</i><div><b>このiPadに残す</b><small>ログをコピー、またはファイルに書き出す</small></div><span class="lbtns"><button onclick="sysCopy()">📋 コピー</button><button onclick="sysFileOut()">💾 ファイル出力</button><button id="lssend" class="snd" onclick="sysSendGH()"><b>送信</b><small>${n ? `ログ＋画像${n}枚` : 'ログだけ'}</small></button></span></div>
    <div id="lsmsg" class="lmsg">${lgTok() ? '' : '⚠ トークンが入っていません（左上の ⚙ から入れてください）'}</div>`);
  $('#lsnote').value = note;
}
// 🤖 Claude に送る設定
async function lsCheck() { const el = $('#lsst'); if (!el) return; if (!lgTok()) { el.className = 'lst ng'; el.innerHTML = '⚠ トークンが入っていません'; return; }
  const tail = lgTok().replace(/^(github_pat_|ghp_).*(.{4})$/, '$1····$2');
  try { const r = await fetch(`https://api.github.com/repos/${LGR.owner}/${LGR.repo}`, { headers: lgH(), cache: 'no-store' }); const j = r.ok ? await r.json() : {};
    const ok = r.ok && j.permissions && j.permissions.push; el.className = 'lst ' + (ok ? 'ok' : 'ng');
    el.innerHTML = (ok ? '✓ Claude に送れます' : r.status === 401 ? '⚠ トークンが使えません（期限切れ・まちがい）' : '⚠ このトークンでは CB に書けません（GitHub でトークンに CB を足してください）') + `<small>${tail}</small>`;
  } catch (e) { el.className = 'lst ng'; el.innerHTML = '⚠ GitHub につながりません' + `<small>${tail}</small>`; } }
function showClaudeSet(msg) {
  lsWin(`<div class="lh"><button class="lb" onclick="showReport()">←</button><span class="lt">🤖 <b>Claudeに送る設定</b></span><button class="lb" onclick="$('#report').style.display='none'">×</button></div>
    <div id="lsst" class="lst">確かめています…</div>
    <div class="lr"><i>${IC.info}</i><div><b>トークン</b><small>GitHub の Fine-grained token（CB・Contents 読み書き）。aslsk と同じトークンに CB を足せば共用できます</small></div></div>
    <div class="lr"><span style="width:44px"></span><input id="lstok" type="password" value="${lgTok()}" placeholder="github_pat_…"><span class="lbtns"><button onclick="const t=$('#lstok');t.type=t.type==='password'?'text':'password'">表示</button><button class="on" onclick="lsTokSave()">保存</button></span></div>
    <div class="lr"><i>${IC.cmt}</i><div><b>設定の書き出し・読み込み</b><small>もう1台の iPad にトークンを写す時に使う（ファイル）</small></div><span class="lbtns"><button onclick="lsTokOut()">書き出す</button><button onclick="$('#lstf').click()">読み込む</button></span></div>
    <input id="lstf" type="file" accept=".json,application/json" style="display:none" onchange="lsTokIn(this)">
    <div class="lr"><i>${IC.cam}</i><div><b>システムログ</b><small>記録の下の「🤖 システムログ」から送ります</small></div><span class="lbtns"><button onclick="showReport()">開く</button></span></div>
    <div id="lsmsg" class="lmsg">${msg || ''}</div>`);
  lsCheck();
}
function lsTokSave() { const v = $('#lstok').value.trim(); try { if (v) localStorage.setItem('cb_repo_token', v); else localStorage.removeItem('cb_repo_token'); } catch (e) {} sysLog('操作', 'Claude に送るトークンを保存'); lsMsg('保存しました。', '#3ccf6a'); lsCheck(); }
function lsTokOut() { if (!lgTok()) { lsMsg('トークンが入っていません。', '#e0603a'); return; } dlFile('kiriai_claude_settings.json', JSON.stringify({ app: 'kiriai_claude_settings', version: 1, repoToken: lgTok() }), 'application/json'); lsMsg('書き出しました。もう1台で「読み込む」を押してください。', '#3ccf6a'); }
function lsTokIn(inp) { const f = inp.files[0]; if (!f) return; const rd = new FileReader(); rd.onload = () => { try { const o = JSON.parse(rd.result), t = o.repoToken || o.aslsk_repo_token || o.token || ''; if (!t) throw new Error('トークンが入っていません'); $('#lstok').value = t; lsTokSave(); } catch (e) { lsMsg('読めないファイルでした：' + e.message, '#e0603a'); } inp.value = ''; }; rd.readAsText(f); }

// ---- アプリを更新：GitHub の version.json を見て、新しい版があれば読み直す ----
let NEWV = 0;
async function appCheck() { if (location.protocol === 'file:') return; try { const r = await fetch('version.json?t=' + Date.now(), { cache: 'no-store' }); const j = await r.json(); NEWV = +j.v || 0; } catch (e) { NEWV = 0; }
  document.querySelectorAll('.upv').forEach(el => el.textContent = NEWV > APPV ? `（新しい版 v${NEWV} があります）` : `（今は v${APPV}・最新）`);
  tupPaint(); document.querySelectorAll('.barup').forEach(el => { el.classList.toggle('new', NEWV > APPV); const q = el.querySelector('small'); if (q) q.textContent = NEWV > APPV ? 'v' + NEWV + 'へ' : '更新'; });
  document.querySelectorAll('.tbup').forEach(el => { el.classList.toggle('new', NEWV > APPV); el.textContent = NEWV > APPV ? `⟳ 更新 v${NEWV}` : '⟳ 更新'; }); }
// v414：タイトルのアプリ更新ボタン（見本A）：ふだん「いま v○・最新」、新しい版があれば金色で「v○ に更新」、押したら赤で「更新しています…」
let TUPBUSY = false;
function tupPaint(busy) { busy = busy || TUPBUSY; document.querySelectorAll('.tup').forEach(el => { const nw = NEWV > APPV, b = el.querySelector('b'), sm = el.querySelector('small'); if (!b || !sm) return;
  el.classList.toggle('new', nw && !busy); el.classList.toggle('busy', !!busy);
  if (busy) { b.textContent = nw ? '更新しています…' : '読み直しています…'; sm.textContent = nw ? `v${APPV} → v${NEWV}` : `v${APPV}`; }
  else if (nw) { b.textContent = `⟳ v${NEWV} に更新`; sm.textContent = `いま v${APPV}`; }
  else { b.textContent = '⟳ アプリ更新'; sm.textContent = NEWV ? `いま v${APPV}・最新` : `いま v${APPV}`; } }); }
document.addEventListener('DOMContentLoaded', () => tupPaint());
async function appUpdate() {
  const inGame = typeof G !== 'undefined' && G && document.getElementById('game') && document.getElementById('game').style.display !== 'none'; // v420：タイトル画面から更新したときは、続きを勝手に始めない
  const kept = inGame && saveGame(); // ゲームの途中なら、保存できたら聞かずに更新して、続きから
  if (!kept && inGame && !G.st.over && !confirmOK()) return;
  TUPBUSY = true; tupPaint(true); await appCheck(); sysLog('操作', `アプリを更新 v${APPV}→v${NEWV || '?'}`);
  if (kept) try { sessionStorage.setItem('cb_resume', '1'); } catch (e) {}
  try { await updFiles(); } catch (e) { sysLog('エラー', '更新：' + (e && e.message)); }
  location.replace(location.pathname + '?v=' + (NEWV || APPV) + '-' + Date.now().toString(36));
}
// v525：変わった物だけ取り直す。files.json（パス→[指紋, 大きさ]）と、iPad に保存した物の指紋を比べる。進み具合はまん中の窓（見本B）
async function updFiles() {
  if (location.protocol === 'file:' || !window.caches || !(crypto && crypto.subtle)) return;
  const man = await (await fetch('files.json?t=' + Date.now(), { cache: 'no-store' })).json();
  const c = await caches.open('cb-2'), base = location.href.replace(/[?#].*$/, '').replace(/[^/]*$/, '');
  let have = {}; try { have = JSON.parse(localStorage.getItem('cb_have') || '{}'); } catch (e) {}
  const hex = async b => [...new Uint8Array(await crypto.subtle.digest('SHA-256', b))].map(x => x.toString(16).padStart(2, '0')).join('').slice(0, 12);
  const box = updBox(), ps = Object.keys(man), need = [];
  let k = 0;
  for (const p of ps) { k++; if (have[p] === man[p][0]) continue;
    const r = await c.match(base + p); if (r) { const h = await hex(await r.clone().arrayBuffer()); if (h === man[p][0]) { have[p] = h; continue; } }
    need.push(p); if (k % 10 === 0) box.set(`保存した物を確かめています… ${k} / ${ps.length}`, k / ps.length, '', ''); }
  const total = need.reduce((a, p) => a + man[p][1], 0); let got = 0, n = 0;
  const mb = x => (x / 1048576).toFixed(1);
  box.set(need.length ? '変わった物だけ取り直します' : '変わった物はありません', 0, `0 / ${need.length} ファイル`, `0 / ${mb(total)} MB`);
  for (const p of need) { box.cur(p);
    const r = await fetch(p + '?u=' + man[p][0], { cache: 'reload' }); if (!r.ok) throw new Error(p + ' ' + r.status);
    await c.put(base + p, r); have[p] = man[p][0]; got += man[p][1]; n++;
    box.set('変わった物だけ取り直します', total ? got / total : 1, `${n} / ${need.length} ファイル`, `${mb(got)} / ${mb(total)} MB`); }
  for (const q of await c.keys()) { const u = q.url; if (!u.startsWith(base)) continue; const p = u.slice(base.length); if (p && !man[p] && !/^logs\//.test(p)) { await c.delete(q); delete have[p]; } } // なくなった物は消す
  try { localStorage.setItem('cb_have', JSON.stringify(have)); } catch (e) {}
  box.set('できました。読み直します', 1, `${need.length} ファイルを取り直しました`, `${mb(total)} MB`); await new Promise(r => setTimeout(r, 400)); }
function updBox() { let d = document.getElementById('updbox'); if (!d) { d = document.createElement('div'); d.id = 'updbox'; document.body.appendChild(d); }
  d.innerHTML = `<div><h3>⟳ アプリを更新しています</h3><p>v${APPV} → v${NEWV || APPV}　変わった物だけ取り直します</p><div class="ub"><i></i></div><div class="un"><span class="u1"></span><span class="u2"></span></div><small class="u3"></small></div>`;
  const q = s => d.querySelector(s);
  return { set(t, f, a, b) { q('p').textContent = `v${APPV} → v${NEWV || APPV}　${t}`; q('.ub i').style.width = Math.round(Math.min(1, f) * 100) + '%'; q('.u1').textContent = a; q('.u2').textContent = b; }, cur(p) { q('.u3').textContent = 'いま：' + p; } }; }
function confirmOK() { return window.confirm('今のゲームは終わります。アプリを更新しますか？'); }
setInterval(appCheck, 10 * 60 * 1000); document.addEventListener('visibilitychange', () => { if (!document.hidden) appCheck(); });
