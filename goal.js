// v672（ダルマさん 2026-12-24：下のバーに、カッコよく）：勝ち負けの条件と「あと何人」を、下のバーのまん中にいつも出す（バーが縦のときや、空きが足りないときは盤の下の段）。決まりのもとは engine.js の checkOver
// 1つの条件：{ who:'菅野' }＝その人が倒れる ／ { team:側, n:倒れた数, m:いる数, nm:組の名 } ／ { go:'三浦が逃げ切る', n, m }
// v820（ダルマさん 2026-12-28 20:47）：密書を見つけたら、だれが持っているかを金の札で出す。守る側には出さない
function snGoal(st) { const S = st.sn, g = typeof G !== 'undefined' && G && G.st === st ? G : null, F = g && g.playFrame && g.playFrame.sn, by = F ? F.by : S.by, op = F && F.op ? F.op : S.box.map(b => b.op), chip = t => `<span class="gsho">密書 ${t}</span>`;
  if (g && g.me !== 'tosa') return '密書を持ち出される';
  return by != null ? chip(st.units[by].short) + ((k => k ? S.door + 'の戸へ' : '開いた戸は？')((F && F.kd || S.kd || {}).tosa)) : S.at ? chip('落ちた') + '拾って外へ' : ((F && F.bk || S.bk)[0] ? `密書は${S.box[0].nm}` : '密書を探す（候補は2部屋）'); }
