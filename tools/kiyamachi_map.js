// v328：決闘の盤 f7＝木屋町（雪の夜、art/kiyamachi_gemini_src.jpg → b12.jpg）。node tools/kiyamachi_map.js
// 西から：西岸の屋根・高瀬川（橋あり）・川端の石だたみ・料理屋7軒（中は歩ける。西の壁に戸）・雪の路地・東の屋根
const fs = require('fs'), M = require('../mapdata_node.js');
const HX = M.f1.hex, C = HX.cols, R = HX.rows, N = C * R;
const cx = i => HX.origin[0] + (i % C) * HX.HW + (Math.floor(i / C) % 2 ? HX.HW / 2 : 0), cy = i => HX.origin[1] + Math.floor(i / C) * HX.S * 1.5;
const ox = x => x * 764 / 1449, oy = y => y * 1332 / 2576;
const rowY = r => HX.origin[1] + r * HX.S * 1.5, sy = y => { const r = Math.round((oy(y) - HX.origin[1]) / (HX.S * 1.5) - .5); return +((rowY(r) + rowY(r + 1)) / 2).toFixed(2); };
const sx = x => 31.5 + 18 * Math.round((ox(x) - 31.5) / 18);
const box = (t, n, x0, y0, x1, y1, w = 1, tall = 0) => [t, n, ox(x0), oy(y0), ox(x1), oy(y1), w, tall];
const HOUSES = [[610, 260, 1295, 755], [610, 800, 930, 1260], [985, 800, 1325, 1260], [610, 1315, 930, 1820], [985, 1315, 1325, 1820], [610, 1895, 1290, 2125], [610, 2160, 1290, 2385]];
const A = [
  box('neighbor', '屋根', -99, -99, 9999, 9999, 0, 1),
  box('street', '雪の路地', 430, 230, 1390, 2440),
  box('street', '木屋町通', 430, -99, 600, 9999),
  box('neighbor', '高瀬川', 160, -99, 430, 9999, 0, 0),
  box('street', '橋', 140, 410, 450, 590),
  box('garden', '柳', 380, 150, 470, 320, 0), box('garden', '柳', 380, 690, 470, 850, 0), box('garden', '柳', 380, 1780, 470, 1950, 0),
  ...HOUSES.map((h, k) => box('tatami', `料理屋${'一二三四五六七'[k]}`, ...h))
];
const H = [];
for (let i = 0; i < N; i++) { let a = null; for (const r of A) if (cx(i) >= r[2] && cx(i) < r[4] && cy(i) >= r[3] && cy(i) < r[5]) a = r;
  H.push([a[0], a[1], a[6] ? null : a[1], a[7] ? 'tall' : null, a[6]]); }
const G = [];
for (const [x0, y0, x1, y1] of HOUSES) { const X0 = sx(x0), X1 = sx(x1), Y0 = sy(y0), Y1 = sy(y1), ym = sy((y0 + y1) / 2);
  G.push(['wall', X0, Y0, X1, Y0], ['wall', X0, Y1, X1, Y1], ['wall', X1, Y0, X1, Y1]);
  const r = HX.S * 1.5; G.push(['wall', X0, Y0, X0, ym - r], ['door', X0, ym - r, X0, ym + r], ['wall', X0, ym + r, X0, Y1]); }
M.f7 = { hex: HX, A: [], G, H };
const js = JSON.stringify(M);
fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js); fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
const c = {}; H.forEach(h => { const n = h[1] + (h[4] ? '' : '×'); c[n] = (c[n] || 0) + 1; }); console.log(JSON.stringify(c), G.length);
