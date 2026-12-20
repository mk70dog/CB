// v470：島原 角屋（f10）。絵は b11.jpg（一階だけ）を x70〜1077・y150〜1904 で切り出して 1146×1998 にした b15.jpg（1マス80cm）。node tools/sumiya_map.js
// 座標はみな盤の座標（b15.jpg の画素と同じ）。壁は tools/wallkit.js の Vy・Hy でマスの境に寄せる。
const fs = require('fs'), M = require('../mapdata_node.js'), W = require('./wallkit.js');
const HX = Object.assign({}, M.f7.hex, { cols: 31, rows: 64, W: 1146, H: 1998, scale_cm: 80, k: 1.5 });
const C = M.grid.cols, R = M.grid.rows, N = C * R;
const cx = i => HX.origin[0] + (i % C) * HX.HW + (Math.floor(i / C) % 2 ? HX.HW / 2 : 0), cy = i => HX.origin[1] + Math.floor(i / C) * HX.S * 1.5;
const box = (t, n, x0, y0, x1, y1, w = 1, tall = 0) => ({ t, n, w, tall, in: (x, y) => x >= x0 && x < x1 && y >= y0 && y < y1 });
const dot = (n, x, y, r, tall = 1) => ({ t: 'neighbor', n, w: 0, tall, in: (X, Y) => Math.hypot(X - x, Y - y) <= r });
const A = [
  box('neighbor', '隣の家', -99, -99, 9999, 9999, 0, 1),
  box('street', '北の通り（裏）', -99, 180, 9999, 292), box('exit', '裏木戸の外', 350, 235, 480, 292), // v471：脱出マスは裏木戸の外だけ
  box('garden', '庭', 20, 292, 1098, 965),
  box('neighbor', '竹やぶ', 20, 300, 96, 560, 0, 1),
  box('wood', '縁側', 255, 905, 500, 1012), box('wood', '縁側', 500, 960, 700, 1012), box('wood', '廊下', 700, 800, 840, 1012),
  box('stairs', '階段（二階へは行かない）', 760, 830, 836, 985, 0, 1),
  box('doma', '台所', 40, 965, 428, 1600), box('wood', '台所の板の間', 258, 1012, 428, 1110),
  box('wood', '廊下', 428, 1012, 492, 1600),
  box('tatami', '大広間（西）', 492, 1012, 660, 1332), box('tatami', '大広間（東）', 660, 1012, 836, 1332),
  box('neighbor', '屋根', 836, 800, 1098, 840, 0, 1),
  box('tatami', '松の間', 836, 840, 1092, 1168), box('tatami', '扇の間', 836, 1168, 1092, 1335),
  box('wood', '廊下', 492, 1332, 1092, 1400),
  box('tatami', '帳場', 492, 1400, 655, 1597),
  box('wood', '玄関の間', 655, 1400, 845, 1500), box('doma', '玄関', 655, 1500, 885, 1600), box('wood', '廊下', 845, 1400, 890, 1500),
  box('tatami', '奥の小間', 890, 1382, 1092, 1597), box('doma', '玄関', 845, 1500, 890, 1600),
  box('street', '門口', 20, 1600, 1098, 1690), box('street', '揚屋町の通り', -99, 1690, 9999, 1890),
  box('neighbor', '茶屋', 860, 325, 1098, 615, 0, 1), box('tatami', '茶屋', 885, 405, 1012, 565), box('wood', '茶屋の縁', 840, 440, 885, 612),
  dot('臥龍松', 560, 640, 46), dot('石灯籠', 748, 452, 18, 0)
];
const H = [];
for (let i = 0; i < N; i++) { if (i % C >= HX.cols || Math.floor(i / C) >= HX.rows) { H.push(['void', '盤の外', null, null, 0]); continue; }
  let a = null; for (const r of A) if (r.in(cx(i), cy(i))) a = r;
  H.push([a.t, a.n, a.w ? null : a.n, a.tall ? 'tall' : null, a.w]); }
const G = [], V = W.Vy, Hz = W.Hy;
Hz(G, 'wall', 292, 0, 1146, [['door', 360, 470]]);                 // 北の土塀と裏木戸
Hz(G, 'wall', 965, 40, 258);                                       // 台所の北
V(G, 'wall', 258, 905, 1012);                                      // 縁側の西のはし
Hz(G, 'wall', 800, 700, 840);                                      // 廊下の北
Hz(G, 'shoji', 840, 836, 1092);                                    // 松の間の北（庭へ）
V(G, 'shoji', 836, 840, 1012);                                     // 廊下と松の間
V(G, 'wall', 428, 965, 1600, [['shoji', 1012, 1110], ['door', 1180, 1260]]); // 台所と廊下
Hz(G, 'shoji', 1012, 258, 428);                                    // 台所の板の間の北
Hz(G, 'shoji', 1012, 492, 836); V(G, 'shoji', 492, 1012, 1332); V(G, 'shoji', 660, 1012, 1332); V(G, 'shoji', 836, 1012, 1335); Hz(G, 'shoji', 1332, 492, 836); // 大広間
Hz(G, 'shoji', 1168, 836, 1092); Hz(G, 'shoji', 1335, 836, 1092); // 松の間・扇の間
Hz(G, 'shoji', 1400, 492, 655); V(G, 'wall', 655, 1400, 1597); V(G, 'shoji', 492, 1400, 1597); // 帳場
Hz(G, 'shoji', 1382, 890, 1092); V(G, 'shoji', 890, 1382, 1597);  // 奥の小間
Hz(G, 'wall', 1600, 40, 1092, [['door', 700, 860]]);                // 表の壁と玄関の戸
Hz(G, 'wall', 405, 885, 1012); V(G, 'wall', 1012, 405, 565); Hz(G, 'shoji', 565, 885, 1012); V(G, 'shoji', 885, 405, 565); // 茶屋
M.f10 = { hex: HX, A: [], G, H };
const js = JSON.stringify(M);
fs.writeFileSync(__dirname + '/../mapdata_node.js', 'module.exports=' + js); fs.writeFileSync(__dirname + '/../mapdata.js', 'const MAPDATA=' + js + ';');
const c = {}; H.forEach(h => { const n = h[1] + (h[4] ? '' : '×'); c[n] = (c[n] || 0) + 1; }); console.log(JSON.stringify(c), G.length);
