# 賭場改めの作り直し（v853）で頼む絵（2026-12-29）
1. 札「動くな」（k44・ugokuna）→ art/ugokuna_src.jpg。`PLAIN=1 OUT=cards/k44.jpg python3 tools/new_sp_card.py ugokuna 動くな 1 2 art/ugokuna_src.jpg`
2. 札「隠し刀」（s_kakushi）→ art/kakushi_src.jpg。`python3 tools/new_sp_card.py kakushi 隠し刀 1 1 art/kakushi_src.jpg`
3. 場面の絵（踏み込む新選組を2人に）→ art/sc_aratame_src.jpg。tools/sc_thumb.py
射程の印は tools/reach_v834.py の終わりの行（v853）だけ流す。依頼文は、ダルマさんに出すときに書く（まだ出していない）。いまは仮の絵。
