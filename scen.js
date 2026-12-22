var SCAI = (() => { try { return localStorage.getItem('cb_scai') || 'ai'; } catch (e) { return 'ai'; } })(); // v481
// シナリオカード（シナリオを選ぶ窓の中身）。能力の数字はルール（E.scenario）から読む
(function () {
  const BLUE = '#2f5f73', RED = '#a3201a';
  const S = [
    { k: 'omiya', t: '近江屋事件', date: '慶応三年十一月十五日　夜', map: 'b2.jpg?v=318', pos: '50% 42%/170%',
      story: '河原町通の醤油商・近江屋の二階で、坂本龍馬と中岡慎太郎が話し込んでいる。店先に、京都見廻組の一団が訪ねてきた。',
      sides: [['tosa', '土佐　龍馬を守る', ['龍馬', '中岡', '藤吉'], '龍馬が表の通りか裏口から外へ逃げる'],
        ['mima', '京都見廻組　龍馬を討つ', ['佐々木', '今井', '桂', '渡辺'], '龍馬を倒す']],
      note: { 龍馬: '刀は床の間', 中岡: '刀は屏風の陰', 藤吉: '素手・手前の階段の上り口', 佐々木: '隊長' },
      rules: ['龍馬と中岡は、刀を取るまで素手', '屏風は見通しをさえぎる', '火鉢と軍鶏鍋は通れない', '座布団と膳は踏むと1手遅れる', '階段は「前へ」で上り下り。階段の上は守り−2'] },
    { k: 'yagi', t: '芹沢鴨暗殺', date: '文久三年九月十六日　雨の夜', map: 'b4.jpg?v=469', pos: '40% 30%/260%',
      story: '壬生の八木邸。島原の宴から戻った芹沢鴨と平山五郎は、奥の間で酔って寝入っている。土砂降りの雨にまぎれて、土方歳三と沖田総司は式台の前に、山南敬助と原田左之助は北の庭に忍び寄った。',
      sides: [['tosa', '芹沢側　生き延びる', ['芹沢', '平山', '平間'], '芹沢が門から通りへ逃げる／刺客を2人倒す'],
        ['mima', '刺客　芹沢を討つ', ['土方', '沖田', '山南', '原田'], '芹沢を倒す']],
      note: { 芹沢: '寝込み・刀は枕元', 平山: '寝込み・刀は枕元', 平間: '寝込み・中の間', 土方: '隊長・式台の前', 沖田: '式台の前', 山南: '北の庭', 原田: '北の庭' },
      rules: ['芹沢側は寝込み：はじめの巡は3手遅れ、刀を取るまで素手', '酒に酔っていて、3巡のあいだ攻め・守り−1、1巡に2歩まで、足音が大きい', '襖・障子ははじめ閉まっている：通れるが見えず斬れない。通ると開いて1手遅れ、音が雨でも響く', '暗い家の中では誰も走れない（庭と縁側は走れる）', '雨で足音が半分しか届かない', '土砂降りで庭はぬかるみ：走れず、一歩ごとに1手遅れ、守り−2', '文机につまずくと1手遅れる', '襖・障子の敷居の上では上段に構えられない'] },
    { k: 'duel', t: '決闘', date: '慶応三年　秋の夕暮れ', map: 'b1.jpg?v=149', pos: '50% 84%/150%',
      story: '河原町通の往来で、坂本龍馬と佐々木只三郎が向かい合う。間合いを読み合う一対一の勝負。',
      sides: [['tosa', '坂本龍馬', ['龍馬'], '佐々木を倒す'], ['mima', '佐々木只三郎', ['佐々木'], '龍馬を倒す']],
      note: { 龍馬: '北辰一刀流', 佐々木: '小太刀の名手' },
      rules: ['4マス離れて向かい合って始める', '一太刀が重い（胆6以下は重傷1つで倒れる）', '相手の構えを読んで「受け止める」か「払う」', '大八車・天水桶・柳は通れない'] },
    { k: 'sakurada', t: '桜田門外の変', date: '万延元年三月三日　雪の朝', map: 'b3.jpg?v=325', pos: '50% 62%/110%',
      story: '彦根藩邸の門を出た井伊大老の行列が、雪の広場を渡って桜田門の橋へ向かう。橋の口の左右で、水戸・薩摩の浪士が待ち受ける。雪の中、護衛の刀は柄袋に包まれている。',
      sides: [['tosa', '浪士　駕籠を襲う', ['関', '森', '有村'], '駕籠の井伊を討つ'],
        ['mima', '井伊家の行列　駕籠を守る', ['井伊', '河西', '永田', '日下部', '小河原'], '桜田門に入る／8巡守る／浪士を全員倒すか退ける']],
      note: { 関: '隊長', 井伊: '駕籠の中', 河西: '隊長', 日下部: '柄袋', 小河原: '柄袋' },
      rules: ['始める前に自分の駒の配置を決める', '指揮役（関・河西）が倒れると、それを見た味方は胆−1', '駕籠は護衛が2マス以内で浪士がすぐそばにいなければ、1巡に3歩まで北へ進む（橋を渡って桜田門に入れば行列の勝ち）', '井伊は守り＋4。すぐそばの護衛が身代わりに受ける', '雪で誰も走れない', '深い雪や濠ぎわなど、有利な場所と不利な場所がある', '隊長から離れると動き出しが1遅れる'] },
    { k: 'sumiya', t: '刀は玄関に', date: '島原 角屋　冬の夜（作り話）', map: 'b15.jpg?v=470', pos: '60% 55%/150%',
      story: '島原の揚屋・角屋。客は玄関で刀を預けるのが決まりだ。奥の松の間で、志士たちが軍資金を出す豪商・丹波屋と密談している。そこへ新選組が「見回り」と称して、刀を持ったまま上がり込んできた。',
      sides: [['tosa', '志士　豪商を逃がす', ['丹波屋', '桂', '武市', '半次郎', '新兵衛'], '丹波屋を庭の裏木戸から逃がす／新選組を2人倒す'],
        ['mima', '新選組　豪商を捕らえる', ['永倉', '斎藤', '原田', '藤堂'], '丹波屋を倒す／志士を2人倒す']],
      note: { 丹波屋: '刀を持たない。裏木戸から北の通りへ出れば勝ち', 桂: '松の間。刀は帳場', 武市: '松の間。刀は帳場', 半次郎: '松の間。刀は帳場', 新兵衛: '松の間。刀は帳場', 永倉: '表の門口から', 斎藤: '表の門口から', 原田: '表の門口から', 藤堂: '裏へ回って、少し遅れて来る' },
      rules: ['志士の刀は、帳場の刀掛けにある（すぐそばで「刀を取る」）', '刀のない者は素手で戦う', '藤堂は裏の通りから、少し遅れて裏木戸に来る', '二階へは上がれない'] },
    { k: 'ikedaya', t: '池田屋の夜', date: '元治元年六月五日　夜', map: 'b17.jpg?v=479', pos: '50% 62%/125%',
      story: '祇園祭の宵、三条小橋の旅籠・池田屋。二階の座敷に志士たちがひそかに集まっている。一階の奥には、薬売りの姿で泊まりこんだ新選組の監察・山崎烝がいた。座敷には、山崎が昔から許せない男、大高忠兵衛の顔もある。戸の外に、近藤勇たちの足音が近づく。',
      sides: [['tosa', '志士　逃げ延びる', ['宮部', '稔麿', '北添', '望月', '大高'], '2人が通りの端（脱出）へ逃げ切る／新選組を3人倒す'],
        ['mima', '新選組　討ち取る', ['山崎', '近藤', '沖田', '永倉', '藤堂', '土方'], '志士を4人倒す']],
      note: { 宮部: '二階の座敷。志士のまとめ役', 稔麿: '二階の座敷', 北添: '二階の階段寄り。気づくのが早い', 望月: '二階の座敷', 大高: '二階の座敷。山崎とは因縁', 山崎: '一階の奥の間。大高とは因縁', 近藤: '表（置き直せる）', 沖田: '表（置き直せる）', 永倉: '表（置き直せる）', 藤堂: '裏木戸の外（置き直せる）', 土方: '別の宿を回っていて、遅れて三条通の西から来る' },
      rules: ['新選組は、始める前に近藤・沖田・永倉・藤堂を、表の三条通と裏の通りへ好きに分けて置く。志士からは見えない', '志士は密談中：はじめの巡は動き出しが遅れる', '志士は「脱出」のマス（裏の通りと三条通の、東西の端）に着くと逃げ切る', '階段は表と奥の2つ。階段の上では守り−2', '山崎と大高は因縁の相手：たがいに攻め＋1', '土方は4巡目から動ける', '山崎と大高の因縁は、司馬遼太郎の小説「池田屋異聞」から借りた作り話'] },
    { k: 'sanjo', t: '河原の助太刀', date: '慶応元年　夜（作り話）', map: 'b5.jpg?v=472', pos: '78% 6%/175%',
      story: '新選組の老練な組長・井上源三郎は、新入りの国枝大二郎との稽古を、肥後の浪士・菅野平兵衛に笑われた。二人は誰にも告げず、鴨川べりの宿へ斬り込む。菅野は仲間を呼びに走らせ、ひとりで待っていた。河原からは肥後の浪士が、西の路地からは沖田総司たちが駆けつける。',
      sides: [['tosa', '肥後の浪士　菅野を守る', ['菅野', '隈部', '田尻', '蒲池'], '井上を倒す／新選組を3人倒す'],
        ['mima', '新選組　井上を守る', ['井上', '国枝', '沖田', '原田'], '菅野を倒す／肥後の浪士を3人倒す']],
      note: { 菅野: '北の茶屋の座敷でひとり待つ', 隈部: '河原の南（置き直せる）', 田尻: '河原の南（置き直せる）', 蒲池: '河原の南（置き直せる）', 井上: '茶屋の近く（置き直せる）', 国枝: '茶屋の近く（置き直せる）', 沖田: '助太刀。西の路地から遅れて来る', 原田: '助太刀。西の路地から遅れて来る' },
      rules: ['井上と国枝は、茶屋の表の通りか、裏の河原に好きに分けて置ける', '肥後の3人は、河原の南のどこにでも置ける', '相手の置き場所は、始まるまで見えない', '肥後の3人は、はじめの巡は動けない。沖田と原田は3巡目から動ける', '司馬遼太郎の小説「三条磧乱刃」の筋を借りた作り話。隈部・田尻・蒲池は、このゲームで作った人物', '盤は先斗町と鴨川の河原を使う'] },
    { k: 'honma', t: '本間精一郎暗殺', date: '文久二年閏八月二十日　夜', map: 'b5.jpg?v=472', pos: '50% 20%/150%',
      story: '越後の浪士・本間精一郎は、仲間から裏切り者と疑われていた。先斗町の茶屋を出て細い通りを南へ歩く本間を、土佐と薩摩の刺客が路地と中庭に潜んで待ち受ける。',
      sides: [['tosa', '本間　生き延びる', ['本間'], '四条通か西の路地の端へ逃げる／刺客を2人倒す'],
        ['mima', '刺客　本間を討つ', ['新兵衛', '以蔵', '平井', '島村', '弘瀬', '田辺'], '本間を倒す']],
      note: { 本間: '酒が少し入っている', 新兵衛: '西の中庭に潜む', 以蔵: '茶屋のあいだの抜け道に潜む', 平井: '西の路地', 島村: '西の路地', 弘瀬: '四条の口', 田辺: '四条の口' },
      rules: ['本間は2巡のあいだ酔っている（1巡に2歩まで）', '北へは戻れない', '刺客は本間が近づくまで物陰で待つ', '家の中には入れない'] },
    { k: 'brawl', t: '乱戦', date: '慶応三年　夜明け', map: 'b1.jpg?v=149', pos: '50% 86%/125%',
      story: '夜明けの河原町通。見回りの新選組二人が、浪人三人と鉢合わせた。',
      sides: [['tosa', '浪人　数で囲む', ['黒木', '赤松', '柴田'], '相手を全員倒すか退ける'], ['mima', '新選組　二人で斬り抜ける', ['沖田', '永倉'], '相手を全員倒すか退ける']],
      note: {},
      rules: ['浪人は数で囲み、背後を狙う', '挟み撃ちは攻め＋1', '新選組の二人は強い', '胆力が尽きると逃げ出す'] }
  ]; window.SCN = S; // v567：場面の一覧（2台で遊ぶ窓もここから作る）
  for (const x of S) {
    if (x.k === 'duel') { // v213：決闘は、盤と人物を選ぶ
      const box = document.querySelector('#pk-duel>div'); box.className = 'scard';
      box.innerHTML = `<button class="xx" aria-label="閉じる" onclick="$('#pk-duel').style.display='none'">✕</button><div class="sbody"><h3 style="margin:4px 0 6px;font:400 26px 'Reggae One',serif;color:#f0c75e">決闘　盤と人物を選ぶ</h3>
        <p class="dlead">東と西に1〜5人。全員倒れたら負け（10巡で引き分け）。</p><div class="duelpick"></div></div>
        <div class="sfoot"><div class="duelai">${duelAIHTML()}</div><div class="sides"><button style="background:${BLUE}" onclick="duelStartSolo('tosa')">東で遊ぶ<small>西は${DUELC.ai === 'claude' ? ' クロード' : DUELC.ai === 'strat' ? ' AI＋クロード' : 'AI'}</small></button><button style="background:${RED}" onclick="duelStartSolo('mima')">西で遊ぶ<small>東は${DUELC.ai === 'claude' ? ' クロード' : DUELC.ai === 'strat' ? ' AI＋クロード' : 'AI'}</small></button></div>
        <button class="tback" onclick="$('#pk-duel').style.display='none'">戻る</button></div>`;
      duelDraw(); continue; }
    const sc = E.scenario(x.k), box = document.querySelector('#pk-' + x.k + '>div');
    const table = ([, name, members, win], n) => `<h4 style="color:${n ? RED : BLUE}">${name}</h4><table><colgroup><col style="width:52px"><col style="width:104px">${'<col style="width:52px">'.repeat(3)}<col></colgroup><tr><th></th><th></th><th>攻</th><th>守</th><th>胆</th><th></th></tr>${members.map(m => {
      const u = sc.units.find(u => u.short === m);
      return `<tr><td>${face(u)}</td><td class="n">${m}</td><td>${u.atk}</td><td>${u.def}</td><td>${u.mor}</td><td class="nt">${x.note[m] || ''}</td></tr>`; }).join('')}</table><div class="win">勝ち：${win}</div>`;
    const arg = x.k === 'omiya' ? '' : `,undefined,'${x.k}'`;
    box.className = 'scard';
    box.innerHTML = `<button class="xx" aria-label="閉じる" onclick="$('#pk-${x.k}').style.display='none'">✕</button><div class="sbody"><div class="stop"><div class="sleft"><div class="sturn">巡<b>${sc.maxTurn || "∞"}</b></div><div class="smap" style="background:url(${x.map}) ${x.pos}"></div></div><div class="sdate">${x.date}</div><div class="sname" style="font-size:${Math.min(62, Math.floor(340 / x.t.length))}px">${x.t}</div></div>
      <p>${x.story}</p>${x.sides.map(table).join('')}<h4>この盤のルール</h4><ul>${x.rules.map(r => `<li>${r}</li>`).join('')}</ul></div>
      <div class="sfoot"><div class="duelai">${scAIHTML()}</div><div class="sides">${x.sides.map(([side, name], n) => `<button style="background:${n ? RED : BLUE}" onclick="scStart('${side}','${x.k}')">${name}<small class="scai-s">${SCAI === 'claude' ? '相手は Claude' : 'この側で遊ぶ'}</small></button>`).join('')}</div>
      <button class="tback" onclick="$('#pk-${x.k}').style.display='none'">戻る</button></div>`;
  }
})();