// v835：三人の用心棒。金がだれの手にあるか
function wnGoal(st) { const g = typeof G !== 'undefined' && G && G.st === st ? G : null, S = g && typeof wnNow === 'function' ? wnNow() : st.wn; if (S.q) return '金を木戸の外へ（いまは用心棒の手に）'; if (S.by != null && st.units[S.by].side === 'tosa') return `金を木戸の外へ（いまは${st.units[S.by].short}の手に）`; return S.by != null ? `金は${st.units[S.by].short}の手に。木戸の外へ` : S.at != null ? '落ちた金を木戸の外へ' : '金を木戸の外へ'; }
function goalsOf(st) { const U = st.units, k = st.kind, S = sd => U.filter(u => u.side === sd), dn = (sd, f) => S(sd).filter(u => u.out && !u.esc && (!f || f(u))).length, nm = u => u.short || u.name;
  const T = (sd, m, name, n) => ({ team: sd, n: n == null ? dn(sd) : n, m, nm: name }), all = (sd, name) => S(sd).length === 1 ? { who: nm(S(sd)[0]) } : T(sd, S(sd).length, name), W = u => ({ who: nm(u) }), G = (go, n, m) => ({ go, n, m });
  if (k === 'duel') return { tosa: [all('mima', '西の組')], mima: [all('tosa', '東の組')] };
  if (k === 'brawl') return { tosa: [all('mima', '新選組')], mima: [all('tosa', '浪人')] };
  if (k === 'sakurada') return { tosa: [W(U.find(u => u.kago))], mima: [G('駕籠が桜田門へ'), all('tosa', '浪士')] };
  if (k === 'honma') return { tosa: [G('本間が脱出'), T('mima', 2, '刺客')], mima: [W(U[0])] };
  if (k === 'sumiya') return { tosa: [G('丹波屋が脱出'), T('mima', 2, '新選組')], mima: [W(U[0]), T('tosa', 3, '志士', dn('tosa', u => !u.merchant))] };
  if (k === 'aratame') return { tosa: [{ who: '永倉と斎藤の2人' }, G('新選組がただの客を斬り倒す')], mima: [{ who: '長州の間者みな' }] }; // v861
  if (k === 'hikeshi') return { tosa: [G('新吉が桟橋へ'), W(U.find(u => u.short === '新蔵'))], mima: [W(U.find(u => u.short === '辰五郎')), W(U.find(u => u.short === '新吉'))] };
  if (k === 'sannin') return { tosa: [W(U.find(u => u.short === '黒岩')), T('mima', 4, '浪人'), G('30巡守る')], mima: [G(wnGoal(st)), T('tosa', 2, '用心棒')] }; // v790・v835
  if (k === 'kadowakashi') return { tosa: [G('お蝶を外へ'), W(U.find(u => u.short === '新蔵'))], mima: [W(U[0]), T('tosa', 2, '戸面と母屋木', dn('tosa', u => u !== U[0]))] };
  if (k === 'karakuri') { const n = sd => dn(sd, u => !u.yt); return { tosa: [{ go: '大和屋と鍵を北の端へ', lo: '両方を北へ運ばれる' }, W(U[4]), T('mima', 3, '浪士', n('mima'))], mima: [{ go: '大和屋と鍵を南の端へ', lo: '両方を南へ運ばれる' }, W(U[0]), T('tosa', 3, '用心棒', n('tosa'))] }; } // v870
  if (k === 'keigo') return { tosa: [G('勝が宿に着く'), { who: '浪人みな' }], mima: [W(U[0]), G('36巡たつ')] }; // v921：浪人の人数は出さない
  if (k === 'dochu') return { tosa: [G('豪商が伏見へ'), W(U.find(u => u.short === '黒岩'))], mima: [{ who: '大和屋' }, T('tosa', 2, '用心棒', dn('tosa', u => u.yojinbo)), G('30巡たつ')] }; // v788・v906
  if (k === 'rikishi') return { tosa: [T('mima', 4, '力士', dn('mima'))], mima: [W(U[0]), T('tosa', 2, '浪士組', dn('tosa'))] };
  if (k === 'shinobi') return { tosa: [G(snGoal(st))], mima: [T('tosa', 4, '用心棒の側'), G('30巡たつ')] };
  if (k === 'futatsu') { const C = { go: '提灯を掛け替える', lo: '掛け替えられる' }; return { tosa: [W(U.find(u => u.short === '小鉄')), C], mima: [W(U.find(u => u.short === '新蔵')), C] }; } // v825
  if (k === 'serizawa') { const g = typeof G !== 'undefined' && G && G.st === st ? G : null, K = g && g.playFrame && g.playFrame.kn || st.kane, t = K.by != null ? `金箱は${U[K.by].short}の手に。通りの端へ` : K.got ? '落ちた金箱を通りの端へ' : '蔵の金箱を通りの端へ'; return { tosa: [W(U.find(u => u.short === '芹沢')), G('30巡守る')], mima: [{ go: t, lo: t.replace('へ', 'へ運ばれる') }] }; } // v891
  if (k === 'oshigari') return { tosa: [G('金を誓願寺へ'), T('mima', 3, '店の側')], mima: [W(U.find(u => u.short === '黒岩')), all('tosa', '浪士')] }; // v777
  if (k === 'sanjo') return { tosa: [W(U.find(u => u.short === '井上')), T('mima', 3, '新選組')], mima: [W(U[0]), T('tosa', 3, '肥後の浪士')] };
  if (k === 'hanaya') return { tosa: [G('三浦が脱出'), T('mima', 3, '海援隊')], mima: [W(U[0])] };
  if (k === 'teradaya') return { tosa: [G('龍馬が脱出'), T('mima', 4, '捕り方')], mima: [W(U[0])] };
  if (k === 'abura') return { tosa: [G('脱出', S('tosa').filter(u => u.esc).length, st.need), T('mima', 3, '新選組')], mima: [T('tosa', S('tosa').length - st.need + 1, '御陵衛士')] };
  if (k === 'ikedaya') return { tosa: [G('脱出', S('tosa').filter(u => u.esc).length, st.need), T('mima', 3, '新選組')], mima: [T('tosa', S('tosa').length - st.need + 1, '志士')] };
  if (k === 'yagi' || k === 'yagi2') return { tosa: [G('芹沢が門へ'), T('mima', 2, '刺客')], mima: [W(U[0])] };
  return { tosa: [G('龍馬が脱出'), all('mima', '見廻組')], mima: [W(U[0])] }; }
