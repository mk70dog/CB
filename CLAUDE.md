# 斬合（チャンバラ CB）の作業ルール（Claude 向け）

幕末の斬り合いゲーム。単一ページ（index.html）＋ JS（engine.js＝ルールと解決・AI、app.js＝画面、net.js＝2台の同期、log.js＝ログと不具合の報告、mapdata.js＝盤のデータ）。公開 URL は https://mk70dog.github.io/CB/

## 再開するとき
1. docs/ の中でいちばん新しい引き継ぎ資料（CB_Handoff_日付.md）を読む。
2. ダルマさん（ユーザー）が「続き」と言ったら、引き継ぎ資料の「残りの作業」から再開する。

## 進め方
1. 画面の見た目や操作を変えるときは、先に見本（画面の写真）を見せ、どれにするか決めてもらってから実装する（「サンプル3」と言われたら案を3つ）。
2. Gemini に絵を頼むときは、頼む文と、いっしょに添付する画像を必ずセットで出す。
3. 実装後のテスト：
   - AI どうしの対戦 40 回：`node tools/test.js`（エラーが出ないこと・勝ち負けの割合）
   - 画面：iPad 横 1180×820・縦 820×1180 で 1 ゲームを通しで、エラーがないこと：`python3 tools/ui_test.py`
4. version.json の v と log.js の `APPV` をそろえて上げる。

## 版ができたら毎回すること
- main にコミットして push（`git -c push.negotiate=true push origin HEAD:main`）。push の前に `git fetch origin main` して、ほかのチャットが先に上げていないか確かめる。
- 引き継ぎ資料の新版を docs/ に置く。
- コミットの最後には、そのときの system-reminder にある署名の行を付ける。

## ダルマさんが「ログを見て」と言ったとき
ゲームの「🤖 システムログ（Claude に送る）」で、`logs` 枝の `logs/日時_v版/` に log.txt（ログ）・save.json（ゲームの状態）・shot1.jpg…（スクリーンショット）が入る（aslsk アプリと同じ作り）。
リポジトリ直下で `python3 tools/readlog.py`（新しい 1 件。`3` で 3 件）。画像とゲームの状態は /tmp/cb_logs/日時_v版/ に出るので、画像は Read で見る。
トークンは Fine-grained（Contents 読み書きに CB）。この端末の cb_repo_token、なければ aslsk の aslsk_repo_token を使う（同じ github.io）。aslsk のトークンに CB を足せば共用できる。

## 同期（Firebase）
aslsk・sumo と同じ Firebase プロジェクト aslsk-sync（REST＋EventSource、匿名ログイン）。置き場所は `/kiriai/<ルーム鍵>/g/<部屋番号>/`。ルーム鍵は 20 文字以上で、aslsk・sumo の鍵（aslsk_fb_room・gsmFb_room）があればそれを使う。
送るのは計画だけ。まず指紋（SHA-256）を送り、両方そろってから中身を出す（のぞき見防止）。両方の端末が同じ種と同じ計画で同じ結果を出す。

## GitHub に上げられないとき
`mcp__claude-code-remote__add_repo`（owner mk70dog、repo CB、access push）。拒否されたら、ダルマさんに許可を頼んでもう一度。どうしても上げられないときは zip をダルマさんに送る。
