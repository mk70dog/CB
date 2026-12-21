# 斬合（チャンバラ CB）の作業ルール（Claude 向け）

幕末の斬り合いゲーム。単一ページ（index.html）＋ JS（engine.js＝ルールと解決・AI、app.js＝画面、scen.js＝シナリオカード、net.js＝2台の同期、log.js＝ログと不具合の報告、mapdata.js＝盤のデータ）。公開 URL は https://mk70dog.github.io/CB/

## 「プロジェクト再開」と言われたとき（新しいチャットの最初）
1. GitHub の mk70dog/CB を add_repo（access は push）して clone する（下の「GitHub に上げられないとき」も見る）。
2. `docs/LATEST.md` に書いてある引き継ぎ資料を読む（いちばん新しい `docs/CB_Handoff_*.md`）。
3. ダルマさんに、短く返す：最新版・いまの作業・返事待ちのこと・次の候補（3つまで）。「どれから始めますか？」で終える。
4. 「続き」と言われたら、引き継ぎ資料の「残りの作業」の 1 番から始める。

## 「引き継ぎ実施」と言われたとき（チャットを変える前）
1. 作業中のものをすべてコミットする（途中のものは、そうと分かる名前で）。
2. 新しい引き継ぎ資料 `docs/CB_Handoff_日付＋英字.md`（例 20261213、次は 20261213b）を作る。前の版を写してから、次を書き直す：
   - 0 章：最新版・いまの作業・返事待ち・直前にしたこと
   - 決まったこと（ダルマさんが選んだ案など）と、そのとき分かったこと
   - 残りの作業
3. `docs/LATEST.md` を新しい資料の名前に書き換える。
4. main に push して、push が通ったのを確かめる。
5. ダルマさんに、短く返す：push したこと、資料の名前、新しいチャットでは「プロジェクト再開」と入れること。

## 進め方
1. 画面の見た目や操作を変えるときは、先に見本（画面の写真）を見せ、どれにするか決めてもらってから実装する（「サンプル3」と言われたら案を3つ）。
2. Gemini に絵を頼むときは、頼む文と、いっしょに添付する画像を必ずセットで出す。
3. 実装後のテスト：
   - AI どうしの対戦 40 回：`node tools/test.js`（エラーが出ないこと・勝ち負けの割合）
   - 画面：iPad 横 1180×820・縦 820×1180 で 1 ゲームを通しで、エラーがないこと：`python3 tools/ui_test.py`
4. version.json の v と log.js の `APPV` をそろえて上げる。
5. 剣客札の絵を入れ替えたら、顔のアイコン（pt/）も必ず作り直して、円の中に頭（髷〜あご）がまるごと、まん中に入っているか見る：`python3 tools/put_portrait.py 絵 pc/xx.jpg pt/xx.jpg 0 0 1 1 --washi`（中で tools/face_fit.py を使う）。ずれたら face_fit.py の MANUAL に箱を足す。
6. 盤の壁・戸を点検するとき：`mkdir -p /tmp/mc && node tools/map_dump.js > /tmp/mc/dump.json && python3 tools/map_check.py 0,1,...`（/tmp/mc に盤の絵へ赤＝通れない辺・緑＝戸・黄＝襖障子を重ねた絵が出る。拡大は map_check.zoom）。壁は tools/wallkit.js の V・Hz で引く（線がマスの境に乗る）。盤ごとの作り直しは kiyamachi_map80.js（v412 から木屋町は1マス80cm）・ponto_map3.js・gojo_map.js・jinja_map.js・kawara_fix.js（town_maps.js は古い先斗町に戻すので流さない）。
7. v412：マス目は盤ぜんぶで同じ 31×64（engine の COLS・ROWS、mapdata の grid）。盤ごとの広さは MAPDATA.fN.hex の cols・rows・W・H（外は「盤の外」）。いままでの盤は 20×42・764×1332、木屋町だけ 1マス80cm で 31×64・1146×1998（絵を1.5倍）。番号を数字で書くときは o20()（むかしの20列の番号を写す）。
   v430：どの盤も 1マス80cm（ダルマさん）。絵はそのまま、盤の広さを k 倍（hex.k：近江屋1.2・八木1.29・先斗1.36・桜田/河原/五条/神社/木屋町1.5。tools/rescale80.js）。engine の rc(fl,r,c)・ro(fl,i)＝むかしの20列の盤の行・列→いまのマス、duo()＝決闘の始めの2か所（むかしと同じマス数の間）、kn()＝広さ k²倍。
   もとは 90cm と決めていた。盤の座標で 1マス＝横幅36 なので、絵は 1m＝約40（畳1枚≒72×36＝縦2マス×横1マス）で描く。Gemini に盤の絵を頼むときは、この縮尺を必ず書く。いまの絵の縮尺（畳で測った・v411）：近江屋 約96cm、八木邸 約1.03m、先斗町 約1.09m、木屋町 約1.2m（どれも90cmより小さく描かれている）。