function goalHTML(st, me, short) { // short＝狭いバー用の短い言い方（v704）
  const g = goalsOf(st), op = me === 'tosa' ? 'mima' : 'tosa';
  const pips = c => c.m > 1 ? `<span class="gp">${Array.from({ length: c.m }, (_, i) => `<i class="${i < c.n ? 'on' : ''}"></i>`).join('')}</span>` : '';
  const one = (c, win) => { const left = c.m - c.n, hot = c.m > 1 && left === 1 ? ' hot' : '';
    const t = c.who ? `${c.who}${win ? 'を倒す' : 'が倒れる'}` : c.go ? (c.m > 1 ? `あと<b>${left}</b>人${c.go}` : !win && c.lo || c.go) : short ? `あと<b>${left}</b>人` : win ? `あと<b>${left}</b>人倒す` : `あと<b>${left}</b>人やられる`;
    return `<span class="gc${hot}">${t}${pips(c)}</span>`; };
  const row = (cs, win) => `<div class="gr ${win ? 'gw' : 'gl'}"><em>${win ? '勝' : '負'}</em>${cs.map(c => one(c, win)).join('<u>／</u>')}</div>`;
  const L = st.ch && typeof chLamp === 'function' ? (() => { const C = typeof G !== 'undefined' && G && G.st === st ? chNow(st) : st.ch, one2 = (sd, nm) => { const n = C[sd] || 0, own = n < 2; return `<svg viewBox="-3 -9 50 88">${chLamp(own ? nm : sd === 'tosa' ? '鉄' : '名', n !== 1, (sd === 'mima') === own, true)}</svg>`; }; return `<div class="gch">${one2('tosa', '名')}${one2('mima', '鉄')}</div>`; })() : ''; // v825：両家の提灯
  return row(g[me], true) + row(g[op], false) + L; }
function fitGoal(d, f, min) { const over = () => [...d.children].some(x => x.scrollWidth > x.clientWidth + 1), dn = to => { while (f > to && over()) d.style.fontSize = (f -= .5) + 'px'; }; d.classList.remove('nopip'); d.style.fontSize = f + 'px'; dn(Math.max(min, 12.5)); if (over()) d.classList.add('nopip'); dn(min); return !over(); } // 字を少し縮め、だめなら菱形の印を消し、さらに縮める
// v939（見本ア）：計画中の知らせ（G.barHint）が出ている間は、勝ち負けの帯と入れ替わる。押すと勝ち負けに戻り、知らせの文が変わるとまた出る。入らないときは字を小さくし、それでもだめなら「前の巡　間に合わず」の枠を引っこめる。縦の画面では、盤の下の端の帯に出す
const hintOn = () => G && G.phase === 'plan' && G.st && !G.st.over && G.barHint && G.barHint !== G.hintOff;
function hintTap(ev) { if (ev) ev.stopPropagation(); G.hintOff = G.barHint; try { fitLate(); } catch (e) {} drawGoal(); }
function drawHint(d, up, fb) { d.className = 'goalbar bhint'; d.innerHTML = `<p>${G.barHint}</p>`; d.setAttribute('onclick', 'hintTap(event)'); const p = d.firstChild;
  const fit = (max, H) => { for (let f = max; f >= 10; f -= .5) { p.style.fontSize = f + 'px'; if (p.scrollHeight <= H + 1 && p.scrollWidth <= p.clientWidth + 1) return true; } return false; };
  if (up && fb.clientWidth > fb.clientHeight * 3) { const late = fb.querySelector('.latebar'); d.classList.add('inbar'); fb.insertBefore(d, up); const go = () => { d.style.display = 'none'; const q = d.previousElementSibling, v = q && getComputedStyle(q).display === 'none' ? q.previousElementSibling : q, gap = up.getBoundingClientRect().left - (v ? v.getBoundingClientRect().right : fb.getBoundingClientRect().left); d.style.display = ''; if (gap < 240) return false; d.style.width = gap - 14 + 'px'; return fit(15, 46); };
    if (go()) return true; if (late) { late.style.display = 'none'; if (go()) return true; late.style.display = ''; } d.classList.remove('inbar'); d.remove(); d.style.width = ''; }
  p.style.fontSize = '13px'; return false; }
