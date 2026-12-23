// v267：盤の編集（マス・壁・襖障子）。編集した盤はこの端末に保存。「この盤で遊ぶ」を入れると、読みこみのときに盤のデータを差しかえる
// 読みこみ時（engine.js より前）：差しかえ
const MAPDATA_ORIG = {}; for (const k of ['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'f9', 'f10', 'f11', 'f12', 'f13', 'f14', 'f15', 'f16']) if (MAPDATA[k]) MAPDATA_ORIG[k] = { H: JSON.parse(JSON.stringify(MAPDATA[k].H)), G: JSON.parse(JSON.stringify(MAPDATA[k].G)) };
(function () { try { const s = JSON.parse(localStorage.getItem('cb_mapedit') || 'null'); if (s && s.use && s.maps && s.gv === 430) for (const k in s.maps) if (MAPDATA[k] && s.maps[k].H && s.maps[k].H.length === MAPDATA[k].H.length && s.base && s.base[k] === meSig(k)) { MAPDATA[k].H = s.maps[k].H; MAPDATA[k].G = s.maps[k].G; } } catch (e) {} })();

const ME = { fl: 'f1', tab: 'lay', op: .45, area: 'wood', name: '', wall: 'wall', undo: [], st: null, am: 'cut', clip: null, inkw: 6, aundo: [], wm: 'tap', hm: 'one', hexv: true }; // v425：「囲いを塗る」はなくした（いつも1マスずつ） // v419：壁などはマスで見るのがふつう
// v419：前に編集していた階・タブ・道具・大きさ・見ていた所を覚えておいて、次に開いたときにそこから
const ME_UIK = ['fl', 'tab', 'op', 'area', 'wall', 'wm', 'zm', 'am', 'inkw'];
try { const u = JSON.parse(localStorage.getItem('cb_meui') || 'null'); if (u) for (const k of ME_UIK) if (u[k] !== undefined) ME[k] = u[k]; if (u && u.sc) ME.sc = u.sc; ME.hexv = true; if (ME.wm === 'move') ME.wm = 'tap'; } catch (e) {} // v428：直線の表示はなくした（いつもマスで見る）
function meUISave() { try { const bd = $('#mebd'), u = {}; for (const k of ME_UIK) u[k] = ME[k]; if (bd) u.sc = [bd.scrollLeft, bd.scrollTop]; localStorage.setItem('cb_meui', JSON.stringify(u)); } catch (e) {} }
const ME_FLOORS = [['f1', '近江屋 1階', 'b1.jpg', 'f2'], ['f2', '近江屋 2階', 'b2.jpg', 'f1'], ['f3', '桜田門外', 'b3.jpg', null], ['f4', '八木邸', 'b4.jpg', null], ['f5', '先斗町', 'b5.jpg', null], ['f6', '河原町（高瀬川）', 'b6.jpg', null], ['f7', '木屋町', 'b12.jpg?v=426', null], ['f8', '五条大橋', 'b13.jpg', null], ['f9', '荒れ神社', 'b14.jpg', null], ['f10', '島原 角屋', 'b15.jpg', null], ['f11', '寺田屋 一階', 'b9.jpg', 'f13'], ['f12', '油小路', 'b16.jpg', null], ['f13', '寺田屋 二階', 'b10.jpg', 'f11'], ['f14', '池田屋 一階', 'b17.jpg', 'f15'], ['f15', '池田屋 二階', 'b18.jpg', 'f14'], ['f16', '八木邸（新）', 'b19.jpg', null]];
const ME_AREAS = [['tatami', '畳', '#a9cf5e', 1], ['wood', '板の間', '#c98a45', 1], ['doma', '土間', '#b8a98a', 1], ['garden', '庭', '#3f9e8a', 1], ['stairs', '階段', '#9c4f2a', 1], ['neighbor', '入れない', '#555', 0], ['exit', '脱出（番外へ）', '#e8c440', 1]]; // v435：脱出マス（ここに出たら番外へ逃げ切り）
const ME_WALLS = [['wall', '壁', '#ffffff'], ['shoji', '襖・障子', '#3fa0ff'], ['window', '窓', '#b0b4bc'], ['door', '戸', '#ffa040'], ['erase', '消す', '#d0261a']]; // v409：壁は白＋黒ふち（暗い盤でも見える）
const ME_WM = { tap: '<b>さかい目：</b>マスとマスのさかい目をタップすると、そこに置きます。同じ種類のさかい目をもう一度タップすると消え、ちがう種類なら入れ替わります。「消す」はさかい目の線を消します。<br>', draw: '<b>なぞる：</b>盤の上を指でなぞると、始めから終わりまで1本の線を引きます。線は縦か横だけで、斜めにはなりません（「消す」のときは、なぞった線が横切る線をまるごと消します）。<br>', move: '<b>動かす：</b>線のまん中をつかんで引っぱると、線ごと動きます。線の端の○をつかむと、線の向きのまま伸ばす・縮めることができます。指をはなした所に置きます。<br>' };
const ME_COL = Object.fromEntries(ME_AREAS.map(a => [a[0], a[2]]));
function meLoad() { let s = null; try { s = JSON.parse(localStorage.getItem('cb_mapedit') || 'null'); } catch (e) {}
  if (!s || !s.maps) s = { use: false, maps: {} };
  for (const [k] of ME_FLOORS) if (s.maps[k] && MAPDATA_ORIG[k] && (!s.maps[k].H || s.maps[k].H.length !== MAPDATA_ORIG[k].H.length|| s.gv !== 430 || (s.base && s.base[k] !== meSig(k)))) delete s.maps[k]; // v412：マス目が変わる前の編集は使えない // v412：マス目の数や盤の広さが変わった階の古い編集は捨てる
  for (const [k] of ME_FLOORS) if (!s.maps[k] && MAPDATA_ORIG[k]) s.maps[k] = JSON.parse(JSON.stringify(MAPDATA_ORIG[k]));
  s.gv = 430; s.base = s.base || {}; for (const [k] of ME_FLOORS) if (MAPDATA_ORIG[k]) s.base[k] = meSig(k); ME.st = s; }
// v431：盤の編集の保存は、もとにした盤の印（meSig）が変わったら捨てる（盤を作り直したあとに、古い盤が出ないように）
function meSig(k) { const o = MAPDATA_ORIG[k]; let h = (MAPDATA[k] && MAPDATA[k].hex.W) || 0; for (const g of o.G) h = (h * 31 + Math.round(g[1] + g[2] * 7 + g[3] * 13 + g[4] * 17)) % 1000000007; for (const x of o.H) h = (h * 7 + (x[4] ? 1 : 2) + x[0].length) % 1000000007; return h; }
function meSave() { try { localStorage.setItem('cb_mapedit', JSON.stringify(ME.st)); } catch (e) { alert('保存できませんでした（容量）'); } }
function mePush() { ME.undo.push(JSON.stringify(ME.st.maps[ME.fl])); if (ME.undo.length > 60) ME.undo.shift(); }
function showMapEdit() { meLoad(); if (!MAPDATA[ME.fl]) ME.fl = 'f1'; let el = $('#medit'); if (!el) { el = document.createElement('div'); el.id = 'medit'; document.body.appendChild(el); } meDraw();
  if (ME.sc) { const bd = $('#mebd'), sc = ME.sc; ME.sc = null; if (bd) requestAnimationFrame(() => { bd.scrollLeft = sc[0]; bd.scrollTop = sc[1]; }); } }
function meClose() { meUISave(); const el = $('#medit'); if (el) el.remove(); }
const meHex = (x, y, r) => [0, 1, 2, 3, 4, 5].map(k => { const a = (60 * k + 30) * Math.PI / 180; return (x + r * Math.cos(a)).toFixed(1) + ',' + (y + r * Math.sin(a)).toFixed(1); }).join(' ');
function meDraw() {
  const el = $('#medit'), f = ME.st.maps[ME.fl], fd = ME_FLOORS.find(x => x[0] === ME.fl), hx = MAPDATA[ME.fl].hex, R = hx.S;
  const other = fd[3] ? ME_FLOORS.find(x => x[0] === fd[3]) : null;
  let s = `<svg id="mesvg" viewBox="0 0 ${hx.W} ${hx.H}" style="width:${(ME.zm || 1.5) * 100}%;min-width:0"><image id="meimg" href="${meArtGet(ME.fl) || fd[2]}" width="${hx.W}" height="${hx.H}" preserveAspectRatio="none"/>`;
  if (other && ME.op > 0 && ME.tab !== 'art') s += `<image href="${meArtGet(other[0]) || other[2]}" width="${hx.W}" height="${hx.H}" opacity="${ME.op}" preserveAspectRatio="none"/>`;
  for (let i = 0; i < E.N && ME.tab !== 'art'; i++) { const h = f.H[i], x = E.cx(i), y = E.cy(i), tint = ME.tab === 'hex' && h ? ME_COL[h[0]] : null;
    s += `<polygon points="${meHex(x, y, R)}" fill="${tint || 'none'}" fill-opacity="${tint ? ME_TOP : 0}" stroke="#14100b" stroke-opacity=".35" stroke-width=".8"/>`;
    if (ME.tab === 'hex' && h && !h[4]) s += `<path d="M${x - 5} ${y - 5}L${x + 5} ${y + 5}M${x + 5} ${y - 5}L${x - 5} ${y + 5}" stroke="#a3201a" stroke-width="1.6"/>`; }
  if (ME.tab !== 'art' && ME.hexv) s += meEdgeSVG(f.G); // v417：「マス」のタブでも、v421：「重ねて見る」でも // v413：マスで見る（ゲームで効く辺）
  else if (ME.tab !== 'art') for (const g of f.G) { const w = ME_WALLS.find(x => x[0] === g[0]) || ME_WALLS[0];
    const lw = g[0] === 'wall' ? 4.5 : 3.5, L = `x1="${g[1]}" y1="${g[2]}" x2="${g[3]}" y2="${g[4]}" stroke-linecap="round"`;
    s += `<line ${L} stroke="#000" stroke-width="${lw + 2.6}" ${g[0] === 'window' ? 'stroke-dasharray="5 4"' : ''}/><line ${L} stroke="${w[2]}" stroke-width="${lw}" ${g[0] === 'window' ? 'stroke-dasharray="5 4"' : ''}/>`; }
  if (ME.tab === 'wall' && ME.wm === 'move' && !ME.hexv) for (const g of f.G) for (const [x, y] of [[g[1], g[2]], [g[3], g[4]]]) s += `<circle cx="${x}" cy="${y}" r="4.2" fill="#f0c75e" stroke="#000" stroke-width="1.4"/>`; // v410：伸び縮みのつまみ
  s += '<rect id="mesel" fill="none" stroke="#f0c75e" stroke-width="2" stroke-dasharray="6 4" width="0" height="0"/><line id="mehl" stroke="#f0c75e" stroke-width="12" stroke-linecap="round" opacity="0"/><line id="meink" stroke="#14100b" stroke-width="4" stroke-linecap="round" opacity="0"/></svg>';
  const tabs = [['lay', '重ねて見る'], ['hex', 'マス'], ['wall', '壁・襖'], ['art', '絵のつぎはぎ']].map(([k, n]) => `<button class="${ME.tab === k ? 'on' : ''}" onclick="ME.tab='${k}';meDraw()">${n}</button>`).join('');
  let body = '';
  if (ME.tab === 'lay') body = other ? `<div class="mrow">${other[1]}の重ね<input type="range" min="0" max="100" value="${Math.round(ME.op * 100)}" oninput="ME.op=this.value/100;meDraw()">${Math.round(ME.op * 100)}%</div><div class="minfo">上下のずれ：${meMismatch()}</div>` : '<div class="minfo">この盤は1階だけです。</div>';

  if (ME.tab === 'hex') body = `<div class="mpal">${ME_AREAS.map(a => `<button class="${ME.area === a[0] ? 'on' : ''}" style="background:${a[2]};color:${a[0] === 'neighbor' || a[0] === 'stairs' || a[0] === 'garden' ? '#fff' : '#14100b'}" onclick="ME.area='${a[0]}';meDraw()">${a[1]}</button>`).join('')}</div>
    <div class="mrow">部屋の名前<input id="mename" value="${ME.name}" placeholder="なし＝今の名前のまま" oninput="ME.name=this.value"></div>

    <div class="minfo">${false ? '<b>囲いを塗る：</b>線（壁・襖・窓・戸）で囲まれた中のマスを1つタップすると、囲いの中をまとめて塗ります。部屋の名前も、まとめて付きます。' : 'マスをタップするか、指でなぞると変わります。同じ種類のマスをもう一度タップすると消えます（なぞると続けて消せます）。'}${ME.msg ? `<br><b style="color:#a3201a">${ME.msg}</b>` : ''}×は入れないマス。</div>`;
  ME.msg = '';
  if (ME.tab === 'wall') body = `<div class="mpal">${ME_WALLS.map(w => `<button class="${ME.wall === w[0] ? 'on' : ''}" style="border-color:${w[2]}" onclick="ME.wall='${w[0]}';if(ME.wm==='move')ME.wm='tap';meDraw()"><i style="background:${w[2]};box-shadow:0 0 0 1.5px #000"></i>${w[1]}</button>`).join('')}</div>
    <div class="mpal mwm">${[['tap', 'さかい目'], ['draw', 'なぞる']].map(m => `<button class="${ME.wm === m[0] ? 'on' : ''}" onclick="ME.wm='${m[0]}';meDraw()">${m[1]}</button>`).join('')}</div>
    <div class="minfo">${ME_WM[ME.wm] || ''}壁＝通れず見えない　襖・障子＝通れる（開けると1手遅れ）・見えない　窓＝通れず見える　戸＝襖・障子と同じ（開けると1手遅れ）</div>`;
  if (ME.tab === 'art') body = `<div class="mpal">${[['cut', '切り取る'], ['paste', 'はる'], ['ink', '墨の線']].map(m => `<button class="${ME.am === m[0] ? 'on' : ''}" onclick="ME.am='${m[0]}';meDraw()">${m[1]}</button>`).join('')}</div>
    <div class="mrow">切り取った絵 ${ME.clip ? `<img src="${ME.clip.toDataURL('image/png')}" style="max-width:90px;max-height:90px;border:2px solid #c9a24a">` : '（まだない）'}<button onclick="meRot()" ${ME.clip ? '' : 'disabled'}>⟳ 90°</button></div>
    <div class="mrow">墨の線の太さ<input type="range" min="2" max="14" value="${ME.inkw}" oninput="ME.inkw=+this.value">${ME.inkw}</div>
    <div class="minfo">切り取る：盤の上を指でなぞって四角くかこむ。はる：はりたい所をタップ（タップした所が絵のまん中）。墨の線：引きたい所を始めから終わりまでなぞる。<br>直した絵はこの iPad に保存。「この盤で遊ぶ」を入れると、ゲームの盤の絵も直した絵になります。</div>`;
  const sc0 = [$('#mebd'), $('#mepn')].map(x => x ? [x.scrollLeft, x.scrollTop] : null); /* v271：描き直してもスクロールを保つ */
  el.innerHTML = `<div id="mebd"><div class="mefl">${(() => { const fls = ME_FLOORS.filter(x => MAPDATA[x[0]]), fk = Math.max(0, fls.findIndex(x => x[0] === ME.fl)); /* v416：階は◀▶、拡大・縮小・盤を動かす・全体（見本B） */
      return `<button onclick="meFl(-1)">◀ 階</button><button class="on" onclick="mePick()">${fls[fk][1]} ▼</button><button onclick="meFl(1)">階 ▶</button><span class="mesp"></span><button onclick="meZoom(1.25)">＋</button><button onclick="meZoom(0.8)">−</button><button class="${ME.pan ? 'on' : ''}" onclick="ME.pan=!ME.pan;meDraw()">盤を動かす</button><button onclick="meZoom(0)">全体</button>`; })()}</div>${s}</div>
    <div id="mepn"><h2>盤の編集<button class="mx" onclick="meClose()">✕</button></h2><div class="mtabs">${tabs}</div>${body}${ME.tab !== 'lay' ? `<div class="minfo" style="margin-top:4px">盤を動かすときは、2本指でなぞるか、上の「盤を動かす」を入れて1本指でなぞります。</div>` : ''}
    <div class="mbtns"><button onclick="meUndo()">元に戻す</button><button onclick="meReset()">この階を最初に</button></div>
    <div class="mbtns"><button class="${ME.st.use ? 'on' : ''}" onclick="meUse()">${ME.st.use ? '✓ この盤で遊ぶ（入）' : 'この盤で遊ぶ（切）'}</button><button onclick="meOut()">書き出す</button></div>
    <div class="mbtns"><button class="go" onclick="meSend()">Claude に送る</button></div><div id="memsg"></div></div>`;
  [$('#mebd'), $('#mepn')].forEach((x, k) => { if (x && sc0[k]) { x.scrollLeft = sc0[k][0]; x.scrollTop = sc0[k][1]; } }); meUISave();
  const sv = $('#mesvg'); let down = false;
  const pt = ev => { const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(sv.getScreenCTM().inverse()); return [p.x, p.y]; };
  let p0 = null;
  /* v273：iPad で、なぞる・動かす・塗る・切り取るの指で盤が動かないように。盤を動かすのは2本指 */
  const bd = $('#mebd'); let two = null;
  const grab = t => { if (ME.pan) return true; if (ME.tab === 'hex') return true; if (ME.tab === 'art') return ME.am !== 'paste'; if (ME.tab !== 'wall' || ME.wm === 'tap') return false;
    if (ME.wm === 'draw') return true; const p = pt(t); return ME.st.maps[ME.fl].G.some(g => meDist(p, g) < 14); };
  const mid = ts => [(ts[0].clientX + ts[1].clientX) / 2, (ts[0].clientY + ts[1].clientY) / 2];
  sv.addEventListener('touchstart', ev => { if (ev.touches.length >= 2) { ev.preventDefault(); two = mid(ev.touches); down = false; p0 = null; ['#meink', '#mehl'].forEach(q => $(q).setAttribute('opacity', 0)); $('#mesel').setAttribute('width', 0); return; }
    if (grab(ev.touches[0])) ev.preventDefault(); }, { passive: false });
  sv.addEventListener('touchmove', ev => { if (!two || ev.touches.length < 2) return; ev.preventDefault(); const m = mid(ev.touches); bd.scrollLeft -= m[0] - two[0]; bd.scrollTop -= m[1] - two[1]; two = m; }, { passive: false });
  sv.addEventListener('touchend', ev => { if (ev.touches.length < 2) two = null; });
  let pan = null; // v416：「盤を動かす」のときは、1本指で盤を動かすだけ（塗らない・引かない）
  sv.addEventListener('pointerdown', ev => { if (ME.pan && ev.isPrimary && !two) { const bd = $('#mebd'); pan = [ev.clientX, ev.clientY, bd.scrollLeft, bd.scrollTop]; sv.setPointerCapture(ev.pointerId); ev.preventDefault(); return; }
    if (ME.tab === 'lay' || !ev.isPrimary || two) return; down = true; sv.setPointerCapture(ev.pointerId); ev.preventDefault();
    if (ME.tab === 'art') { p0 = pt(ev); if (ME.am === 'paste') { down = false; meArtPaste(...p0); } return; }
    if (ME.tab === 'wall' && ME.wm !== 'tap') { p0 = pt(ev); const l = $('#meink');
      if (ME.wm === 'draw') { const w = ME_WALLS.find(x => x[0] === ME.wall); l.setAttribute('stroke', w[2]); l.setAttribute('stroke-width', ME.wall === 'wall' ? 4.5 : 3.5); if (ME.wall === 'window') l.setAttribute('stroke-dasharray', '5 4'); return; }
      const G = ME.st.maps[ME.fl].G; let bi = -1, bd = 14; G.forEach((g, k) => { const d = meDist(p0, g); if (d < bd) { bd = d; bi = k; } });
      if (bi < 0) { down = false; p0 = null; return; } ME.mv = bi; const g = G[bi], w = ME_WALLS.find(x => x[0] === g[0]) || ME_WALLS[0];
      { const d1 = Math.hypot(p0[0] - g[1], p0[1] - g[2]), d2 = Math.hypot(p0[0] - g[3], p0[1] - g[4]), L = Math.hypot(g[3] - g[1], g[4] - g[2]), r = Math.min(12, L / 3); ME.mvEnd = d1 < r && d1 <= d2 ? 1 : d2 < r ? 2 : 0; } // v410：端の近く＝伸び縮み
      l.setAttribute('stroke', w[2]); l.setAttribute('stroke-width', 4.5); l.setAttribute('stroke-dasharray', '8 5');
      l.setAttribute('x1', g[1]); l.setAttribute('y1', g[2]); l.setAttribute('x2', g[3]); l.setAttribute('y2', g[4]); l.setAttribute('opacity', 1);
      const hl = $('#mehl'); hl.setAttribute('x1', g[1]); hl.setAttribute('y1', g[2]); hl.setAttribute('x2', g[3]); hl.setAttribute('y2', g[4]); hl.setAttribute('opacity', .55); return; }
    if (ME.tab === 'wall') { ME.tp = [ev.clientX, ev.clientY, ...pt(ev)]; return; } /* v274：さかい目は指をはなしたときに置く（盤を動かした指では置かない） */
    mePush(); meAct(...pt(ev), true); });
  sv.addEventListener('pointermove', ev => { if (pan) { const bd = $('#mebd'); bd.scrollLeft = pan[2] - (ev.clientX - pan[0]); bd.scrollTop = pan[3] - (ev.clientY - pan[1]); return; } if (!down) return; if (ME.tab === 'hex') meAct(...pt(ev), false);
    if (ME.tab === 'wall' && p0) { const p = pt(ev), l = $('#meink');
      if (ME.wm === 'draw') { const e = ME.wall === 'erase' ? p : meHV(p0, p); l.setAttribute('x1', p0[0]); l.setAttribute('y1', p0[1]); l.setAttribute('x2', e[0]); l.setAttribute('y2', e[1]); l.setAttribute('opacity', 1); }
      if (ME.wm === 'move' && ME.mvEnd) { const n = meStretch(ME.st.maps[ME.fl].G[ME.mv], ME.mvEnd, p); l.setAttribute('x1', n[1]); l.setAttribute('y1', n[2]); l.setAttribute('x2', n[3]); l.setAttribute('y2', n[4]); }
      else if (ME.wm === 'move') { const g = ME.st.maps[ME.fl].G[ME.mv], dx = p[0] - p0[0], dy = p[1] - p0[1]; l.setAttribute('x1', g[1] + dx); l.setAttribute('y1', g[2] + dy); l.setAttribute('x2', g[3] + dx); l.setAttribute('y2', g[4] + dy); } }
    if (ME.tab === 'art' && p0) { const p = pt(ev);
      if (ME.am === 'cut') { const r = $('#mesel'); r.setAttribute('x', Math.min(p0[0], p[0])); r.setAttribute('y', Math.min(p0[1], p[1])); r.setAttribute('width', Math.abs(p[0] - p0[0])); r.setAttribute('height', Math.abs(p[1] - p0[1])); }
      if (ME.am === 'ink') { const l = $('#meink'); l.setAttribute('x1', p0[0]); l.setAttribute('y1', p0[1]); l.setAttribute('x2', p[0]); l.setAttribute('y2', p[1]); l.setAttribute('stroke-width', ME.inkw / 1.5); l.setAttribute('opacity', 1); } } });
  sv.addEventListener('pointerup', ev => { if (pan) { pan = null; return; } if (!down) return; down = false;
    if (ME.tab === 'art' && p0) { const p = pt(ev); if (ME.am === 'cut') meArtCut(p0, p); if (ME.am === 'ink') meArtInk(p0, p); p0 = null; return; }
    if (ME.tab === 'wall' && p0) { const p = pt(ev), f = ME.st.maps[ME.fl], q = p0; p0 = null; const T = v => +v.toFixed(2);
      if (ME.wm === 'draw') { if (Math.hypot(p[0] - q[0], p[1] - q[1]) < 6) { meDraw(); return; } mePush();
        if (ME.wall === 'erase') f.G = f.G.filter(g => !meX(q, p, [g[1], g[2]], [g[3], g[4]]));
        else { const e = meHV(q, p); f.G.push([ME.wall, T(q[0]), T(q[1]), T(e[0]), T(e[1])]); } }
      if (ME.wm === 'move' && ME.mvEnd) { if (Math.hypot(p[0] - q[0], p[1] - q[1]) >= 2) { mePush(); const n = meStretch(f.G[ME.mv], ME.mvEnd, p); f.G[ME.mv] = [n[0], T(n[1]), T(n[2]), T(n[3]), T(n[4])]; } ME.mvEnd = 0; }
      else if (ME.wm === 'move') { const dx = p[0] - q[0], dy = p[1] - q[1]; if (Math.hypot(dx, dy) >= 2) { mePush(); const g = f.G[ME.mv]; f.G[ME.mv] = [g[0], T(g[1] + dx), T(g[2] + dy), T(g[3] + dx), T(g[4] + dy)]; } }
      meSave(); meDraw(); return; }
    if (ME.tab === 'wall' && ME.tp) { const t = ME.tp; ME.tp = null; if (Math.hypot(ev.clientX - t[0], ev.clientY - t[1]) > 10) return; mePush(); meAct(t[2], t[3], true); }
    meSave(); meDraw(); });
  sv.addEventListener('pointercancel', () => { down = false; ME.tp = null; pan = null; });
}
function meHV(q, p) { return Math.abs(p[0] - q[0]) >= Math.abs(p[1] - q[1]) ? [p[0], q[1]] : [q[0], p[1]]; } // v411：引く線は縦か横だけ（斜めにならない）
// v413：引いた線から、ゲームで効く辺（マスの辺）を出す。重なったら 壁 ＞ 窓 ＞ 襖・障子 ＞ 戸
const ME_TOP = .28; // v423：マスの色はうすく（見本C）
const ME_ECOL = { wall: '#faf0d7', window: '#c8ccd4', shoji: '#46aaff', door: '#ff8c1e' }, ME_ELW = { wall: 2.4, shoji: 3.5, door: 4.5, window: 2 }, // v424：襖・障子と戸は濃く太く（見本A） // v423：壁はプレイ画面と同じ「影と光」
  ME_EPRI = { wall: 4, window: 3, shoji: 2, door: 1 };
function meEdgeSVG(G) { const fi = ME_FLOORS.findIndex(x => x[0] === ME.fl), cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
  const hit = (p1, p2, p3, p4) => cr(p1, p2, p3) * cr(p1, p2, p4) < 0 && cr(p3, p4, p1) * cr(p3, p4, p2) < 0; let s = '', sh = '';
  for (let i = 0; i < E.N; i++) { if (!E.inFl(fi, i)) continue; for (let d = 0; d < 3; d++) { const j = E.NB[i * 6 + d]; if (j < 0 || !E.inFl(fi, j)) continue; const a = [E.cx(i), E.cy(i)], b = [E.cx(j), E.cy(j)];
    let t = null; for (const g of G) if (hit(a, b, [g[1], g[2]], [g[3], g[4]]) && (!t || ME_EPRI[g[0]] > ME_EPRI[t])) t = g[0]; if (!t) continue;
    const q = [-30, 30].map(k => { const r = (d * 60 + k) * Math.PI / 180; return [(a[0] + E.S * Math.cos(r)).toFixed(1), (a[1] + E.S * Math.sin(r)).toFixed(1)]; }), L = `x1="${q[0][0]}" y1="${q[0][1]}" x2="${q[1][0]}" y2="${q[1][1]}" stroke-linecap="round"`;
    sh += `<line ${L}/>`; s += `<line ${L} stroke="${ME_ECOL[t] || ME_ECOL.wall}" stroke-width="${ME_ELW[t] || 2.4}"/>`; } }
  return `<g pointer-events="none"><g stroke="#000" stroke-opacity=".22" stroke-width="12">${sh}</g><g stroke="#000" stroke-opacity=".35" stroke-width="7">${sh}</g>${s}</g>`; }
function meStretch(g, end, p) { const [fx, fy, mx, my] = end === 1 ? [g[3], g[4], g[1], g[2]] : [g[1], g[2], g[3], g[4]], L = Math.hypot(mx - fx, my - fy) || 1, ux = (mx - fx) / L, uy = (my - fy) / L;
  const t = Math.max(4, (p[0] - fx) * ux + (p[1] - fy) * uy), nx = fx + ux * t, ny = fy + uy * t; return end === 1 ? [g[0], nx, ny, g[3], g[4]] : [g[0], g[1], g[2], nx, ny]; }
/* v480：盤の名前を押すと、盤の絵の一覧から選べる（見本A） */
const ME_ORDER = ['f1', 'f2', 'f11', 'f13', 'f14', 'f15', 'f4', 'f16', 'f10', 'f3', 'f5', 'f6', 'f7', 'f8', 'f9', 'f12'];
function mePick() { const old = document.getElementById('mepick'); if (old) { old.remove(); return; }
  const fls = ME_FLOORS.filter(x => MAPDATA[x[0]]).sort((a, b) => (ME_ORDER.indexOf(a[0]) + 99) % 199 - (ME_ORDER.indexOf(b[0]) + 99) % 199), d = document.createElement('div'); d.id = 'mepick';
  d.innerHTML = `<div class="mpt">盤を選ぶ<button onclick="document.getElementById('mepick').remove()">✕</button></div><div class="mpg">${fls.map(f => `<button class="${f[0] === ME.fl ? 'on' : ''}" onclick="meSetFl('${f[0]}')"><i style="background-image:url('${(typeof meArtGet === 'function' && meArtGet(f[0])) || f[2]}')"></i><span>${f[1]}</span></button>`).join('')}</div>`;
  const r = document.getElementById('mebd').getBoundingClientRect(); d.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`; document.body.appendChild(d); }
function meSetFl(k) { const p = document.getElementById('mepick'); if (p) p.remove(); if (k !== ME.fl) { ME.fl = k; ME.undo = []; } meDraw(); }
function meFl(dk) { const fls = ME_FLOORS.filter(x => MAPDATA[x[0]]), n = fls.length, k = Math.max(0, fls.findIndex(x => x[0] === ME.fl)); ME.fl = fls[(k + dk + n) % n][0]; ME.undo = []; meDraw(); }
// v416：拡大・縮小（k＝倍率、0＝全体が見える大きさ）。見ている所のまん中を動かさない
function meZoom(k) { const bd = $('#mebd'), sv = $('#mesvg'); if (!bd || !sv) return; const hx = MAPDATA[ME.fl].hex, fit = Math.min(1, (bd.clientHeight - 56) / bd.clientWidth * hx.W / hx.H);
  const cx = (bd.scrollLeft + bd.clientWidth / 2) / sv.clientWidth, cy = (bd.scrollTop + bd.clientHeight / 2) / sv.clientHeight;
  ME.zm = k ? Math.max(fit, Math.min(6, (ME.zm || 1.5) * k)) : fit; sv.style.width = ME.zm * 100 + '%';
  bd.scrollLeft = cx * sv.clientWidth - bd.clientWidth / 2; bd.scrollTop = cy * sv.clientHeight - bd.clientHeight / 2; }
function meDist(p, g) { const ax = g[1], ay = g[2], bx = g[3], by = g[4], L2 = (bx - ax) ** 2 + (by - ay) ** 2; let t = L2 ? ((p[0] - ax) * (bx - ax) + (p[1] - ay) * (by - ay)) / L2 : 0; t = Math.max(0, Math.min(1, t)); return Math.hypot(p[0] - ax - t * (bx - ax), p[1] - ay - t * (by - ay)); }
let ME_LAST = -1;
function meAct(x, y, first) { const f = ME.st.maps[ME.fl];
  if (ME.tab === 'hex' && ME.hm === 'fill' && false) { if (!first) return; const i = E.hexAt(x, y); if (i < 0) return; const R = meRegion(f, i);
    if (!R) { ME.msg = '囲いが閉じていません（すき間があります）。'; ME.undo.pop(); return; }
    const a = ME_AREAS.find(z => z[0] === ME.area); let n = 0; for (const j of R) { const h = f.H[j] || []; if (h[0] === 'stairs' && a[0] !== 'stairs') continue; n++; f.H[j] = [a[0], ME.name.trim() || (h[0] === a[0] ? h[1] : a[1]), null, null, a[3]]; } ME.msg = `${n}マスを塗りました${n < R.length ? '（階段はそのまま）' : ''}。`; return; }
  if (ME.tab === 'hex') { const i = E.hexAt(x, y); if (i < 0 || (!first && i === ME_LAST)) return; ME_LAST = i; const a = ME_AREAS.find(z => z[0] === ME.area), h = f.H[i] || [];
    const same = x => x && (x[0] === a[0] || (!a[3] && !x[4])); /* v432：「入れない」は、×のマスならどの種類でも同じとみる（かまど・床の間なども） */
    if (first) ME.erase = same(h); /* 同じ種類のマスをもう一度押すと消す（なぞると、そのまま消し続ける） */
    if (ME.erase) { if (!same(h)) return; const o = MAPDATA_ORIG[ME.fl] && MAPDATA_ORIG[ME.fl].H[i]; let nh = o && !same(o) ? o.slice() : null;
      if (!nh) { const cnt = {}; for (let d = 0; d < 6; d++) { const j = E.NB[i * 6 + d], x = j >= 0 && f.H[j]; if (x && !same(x) && x[4]) { const k = x[0] + '|' + x[1]; cnt[k] = (cnt[k] || 0) + 1; } }
        const best = Object.keys(cnt).sort((p, q) => cnt[q] - cnt[p])[0]; nh = best ? [best.split('|')[0], best.split('|')[1], null, null, 1] : (h[0] !== 'neighbor' && h[0] !== 'void' ? [h[0], h[1], null, null, 1] : ['street', '道', null, null, 1]); }
      f.H[i] = nh;
      const pg = $('#mesvg').querySelectorAll('polygon')[i], c = ME_COL[f.H[i][0]]; if (pg) { pg.setAttribute('fill', c || 'none'); pg.setAttribute('fill-opacity', c ? ME_TOP : 0); } return; }
    f.H[i] = [a[0], ME.name.trim() || (h[0] === a[0] ? h[1] : a[1]), null, null, a[3]];
    const pg = $('#mesvg').querySelectorAll('polygon')[i]; if (pg) { pg.setAttribute('fill', a[2]); pg.setAttribute('fill-opacity', ME_TOP); } return; }
  if (ME.tab === 'wall') { const i = E.hexAt(x, y); if (i < 0) return; let best = -1, bd = 1e9;
    for (let d = 0; d < 6; d++) { const j = E.NB[i * 6 + d]; if (j < 0) continue; const dd = Math.hypot(E.cx(j) - x, E.cy(j) - y); if (dd < bd) { bd = dd; best = j; } }
    if (best < 0) return; const A = [E.cx(i), E.cy(i)], B = [E.cx(best), E.cy(best)];
    let cur = null; for (const g of f.G) if (meX(A, B, [g[1], g[2]], [g[3], g[4]]) && (!cur || ME_EPRI[g[0]] > ME_EPRI[cur])) cur = g[0]; // v418：同じ種類をもう一度押すと消す、ちがう種類なら入れ替え
    const put = ME.wall !== 'erase' && cur !== ME.wall;
    // さかい目をまたぐ線は、そこだけ切る（長い壁は前後を残す）
    const G2 = []; for (const g of f.G) { const C = [g[1], g[2]], D = [g[3], g[4]]; if (!E.segX ? false : true) {}
      if (!meX(A, B, C, D)) { G2.push(g); continue; }
      const P = meIP(A, B, C, D), L = Math.hypot(D[0] - C[0], D[1] - C[1]), u = [(D[0] - C[0]) / L, (D[1] - C[1]) / L], gap = 10.5;
      const e1 = [P[0] - u[0] * gap, P[1] - u[1] * gap], s2 = [P[0] + u[0] * gap, P[1] + u[1] * gap];
      if (Math.hypot(e1[0] - C[0], e1[1] - C[1]) > 1 && (e1[0] - C[0]) * u[0] + (e1[1] - C[1]) * u[1] > 0) G2.push([g[0], C[0], C[1], +e1[0].toFixed(2), +e1[1].toFixed(2)]);
      if ((D[0] - s2[0]) * u[0] + (D[1] - s2[1]) * u[1] > 1) G2.push([g[0], +s2[0].toFixed(2), +s2[1].toFixed(2), D[0], D[1]]); }
    if (put) { const M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2], L = Math.hypot(B[0] - A[0], B[1] - A[1]), n = [-(B[1] - A[1]) / L, (B[0] - A[0]) / L], h = MAPDATA[ME.fl].hex.S * .5;
      G2.push([ME.wall, +(M[0] - n[0] * h).toFixed(2), +(M[1] - n[1] * h).toFixed(2), +(M[0] + n[0] * h).toFixed(2), +(M[1] + n[1] * h).toFixed(2)]); }
    f.G = G2; }
}
/* v275：線で囲まれた中のマス（中心どうしを結ぶ線が、どの線も横切らない所をたどる） */
function meRegion(f, i0) { const seen = new Set([i0]), q = [i0];
  while (q.length) { const i = q.shift(); for (let d = 0; d < 6; d++) { const j = E.NB[i * 6 + d]; if (j < 0 || seen.has(j)) continue;
      const a = [E.cx(i), E.cy(i)], b = [E.cx(j), E.cy(j)]; if (f.G.some(g => meX(a, b, [g[1], g[2]], [g[3], g[4]]))) continue;
      seen.add(j); q.push(j); if (seen.size > 160) return null; } }
  return [...seen]; }
function meX(a, b, c, d) { const o = (p, q, r) => (q[0] - p[0]) * (r[1] - p[1]) - (q[1] - p[1]) * (r[0] - p[0]); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; }
function meIP(a, b, c, d) { const r = [b[0] - a[0], b[1] - a[1]], s = [d[0] - c[0], d[1] - c[1]], den = r[0] * s[1] - r[1] * s[0], t = ((c[0] - a[0]) * s[1] - (c[1] - a[1]) * s[0]) / den; return [a[0] + t * r[0], a[1] + t * r[1]]; }
function meMismatch() { const a = ME.st.maps.f1, b = ME.st.maps.f2; if (!a || !b) return '—'; let n = 0;
  for (let i = 0; i < E.N; i++) { const lo = a.H[i], up = b.H[i]; if (lo && up && up[4] && ['tatami', 'wood', 'engawa', 'stairs'].includes(up[0]) && ['garden', 'street'].includes(lo[0])) n++; }
  return n ? `2階の床の下が1階の庭・通りになっているマスが ${n} あります` : 'ありません'; }
function meUndo() { if (ME.tab === 'art') { const a = ME.aundo.pop(); if (!a) return; try { if (a[1]) localStorage.setItem('cb_mapart_' + a[0], a[1]); else localStorage.removeItem('cb_mapart_' + a[0]); } catch (e) {} meDraw(); return; } const u = ME.undo.pop(); if (!u) return; ME.st.maps[ME.fl] = JSON.parse(u); meSave(); meDraw(); }
function meReset() { if (!confirm('この階を、もとの盤にもどしますか？')) return; mePush(); ME.st.maps[ME.fl] = { H: JSON.parse(JSON.stringify(MAPDATA_ORIG[ME.fl].H)), G: JSON.parse(JSON.stringify(MAPDATA_ORIG[ME.fl].G)) }; try { localStorage.removeItem('cb_mapart_' + ME.fl); } catch (e) {} meSave(); meDraw(); }
function meUse() { ME.st.use = !ME.st.use; meSave(); if (confirm(ME.st.use ? '編集した盤で遊びます。アプリを読みこみ直しますか？' : 'もとの盤にもどします。アプリを読みこみ直しますか？')) location.reload(); else meDraw(); }
function meOut() { dlFile(`kiriai_map_${lgStamp()}.json`, JSON.stringify(ME.st.maps), 'application/json'); }
async function meSend() { const m = $('#memsg'); if (!lgTok()) { m.textContent = 'トークンが入っていません（ログの画面で入れてください）'; return; }
  try { m.textContent = '送っています…'; const dir = `logs/${lgStamp()}_v${APPV}_map/`; await lgPut(dir + 'map.json', lgB64(JSON.stringify(ME.st.maps)));
    for (const [k] of ME_FLOORS) { const a = meArtGet(k); if (a) { m.textContent = `送っています…（${k} の絵）`; await lgPut(dir + k + '.jpg', a.split(',')[1]); } }
    await lgPut(dir + 'log.txt', lgB64(`盤の編集 v${APPV} ${new Date().toLocaleString()}\n`)); m.textContent = '送りました。「盤を見て」と伝えてください。'; sysLog('操作', '盤の編集を送った ' + dir); }
  catch (e) { m.textContent = '送れませんでした：' + e.message; } }

// ---- 絵のつぎはぎ：盤の絵を切り取って、ほかの所にはる・墨の線を引く。絵は端末に保存（cb_mapart_f1 など） ----
function meArtGet(fl) { try { return localStorage.getItem('cb_mapart_' + fl); } catch (e) { return null; } }
function meArtSrc(idx) { try { const s = JSON.parse(localStorage.getItem('cb_mapedit') || 'null'); if (!s || !s.use) return null; return meArtGet(['f1', 'f2', 'f3', 'f4', 'f5', 'f6', 'f7', 'f8', 'f9', 'f10', 'f11', 'f12', 'f13', 'f14', 'f15', 'f16'][idx]); } catch (e) { return null; } }
function meCanvas(cb) { const fd = ME_FLOORS.find(x => x[0] === ME.fl), im = new Image(); im.onload = () => { const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; c.getContext('2d').drawImage(im, 0, 0); cb(c); }; im.src = meArtGet(ME.fl) || fd[2]; }
const meK = c => c.width / MAPDATA[ME.fl].hex.W;
function meArtPut(c) { const prev = meArtGet(ME.fl); ME.aundo.push([ME.fl, prev]); if (ME.aundo.length > 8) ME.aundo.shift();
  try { localStorage.setItem('cb_mapart_' + ME.fl, c.toDataURL('image/jpeg', .86)); } catch (e) { alert('絵を保存できませんでした（容量）'); } meDraw(); }
function meArtCut(a, b) { meCanvas(c => { const k = meK(c), x = Math.min(a[0], b[0]) * k, y = Math.min(a[1], b[1]) * k, w = Math.abs(b[0] - a[0]) * k, h = Math.abs(b[1] - a[1]) * k; if (w < 4 || h < 4) return;
  const d = document.createElement('canvas'); d.width = w; d.height = h; d.getContext('2d').drawImage(c, x, y, w, h, 0, 0, w, h); ME.clip = d; ME.am = 'paste'; meDraw(); }); }
function meArtPaste(x, y) { if (!ME.clip) return; meCanvas(c => { const k = meK(c); c.getContext('2d').drawImage(ME.clip, x * k - ME.clip.width / 2, y * k - ME.clip.height / 2); meArtPut(c); }); }
function meArtInk(a, b) { meCanvas(c => { const k = meK(c), g = c.getContext('2d'); g.strokeStyle = '#14100b'; g.lineWidth = ME.inkw; g.lineCap = 'round'; g.beginPath(); g.moveTo(a[0] * k, a[1] * k); g.lineTo(b[0] * k, b[1] * k); g.stroke(); meArtPut(c); }); }
function meRot() { if (!ME.clip) return; const s = ME.clip, d = document.createElement('canvas'); d.width = s.height; d.height = s.width; const g = d.getContext('2d'); g.translate(d.width / 2, d.height / 2); g.rotate(Math.PI / 2); g.drawImage(s, -s.width / 2, -s.height / 2); ME.clip = d; meDraw(); }
