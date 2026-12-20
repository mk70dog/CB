// v404：盤の点検用。各階の「通れないマス」「通れない辺（壁）」「戸・障子の辺」を JSON に出す。node tools/map_dump.js > /tmp/mc/dump.json
global.MAPDATA = require(__dirname + '/../mapdata_node.js'); const E = require(__dirname + '/../engine.js');
const out = [];
for (let fl = 0; fl < E.F.length; fl++) {
  const H = E.HXI[fl], G = E.F[fl].G; const walk = [], wall = [], door = [], sho = [], area = [];
  for (let i = 0; i < E.N; i++) { walk.push(H[i].walk ? 1 : 0); area.push(H[i].area + '|' + (H[i].name || '')); }
  for (let i = 0; i < E.N; i++) for (let d = 0; d < 3; d++) { const j = E.NB[i * 6 + d]; if (j < 0 || !H[i].walk || !H[j].walk) continue;
    const ok = !!E.stepTo(fl, i, d), cut = E.cutOK(fl, i, j);
    if (!ok) wall.push([i, j]); else if (E.SHO[fl][i * 6 + d]) sho.push([i, j]); else if (!cut) door.push([i, j]); }
  out.push({ fl, walk, wall, door, sho, area, G, W: E.F[fl].hex.W });
}
console.log(JSON.stringify({ cols: E.COLS, cx: Array.from({ length: E.N }, (_, i) => E.cx(i)), cy: Array.from({ length: E.N }, (_, i) => E.cy(i)), floors: out }));
