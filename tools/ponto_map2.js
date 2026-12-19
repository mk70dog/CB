// v330：先斗町の盤 f5 を差し替え（art/ponto2_gemini_src.jpg → b5.jpg）。西から：町家の屋根・先斗町通（石だたみ）・茶屋4軒（中も歩ける）・鴨川の河原・鴨川
const fs = require('fs'), M = require('../mapdata_node.js');
const HX = M.f1.hex, C = HX.cols, R = HX.rows, N = C * R;
const cx = i => HX.origin[0] + (i % C) * HX.HW + (Math.floor(i / C) % 2 ? HX.HW / 2 : 0), cy = i => HX.origin[1] + Math.floor(i / C) * HX.S * 1.5;
const ox = x => x * 764 / 1449, oy = y => y * 1332 / 2576;
const rowY = r => HX.origin[1] + r * HX.S * 1.5, sy = y => { const r = Math.round((oy(y) - HX.origin[1]) / (HX.S * 1.5) - .5); return +((rowY(r) + rowY(r + 1)) / 2).toFixed(2); };
const sx = x => 31.5 + 18 * Math.round((ox(x) - 31.5) / 18);
const box = (t, n, x0, y0, x1, y1, w = 1, tall = 0) => [t, n, ox(x0), oy(y0), ox(x1), oy(y1), w, tall];
const HOUSES = [[610, 260, 1000, 760], [610, 925, 1000, 1265], [610, 1290, 1000, 1820], [610, 2100, 1000, 2390]];
const A = [
  box('neighbor', '屋根', -99, -99, 9999, 9999, 0, 1),
  box('street', '先斗町通', 440, -99, 610, 9999),
  box('street', '先斗町通', 600, 760, 1010, 925), box('street', '先斗町通', 600, 1820, 1010, 2100),
  box('garden', '路地', -99, 880, 450, 965), box('garden', '路地', -99, 1590, 450, 1665),
  box('garden', '河原', 1000, 250, 1225, 2440), box('garden', '河原', 960, 2390, 1225, 2440),
  box('neighbor', '鴨川', 1225, -99, 9999, 9999, 0, 0),
  ...HOUSES.map((h, k) => box('tatami', `茶屋${'一二三四'[k]}`, ...h)),
  box('street', '四条通', 440, 2470, 610, 9999)
];
const H = [];
for (let i = 0; i < N; i++) { let a = null; for (const r of A) if (cx(i) >= r[2] && cx(i) < r[4] && cy(i) >= r[3] && cy(i) < r[5]) a = r;
  H.push([a[0], a[1], a[6] ? null : a[1], a[7] ? 'tall' : null, a[6]]); }
const G = [], r1 = HX.S * 1.5;
for (const [x0, y0, x1, y1] of HOUSES) { const X0 = sx(x0), X1 = sx(x1), Y0 = sy(y0), Y1 = sy(y1), ym = sy((y0 + y1) / 2);
  G.push(['wall', X0, Y0, X1, Y0], ['wall', X0, Y1, X1, Y1]);
  for (const X of [X0, X1]) G.push(['wall', X, Y0, X, ym - r1], ['door', X, ym - r1, X, ym + r1], ['wall', X, ym + r1, X, Y1]); } // 西（通り）と東（河原）に戸
M.f5 = { hex: HX, A: [], G, H };
const js = JSON.stringify(M);
fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js); fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
