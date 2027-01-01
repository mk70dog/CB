// 盤の動き（v945・ダルマさん 2027-01-01 19:54〜19:57・見本イ）：路地の盤の霧をゆっくり流し、提灯と行灯の灯りを小さくゆらす。設定の「盤の動き」で止められる（止めると b23.jpg のまま）
// 作り：盤の SVG の後ろに、霧のない絵（b23k.jpg）と小さなキャンバス（4分の1・1秒に20コマ）を敷く。駒・印・暗さの決まりには触らない。SVG の中で動かさないのは、iPad で重くなるため
// 灯りを動かしたら LAMP・ANDON も直す（tools/roji_plan.py の LAMP・ANDON・yomichi.py の HL と同じ場所）
const KIRI = (() => {
  const LAMP = [[139.5, 118.9], [240.3, 118.9], [139.5, 1275.6], [247.5, 1275.6], [702.9, 655.2], [44.1, 499.3], [657.9, 885.9], [341.1, 1216.3]], ANDON = [[101.7, 62.8, 49.5, 0, 265.5, 106.4], [402.3, 84.6, 265.5, 0, 427.5, 106.4], [384.3, 549.2, 355.5, 418.2, 499.5, 574.1], [474.3, 754.9, 283.5, 730.0, 499.5, 823.5]]; // 提灯［x,y］・行灯［x,y, 部屋の左,上,右,下］（盤の座標）
  const SC = 1.6, TW = 416, TH = 292, FPS = 20, H = .6; // キャンバスの1点＝盤の 1.6
  let on = true, box = null, cv = null, cx = null, im = null, ready = 0, pat = null, raf = 0, last = 0, hold = null; try { on = localStorage.getItem('cb_ugoki') !== '0'; } catch (e) {}
  const KF = [[0, .45], [.09, .8], [.17, .5], [.31, 1], [.38, .3], [.44, .75], [.63, .55], [.71, .95], [.8, .15], [.88, .7], [1, .45]];
  const fl = (t, k, u) => { const p = ((t + k * 1.37) / u) % 1; let i = 1; while (KF[i][0] < p) i++; const [a, x] = KF[i - 1], [b, y] = KF[i]; return H * (x + (y - x) * (p - a) / (b - a)); }; // 灯りのゆらぎ
  const src = () => { const mi = document.querySelector('#board image.mapimg'); return mi && mi.getAttribute('href'); };
  const want = () => on && typeof G !== 'undefined' && G && G.st && G.floor === 20 && src() === 'b23.jpg'; // 編集した盤では動かさない
  function load() { if (im) return; im = {}; for (const [k, s] of [['b', 'b23k.jpg'], ['m', 'parts/kiri_m.png'], ['f1', 'parts/kiri1.png'], ['f2', 'parts/kiri2.png']]) { const i = im[k] = new Image(); i.onload = () => { ready++; sync(); }; i.onerror = () => { ready = -9; }; i.src = s; } }
  function build() { box = document.createElement('div'); box.id = 'kiri'; cv = document.createElement('canvas'); cv.width = im.m.naturalWidth; cv.height = im.m.naturalHeight; cx = cv.getContext('2d'); pat = [im.f1, im.f2].map(i => cx.createPattern(i, 'repeat')); box.append(im.b, cv); }
  function off() { if (box) box.remove(); const mi = document.querySelector('#board image.mapimg'); if (mi) mi.style.display = ''; if (raf) cancelAnimationFrame(raf); raf = 0; }
  // 盤の絵とぴったり重ねる（拡大・欄の開け閉め・斬り合いの窓で盤が動くので、毎コマ見る）
  function place() { const bw = document.getElementById('boardwrap'), sv = document.getElementById('board'); if (!sv) return false; const a = bw.getBoundingClientRect(), r = sv.getBoundingClientRect(); if (!r.width) return false; if (box.parentNode !== bw) bw.insertBefore(box, sv);
    const k = [r.left - a.left + bw.scrollLeft, r.top - a.top + bw.scrollTop, r.width, r.height].map(v => Math.round(v * 100) / 100).join(); if (k !== hold) { hold = k; const [x, y, w, h] = k.split(','); box.style.cssText = `left:${x}px;top:${y}px;width:${w}px;height:${h}px`; } return true; }
  function glow(x, y, r, st, a) { const g = cx.createRadialGradient(x, y, 0, x, y, r); for (const [o, c, q] of st) g.addColorStop(o, `rgba(${c},${(q * a).toFixed(3)})`); cx.fillStyle = g; }
  function draw(t) { const W = cv.width, HH = cv.height; cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalCompositeOperation = 'source-over'; cx.clearRect(0, 0, W, HH);
    for (const [p, a, x, y] of [[pat[0], .5, t / 90 % 1 * TW, 0], [pat[1], .42, (1 - t / 120 % 1) * TW, t / 120 % 1 * TH]]) { cx.globalAlpha = a; cx.fillStyle = p; cx.setTransform(1, 0, 0, 1, x - TW, y - TH); cx.fillRect(TW - x, TH - y, W, HH); } // 霧
    cx.setTransform(1, 0, 0, 1, 0, 0); cx.globalAlpha = 1; const A = LAMP.map((p, i) => fl(t, i, 3.1 + i * .47));
    LAMP.forEach(([x, y], i) => { x /= SC; y /= SC; glow(x, y, 44, [[0, '255,170,80', .62], [.64, '240,140,60', .25], [1, '240,140,60', 0]], A[i]); cx.fillRect(x - 44, y - 44, 88, 88); }); // 提灯のまわり
    cx.globalCompositeOperation = 'destination-in'; cx.drawImage(im.m, 0, 0); cx.globalCompositeOperation = 'source-over'; // 家の中・屋根には出さない
    LAMP.forEach(([x, y], i) => { x /= SC; y /= SC; glow(x, y, 9.2, [[0, '255,240,180', .85], [.7, '255,240,180', 0]], A[i]); cx.fillRect(x - 10, y - 10, 20, 20); });
    ANDON.forEach(([x, y, a, b, c, d], i) => { glow(x / SC, y / SC, 71, [[0, '255,190,100', .5], [1, '255,190,100', 0]], fl(t, i + 5, 4.3 + i * .7)); cx.fillRect(a / SC, b / SC, (c - a) / SC, (d - b) / SC); }); }
  function tick(now) { raf = 0; if (!want() || ready < 4) return off(); if (place() && now - last >= 1000 / FPS - 4) { last = now; draw(now / 1000); } raf = requestAnimationFrame(tick); }
  function sync() { if (!want()) { if (box && box.parentNode || raf) off(); return; } load(); if (ready < 4) return; if (!box) build(); const mi = document.querySelector('#board image.mapimg'); if (place()) { if (mi.style.display !== 'none') { draw(performance.now() / 1000); mi.style.display = 'none'; } } if (!raf) raf = requestAnimationFrame(tick); }
  const mark = () => document.querySelectorAll('[data-ugoki]').forEach(b => b.classList.toggle('on', (b.dataset.ugoki === '1') === on));
  return { sync, mark, set(v) { on = !!v; try { localStorage.setItem('cb_ugoki', on ? '1' : '0'); } catch (e) {} mark(); sync(); }, get on() { return on; }, get live() { return !!raf; } };
})();
