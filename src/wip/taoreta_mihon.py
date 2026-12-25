e=open('engine.js').read()
a="    switch (a.c) {\n      case 'open': {"
assert e.count(a)==1
e=e.replace("    const i0 = n.i;\n"+a,"""    const i0 = n.i, body0 = (f, j) => st.units.some(v => v !== u && v.out && !v.esc && v.fl === f && v.i === j);
"""+a)
a="    if (!c) return null; n.lagT = []; n.pre = pre; n.dn = pre + (a.c === 'open' ? 0 : door);"
assert e.count(a)==1
e=e.replace(a,"    if (!c) return null; let bd = 0; if (n.i !== i0 && MOVES.includes(a.c) && body0(n.fl, n.i)) bd = 1; n.lagT = []; n.pre = pre + bd; n.bd = bd; if (bd) { n.lag = (n.lag || 0) + 1; n.lagT.push('倒'); } n.dn = pre + (a.c === 'open' ? 0 : door);")
open('/tmp/engine_t.js','w').write(e)
s=open('app.js').read()
def r(a,b):
  global s
  assert s.count(a)==1,(s.count(a),a[:70]); s=s.replace(a,b)
r("cells.push('戸'); for","cells.push(lagTOf(u, plan)[j][q] === '倒' ? '跨' : '戸'); for")
s=s.replace("t !== '遅' && t !== '戸' ?","!'遅戸跨'.includes(t) ?").replace("t === '遅' || t === '戸' ?","'遅戸跨'.includes(t || '×') ?")
r('<div class="slot delay">戸を<br>開ける</div>','<div class="slot delay">${lagT[j][q] === \'倒\' ? \'人を<br>またぐ\' : \'戸を<br>開ける\'}</div>')
r("  for (const u of st.units) { const v = view(u.id); if (v.esc || !onFl","  for (const u of [...st.units].sort((a, b) => (view(b.id).out ? 1 : 0) - (view(a.id).out ? 1 : 0))) { const v = view(u.id); if (v.esc || !onFl")
r("function counterSVG(u, view, opts = {}) {\n","""// 倒れた人（伏せた姿。上から見た絵）
function lieFig(u, view) { const c = COLOR[u.side], ink = '#14100b', limb = (d, w) => `<path d="${d}" stroke="${ink}" stroke-width="${w + 1.6}" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="${d}" stroke="${w > 4 ? '#3c3a3a' : '#d9b48c'}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<g transform="translate(${E.cx(view.i)} ${E.cy(view.i)})" class="unit" data-id="${u.id}"><circle r="17" fill="#000" fill-opacity="0"/><g transform="rotate(${E.FA(view.dir) + 180})"><path d="M-13 -5 C-6 -13 9 -11 14 -3 C17 5 6 12 -5 10 C-13 9 -17 1 -13 -5Z" fill="#7a1712" opacity=".55"/>`
    + limb('M-4 -2.6 L-11 -5 L-17.5 -3.4', 5) + limb('M-4 2.6 L-11 3.4 L-17 7', 5) + limb('M7 -5 L10 -10.5 L16 -11.5', 3) + limb('M7 5 L8 11.5 L13 13.5', 3)
    + `<path d="M-6 -5.6 C-2 -7.4 6 -7.8 9 -6 L9 6 C6 7.8 -2 7.4 -6 5.6Z" fill="${c}" stroke="${ink}" stroke-width="1"/><path d="M-5 -5.6 L-5 5.6" stroke="#efe2c2" stroke-width="1.6"/><circle cx="13.2" cy="0" r="4.4" fill="#d9b48c" stroke="${ink}" stroke-width=".9"/><path d="M13.6 -4.4 A4.4 4.4 0 1 0 13.6 4.4 A6 6 0 0 1 13.6 -4.4Z" fill="${ink}"/><path d="M12 0 L16.4 0" stroke="${ink}" stroke-width="1.7" stroke-linecap="round"/></g>`
    + (opts0(u, view) ? '' : `<g transform="translate(0 1)"><rect x="-15" y="-5" width="30" height="9.6" rx="2.2" fill="#2b2622" fill-opacity=".92" stroke="#8a8078" stroke-width=".7"/><text y="2.6" text-anchor="middle" font-size="7.6" font-weight="700" fill="#e6dccb">${u.short || u.name}</text></g>`) + '</g>'; }
const opts0 = (u, v) => G.st.units.some(w => !w.out && w.fl === v.fl && w.i === v.i);
function counterSVG(u, view, opts = {}) {
  if (view.out && window.DV === 3) return lieFig(u, view);
  if (view.out && window.DV === 2 && opts0(u, view)) { window.DV = 0; const q = counterSVG(u, view, opts); window.DV = 2; return `<g transform="translate(9 9)">${q}</g>`; }
""")
r("  s += planTop;\n","""  if (window.DV) for (const v of st.units) if (v.out && !v.esc && v.fl === fl && window.DV === 1 && opts0(v, v)) s += `<g transform="translate(${E.cx(v.i) + 13} ${E.cy(v.i) + 13})" pointer-events="none"><circle r="6.6" fill="#8a8a8a" stroke="#14100b" stroke-width="1.2"/><text y="2.8" text-anchor="middle" font-size="8" font-weight="900" fill="#a3201a">倒</text></g>`;
  s += planTop;
""")
open('/tmp/app_t.js','w').write(s)
