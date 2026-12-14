// 八木邸（芹沢鴨暗殺）の盤データ f4 を作る。node tools/yagi_map.js
// 盤の絵 b4.jpg（1146×1997）は盤の座標の 1.5 倍。線は、どのマスの中心からも離れた位置（x=31.5+18m、y=行の間）に置く
const fs = require('fs'), M = require('../mapdata_node.js');
const HX = M.f1.hex, C = HX.cols, R = HX.rows, N = C * R;
const cx = i => HX.origin[0] + (i % C) * HX.HW + (Math.floor(i / C) % 2 ? HX.HW / 2 : 0), cy = i => HX.origin[1] + Math.floor(i / C) * HX.S * 1.5;
const rowY = r => HX.origin[1] + r * HX.S * 1.5, mid = r => +((rowY(r) + rowY(r + 1)) / 2).toFixed(2);
// 縦の線（西の外壁・十畳と六畳の間・六畳と土間の間・寝間と板の間の間・東の外壁）
const XW = 103.5, X1 = 373.5, X2 = 517.5, X3 = 589.5, XE = 661.5;
// 横の線（北の外壁・北と南の部屋の間・部屋と縁側の間・塀）
const YN = mid(6), YB = mid(14), YS = mid(22), YF = mid(34);
const YE = mid(25); // 縁側の南の端（線は引かない）
// [種類, 名前, x0, y0, x1, y1]（盤の座標。あとのものが勝つ）。歩けない種類：neighbor・wall・toko
const A = [
  ['garden', '庭', -99, -99, 999, 9999],
  ['street', '坊城通り', -99, YF, 999, 9999],
  ['neighbor', '母屋（入れない）', 133, -99, 634, 170],
  ['tatami', '北の十畳', XW, YN, X1, YB], ['tatami', '北の六畳', X1, YN, X2, YB], ['wood', '台所の土間', X2, YN, XE, YB],
  ['tatami', '芹沢の寝間', XW, YB, X1, YS], ['tatami', '平山の寝間', X1, YB, X3, YS], ['wood', '東の板の間', X3, YB, XE, YS],
  ['engawa', '縁側', XW, YS, XE, YE],
  ['wall', '竈', 600, 270, 650, 410],
  // 植え込み（通れないが、向こうは見える）
  ['hedge', '植え込み', -99, 975, 150, YF], ['hedge', '植え込み', 330, 1000, 999, YF]
];
const H = [];
for (let i = 0; i < N; i++) { let a = null; for (const r of A) if (cx(i) >= r[2] && cx(i) < r[4] && cy(i) >= r[3] && cy(i) < r[5]) a = r;
  const walk = !['neighbor', 'wall', 'hedge'].includes(a[0]);
  H.push([a[0] === 'hedge' ? 'garden' : a[0], a[1], a[0] === 'hedge' ? '植え込み' : a[0] === 'wall' ? '竈' : null, a[0] === 'wall' ? 'tall' : null, walk ? 1 : 0]); }
const G = [
  // 外壁（北の土間口と東の勝手口は戸）
  ['wall', XW, YN, X2, YN], ['door', X2, YN, X3, YN], ['wall', X3, YN, XE, YN],
  ['wall', XW, YN, XW, YS],
  ['wall', XE, YN, XE, mid(8)], ['door', XE, mid(8), XE, mid(12)], ['wall', XE, mid(12), XE, YS],
  // 部屋の間は襖、部屋と縁側の間は障子（どちらも通れて、向こうは見えない）
  ['shoji', XW, YB, XE, YB], ['shoji', X1, YN, X1, YS], ['shoji', X2, YN, X2, YB], ['shoji', X3, YB, X3, YS],
  ['shoji', XW, YS, XE, YS],
  // 塀（門のところだけ開いている）
  ['wall', -40, YF, 175.5, YF], ['wall', 319.5, YF, 800, YF]
];
M.f4 = { hex: HX, A: [], G, H };
const js = JSON.stringify(M);
fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js);
fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
const cnt = {}; H.forEach(h => { cnt[h[1] + (h[4] ? '' : '×')] = (cnt[h[1] + (h[4] ? '' : '×')] || 0) + 1; }); console.log(JSON.stringify(cnt));
