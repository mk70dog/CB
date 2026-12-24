// v672（ダルマさん 2026-12-24：イ、下段に、カッコよく）：勝ち負けの条件と「あと何人」を、盤の下の段にいつも出す。決まりのもとは engine.js の checkOver
// 1つの条件：{ who:'菅野' }＝その人が倒れる ／ { team:側, n:倒れた数, m:いる数, nm:組の名 } ／ { go:'三浦が逃げ切る', n, m }
function goalsOf(st) { const U = st.units, k = st.kind, S = sd => U.filter(u => u.side === sd), dn = (sd, f) => S(sd).filter(u => u.out && !u.esc && (!f || f(u))).length, nm = u => u.short || u.name;
  const T = (sd, m, name, n) => ({ team: sd, n: n == null ? dn(sd) : n, m, nm: name }), all = (sd, name) => S(sd).length === 1 ? { who: nm(S(sd)[0]) } : T(sd, S(sd).length, name), W = u => ({ who: nm(u) }), G = (go, n, m) => ({ go, n, m });
  if (k === 'duel') return { tosa: [all('mima', '西の組')], mima: [all('tosa', '東の組')] };
  if (k === 'brawl') return { tosa: [all('mima', '新選組')], mima: [all('tosa', '浪人')] };
  if (k === 'sakurada') return { tosa: [W(U.find(u => u.kago))], mima: [G('駕籠が桜田門に入る'), all('tosa', '浪士')] };
  if (k === 'honma') return { tosa: [G('本間が南の端へ逃げる'), T('mima', 2, '刺客')], mima: [W(U[0])] };
  if (k === 'sumiya') return { tosa: [G('丹波屋が裏木戸から逃げる'), T('mima', 2, '新選組')], mima: [W(U[0]), T('tosa', 2, '志士', dn('tosa', u => !u.merchant))] };
  if (k === 'sanjo') return { tosa: [W(U.find(u => u.short === '井上')), T('mima', 3, '新選組')], mima: [W(U[0]), T('tosa', 3, '肥後の浪士')] };
  if (k === 'hanaya') return { tosa: [G('三浦が通りの端へ逃げる'), T('mima', 3, '海援隊')], mima: [W(U[0])] };
  if (k === 'ikedaya') return { tosa: [G('志士が通りの端へ逃げる', S('tosa').filter(u => u.esc).length, st.need), T('mima', 3, '新選組')], mima: [T('tosa', S('tosa').length - st.need + 1, '志士')] };
  if (k === 'yagi' || k === 'yagi2') return { tosa: [G('芹沢が門から逃げる'), T('mima', 2, '刺客')], mima: [W(U[0])] };
  return { tosa: [G('龍馬が外へ逃げ切る'), all('mima', '見廻組')], mima: [W(U[0])] }; }
function goalHTML(st, me) { const g = goalsOf(st), op = me === 'tosa' ? 'mima' : 'tosa';
  const pips = c => c.m > 1 ? `<span class="gp">${Array.from({ length: c.m }, (_, i) => `<i class="${i < c.n ? 'on' : ''}"></i>`).join('')}</span>` : '';
  const one = (c, win) => { const left = c.m - c.n, hot = c.m > 1 && left === 1 ? ' hot' : '';
    const t = c.who ? `${c.who}${win ? 'を倒す' : 'が倒れる'}` : c.go ? c.go + (c.m > 1 ? `　あと<b>${left}</b>人` : '') : win ? `あと<b>${left}</b>人倒す` : `あと<b>${left}</b>人やられる`;
    return `<span class="gc${hot}">${t}${pips(c)}</span>`; };
  const row = (cs, win) => `<div class="gr ${win ? 'gw' : 'gl'}"><em>${win ? '勝' : '負'}</em>${cs.map(c => one(c, win)).join('<u>／</u>')}</div>`;
  return row(g[me], true) + row(g[op], false); }
function drawGoal() { let d = document.getElementById('goalbar'); const bw = document.getElementById('boardwrap'), gm = document.getElementById('game');
  const show = G && G.st && !G.st.over && gm && gm.style.display !== 'none' && !document.body.classList.contains('jon');
  if (!show) { if (d) d.style.display = 'none'; return; }
  if (!d) { d = document.createElement('div'); d.id = 'goalbar'; document.body.appendChild(d); }
  d.innerHTML = goalHTML(G.st, G.me); d.style.display = ''; const r = bw.getBoundingClientRect(), p = document.getElementById('panel'), q = p && !document.body.classList.contains('pclosed') ? p.getBoundingClientRect() : null;
  const right = q && q.width && q.left > r.left + 100 && q.top < r.bottom - 40 && q.height > r.height * .6 ? Math.min(r.right, q.left) : r.right, bottom = q && q.width && q.top > r.top + 80 && q.width > r.width * .8 ? Math.min(r.bottom, q.top) : r.bottom;
  d.style.left = r.left + 'px'; d.style.width = right - r.left + 'px'; d.style.bottom = innerHeight - bottom + 'px';
  d.classList.remove('gtwo'); const over = () => d.scrollWidth > d.clientWidth + 1 || [...d.children].some(x => x.scrollWidth > x.clientWidth + 1); let f = 15; d.style.fontSize = f + 'px'; while (f > 12 && over()) d.style.fontSize = --f + 'px'; if (over()) { d.classList.add('gtwo'); d.style.fontSize = '13px'; } } // 入りきらないときは字を小さく、それでもだめなら2段に
{ const _r = render; render = function () { _r(); try { drawGoal(); } catch (e) {} }; }
{ const _p = typeof jSide === 'function' ? jSide : null; if (_p) jSide = function (on) { _p(on); try { drawGoal(); } catch (e) {} }; }
