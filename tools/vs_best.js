// 1人の札4枚を総当たりして、目的地への道（bfs）をいちばん先まで進む並びを出す：node tools/vs_best.js 盤.json 駒番号 階 マス番号 [よけるマス,…]
global.MAPDATA = require(__dirname + '/../mapdata_node.js'); const E = require(__dirname + '/../engine.js'); const fs = require('fs');
const [, , f, k, fl, tgt, av] = process.argv, st = JSON.parse(fs.readFileSync(f, 'utf8')).st, u = st.units[+k]; E.useOpen && E.useOpen(st);
const ban = new Set((av || '').split(',').filter(Boolean)); const path = E.bfs(st, u, (F, i) => F === +fl && i === +tgt); if (!path) { console.log('{}'); process.exit(); }
const at = (s) => path.findIndex(p => p[0] === s.fl && p[1] === s.i);
const MV = [{ c: 'fwd', s: 'l' }, { c: 'fwd', s: 'r' }, { c: 'run' }, { c: 'tl' }, { c: 'tr' }, { c: 'stepl' }, { c: 'stepr' }, { c: 'about' }];
let best = [[], 0]; const go = (plan) => { const s = E.applyPlan(st, u, plan); if (ban.has(s.fl + ':' + E.idOf(s.i))) return; const j = at(s); const sc = j * 10 - plan.length * 0.1; if (j >= 0 && sc > best[1]) best = [plan, sc];
  if (plan.length >= 4) return; for (const c of MV) if (E.canAdd(st, u, plan, c)) go(plan.concat([c])); };
go([]); console.log(JSON.stringify(best[0]));
