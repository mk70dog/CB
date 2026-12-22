// v581：先斗町の南側の路地の歩けるマスが、絵より1段上にずれていたのを直す（AJ をやめ、AK・AL の2段に）。何度流しても同じ
const fs = require('fs'), R = __dirname + '/../';
const M = require(R + 'mapdata_node.js'), H = M.f5.H, C = 31, roof = ['neighbor', '屋根', '屋根', 'tall', 0], alley = ['garden', '路地', null, null, 1];
for (let c = 0; c < 8; c++) { H[35 * C + c] = roof.slice(); H[36 * C + c] = alley.slice(); H[37 * C + c] = alley.slice(); }
const J = JSON.stringify(M), a = fs.readFileSync(R + 'mapdata.js', 'utf8'), b = fs.readFileSync(R + 'mapdata_node.js', 'utf8');
const wrap = (s) => { const i = s.indexOf('{'), j = s.lastIndexOf('}'); return s.slice(0, i) + J + s.slice(j + 1); };
fs.writeFileSync(R + 'mapdata.js', wrap(a)); fs.writeFileSync(R + 'mapdata_node.js', wrap(b)); console.log('ok');
