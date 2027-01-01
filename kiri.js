// 盤の動き（v945・ダルマさん 2027-01-01 19:54〜19:57・見本イ。v946 で本間精一郎暗殺・賭場改めにも）：夜の盤の霧をゆっくり流し、提灯と行灯の灯りを小さくゆらす。設定の「盤の動き」で止められる（止めると b23.jpg のまま）
// 作り：盤の SVG の後ろに、霧のない絵（b23k.jpg）と小さなキャンバス（4分の1・1秒に20コマ）を敷く。駒・印・暗さの決まりには触らない。SVG の中で動かさないのは、iPad で重くなるため
// 灯りを動かしたら LAMP・ANDON も直す（tools/roji_plan.py の LAMP・ANDON・yomichi.py の HL と同じ場所）
const KIRI = (() => {
  const P_LAMP = [[201.6, 261.0, 0, 209], [201.6, 822.1, 0, 209], [201.6, 1411.8, 0, 209], [201.6, 1663.7, 0, 209], [544.5, 340.0, 538, 640], [544.5, 837.9, 538, 640], [544.5, 1211.7, 538, 640], [544.5, 1523.8, 538, 640], [632.5, 136.9, 538, 640], [632.5, 230.2, 538, 640], [632.5, 1071.8, 538, 640], [632.5, 1476.4, 538, 640]],
    P_ANDON = [[862.7, 27.8, 723.6, 21.1, 876.2, 161.7], [412.9, 338.5, 304.6, 206.8, 425.0, 353.5], [862.7, 494.9, 723.6, 363.3, 872.5, 503.9], [279.0, 680.7, 272.3, 673.2, 421.2, 849.9], [413.7, 1117.7, 272.3, 921.4, 423.4, 1128.2], [861.9, 868.7, 756.6, 737.1, 872.5, 876.2], [862.7, 1274.1, 722.0, 1079.3, 872.5, 1284.6], [849.9, 1460.6, 650.6, 1451.6, 872.5, 1628.4], [292.6, 1295.2, 254.2, 1267.3, 333.2, 1410.2, 34], [292.6, 1389.9, 254.2, 1267.3, 333.2, 1410.2, 34], [795.8, 37.6, 723.6, 21.1, 876.2, 161.7, 34], [795.8, 150.4, 723.6, 21.1, 876.2, 161.7, 34]];
  // 盤の絵の名 → 出し方。k＝敷く絵（霧のない絵）・m＝霧の出る所・f＝霧の濃さ2枚分。still＝「盤の動き なし」でも、もやは止めたまま出す（b23.jpg は、もやが絵に入っているので要らない）
  // L＝提灯［x,y, 光の届く左,右］・A＝行灯［x,y, 部屋の左,上,右,下, 光の広さ］（盤の座標）
  const SET = {
    'b23.jpg': { k: 'b23k.jpg', m: 'parts/kiri_m.png', f: [.5, .42], L: [[139.5, 118.9], [240.3, 118.9], [139.5, 1275.6], [247.5, 1275.6], [702.9, 655.2], [44.1, 499.3], [657.9, 885.9], [341.1, 1216.3]], A: [[101.7, 62.8, 49.5, 0, 265.5, 106.4], [402.3, 84.6, 265.5, 0, 427.5, 106.4], [384.3, 549.2, 355.5, 418.2, 499.5, 574.1], [474.3, 754.9, 283.5, 730.0, 499.5, 823.5]] },
    'b5h.jpg': { k: 'b5h.jpg', m: 'parts/kiri_m5.png', f: [.165, .14], still: 1, L: P_LAMP, A: P_ANDON }, // 本間精一郎暗殺（v946・見本う）
    'b5t.jpg': { k: 'b5t.jpg', m: 'parts/kiri_m5.png', f: [.165, .14], still: 1, L: P_LAMP, A: P_ANDON.slice(1) } }; // 賭場改め（v946）：座敷の行灯は消えている。ろうそく2本だけ
  const SC = 1.6, TW = 416, TH = 292, FPS = 20, H = .6; // キャンバスの1点＝盤の 1.6
  let on = true, box = null, cv = null, cx = null, im = null, ready = 0, cur = null, S = null, pat = null, raf = 0, last = 0, hold = null; try { on = localStorage.getItem('cb_ugoki') !== '0'; } catch (e) {}
  const KF = [[0, .45], [.09, .8], [.17, .5], [.31, 1], [.38, .3], [.44, .75], [.63, .55], [.71, .95], [.8, .15], [.88, .7], [1, .45]];
  const fl = (t, k, u) => { const p = ((t + k * 1.37) / u) % 1; let i = 1; while (KF[i][0] < p) i++; const [a, x] = KF[i - 1], [b, y] = KF[i]; return H * (x + (y - x) * (p - a) / (b - a)); }; // 灯りのゆらぎ
  const src = () => { const mi = document.querySelector('#board image.mapimg'); return mi && mi.getAttribute('href'); };
  const want = () => { if (typeof G === 'undefined' || !G || !G.st) return null; const k = src(), q = SET[k]; return q && (on || q.still) ? k : null; }; // 編集した盤では出さない
  function load(k) { if (cur === k) return; drop(); cur = k; S = SET[k]; ready = 0; im = {}; for (const [n, u] of [['b', S.k], ['m', S.m], ['f1', 'parts/kiri1.png'], ['f2', 'parts/kiri2.png']]) { const i = im[n] = new Image(); i.onload = () => { if (cur === k && im[n] === i) { ready++; sync(); } }; i.src = u; } }
  function drop() { off(); box = cv = cx = pat = hold = null; }
  function build() { box = document.createElement('div'); box.id = 'kiri'; cv = document.createElement('canvas'); cv.width = im.m.naturalWidth; cv.height = im.m.naturalHeight; cx = cv.getContext('2d'); pat = [im.f1, im.f2].map(i => cx.createPattern(i, 'repeat')); box.append(im.b, cv); }
  function off() { if (box) box.remove(); const mi = document.querySelector('#board image.mapimg'); if (mi) mi.style.display = ''; if (raf) cancelAnimationFrame(raf); raf = 0; }
  // 盤の絵とぴったり重ねる（拡大・欄の開け閉め・斬り合いの窓で盤が動くので、毎コマ見る）
  function place() { const bw = document.getElementById('boardwrap'), sv = document.getElementById('board'); if (!sv) return false; const a = bw.getBoundingClientRect(), r = sv.getBoundingClientRect(); if (!r.width) return false; if (box.parentNode !== bw) bw.insertBefore(box, sv);
    const k = [r.left - a.left + bw.scrollLeft, r.top - a.top + bw.scrollTop, r.width, r.height].map(v => Math.round(v * 100) / 100).join(); if (k !== hold) { hold = k; const [x, y, w, h] = k.split(','); box.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; } return true; }
  function glow(x, y, r, st, a) { const g = cx.createRadialGradient(x, y, 0, x, y, r); for (const [o, c, q] of st) g.addColorStop(o, `rgba(${c},${(q * a).toFixed(3)})`); cx.fillStyle = g; }
  function draw(t) { const W = cv.width, HH = cv.height; cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalCompositeOperation = 'source-over'; cx.clearRect(0, 0, W, HH);
    for (const [p, a, x, y] of [[pat[0], S.f[0], t / 90 % 1 * TW, 0], [pat[1], S.f[1], (1 - t / 120 % 1) * TW, t / 120 % 1 * TH]]) { cx.globalAlpha = a; cx.fillStyle = p; cx.setTransform(1, 0, 0, 1, x - TW, y - TH); cx.fillRect(TW - x, TH - y, W, HH); } // 霧
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; const A = S.L.map((p, i) => fl(t, i, 3.1 + i % 8 * .47));
    S.L.forEach(([x, y, l, r], i) => { x /= SC; y /= SC; l = l == null ? x - 44 : l / SC; r = r == null ? x + 44 : r / SC; glow(x, y, 44, [[0, '255,170,80', .62], [.64, '240,140,60', .25], [1, '240,140,60', 0]], A[i]); cx.fillRect(l, y - 44, r - l, 88); }); // 提灯のまわり
    cx.globalCompositeOperation = 'destination-in'; cx.drawImage(im.m, 0, 0); cx.globalCompositeOperation = 'source-over'; // 家の中・屋根には出さない
    S.L.forEach(([x, y], i) => { x /= SC; y /= SC; glow(x, y, 9.2, [[0, '255,240,180', .85], [.7, '255,240,180', 0]], A[i]); cx.fillRect(x - 10, y - 10, 20, 20); });
    S.A.forEach(([x, y, a, b, c, d, r], i) => { glow(x / SC, y / SC, r || 71, [[0, '255,190,100', .5], [1, '255,190,100', 0]], fl(t, i + 5, 4.3 + i % 5 * .7)); cx.fillRect(a / SC, b / SC, (c - a) / SC, (d - b) / SC); }); }
  const shot = () => draw(on ? performance.now() / 1000 : 20); // 動きなしのときは、いつも同じ1枚
  function tick(now) { raf = 0; if (want() !== cur || ready < 4) return sync(); if (place() && on && now - last >= 1000 / FPS - 4) { last = now; draw(now / 1000); } raf = requestAnimationFrame(tick); }
  function sync() { const k = want(); if (!k) { if (box && box.parentNode || raf) off(); return; } load(k); if (ready < 4) return; if (!box) build(); const mi = document.querySelector('#board image.mapimg'); if (place() && mi.style.display !== 'none') { shot(); mi.style.display = 'none'; } if (!raf) raf = requestAnimationFrame(tick); }
  const mark = () => document.querySelectorAll('[data-ugoki]').forEach(b => b.classList.toggle('on', (b.dataset.ugoki === '1') === on));
  return { sync, mark, set(v) { on = !!v; try { localStorage.setItem('cb_ugoki', on ? '1' : '0'); } catch (e) {} mark(); sync(); if (raf && !on) shot(); }, get on() { return on; }, get live() { return !!raf; } };
})();
