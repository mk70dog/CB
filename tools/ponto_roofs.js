// v472：先斗町（f5）の絵を差し替え（新しい絵は茶屋のあいだに家が建った）。茶屋一と二のあいだ（Q〜U行）、茶屋三と四のあいだ（AP〜AT行）の河原を屋根に。node tools/ponto_roofs.js
const fs = require('fs'), M = require('../mapdata_node.js');
const HX = M.f5.hex, C = M.grid.cols;
const cx = i => HX.origin[0] + (i % C) * HX.HW + (Math.floor(i / C) % 2 ? HX.HW / 2 : 0);
let n = 0;
M.f5.H.forEach((h, i) => { const r = Math.floor(i / C); if (!((r >= 16 && r <= 20) || (r >= 41 && r <= 45))) return; if (h[1] !== '河原') return; if (cx(i) < 409 || cx(i) > 690) return; M.f5.H[i] = ['neighbor', '屋根', '屋根', 'tall', 0]; n++; });
const js = JSON.stringify(M);
fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js); fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
console.log(n);
