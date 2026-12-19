// v404：壁の線を、マスの境にきちんと乗るように引くための道具（盤の座標 764×1332）。
//   縦の線：x は 31.5+18m（マスの中心から離れる）。端は行と行のあいだ（rb）。
//   横の線：y は行と行のあいだ。端はマスの角 x=4.5+18m（縦の線との角は外へ 9 のばして、すきまをなくす）。
//   戸・障子の両はしの壁は 1 だけ戸の中へ食い込ませて、戸の角を斜めにすり抜けられないようにする。
const S = 20.784609690826528, OY = 28.5;
const rb = k => +(OY + 1.5 * S * (k + .5)).toFixed(2);           // 行 k と k+1 のあいだ（A=0）
const ROW = s => { let r = 0; for (const ch of s) r = r * 26 + (ch.charCodeAt(0) - 64); return r - 1; }; // 'AA' → 26
const vx = x => 31.5 + 18 * Math.round((x - 31.5) / 18);          // 縦の線の x
const cn = (x, d = 0) => d < 0 ? 4.5 + 18 * Math.floor((x - 4.5) / 18 + 1e-9) : d > 0 ? 4.5 + 18 * Math.ceil((x - 4.5) / 18 - 1e-9) : 4.5 + 18 * Math.round((x - 4.5) / 18);
// 縦の壁：x, 上の境 k0, 下の境 k1、開き [[種類, k, k'], ...]（境 k から k' まで）。のこりは base
function V(G, base, x, k0, k1, opens = []) { const X = vx(x); let y = rb(k0); const o = opens.slice().sort((a, b) => a[1] - b[1]);
  for (const [t, a, b] of o) { if (rb(a) > y) G.push([base, X, y, X, rb(a) + 1]); G.push([t, X, rb(a), X, rb(b)]); y = rb(b) - 1; }
  if (rb(k1) > y) G.push([base, X, y, X, rb(k1)]); }
// 横の壁：境 k、x0〜x1（縦の線の x を渡すと外へ 9 のばす）、開き [[種類, xa, xb], ...]
function Hz(G, base, k, x0, x1, opens = []) { const Y = rb(k); let x = cn(x0, -1); const X1 = cn(x1, 1); const o = opens.slice().sort((a, b) => a[1] - b[1]);
  for (const [t, a, b] of o) { const A = cn(a), B = cn(b); if (A > x) G.push([base, x, Y, A + 1, Y]); G.push([t, A, Y, B, Y]); x = B - 1; }
  if (X1 > x) G.push([base, x, Y, X1, Y]); }
module.exports = { S, rb, ROW, vx, cn, V, Hz };
