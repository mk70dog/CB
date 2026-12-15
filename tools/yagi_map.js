// 八木邸（芹沢鴨暗殺）の盤データ f4 を作る。node tools/yagi_map.js
// 盤の絵 b4.jpg（1146×1997）は盤の座標の 1.5 倍。1ヘクス＝半畳。間取りは八木家の拝観案内の図による
// 線は、どのマスの中心からも離れた位置（縦 x=31.5+18m、横は行の間）に置く
const fs = require('fs'), M = require('../mapdata_node.js');
const HX = M.f1.hex, C = HX.cols, R = HX.rows, N = C * R;
const cx = i => HX.origin[0] + (i % C) * HX.HW + (Math.floor(i / C) % 2 ? HX.HW / 2 : 0), cy = i => HX.origin[1] + Math.floor(i / C) * HX.S * 1.5;
const rowY = r => HX.origin[1] + r * HX.S * 1.5, mid = r => +((rowY(r) + rowY(r + 1)) / 2).toFixed(2);
// 縦の線：脇玄関・土間の西／西の部屋の西／土間と部屋の間／床の間の西／床の間の東／東の外壁／東の塀
const XW0 = 157.5, XW1 = 193.5, XA = 229.5, XT = 283.5, XU = 319.5, XE = 481.5, XF = 661.5;
// 横の線：西の縁側の北／縁側の北／部屋の北／奥の間と中の間の間／階段の南／中の間と本玄関の間／式台の北／家の南
const YV = mid(7), YK = mid(11), YN = mid(12), Y1 = mid(16), YST = mid(19), Y2 = mid(21), YG = mid(23), Y3 = mid(24);
const YT = mid(14); // 床の間と床脇の境
const Y2b = mid(22); // ④の部屋と内玄関の境（絵の線は y≒718）
// [種類, 名前, x0, y0, x1, y1, 歩ける, 背が高い（見通しをさえぎる）]。あとのものが勝つ
const A = [
  ['garden', '北の庭', -99, -99, 999, YN, 1, 0], ['garden', '前庭', -99, YN, 999, 9999, 1, 0],
  ['street', '坊城通り', XF, -99, 999, 9999, 1, 0],
  ['garden', '植え込み', 34, 41, 121, 201, 0, 0], ['garden', '植え込み', 203, 41, 406, 139, 0, 0], ['garden', '植え込み', 482, 34, 630, 170, 0, 0],
  ['garden', '池', 316, 178, 464, 312, 0, 0],
  ['neighbor', '土蔵', 33, 1000, 213, 1262, 0, 1],
  ['neighbor', '長屋門', 509, 716, 667, 935, 0, 1], ['neighbor', '長屋門', 509, 1030, 667, 1262, 0, 1], ['garden', '門', 509, 935, 667, 1030, 1, 0],
  ['engawa', '縁側', XA, YK, XE, YN, 1, 0], ['engawa', '縁側', XW1, YV, XA, YN, 1, 0],
  ['tatami', '西の部屋', XW1, YN, XT, Y1, 1, 0], ['toko', '床の間', XT, YN, XU, YT, 0, 0], ['toko', '床脇', XT, YT, XU, Y1, 0, 0], ['tatami', '奥の間', XU, YN, XE, Y1, 1, 0],
  ['wood', '土間', XW0, Y1, XA, Y2, 1, 0], ['tatami', '④の部屋', XA, Y1, XT, Y2b, 1, 0], ['tatami', '④の部屋', XT, Y2, XU, Y2b, 1, 0], ['toko', '階段（二階へは行かない）', XT, Y1, XU, YST, 0, 0], ['wall', '行灯', XT, YST, XU, Y2, 0, 0], ['tatami', '中の間', XU, Y1, XE, Y2, 1, 0],
  ['wood', '脇玄関', XW0, Y2, XA, Y3, 1, 0], ['tatami', '内玄関', XA, Y2b, XU, Y3, 1, 0], ['tatami', '本玄関', XU, Y2, XE, YG, 1, 0], ['engawa', '式台', XU, YG, XE, Y3, 1, 0]
];
const H = [];
for (let i = 0; i < N; i++) { let a = null; for (const r of A) if (cx(i) >= r[2] && cx(i) < r[4] && cy(i) >= r[3] && cy(i) < r[5]) a = r;
  H.push([a[0], a[1], a[6] ? null : a[1], a[7] ? 'tall' : null, a[6]]); }
const G = [
  // 外壁
  ['wall', XW1, YN, XW1, Y1], ['wall', XW0, Y1, XW1, Y1], ['wall', XW0, Y1, XW0, Y2], ['door', XW0, Y2, XW0, Y3], ['door', XW0, Y3, XA, Y3], ['door', XA, Y3, XU, Y3],
  ['wall', XE, YN, XE, YG], ['wall', XT, YN, XU, YN],
  // 床の間・階段のまわり
  ['wall', XT, YN, XT, Y1], ['wall', XU, YN, XU, YST], ['wall', XT, Y1, XT, YST],
  // 土間と④の部屋・内玄関の間は壁（絵の黒い線。土間から部屋へは、外を回る）
  ['wall', XA, Y1, XA, Y3],
  // 土間と西の部屋の間は板戸
  ['wall', XW1, Y1, XA, Y1],
  // 縁側と部屋の間は障子、部屋の間は襖
  ['shoji', XW1, YN, XT, YN], ['shoji', XU, YN, XE, YN],
  ['shoji', XA, Y1, XT, Y1], ['shoji', XU, Y1, XE, Y1],
  // 土間と脇玄関の間、④の部屋の中には襖はない
  ['shoji', XA, Y2b, XU, Y2b], ['shoji', XU, Y2, XE, Y2], ['shoji', XU, Y2, XU, Y3], ['shoji', XU, YG, XE, YG],
  // 東の塀（長屋門の北と南）
  ['wall', XF, -40, XF, 716], ['wall', XF, 1262, XF, 1400]
];
M.f4 = { hex: HX, A: [], G, H };
const js = JSON.stringify(M);
fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js);
fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
const cnt = {}; H.forEach(h => { const k = h[1] + (h[4] ? '' : '×'); cnt[k] = (cnt[k] || 0) + 1; }); console.log(JSON.stringify(cnt));
