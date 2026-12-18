// v316：八木邸（芹沢鴨暗殺）の盤データ f4 を作り直す。node tools/yagi_map2.js
// 間取りは src/sample/yagi_plan.py の見本7（南北に長く・土間を広く・本玄関・北と南に庭・西は隣の屋根・東に木戸）。
// 盤の絵は Gemini の夜の絵 art/yagi_gemini_night_src.jpg をそのまま盤の大きさ（1146×1997）にする（昼の絵は art/yagi_gemini_src.jpg）。
// 線は、縦は x=31.5+18m（マスの中心から離れる）、横は行と行のあいだ。横の戸・障子のふちはマスの角（x=4.5+18m）にそろえる
const fs = require('fs'), M = require('../mapdata_node.js');
const HX = M.f1.hex, C = HX.cols, R = HX.rows, N = C * R;
const cx = i => HX.origin[0] + (i % C) * HX.HW + (Math.floor(i / C) % 2 ? HX.HW / 2 : 0), cy = i => HX.origin[1] + Math.floor(i / C) * HX.S * 1.5;
const rowY = r => HX.origin[1] + r * HX.S * 1.5, mid = r => +((rowY(r) + rowY(r + 1)) / 2).toFixed(2);
const XW0 = 121.5, XA = 229.5, XT = 337.5, XU = 373.5, XE = 553.5, XF = 661.5;
const YE = mid(8), YK = mid(9), YN = mid(10), Y1 = mid(15), Y2 = mid(20), Y3 = mid(22), YG = mid(23), YS = mid(25);
// [種類, 名前, x0, y0, x1, y1, 歩ける, 背が高い]。あとのものが勝つ
const A = [
  ['garden', '北の庭', -99, -99, 999, YK, 1, 0], ['garden', '南の庭', -99, YS, 999, 9999, 1, 0], ['garden', '東の庭', XE, YK, XF, YS, 1, 0],
  ['street', '坊城通り', XF, -99, 999, 9999, 1, 0],
  ['neighbor', '西隣の屋根', -99, -99, XW0, 9999, 0, 1],
  ['garden', '植え込み', 127, 33, 200, 107, 0, 0], ['garden', '植え込み', 284, 29, 349, 93, 0, 0], ['garden', '植え込み', 470, 60, 600, 150, 0, 0], ['garden', '植え込み', 380, 193, 440, 260, 0, 0], ['garden', '植え込み', 560, 207, 627, 267, 0, 0],
  ['garden', '井戸', 165, 228, 205, 268, 0, 0],
  ['neighbor', '長屋門', 509, mid(26), 667, mid(31), 0, 1], ['garden', '門', 509, mid(31), 667, mid(34), 1, 0], ['neighbor', '長屋門', 509, mid(34), 667, 1262, 0, 1],
  ['neighbor', '土蔵', 121.5, 938, 301.5, 1200, 0, 1],
  ['engawa', '縁側', XA, YE, XE, YN, 1, 0],
  ['tatami', '西の部屋', XA, YN, XT, Y1, 1, 0], ['toko', '床の間', XT, YN, XU, mid(12), 0, 0], ['toko', '床脇', XT, mid(12), XU, Y1, 0, 0], ['tatami', '奥の間', XU, YN, XE, Y1, 1, 0],
  ['tatami', '④の部屋', XA, Y1, XU, Y2, 1, 0], ['toko', '階段（二階へは行かない）', XT, Y1, XU, mid(17), 0, 0], ['tatami', '中の間', XU, Y1, XE, Y2, 1, 0],
  ['tatami', '玄関の間', XA, Y2, XE, Y3, 1, 0], ['engawa', '式台', XA, Y3, XE, YG, 1, 0], ['doma', '本玄関', XA, YG, XE, YS, 1, 0],
  ['doma', '土間', XW0, YK, XA, YS, 1, 0], ['doma', 'かまど', XW0, mid(12), XW0 + 40, mid(14), 0, 0]
];
const H = [];
for (let i = 0; i < N; i++) { let a = null; for (const r of A) if (cx(i) >= r[2] && cx(i) < r[4] && cy(i) >= r[3] && cy(i) < r[5]) a = r;
  H.push([a[0], a[1], a[6] ? null : a[1], a[7] ? 'tall' : null, a[6]]); }
const G = [];
const snap0 = x => 4.5 + 18 * Math.ceil((x - 4.5) / 18 - 1e-6), snap1 = x => 4.5 + 18 * Math.floor((x - 4.5) / 18 + 1e-6);
const hl = (k, y, x0, x1) => { if (k !== 'wall') { const s0 = snap0(x0), s1 = snap1(x1); if (s0 > x0) G.push(['wall', x0, y, s0, y]); if (s1 < x1) G.push(['wall', s1, y, x1, y]); x0 = s0; x1 = s1; } G.push([k, x0, y, x1, y]); };
const vl = (k, x, y0, y1) => G.push([k, x, y0, x, y1]);
const W = 'wall', S = 'shoji', D = 'door';
// 北：土間の北は壁と勝手口、縁側の北は障子
hl(W, YK, XW0, XW0 + 18); hl(D, YK, XW0 + 18, XW0 + 90); hl(W, YK, XW0 + 90, XA); vl(W, XA, YE, YK); hl(S, YE, XA, XE); vl(W, XE, YE, YK);
hl(S, YN, XA, XT); hl(W, YN, XT, XU); hl(S, YN, XU, XE);
vl(W, XW0, YK, YS); vl(W, XE, YK, mid(11)); vl(S, XE, mid(11), mid(14)); vl(W, XE, mid(14), mid(16)); vl(S, XE, mid(16), mid(19)); vl(W, XE, mid(19), YS);
// 土間と部屋：戸は2か所（2行ぶん）
vl(W, XA, YK, mid(12)); vl(D, XA, mid(12), mid(14)); vl(W, XA, mid(14), mid(17)); vl(D, XA, mid(17), mid(19)); vl(W, XA, mid(19), YS);
// 床の間・階段のまわり、部屋のあいだ（襖）
vl(W, XT, YN, Y1); vl(W, XU, YN, mid(12)); vl(S, XU, mid(12), Y1);
hl(S, Y1, XA, XT); hl(W, Y1, XT, XU); hl(S, Y1, XU, XE);
vl(W, XT, Y1, mid(17)); vl(W, XU, Y1, Y2);
hl(S, Y2, XA, XE); hl(S, Y3, XA, XE);
// 南：脇玄関の戸と本玄関の戸
hl(W, YS, XW0, XA - 90); hl(D, YS, XA - 90, XA - 18); hl(W, YS, XA - 18, XA); hl(W, YS, XA, XU + 36); hl(D, YS, XU + 36, XE - 36); hl(W, YS, XE - 36, XE);
// 東の塀と木戸（北の庭と東の庭のあいだ）、坊城通りとの塀
G.push(['wall', XE, YK, 580.5, YK], ['door', 580.5, YK, 616.5, YK], ['wall', 616.5, YK, XF, YK]);
G.push(['wall', XF, -40, XF, mid(26)], ['wall', XF, 1262, XF, 1400]);
M.f4 = { hex: HX, A: [], G, H };
const js = JSON.stringify(M);
fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js);
fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
const cnt = {}; H.forEach(h => { const k = h[1] + (h[4] ? '' : '×'); cnt[k] = (cnt[k] || 0) + 1; }); console.log(JSON.stringify(cnt));
