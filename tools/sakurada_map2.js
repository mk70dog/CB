// v325：桜田門の盤を作り直す（Gemini の絵 art/sakurada_gate2_src.jpg、985×1751）。北に桜田門と橋、まん中に雪の広場、南に彦根藩邸の門
// 領分は見本の画像（盤の 0.75 倍＝573×999）で読んだ四角を、盤の座標に直して決める。前の盤は art/b3_v324.jpg・art/f3_v324.json
const fs = require('fs'), M = require('../mapdata_node.js');
const HX = M.f1.hex, C = HX.cols, R = HX.rows, N = C * R;
const cx = i => HX.origin[0] + (i % C) * HX.HW + (Math.floor(i / C) % 2 ? HX.HW / 2 : 0), cy = i => HX.origin[1] + Math.floor(i / C) * HX.S * 1.5;
const b = (t, n, x0, y0, x1, y1, w, tall = 0) => [t, n, x0 / .75, y0 / .75, x1 / .75, y1 / .75, w, tall];
const A = [
  b('neighbor', '桜田濠', -99, 170, 999, 572, 0, 0),
  b('neighbor', '石垣', 90, 120, 490, 372, 0, 1),
  b('street', '枡形', 195, 150, 385, 305, 1),
  b('neighbor', '番所', 112, 180, 190, 290, 0, 1), b('neighbor', '多聞櫓', 388, 140, 475, 320, 0, 1),
  b('street', '桜田門', 228, 60, 352, 152, 1), b('street', '高麗門', 240, 295, 336, 345, 1),
  b('street', '城内', -99, -99, 999, 70, 1),
  b('street', '橋', 240, 340, 336, 575, 1),
  b('street', '雪の広場', -99, 572, 999, 790, 1),
  b('neighbor', '彦根藩邸', -99, 790, 999, 999, 0, 1),
  b('street', '藩邸の門', 238, 790, 342, 905, 1),
  b('garden', '藩邸の庭', -99, 905, 470, 999, 1)
];
const H = [];
for (let i = 0; i < N; i++) { let a = ['neighbor', '石垣', 0, 0, 0, 0, 0, 1]; for (const r of A) if (cx(i) >= r[2] && cx(i) < r[4] && cy(i) >= r[3] && cy(i) < r[5]) a = r;
  H.push([a[0], a[1], a[6] ? null : a[1], a[7] ? 'tall' : null, a[6]]); }
M.f3 = { hex: HX, A: [], G: [], H };
const js = JSON.stringify(M);
fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js); fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
const c = {}; H.forEach(h => { const n = h[1] + (h[4] ? '' : '×'); c[n] = (c[n] || 0) + 1; }); console.log(JSON.stringify(c));
