// v334：決闘の盤 f9＝竹やぶの荒れ神社（art/jinja_gemini_src.jpg → b14.jpg）。node tools/jinja_map.js
const fs = require('fs'), M = require('../mapdata_node.js');
const HX = M.f1.hex, C = M.grid ? M.grid.cols : HX.cols, R = M.grid ? M.grid.rows : HX.rows, N = C * R; // v412：マス目は盤ぜんぶで同じ（外は盤の外）
const cx = i => HX.origin[0] + (i % C) * HX.HW + (Math.floor(i / C) % 2 ? HX.HW / 2 : 0), cy = i => HX.origin[1] + Math.floor(i / C) * HX.S * 1.5;
const ox = x => x * 764 / 1449, oy = y => y * 1332 / 2576;
const box = (t, n, x0, y0, x1, y1, w = 1, tall = 0) => [t, n, ox(x0), oy(y0), ox(x1), oy(y1), w, tall];
const dot = (n, x, y, r = 40, tall = 0) => box('neighbor', n, x - r, y - r, x + r, y + r, 0, tall);
const A = [
  box('neighbor', '竹やぶ', -99, -99, 9999, 9999, 0, 1),
  box('garden', '境内', 250, 230, 1210, 1560), box('garden', '参道', 420, 1560, 1040, 9999),
  box('neighbor', '拝殿', 360, 170, 1100, 700, 0, 1),
  box('street', '石段', 590, 700, 860, 900), box('street', '石畳', 600, 900, 860, 9999),
  box('neighbor', '小さな祠', 160, 860, 420, 1260, 0, 1),
  dot('狛犬', 510, 840), dot('狛犬', 950, 840), dot('倒れた灯籠', 995, 1015, 45),
  ...[[520, 1350], [930, 1350], [515, 1880], [930, 1880], [510, 2300], [935, 2300]].map(([x, y]) => dot('石灯籠', x, y)),
  dot('鳥居の柱', 524, 1650, 30), dot('鳥居の柱', 880, 1650, 30)
];
const H = [];
for (let i = 0; i < N; i++) { if (i % C >= HX.cols || Math.floor(i / C) >= HX.rows) { H.push(['void', '盤の外', null, null, 0]); continue; } let a = null; for (const r of A) if (cx(i) >= r[2] && cx(i) < r[4] && cy(i) >= r[3] && cy(i) < r[5]) a = r;
  H.push([a[0], a[1], a[6] ? null : a[1], a[7] ? 'tall' : null, a[6]]); }
// v404：拝殿の前の石垣（低い：通れないが見通せる）。まん中の石段だけ上り下りできる。左の鳥居の柱と下の石灯籠を絵の位置に
const W = require('./wallkit.js'), G = []; W.Hz(G, 'window', 11, 161, 324); W.Hz(G, 'window', 11, 450, 591);
M.f9 = { hex: HX, A: [], G, H };
const js = JSON.stringify(M);
fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js); fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