function drawGoal() { document.querySelectorAll('.goalbar').forEach(x => x.remove()); const bw = $('#boardwrap'), gm = $('#game'), fb = $('#floors'), ti = $('#title');
  if (ti && getComputedStyle(ti).display !== 'none') return; // v694（ログ 2026-12-25 19:43）：題の画面では出さない（メニューにかぶっていた）
  if (!(G && G.st && !G.st.over && gm && gm.style.display !== 'none') || document.body.classList.contains('jon')) return;
  const d = document.createElement('div'); d.className = 'goalbar'; d.innerHTML = goalHTML(G.st, G.me); d.setAttribute('onclick', "typeof showScen==='function'&&showScen()");
  const up = fb && fb.querySelector('.barend'), hn = hintOn(); if (hn && drawHint(d, up, fb)) return; if (!hn && up && fb.clientWidth > fb.clientHeight * 3) { const q = up.previousElementSibling, gap = up.getBoundingClientRect().left - (q ? q.getBoundingClientRect().right : fb.getBoundingClientRect().left);
    if (gap >= 240) { d.classList.add('inbar'); fb.insertBefore(d, up); d.style.width = gap - 14 + 'px'; if (fitGoal(d, 16, 11)) return; d.classList.add('tight'); d.innerHTML = goalHTML(G.st, G.me, true); if (fitGoal(d, 14, 9.5)) return; /* v704（ログ 2026-12-25 23:32「バーの中では？」）：入らなければ、短い言い方にしてバーに収める */ d.innerHTML = goalHTML(G.st, G.me); d.classList.remove('tight'); d.classList.remove('inbar'); d.remove(); d.style.width = ''; } }
  document.body.appendChild(d); d.classList.add('strip'); if (!hn) d.removeAttribute('onclick'); const r = bw.getBoundingClientRect(), p = $('#panel'), q = p && !document.body.classList.contains('pclosed') ? p.getBoundingClientRect() : null;
  const right = q && q.width && q.left > r.left + 100 && q.top < r.bottom - 40 && q.height > r.height * .6 ? Math.min(r.right, q.left) : r.right, bottom = q && q.width && q.top > r.top + 80 && q.width > r.width * .8 ? Math.min(r.bottom, q.top) : r.bottom;
  d.style.left = r.left + 'px'; d.style.width = right - r.left + 'px'; d.style.bottom = innerHeight - bottom + 'px'; if (hn) return; if (!fitGoal(d, 14, 11.5)) { d.classList.add('gtwo'); fitGoal(d, 14, 10.5); } }
{ const _r = render; render = function () { _r(); try { drawGoal(); } catch (e) {} }; }
if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', () => setTimeout(() => { try { fitLate(); drawGoal(); } catch (e) {} }, 30)); // v682：字が後から届くと、幅が合わず端が切れていた
window.addEventListener('resize', () => setTimeout(() => { try { fitLate(); drawGoal(); } catch (e) {} }, 60));
{ const _p = typeof jSide === 'function' ? jSide : null; if (_p) jSide = function (on) { _p(on); try { drawGoal(); } catch (e) {} }; }
{ const _t = typeof showTitle === 'function' ? showTitle : null; if (_t) showTitle = function () { _t(); document.querySelectorAll('.goalbar').forEach(x => x.remove()); }; } // v694（ログ 2026-12-25 19:43）：題へ戻ったら帯を消す

