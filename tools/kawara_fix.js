// v404：河原町（f6）の橋の幅を絵の板（欄干の内側＝2マス）に合わせる。欄干の上の行（U・X）の川の上は川にもどす。node tools/kawara_fix.js
// （tools/town_maps.js は f5 の古い先斗町も作り直すので、もう流さない）
const fs = require('fs'), M = require('../mapdata_node.js');
const HX = M.f1.hex, C = M.grid ? M.grid.cols : HX.cols, N = C * (M.grid ? M.grid.rows : HX.rows); // v412
const cx = i => HX.origin[0] + (i % C) * HX.HW + (Math.floor(i / C) % 2 ? HX.HW / 2 : 0);
let n = 0;
for (let i = 0; i < N; i++) { const r = Math.floor(i / C), h = M.f6.H[i];
  if ((r === 20 || r === 23) && h[1] === '橋' && cx(i) >= 429.7 && cx(i) < 545.7) { M.f6.H[i] = ['neighbor', '高瀬川', '高瀬川', null, 0]; n++; } }
const js = JSON.stringify(M);
fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js); fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
console.log('river', n);
