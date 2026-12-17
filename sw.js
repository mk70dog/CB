// サービスワーカー：絵・字の形・プログラムを iPad の中に保存して、2回目からすぐ開く（電波がなくても遊べる）
// 保存した物はすぐ使い、裏で新しい物を取り直す（?v= の付いた物は中身が変わらないので取り直さない）。
// version.json と、ほかのサイト（Firebase・GitHub）は保存しない。画面（index.html）は新しい物を先に取る。
// 絵を足したら tools/sw_list.py で ALL を作り直す。
const CACHE = 'cb-1';
const ALL = ["b1.jpg", "b2.jpg", "b3.jpg", "b4.jpg", "cards/back.jpg", "cards/k00.jpg", "cards/k01.jpg", "cards/k02.jpg", "cards/k03.jpg", "cards/k04.jpg", "cards/k05.jpg", "cards/k06.jpg", "cards/k07.jpg", "cards/k08.jpg", "cards/k09.jpg", "cards/k10.jpg", "cards/k11.jpg", "cards/k12.jpg", "cards/k13.jpg", "cards/k14.jpg", "cards/k15.jpg", "cards/k16.jpg", "cards/k17.jpg", "cards/k18.jpg", "cards/k19.jpg", "cards/k20.jpg", "cards/k21.jpg", "cards/k22.jpg", "cards/k23.jpg", "cards/k24.jpg", "cards/k25.jpg", "cards/k26.jpg", "cards/k27.jpg", "cards/k28.jpg", "cards/k29.jpg", "cards/k30.jpg", "cards/k31.jpg", "cards/k32.jpg", "cards/pcback.jpg", "cards/s_kabuto.jpg", "cards/s_katate.jpg", "cards/s_kodachi.jpg", "cards/s_mikiri.jpg", "cards/s_nukiuchi.jpg", "cards/s_sandan.jpg", "cards/s_tanzutsu.jpg", "icon.png", "icon512.png", "parts/andon.png", "parts/barrel.png", "parts/byobu.png", "parts/chaya.png", "parts/deep.png", "parts/fus_p.png", "parts/fus_t.png", "parts/fusuma_c.png", "parts/fusuma_o.png", "parts/fuzukue.png", "parts/hibachi.png", "parts/high.png", "parts/ice.png", "parts/katana.png", "parts/keyaki.png", "parts/matsu.png", "parts/mud.png", "parts/nabe.png", "parts/oomatsu.png", "parts/sho_p.png", "parts/sho_t.png", "parts/shoji_c.png", "parts/shoji_o.png", "parts/soba.png", "parts/take.png", "parts/tempura.png", "parts/ume.png", "parts/willow.png", "parts/zabuton.png", "parts/zen.png", "pc/om00.jpg", "pc/om01.jpg", "pc/om02.jpg", "pc/om03.jpg", "pc/om04.jpg", "pc/om05.jpg", "pc/om06.jpg", "pc/om07.jpg", "pc/om08.jpg", "pc/om09.jpg", "pc/om10.jpg", "pc/om11.jpg", "pc/rs00.jpg", "pc/rs01.jpg", "pc/rs02.jpg", "pc/rs03.jpg", "pc/rs04.jpg", "pc/rs05.jpg", "pc/rs06.jpg", "pc/rs07.jpg", "pc/rs08.jpg", "pc/rs09.jpg", "pc/rs10.jpg", "pc/rs11.jpg", "pc/rs12.jpg", "pc/rs13.jpg", "pc/rs14.jpg", "pc/rs15.jpg", "pc/rs16.jpg", "pc/rs17.jpg", "pc/rs18.jpg", "pc/rs19.jpg", "pc/rs20.jpg", "pc/rs21.jpg", "pc/rs22.jpg", "pc/rs23.jpg", "pc/rs24.jpg", "pc/rs25.jpg", "pc/sk00.jpg", "pc/sk01.jpg", "pc/sk02.jpg", "pc/sk03.jpg", "pc/sk04.jpg", "pc/sk05.jpg", "pc/sk06.jpg", "pc/sk07.jpg", "pc/sk08.jpg", "pc/sk09.jpg", "pc/sk10.jpg", "pc/sk11.jpg", "pc/sk12.jpg", "pc/sk13.jpg", "pc/yg00.jpg", "pc/yg01.jpg", "pc/yg02.jpg", "pc/yg03.jpg", "pc/yg04.jpg", "pc/yg05.jpg", "pc/yg06.jpg", "pt/p0.jpg", "pt/p1.jpg", "pt/p10.jpg", "pt/p11.jpg", "pt/p2.jpg", "pt/p3.jpg", "pt/p4.jpg", "pt/p5.jpg", "pt/p6.jpg", "pt/p7.jpg", "pt/p8.jpg", "pt/p9.jpg", "pt/rs00.jpg", "pt/rs01.jpg", "pt/rs02.jpg", "pt/rs03.jpg", "pt/rs04.jpg", "pt/rs05.jpg", "pt/rs06.jpg", "pt/rs07.jpg", "pt/rs08.jpg", "pt/rs09.jpg", "pt/rs10.jpg", "pt/rs11.jpg", "pt/rs12.jpg", "pt/rs13.jpg", "pt/rs14.jpg", "pt/rs15.jpg", "pt/rs16.jpg", "pt/rs17.jpg", "pt/rs18.jpg", "pt/rs19.jpg", "pt/rs20.jpg", "pt/rs21.jpg", "pt/rs22.jpg", "pt/rs23.jpg", "pt/rs24.jpg", "pt/rs25.jpg", "pt/sk00.jpg", "pt/sk01.jpg", "pt/sk02.jpg", "pt/sk03.jpg", "pt/sk04.jpg", "pt/sk05.jpg", "pt/sk06.jpg", "pt/sk07.jpg", "pt/sk08.jpg", "pt/sk09.jpg", "pt/sk10.jpg", "pt/sk11.jpg", "pt/sk12.jpg", "pt/sk13.jpg", "pt/yg00.jpg", "pt/yg01.jpg", "pt/yg02.jpg", "pt/yg03.jpg", "pt/yg04.jpg", "pt/yg05.jpg", "pt/yg06.jpg", "rcard/r0.jpg", "rcard/r1.jpg", "rcard/r2.jpg", "rcard/r3.jpg", "rcard/r4.jpg", "rcard/r5.jpg", "rcard/r6.jpg", "rcard/r7.jpg", "title.jpg"];  // tools/sw_list.py が書く。入れ終わってから裏で少しずつ保存する
const CORE = ['./', 'index.html', 'mapdata.js', 'medit.js', 'engine.js', 'app.js', 'net.js', 'log.js', 'scen.js', 'bio.js', 'title.jpg', 'b1.jpg', 'b2.jpg', 'b3.jpg', 'b4.jpg', 'cards/back.jpg'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(CORE.map(u => c.add(u).catch(() => null)))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()).then(() => fill())); });
async function fill() { const c = await caches.open(CACHE); for (const u of ALL) { try { if (!(await c.match(u, { ignoreSearch: true }))) await c.add(u); } catch (e) {} } }
self.addEventListener('message', e => { if (e.data === 'fill') e.waitUntil(fill()); });
const FONT = /^https:\/\/fonts\.(googleapis|gstatic)\.com\//;
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET') return;
  const u = new URL(q.url), same = u.origin === location.origin;
  if (!same && !FONT.test(q.url)) return;
  if (same && /version\.json$/.test(u.pathname)) return;
  const fixed = u.search.includes('v=') || (!same && u.hostname === 'fonts.gstatic.com');
  if (q.mode === 'navigate') { e.respondWith(caches.open(CACHE).then(async c => { // 画面そのものは新しい物を先に（3秒待って来なければ保存した物）
    const net = fetch(q).then(r => { if (r.ok) c.put('index.html', r.clone()); return r; });
    const late = new Promise(ok => setTimeout(ok, 3000)).then(() => c.match('index.html'));
    try { return (await Promise.race([net, late])) || await net; } catch (err) { return (await c.match('index.html')) || Response.error(); } })); return; }
  e.respondWith(caches.open(CACHE).then(async c => {
    const hit = await c.match(q) || (same && !navigator.onLine ? await c.match(q, { ignoreSearch: true }) : null);
    const net = fetch(q).then(r => { if (r && (r.ok || r.type === 'opaque')) c.put(q, r.clone()); return r; });
    if (hit) { if (!fixed) e.waitUntil(net.catch(() => null)); return hit; }
    return net.catch(async () => (same && await c.match(q, { ignoreSearch: true })) || Response.error());
  }));
});
