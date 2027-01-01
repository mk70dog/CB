// 人物札（pc/*.jpg）ごとに、プログラムで本当に効く能力（特技の札 sp・いつも効く性質 tr）を集める。tools/abil_cards.py が使う
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js');
const OMIYA_CARD = ['坂本龍馬', '中岡慎太郎', '山田藤吉', '佐々木只三郎', '今井信郎', '桂早之助', '渡辺篤', '高橋安次郎', '土肥仲蔵', '桜井大三郎', '井口新助', '峰吉'];
const fileOf = u => u.pic ? u.pic : OMIYA_CARD.includes(u.name) ? 'om' + String(OMIYA_CARD.indexOf(u.name)).padStart(2, '0') : null;
const out = {}, add = (u, where) => { const f = fileOf(u); if (!f) return; const o = out[f] = out[f] || { name: u.name, sp: {}, tr: {} };
  for (const x of u.sp || []) (o.sp[x] = o.sp[x] || new Set()).add(where); for (const x of u.tr || []) (o.tr[x] = o.tr[x] || new Set()).add(where); };
for (const k of ['omiya', 'yagi', 'sakurada', 'brawl']) { try { for (const u of E.scenario(k).units) add(u, k); } catch (e) {} }
for (const k in E.ROSTER) { const st = E.scenario('duel', { map: 'kawara', tosa: [k], mima: ['hijikata'] }); add(st.units[0], 'duel'); }
{ const u = E.scenario('keigo').units[0]; add(Object.assign({}, u, { tr: ['kt'] }), 'keigo'); } // v921：勝海舟
const J = {}; for (const f in out) { const o = out[f]; J[f] = { name: o.name, sp: Object.fromEntries(Object.entries(o.sp).map(([k, s]) => [k, [...s]])), tr: Object.fromEntries(Object.entries(o.tr).map(([k, s]) => [k, [...s]])) }; }
console.log(JSON.stringify(J));
