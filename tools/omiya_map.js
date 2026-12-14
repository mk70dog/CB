// 近江屋（一階・二階）のマスと壁を作り直す。node tools/omiya_map.js [--check]
// A：[種類, 名前, u0, v0, u1, v1]（u=(cx-24)/36, v=(cy-30)/31.1769 の長方形。あとのものが勝つ）
// G：[種類, x0, y0, x1, y1]（盤の座標。wall=通れず見えず、window=通れず見える、shoji=襖（通れる・見えない）、door=戸）
const fs = require('fs'), M = require('../mapdata_node.js'), C = 20;
const WALK = { neighbor: 0, toko: 0, wall: 0 };
function rebuild(f, keepObs) {
  const HX = f.hex, N = HX.cols * HX.rows, H = [];
  for (let i = 0; i < N; i++) { const c = i % C, r = Math.floor(i / C), cx = HX.origin[0] + c * HX.HW + (r % 2 ? HX.HW / 2 : 0), cy = HX.origin[1] + r * HX.S * 1.5;
    const u = (cx - 24) / 36, v = (cy - 30) / 31.1769; let a = null; for (const A of f.A) if (u >= A[2] && u < A[4] && v >= A[3] && v < A[5]) a = A;
    const area = a ? a[0] : 'neighbor', name = a ? a[1] : '下（地面）';
    let h = [area, name, null, area === 'wall' ? 'tall' : null, WALK[area] === 0 ? 0 : 1];
    const o = keepObs && keepObs[i]; if (o && o[1] === name) h = o; H.push(h); }
  return H;
}
if (process.argv.includes('--check')) { for (const fl of ['f1', 'f2']) { const f = M[fl], H = rebuild(f, f.H); let bad = 0; H.forEach((h, i) => { if (JSON.stringify(h) !== JSON.stringify(f.H[i])) bad++; }); console.log(fl, 'mismatch', bad); } process.exit(); }
const y = v => +(30 + v * 31.1769).toFixed(2);  // 横の線（v+0.45 が マスの境）
const X = { a: 211.5, b: 283.5, c: 319.5, d: 427.5, e: 463.5, f: 571.5, g: 751.5 };
// ---- 二階 ----
const f2 = M.f2;
f2.A = [
  ['roof', '隣家の屋根', -2, 8, 5, 31], ['roof', '飯塚家の屋根', 15, 5, 21, 31], ['roof', '土蔵の屋根', 6, 4, 10, 9], ['roof', '一階の屋根', 5, 22, 7, 31],
  ['engawa', '物干し', 12, 4, 15, 7],
  ['wood', '縁', 12, 7, 15, 22],
  ['toko', '床の間', 7, 10, 8, 12], ['toko', '押入', 7, 12, 8, 19], ['tatami', '奥八畳', 8, 10, 12, 15], ['tatami', '六畳', 8, 15, 12, 19],
  ['wood', '廊下', 7, 19, 12, 22],
  ['tatami', '南の八畳（西）', 7, 22, 11, 27], ['tatami', '南の八畳（東）', 11, 22, 15, 27],
  ['toko', '床の間', 7, 27, 11, 28.3], ['toko', '押入', 11, 27, 15, 28.3],
  ['toko', '厨子二階（入れない）', 7, 28.3, 15, 31],
  ['stairs', '階段', 13.5, 15.6, 15, 19.5]
];
const h7 = y(7.45), h4 = y(3.45);
f2.G = [
  // 外まわり（窓＝通れないが見える）
  ['window', X.a, 293.5, X.a, 729.98], ['window', 247.5, 168.8, 247.5, 324.68], ['window', 391.5, 168.8, 391.5, 324.68], ['window', 247.5, 168.8, 391.5, 168.8], ['window', 247.5, 324.68, 391.5, 324.68],
  ['window', -40.5, 293.5, X.a, 293.5], ['window', X.a, 729.98, X.b, 729.98], ['window', -40.5, 1010.57, X.b, 1010.57], ['window', X.f, 1010.57, X.g, 1010.57],
  // 物干し：西と北は手すり、東は飯塚家の屋根へ出られる
  ['window', X.e, h4, X.e, h7], ['window', X.e, h4, X.f, h4],
  ['shoji', X.e, h7, X.f, h7],
  // 北の座敷
  ['window', X.c, 355.86, X.e, 355.86], ['wall', X.b, 355.86, X.c, 355.86], ['wall', X.e, h7, X.e, 355.86],
  ['wall', X.b, 355.86, X.b, 636.45], ['wall', X.c, 355.86, X.c, 636.45], ['wall', X.b, 418.21, X.c, 418.21], ['wall', X.b, 511.74, X.c, 511.74],
  ['shoji', X.e, 355.86, X.e, 636.45], ['shoji', X.c, 511.74, X.e, 511.74], ['shoji', X.c, 636.45, X.e, 636.45], ['wall', X.b, 636.45, X.c, 636.45],
  // 廊下
  ['wall', X.b, 636.45, X.b, 729.98],
  // 南の八畳2間
  ['shoji', X.b, 729.98, X.f, 729.98], ['shoji', X.d, 729.98, X.d, 885.87], ['wall', X.b, 729.98, X.b, 1010.57],
  ['wall', X.b, 885.87, X.f, 885.87], ['wall', X.b, 1010.57, X.f, 1010.57],
  // 東の外壁（縁・座敷）
  ['wall', X.f, h7, X.f, 1010.57]
];
f2.H = rebuild(f2, null);
// ---- 一階：階段だけ作り直す（階段の下・入口は engine が決める） ----
const f1 = M.f1, old1 = f1.H;
f1.A = f1.A.filter(a => a[0] !== 'stairs').concat([['stairs', '階段', 13.5, 15.6, 15, 19.5]]);
f1.H = rebuild(f1, old1);
const js = JSON.stringify(M);
fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js);
fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
const cnt = {}; f2.H.forEach(h => { cnt[h[1]] = (cnt[h[1]] || 0) + 1; }); console.log(JSON.stringify(cnt));
