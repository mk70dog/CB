'use strict';
// システムログと不具合の報告（GitHub の mk70dog/CB の reports 枝へ送る。Claude が読んで不具合を調べる）
// ・ログ：操作・通信・エラー・各ターンの解決を端末に最大600件ためる（localStorage kiriaiLog）。
// ・報告：ログ＋端末の様子＋今のゲームの状態（同じ場面を Claude が開ける）を reports/日時_v版.txt に送る。
//   鍵は sumo などと同じ「GitHub の鍵」（同じ github.io なので gsmTok を共用）。書けない鍵のときは非公開の Gist に送る。
const APPV = 3; // 版の番号（version.json と合わせる）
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
{ const sp = startPlay; startPlay = function (res) { try { sysLog('解決', `T${G.st.turn - 1 >= 1 ? G.st.turn - 1 : G.st.turn}\n` + res.frames.flatMap(f => f.ev).map(e => `${e.seg} ${e.t}`).join('\n') + (G.st.over ? `\n終わり：${G.st.over.why}` : '')); } catch (e) {} return sp.apply(this, arguments); }; }

const lgTok = () => { try { return localStorage.getItem('gsmTok') || ''; } catch (e) { return ''; } };
function lgStamp() { const d = new Date(), p = n => ('0' + n).slice(-2); return d.getFullYear() + p(d.getMonth() + 1) + p(d.getDate()) + '-' + p(d.getHours()) + p(d.getMinutes()) + p(d.getSeconds()); }
function lgB64(str) { const b = new TextEncoder().encode(str); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(s); }
const lgH = () => ({ Authorization: 'Bearer ' + lgTok(), Accept: 'application/vnd.github+json', 'Content-Type': 'application/json' });
function sysReport(note) {
  const p = n => ('0' + n).slice(-2), f = t => { const d = new Date(t); return `${p(d.getMonth() + 1)}/${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}:${p(d.getSeconds())}`; };
  let L = []; try { L = JSON.parse(localStorage.getItem(LOGK) || '[]'); } catch (e) {}
  const g = typeof G !== 'undefined' && G ? `場面：${G.phase} T${G.st.turn} 自分=${G.me} 階=${G.floor + 1} 選択=${G.sel} ${G.net ? '通信対戦 ' + (NET.room || '') : 'AI対戦'}${G.st.over ? ' 終わり=' + G.st.over.why : ''}` : '場面：タイトル';
  return [`斬合 不具合の報告 v${APPV}　${new Date().toLocaleString('ja-JP')}`, `メモ：${note || '（なし）'}`, `端末：${navigator.userAgent}`, `画面：${innerWidth}x${innerHeight} 向き=${innerWidth > innerHeight ? '横' : '縦'}`, g, '', '--- ログ（新しいものが下）---', ...L.map(([t, k, m]) => `${f(t)} [${k}] ${m}`)].join('\n');
}
function sysSave() { try { if (typeof G === 'undefined' || !G) return ''; return JSON.stringify({ v: APPV, me: G.me, floor: G.floor, plans: G.plans, react: G.react, st: G.st }, (k, v) => v instanceof Set ? [...v] : v); } catch (e) { return '（保存データを作れません：' + e.message + '）'; } }
async function lgRepoPut(path, text) {
  const u = `https://api.github.com/repos/${LGR.owner}/${LGR.repo}/contents/${path}`, body = JSON.stringify({ message: '不具合の報告 ' + path, content: lgB64(text), branch: LGR.br });
  let r = await fetch(u, { method: 'PUT', headers: lgH(), body });
  if (r.status === 404 || r.status === 422) { // 枝がない → main から作る
    const m = await fetch(`https://api.github.com/repos/${LGR.owner}/${LGR.repo}/git/ref/heads/main`, { headers: lgH(), cache: 'no-store' });
    if (m.ok) { const sha = (await m.json()).object.sha; const c = await fetch(`https://api.github.com/repos/${LGR.owner}/${LGR.repo}/git/refs`, { method: 'POST', headers: lgH(), body: JSON.stringify({ ref: 'refs/heads/' + LGR.br, sha }) });
      if (c.ok || c.status === 422) r = await fetch(u, { method: 'PUT', headers: lgH(), body }); } }
  return r;
}
async function lgGist(files) {
  let id = ''; try { id = localStorage.getItem('kiriaiRepGist') || ''; } catch (e) {} const w = {}; for (const k in files) w[k] = { content: files[k] };
  if (id) { const r = await fetch('https://api.github.com/gists/' + id, { method: 'PATCH', headers: lgH(), body: JSON.stringify({ files: w }) }); if (r.ok) return id; }
  const r = await fetch('https://api.github.com/gists', { method: 'POST', headers: lgH(), body: JSON.stringify({ description: '斬合 不具合の報告', public: false, files: w }) });
  if (!r.ok) throw new Error('GitHub に送れませんでした（' + r.status + '）'); id = (await r.json()).id; try { localStorage.setItem('kiriaiRepGist', id); } catch (e) {} return id;
}
async function sysSendGH() {
  const t = $('#reptok'); if (t && t.value.trim()) { try { localStorage.setItem('gsmTok', t.value.trim()); } catch (e) {} }
  const out = $('#repmsg'); if (!lgTok()) { out.textContent = 'GitHub の鍵がありません。下の欄に鍵を入れてから送ってください。'; return; }
  const name = lgStamp() + '_v' + APPV, rep = sysReport($('#repnote').value), sv = $('#repsave').checked ? sysSave() : '';
  out.textContent = 'GitHub に送っています…';
  try { const r = await lgRepoPut('reports/' + name + '.txt', rep);
    if (r.ok) { if (sv) await lgRepoPut('reports/' + name + '_save.json', sv); sysLog('操作', 'GitHub に送った ' + name); out.textContent = `「${name}」を送りました。Claude のチャットで「ログを見て」と伝えてください。`; return; }
    if (![401, 403, 404].includes(r.status)) throw new Error('GitHub に送れませんでした（' + r.status + '）');
    const f = {}; f[name + '.txt'] = rep; if (sv) f[name + '_save.json'] = sv; await lgGist(f); sysLog('操作', 'Gist に送った ' + name);
    out.textContent = `「${name}」を非公開の Gist（いつも同じ置き場所）に送りました。Claude のチャットで「ログを見て」と伝えてください。`;
  } catch (e) { out.textContent = '送れませんでした：' + (e.message || e) + '。「記録をコピー」で貼り付けても大丈夫です。'; }
}
function sysCopy() { const t = sysReport($('#repnote').value); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => { $('#repmsg').textContent = 'コピーしました。チャットに貼り付けてください。'; }, () => { const a = $('#reptext'); a.style.display = ''; a.value = t; a.select(); $('#repmsg').textContent = '下の記録を全部選んでコピーしてください。'; }); }
function showReport() {
  let d = $('#report'); if (!d) { d = document.createElement('div'); d.id = 'report'; d.onclick = e => { if (e.target === d) d.style.display = 'none'; }; document.body.appendChild(d); }
  d.innerHTML = `<div><h3>不具合の報告</h3><p style="font-size:14px">操作の記録（ログ）と今の場面を GitHub に送ります。送ったら Claude に「ログを見て」と伝えてください。</p>
    <textarea id="repnote" placeholder="何が起きたか（ひとこと。なくても大丈夫）" rows="3"></textarea>
    <label style="font-size:14px"><input type="checkbox" id="repsave" checked> 今のゲームの状態もいっしょに送る（同じ場面を Claude が開けます）</label>
    <div class="row" style="gap:8px;margin-top:8px"><button class="big go" style="flex:1" onclick="sysSendGH()">GitHub に送る</button><button class="big" style="flex:1" onclick="sysCopy()">記録をコピー</button></div>
    <div id="repmsg" style="font-size:14px;margin:8px 0;color:#a3201a"></div>
    ${lgTok() ? '<p style="font-size:12px;opacity:.7">GitHub の鍵：入っています（ほかのアプリと共用）</p>' : '<input id="reptok" type="password" placeholder="GitHub の鍵（ghp_… または github_pat_…）" style="width:100%;font-size:15px;padding:8px;box-sizing:border-box">'}
    <textarea id="reptext" rows="8" style="display:none;width:100%"></textarea>
    <button class="big" onclick="$('#report').style.display='none'">閉じる</button></div>`;
  d.style.display = '';
}