// v820（ダルマさん 2026-12-28 20:24「ウ」）：忍び込みの段（静か › 怪しむ › 騒ぎ）を盤の上に出し、騒ぎになった時に1回、大きく知らせる
const alWhy = (who, w, me) => !w ? `${who}が大声を上げた。` : `<em>${who}が${w[0]}巡目に${w[1] === '' ? '、倒れた仲間' : w[1] || '用心棒'}に気づき、${me ? '声を止められなかった' : '大声を上げた'}</em><br>`; // v879：騒ぎになった理由（ダルマさん 2026-12-30 14:33「実施」）
function drawAl() { const st = typeof G !== 'undefined' && G && G.st, gm = $('#game'), S = st && st.sn; let d = $('#almeter');
  const ti = $('#title'), onTitle = !!ti && getComputedStyle(ti).display !== 'none'; if (onTitle) { for (const i of ['#almeter', '#alsplash', '#boxsplash']) { const q = $(i); if (q) q.remove(); } return; } // v824（ログ 2026-12-28 22:45）：題の画面に、段の札が残っていた
  if (!S || st.over || !gm || gm.style.display === 'none' || document.body.classList.contains('jon')) { if (d) d.remove(); if (!S || st.over) { for (const i of ['#alsplash', '#boxsplash']) { const q = $(i); if (q) q.remove(); } } return; }
  const F = (G.playFrame && G.playFrame.sn) || S, al = F.al, me = G.me === 'tosa', saw = al < 2 && (G.playFrame ? !!F.saw : st.units.some(u => u.side === 'mima' && !u.out && u.saw > 0));
  const t = al === 2 ? (me ? '灯がともった。みなが追ってくる' : '忍び込んだ者を討て') : saw ? (me ? '見つかった。3手目に声が上がる' : '3手目に声を上げる') : al === 1 ? (me ? '物音に気づいて、見に来る' : '物音がした') : (me ? 'まだ気づかれていない' : '変わったことはない');
  if (!d) { d = document.createElement('div'); d.id = 'almeter'; document.body.appendChild(d); } d.className = 'al' + (saw ? 2 : al); d.innerHTML = ['静か', '怪しむ', '騒ぎ'].map((x, k) => `<span class="${k === (saw ? 1 : al) ? 'on' : ''}">${x}</span>`).join('<u>›</u>') + `<small>${t}</small>`;
  const r = $('#boardwrap').getBoundingClientRect(); d.style.left = r.left + r.width / 2 + 'px'; d.style.top = r.top + 8 + 'px';
  // 帯（文箱・戸の灯り・助っ人）。盤の幅に出す
  const pn = $('#panel'), pr = pn && !document.body.classList.contains('pclosed') ? pn.getBoundingClientRect() : null, RR = pr && pr.width && pr.left > r.left + 100 && pr.height > r.height * .6 ? Math.min(r.right, pr.left) : r.right;
  const band = (cls, t, p) => { const q = $('#boxsplash') || document.body.appendChild(document.createElement('div')); clearTimeout(drawAl.t); q.id = 'boxsplash'; q.className = cls; q.onclick = () => q.remove(); q.innerHTML = `<b>${t}</b><p>${p}</p>`; Object.assign(q.style, { left: r.left + 'px', width: RR - r.left + 'px', top: r.top + r.height * .14 + 'px' }); drawAl.t = setTimeout(() => q.remove(), 6000); };
  const kd = (F.kd || S.kd || {})[G.me] || 0, ok = G.kdS, nw = G.snSd === st.seed; G.kdS = kd; G.snSd = st.seed;
  // 文箱の当たり・はずれ（ダルマさん 2026-12-28 20:40「ア」）。守る側には知らせない
  if (me) { const op = F.op || S.box.map(b => b.op ? 1 : 0), n = op.reduce((a, b) => a + b, 0), by = F.by, bk = (F.bk || S.bk).slice(), o = nw && G.boxS; G.boxS = { op, n, by, bk };
    if (o) { const k = op.findIndex((x, i) => x && !o.op[i]), hit = by != null && o.by == null, nb = bk.findIndex((x, i) => x && !o.bk[i] && !op[i]);
      if (hit) band('hit', n > o.n ? '密書を見つけた！' : '密書を拾った！', `${st.units[by].short}が持った。${kd ? `${S.door}の戸から外へ` : '戸が1つだけ開いた。灯りのともった戸を探せ'}`);
      else if (nb >= 0) { const r = E.snCand(S)[0].findIndex(c => c.fl === S.box[nb].fl && c.i === S.box[nb].i); (F.pk || S.pk)[0][r] ? band('hit', '文箱があった！', `${S.box[nb].nm}の隅。すぐそばで「探す」を置く`) : band('', 'ここにはない', `文箱は、もう片方の${S.box[nb].nm}にある`); }; }
    const h = F.help || 0, oh = G.helpS; G.helpS = h; if (nw && oh != null && h > oh) { if (h === 1) band('oen', 'お蝶が助けに来た！', '仲居部屋から出てきた。次の巡から動かせる'); else band('oen', '小鉄の子分が飛び出した！', `${S.got ? S.door + 'の戸から' : '台所の土間から'}出てきた。次の巡から動かせる`); } }
  if (nw && kd && !ok) { if (me) kd === S.door ? band('hit', `${kd}の戸に灯り！`, '小鉄の子分が閂を外した。ここから出られる') : band('', `${kd}の戸は暗い`, `閉まっている。開いているのは${S.door}の戸だ`); else band('hit', `${S.door}の戸に灯り！`, '閂が外れている。ここから逃げる気だ'); }
  if (al < 2) G.alS = 1; else if (G.alS) { G.alS = 0; const q = $('#alsplash') || document.body.appendChild(document.createElement('div')), who = F.who || S.who || '見張り'; q.id = 'alsplash'; q.onclick = () => q.remove(); q.innerHTML = `<b>騒ぎになった！</b><p>${alWhy(who, F.why || S.why, me)}${me ? '灯がともり、見張りがみな追ってくる。<br>3巡見つからなければ静まる。それまでは、声を立てさせずに倒すことはできない' : '灯がともり、仲間のみなが知った'}</p><i>押すと閉じる</i>`; Object.assign(q.style, { left: r.left + 'px', width: r.width + 'px', top: r.top + r.height * .3 + 'px' }); setTimeout(() => q.remove(), 6000); } }
{ const _r = render; render = function () { _r(); try { drawAl(); } catch (e) {} }; }
window.addEventListener('resize', () => setTimeout(() => { try { drawAl(); } catch (e) {} }, 80));
{ const _p = typeof jSide === 'function' ? jSide : null; if (_p) jSide = function (on) { _p(on); try { drawAl(); } catch (e) {} }; }
{ const ti = $('#title'); if (ti && window.MutationObserver) new MutationObserver(() => { try { drawAl(); } catch (e) {} }).observe(ti, { attributes: true, attributeFilter: ['style', 'class'] }); } // 題の画面との行き来で、出し直す・消す

