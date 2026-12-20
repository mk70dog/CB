// v412：マス目を盤ぜんぶで 31×64 に広げる（木屋町を 1マス80cm にするため）。いままでの盤（20×42）のデータは新しい番号へ写し、外は「盤の外」。node tools/grid_widen.js（1回だけ）
const fs = require('fs'), M = require('../mapdata_node.js');
const C1 = 31, R1 = 64;
if (M.grid) { console.log('もう広げてある', M.grid); process.exit(0); }
for (const k of Object.keys(M)) { const f = M[k], C0 = f.hex.cols, R0 = f.hex.rows, H = [];
  for (let r = 0; r < R1; r++) for (let c = 0; c < C1; c++) H.push(r < R0 && c < C0 ? f.H[r * C0 + c] : ['void', '盤の外', null, null, 0]);
  f.H = H; }
M.grid = { cols: C1, rows: R1 };
const js = JSON.stringify(M);
fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js); fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
console.log('ok', Object.keys(M).map(k => k + ':' + (M[k].H ? M[k].H.length : '-')).join(' '));
