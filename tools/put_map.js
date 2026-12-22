// v586：「盤の編集」から送られた盤（logs 枝の logs/日時_v版_map/map.json）を、本体の盤に入れる。node tools/put_map.js map.json f5[,f4…]
const fs = require('fs'), R = __dirname + '/../', M = require(R + 'mapdata_node.js'), m = JSON.parse(fs.readFileSync(process.argv[2]));
for (const k of process.argv[3].split(',')) { if (m[k].H.length !== M[k].H.length) throw k + '：マスの数がちがう'; M[k].H = m[k].H; M[k].G = m[k].G; }
const J = JSON.stringify(M); for (const p of ['mapdata.js', 'mapdata_node.js']) { const s = fs.readFileSync(R + p, 'utf8'); fs.writeFileSync(R + p, s.slice(0, s.indexOf('{')) + J + s.slice(s.lastIndexOf('}') + 1)); }
console.log('ok', process.argv[3]);