// v825（ダルマさん 2026-12-28 23:39「ア」）：二つの一家の提灯が変わったときの帯
function drawCh() { const st = typeof G !== 'undefined' && G && G.st, gm = $('#game'), ti = $('#title'), off = !st || !st.ch || st.over || !gm || gm.style.display === 'none' || (ti && getComputedStyle(ti).display !== 'none') || document.body.classList.contains('jon'), q0 = $('#chsplash');
  if (!st || !st.ch) { if (q0) q0.remove(); return; } if (off) { if (q0) q0.remove(); return; }
  const C = chNow(st), o = G.chS; G.chS = Object.assign({ sd: st.seed }, C); if (!o || o.sd !== st.seed || st.turn === 1) return; const NM = { tosa: '名張屋', mima: '会津小鉄' }, me = G.me, op = me === 'tosa' ? 'mima' : 'tosa', M = [];
  if (C[op] === 1 && !o[op]) M.push([`${NM[op]}の灯を消した！`, '次の巡の終わりまで守りきれば、提灯を掛け替えて勝ち', '']);
  if (C[me] === 1 && !o[me]) M.push([`${NM[me]}の灯が消えた！`, '次の巡の終わりまでに陣地へ戻らなければ、掛け替えられて負け', 'bad']);
  if (!C[me] && o[me] === 1) M.push(['灯を守った！', `${NM[me]}の提灯に、また灯がともった`, '']); if (!C[op] && o[op] === 1) M.push([`${NM[op]}の灯が、またともった`, '敵が陣地へ戻った', '']);
  if (!M.length) return; const r = $('#boardwrap').getBoundingClientRect(), q = q0 || document.body.appendChild(document.createElement('div')); clearTimeout(drawCh.t); q.id = 'chsplash'; q.className = M.some(m => m[2]) ? 'bad' : ''; q.onclick = () => q.remove(); q.innerHTML = M.map(m => `<b>${m[0]}</b><p>${m[1]}</p>`).join('');
  const pn = $('#panel'), pr = pn && !document.body.classList.contains('pclosed') ? pn.getBoundingClientRect() : null, R = pr && pr.width && pr.left > r.left + 100 && pr.height > r.height * .6 ? Math.min(r.right, pr.left) : r.right;
  Object.assign(q.style, { left: r.left + 'px', width: R - r.left + 'px', top: r.top + 20 + 'px' }); drawCh.t = setTimeout(() => q.remove(), 6000); }
{ const _r = render; render = function () { _r(); try { drawCh(); } catch (e) {} }; }
{ const ti = $('#title'); if (ti && window.MutationObserver) new MutationObserver(() => { try { drawCh(); } catch (e) {} }).observe(ti, { attributes: true, attributeFilter: ['style', 'class'] }); }