8. 絵のファイルを足したり消したりしたら `python3 tools/sw_list.py`（sw.js の ALL＝iPad に保存しておく絵の一覧を作り直す）。

## 言葉づかい（ダルマさんへの説明・画面の文）
- 「となり」は使わない（右どなり・左どなりに聞こえる）。言い分け：
  - 「1マス先」＝自分のすぐ前の2マス（左前と右前。駒はマスの角を向いているので、真正面はマスの境目）
  - 「前方2マス以内」＝正面から左右60°の中の、2マス先まで
  - 「すぐそば」＝向きに関係なく、まわりの6マス

## 版ができたら毎回すること
- main にコミットして push（`git -c push.negotiate=true push origin HEAD:main`）。push の前に `git fetch origin main` して、ほかのチャットが先に上げていないか確かめる。
- 大きく変えたときは、引き継ぎ資料の 0 章（最新版・いまの作業）も直す。
- コミットの最後には、そのときの system-reminder にある署名の行を付ける。

## Claude と対戦するとき（「手番」と言われたとき）
- 計画を出す前に `docs/claude_play.md`（対戦メモ）を読む。読みは `python3 tools/vs.py`、出すのは `python3 tools/vs.py put '<json>' 'msg'`。
- まず `python3 tools/vs.py draw` で盤の絵（/tmp/vs/board.png）を Read で見る（明るい＝自分から見える所、暗い＝見えない所、赤い点＝相手から見える所、矢印＝正面）。文字だけで形を読まない。
- `python3 tools/vs.py try auto` でプログラムの上位5案も見る。作戦（先の巡まで）に合う案を選ぶか手直しし、`draw '<案>'` で動いたあとの形を絵で確かめる。
- 出す前に、案を2〜4つ作って `python3 tools/vs.py try '<案1>' '<案2>' ...` で試す（相手の手 50通りほど×さいころ3回。傷を負う・横や背後を取られる・相手に当てる割合と、いちばん悪い相手の手が出る）。点のいちばん良い案か、いちばん悪い手でも崩れない案を選ぶ。
- 対局が終わったら、ログを見て負けた・勝った理由を確かめ、対戦メモの「対局の記録」と「心得」を書き足して push する。

## ダルマさんが「ログを見て」と言ったとき
ゲームの「🤖 システムログ（Claude に送る）」で、`logs` 枝の `logs/日時_v版/` に log.txt（ログ）・save.json（ゲームの状態）・shot1.jpg…（スクリーンショット）が入る（aslsk アプリと同じ作り）。
リポジトリ直下で `python3 tools/readlog.py`（新しい 1 件。`3` で 3 件）。画像とゲームの状態は /tmp/cb_logs/日時_v版/ に出るので、画像は Read で見る。
トークンは Fine-grained（Contents 読み書きに CB）。この端末の cb_repo_token、なければ aslsk の aslsk_repo_token を使う（同じ github.io）。aslsk のトークンに CB を足せば共用できる。

## 同期（Firebase）
aslsk・sumo と同じ Firebase プロジェクト aslsk-sync（REST＋EventSource、匿名ログイン）。置き場所は `/kiriai/<ルーム鍵>/g/<部屋番号>/`。ルーム鍵は 20 文字以上で、aslsk・sumo の鍵（aslsk_fb_room・gsmFb_room）があればそれを使う。
送るのは計画だけ。まず指紋（SHA-256）を送り、両方そろってから中身を出す（のぞき見防止）。両方の端末が同じ種と同じ計画で同じ結果を出す。

## GitHub に上げられないとき
`mcp__claude-code-remote__add_repo`（owner mk70dog、repo CB、access push）。拒否されたら、ダルマさんに許可を頼んでもう一度。どうしても上げられないときは zip をダルマさんに送る。
