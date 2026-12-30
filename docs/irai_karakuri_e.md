# からくり錠の絵6枚（2026-12-30 12:20「実施」。頼み文の全文は、その日のチャットで渡した。6枚とも届いた）
1枚ずつ新しいチャットで。札は docs/irai_aratame2.md の「動くな」と同じ形（場面＋絵の決まり・縦長3:4・右はし4分の1は空ける・白い地）。場面は同じ資料の「賭場改め」の形。

添付のもと：fuda_mihon＝art/kuma_src.jpg・yamatoya＝art/yamatoya_color_src.jpg・1_boyaki＝art/hosoya_color_src.jpg・2_tozura＝art/kitou_color_src.jpg・3_kuroiwa＝art/kuroiwa_color_src.jpg・4_gafu＝sc/big/yagi.jpg
鍵の形（どの絵も同じ）：江戸時代の土蔵の鍵。黒い鉄の細長い棒で、先が直角に曲がり、持ち手に短い組みひも。長さは手のひら2つ分。西洋の鍵にしない。

1. 抜く（fuda_mihon）：腰を落とし、刀を半分だけ抜いた瞬間。口を結んで右の先を見る
2. 取り替える（fuda_mihon）：右腕を伸ばし、手のひらに鍵をのせて差し出す。左手は鞘。上目づかい
3. 確かめる（fuda_mihon）：鍵を目の前につまみ上げ、左手はあご。うたがう顔
4. 連れて行く（fuda_mihon・yamatoya）：侍が左手で大和屋の手首を引き、2人で右へ早足
5. 鍵を拾う（fuda_mihon）：左ひざをつき、右手を落ちた鍵へ。左手に抜いた刀。顔は右の先の敵へ
6. 場面（1_boyaki・2_tozura・3_kuroiwa・4_gafu）：月夜の辻。左に、鍵をひもで見せる母屋木と、柄に手をかけた戸面。右に、手をしばられた頭巾の男と、その肩を押す黒岩。左の店の格子の奥に目が2つ。人は4人。正方形・下の4分の1は地面

届いたら：札は `PLAIN=1 OUT=cards/k46.jpg python3 tools/new_sp_card.py nuku 抜く 1 1 art/nuku_src.jpg`（k47 kae 取り替える 1 4・k48 tashi 確かめる 2 4・k49 tsure 連れて行く 1 4・k50 kagi 鍵を拾う 1 4）。場面は art/sc_karakuri_src.jpg に置き、`python3 tools/sc_thumb.py karakuri 絵 人の左端 人の右端 [γ]`。

**v871：2・3・4・6 が届いて入れた。残りは 1（抜く）と 5（鍵を拾う）。** 届いたら art/nuku_src.jpg・art/kagi_src.jpg に置き、tools/karakuri_cards.py の B に切る所・背の高さ・左のあきを足して流す（上の new_sp_card の行は使わない）。

**v872：1（抜く）と 5（鍵を拾う）も入れた。6枚とも済み。**