// ---- v835：罠の帯（ダルマさん 2026-12-29・見本「かかった時」）。どちらの側にも出す ----
const WN_SND = { dobu: 'ガツン！', nawa: 'ひゅっ！', yuka: 'バキッ！', nezu: 'バチン！', maki: 'ガラガラ！', to: 'バターン！' };
function drawWn() { const st = typeof G !== 'undefined' && G && G.st, f = st && st.wn && G.playFrame, ti = $('#title'); if (!st || !st.wn || (ti && getComputedStyle(ti).display !== 'none')) { const q = $('#wnsplash'); if (q) q.remove(); return; } if (!f || f === drawWn.f) return; drawWn.f = f;
  const W = (f.ev || []).filter(e => e.d && ['wana', 'kin', 'kin0'].includes(e.d.type) && !(typeof moveHid === 'function' && moveHid(e))); if (!W.length) return; G.undo = null; undoSync(); /* 罠の場所が分かったあとは、決定を取り消せない */ const w = W.find(e => e.d.type === 'wana'), foe = w && w.d.u != null ? st.units[w.d.u].side !== G.me : true, kin = !w && W[0], me = G.me === 'tosa';
  const [t, bad] = w ? [w.d.u == null ? 'ガラガラ…' : WN_SND[w.d.k], !foe] : kin.d.type === 'kin' && st.units[kin.d.u].side === 'tosa' && !st.kane ? [me ? '金を取り返した！' : '金を取り返された！', !me] : kin.d.type === 'kin' ? [me ? (st.kane ? '金箱を奪われた！' : '金を奪われた！') : st.kane ? '金箱を奪った！' : '金を見つけた！', me] : [st.kane ? '金箱が落ちた！' : '金が落ちた！', !me];
  const r = $('#boardwrap').getBoundingClientRect(), pn = $('#panel'), pr = pn && !document.body.classList.contains('pclosed') ? pn.getBoundingClientRect() : null, R = pr && pr.width && pr.left > r.left + 100 && pr.height > r.height * .6 ? Math.min(r.right, pr.left) : r.right, q = $('#wnsplash') || document.body.appendChild(document.createElement('div')); clearTimeout(drawWn.t); q.id = 'wnsplash'; q.className = bad ? 'bad' : ''; q.onclick = () => q.remove();
  q.innerHTML = `<b>${t}</b>` + (w ? W.filter(e => e.d.type === 'wana') : [kin]).map(e => `<p>${e.t}</p>`).join(''); Object.assign(q.style, { left: r.left + 'px', width: R - r.left + 'px', top: r.top + r.height * .1 + 'px' }); drawWn.t = setTimeout(() => q.remove(), 5000);
  const at = (w || kin).d.i; if (at != null) setTimeout(() => { try { const bw = $('#boardwrap'), sv = $('#board'), c = new DOMPoint(E.cx(at), E.cy(at)).matrixTransform(sv.getScreenCTM()), b = bw.getBoundingClientRect(); bw.scrollBy({ left: c.x - (b.left + R) / 2, top: c.y - b.top - b.height * .6, behavior: 'smooth' }); } catch (e) {} }, 60); /* かかった所を、帯の下に見せる */ }
{ const _r = render; render = function () { _r(); try { drawWn(); } catch (e) {} }; }
{ const ti = $('#title'); if (ti && window.MutationObserver) new MutationObserver(() => { try { drawWn(); } catch (e) {} }).observe(ti, { attributes: true, attributeFilter: ['style', 'class'] }); }