// v481：シナリオを1人で遊ぶときも、相手を Claude にできる（決闘と同じしくみ。vs.js）
function scAIHTML() { return `<div class="dai"><span>相手</span>${[['ai', 'アプリAI'], ['strat', 'アプリAI＋クロード'], ['claude', '🤖 クロード']].map(([k, t]) => `<button style="white-space:nowrap" class="${SCAI === k ? 'on' : ''}" onclick="scAI('${k}')">${t}</button>`).join('')}<small class="daih">${({ ai: 'アプリの AI が相手', strat: '作戦はクロード（止まる所だけ。チャットで「作戦」）、札はアプリの AI', claude: '毎巡クロードが札を考える。決定のたびにチャットで「手番」' })[SCAI] || ''}</small></div>`; }
function scAI(k) { SCAI = k; try { localStorage.setItem('cb_scai', k); } catch (e) {}
  document.querySelectorAll('.scard .sfoot .duelai').forEach(el => { if (!el.closest('#pk-duel')) el.innerHTML = scAIHTML(); });
  document.querySelectorAll('.scard .scai-s').forEach(el => { el.textContent = k === 'claude' ? '相手はクロード' : k === 'strat' ? '相手はアプリAI＋クロード' : 'この側で遊ぶ'; }); }
function scStart(side, kind) { if (kind === 'omiya') newGame(side); else newGame(side, undefined, kind); G.vs = null; if (SCAI === 'claude' || SCAI === 'strat') { VS.start({ kind }); G.vs.strat = SCAI === 'strat'; if (typeof render === 'function') render(); } }
