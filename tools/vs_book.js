// v482：ダルマさんの手の帳面。logs 枝の vs/*/tNN_s.json の prev（前の巡にダルマさんが出した札と、その巡の始めの場所）を集める。
//   node tools/vs_book.js <s.json があるディレクトリ> > book.json
//   1件＝{ gid, turn, kind, map, name, d（いちばん近い Claude の駒までのマス）, face（相手を正面に見ていたか）, plan }
global.MAPDATA = require('../mapdata_node.js'); const E = require('../engine.js'); const fs = require('fs'), path = require('path');
const dir = process.argv[2], out = [];
const files = fs.readdirSync(dir).filter(f => /_t\d+_s\.json$/.test(f)).sort();
const byKey = {}; for (const f of files) { const j = JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8')); byKey[j.gid + ':' + j.turn] = j; }
for (const k in byKey) { const j = byKey[k]; if (!j.prev || !j.prev.plans) continue; const p0 = byKey[j.gid + ':' + j.prev.turn]; if (!p0) continue;
  const cl = p0.st.units.filter(u => u.side === p0.claude && !u.out && u.fl >= 0);
  for (const id in j.prev.plans) { const pos = (j.prev.pos || {})[id], u = p0.st.units[+id]; if (!pos || !u) continue;
    const near = cl.filter(c => c.fl === pos.fl).sort((a, b) => E.dist(a.i, pos.i) - E.dist(b.i, pos.i))[0];
    out.push({ gid: j.gid, turn: j.prev.turn, kind: j.kind, map: j.cfg && j.cfg.map, name: u.name, stance: pos.stance, d: near ? E.dist(near.i, pos.i) : 99, face: near ? Math.abs(E.relA(pos.i, pos.dir, near.i)) <= 60.5 : false, plan: j.prev.plans[id] }); } }
console.log(JSON.stringify(out));
