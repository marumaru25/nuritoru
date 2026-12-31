# ヌリトル

床をインクで塗り合う、1回30秒の4対4陣取りバトル（スマホ向け）。

遊ぶ：https://marumaru25.github.io/nuritoru/

- だれかと対戦／4けたの番号で友だちと対戦／CPUと練習
- `index.html` … ゲーム本体（1ファイル）
- 通信：Firebase Realtime Database＋匿名認証（連想ババ抜きと同じプロジェクト。部屋は `rooms/N＋番号`）
- `img/` … キャラ・ブキ・障害物の絵。`art/r.html`（three.js）で3Dモデルを作り、`art/build.py` で書き出したもの
- ブキは `index.html` の `WEAPONS`、サブは `SUBS`、必殺は `SPECIALS`、ステージのしかけは `GIMS`（点対称で2つずつ置かれる）
