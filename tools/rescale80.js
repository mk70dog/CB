// v430：木屋町のほかの盤も 1マス80cm に。絵はそのまま、盤の広さを k 倍にしてマスを増やす（マスの大きさは同じ）。node tools/rescale80.js（1回だけ）
// k＝いまの1マスの長さ÷0.8m。家の盤は畳で測った（近江屋 0.96m、八木邸 1.03m、先斗町 1.09m）。外の盤（桜田・河原町・五条・神社）は木屋町と同じ絵の大きさとみて 1.2m
// 壁などの線は座標を k 倍。マスの中身は、新しいマスの中心を 1/k に戻した所に一番近い古いマス（ただし壁をまたがない方）から写す
const fs = require('fs'), path = require('path'), M = require('../mapdata_node.js');
const KS = { f1: 1.2, f2: 1.2, f3: 1.5, f4: 1.29, f5: 1.36, f6: 1.5, f8: 1.5, f9: 1.5 };
if (M.f1.hex.k) { console.log('もう直してある'); process.exit(0); }
const C = M.grid.cols, R = M.grid.rows, HW = 36, S = 20.784609690826528, OX = 22.5, OY = 28.5;
const cx = (r, c) => OX + c * HW + (r & 1 ? HW / 2 : 0), cy = r => OY + r * 1.5 * S;
const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
const X = (a, b, c, d) => cr(a, b, c) * cr(a, b, d) < 0 && cr(c, d, a) * cr(c, d, b) < 0;
for (const [key, k] of Object.entries(KS)) { const f = M[key], C0 = f.hex.cols, R0 = f.hex.rows, G0 = f.G;
  const W = Math.round(764 * k), Hh = Math.round(1332 * k), cols = Math.floor((W - OX - HW / 2) / HW) + 1, rows = Math.floor((Hh - OY) / (1.5 * S)) + 1;
  const H = [];
  for (let r = 0; r < R; r++) for (let c = 0; c < C; c++) {
    if (r >= rows || c >= cols) { H.push(['void', '盤の外', null, null, 0]); continue; }
    const p = [cx(r, c) / k, cy(r) / k], cand = [];
    const r0 = Math.round((p[1] - OY) / (1.5 * S));
    for (let rr = r0 - 1; rr <= r0 + 1; rr++) { if (rr < 0 || rr >= R0) continue; for (let cc = 0; cc < C0; cc++) { const q = [cx(rr, cc), cy(rr)], d = Math.hypot(q[0] - p[0], q[1] - p[1]); if (d < S * 1.6) cand.push([d, rr, cc, q]); } }
    cand.sort((a, b) => a[0] - b[0]);
    let pick = cand[0]; for (const cd of cand) { if (!G0.some(g => X(p, cd[3], [g[1], g[2]], [g[3], g[4]]))) { pick = cd; break; } }
    H.push(pick ? f.H[pick[1] * C + pick[2]].slice() : ['void', '盤の外', null, null, 0]); }
  f.H = H; f.G = G0.map(g => [g[0], ...g.slice(1, 5).map(v => +(v * k).toFixed(2)), ...g.slice(5)]);
  if (f.GO) f.GO = f.GO.map(v => +(v * k).toFixed(2));
  if (f.A) f.A = f.A.map(a => [a[0], a[1], ...a.slice(2, 6).map(v => v * k), ...a.slice(6)]);
  f.hex = Object.assign({}, f.hex, { cols, rows, W, H: Hh, scale_cm: 80, k });
  console.log(key, 'k', k, cols + '×' + rows, W + '×' + Hh); }
M.f7.hex = Object.assign({}, M.f7.hex, { k: 1.5 });
const js = JSON.stringify(M);
fs.writeFileSync(path.join(__dirname, '../mapdata_node.js'), 'module.exports=' + js); fs.writeFileSync(path.join(__dirname, '../mapdata.js'), 'const MAPDATA=' + js + ';');
