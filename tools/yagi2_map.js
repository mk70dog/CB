// v613：八木邸（新）の盤 f16（絵 b19.jpg）。A4 1枚・9×16マスの間取り「イ」。紙の盤 tools/yagi_a4.py と同じ。node tools/yagi2_map.js
// 盤の絵は art/yagi2_gemini_src.jpg を、マス目の外わくに合わせて 1404×2112 にしたもの（tools/yagi2_art.py）
const fs = require('fs'), M = require('../mapdata_node.js'), { rb, V, Hz } = require('./wallkit.js');
const C = M.grid.cols, R = M.grid.rows, NC = 9, NR = 16, X = c => 13.5 + 36 * c;
const HX = Object.assign({}, M.f1.hex, { cols: NC, rows: NR, W: 351, H: 528, k: .45 });
const B = { '0,1': ['garden', '井戸'], '0,4': ['garden', '木'], '0,7': ['garden', '木'], '14,0': ['garden', '木'], '7,1': ['toko', '押入'], '8,1': ['doma', 'かまど'] };
const zone = (r, c) => r < 2 ? ['garden', '北の庭'] : r > 12 ? (r === 15 && c === 8 ? ['exit', '門'] : ['garden', '前の庭']) : c === 0 ? ['garden', '西の庭'] : c === 8 ? ['garden', '東の庭'] : r === 2 ? ['engawa', '縁側'] : r < 8 ? (c < 3 ? (r === 7 ? ['wood', '通り口'] : ['tatami', '次の間']) : ['tatami', '奥の間']) : c < 3 ? ['doma', '土間'] : r < 12 ? ['tatami', c < 5 ? '玄関の間' : '中の間'] : c < 5 ? ['engawa', '式台'] : ['engawa', '南の縁側'];
const H = []; for (let i = 0; i < C * R; i++) { const r = Math.floor(i / C), c = i % C; if (c >= NC || r >= NR) { H.push(['void', '盤の外', null, null, 0]); continue; }
  const b = B[r + ',' + c]; if (b) H.push([b[0], b[1], b[1], b[1] === '押入' ? 'tall' : null, 0]); else { const z = zone(r, c); H.push([z[0], z[1], null, null, 1]); } }
const G = [], W = 'wall', S = 'shoji', D = 'door', at = c => [22.5 + 36 * c - 18, 22.5 + 36 * c + 18]; // 偶数行のマスの横幅
V(G, W, X(1), 1, 12); V(G, W, X(8), 1, 12);
Hz(G, W, 1, X(1), X(8), [[D, ...at(2)], [D, ...at(6)]]);
Hz(G, W, 2, X(1), X(8), [[S, 58.5, at(8)[0]]]);
V(G, W, X(3), 2, 12, [[S, 4, 6], [D, 8, 10]]); { const g = G.find(g => g[1] === X(3) && g[2] === rb(2)); g[2] += 2; } // 障子の角をふさがない
Hz(G, W, 6, X(1), X(2)); V(G, W, X(2), 6, 7);
Hz(G, W, 7, X(1), X(8), [[D, 94.5, 112.5], [S, ...at(4)], [S, ...at(6)]]);
V(G, W, X(5), 7, 11, [[S, 8, 10]]);
Hz(G, W, 11, X(3), X(8), [[S, at(3)[0] , at(8)[0]]]);
Hz(G, W, 12, X(1), X(3), [[D, ...at(1)]]); Hz(G, W, 12, X(5), X(8), [[D, ...at(6)]]);
// 家の角で外へのびた分を切る（紙の盤と同じく、角を回れる）
for (const g of G) if (g[2] === g[4]) { if (g[3] > X(8) && (g[2] === rb(1) || g[2] === rb(12))) g[3] = X(8) - 1; if (g[2] === rb(12) && g[1] < X(3) && g[3] > X(3)) g[3] = X(3) - 1; }
G.push(['window', 166.5, rb(14), 360, rb(14)]); // 垣根：通れない・斬れない。低いので見える
M.f16 = { hex: HX, A: [], G, H };
const js = JSON.stringify(M); fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js); fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
const n = {}; H.forEach(h => { const k = h[1] + (h[4] ? '' : '×'); n[k] = (n[k] || 0) + 1; }); console.log(JSON.stringify(n), G.length);
